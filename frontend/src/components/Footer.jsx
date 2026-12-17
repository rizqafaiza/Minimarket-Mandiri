
export default function Footer() {
    return (
        <footer style={{
            backgroundColor: "#3f703e",
            color: "#fef2ec",
            padding: "30px 5% 18px",
            marginTop: "auto"
        }}>
            <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "20px"
            }}>
                <div>
                    <h2 style={{ margin: "0 0 10px" }}>
                        Minimarket
                    </h2>

                    <p style={{
                        fontSize: "14px",
                        margin: 0
                    }}>
                        Belanja mudah, nyaman, dan praktis.
                    </p>
                </div>

                <p style={{
                    fontSize: "13px",
                    margin: 0
                }}>
                    Belanja kebutuhanmu dengan mudah.
                </p>
            </div>

            <div style={{
                borderTop: "1px solid #ffffff50",
                paddingTop: "16px",
                marginTop: "25px",
                textAlign: "center",
                fontSize: "13px"
            }}>
                © 2026 Minimarket Mandiri. All rights reserved.
            </div>
        </footer>
    );
}
