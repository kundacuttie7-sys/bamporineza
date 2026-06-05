// Importa Router ya express kugirango irema inzira za API
import { Router } from "express";
// Importa porogaramu zishinzwe gucunga ibintu byinjiye mu bubiko (CRUD)
import { create, getAll, update, remove } from "../controllers/stockInController.js";
// Importa middleware igenewe admin gusa (gusiba)
import adminOnly from "../middleware/adminOnly.js";

// Rema router nshya
const router = Router();

// Inzira yo kubona inyandiko zose za StockIn (+ ubushakashatsi): GET /api/stockin
router.get("/", getAll);

// Inzira yo kongeramo inyandiko nshya ya StockIn: POST /api/stockin
router.post("/", create);

// Inzira yo guhindura inyandiko ya StockIn: PUT /api/stockin/:id
router.put("/:id", update);

// Inzira yo gusiba inyandiko ya StockIn: DELETE /api/stockin/:id (admin gusa)
router.delete("/:id", adminOnly, remove);

// Ohereza router nk'ibanze
export default router;
