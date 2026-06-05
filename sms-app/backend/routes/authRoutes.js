/**
 * ES Module | routes/authRoutes.js
 * Public authentication routes (no JWT required).
 * POST /api/auth/register   — create a new user account
 * POST /api/auth/login      — login and receive a JWT
 * POST /api/auth/forgot-password — request a 6-digit reset token
 * POST /api/auth/reset-password  — use token to set a new password
 */

import { Router } from "express";
import { login, register, forgotPassword, resetPassword } from "../controllers/authController.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
