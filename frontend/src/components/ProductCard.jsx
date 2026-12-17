import { Link } from "react-router-dom";
import { formatRupiah, gaya, gayaLabelStok, LABEL_STATUS_STOK } from "../utils/produkUtils";

export function StatusStokLabel({ produk }) {
  const teks =
    produk.status_stok === "habis"
      ? LABEL_STATUS_STOK.habis
      : `${LABEL_STATUS_STOK[produk.status_stok]} (${produk.stok} ${produk.satuan})`;
  return <span style={gayaLabelStok(produk.status_stok)}>{teks}</span>;
}

export default function ProductCard({ produk }) {
  return (
    <Link to={`/produk/${produk.id}`} style={gaya.kartu}>
      <div style={gaya.areaGambar}>
        {produk.gambar_url ? (
          <img src={produk.gambar_url} alt={produk.nama} loading="lazy" style={gaya.gambar} />
        ) : (
          <span style={gaya.hurufGambar}>{produk.nama.charAt(0).toUpperCase()}</span>
        )}
      </div>
      <div style={gaya.isiKartu}>
        {produk.nama_kategori && <span style={gaya.kategori}>{produk.nama_kategori}</span>}
        <h3 style={gaya.namaKartu}>{produk.nama}</h3>
        <p style={gaya.hargaKartu}>
          {formatRupiah(produk.harga)} <small style={gaya.satuan}>/ {produk.satuan}</small>
        </p>
        <StatusStokLabel produk={produk} />
      </div>
    </Link>
  );
}