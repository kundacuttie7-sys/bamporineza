/**
 * ES Module | routes/stockOutRoutes.js
 * StockOut CRUD routes (requires auth middleware).
 * GET    /api/stockout       — list all records (supports ?search=)
 * POST   /api/stockout       — add a new record
 * PUT    /api/stockout/:id   — update a record
 * DELETE /api/stockout/:id   — delete a record (admin only)
 */

import { Router } from "express";
import { create, getAll, update, remove } from "../controllers/stockOutController.js";
import adminOnly from "../middleware/adminOnly.js";

const router = Router();

router.get("/", getAll);
router.post("/", create);
router.put("/:id", update);
router.delete("/:id", adminOnly, remove);

export default router;
