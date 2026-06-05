/**
 * ES Module | config/db.js
 * Creates and exports a MySQL connection pool using mysql2/promise.
 *
 * Complex logic:
 * - createPool: manages multiple reusable DB connections (up to 10) to handle concurrent requests efficiently.
 * - query(): wraps pool.execute() to run parameterized SQL and return rows directly.
 * - connectDatabase(): runs "SELECT 1" as a lightweight ping to verify the DB is reachable at startup.
 */

import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "SMS",
  port: Number(process.env.DB_PORT || 3306),
  waitForConnections: true,
  connectionLimit: 10,
});

// Execute a parameterized SQL query and return the result rows
export const query = async (sql, params = []) => {
  const [rows] = await pool.execute(sql, params);
  return rows;
};

// Verify DB connectivity at startup
export const connectDatabase = async () => {
  try {
    await query("SELECT 1");
    console.log("Database Connected Successfully");
    return true;
  } catch (error) {
    console.log("Database Connection Failed");
    console.error(error.message);
    return false;
  }
};

export default pool;
