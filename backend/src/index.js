import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import stockRoutes from "./routes/stockRoutes.js";
import produkRoutes, { kategoriRouter } from "./routes/produkRoutes.js";
import bookingRoutes, { jalankanKedaluwarsa } from "./routes/bookingRoutes.js";
import pembelianRoutes from "./routes/pembelianRoutes.js";
import chatbotRoutes from "./routes/chatbot.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST", "PUT", "DELETE"],
  }),
);

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/stok", stockRoutes);
app.use("/api/produk", produkRoutes);
app.use("/api/kategori", kategoriRouter);
app.use("/api/booking", bookingRoutes);
app.use("/api/pembelian", pembelianRoutes);
app.use("/api/chatbot", chatbotRoutes);

app.listen(PORT, () =>
  console.log(
    new Date().toLocaleTimeString() + `: Server is running on port ${PORT}...`,
  ),
);

setInterval(jalankanKedaluwarsa, 60 * 1000);
