
import { useState } from "react";
import { NavLink } from "react-router-dom";

export default function Navbar() {
    const [menuBuka, setMenuBuka] = useState(false);

    const token = localStorage.getItem("token");

    let user = null;

    try {
        const storedUser = localStorage.getItem("user");

        if (storedUser && storedUser !== "[object Object]") {
            user = JSON.parse(storedUser);
        }
    } catch (error) {
        console.error("Format data user tidak valid:", error);
    }

    const isAdmin = token && user?.role === "admin";

    const menuAdmin = [
        { to: "/admin/produk", label: "Kelola Produk" },
        { to: "/admin/booking", label: "Admin Booking" },
        { to: "/login", label: "Login" }
    ];

    const menuKlien = [
        { to: "/", label: "Beranda"},
        { to: "/produk", label: "Katalog" },
        { to: "/booking", label: "Booking" },
        { to: "/booking-saya", label: "Booking Saya" },
        { to: "/pembelian", label: "Pembelian" },
        { to: "/riwayat", label: "Riwayat" },
        { to: "/chatbot", label: "Chatbot" },
        { to: "/login", label: "Login" }
    ];

    const menu = !token
        ? [{ to: "/login", label: "Login" }]
        : isAdmin ? menuAdmin : menuKlien;

    const linkStyle = ({ isActive }) => ({
        color: "#fef2ec",
        textDecoration: "none",
        fontSize: "14px",
        fontWeight: isActive ? "700" : "500",
        padding: "10px 12px",
        borderRadius: "8px",
        backgroundColor: isActive ? "#fef2ec30" : "transparent",
        borderBottom: isActive ? "2px solid #fef2ec" : "2px solid transparent",
        transition: "0.2s"
    });

    return (
        <nav style={{
            backgroundColor: "#3f703e",
            padding: "15px 5%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            position: "relative",
            zIndex: 10
        }}>
            <h2 style={{
                color: "#fef2ec",
                margin: 0,
                fontSize: "22px"
            }}>
                Minimarket Mandiri
            </h2>

            {/* Tombol hamburger */}
            <button
                type="button"
                onClick={() => setMenuBuka(!menuBuka)}
                aria-label={menuBuka ? "Tutup menu" : "Buka menu"}
                aria-expanded={menuBuka}
                style={{
                    display: "none",
                    background: "transparent",
                    border: "1px solid #fef2ec",
                    color: "#fef2ec",
                    borderRadius: "6px",
                    padding: "6px 10px",
                    fontSize: "22px",
                    cursor: "pointer"
                }}
                className="navbar-toggle"
            >
                {menuBuka ? "✕" : "☰"}
            </button>

            <div
                className={`navbar-menu ${menuBuka ? "menu-open" : ""}`}
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px"
                }}
            >
                {menu.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to === "/"}
                        style={linkStyle}
                        onClick={() => setMenuBuka(false)}
                    >
                        {item.label}
                    </NavLink>
                ))}
            </div>

            <style>{`
                @media (max-width: 768px) {
                    .navbar-toggle {
                        display: block !important;
                    }

                    .navbar-menu {
                        display: none !important;
                        width: 100%;
                        flex-direction: column;
                        align-items: stretch !important;
                        gap: 5px !important;
                        padding-top: 12px;
                    }

                    .navbar-menu.menu-open {
                        display: flex !important;
                    }

                    .navbar-menu a {
                        width: 100%;
                        box-sizing: border-box;
                    }
                }
            `}</style>
        </nav>
    );
}
