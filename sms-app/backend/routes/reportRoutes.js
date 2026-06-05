// Importa Router ya express kugirango irema inzira za API
import { Router } from "express";
// Importa porogaramu ishinzwe gutanga raporo y'imiterere ya bubiko
import { getReports } from "../controllers/reportController.js";

// Rema router nshya
const router = Router();

// Inzira yo kubona raporo y'imiterere ya bubiko ku munsi runaka: GET /api/reports?date=YYYY-MM-DD
router.get("/", getReports);

// Ohereza router nk'ibanze
export default router;
