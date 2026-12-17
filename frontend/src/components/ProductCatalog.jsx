import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { API_URL, gaya } from "../utils/produkUtils";

const FILTER_AWAL = {
  cari: "",
  kategori_id: "",
  harga_minimum: "",
  harga_maksimum: "",
  ketersediaan: "",
  urutan: "nama",
};

export default function ProductCatalog() {
  const [filter, setFilter] = useState(FILTER_AWAL);
  // filterTertunda = filter yang benar-benar dikirim ke server (setelah jeda mengetik)
  const [filterTertunda, setFilterTertunda] = useState(FILTER_AWAL);
  const [daftarKategori, setDaftarKategori] = useState([]);
  const [hasilPencarian, setHasilPencarian] = useState({ kunci: null, produk: [], pesanError: "" });

  useEffect(() => {
    const penundaan = setTimeout(() => setFilterTertunda(filter), 400);
    return () => clearTimeout(penundaan);
  }, [filter]);

  useEffect(() => {
    fetch(`${API_URL}/api/kategori`)
      .then((response) => response.json())
      .then((data) => setDaftarKategori(Array.isArray(data) ? data : []))
      .catch(() => setDaftarKategori([]));
  }, []);

  const parameterQuery = new URLSearchParams();
  Object.entries(filterTertunda).forEach(([nama, nilai]) => {
    if (nilai !== "") parameterQuery.set(nama, nilai);
  });
  const kunciQuery = parameterQuery.toString();

  useEffect(() => {
    const pembatal = new AbortController();

    fetch(`${API_URL}/api/produk?${kunciQuery}`, { signal: pembatal.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Gagal memuat produk");
        setHasilPencarian({ kunci: kunciQuery, produk: data, pesanError: "" });
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setHasilPencarian({ kunci: kunciQuery, produk: [], pesanError: error.message });
      });

    return () => pembatal.abort();
  }, [kunciQuery]);

  const sedangMemuat = hasilPencarian.kunci !== kunciQuery;

  function ubahFilter(event) {
    const { name, value } = event.target;
    setFilter({ ...filter, [name]: value });
  }

  function resetFilter() {
    setFilter(FILTER_AWAL);
    setFilterTertunda(FILTER_AWAL);
  }

  return (
    <div style={gaya.halaman}>
      <h1 style={gaya.judul}>Katalog Produk</h1>

      <div style={gaya.barisFilter}>
        <input
          type="search"
          name="cari"
          value={filter.cari}
          onChange={ubahFilter}
          placeholder="Cari nama atau deskripsi produk..."
          style={gaya.isianCari}
        />

        <select name="kategori_id" value={filter.kategori_id} onChange={ubahFilter} style={gaya.isian}>
          <option value="">Semua kategori</option>
          {daftarKategori.map((kategori) => (
            <option key={kategori.id} value={kategori.id}>
              {kategori.nama} ({kategori.jumlah_produk})
            </option>
          ))}
        </select>

        <select name="ketersediaan" value={filter.ketersediaan} onChange={ubahFilter} style={gaya.isian}>
          <option value="">Semua ketersediaan</option>
          <option value="tersedia">Tersedia</option>
          <option value="menipis">Menipis</option>
          <option value="habis">Habis</option>
        </select>

        <input
          type="number"
          min="0"
          name="harga_minimum"
          value={filter.harga_minimum}
          onChange={ubahFilter}
          placeholder="Harga min (Rp)"
          style={gaya.isianHarga}
        />
        <input
          type="number"
          min="0"
          name="harga_maksimum"
          value={filter.harga_maksimum}
          onChange={ubahFilter}
          placeholder="Harga maks (Rp)"
          style={gaya.isianHarga}
        />

        <select name="urutan" value={filter.urutan} onChange={ubahFilter} style={gaya.isian}>
          <option value="nama">Urut: Nama A-Z</option>
          <option value="harga_termurah">Urut: Harga termurah</option>
          <option value="harga_termahal">Urut: Harga termahal</option>
          <option value="terbaru">Urut: Terbaru</option>
        </select>

        <button type="button" style={gaya.tombolGaris} onClick={resetFilter}>
          Reset
        </button>
      </div>

      {hasilPencarian.pesanError && <p style={gaya.pesanError}>{hasilPencarian.pesanError}</p>}

      {sedangMemuat ? (
        <p style={gaya.pesan}>Memuat produk...</p>
      ) : hasilPencarian.produk.length === 0 && !hasilPencarian.pesanError ? (
        <p style={gaya.pesan}>Tidak ada produk yang cocok dengan pencarian atau filter Anda.</p>
      ) : (
        <>
          <p style={gaya.pesan}>{hasilPencarian.produk.length} produk ditemukan</p>
          <div style={gaya.grid}>
            {hasilPencarian.produk.map((produk) => (
              <ProductCard key={produk.id} produk={produk} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}