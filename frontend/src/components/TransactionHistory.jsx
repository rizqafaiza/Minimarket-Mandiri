import React, { useEffect, useState } from "react";

export default function TransactionHistory({ token }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000/api/purchases/history", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setHistory(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [token]);

  if (loading) return <p style={{ padding: "20px" }}>Memuat riwayat pembelian...</p>;

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h2>Riwayat Pembelian</h2>
      {history.length === 0 ? (
        <p style={{ color: "#6b7280" }}>Belum ada riwayat pembelian.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {history.map((tx) => (
            <div key={tx.transaction_id} style={{ padding: "16px", border: "1px solid #e5e7eb", borderRadius: "8px", background: "#fff" }}>
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f3f4f6", paddingBottom: "8px", marginBottom: "8px" }}>
                <strong>
                  Transaksi #{tx.transaction_id} {tx.buyer_name ? `(${tx.buyer_name})` : ""}
                </strong>
                <span style={{ fontSize: "13px", color: "#6b7280" }}>
                  {new Date(tx.created_at).toLocaleString("id-ID")}
                </span>
              </div>

              <ul style={{ listStyle: "none", padding: 0, margin: "0 0 10px 0", fontSize: "14px" }}>
                {tx.items?.map((item, idx) => (
                  <li key={idx} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0" }}>
                    <span>{item.product_name} x {item.quantity}</span>
                    <span>Rp {(item.price * item.quantity).toLocaleString("id-ID")}</span>
                  </li>
                ))}
              </ul>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #f3f4f6", paddingTop: "8px" }}>
                <span style={{ fontSize: "12px", padding: "2px 8px", borderRadius: "4px", background: "#dcfce7", color: "#16a34a", fontWeight: "600" }}>
                  {tx.status}
                </span>
                <strong>Total: Rp {Number(tx.total_price).toLocaleString("id-ID")}</strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}