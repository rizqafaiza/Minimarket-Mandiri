INSERT INTO kategori (nama) VALUES
  ('Sembako'),
  ('Minuman'),
  ('Makanan Ringan'),
  ('Mie & Makanan Instan'),
  ('Bumbu Dapur'),
  ('Kebersihan & Rumah Tangga'),
  ('Perawatan Diri')
ON CONFLICT (nama) DO NOTHING;