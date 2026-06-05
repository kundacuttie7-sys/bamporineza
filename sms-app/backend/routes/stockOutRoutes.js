// Importa Router ya express kugirango irema inzira za API
import { Router } from "express";
// Importa porogaramu zishinzwe gucunga ibintu byavuye mu bubiko (CRUD)
import { create, getAll, update, remove } from "../controllers/stockOutController.js";
// Importa middleware igenewe admin gusa (gusiba)
import adminOnly from "../middleware/adminOnly.js";

// Rema router nshya
const router = Router();

// Inzira yo kubona inyandiko zose za StockOut (+ ubushakashatsi): GET /api/stockout
router.get("/", getAll);

// Inzira yo kongeramo inyandiko nshya ya StockOut: POST /api/stockout
router.post("/", create);

// Inzira yo guhindura inyandiko ya StockOut: PUT /api/stockout/:id
router.put("/:id", update);

// Inzira yo gusiba inyandiko ya StockOut: DELETE /api/stockout/:id (admin gusa)
router.delete("/:id", adminOnly, remove);

// Ohereza router nk'ibanze
export default router;
