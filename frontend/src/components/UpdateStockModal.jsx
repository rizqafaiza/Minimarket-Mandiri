import React, { useState } from "react";

export default function UpdateStockModal({ product, token, onClose, onUpdateSuccess }) {
  const [stock, setStock] = useState(product ? product.stock : 0);
  const [loading, setLoading] = useState(false);

  if (!product) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/products/${product.id}/stock`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ stock: Number(stock) }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal memperbarui stok");

      alert("Stok berhasil diperbarui!");
      if (onUpdateSuccess) onUpdateSuccess(data.product);
      onClose();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
      <div style={{ backgroundColor: "#fff", padding: "20px", borderRadius: "10px", width: "320px" }}>
        <h3 style={{ marginTop: 0 }}>Update Stok: {product.name}</h3>
        <form onSubmit={handleSubmit}>
          <label style={{ display: "block", marginBottom: "6px", fontSize: "14px" }}>
            Jumlah Stok Baru:
          </label>
          <input
            type="number"
            min="0"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            style={{ width: "100%", padding: "8px", marginBottom: "14px", borderRadius: "6px", border: "1px solid #ccc", boxSizing: "border-box" }}
            required
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
            <button type="button" onClick={onClose} style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #ccc", background: "#fff", cursor: "pointer" }}>
              Batal
            </button>
            <button type="submit" disabled={loading} style={{ padding: "6px 12px", borderRadius: "6px", border: "none", background: "#2563eb", color: "#fff", cursor: "pointer" }}>
              {loading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}