// Importa porogaramu ishinzwe gutunga database
import { query } from "../config/db.js";
import bcrypt from "bcryptjs";

// Porogaramu yo kubona abakoresha bose (admin gusa)
export const getAll = async (_req, res) => {
  try {
    // Fata abakoresha bose mu database, ntwereke ijambo banga
    const rows = await query(
      "SELECT UserID, User_Name, Role FROM Users ORDER BY UserID ASC"
    );
    return res.json(rows);
  } catch {
    return res.status(500).json({ message: "Failed to fetch users." });
  }
};

// Porogaramu yo gusiba umukoresha (admin gusa)
export const remove = async (req, res) => {
  try {
    // Buza gusiba account ya admin nkuru
    const target = await query("SELECT Role FROM Users WHERE UserID = ?", [req.params.id]);
    if (!target.length) return res.status(404).json({ message: "User not found." });

    // Niba umukoresha usibwa ari admin, suzuma niba hari abandi admin
    if (target[0].Role === "admin") {
      const admins = await query("SELECT COUNT(*) AS cnt FROM Users WHERE Role = 'admin'");
      if (Number(admins[0].cnt) <= 1)
        return res.status(400).json({ message: "Cannot delete the last admin account." });
    }

    // Buza gusiba account yawe ubwawe
    if (Number(req.params.id) === req.user.id)
      return res.status(400).json({ message: "You cannot delete your own account." });

    const result = await query("DELETE FROM Users WHERE UserID = ?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "User not found." });
    return res.json({ message: "User deleted successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to delete user." });
  }
};

// Porogaramu yo guhindura uruhare rw'umukoresha (admin gusa)
export const updateRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!["admin", "manager"].includes(role))
      return res.status(400).json({ message: "Role must be admin or manager." });

    // Buza guhindura uruhare rwawe ubwawe
    if (Number(req.params.id) === req.user.id)
      return res.status(400).json({ message: "You cannot change your own role." });

    const result = await query("UPDATE Users SET Role = ? WHERE UserID = ?", [role, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "User not found." });
    return res.json({ message: "User role updated successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to update user role." });
  }
};
