import express from "express";
import pool from "../db.js";
import { requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/", requireAdmin, async (req, res) => {
  const { items, catatan } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Daftar barang pembelian kosong" });
  }
  for (const it of items) {
    if (!Number.isInteger(Number(it.produk_id)) || !(Number(it.jumlah) > 0)) {
      return res.status(400).json({ message: "Data produk atau jumlah tidak valid" });
    }
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const pembelian = await client.query(
      `INSERT INTO pembelian (admin_id, total, catatan)
       VALUES ($1, 0, $2) RETURNING id`,
      [req.user.id, catatan || null]
    );
    const pembelianId = pembelian.rows[0].id;
    let total = 0;

    for (const it of items) {
      const jumlah = Number(it.jumlah);

      const p = await client.query(
        "SELECT id, nama, harga, stok FROM produk WHERE id = $1 FOR UPDATE",
        [it.produk_id]
      );
      if (p.rows.length === 0) {
        throw Object.assign(new Error(`Produk ID ${it.produk_id} tidak ditemukan`), { status: 400 });
      }
      const produk = p.rows[0];
      if (produk.stok < jumlah) {
        throw Object.assign(
          new Error(`Stok "${produk.nama}" tidak cukup (tersisa: ${produk.stok})`),
          { status: 400 }
        );
      }

      const upd = await client.query(
        "UPDATE produk SET stok = stok - $1, updated_at = NOW() WHERE id = $2 RETURNING stok",
        [jumlah, produk.id]
      );
      await client.query(
        "INSERT INTO pembelian_item (pembelian_id, produk_id, jumlah, harga_satuan) VALUES ($1, $2, $3, $4)",
        [pembelianId, produk.id, jumlah, produk.harga]
      );
      await client.query(
        `INSERT INTO riwayat_stok (produk_id, user_id, perubahan, stok_akhir, alasan, keterangan)
         VALUES ($1, $2, $3, $4, 'pembelian', $5)`,
        [produk.id, req.user.id, -jumlah, upd.rows[0].stok, `Pembelian #${pembelianId}`]
      );

      total += produk.harga * jumlah;
    }

    await client.query("UPDATE pembelian SET total = $1 WHERE id = $2", [total, pembelianId]);
    await client.query("COMMIT");

    res.status(201).json({
      message: "Pembelian berhasil dicatat dan stok telah dikurangi",
      pembelian_id: pembelianId,
      total,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    res.status(err.status || 500).json({ message: err.message });
  } finally {
    client.release();
  }
});

router.get("/", requireAdmin, async (req, res) => {
  try {
    const hasil = await pool.query(
      `SELECT pb.id, pb.total, pb.catatan, pb.created_at, u.nama AS admin,
              COALESCE(
                json_agg(json_build_object('nama', p.nama, 'jumlah', pi.jumlah, 'harga_satuan', pi.harga_satuan))
                FILTER (WHERE pi.id IS NOT NULL), '[]'
              ) AS items
       FROM pembelian pb
       LEFT JOIN users u ON u.id = pb.admin_id
       LEFT JOIN pembelian_item pi ON pi.pembelian_id = pb.id
       LEFT JOIN produk p ON p.id = pi.produk_id
       GROUP BY pb.id, u.nama
       ORDER BY pb.created_at DESC`
    );
    res.json(hasil.rows);
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil riwayat pembelian" });
  }
});

export default router;
