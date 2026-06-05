// Importa porogaramu ishinzwe gutunga database
import { query } from "../config/db.js";

// Porogaramu yo kongeramo inyandiko nshya ya StockOut (ibintu byavuye mu bubiko)
export const create = async (req, res) => {
  try {
    // Fata amakuru y'ibintu byavuye bituruka ku bisaba
    const { quantityOut, stockOutDate, stockInID } = req.body;

    // Suzuma niba amakuru ngombwa yose yatanzwe
    if (!quantityOut) return res.status(400).json({ message: "Quantity Out is required." });
    if (!stockOutDate) return res.status(400).json({ message: "Stock Out Date is required." });
    if (!stockInID) return res.status(400).json({ message: "Stock In Item is required." });

    // Suzuma niba inyandiko ya StockIn iyo ishingiraho iriho
    const stockIn = await query("SELECT ItemName FROM StockIn WHERE StockInID = ?", [stockInID]);
    if (!stockIn.length) return res.status(400).json({ message: "Selected StockIn record does not exist." });

    // Fata izina ry'igicuruzwa kivuye mu StockIn
    const itemName = stockIn[0].ItemName;

    // Bara umubare wose w'ibintu byavuye mbere kuri iryo zina
    const totalRows = await query(
      `SELECT COALESCE(SUM(o.QuantityOut),0) AS total FROM StockOut o
       JOIN StockIn s ON o.StockInID = s.StockInID WHERE s.ItemName = ?`,
      [itemName]
    );
    // Ongeraho umubare mushya ku mubare usanzwe kugirango ubone igiteranyo gishya
    const totalQuantityOut = Number(totalRows[0].total) + Number(quantityOut);

    // Shyiramo inyandiko nshya ya StockOut mu database
    await query(
      "INSERT INTO StockOut (QuantityOut, TotalQuantityOut, StockOutDate, StockInID, UserID) VALUES (?,?,?,?,?)",
      [Number(quantityOut), totalQuantityOut, stockOutDate, stockInID, req.user.id]
    );
    return res.status(201).json({ message: "Stock Out record added successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to add StockOut record." });
  }
};

// Porogaramu yo kubona inyandiko zose za StockOut (hamwe n'ubushakashatsi)
export const getAll = async (req, res) => {
  try {
    // Niba hari ijambo ryo gushakisha, rikoresha; niba ridahari, subiza byose
    const search = req.query.search ? `%${req.query.search}%` : "%";

    // Saba database inkorwa zose za StockOut hamwe n'izina ry'igicuruzwa n'umukoresha wanditse
    const rows = await query(
      `SELECT o.*, s.ItemName, u.User_Name FROM StockOut o
       JOIN StockIn s ON o.StockInID = s.StockInID
       JOIN Users u ON o.UserID = u.UserID
       WHERE s.ItemName LIKE ?
       ORDER BY o.StockOutID DESC`, // Terranya hashingiwe ku nyandiko zanyuma
      [search]
    );
    return res.json(rows);
  } catch {
    return res.status(500).json({ message: "Failed to fetch StockOut records." });
  }
};

// Porogaramu yo guhindura inyandiko ya StockOut isanzwe ihari
export const update = async (req, res) => {
  try {
    // Fata amakuru mashya y'ibintu byavuye bituruka ku bisaba
    const { quantityOut, stockOutDate, stockInID } = req.body;

    // Suzuma niba amakuru ngombwa yose yatanzwe
    if (!quantityOut) return res.status(400).json({ message: "Quantity Out is required." });
    if (!stockOutDate) return res.status(400).json({ message: "Stock Out Date is required." });
    if (!stockInID) return res.status(400).json({ message: "Stock In Item is required." });

    // Suzuma niba inyandiko ya StockIn iyo ishingiraho iriho
    const stockIn = await query("SELECT ItemName FROM StockIn WHERE StockInID = ?", [stockInID]);
    if (!stockIn.length) return res.status(400).json({ message: "Selected StockIn record does not exist." });

    // Fata izina ry'igicuruzwa
    const itemName = stockIn[0].ItemName;

    // Bara umubare wose w'ibintu byavuye kuri iryo zina, utirengagiza inyandiko ihinduwe
    const totalRows = await query(
      `SELECT COALESCE(SUM(o.QuantityOut),0) AS total FROM StockOut o
       JOIN StockIn s ON o.StockInID = s.StockInID
       WHERE s.ItemName = ? AND o.StockOutID != ?`,
      [itemName, req.params.id]
    );
    // Bara igiteranyo gishya
    const totalQuantityOut = Number(totalRows[0].total) + Number(quantityOut);

    // Vugurura inyandiko mu database
    const result = await query(
      "UPDATE StockOut SET QuantityOut=?, TotalQuantityOut=?, StockOutDate=?, StockInID=? WHERE StockOutID=?",
      [Number(quantityOut), totalQuantityOut, stockOutDate, stockInID, req.params.id]
    );
    // Niba nta nyandiko yavuguruwe, bivuze ko inyandiko ntiboneka
    if (!result.affectedRows) return res.status(404).json({ message: "Record not found." });
    return res.json({ message: "StockOut record updated successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to update StockOut record." });
  }
};

// Porogaramu yo gusiba inyandiko ya StockOut
export const remove = async (req, res) => {
  try {
    // Siba inyandiko mu database hakoreshejwe inomero yayo
    const result = await query("DELETE FROM StockOut WHERE StockOutID = ?", [req.params.id]);
    // Niba nta nyandiko yasibwe, bivuze ko inyandiko ntiboneka
    if (!result.affectedRows) return res.status(404).json({ message: "Record not found." });
    return res.json({ message: "StockOut record deleted successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to delete StockOut record." });
  }
};
