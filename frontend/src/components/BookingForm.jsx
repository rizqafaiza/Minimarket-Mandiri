import React, { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function BookingForm({ token, onSuccess }) {
  const [products, setProducts] = useState([]);
  const [loadingProduk, setLoadingProduk] = useState(true);
  const [errorProduk, setErrorProduk] = useState("");
  const [items, setItems] = useState([{ produk_id: "", jumlah: 1 }]);
  const [catatan, setCatatan] = useState("");
  const [loading, setLoading] = useState(false);

  const muatProduk = () => {
    setLoadingProduk(true);
    setErrorProduk("");
    fetch(`${API_URL}/api/produk`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || `Status ${res.status}`);
        setProducts(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        setProducts([]);
        setErrorProduk(err.message);
      })
      .finally(() => setLoadingProduk(false));
  };

  useEffect(() => {
    muatProduk();
  }, []);

  const ubahItem = (index, field, value) => {
    setItems(items.map((it, i) => (i === index ? { ...it, [field]: value } : it)));
  };

  const tambahItem = () => setItems([...items, { produk_id: "", jumlah: 1 }]);

  const hapusItem = (index) => setItems(items.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const authToken = token || localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/booking`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken && { Authorization: `Bearer ${authToken}` }),
        },
        body: JSON.stringify({
          items: items.map((it) => ({ produk_id: Number(it.produk_id), jumlah: Number(it.jumlah) })),
          catatan,
        }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error(`Endpoint ${API_URL}/api/booking mengembalikan HTML (${res.status}). Cek route booking di backend!`);
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Booking gagal");

      alert(`Booking berhasil!\nKode Anda: ${data.booking.kode}`);
      setItems([{ produk_id: "", jumlah: 1 }]);
      setCatatan("");
      muatProduk();
      if (onSuccess) onSuccess();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const placeholderProduk = loadingProduk
    ? "Memuat produk..."
    : errorProduk
      ? "Gagal memuat produk"
      : products.length === 0
        ? "Belum ada produk"
        : "-- Pilih Produk --";

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: "480px", margin: "20px auto", padding: "16px", border: "1px solid #e5e7eb", borderRadius: "10px", background: "#fff" }}>
      <h3 style={{ marginTop: 0 }}>Booking Barang</h3>

      {errorProduk && (
        <div style={{ marginBottom: "12px", padding: "8px", borderRadius: "6px", background: "#fee2e2", color: "#b91c1c", fontSize: "13px" }}>
          {errorProduk}. Pastikan backend sudah jalan di {API_URL}.
          <button type="button" onClick={muatProduk} style={{ marginLeft: "8px" }}>Coba lagi</button>
        </div>
      )}

      {items.map((it, index) => (
        <div key={index} style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
          <select
            value={it.produk_id}
            onChange={(e) => ubahItem(index, "produk_id", e.target.value)}
            style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid #ccc" }}
            required
          >
            <option value="">{placeholderProduk}</option>
            {products.map((p) => (
              <option key={p.id} value={p.id} disabled={p.stok <= 0}>
                {p.nama} - Rp {Number(p.harga).toLocaleString("id-ID")} (Stok: {p.stok})
              </option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            value={it.jumlah}
            onChange={(e) => ubahItem(index, "jumlah", e.target.value)}
            style={{ width: "70px", padding: "8px", borderRadius: "6px", border: "1px solid #ccc" }}
            required
          />
          {items.length > 1 && (
            <button type="button" onClick={() => hapusItem(index)} style={{ border: "none", background: "none", color: "#dc2626", cursor: "pointer" }}>
              ✕
            </button>
          )}
        </div>
      ))}

      <button type="button" onClick={tambahItem} style={{ marginBottom: "12px", padding: "6px 10px", borderRadius: "6px", border: "1px solid #ccc", background: "#fff", cursor: "pointer" }}>
        + Tambah Produk
      </button>

      <textarea
        value={catatan}
        onChange={(e) => setCatatan(e.target.value)}
        placeholder="Catatan (opsional)"
        style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box", marginBottom: "12px" }}
      />

      <p style={{ fontSize: "13px", color: "#6b7280", marginTop: 0 }}>
        Barang ditahan selama 24 jam. Ambil di toko dengan menunjukkan kode booking.
      </p>

      <button
        type="submit"
        disabled={loading || loadingProduk || products.length === 0}
        style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "none", background: "#3f6b3a", color: "#fff", fontWeight: "600", cursor: "pointer" }}
      >
        {loading ? "Memproses..." : "Booking Sekarang"}
      </button>
    </form>
  );
}
