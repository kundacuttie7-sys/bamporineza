/**
 * ES Module | server.js
 * Express application entry point for the SMS (Store Management System) API.
 * Configures middleware, registers all routes, and starts the server.
 *
 * Complex logic:
 * - authLimiter: rate-limits /api/auth to 20 requests per 15 min to prevent brute-force attacks.
 * - connectDatabase().then(): ensures the DB connection is tested before the server starts listening.
 */

import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import { connectDatabase } from "./config/db.js";
import auth from "./middleware/auth.js";
import adminOnly from "./middleware/adminOnly.js";
import authRoutes from "./routes/authRoutes.js";
import stockInRoutes from "./routes/stockInRoutes.js";
import stockOutRoutes from "./routes/stockOutRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import userRoutes from "./routes/userRoutes.js";

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error("FATAL: JWT_SECRET is not set in .env");
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5555;

// Security headers (XSS, clickjacking, MIME sniffing, etc.)
app.use(helmet());

// Allow requests only from the frontend origin
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));

// Limit request body size to 10kb
app.use(express.json({ limit: "10kb" }));

// Rate limiter: max 20 requests per 15 minutes on auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: "Too many requests, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

// Health check
app.get("/api/health", (_req, res) => res.json({ message: "API is running" }));

// Routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/stockin", auth, stockInRoutes);
app.use("/api/stockout", auth, stockOutRoutes);
app.use("/api/reports", auth, reportRoutes);
app.use("/api/users", auth, adminOnly, userRoutes);

// Global error handler
app.use((err, _req, res, _next) => {
  res.status(500).json({ message: err.message || "Server error" });
});

// Connect to DB then start server
connectDatabase().then((ok) => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    if (!ok) console.log("Database Connection Failed");
  });
});
