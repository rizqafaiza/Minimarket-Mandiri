-- =====================================================================
-- schema.sql : struktur database Toko Kelontong
-- Aman dijalankan berulang (IF NOT EXISTS). Jalankan DULU sebelum seed.sql
--
-- ATURAN STOK & BOOKING (disepakati tim, ubah di sini jika berubah):
--   1. Saat booking dibuat      -> stok produk BERKURANG (stok "ditahan")
--   2. Booking dibatalkan/hangus -> stok DIKEMBALIKAN
--   3. Booking diambil (admin)   -> stok tidak berubah lagi
--   4. Pembelian langsung (admin)-> stok BERKURANG
--   5. Admin menambah stok       -> stok BERTAMBAH
--   Semua perubahan stok dicatat di tabel riwayat_stok.
--   Lakukan perubahan stok di dalam TRANSAKSI (BEGIN ... COMMIT) dan
--   kunci barisnya (SELECT ... FOR UPDATE) agar tidak terjadi stok minus.
-- =====================================================================

-- ---------- USERS (fitur A) ----------
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(10)  NOT NULL DEFAULT 'pembeli' CHECK (role IN ('pembeli', 'admin')),
  created_at    TIMESTAMP DEFAULT NOW()
);

-- ---------- KATEGORI & PRODUK (fitur B) ----------
CREATE TABLE IF NOT EXISTS kategori (
  id   SERIAL PRIMARY KEY,
  nama VARCHAR(80) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS produk (
  id           SERIAL PRIMARY KEY,
  kategori_id  INTEGER REFERENCES kategori(id) ON DELETE SET NULL,
  nama         VARCHAR(150) UNIQUE NOT NULL,
  deskripsi    TEXT,
  harga        INTEGER NOT NULL CHECK (harga >= 0),          -- dalam rupiah
  stok         INTEGER NOT NULL DEFAULT 0 CHECK (stok >= 0), -- cegah stok minus
  stok_minimum INTEGER NOT NULL DEFAULT 5 CHECK (stok_minimum >= 0), -- batas "menipis"
  satuan       VARCHAR(20) NOT NULL DEFAULT 'pcs',
  gambar_url   VARCHAR(255),
  aktif        BOOLEAN NOT NULL DEFAULT TRUE,                -- FALSE = disembunyikan dari katalog
  created_at   TIMESTAMP DEFAULT NOW(),
  updated_at   TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_produk_kategori ON produk(kategori_id);
CREATE INDEX IF NOT EXISTS idx_produk_nama     ON produk(LOWER(nama));

-- ---------- RIWAYAT STOK (fitur C) ----------
-- Jejak audit: siapa mengubah stok, kapan, dan kenapa.
CREATE TABLE IF NOT EXISTS riwayat_stok (
  id          SERIAL PRIMARY KEY,
  produk_id   INTEGER NOT NULL REFERENCES produk(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  perubahan   INTEGER NOT NULL,        -- + masuk, - keluar
  stok_akhir  INTEGER NOT NULL,
  alasan      VARCHAR(30) NOT NULL CHECK (alasan IN
              ('tambah_stok', 'koreksi', 'pembelian', 'booking', 'booking_batal', 'booking_hangus')),
  keterangan  VARCHAR(255),
  created_at  TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_riwayat_produk ON riwayat_stok(produk_id, created_at DESC);

-- ---------- PEMBELIAN / TRANSAKSI DI TOKO (fitur C) ----------
CREATE TABLE IF NOT EXISTS pembelian (
  id          SERIAL PRIMARY KEY,
  admin_id    UUID REFERENCES users(id) ON DELETE SET NULL,  -- admin yang mencatat
  booking_id  INTEGER,                                          -- diisi jika berasal dari booking
  total       INTEGER NOT NULL DEFAULT 0 CHECK (total >= 0),
  catatan     VARCHAR(255),
  created_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pembelian_item (
  id            SERIAL PRIMARY KEY,
  pembelian_id  INTEGER NOT NULL REFERENCES pembelian(id) ON DELETE CASCADE,
  produk_id     INTEGER NOT NULL REFERENCES produk(id),
  jumlah        INTEGER NOT NULL CHECK (jumlah > 0),
  harga_satuan  INTEGER NOT NULL CHECK (harga_satuan >= 0)      -- harga saat transaksi
);

CREATE INDEX IF NOT EXISTS idx_pembelian_tanggal ON pembelian(created_at DESC);

-- ---------- BOOKING (fitur D) ----------
CREATE TABLE IF NOT EXISTS booking (
  id            SERIAL PRIMARY KEY,
  kode          VARCHAR(12) UNIQUE NOT NULL,       -- ditunjukkan pembeli saat menjemput
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status        VARCHAR(12) NOT NULL DEFAULT 'menunggu'
                CHECK (status IN ('menunggu', 'diambil', 'dibatalkan', 'kedaluwarsa')),
  batas_ambil   TIMESTAMP NOT NULL,                -- lewat dari ini -> kedaluwarsa, stok kembali
  catatan       VARCHAR(255),
  created_at    TIMESTAMP DEFAULT NOW(),
  diambil_at    TIMESTAMP
);

CREATE TABLE IF NOT EXISTS booking_item (
  id            SERIAL PRIMARY KEY,
  booking_id    INTEGER NOT NULL REFERENCES booking(id) ON DELETE CASCADE,
  produk_id     INTEGER NOT NULL REFERENCES produk(id),
  jumlah        INTEGER NOT NULL CHECK (jumlah > 0),
  harga_satuan  INTEGER NOT NULL CHECK (harga_satuan >= 0)
);

CREATE INDEX IF NOT EXISTS idx_booking_user   ON booking(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_booking_status ON booking(status, batas_ambil);

-- relasi pembelian -> booking (dibuat terpisah karena booking dibuat setelah pembelian)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_pembelian_booking') THEN
    ALTER TABLE pembelian
      ADD CONSTRAINT fk_pembelian_booking
      FOREIGN KEY (booking_id) REFERENCES booking(id) ON DELETE SET NULL;
  END IF;
END $$;