import React, { useCallback, useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const LABEL_STATUS = {
  menunggu: "Menunggu diambil",
  diambil: "Sudah diambil",
  dibatalkan: "Dibatalkan",
  kedaluwarsa: "Kedaluwarsa",
};

export default function AdminBookings({ token }) {
  const [bookings, setBookings] = useState([]);
  const [kodeInput, setKodeInput] = useState({});
  const [loading, setLoading] = useState(true);
  const [errorMuat, setErrorMuat] = useState("");

  const muatData = useCallback(() => {
    setLoading(true);
    setErrorMuat("");
    fetch(`${API_URL}/api/booking`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || `Status ${res.status}`);
        setBookings(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        setBookings([]);
        setErrorMuat(err.message);
      })
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    muatData();
  }, [muatData]);

  const tandaiDiambil = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/booking/${id}/ambil`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ kode: kodeInput[id] || "" }),
      });
      const data = await res.json();
      alert(data.message);
      setKodeInput((prev) => ({ ...prev, [id]: "" }));
    } catch (err) {
      alert(err.message);
    } finally {
      muatData();
    }
  };

  if (loading) return <p style={{ padding: "20px" }}>Memuat booking...</p>;

  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      <h2>Daftar Booking</h2>

      {errorMuat && (
        <div style={{ marginBottom: "12px", padding: "8px", borderRadius: "6px", background: "#fee2e2", color: "#b91c1c", fontSize: "13px" }}>
          Gagal memuat booking: {errorMuat}
          <button onClick={muatData} style={{ marginLeft: "8px" }}>Coba lagi</button>
        </div>
      )}

      {bookings.length === 0 && !errorMuat ? (
        <p style={{ color: "#6b7280" }}>Belum ada booking.</p>
      ) : (
        bookings.length > 0 && (
          <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "2px solid #e5e7eb" }}>
                <th style={{ padding: "8px" }}>Kode</th>
                <th style={{ padding: "8px" }}>Pembeli</th>
                <th style={{ padding: "8px" }}>Barang</th>
                <th style={{ padding: "8px" }}>Status</th>
                <th style={{ padding: "8px" }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} style={{ borderBottom: "1px solid #f3f4f6", verticalAlign: "top" }}>
                  <td style={{ padding: "8px", fontWeight: "600", letterSpacing: "1px" }}>{b.kode}</td>
                  <td style={{ padding: "8px" }}>{b.nama_pembeli}</td>
                  <td style={{ padding: "8px", fontSize: "14px" }}>
                    {b.items.map((item, idx) => (
                      <div key={idx}>{item.nama} x {item.jumlah}</div>
                    ))}
                  </td>
                  <td style={{ padding: "8px" }}>{LABEL_STATUS[b.status] || b.status}</td>
                  <td style={{ padding: "8px" }}>
                    {b.status === "menunggu" && (
                      <div style={{ display: "flex", gap: "6px" }}>
                        <input
                          placeholder="Kode"
                          value={kodeInput[b.id] || ""}
                          onChange={(e) => setKodeInput({ ...kodeInput, [b.id]: e.target.value })}
                          style={{ width: "100px", padding: "6px", borderRadius: "6px", border: "1px solid #ccc" }}
                        />
                        <button
                          onClick={() => tandaiDiambil(b.id)}
                          style={{ padding: "6px 10px", borderRadius: "6px", border: "none", background: "#16a34a", color: "#fff", cursor: "pointer" }}
                        >
                          Sudah Diambil
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      )}
    </div>
  );
}
