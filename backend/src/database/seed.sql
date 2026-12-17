INSERT INTO kategori (nama) VALUES
  ('Sembako'),
  ('Minuman'),
  ('Makanan Ringan'),
  ('Mie & Makanan Instan'),
  ('Bumbu Dapur'),
  ('Kebersihan & Rumah Tangga'),
  ('Perawatan Diri')
ON CONFLICT (nama) DO NOTHING;

INSERT INTO produk (kategori_id, nama, deskripsi, harga, stok, stok_minimum, satuan, aktif) VALUES
  ((SELECT id FROM kategori WHERE nama = 'Minuman'), 'Galon Aqua 19L', 'Air minum galon 19 liter isi ulang', 20000, 25, 5, 'galon', TRUE),
  ((SELECT id FROM kategori WHERE nama = 'Minuman'), 'Galon Le Minerale 15L', 'Air minum galon sekali pakai 15 liter', 22000, 20, 5, 'galon', TRUE),
  ((SELECT id FROM kategori WHERE nama = 'Sembako'), 'Gas LPG 3kg', 'Tabung gas elpiji 3kg', 22000, 15, 5, 'tabung', TRUE),
  ((SELECT id FROM kategori WHERE nama = 'Sembako'), 'Beras Ramos 5kg', 'Beras pulen kualitas baik 5kg', 72000, 20, 5, 'karung', TRUE),
  ((SELECT id FROM kategori WHERE nama = 'Sembako'), 'Telur Ayam 1 Papan', 'Telur ayam negeri 1 papan (30 butir)', 55000, 12, 3, 'papan', TRUE),
  ((SELECT id FROM kategori WHERE nama = 'Sembako'), 'Minyak Goreng 2L', 'Minyak goreng kemasan 2 liter', 36000, 18, 5, 'pouch', TRUE),
  ((SELECT id FROM kategori WHERE nama = 'Sembako'), 'Gula Pasir 1kg', 'Gula pasir putih kemasan 1kg', 18000, 25, 5, 'kg', TRUE),
  ((SELECT id FROM kategori WHERE nama = 'Mie & Makanan Instan'), 'Indomie Goreng', 'Mi instan goreng original', 3500, 100, 20, 'bungkus', TRUE),
  ((SELECT id FROM kategori WHERE nama = 'Mie & Makanan Instan'), 'Indomie Kuah Soto', 'Mi instan kuah rasa soto', 3500, 80, 20, 'bungkus', TRUE),
  ((SELECT id FROM kategori WHERE nama = 'Makanan Ringan'), 'Chitato Lite 68g', 'Keripik kentang rasa rumput laut', 11000, 30, 5, 'bungkus', TRUE),
  ((SELECT id FROM kategori WHERE nama = 'Minuman'), 'Teh Botol 450ml', 'Minuman teh melati botol 450ml', 5000, 48, 10, 'botol', TRUE),
  ((SELECT id FROM kategori WHERE nama = 'Kebersihan & Rumah Tangga'), 'Sapu Ijuk', 'Sapu ijuk lantai gagang kayu', 25000, 10, 3, 'pcs', TRUE),
  ((SELECT id FROM kategori WHERE nama = 'Kebersihan & Rumah Tangga'), 'Sabun Cuci Piring 750ml', 'Sabun cuci piring ekstrak jeruk nipis', 15000, 20, 5, 'pouch', TRUE)
ON CONFLICT (nama) DO NOTHING;