/**
 * ES Module | controllers/reportController.js
 * Generates a daily stock status report for a given date.
 *
 * Complex logic:
 * - getReports(): uses a UNION query to combine two result sets:
 *   1. Items that were received (StockIn) on the selected date, with their outgoing total for that day.
 *   2. Items that were only issued (StockOut) on that date but had no incoming entries — added via UNION
 *      with TotalQuantityIn = 0 to avoid missing them from the report.
 *   RemainingQty = TotalQuantityIn - TotalQuantityOut is computed in JS after the query.
 */

import { query } from "../config/db.js";

// Generate daily stock report: items received, issued, and remaining for a given date
export const getReports = async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().slice(0, 10);

    const rows = await query(
      `SELECT
         s.ItemName,
         COALESCE(SUM(s.QuantityIn), 0) AS TotalQuantityIn,
         COALESCE((
           SELECT SUM(o.QuantityOut) FROM StockOut o
           JOIN StockIn si ON o.StockInID = si.StockInID
           WHERE si.ItemName = s.ItemName AND DATE(o.StockOutDate) = ?
         ), 0) AS TotalQuantityOut
       FROM StockIn s
       WHERE DATE(s.StockInDate) = ?
       GROUP BY s.ItemName
       UNION
       SELECT
         si.ItemName,
         0 AS TotalQuantityIn,
         COALESCE(SUM(o.QuantityOut), 0) AS TotalQuantityOut
       FROM StockOut o
       JOIN StockIn si ON o.StockInID = si.StockInID
       WHERE DATE(o.StockOutDate) = ?
         AND si.ItemName NOT IN (
           SELECT ItemName FROM StockIn WHERE DATE(StockInDate) = ?
         )
       GROUP BY si.ItemName`,
      [date, date, date, date]
    );

    const report = rows.map((r) => ({
      ItemName: r.ItemName,
      TotalQuantityIn: Number(r.TotalQuantityIn),
      TotalQuantityOut: Number(r.TotalQuantityOut),
      RemainingQty: Number(r.TotalQuantityIn) - Number(r.TotalQuantityOut),
    }));

    return res.json({ date, report });
  } catch {
    return res.status(500).json({ message: "Failed to generate report." });
  }
};
