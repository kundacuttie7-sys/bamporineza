/**
 * ES Module | controllers/stockOutController.js
 * CRUD operations for StockOut records (items issued out of stock).
 *
 * Complex logic:
 * - create() / update(): resolves the ItemName from the linked StockIn record, then
 *   sums all existing QuantityOut values for that item name (via JOIN) to maintain
 *   a running TotalQuantityOut per item across all StockOut records.
 */

import { query } from "../config/db.js";

// Add a new StockOut record
export const create = async (req, res) => {
  try {
    const { quantityOut, stockOutDate, stockInID } = req.body;

    if (!quantityOut) return res.status(400).json({ message: "Quantity Out is required." });
    if (!stockOutDate) return res.status(400).json({ message: "Stock Out Date is required." });
    if (!stockInID) return res.status(400).json({ message: "Stock In Item is required." });

    const stockIn = await query("SELECT ItemName FROM StockIn WHERE StockInID = ?", [stockInID]);
    if (!stockIn.length) return res.status(400).json({ message: "Selected StockIn record does not exist." });

    const itemName = stockIn[0].ItemName;

    // Sum all previous outgoing quantities for this item name across all StockOut records
    const totalRows = await query(
      `SELECT COALESCE(SUM(o.QuantityOut),0) AS total FROM StockOut o
       JOIN StockIn s ON o.StockInID = s.StockInID WHERE s.ItemName = ?`,
      [itemName]
    );
    const totalQuantityOut = Number(totalRows[0].total) + Number(quantityOut);

    await query(
      "INSERT INTO StockOut (QuantityOut, TotalQuantityOut, StockOutDate, StockInID, UserID) VALUES (?,?,?,?,?)",
      [Number(quantityOut), totalQuantityOut, stockOutDate, stockInID, req.user.id]
    );
    return res.status(201).json({ message: "Stock Out record added successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to add StockOut record." });
  }
};

// Get all StockOut records with optional search
export const getAll = async (req, res) => {
  try {
    const search = req.query.search ? `%${req.query.search}%` : "%";
    const rows = await query(
      `SELECT o.*, s.ItemName, u.User_Name FROM StockOut o
       JOIN StockIn s ON o.StockInID = s.StockInID
       JOIN Users u ON o.UserID = u.UserID
       WHERE s.ItemName LIKE ?
       ORDER BY o.StockOutID DESC`,
      [search]
    );
    return res.json(rows);
  } catch {
    return res.status(500).json({ message: "Failed to fetch StockOut records." });
  }
};

// Update a StockOut record and recalculate the running total
export const update = async (req, res) => {
  try {
    const { quantityOut, stockOutDate, stockInID } = req.body;

    if (!quantityOut) return res.status(400).json({ message: "Quantity Out is required." });
    if (!stockOutDate) return res.status(400).json({ message: "Stock Out Date is required." });
    if (!stockInID) return res.status(400).json({ message: "Stock In Item is required." });

    const stockIn = await query("SELECT ItemName FROM StockIn WHERE StockInID = ?", [stockInID]);
    if (!stockIn.length) return res.status(400).json({ message: "Selected StockIn record does not exist." });

    const itemName = stockIn[0].ItemName;

    // Exclude current record from sum to avoid double-counting
    const totalRows = await query(
      `SELECT COALESCE(SUM(o.QuantityOut),0) AS total FROM StockOut o
       JOIN StockIn s ON o.StockInID = s.StockInID
       WHERE s.ItemName = ? AND o.StockOutID != ?`,
      [itemName, req.params.id]
    );
    const totalQuantityOut = Number(totalRows[0].total) + Number(quantityOut);

    const result = await query(
      "UPDATE StockOut SET QuantityOut=?, TotalQuantityOut=?, StockOutDate=?, StockInID=? WHERE StockOutID=?",
      [Number(quantityOut), totalQuantityOut, stockOutDate, stockInID, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: "Record not found." });
    return res.json({ message: "StockOut record updated successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to update StockOut record." });
  }
};

// Delete a StockOut record
export const remove = async (req, res) => {
  try {
    const result = await query("DELETE FROM StockOut WHERE StockOutID = ?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Record not found." });
    return res.json({ message: "StockOut record deleted successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to delete StockOut record." });
  }
};
