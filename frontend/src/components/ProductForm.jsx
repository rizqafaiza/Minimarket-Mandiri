import { useState } from "react";
import { gaya } from "../utils/produkUtils";

export default function ProductForm({ produk, daftarKategori, onSimpan, onBatal, pesanError }) {
  const modeUbah = Boolean(produk);
  const [form, setForm] = useState({
    nama: produk?.nama ?? "",
    kategori_id: produk?.kategori_id ?? "",
    deskripsi: produk?.deskripsi ?? "",
    harga: produk?.harga ?? "",
    stok: 0,
    stok_minimum: produk?.stok_minimum ?? 5,
    satuan: produk?.satuan ?? "pcs",
    gambar_url: produk?.gambar_url ?? "",
    aktif: produk?.aktif ?? true,
  });
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);

  function ubahIsian(event) {
    const { name, value, type, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  async function kirimForm(event) {
    event.preventDefault();
    setSedangMenyimpan(true);
    await onSimpan(form);
    setSedangMenyimpan(false);
  }

  return (
    <div style={gaya.latarModal}>
      <form style={gaya.modal} onSubmit={kirimForm}>
        <h2 style={{ margin: 0, fontSize: "20px" }}>{modeUbah ? "Ubah Produk" : "Tambah Produk"}</h2>

        <label style={gaya.labelModal}>
          Nama produk
          <input style={gaya.isian} name="nama" value={form.nama} onChange={ubahIsian} maxLength={150} required />
        </label>

        <label style={gaya.labelModal}>
          Kategori
          <select style={gaya.isian} name="kategori_id" value={form.kategori_id} onChange={ubahIsian}>
            <option value="">(Tanpa kategori)</option>
            {daftarKategori.map((kategori) => (
              <option key={kategori.id} value={kategori.id}>
                {kategori.nama}
              </option>
            ))}
          </select>
        </label>

        <label style={gaya.labelModal}>
          Deskripsi
          <textarea style={gaya.isian} name="deskripsi" value={form.deskripsi} onChange={ubahIsian} rows={3} />
        </label>

        <div style={gaya.barisModal}>
          <label style={gaya.labelModal}>
            Harga (Rp)
            <input style={gaya.isian} type="number" min="0" name="harga" value={form.harga} onChange={ubahIsian} required />
          </label>
          <label style={gaya.labelModal}>
            Satuan
            <input style={gaya.isian} name="satuan" value={form.satuan} onChange={ubahIsian} maxLength={20} />
          </label>
        </div>

        <div style={gaya.barisModal}>
          {!modeUbah && (
            <label style={gaya.labelModal}>
              Stok awal
              <input style={gaya.isian} type="number" min="0" name="stok" value={form.stok} onChange={ubahIsian} />
            </label>
          )}
          <label style={gaya.labelModal}>
            Batas stok menipis
            <input style={gaya.isian} type="number" min="0" name="stok_minimum" value={form.stok_minimum} onChange={ubahIsian} />
          </label>
        </div>
        {modeUbah && (
          <p style={gaya.catatan}>
            Stok saat ini: {produk.stok}. Untuk mengubah stok, gunakan menu Update Stok agar tercatat di riwayat.
          </p>
        )}

        <label style={gaya.labelModal}>
          URL gambar (opsional)
          <input style={gaya.isian} name="gambar_url" value={form.gambar_url} onChange={ubahIsian} maxLength={255} />
        </label>

        <label style={gaya.labelCentang}>
          <input type="checkbox" name="aktif" checked={form.aktif} onChange={ubahIsian} />
          Tampilkan di katalog
        </label>

        {pesanError && <p style={gaya.pesanError}>{pesanError}</p>}

        <div style={gaya.aksiModal}>
          <button type="button" style={gaya.tombolGaris} onClick={onBatal}>
            Batal
          </button>
          <button type="submit" style={gaya.tombol} disabled={sedangMenyimpan}>
            {sedangMenyimpan ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}