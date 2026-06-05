// Importa Router ya express kugirango irema inzira za API
import { Router } from "express";
// Importa porogaramu zishinzwe gucunga abakoresha (admin gusa)
import { getAll, remove, updateRole } from "../controllers/userController.js";

// Rema router nshya
const router = Router();

// Inzira yo kubona abakoresha bose: GET /api/users
router.get("/", getAll);

// Inzira yo guhindura uruhare rw'umukoresha: PUT /api/users/:id/role
router.put("/:id/role", updateRole);

// Inzira yo gusiba umukoresha: DELETE /api/users/:id
router.delete("/:id", remove);

// Ohereza router nk'ibanze
export default router;
