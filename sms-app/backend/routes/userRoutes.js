/**
 * ES Module | routes/userRoutes.js
 * Admin-only user management routes (requires auth + adminOnly middleware).
 * GET    /api/users         — list all users
 * PUT    /api/users/:id/role — change a user's role
 * DELETE /api/users/:id     — delete a user
 */

import { Router } from "express";
import { getAll, remove, updateRole } from "../controllers/userController.js";

const router = Router();

router.get("/", getAll);
router.put("/:id/role", updateRole);
router.delete("/:id", remove);

export default router;
