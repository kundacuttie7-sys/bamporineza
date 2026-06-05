// Importa express kugirango irema seriveri ya API
import express from "express";
// Importa cors kugirango ivugurura isaba rivuye ku frontend gusa
import cors from "cors";
// Importa helmet kugirango ishyiremo headers z'umutekano
import helmet from "helmet";
// Importa express-rate-limit kugirango ibuze gusaba kenshi cyane (brute force)
import rateLimit from "express-rate-limit";
// Importa dotenv kugirango isome amakuru yo mu .env
import dotenv from "dotenv";
// Importa porogaramu ishinzwe gutunga database
import { connectDatabase } from "./config/db.js";
// Importa middleware isuzuma niba umukoresha yinjiye (token)
import auth from "./middleware/auth.js";
// Importa middleware igenewe admin gusa
import adminOnly from "./middleware/adminOnly.js";
// Importa inzira z'ubuyobozi bw'abakoresha
import authRoutes from "./routes/authRoutes.js";
// Importa inzira z'ubuyobozi bw'ibintu byinjiye mu bubiko
import stockInRoutes from "./routes/stockInRoutes.js";
// Importa inzira z'ubuyobozi bw'ibintu byavuye mu bubiko
import stockOutRoutes from "./routes/stockOutRoutes.js";
// Importa inzira z'ubuyobozi bw'raporo
import reportRoutes from "./routes/reportRoutes.js";
// Importa inzira z'ubuyobozi bw'abakoresha (admin gusa)
import userRoutes from "./routes/userRoutes.js";

// Shyiramo amakuru yo mu dosiye .env mu bikorwa
dotenv.config();

// Suzuma niba JWT_SECRET ihari - niba idahari, hagarika seriveri
if (!process.env.JWT_SECRET) {
  console.error("FATAL: JWT_SECRET is not set in .env");
  process.exit(1);
}

// Rema porogaramu ya express
const app = express();
const PORT = process.env.PORT || 5555;

// Shyiramo headers z'umutekano (XSS, clickjacking, MIME sniffing, etc.)
app.use(helmet());

// Vugurura CORS: frontend gusa ishobora gutunga API (localhost:5173)
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));

// Genera umubare w'amakuru ashobora kuza mu bisabwa: 10kb gusa
app.use(express.json({ limit: "10kb" }));

// Rate limiter ku nzira za auth: isaba 20 gusa mu minota 15 kugirango ibuze brute force
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Iminota 15
  max: 20,                   // Isaba 20 gusa mu iminota 15
  message: { message: "Too many requests, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

// Inzira isuzuma niba seriveri ikora neza (health check)
app.get("/api/health", (_req, res) => res.json({ message: "API is running" }));

// Inzira z'abakoresha: kwinjira no kwiyandikisha (hamwe na rate limiter)
app.use("/api/auth", authLimiter, authRoutes);

// Inzira za StockIn: zisaba token
app.use("/api/stockin", auth, stockInRoutes);

// Inzira za StockOut: zisaba token
app.use("/api/stockout", auth, stockOutRoutes);

// Inzira za raporo: zisaba token
app.use("/api/reports", auth, reportRoutes);

// Inzira z'abakoresha: zisaba token na uruhare rwa admin
app.use("/api/users", auth, adminOnly, userRoutes);

// Gucunga amakosa yose atunga seriveri
app.use((err, _req, res, _next) => {
  res.status(500).json({ message: err.message || "Server error" });
});

// Tunga database hanyuma utangire seriveri
connectDatabase().then((ok) => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    if (!ok) console.log("Database Connection Failed");
  });
});
