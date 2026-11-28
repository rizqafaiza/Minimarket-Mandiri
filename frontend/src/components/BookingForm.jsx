import React, { useEffect, useState } from "react";

export default function BookingForm({ token, onSuccess }) {
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([{ produk_id: "", jumlah: 1 }]);
  const [catatan, setCatatan] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("http://localhost:5000/api/produk")
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []));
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
      const res = await fetch("http://localhost:5000/api/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: items.map((it) => ({ produk_id: Number(it.produk_id), jumlah: Number(it.jumlah) })),
          catatan,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Booking gagal");

      alert(`Booking berhasil!\nKode Anda: ${data.booking.kode}`);
      setItems([{ produk_id: "", jumlah: 1 }]);
      setCatatan("");
      if (onSuccess) onSuccess();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: "480px", padding: "16px", border: "1px solid #e5e7eb", borderRadius: "10px", background: "#fff" }}>
      <h3 style={{ marginTop: 0 }}>Booking Barang</h3>

      {items.map((it, index) => (
        <div key={index} style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
          <select
            value={it.produk_id}
            onChange={(e) => ubahItem(index, "produk_id", e.target.value)}
            style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid #ccc" }}
            required
          >
            <option value="">-- Pilih Produk --</option>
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
        disabled={loading}
        style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "none", background: "#2563eb", color: "#fff", fontWeight: "600", cursor: "pointer" }}
      >
        {loading ? "Memproses..." : "Booking Sekarang"}
      </button>
    </form>
  );
}