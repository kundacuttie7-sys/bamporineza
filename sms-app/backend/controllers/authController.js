// Importa bcryptjs kugirango ihindurane ijambo banga (hashing)
import bcrypt from "bcryptjs";
// Importa jsonwebtoken kugirango irema no gusuzuma token
import jwt from "jsonwebtoken";
// Importa crypto kugirango irema token ihuye yo gusubiramo ijambo banga
import crypto from "crypto";
// Importa porogaramu ishinzwe gutunga database
import { query } from "../config/db.js";

// ── Porogaramu isuzuma imbaraga z'ijambo banga ──────────────────────────────
// Subiza: { score: 0-4, label: 'Weak'|'Fair'|'Strong'|'Very Strong', strong: bool }
export const passwordStrength = (pwd) => {
  let score = 0;
  if (pwd.length >= 8) score++;                      // Inyuguti 8 cyangwa arenga
  if (pwd.length >= 12) score++;                     // Inyuguti 12 cyangwa arenga (bonus)
  if (/[A-Z]/.test(pwd)) score++;                   // Inzandiko nkuru
  if (/[0-9]/.test(pwd)) score++;                   // Imibare
  if (/[^A-Za-z0-9]/.test(pwd)) score++;            // Ibimenyetso bidasanzwe
  const labels = ["Weak", "Weak", "Fair", "Strong", "Very Strong"];
  return { score, label: labels[Math.min(score, 4)], strong: score >= 3 };
};

// ── Porogaramu irema token nshya y'umukoresha uzinjiye ───────────────────────
const signToken = (user) =>
  jwt.sign(
    { id: user.UserID, username: user.User_Name, role: user.Role },
    process.env.JWT_SECRET,
    { expiresIn: "8h" }
  );

// ── Kwiyandikisha umukoresha mushya (admin gusa ashobora kubikora) ────────────
export const register = async (req, res) => {
  try {
    const { username, password, role } = req.body;

    if (!username || !password)
      return res.status(400).json({ message: "Username and password are required." });

    // Suzuma imbaraga z'ijambo banga: Strong cyangwa Very Strong gusa
    const strength = passwordStrength(password);
    if (!strength.strong)
      return res.status(400).json({
        message: `Password is too ${strength.label.toLowerCase()}. Use 8+ characters with uppercase, numbers and symbols.`,
      });

    const existing = await query("SELECT UserID FROM Users WHERE User_Name = ?", [username.trim()]);
    if (existing.length)
      return res.status(409).json({ message: "Username already exists." });

    const assignedRole = role === "admin" ? "admin" : "manager";
    const hash = await bcrypt.hash(password, 10);
    await query(
      "INSERT INTO Users (User_Name, Password, Role) VALUES (?, ?, ?)",
      [username.trim(), hash, assignedRole]
    );
    return res.status(201).json({ message: "Account created successfully." });
  } catch {
    return res.status(500).json({ message: "Server error during registration." });
  }
};

// ── Kwinjira mu sisitemu ──────────────────────────────────────────────────────
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password)
      return res.status(400).json({ message: "Username and password are required." });

    const rows = await query("SELECT * FROM Users WHERE User_Name = ?", [username.trim()]);
    if (!rows.length)
      return res.status(401).json({ message: "Invalid credentials." });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.Password);
    if (!match)
      return res.status(401).json({ message: "Invalid credentials." });

    return res.json({
      message: "Login successful.",
      token: signToken(user),
      user: { id: user.UserID, username: user.User_Name, role: user.Role },
    });
  } catch {
    return res.status(500).json({ message: "Server error during login." });
  }
};

// ── Intambwe ya 1: Saba token yo gusubiramo ijambo banga ─────────────────────
// Umukoresha atanga izina → seriveri irema code ya nimero 6, iyereka mu maburasi
export const forgotPassword = async (req, res) => {
  try {
    const { username } = req.body;
    if (!username)
      return res.status(400).json({ message: "Username is required." });

    const rows = await query("SELECT UserID FROM Users WHERE User_Name = ?", [username.trim()]);
    if (!rows.length)
      return res.status(404).json({ message: "User not found." });

    // Rema code ya nimero 6 ikeneye gukopiwa
    const plainToken = String(crypto.randomInt(100000, 999999));
    // Hindura token mbere yo kuyibika mu database
    const hashedToken = await bcrypt.hash(plainToken, 10);
    // Bika expiry nk'umubare wa milliseconds (UTC) kugirango timezones zitandukanye
    const expiryMs = Date.now() + 15 * 60 * 1000;

    await query(
      "UPDATE Users SET ResetToken = ?, ResetTokenExpiry = ? WHERE User_Name = ?",
      [hashedToken, expiryMs, username.trim()]
    );

    // Ohereza token (plain) ku maburasi — umukoresha akopye
    return res.json({
      message: "Reset token generated. Copy it and use it to reset your password.",
      resetToken: plainToken, // Erekana token ku maburasi gusa, ntiyoherezwa na email
    });
  } catch (err) {
    return res.status(500).json({ message: "Server error." });
  }
};

// ── Intambwe ya 2: Koresha token gusubiramo ijambo banga ─────────────────────
// Umukoresha atanga: izina + token yakopiwe + ijambo banga rishya
export const resetPassword = async (req, res) => {
  try {
    const { username, resetToken, newPassword, confirmPassword } = req.body;

    if (!username) return res.status(400).json({ message: "Username is required." });
    if (!resetToken) return res.status(400).json({ message: "Reset token is required." });
    if (!newPassword) return res.status(400).json({ message: "New password is required." });

    // Suzuma imbaraga z'ijambo banga rishya
    const strength = passwordStrength(newPassword);
    if (!strength.strong)
      return res.status(400).json({
        message: `Password is too ${strength.label.toLowerCase()}. Use 8+ characters with uppercase, numbers and symbols.`,
      });

    if (newPassword !== confirmPassword)
      return res.status(400).json({ message: "Passwords do not match." });

    // Shakisha umukoresha na token ye mu database
    const rows = await query(
      "SELECT UserID, ResetToken, ResetTokenExpiry FROM Users WHERE User_Name = ?",
      [username.trim()]
    );
    if (!rows.length)
      return res.status(404).json({ message: "User not found." });

    const user = rows[0];

    // Suzuma niba token ihari mu database
    if (!user.ResetToken)
      return res.status(400).json({ message: "No reset token found. Request a new one." });

    // Suzuma niba token irarangiye (gereranya milliseconds za UTC)
    if (Date.now() > Number(user.ResetTokenExpiry))
      return res.status(400).json({ message: "Reset token has expired. Request a new one." });

    // Suzuma niba token yatanzwe ihwanye n'iy'ibitswe
    const tokenMatch = await bcrypt.compare(String(resetToken), user.ResetToken);
    if (!tokenMatch)
      return res.status(400).json({ message: "Invalid reset token." });

    // Hindura ijambo banga hanyuma usibe token
    const hash = await bcrypt.hash(newPassword, 10);
    await query(
      "UPDATE Users SET Password = ?, ResetToken = NULL, ResetTokenExpiry = NULL WHERE UserID = ?",
      [hash, user.UserID]
    );

    return res.json({ message: "Password reset successfully. You can now login." });
  } catch {
    return res.status(500).json({ message: "Server error." });
  }
};
