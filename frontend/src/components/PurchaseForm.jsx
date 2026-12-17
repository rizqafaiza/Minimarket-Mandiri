import React, { useState, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function PurchaseForm({ products: initialProducts = [], token, onPurchaseSuccess }) {
  const [products, setProducts] = useState(initialProducts);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const authToken = token || localStorage.getItem("token");

  const fetchProducts = async () => {
    try {
     const res = await fetch(`${API_URL}/api/stok/produk`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setProducts(data);
      } else if (Array.isArray(data.data)) {
        setProducts(data.data);
      } else if (Array.isArray(data.produk)) {
        setProducts(data.produk);
      }
    } catch (err) {
      console.error("Gagal mengambil daftar produk:", err);
    }
  };

  useEffect(() => {
    if (initialProducts.length > 0) {
      setProducts(initialProducts);
    } else {
      fetchProducts();
    }
  }, [initialProducts]);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!selectedProductId) return alert("Pilih produk terlebih dahulu!");

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/stok/purchases`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken && { Authorization: `Bearer ${authToken}` }),
        },
        body: JSON.stringify({
          items: [{ produk_id: Number(selectedProductId), product_id: Number(selectedProductId), jumlah: Number(quantity), quantity: Number(quantity) }],
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || "Pembelian gagal");

      const total = data.total ?? data.total_price ?? 0;
      alert(`Pembelian berhasil! Total: Rp ${Number(total).toLocaleString("id-ID")}`);
      setQuantity(1);
      setSelectedProductId("");
      fetchProducts();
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
          {products.map((p) => {
            const nama = p.nama ?? p.name;
            const harga = p.harga ?? p.price ?? 0;
            const stok = p.stok ?? p.stock ?? 0;
            return (
              <option key={p.id} value={p.id} disabled={stok <= 0}>
                {nama} - Rp {Number(harga).toLocaleString("id-ID")} (Stok: {stok})
              </option>
            );
          })}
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