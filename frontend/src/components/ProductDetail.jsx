import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { StatusStokLabel } from "./ProductCard";
import { API_URL, formatRupiah, gaya } from "../utils/produkUtils";

export default function ProductDetail() {
  const { id } = useParams();
  const [hasil, setHasil] = useState({ idProduk: null, produk: null, pesanError: "" });

  useEffect(() => {
    const pembatal = new AbortController();

    fetch(`${API_URL}/api/produk/${id}`, { signal: pembatal.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Gagal memuat produk");
        setHasil({ idProduk: id, produk: data, pesanError: "" });
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setHasil({ idProduk: id, produk: null, pesanError: error.message });
      });

    return () => pembatal.abort();
  }, [id]);

  const sedangMemuat = hasil.idProduk !== id;
  const { produk, pesanError } = hasil;

  return (
    <div style={gaya.halaman}>
      <Link to="/produk" style={gaya.tautanKembali}>
        &larr; Kembali ke katalog
      </Link>

      {sedangMemuat && <p style={gaya.pesan}>Memuat produk...</p>}
      {!sedangMemuat && pesanError && <p style={gaya.pesanError}>{pesanError}</p>}

      {!sedangMemuat && produk && (
        <div style={gaya.detail}>
          <div style={gaya.areaGambar}>
            {produk.gambar_url ? (
              <img src={produk.gambar_url} alt={produk.nama} style={gaya.gambar} />
            ) : (
              <span style={gaya.hurufGambar}>{produk.nama.charAt(0).toUpperCase()}</span>
            )}
          </div>

          <div style={gaya.isiDetail}>
            {produk.nama_kategori && <span style={gaya.kategori}>{produk.nama_kategori}</span>}
            <h1 style={gaya.namaDetail}>{produk.nama}</h1>
            <p style={gaya.hargaDetail}>
              {formatRupiah(produk.harga)} <small style={gaya.satuan}>/ {produk.satuan}</small>
            </p>
            <StatusStokLabel produk={produk} />
            <p style={gaya.deskripsiDetail}>{produk.deskripsi || "Belum ada deskripsi untuk produk ini."}</p>
          {produk.status_stok !== "habis" && (
            <Link to="/booking" style={{ ...gaya.tombol, textDecoration: "none" }}>
              Booking produk ini
            </Link>
          )}
          </div>
        </div>
      )}
    </div>
  );
}