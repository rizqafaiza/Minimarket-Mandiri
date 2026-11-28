import express from "express";
import dotenv from "dotenv";
import pool from "./db.js";
import cors from "cors";
import stockRoutes from "./routes/stockRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000

app.use(
    cors({
        origin: process.env.CLIENT_URL,
        methods: ["GET","POST","PUT","DELETE"],
    }),
);

app.use(express.json());

app.use("/api", stockRoutes);

app.listen(PORT, () =>
  console.log(
    new Date().toLocaleTimeString() + `: Server is running on port ${PORT}...`,
  ),
);
