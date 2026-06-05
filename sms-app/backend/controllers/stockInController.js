/**
 * ES Module | controllers/stockInController.js
 * CRUD operations for StockIn records (items received into stock).
 *
 * Complex logic:
 * - create() / update(): recalculates TotalQuantityIn by summing all existing QuantityIn
 *   values for the same ItemName (excluding the current record on update) then adding
 *   the new quantity. This keeps a running total per item name across all records.
 */

import { query } from "../config/db.js";

// Add a new StockIn record
export const create = async (req, res) => {
  try {
    const { itemName, description, quantityIn, supplierName, stockInDate } = req.body;

    if (!itemName) return res.status(400).json({ message: "Item Name is required." });
    if (!quantityIn) return res.status(400).json({ message: "Quantity In is required." });
    if (!supplierName) return res.status(400).json({ message: "Supplier Name is required." });
    if (!stockInDate) return res.status(400).json({ message: "Stock In Date is required." });

    // Sum all previous quantities for this item name, then add the new one
    const totalRows = await query(
      "SELECT COALESCE(SUM(QuantityIn),0) AS total FROM StockIn WHERE ItemName = ?",
      [itemName.trim()]
    );
    const totalQuantityIn = Number(totalRows[0].total) + Number(quantityIn);

    await query(
      "INSERT INTO StockIn (ItemName, Description, QuantityIn, TotalQuantityIn, SupplierName, StockInDate, UserID) VALUES (?,?,?,?,?,?,?)",
      [itemName.trim(), description || "", Number(quantityIn), totalQuantityIn, supplierName.trim(), stockInDate, req.user.id]
    );
    return res.status(201).json({ message: "Stock In record added successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to add StockIn record." });
  }
};

// Get all StockIn records with optional search
export const getAll = async (req, res) => {
  try {
    const search = req.query.search ? `%${req.query.search}%` : "%";
    const rows = await query(
      `SELECT s.*, u.User_Name FROM StockIn s
       JOIN Users u ON s.UserID = u.UserID
       WHERE s.ItemName LIKE ? OR s.SupplierName LIKE ? OR s.Description LIKE ?
       ORDER BY s.StockInID DESC`,
      [search, search, search]
    );
    return res.json(rows);
  } catch {
    return res.status(500).json({ message: "Failed to fetch StockIn records." });
  }
};

// Update a StockIn record and recalculate the running total
export const update = async (req, res) => {
  try {
    const { itemName, description, quantityIn, supplierName, stockInDate } = req.body;

    if (!itemName) return res.status(400).json({ message: "Item Name is required." });
    if (!quantityIn) return res.status(400).json({ message: "Quantity In is required." });
    if (!supplierName) return res.status(400).json({ message: "Supplier Name is required." });
    if (!stockInDate) return res.status(400).json({ message: "Stock In Date is required." });

    // Exclude current record from the sum to avoid double-counting
    const totalRows = await query(
      "SELECT COALESCE(SUM(QuantityIn),0) AS total FROM StockIn WHERE ItemName = ? AND StockInID != ?",
      [itemName.trim(), req.params.id]
    );
    const totalQuantityIn = Number(totalRows[0].total) + Number(quantityIn);

    const result = await query(
      "UPDATE StockIn SET ItemName=?, Description=?, QuantityIn=?, TotalQuantityIn=?, SupplierName=?, StockInDate=? WHERE StockInID=?",
      [itemName.trim(), description || "", Number(quantityIn), totalQuantityIn, supplierName.trim(), stockInDate, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: "Record not found." });
    return res.json({ message: "StockIn record updated successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to update StockIn record." });
  }
};

// Delete a StockIn record
export const remove = async (req, res) => {
  try {
    const result = await query("DELETE FROM StockIn WHERE StockInID = ?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Record not found." });
    return res.json({ message: "StockIn record deleted successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to delete StockIn record." });
  }
};
