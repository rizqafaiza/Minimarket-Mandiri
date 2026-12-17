import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import ProductForm from "./ProductForm";
import { API_URL, ambilRoleDariToken, formatRupiah, gaya, gayaLabelStok, LABEL_STATUS_STOK } from "../utils/produkUtils";

export default function AdminProductManager() {
  const token = localStorage.getItem("token");
  const role = ambilRoleDariToken();

  const [versiData, setVersiData] = useState(0);
  const [hasil, setHasil] = useState({ versi: null, daftarProduk: [], pesanError: "" });
  const [daftarKategori, setDaftarKategori] = useState([]);
  const [produkDiedit, setProdukDiedit] = useState(null);
  const [formTerbuka, setFormTerbuka] = useState(false);
  const [pesanErrorForm, setPesanErrorForm] = useState("");

  useEffect(() => {
    if (role !== "admin") return;

    fetch(`${API_URL}/api/produk/admin/semua`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Gagal memuat produk");
        setHasil({ versi: versiData, daftarProduk: data, pesanError: "" });
      })
      .catch((error) => setHasil({ versi: versiData, daftarProduk: [], pesanError: error.message }));
  }, [versiData, token, role]);

  useEffect(() => {
    fetch(`${API_URL}/api/kategori`)
      .then((response) => response.json())
      .then((data) => setDaftarKategori(Array.isArray(data) ? data : []))
      .catch(() => setDaftarKategori([]));
  }, []);

  if (role !== "admin") return <Navigate to="/auth" replace />;

  const sedangMemuat = hasil.versi !== versiData;

  function bukaFormTambah() {
    setProdukDiedit(null);
    setPesanErrorForm("");
    setFormTerbuka(true);
  }

  function bukaFormUbah(produk) {
    setProdukDiedit(produk);
    setPesanErrorForm("");
    setFormTerbuka(true);
  }

  async function simpanProduk(dataForm) {
    const modeUbah = Boolean(produkDiedit);
    const alamat = modeUbah ? `${API_URL}/api/produk/${produkDiedit.id}` : `${API_URL}/api/produk`;

    try {
      const response = await fetch(alamat, {
        method: modeUbah ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(dataForm),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Gagal menyimpan produk");

      setFormTerbuka(false);
      setVersiData((versiSebelumnya) => versiSebelumnya + 1);
    } catch (error) {
      setPesanErrorForm(error.message);
    }
  }

  async function ubahStatusAktif(produk) {
    const sedangAktif = produk.aktif;
    if (sedangAktif && !window.confirm(`Nonaktifkan "${produk.nama}"? Produk akan disembunyikan dari katalog.`)) {
      return;
    }

    try {
      const response = sedangAktif
        ? await fetch(`${API_URL}/api/produk/${produk.id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          })
        : await fetch(`${API_URL}/api/produk/${produk.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ ...produk, aktif: true }),
          });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Gagal mengubah status produk");
      setVersiData((versiSebelumnya) => versiSebelumnya + 1);
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <div style={gaya.halaman}>
      <div style={gaya.kepalaAdmin}>
        <h1 style={gaya.judul}>Kelola Produk</h1>
        <button type="button" style={gaya.tombol} onClick={bukaFormTambah}>
          + Tambah Produk
        </button>
      </div>

      {hasil.pesanError && <p style={gaya.pesanError}>{hasil.pesanError}</p>}
      {sedangMemuat && <p style={gaya.pesan}>Memuat produk...</p>}

      {!sedangMemuat && (
        <div style={gaya.bungkusTabel}>
          <table style={gaya.tabel}>
            <thead>
              <tr>
                <th style={gaya.selTabel}>Nama</th>
                <th style={gaya.selTabel}>Kategori</th>
                <th style={gaya.selTabel}>Harga</th>
                <th style={gaya.selTabel}>Stok</th>
                <th style={gaya.selTabel}>Status</th>
                <th style={gaya.selTabel}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {hasil.daftarProduk.map((produk) => (
                <tr key={produk.id} style={{ opacity: produk.aktif ? 1 : 0.55 }}>
                  <td style={gaya.selTabel}>{produk.nama}</td>
                  <td style={gaya.selTabel}>{produk.nama_kategori || "-"}</td>
                  <td style={gaya.selTabel}>{formatRupiah(produk.harga)}</td>
                  <td style={gaya.selTabel}>
                    <span style={gayaLabelStok(produk.status_stok)}>
                      {produk.stok} {produk.satuan} - {LABEL_STATUS_STOK[produk.status_stok]}
                    </span>
                  </td>
                  <td style={gaya.selTabel}>{produk.aktif ? "Aktif" : "Nonaktif"}</td>
                  <td style={{ ...gaya.selTabel, ...gaya.aksiTabel }}>
                    <button type="button" style={{ ...gaya.tombol, ...gaya.tombolKecil }} onClick={() => bukaFormUbah(produk)}>
                      Ubah
                    </button>
                    <button
                      type="button"
                      style={{ ...gaya.tombolGaris, ...gaya.tombolKecil }}
                      onClick={() => ubahStatusAktif(produk)}
                    >
                      {produk.aktif ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formTerbuka && (
        <ProductForm
          key={produkDiedit ? produkDiedit.id : "baru"}
          produk={produkDiedit}
          daftarKategori={daftarKategori}
          onSimpan={simpanProduk}
          onBatal={() => setFormTerbuka(false)}
          pesanError={pesanErrorForm}
        />
      )}
    </div>
  );
}