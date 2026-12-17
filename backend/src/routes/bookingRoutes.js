import express from "express";
import crypto from "crypto";
import pool from "../db.js";
import { requireLogin, requireAdmin } from "../middleware/auth.js";

const router = express.Router();
const JAM_AMBIL = 24;

class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function buatKode() {
  return crypto.randomBytes(4).toString("hex").toUpperCase();
}

async function kembalikanStok(client, bookingId, alasan, userId) {
  const items = await client.query(
    "SELECT produk_id, jumlah FROM booking_item WHERE booking_id = $1",
    [bookingId]
  );

  for (const it of items.rows) {
    const upd = await client.query(
      "UPDATE produk SET stok = stok + $1, updated_at = NOW() WHERE id = $2 RETURNING stok",
      [it.jumlah, it.produk_id]
    );
    await client.query(
      `INSERT INTO riwayat_stok (produk_id, user_id, perubahan, stok_akhir, alasan, keterangan)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [it.produk_id, userId, it.jumlah, upd.rows[0].stok, alasan, `Booking #${bookingId}`]
    );
  }
}

export async function jalankanKedaluwarsa() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const hangus = await client.query(
      `UPDATE booking SET status = 'kedaluwarsa'
       WHERE status = 'menunggu' AND batas_ambil < NOW()
       RETURNING id`
    );
    for (const b of hangus.rows) {
      await kembalikanStok(client, b.id, "booking_hangus", null);
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Gagal memproses booking kedaluwarsa:", err.message);
  } finally {
    client.release();
  }
}

router.get("/produk", async (req, res) => {
  try {
    const hasil = await pool.query(
      `SELECT p.id, p.nama, p.harga, p.stok, p.satuan, k.nama AS kategori
       FROM produk p
       LEFT JOIN kategori k ON k.id = p.kategori_id
       WHERE p.aktif = TRUE
       ORDER BY p.nama`
    );
    res.json(hasil.rows);
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil produk" });
  }
});

router.post("/", requireLogin, async (req, res) => {
  const { items, catatan } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Pilih minimal satu produk" });
  }
  for (const it of items) {
    if (!Number.isInteger(Number(it.produk_id)) || !(Number(it.jumlah) > 0)) {
      return res.status(400).json({ message: "Data produk atau jumlah tidak valid" });
    }
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const kode = buatKode();
    const booking = await client.query(
      `INSERT INTO booking (kode, user_id, batas_ambil, catatan)
       VALUES ($1, $2, NOW() + ($3 * INTERVAL '1 hour'), $4)
       RETURNING id, kode, batas_ambil`,
      [kode, req.user.id, JAM_AMBIL, catatan || null]
    );
    const bookingId = booking.rows[0].id;

    for (const it of items) {
      const jumlah = Number(it.jumlah);

      const p = await client.query(
        "SELECT id, nama, harga, stok FROM produk WHERE id = $1 AND aktif = TRUE FOR UPDATE",
        [it.produk_id]
      );
      if (p.rows.length === 0) {
        throw new AppError(400, `Produk ID ${it.produk_id} tidak ditemukan`);
      }
      const produk = p.rows[0];
      if (produk.stok < jumlah) {
        throw new AppError(400, `Stok "${produk.nama}" tidak cukup (tersisa: ${produk.stok})`);
      }

      const upd = await client.query(
        "UPDATE produk SET stok = stok - $1, updated_at = NOW() WHERE id = $2 RETURNING stok",
        [jumlah, produk.id]
      );
      await client.query(
        "INSERT INTO booking_item (booking_id, produk_id, jumlah, harga_satuan) VALUES ($1, $2, $3, $4)",
        [bookingId, produk.id, jumlah, produk.harga]
      );
      await client.query(
        `INSERT INTO riwayat_stok (produk_id, user_id, perubahan, stok_akhir, alasan, keterangan)
         VALUES ($1, $2, $3, $4, 'booking', $5)`,
        [produk.id, req.user.id, -jumlah, upd.rows[0].stok, `Booking ${kode}`]
      );
    }

    await client.query("COMMIT");
    res.status(201).json({
      message: "Booking berhasil dibuat. Tunjukkan kode saat mengambil barang.",
      booking: booking.rows[0],
    });
  } catch (err) {
    await client.query("ROLLBACK");
    res.status(err.status || 500).json({ message: err.message });
  } finally {
    client.release();
  }
});

