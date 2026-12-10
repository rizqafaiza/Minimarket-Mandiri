import express from "express";
import pool from "../db.js";
import { requireLogin, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.put("/products/:id/stock", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { stock } = req.body;

  if (stock === undefined || Number(stock) < 0) {
    return res.status(400).json({ message: "Jumlah stok tidak valid" });
  }

  try {
    const result = await pool.query(
      "UPDATE products SET stock = $1 WHERE id = $2 RETURNING *",
      [Number(stock), id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    res.json({
      message: "Stok berhasil diperbarui",
      product: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({ message: "Gagal memperbarui stok", error: error.message });
  }
});

router.post("/purchases", requireLogin, async (req, res) => {
  const userId = req.user.id;
  const { items } = req.body; // Format: [{ product_id: 1, quantity: 2 }]

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Daftar barang pembelian kosong" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let totalPrice = 0;
    const processedItems = [];

    for (const item of items) {
      const prodRes = await client.query(
        "SELECT id, name, price, stock FROM products WHERE id = $1 FOR UPDATE",
        [item.product_id]
      );

      if (prodRes.rows.length === 0) {
        throw new Error(`Produk dengan ID ${item.product_id} tidak ditemukan`);
      }

      const product = prodRes.rows[0];

      if (product.stock < item.quantity) {
        throw new Error(`Stok untuk "${product.name}" tidak mencukupi (tersisa: ${product.stock})`);
      }

      totalPrice += Number(product.price) * Number(item.quantity);
      processedItems.push({
        product_id: product.id,
        quantity: Number(item.quantity),
        price: Number(product.price),
      });
    }

    const transRes = await client.query(
      "INSERT INTO transactions (user_id, total_price, status) VALUES ($1, $2, $3) RETURNING id, created_at",
      [userId, totalPrice, "COMPLETED"]
    );
    const transaction = transRes.rows[0];

    for (const item of processedItems) {
      await client.query(
        "UPDATE products SET stock = stock - $1 WHERE id = $2",
        [item.quantity, item.product_id]
      );

      await client.query(
        "INSERT INTO transaction_items (transaction_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)",
        [transaction.id, item.product_id, item.quantity, item.price]
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      message: "Pembelian berhasil dicatat dan stok telah dikurangi",
      transaction_id: transaction.id,
      total_price: totalPrice,
      created_at: transaction.created_at,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    res.status(400).json({ message: error.message });
  } finally {
    client.release();
  }
});

router.get("/purchases/history", requireLogin, async (req, res) => {
  const { id: userId, role } = req.user;

  try {
    let query = `
      SELECT 
        t.id AS transaction_id,
        t.total_price,
        t.status,
        t.created_at,
        u.username AS buyer_name,
        json_agg(
          json_build_object(
            'product_id', ti.product_id,
            'product_name', p.name,
            'quantity', ti.quantity,
            'price', ti.price
          )
        ) AS items
      FROM transactions t
      LEFT JOIN users u ON t.user_id = u.id
      LEFT JOIN transaction_items ti ON t.id = ti.transaction_id
      LEFT JOIN products p ON ti.product_id = p.id
    `;

    const params = [];
    if (role !== "admin") {
      query += " WHERE t.user_id = $1";
      params.push(userId);
    }

    query += " GROUP BY t.id, u.username ORDER BY t.created_at DESC";

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil riwayat pembelian", error: error.message });
  }
});

export default router;