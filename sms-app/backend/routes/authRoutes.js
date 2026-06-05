// Importa Router ya express kugirango irema inzira za API
import { Router } from "express";
// Importa porogaramu zishinzwe gucunga abakoresha
import { login, register, forgotPassword, resetPassword } from "../controllers/authController.js";

// Rema router nshya
const router = Router();

// Inzira yo kwiyandikisha umukoresha mushya: POST /api/auth/register
router.post("/register", register);

// Inzira yo kwinjira mu sisitemu: POST /api/auth/login
router.post("/login", login);

// Intambwe ya 1 — Saba token yo gusubiramo ijambo banga: POST /api/auth/forgot-password
router.post("/forgot-password", forgotPassword);

// Intambwe ya 2 — Koresha token gusubiramo ijambo banga: POST /api/auth/reset-password
router.post("/reset-password", resetPassword);

// Ohereza router nk'ibanze
export default router;
