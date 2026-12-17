import express from "express";
import pool from "../db.js";
import { requireAdmin } from "../middleware/auth.js";

const router = express.Router();
export const kategoriRouter = express.Router();

const STATUS_STOK_SQL = `
  CASE
    WHEN produk.stok <= 0 THEN 'habis'
    WHEN produk.stok <= produk.stok_minimum THEN 'menipis'
    ELSE 'tersedia'
  END`;

const KOLOM_PRODUK = `
  produk.id, produk.kategori_id, kategori.nama AS nama_kategori,
  produk.nama, produk.deskripsi, produk.harga, produk.stok,
  produk.stok_minimum, produk.satuan, produk.gambar_url, produk.aktif,
  ${STATUS_STOK_SQL} AS status_stok,
  produk.created_at, produk.updated_at`;

const DARI_PRODUK = `FROM produk LEFT JOIN kategori ON kategori.id = produk.kategori_id`;

const URUTAN_DIIZINKAN = {
  nama: "produk.nama ASC",
  harga_termurah: "produk.harga ASC, produk.nama ASC",
  harga_termahal: "produk.harga DESC, produk.nama ASC",
  terbaru: "produk.created_at DESC, produk.id DESC",
};

const KONDISI_KETERSEDIAAN = {
  tersedia: "produk.stok > produk.stok_minimum",
  menipis: "produk.stok > 0 AND produk.stok <= produk.stok_minimum",
  habis: "produk.stok <= 0",
};

function ubahKeBilanganBulat(nilai) {
  if (nilai === undefined || nilai === null || nilai === "") return NaN;
  const angka = Number(nilai);
  return Number.isInteger(angka) ? angka : NaN;
}

function validasiProduk(body, { termasukStok }) {
  const nama = typeof body.nama === "string" ? body.nama.trim() : "";
  if (!nama) return { pesanError: "Nama produk wajib diisi" };
  if (nama.length > 150) return { pesanError: "Nama produk maksimal 150 karakter" };

  const harga = ubahKeBilanganBulat(body.harga);
  if (Number.isNaN(harga) || harga < 0) {
    return { pesanError: "Harga harus berupa bilangan bulat dan tidak boleh negatif" };
  }

  const stokMinimum =
    body.stok_minimum === undefined || body.stok_minimum === ""
      ? 5
      : ubahKeBilanganBulat(body.stok_minimum);
  if (Number.isNaN(stokMinimum) || stokMinimum < 0) {
    return { pesanError: "Stok minimum harus berupa bilangan bulat dan tidak boleh negatif" };
  }

  let stok = 0;
  if (termasukStok && body.stok !== undefined && body.stok !== "") {
    stok = ubahKeBilanganBulat(body.stok);
    if (Number.isNaN(stok) || stok < 0) {
      return { pesanError: "Stok awal harus berupa bilangan bulat dan tidak boleh negatif" };
    }
  }

  let kategoriId = null;
  if (body.kategori_id !== undefined && body.kategori_id !== null && body.kategori_id !== "") {
    kategoriId = ubahKeBilanganBulat(body.kategori_id);
    if (Number.isNaN(kategoriId)) return { pesanError: "Kategori tidak valid" };
  }

  const satuan = typeof body.satuan === "string" && body.satuan.trim() ? body.satuan.trim() : "pcs";
  if (satuan.length > 20) return { pesanError: "Satuan maksimal 20 karakter" };

  const gambarUrl =
    typeof body.gambar_url === "string" && body.gambar_url.trim() ? body.gambar_url.trim() : null;
  if (gambarUrl && gambarUrl.length > 255) return { pesanError: "URL gambar maksimal 255 karakter" };

  const deskripsi =
    typeof body.deskripsi === "string" && body.deskripsi.trim() ? body.deskripsi.trim() : null;

  const aktif = body.aktif === undefined ? true : Boolean(body.aktif);

  return {
    data: { nama, kategoriId, deskripsi, harga, stok, stokMinimum, satuan, gambarUrl, aktif },
  };
}

