// Importa bibliotheque ya jsonwebtoken ishinzwe gusuzuma token
import jwt from "jsonwebtoken";

// Middleware isuzuma niba umukoresha yinjiye mu sisitemu (yemewe)
// Ikoreshwa mbere yo kubasha gusaba amakuru yo mu bubiko
const auth = (req, res, next) => {
  // Reba umutwaro w'inyandiko Authorization mu bindi by'isaba
  const header = req.headers.authorization;

  // Niba umutwaro udahari cyangwa utangira na "Bearer", saba kwinjira
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required." });
  }

  try {
    // Orohereza token uvuye mu umutwaro hanyuma urisuzume
    // JWT_SECRET isabwa mu .env - nta fallback kugirango umutekano ubeho
    req.user = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    next();
  } catch {
    // Token yarangiye cyangwa ni iya binyoma
    return res.status(401).json({ message: "Invalid or expired token." });
  }
};

// Ohereza middleware nk'ibanze
export default auth;
