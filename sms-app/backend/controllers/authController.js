/**
 * ES Module | controllers/authController.js
 * Handles user authentication: login, registration, and password reset flow.
 *
 * Complex logic:
 * - passwordStrength(): scores a password 0–4 based on length, uppercase, numbers, and symbols.
 *   Returns { score, label, strong } — "strong" is true only when score >= 3.
 * - signToken(): signs a JWT with user id, username, and role. Expires in 8 hours.
 * - forgotPassword(): generates a 6-digit numeric token, hashes it with bcrypt,
 *   stores it in DB with a 15-min expiry (Unix ms), and returns the plain token to display in the browser.
 * - resetPassword(): validates the plain token against the stored bcrypt hash,
 *   checks expiry using Date.now() vs stored Unix ms, then updates the password.
 */

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { query } from "../config/db.js";

// Score password strength: returns { score: 0-4, label, strong }
export const passwordStrength = (pwd) => {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const labels = ["Weak", "Weak", "Fair", "Strong", "Very Strong"];
  return { score, label: labels[Math.min(score, 4)], strong: score >= 3 };
};

// Sign a JWT token for the authenticated user
const signToken = (user) =>
  jwt.sign(
    { id: user.UserID, username: user.User_Name, role: user.Role },
    process.env.JWT_SECRET,
    { expiresIn: "8h" }
  );

// Register a new user (admin only)
export const register = async (req, res) => {
  try {
    const { username, password, role } = req.body;

    if (!username || !password)
      return res.status(400).json({ message: "Username and password are required." });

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

// Login with username and password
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

// Step 1: Generate a 6-digit reset token and return it in the response
export const forgotPassword = async (req, res) => {
  try {
    const { username } = req.body;
    if (!username)
      return res.status(400).json({ message: "Username is required." });

    const rows = await query("SELECT UserID FROM Users WHERE User_Name = ?", [username.trim()]);
    if (!rows.length)
      return res.status(404).json({ message: "User not found." });

    const plainToken = String(crypto.randomInt(100000, 999999));
    const hashedToken = await bcrypt.hash(plainToken, 10);
    const expiryMs = Date.now() + 15 * 60 * 1000; // 15 minutes from now

    await query(
      "UPDATE Users SET ResetToken = ?, ResetTokenExpiry = ? WHERE User_Name = ?",
      [hashedToken, expiryMs, username.trim()]
    );

    // Return plain token in response — user copies it from the browser
    return res.json({
      message: "Reset token generated. Copy it and use it to reset your password.",
      resetToken: plainToken,
    });
  } catch {
    return res.status(500).json({ message: "Server error." });
  }
};

// Step 2: Validate the token and set a new password
export const resetPassword = async (req, res) => {
  try {
    const { username, resetToken, newPassword, confirmPassword } = req.body;

    if (!username) return res.status(400).json({ message: "Username is required." });
    if (!resetToken) return res.status(400).json({ message: "Reset token is required." });
    if (!newPassword) return res.status(400).json({ message: "New password is required." });

    const strength = passwordStrength(newPassword);
    if (!strength.strong)
      return res.status(400).json({
        message: `Password is too ${strength.label.toLowerCase()}. Use 8+ characters with uppercase, numbers and symbols.`,
      });

    if (newPassword !== confirmPassword)
      return res.status(400).json({ message: "Passwords do not match." });

    const rows = await query(
      "SELECT UserID, ResetToken, ResetTokenExpiry FROM Users WHERE User_Name = ?",
      [username.trim()]
    );
    if (!rows.length)
      return res.status(404).json({ message: "User not found." });

    const user = rows[0];

    if (!user.ResetToken)
      return res.status(400).json({ message: "No reset token found. Request a new one." });

    // Compare current time against stored Unix ms expiry
    if (Date.now() > Number(user.ResetTokenExpiry))
      return res.status(400).json({ message: "Reset token has expired. Request a new one." });

    const tokenMatch = await bcrypt.compare(String(resetToken), user.ResetToken);
    if (!tokenMatch)
      return res.status(400).json({ message: "Invalid reset token." });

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
