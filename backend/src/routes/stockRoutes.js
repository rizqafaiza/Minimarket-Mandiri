import express from "express";
import pool from "../db.js";
import { requireLogin, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Endpoint: PUT /api/stok/produk/:id
router.put("/produk/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { stok } = req.body;

  if (stok === undefined || Number(stok) < 0) {
    return res.status(400).json({ message: "Jumlah stok tidak valid" });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const lama = await client.query(
      "SELECT id, stok FROM produk WHERE id = $1 FOR UPDATE",
      [id]
    );
    if (lama.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    const stokLama = lama.rows[0].stok;
    const stokBaru = Number(stok);
    const perubahan = stokBaru - stokLama;

    const result = await client.query(
      "UPDATE produk SET stok = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
      [stokBaru, id]
    );

    await client.query(
      `INSERT INTO riwayat_stok (produk_id, user_id, perubahan, stok_akhir, alasan, keterangan)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        id,
        req.user.id,
        perubahan,
        stokBaru,
        perubahan >= 0 ? "tambah_stok" : "koreksi",
        "Update stok oleh admin",
      ]
    );

    await client.query("COMMIT");
    res.json({
      message: "Stok berhasil diperbarui",
      produk: result.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");
    res.status(500).json({ message: "Gagal memperbarui stok", error: error.message });
  } finally {
    client.release();
  }
});

// Endpoint: POST /api/stok/pembelian
router.post("/pembelian", requireAdmin, async (req, res) => {
  const adminId = req.user.id;
  const { items, catatan } = req.body; // Format: [{ produk_id: 1, jumlah: 2 }]

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Daftar barang pembelian kosong" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let total = 0;
    const processedItems = [];

    for (const item of items) {
      const prodRes = await client.query(
        "SELECT id, nama, harga, stok FROM produk WHERE id = $1 AND aktif = TRUE FOR UPDATE",
        [item.produk_id]
      );

      if (prodRes.rows.length === 0) {
        throw new Error(`Produk dengan ID ${item.produk_id} tidak ditemukan`);
      }

      const produk = prodRes.rows[0];
      const jumlah = Number(item.jumlah);

      if (produk.stok < jumlah) {
        throw new Error(`Stok untuk "${produk.nama}" tidak mencukupi (tersisa: ${produk.stok})`);
      }

      total += Number(produk.harga) * jumlah;
      processedItems.push({
        produk_id: produk.id,
        jumlah,
        harga_satuan: Number(produk.harga),
        stok_akhir: produk.stok - jumlah,
      });
    }

    const transRes = await client.query(
      "INSERT INTO pembelian (admin_id, total, catatan) VALUES ($1, $2, $3) RETURNING id, created_at",
      [adminId, total, catatan || "Pembelian langsung di toko"]
    );
    const pembelian = transRes.rows[0];

    for (const item of processedItems) {
      await client.query(
        "UPDATE produk SET stok = $1, updated_at = NOW() WHERE id = $2",
        [item.stok_akhir, item.produk_id]
      );

      await client.query(
        "INSERT INTO pembelian_item (pembelian_id, produk_id, jumlah, harga_satuan) VALUES ($1, $2, $3, $4)",
        [pembelian.id, item.produk_id, item.jumlah, item.harga_satuan]
      );

      await client.query(
        `INSERT INTO riwayat_stok (produk_id, user_id, perubahan, stok_akhir, alasan, keterangan)
         VALUES ($1, $2, $3, $4, 'pembelian', $5)`,
        [item.produk_id, adminId, -item.jumlah, item.stok_akhir, `Pembelian #${pembelian.id}`]
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      message: "Pembelian berhasil dicatat dan stok telah dikurangi",
      pembelian_id: pembelian.id,
      total,
      created_at: pembelian.created_at,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    res.status(400).json({ message: error.message });
  } finally {
    client.release();
  }
});

// Endpoint: GET /api/stok/pembelian/riwayat
router.get("/pembelian/riwayat", requireLogin, async (req, res) => {
  const { id: userId, role } = req.user;

  try {
    let query = `
      SELECT
        pb.id AS pembelian_id,
        pb.total,
        pb.catatan,
        pb.created_at,
        u.nama AS nama_admin,
        COALESCE(
          json_agg(
            json_build_object(
              'produk_id', pi.produk_id,
              'nama_produk', p.nama,
              'jumlah', pi.jumlah,
              'harga_satuan', pi.harga_satuan
            )
          ) FILTER (WHERE pi.id IS NOT NULL), '[]'
        ) AS items
      FROM pembelian pb
      LEFT JOIN users u ON pb.admin_id = u.id
      LEFT JOIN pembelian_item pi ON pb.id = pi.pembelian_id
      LEFT JOIN produk p ON pi.produk_id = p.id
    `;

    const params = [];
    if (role !== "admin") {
      query += " WHERE pb.admin_id = $1";
      params.push(userId);
    }

    query += " GROUP BY pb.id, u.nama ORDER BY pb.created_at DESC";

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil riwayat pembelian", error: error.message });
  }
});

export default router;