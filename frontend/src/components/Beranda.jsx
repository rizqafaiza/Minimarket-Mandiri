import { Link } from 'react-router-dom';

// TODO: sesuaikan dengan data toko yang asli
const NAMA_TOKO = 'Minimarket Mandiri';
const JAM_BUKA = '07.00 - 21.00 setiap hari';
const ALAMAT = 'jl eka rasmi, gg eka rosa no 72N';

const hijau = '#1f7a4d';
const hijauMuda = '#d2fad2';

const LANGKAH = [
  {judul: 'Cek stok', isi: 'Lihat stok barang dari rumah, tanpa perlu datang sia-sia.' },
  {judul: 'Booking', isi: 'Pilih barang yang kamu butuhkan, lalu booking lewat website.' },
  {judul: 'Ambil di toko', isi: 'Tunjukkan kode booking dan ambil barangmu di toko.' },
];

const gaya = {
  hero: {
    padding: '48px 24px',
    borderRadius: 16,
    textAlign: 'center',
    color: '#fef2ec',
    background: `linear-gradient(135deg, ${hijau}, ${hijauMuda})`,
  },
  judul: { margin: '0 0 12px', fontSize: 'clamp(1.6rem, 5vw, 2.4rem)' },
  subjudul: { margin: '0 auto 24px', maxWidth: 560, opacity: 0.95, lineHeight: 1.5 },
  tombolBaris: { display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' },
  tombolUtama: {
    background: '#fff',
    color: hijau,
    textDecoration: 'none',
    padding: '12px 22px',
    borderRadius: 999,
    fontWeight: 700,
  },
  tombolKedua: {
    background: 'transparent',
    color: '#fff',
    textDecoration: 'none',
    padding: '11px 22px',
    borderRadius: 999,
    border: '2px solid #fff',
    fontWeight: 600,
  },
  bagian: { margin: '36px 0 14px', color: hijau },
  kisi: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: 16,
  },
  kartu: {
    background: '#fef2ec',
    borderRadius: 12,
    padding: 20,
    border: '1px solid #d5e8dc',
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
  },
  ikon: { fontSize: '2rem' },
  kartuJudul: { margin: '8px 0 6px', fontSize: '1.1rem' },
  kartuIsi: { margin: 0, color: '#555', lineHeight: 1.45 },
  info: {
    background: '#e8f5ee',
    borderRadius: 12,
    padding: 20,
    border: '1px solid #cfe6d8',
    lineHeight: 1.7,
  },
};

export default function Beranda() {
  return (
    <div>
      <section style={gaya.hero}>
        <h1 style={gaya.judul}>Selamat Datang di {NAMA_TOKO}</h1>
        <p style={gaya.subjudul}>
          Cek ketersediaan barang dari rumah, booking, lalu ambil di toko. Hemat waktu, tanpa
          perlu datang sia-sia.
        </p>
        <div style={gaya.tombolBaris}>
          <Link to="/produk" style={gaya.tombolUtama}>Lihat Katalog</Link>
          <Link to="/chatbot" style={gaya.tombolKedua}>Tanya Chatbot</Link>
        </div>
      </section>

      <h2 style={gaya.bagian}>Cara belanja</h2>
      <div style={gaya.kisi}>
        {LANGKAH.map((l) => (
          <div key={l.judul} style={gaya.kartu}>
            <div style={gaya.ikon}>{l.ikon}</div>
            <h3 style={gaya.kartuJudul}>{l.judul}</h3>
            <p style={gaya.kartuIsi}>{l.isi}</p>
          </div>
        ))}
      </div>

      <h2 style={gaya.bagian}>Informasi toko</h2>
      <div style={gaya.info}>
        <div><strong>Jam buka:</strong> {JAM_BUKA}</div>
        <div><strong>Alamat:</strong> {ALAMAT}</div>
        <div>Ada pertanyaan soal stok atau harga? Tanya langsung ke chatbot kami.</div>
      </div>
    </div>
  );
}