function tanganiErrorDatabase(error, res) {
  if (error.code === "23505") {
    return res.status(409).json({ message: "Nama produk sudah dipakai produk lain" });
  }
  if (error.code === "23503") {
    return res.status(400).json({ message: "Kategori tidak ditemukan" });
  }
  console.error(error);
  return res.status(500).json({ message: "Terjadi kesalahan pada server" });
}

router.get("/", async (req, res) => {
  try {
    const { cari, kategori_id, harga_minimum, harga_maksimum, ketersediaan, urutan } = req.query;

    const kondisi = ["produk.aktif = TRUE"];
    const nilai = [];

    if (typeof cari === "string" && cari.trim()) {
      const kataKunciAman = cari.trim().replace(/[\\%_]/g, "\\$&");
      nilai.push(`%${kataKunciAman}%`);
      kondisi.push(
        `(produk.nama ILIKE $${nilai.length} OR produk.deskripsi ILIKE $${nilai.length})`
      );
    }

    if (kategori_id !== undefined && kategori_id !== "") {
      const kategoriId = ubahKeBilanganBulat(kategori_id);
      if (Number.isNaN(kategoriId)) {
        return res.status(400).json({ message: "Kategori tidak valid" });
      }
      nilai.push(kategoriId);
      kondisi.push(`produk.kategori_id = $${nilai.length}`);
    }

    if (harga_minimum !== undefined && harga_minimum !== "") {
      const hargaMinimum = ubahKeBilanganBulat(harga_minimum);
      if (Number.isNaN(hargaMinimum) || hargaMinimum < 0) {
        return res.status(400).json({ message: "Harga minimum tidak valid" });
      }
      nilai.push(hargaMinimum);
      kondisi.push(`produk.harga >= $${nilai.length}`);
    }

    if (harga_maksimum !== undefined && harga_maksimum !== "") {
      const hargaMaksimum = ubahKeBilanganBulat(harga_maksimum);
      if (Number.isNaN(hargaMaksimum) || hargaMaksimum < 0) {
        return res.status(400).json({ message: "Harga maksimum tidak valid" });
      }
      nilai.push(hargaMaksimum);
      kondisi.push(`produk.harga <= $${nilai.length}`);
    }

    if (ketersediaan) {
      if (!KONDISI_KETERSEDIAAN[ketersediaan]) {
        return res.status(400).json({ message: "Filter ketersediaan tidak valid" });
      }
      kondisi.push(KONDISI_KETERSEDIAAN[ketersediaan]);
    }

    const urutanSql = URUTAN_DIIZINKAN[urutan] || URUTAN_DIIZINKAN.nama;

    const hasil = await pool.query(
      `SELECT ${KOLOM_PRODUK}
       ${DARI_PRODUK}
       WHERE ${kondisi.join(" AND ")}
       ORDER BY ${urutanSql}`,
      nilai
    );
    res.json(hasil.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil daftar produk" });
  }
});

router.get("/admin/semua", requireAdmin, async (req, res) => {
  try {
    const hasil = await pool.query(
      `SELECT ${KOLOM_PRODUK} ${DARI_PRODUK} ORDER BY produk.aktif DESC, produk.nama ASC`
    );
    res.json(hasil.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil daftar produk" });
  }
});

router.get("/:id", async (req, res) => {
  const idProduk = ubahKeBilanganBulat(req.params.id);
  if (Number.isNaN(idProduk)) {
    return res.status(400).json({ message: "ID produk tidak valid" });
  }

  try {
    const hasil = await pool.query(
      `SELECT ${KOLOM_PRODUK} ${DARI_PRODUK} WHERE produk.id = $1 AND produk.aktif = TRUE`,
      [idProduk]
    );
    if (hasil.rows.length === 0) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }
    res.json(hasil.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil detail produk" });
  }
});

router.post("/", requireAdmin, async (req, res) => {
  const { pesanError, data } = validasiProduk(req.body, { termasukStok: true });
  if (pesanError) return res.status(400).json({ message: pesanError });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const hasil = await client.query(
      `INSERT INTO produk
         (kategori_id, nama, deskripsi, harga, stok, stok_minimum, satuan, gambar_url, aktif)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id`,
      [
        data.kategoriId,
        data.nama,
        data.deskripsi,
        data.harga,
        data.stok,
        data.stokMinimum,
        data.satuan,
        data.gambarUrl,
        data.aktif,
      ]
    );
    const idProduk = hasil.rows[0].id;

    if (data.stok > 0) {
      await client.query(
        `INSERT INTO riwayat_stok (produk_id, user_id, perubahan, stok_akhir, alasan, keterangan)
         VALUES ($1, $2, $3, $3, 'tambah_stok', 'Stok awal saat produk dibuat')`,
        [idProduk, req.user.id, data.stok]
      );
    }

    await client.query("COMMIT");

    const produkBaru = await pool.query(
      `SELECT ${KOLOM_PRODUK} ${DARI_PRODUK} WHERE produk.id = $1`,
      [idProduk]
    );
    res.status(201).json({ message: "Produk berhasil ditambahkan", produk: produkBaru.rows[0] });
  } catch (error) {
    await client.query("ROLLBACK");
    tanganiErrorDatabase(error, res);
  } finally {
    client.release();
  }
});

router.put("/:id", requireAdmin, async (req, res) => {
  const idProduk = ubahKeBilanganBulat(req.params.id);
  if (Number.isNaN(idProduk)) {
    return res.status(400).json({ message: "ID produk tidak valid" });
  }

  const { pesanError, data } = validasiProduk(req.body, { termasukStok: false });
  if (pesanError) return res.status(400).json({ message: pesanError });

  try {
    const hasil = await pool.query(
      `UPDATE produk
       SET kategori_id = $1, nama = $2, deskripsi = $3, harga = $4,
           stok_minimum = $5, satuan = $6, gambar_url = $7, aktif = $8,
           updated_at = NOW()
       WHERE id = $9
       RETURNING id`,
      [
        data.kategoriId,
        data.nama,
        data.deskripsi,
        data.harga,
        data.stokMinimum,
        data.satuan,
        data.gambarUrl,
        data.aktif,
        idProduk,
      ]
    );
    if (hasil.rows.length === 0) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    const produkBaru = await pool.query(
      `SELECT ${KOLOM_PRODUK} ${DARI_PRODUK} WHERE produk.id = $1`,
      [idProduk]
    );
    res.json({ message: "Produk berhasil diperbarui", produk: produkBaru.rows[0] });
  } catch (error) {
    tanganiErrorDatabase(error, res);
  }
});

router.delete("/:id", requireAdmin, async (req, res) => {
  const idProduk = ubahKeBilanganBulat(req.params.id);
  if (Number.isNaN(idProduk)) {
    return res.status(400).json({ message: "ID produk tidak valid" });
  }

  try {
    const hasil = await pool.query(
      "UPDATE produk SET aktif = FALSE, updated_at = NOW() WHERE id = $1 RETURNING id",
      [idProduk]
    );
    if (hasil.rows.length === 0) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }
    res.json({ message: "Produk dinonaktifkan dan disembunyikan dari katalog" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menonaktifkan produk" });
  }
});

kategoriRouter.get("/", async (req, res) => {
  try {
    const hasil = await pool.query(
      `SELECT kategori.id, kategori.nama,
              COUNT(produk.id) FILTER (WHERE produk.aktif = TRUE)::int AS jumlah_produk
       FROM kategori
       LEFT JOIN produk ON produk.kategori_id = kategori.id
       GROUP BY kategori.id
       ORDER BY kategori.nama`
    );
    res.json(hasil.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal mengambil daftar kategori" });
  }
});

kategoriRouter.post("/", requireAdmin, async (req, res) => {
  const nama = typeof req.body.nama === "string" ? req.body.nama.trim() : "";
  if (!nama) return res.status(400).json({ message: "Nama kategori wajib diisi" });
  if (nama.length > 80) return res.status(400).json({ message: "Nama kategori maksimal 80 karakter" });

  try {
    const hasil = await pool.query(
      "INSERT INTO kategori (nama) VALUES ($1) RETURNING id, nama",
      [nama]
    );
    res.status(201).json({ message: "Kategori berhasil ditambahkan", kategori: hasil.rows[0] });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "Kategori sudah ada" });
    }
    console.error(error);
    res.status(500).json({ message: "Gagal menambahkan kategori" });
  }
});

export default router;