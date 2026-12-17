export const API_URL = import.meta.env.VITE_API_URL;

export function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(angka) || 0);
}

export const LABEL_STATUS_STOK = {
  tersedia: "Tersedia",
  menipis: "Menipis",
  habis: "Habis",
};

export function ambilRoleDariToken() {
  const token = localStorage.getItem("token");
  if (!token) return null;
  try {
    const payloadBase64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payloadBase64)).role || null;
  } catch {
    return null;
  }
}

const WARNA_LABEL_STOK = {
  tersedia: { backgroundColor: "#dcfce7", color: "#16a34a" },
  menipis: { backgroundColor: "#fef3c7", color: "#d97706" },
  habis: { backgroundColor: "#fee2e2", color: "#dc2626" },
};

export function gayaLabelStok(statusStok) {
  return {
    padding: "4px 10px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "600",
    whiteSpace: "nowrap",
    ...WARNA_LABEL_STOK[statusStok],
  };
}

const WARNA_TEKS = "#1e293b";
const WARNA_TEKS_REDUP = "#64748b";
const WARNA_GARIS = "#e2e8f0";
const WARNA_AKSEN = "#2563eb";

const gayaIsian = {
  padding: "8px 10px",
  border: `1px solid ${WARNA_GARIS}`,
  borderRadius: "6px",
  fontSize: "14px",
  color: WARNA_TEKS,
  backgroundColor: "#fff",
  boxSizing: "border-box",
};

export const gaya = {
  halaman: {
    padding: "24px 16px 48px",
    color: WARNA_TEKS,
    backgroundColor: "#fff",
    textAlign: "left",
    minHeight: "100vh",
    boxSizing: "border-box",
  },
  judul: { margin: "0 0 16px", fontSize: "28px", color: WARNA_TEKS },
  pesan: { color: WARNA_TEKS_REDUP, margin: "12px 0" },
  pesanError: { color: "#b91c1c", backgroundColor: "#fee2e2", padding: "8px 12px", borderRadius: "6px" },

  isian: gayaIsian,
  tombol: {
    padding: "8px 14px",
    border: `1px solid ${WARNA_AKSEN}`,
    borderRadius: "6px",
    backgroundColor: WARNA_AKSEN,
    color: "#fff",
    fontSize: "14px",
    cursor: "pointer",
  },
  tombolGaris: {
    padding: "8px 14px",
    border: `1px solid ${WARNA_AKSEN}`,
    borderRadius: "6px",
    backgroundColor: "#fff",
    color: WARNA_AKSEN,
    fontSize: "14px",
    cursor: "pointer",
  },
  tombolKecil: { padding: "4px 10px", fontSize: "13px" },

  barisFilter: { display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "8px" },
  isianCari: { ...gayaIsian, flex: "1 1 260px" },
  isianHarga: { ...gayaIsian, width: "140px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "16px" },

  kartu: {
    display: "flex",
    flexDirection: "column",
    border: `1px solid ${WARNA_GARIS}`,
    borderRadius: "10px",
    overflow: "hidden",
    textDecoration: "none",
    color: "inherit",
    backgroundColor: "#fff",
  },
  areaGambar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#eff6ff",
    aspectRatio: "4 / 3",
    overflow: "hidden",
  },
  gambar: { width: "100%", height: "100%", objectFit: "cover" },
  hurufGambar: { fontSize: "48px", fontWeight: "700", color: "#93c5fd" },
  isiKartu: { padding: "12px", display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-start" },
  kategori: { fontSize: "12px", color: WARNA_TEKS_REDUP, textTransform: "uppercase", letterSpacing: "0.04em" },
  namaKartu: { margin: 0, fontSize: "16px", color: WARNA_TEKS },
  hargaKartu: { margin: 0, fontWeight: "700", color: WARNA_TEKS },
  satuan: { fontWeight: "400", color: WARNA_TEKS_REDUP },

  tautanKembali: { display: "inline-block", marginBottom: "16px", color: WARNA_AKSEN, textDecoration: "none" },
  detail: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "32px" },
  isiDetail: { display: "flex", flexDirection: "column", gap: "10px", alignItems: "flex-start" },
  namaDetail: { margin: 0, color: WARNA_TEKS },
  hargaDetail: { margin: 0, fontSize: "26px", fontWeight: "700" },
  deskripsiDetail: { lineHeight: 1.6, color: WARNA_TEKS },

  kepalaAdmin: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" },
  bungkusTabel: { overflowX: "auto" },
  tabel: { width: "100%", borderCollapse: "collapse", fontSize: "14px" },
  selTabel: { padding: "10px 8px", borderBottom: `1px solid ${WARNA_GARIS}`, textAlign: "left" },
  aksiTabel: { display: "flex", gap: "6px", flexWrap: "wrap" },

  latarModal: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 50,
    padding: "16px",
  },
  modal: {
    backgroundColor: "#fff",
    color: WARNA_TEKS,
    padding: "20px",
    borderRadius: "10px",
    width: "440px",
    maxWidth: "100%",
    maxHeight: "90vh",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    boxSizing: "border-box",
  },
  barisModal: { display: "flex", gap: "12px" },
  labelModal: { display: "flex", flexDirection: "column", gap: "4px", fontSize: "14px", flex: 1 },
  labelCentang: { display: "flex", alignItems: "center", gap: "8px", fontSize: "14px" },
  aksiModal: { display: "flex", justifyContent: "flex-end", gap: "8px" },
  catatan: { margin: 0, fontSize: "13px", color: WARNA_TEKS_REDUP },
};