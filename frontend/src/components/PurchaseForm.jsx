import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function PurchaseForm({ products: initialProducts = [], token, onPurchaseSuccess }) {
  const location = useLocation();
  const bookedItemsFromState = location.state?.bookedItems;
  const kodeBooking = location.state?.kodeBooking;

  const [products, setProducts] = useState(initialProducts);
  const [items, setItems] = useState(
    bookedItemsFromState && bookedItemsFromState.length > 0
      ? bookedItemsFromState
      : [{ product_id: "", quantity: 1 }]
  );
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
    fetchProducts();
  }, []);

  useEffect(() => {
    if (bookedItemsFromState && bookedItemsFromState.length > 0) {
      setItems(bookedItemsFromState);
    }
  }, [bookedItemsFromState]);

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const handleAddRow = () => {
    setItems([...items, { product_id: "", quantity: 1 }]);
  };

  const handleRemoveRow = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const totalEstimate = items.reduce((sum, item) => {
    const prod = products.find((p) => String(p.id) === String(item.product_id));
    if (!prod) return sum;
    const harga = Number(prod.harga ?? prod.price ?? 0);
    return sum + harga * Number(item.quantity || 0);
  }, 0);

  const handleCheckout = async (e) => {
    e.preventDefault();

    const validItems = items.filter((item) => item.product_id && Number(item.quantity) > 0);
    if (validItems.length === 0) {
      return alert("Pilih minimal 1 produk terlebih dahulu!");
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/stok/purchases`, { method: "POST", headers: { "Content-Type": "application/json", ...(authToken && { Authorization: `Bearer ${authToken}` }),
        },
        body: JSON.stringify({
          items: validItems.map((item) => ({
            produk_id: Number(item.product_id),
            product_id: Number(item.product_id),
            jumlah: Number(item.quantity),
            quantity: Number(item.quantity),
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || "Pembelian gagal");

      const total = data.total ?? data.total_price ?? 0;
      alert(`Pembelian berhasil! Total: Rp ${Number(total).toLocaleString("id-ID")}`);
      setItems([{ product_id: "", quantity: 1 }]);
      fetchProducts();
      if (onPurchaseSuccess) onPurchaseSuccess();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleCheckout}
      style={{
        maxWidth: "460px",
        margin: "48px auto",
        padding: "24px",
        border: "1px solid #e5e7eb",
        borderRadius: "10px",
        background: "#fff",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
      }}
    >
      <h3 style={{ marginTop: 0, marginBottom: kodeBooking ? "6px" : "16px" }}>
        Catat Pembelian
      </h3>

      {kodeBooking && (
        <p style={{ fontSize: "13px", color: "#3f6a3e", marginTop: 0, marginBottom: "14px" }}>
          Diisi otomatis dari Booking: <strong>{kodeBooking}</strong>
        </p>
      )}

      {items.map((item, index) => (
        <div
          key={index}
          style={{
            display: "flex",
            gap: "8px",
            alignItems: "center",
            marginBottom: "10px",
          }}
        >
          <select
            value={item.product_id}
            onChange={(e) => handleItemChange(index, "product_id", e.target.value)}
            style={{
              flex: 1,
              padding: "8px",
              borderRadius: "6px",
              border: "1px solid #ccc",
            }}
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

          <input
            type="number"
            min="1"
            value={item.quantity}
            onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
            style={{
              width: "68px",
              padding: "8px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              boxSizing: "border-box",
            }}
            required
          />

          {items.length > 1 && (
            <button
              type="button"
              onClick={() => handleRemoveRow(index)}
              style={{
                padding: "8px 10px",
                borderRadius: "6px",
                border: "1px solid #ef4444",
                background: "#fff",
                color: "#ef4444",
                cursor: "pointer",
                fontWeight: "600",
              }}
              title="Hapus baris"
            >
              ×
            </button>
          )}
        </div>
      ))}

      <button
        type="button"
        onClick={handleAddRow}
        style={{
          marginTop: "4px",
          marginBottom: "16px",
          padding: "6px 12px",
          borderRadius: "6px",
          border: "1px solid #ccc",
          background: "#fff",
          color: "#374151",
          cursor: "pointer",
          fontSize: "13px",
        }}
      >
        + Tambah Produk
      </button>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "14px",
          paddingTop: "10px",
          borderTop: "1px solid #e5e7eb",
          fontSize: "14px",
          fontWeight: "600",
        }}
      >
        <span>Total Pembelian:</span>
        <span>Rp {totalEstimate.toLocaleString("id-ID")}</span>
      </div>

      <button
        type="submit"
        disabled={loading}
        style={{
          width: "100%",
          padding: "10px",
          borderRadius: "6px",
          border: "none",
          background: "#3f6a3e",
          color: "#fff",
          fontWeight: "600",
          cursor: "pointer",
        }}
      >
        {loading ? "Memproses..." : "Beli Sekarang"}
      </button>
    </form>
  );
}