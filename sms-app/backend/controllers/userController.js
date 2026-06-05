/**
 * ES Module | controllers/userController.js
 * Admin-only user management: list all users, change roles, and delete accounts.
 *
 * Complex logic:
 * - remove(): before deleting an admin, counts remaining admins to prevent
 *   deleting the last one. Also blocks self-deletion.
 * - updateRole(): blocks a user from changing their own role to prevent accidental lockout.
 */

import { query } from "../config/db.js";

// Get all users (excluding passwords)
export const getAll = async (_req, res) => {
  try {
    const rows = await query(
      "SELECT UserID, User_Name, Role FROM Users ORDER BY UserID ASC"
    );
    return res.json(rows);
  } catch {
    return res.status(500).json({ message: "Failed to fetch users." });
  }
};

// Delete a user — prevents deleting the last admin or yourself
export const remove = async (req, res) => {
  try {
    const target = await query("SELECT Role FROM Users WHERE UserID = ?", [req.params.id]);
    if (!target.length) return res.status(404).json({ message: "User not found." });

    if (target[0].Role === "admin") {
      const admins = await query("SELECT COUNT(*) AS cnt FROM Users WHERE Role = 'admin'");
      if (Number(admins[0].cnt) <= 1)
        return res.status(400).json({ message: "Cannot delete the last admin account." });
    }

    if (Number(req.params.id) === req.user.id)
      return res.status(400).json({ message: "You cannot delete your own account." });

    const result = await query("DELETE FROM Users WHERE UserID = ?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "User not found." });
    return res.json({ message: "User deleted successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to delete user." });
  }
};

// Update a user's role — blocks changing your own role
export const updateRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!["admin", "manager"].includes(role))
      return res.status(400).json({ message: "Role must be admin or manager." });

    if (Number(req.params.id) === req.user.id)
      return res.status(400).json({ message: "You cannot change your own role." });

    const result = await query("UPDATE Users SET Role = ? WHERE UserID = ?", [role, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "User not found." });
    return res.json({ message: "User role updated successfully." });
  } catch {
    return res.status(500).json({ message: "Failed to update user role." });
  }
};
