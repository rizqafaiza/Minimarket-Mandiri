import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const WARNA_STATUS = {
  menunggu: { bg: "#fef3c7", fg: "#d97706", label: "Menunggu diambil" },
  diambil: { bg: "#dcfce7", fg: "#16a34a", label: "Sudah diambil" },
  dibatalkan: { bg: "#fee2e2", fg: "#dc2626", label: "Dibatalkan" },
  kedaluwarsa: { bg: "#f3f4f6", fg: "#6b7280", label: "Kedaluwarsa" },
};

export default function MyBookings({ token }) {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const authToken = token || localStorage.getItem("token");

  const muatData = useCallback(() => {
    fetch(`${API_URL}/api/booking/saya`, {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setBookings(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [authToken]);

  useEffect(() => {
    muatData();
  }, [muatData]);

  const batalkan = async (id) => {
    if (!window.confirm("Yakin ingin membatalkan booking ini?")) return;
    try {
      const res = await fetch(`${API_URL}/api/booking/${id}/batal`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal membatalkan");
      alert(data.message);
      muatData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleBeliDariBooking = (b) => {
    const bookedItems = (b.items || []).map((item) => ({
      product_id: String(item.produk_id ?? item.product_id),
      quantity: Number(item.jumlah ?? item.quantity ?? 1),
    }));

    navigate("/pembelian", {
      state: {
        bookedItems,
        kodeBooking: b.kode,
      },
    });
  };

  if (loading) return <p style={{ padding: "20px" }}>Memuat booking...</p>;

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h2>Booking Saya</h2>
      {bookings.length === 0 ? (
        <p style={{ color: "#6b7280" }}>Belum ada booking.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {bookings.map((b) => {
            const status = WARNA_STATUS[b.status] || WARNA_STATUS.menunggu;
            return (
              <div
                key={b.id}
                style={{
                  padding: "16px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  background: "#fff",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <strong style={{ letterSpacing: "1px" }}>Kode: {b.kode}</strong>
                  <span
                    style={{
                      fontSize: "12px",
                      padding: "2px 8px",
                      borderRadius: "4px",
                      background: status.bg,
                      color: status.fg,
                      fontWeight: "600",
                    }}
                  >
                    {status.label}
                  </span>
                </div>

                <ul style={{ listStyle: "none", padding: 0, margin: "0 0 10px 0", fontSize: "14px" }}>
                  {(b.items || []).map((item, idx) => (
                    <li key={idx} style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>
                        {item.nama} x {item.jumlah}
                      </span>
                      <span>
                        Rp {(item.harga_satuan * item.jumlah).toLocaleString("id-ID")}
                      </span>
                    </li>
                  ))}
                </ul>

                <div style={{ fontSize: "13px", color: "#6b7280", marginBottom: "10px" }}>
                  Ambil sebelum: {new Date(b.batas_ambil).toLocaleString("id-ID")}
                </div>

                {b.status === "menunggu" && (
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      onClick={() => handleBeliDariBooking(b)}
                      style={{
                        padding: "6px 14px",
                        borderRadius: "6px",
                        border: "none",
                        background: "#3f6a3e",
                        color: "#fff",
                        fontWeight: "600",
                        cursor: "pointer",
                      }}
                    >
                      Beli Barang
                    </button>

                    <button
                      type="button"
                      onClick={() => batalkan(b.id)}
                      style={{
                        padding: "6px 12px",
                        borderRadius: "6px",
                        border: "1px solid #dc2626",
                        background: "#fff",
                        color: "#dc2626",
                        cursor: "pointer",
                      }}
                    >
                      Batalkan Booking
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}