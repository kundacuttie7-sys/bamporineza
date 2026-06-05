// Importa porogaramu ishinzwe gutunga database
import { query } from "../config/db.js";

// Porogaramu irema raporo y'imiterere ya bubiko ku munsi runaka
// Erekana: izina ry'igicuruzwa, umubare winjiye, wavuye, n'usigaye
export const getReports = async (req, res) => {
  try {
    // Fata itariki ivuye ku bisaba; niba idatanzwe, koresha uyu munsi
    const date = req.query.date || new Date().toISOString().slice(0, 10);

    // Saba database:
    // - Ibice bya mbere: ibintu byinjiye ku itariki yatanzwe hamwe n'ibivuye
    // - Ibice bya kabiri: ibintu byavuye gusa ku itariki (bitinjiye icyo gihe)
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
       -- Ongeraho ibintu byavuye gusa ku itariki (bitinjiye icyo gihe)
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

    // Hindura inkorwa zisohoka zibe raporo igaragaza ibintu bine by'ingenzi
    const report = rows.map((r) => ({
      ItemName: r.ItemName,                                               // Izina ry'igicuruzwa
      TotalQuantityIn: Number(r.TotalQuantityIn),                        // Umubare wose w'ibinjiye
      TotalQuantityOut: Number(r.TotalQuantityOut),                      // Umubare wose w'ibivuye
      RemainingQty: Number(r.TotalQuantityIn) - Number(r.TotalQuantityOut), // Usigaye mu bubiko
    }));

    // Subiza raporo hamwe n'itariki yakoreshejwe
    return res.json({ date, report });
  } catch {
    return res.status(500).json({ message: "Failed to generate report." });
  }
};
