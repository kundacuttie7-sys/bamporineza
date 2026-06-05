// Importa porogaramu ishinzwe gutunga database
import { query } from "../config/db.js";

// Porogaramu yo kongeramo inyandiko nshya ya StockIn (ibintu byinjiye mu bubiko)
export const create = async (req, res) => {
  try {
    // Fata amakuru y'igicuruzwa bituruka ku bisaba
    const { itemName, description, quantityIn, supplierName, stockInDate } = req.body;

    // Suzuma niba amakuru ngombwa yose yatanzwe
    if (!itemName) return res.status(400).json({ message: "Item Name is required." });
    if (!quantityIn) return res.status(400).json({ message: "Quantity In is required." });
    if (!supplierName) return res.status(400).json({ message: "Supplier Name is required." });
    if (!stockInDate) return res.status(400).json({ message: "Stock In Date is required." });

    // Bara umubare wose w'ibintu byinjiye mbere kuri iryo zina
    const totalRows = await query(
      "SELECT COALESCE(SUM(QuantityIn),0) AS total FROM StockIn WHERE ItemName = ?",
      [itemName.trim()]
    );
    // Ongeraho umubare mushya ku mubare usanzwe kugirango ubone igiteranyo gishya
    const totalQuantityIn = Number(totalRows[0].total) + Number(quantityIn);

    // Shyiramo inyandiko nshya ya StockIn mu database
    await query(
      "INSERT INTO StockIn (ItemName, Description, QuantityIn, TotalQuantityIn, SupplierName, StockInDate, UserID) VALUES (?,?,?,?,?,?,?)",
      [itemName.trim(), description || "", Number(quantityIn), totalQuantityIn, supplierName.trim(), stockInDate, req.user.id]
    );
    return res.status(201).json({ message: "Stock In record added successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to add StockIn record." });
  }
};

// Porogaramu yo kubona inyandiko zose za StockIn (hamwe n'ubushakashatsi)
export const getAll = async (req, res) => {
  try {
    // Niba hari ijambo ryo gushakisha, rikoresha; niba ridahari, subiza byose
    const search = req.query.search ? `%${req.query.search}%` : "%";

    // Saba database inkorwa zose za StockIn hamwe n'izina ry'umukoresha wanditse
    const rows = await query(
      `SELECT s.*, u.User_Name FROM StockIn s
       JOIN Users u ON s.UserID = u.UserID
       WHERE s.ItemName LIKE ? OR s.SupplierName LIKE ? OR s.Description LIKE ?
       ORDER BY s.StockInID DESC`, // Terranya hashingiwe ku nyandiko zanyuma
      [search, search, search]
    );
    return res.json(rows);
  } catch {
    return res.status(500).json({ message: "Failed to fetch StockIn records." });
  }
};

// Porogaramu yo guhindura inyandiko ya StockIn isanzwe ihari
export const update = async (req, res) => {
  try {
    // Fata amakuru mashya y'igicuruzwa bituruka ku bisaba
    const { itemName, description, quantityIn, supplierName, stockInDate } = req.body;

    // Suzuma niba amakuru ngombwa yose yatanzwe
    if (!itemName) return res.status(400).json({ message: "Item Name is required." });
    if (!quantityIn) return res.status(400).json({ message: "Quantity In is required." });
    if (!supplierName) return res.status(400).json({ message: "Supplier Name is required." });
    if (!stockInDate) return res.status(400).json({ message: "Stock In Date is required." });

    // Bara umubare wose w'ibintu byinjiye kuri iryo zina, utirengagiza inyandiko ihinduwe
    const totalRows = await query(
      "SELECT COALESCE(SUM(QuantityIn),0) AS total FROM StockIn WHERE ItemName = ? AND StockInID != ?",
      [itemName.trim(), req.params.id]
    );
    // Bara igiteranyo gishya
    const totalQuantityIn = Number(totalRows[0].total) + Number(quantityIn);

    // Vugurura inyandiko mu database
    const result = await query(
      "UPDATE StockIn SET ItemName=?, Description=?, QuantityIn=?, TotalQuantityIn=?, SupplierName=?, StockInDate=? WHERE StockInID=?",
      [itemName.trim(), description || "", Number(quantityIn), totalQuantityIn, supplierName.trim(), stockInDate, req.params.id]
    );
    // Niba nta nyandiko yavuguruwe, bivuze ko inyandiko ntiboneka
    if (!result.affectedRows) return res.status(404).json({ message: "Record not found." });
    return res.json({ message: "StockIn record updated successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to update StockIn record." });
  }
};

// Porogaramu yo gusiba inyandiko ya StockIn
export const remove = async (req, res) => {
  try {
    // Siba inyandiko mu database hakoreshejwe inomero yayo
    const result = await query("DELETE FROM StockIn WHERE StockInID = ?", [req.params.id]);
    // Niba nta nyandiko yasibwe, bivuze ko inyandiko ntiboneka
    if (!result.affectedRows) return res.status(404).json({ message: "Record not found." });
    return res.json({ message: "StockIn record deleted successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to delete StockIn record." });
  }
};
