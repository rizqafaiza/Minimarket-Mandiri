import React, { useState } from "react";

export default function PurchaseForm({ products = [], token, onPurchaseSuccess }) {
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!selectedProductId) return alert("Pilih produk terlebih dahulu!");

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/purchases", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: [{ product_id: Number(selectedProductId), quantity: Number(quantity) }],
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Pembelian gagal");

      alert(`Pembelian berhasil! Total: Rp ${Number(data.total_price).toLocaleString("id-ID")}`);
      setQuantity(1);
      if (onPurchaseSuccess) onPurchaseSuccess();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleCheckout} style={{ maxWidth: "400px", padding: "16px", border: "1px solid #e5e7eb", borderRadius: "10px", background: "#fff" }}>
      <h3 style={{ marginTop: 0 }}>Catat Pembelian</h3>

      <div style={{ marginBottom: "12px" }}>
        <label style={{ display: "block", marginBottom: "4px", fontSize: "14px" }}>Pilih Produk:</label>
        <select
          value={selectedProductId}
          onChange={(e) => setSelectedProductId(e.target.value)}
          style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc" }}
          required
        >
          <option value="">-- Pilih Produk --</option>
          {products.map((p) => (
            <option key={p.id} value={p.id} disabled={p.stock <= 0}>
              {p.name} - Rp {Number(p.price).toLocaleString("id-ID")} (Stok: {p.stock})
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: "14px" }}>
        <label style={{ display: "block", marginBottom: "4px", fontSize: "14px" }}>Jumlah Beli:</label>
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box" }}
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "none", background: "#16a34a", color: "#fff", fontWeight: "600", cursor: "pointer" }}
      >
        {loading ? "Memproses..." : "Beli Sekarang"}
      </button>
    </form>
  );
}