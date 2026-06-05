// Importa bibliotheque ya mysql2 ishinzwe gutunga imbonezamubano na MySQL
import mysql from "mysql2/promise";
// Importa dotenv kugirango isome amakuru yo mu .env
import dotenv from "dotenv";

// Shyiramo amakuru yo mu dosiye .env mu bikorwa
dotenv.config();

// Rema pool y'imbonezamubano na database
// Pool ituma imbonezamubano nyinshi zikoreshwa neza, ntitungurwe na gusaba kenshi
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",       // Aderesi ya seriveri ya database
  user: process.env.DB_USER || "root",            // Izina ry'umukoresha wa database
  password: process.env.DB_PASSWORD || "",        // Ijambo banga rya database
  database: process.env.DB_NAME || "SMS",         // Izina rya database tukoresha
  port: Number(process.env.DB_PORT || 3306),      // Inomero ya port ya MySQL (3306 ni isanzwe)
  waitForConnections: true,                       // Tegereza imbonezamubano niba zose ziriho
  connectionLimit: 10,                            // Umubare ntarengwa w'imbonezamubano hamwe
});

// Porogaramu ifasha gusaba database, isubiza inkorwa ziboneka
export const query = async (sql, params = []) => {
  const [rows] = await pool.execute(sql, params); // Saba database hanyuma wungure inkorwa
  return rows;
};

// Porogaramu isuzuma niba imbonezamubano na database isa neza
export const connectDatabase = async () => {
  try {
    await query("SELECT 1"); // Gerageza gutunga database ndetse n'isuzuma
    console.log("Database Connected Successfully");
    return true; // Imbonezamubano yagenze neza
  } catch (error) {
    console.log("Database Connection Failed");
    console.error(error.message); // Erekana icyabuze
    return false; // Imbonezamubano ntiryagenze neza
  }
};

// Ohereza pool nk'ibanze kugirango izindi porogaramu zishobore kuyikoresha
export default pool;
