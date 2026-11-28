import React from "react";

export default function StockBadge({ stock }) {
  if (stock <= 0) {
    return (
      <span style={{ padding: "4px 10px", borderRadius: "6px", backgroundColor: "#fee2e2", color: "#dc2626", fontSize: "12px", fontWeight: "600" }}>
        Habis
      </span>
    );
  }
  if (stock <= 5) {
    return (
      <span style={{ padding: "4px 10px", borderRadius: "6px", backgroundColor: "#fef3c7", color: "#d97706", fontSize: "12px", fontWeight: "600" }}>
        Menipis ({stock})
      </span>
    );
  }
  return (
    <span style={{ padding: "4px 10px", borderRadius: "6px", backgroundColor: "#dcfce7", color: "#16a34a", fontSize: "12px", fontWeight: "600" }}>
      Tersedia ({stock})
    </span>
  );
}