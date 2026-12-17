import express from "express";
import pool from "../db.js";
import { requireLogin, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/produk", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, nama, harga, stok, satuan, deskripsi, kategori_id, gambar_url FROM produk WHERE aktif = TRUE ORDER BY id ASC"
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil daftar produk", error: error.message });
  }
});


router.put("/products/:id/stock", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { stock } = req.body;

  if (stock === undefined || Number(stock) < 0) {
    return res.status(400).json({ message: "Jumlah stok tidak valid" });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const oldRes = await client.query("SELECT stok FROM produk WHERE id = $1 FOR UPDATE", [id]);
    if (oldRes.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    const oldStock = Number(oldRes.rows[0].stok);
    const newStock = Number(stock);

    const result = await client.query(
      "UPDATE produk SET stok = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
      [newStock, id]
    );

    await client.query(
      "INSERT INTO riwayat_stok (produk_id, user_id, perubahan, stok_akhir, alasan, keterangan) VALUES ($1, $2, $3, $4, $5, $6)",
      [id, req.user.id, newStock - oldStock, newStock, "koreksi", "Update stok manual"]
    );

    await client.query("COMMIT");
    res.json({
      message: "Stok berhasil diperbarui",
      product: result.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");
    res.status(500).json({ message: "Gagal memperbarui stok", error: error.message });
  } finally {
    client.release();
  }
});

router.post("/purchases", requireLogin, async (req, res) => {
  const userId = req.user.id;
  const { items } = req.body; // Format: [{ product_id: 1, quantity: 2 }] atau [{ produk_id: 1, jumlah: 2 }]

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Daftar barang pembelian kosong" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let totalPrice = 0;
    const processedItems = [];

    for (const item of items) {
      const produkId = item.produk_id ?? item.product_id;
      const jumlah = Number(item.jumlah ?? item.quantity);

      const prodRes = await client.query(
        "SELECT id, nama, harga, stok FROM produk WHERE id = $1 FOR UPDATE",
        [produkId]
      );

      if (prodRes.rows.length === 0) {
        throw new Error(`Produk dengan ID ${produkId} tidak ditemukan`);
      }

      const product = prodRes.rows[0];

      if (product.stok < jumlah) {
        throw new Error(`Stok untuk "${product.nama}" tidak mencukupi (tersisa: ${product.stok})`);
      }

      totalPrice += Number(product.harga) * jumlah;
      processedItems.push({
        produk_id: product.id,
        jumlah,
        harga_satuan: Number(product.harga),
        stok_akhir: product.stok - jumlah,
      });
    }

    const transRes = await client.query(
      "INSERT INTO pembelian (admin_id, total) VALUES ($1, $2) RETURNING id, created_at",
      [userId, totalPrice]
    );
    const transaction = transRes.rows[0];

    for (const item of processedItems) {
      await client.query(
        "UPDATE produk SET stok = stok - $1, updated_at = NOW() WHERE id = $2",
        [item.jumlah, item.produk_id]
      );

      await client.query(
        "INSERT INTO pembelian_item (pembelian_id, produk_id, jumlah, harga_satuan) VALUES ($1, $2, $3, $4)",
        [transaction.id, item.produk_id, item.jumlah, item.harga_satuan]
      );

      await client.query(
        "INSERT INTO riwayat_stok (produk_id, user_id, perubahan, stok_akhir, alasan, keterangan) VALUES ($1, $2, $3, $4, $5, $6)",
        [item.produk_id, userId, -item.jumlah, item.stok_akhir, "pembelian", `Pembelian #${transaction.id}`]
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      message: "Pembelian berhasil dicatat dan stok telah dikurangi",
      transaction_id: transaction.id,
      total_price: totalPrice,
      total: totalPrice,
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
        t.total AS total_price,
        t.created_at,
        u.nama AS buyer_name,
        json_agg(
          json_build_object(
            'product_id', ti.produk_id,
            'product_name', p.nama,
            'quantity', ti.jumlah,
            'price', ti.harga_satuan
          )
        ) AS items
      FROM pembelian t
      LEFT JOIN users u ON t.admin_id = u.id
      LEFT JOIN pembelian_item ti ON t.id = ti.pembelian_id
      LEFT JOIN produk p ON ti.produk_id = p.id
    `;

    const params = [];
    if (role !== "admin") {
      query += " WHERE t.admin_id = $1";
      params.push(userId);
    }

    query += " GROUP BY t.id, u.nama ORDER BY t.created_at DESC";

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil riwayat pembelian", error: error.message });
  }
});

export default router;