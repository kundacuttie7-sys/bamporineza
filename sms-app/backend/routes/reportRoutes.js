/**
 * ES Module | routes/reportRoutes.js
 * Report routes (requires auth middleware).
 * GET /api/reports?date=YYYY-MM-DD — generate daily stock status report
 */

import { Router } from "express";
import { getReports } from "../controllers/reportController.js";

const router = Router();

router.get("/", getReports);

export default router;