router.get("/saya", requireLogin, async (req, res) => {
  try {
    const hasil = await pool.query(
      `SELECT b.id, b.kode, b.status, b.batas_ambil, b.created_at, b.diambil_at,
              COALESCE(
                json_agg(
                  json_build_object(
                    'produk_id', bi.produk_id,
                    'nama', p.nama,
                    'jumlah', bi.jumlah,
                    'harga_satuan', bi.harga_satuan
                  )
                ) FILTER (WHERE bi.id IS NOT NULL), '[]'
              ) AS items
       FROM booking b
       LEFT JOIN booking_item bi ON bi.booking_id = b.id
       LEFT JOIN produk p ON p.id = bi.produk_id
       WHERE b.user_id = $1
       GROUP BY b.id
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    res.json(hasil.rows);
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil booking" });
  }
});

router.put("/:id/batal", requireLogin, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const b = await client.query(
      "SELECT id, user_id, status FROM booking WHERE id = $1 FOR UPDATE",
      [req.params.id]
    );
    if (b.rows.length === 0) throw new AppError(404, "Booking tidak ditemukan");

    const booking = b.rows[0];
    if (booking.user_id !== req.user.id && req.user.role !== "admin") {
      throw new AppError(403, "Anda tidak bisa membatalkan booking ini");
    }
    if (booking.status !== "menunggu") {
      throw new AppError(400, `Booking sudah berstatus ${booking.status}`);
    }

    await client.query("UPDATE booking SET status = 'dibatalkan' WHERE id = $1", [booking.id]);
    await kembalikanStok(client, booking.id, "booking_batal", req.user.id);

    await client.query("COMMIT");
    res.json({ message: "Booking dibatalkan dan stok dikembalikan" });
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
      `SELECT b.id, b.kode, b.status, b.batas_ambil, b.created_at, u.nama AS nama_pembeli,
              COALESCE(
                json_agg(
                  json_build_object(
                    'produk_id', bi.produk_id,
                    'nama', p.nama,
                    'jumlah', bi.jumlah,
                    'harga_satuan', bi.harga_satuan
                  )
                ) FILTER (WHERE bi.id IS NOT NULL), '[]'
              ) AS items
       FROM booking b
       JOIN users u ON u.id = b.user_id
       LEFT JOIN booking_item bi ON bi.booking_id = b.id
       LEFT JOIN produk p ON p.id = bi.produk_id
       GROUP BY b.id, u.nama
       ORDER BY b.created_at DESC`
    );
    res.json(hasil.rows);
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil daftar booking" });
  }
});

router.put("/:id/ambil", requireAdmin, async (req, res) => {
  const kodeInput = String(req.body.kode || "").trim().toUpperCase();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const b = await client.query(
      "SELECT id, kode, status, batas_ambil < NOW() AS lewat FROM booking WHERE id = $1 FOR UPDATE",
      [req.params.id]
    );
    if (b.rows.length === 0) throw new AppError(404, "Booking tidak ditemukan");

    const booking = b.rows[0];
    if (booking.status !== "menunggu") {
      throw new AppError(400, `Booking berstatus ${booking.status}`);
    }

    if (booking.lewat) {
      await client.query("UPDATE booking SET status = 'kedaluwarsa' WHERE id = $1", [booking.id]);
      await kembalikanStok(client, booking.id, "booking_hangus", null);
      await client.query("COMMIT");
      return res.status(400).json({ message: "Booking sudah lewat batas ambil. Stok sudah dikembalikan." });
    }

    if (kodeInput !== booking.kode) {
      throw new AppError(400, "Kode booking tidak cocok");
    }

    await client.query(
      "UPDATE booking SET status = 'diambil', diambil_at = NOW() WHERE id = $1",
      [booking.id]
    );

    const total = await client.query(
      "SELECT COALESCE(SUM(jumlah * harga_satuan), 0) AS total FROM booking_item WHERE booking_id = $1",
      [booking.id]
    );
    const pembelian = await client.query(
      `INSERT INTO pembelian (admin_id, booking_id, total, catatan)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [req.user.id, booking.id, total.rows[0].total, `Diambil dari booking ${booking.kode}`]
    );
    await client.query(
      `INSERT INTO pembelian_item (pembelian_id, produk_id, jumlah, harga_satuan)
       SELECT $1, produk_id, jumlah, harga_satuan FROM booking_item WHERE booking_id = $2`,
      [pembelian.rows[0].id, booking.id]
    );

    await client.query("COMMIT");
    res.json({ message: "Pengambilan dikonfirmasi dan tercatat sebagai pembelian" });
  } catch (err) {
    await client.query("ROLLBACK");
    res.status(err.status || 500).json({ message: err.message });
  } finally {
    client.release();
  }
});

export default router;