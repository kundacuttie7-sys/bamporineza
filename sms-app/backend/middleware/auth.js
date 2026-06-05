/**
 * ES Module | middleware/auth.js
 * JWT authentication middleware. Protects routes by verifying the Bearer token
 * in the Authorization header. Attaches the decoded user payload to req.user.
 */

import jwt from "jsonwebtoken";

const auth = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required." });
  }

  try {
    // Verify token using JWT_SECRET from .env — no fallback to enforce security
    req.user = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
};

export default auth;
