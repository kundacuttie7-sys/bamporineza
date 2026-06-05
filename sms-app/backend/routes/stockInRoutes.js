/**
 * ES Module | routes/stockInRoutes.js
 * StockIn CRUD routes (requires auth middleware).
 * GET    /api/stockin        — list all records (supports ?search=)
 * POST   /api/stockin        — add a new record
 * PUT    /api/stockin/:id    — update a record
 * DELETE /api/stockin/:id    — delete a record (admin only)
 */

import { Router } from "express";
import { create, getAll, update, remove } from "../controllers/stockInController.js";
import adminOnly from "../middleware/adminOnly.js";

const router = Router();

router.get("/", getAll);
router.post("/", create);
router.put("/:id", update);
router.delete("/:id", adminOnly, remove);

export default router;
