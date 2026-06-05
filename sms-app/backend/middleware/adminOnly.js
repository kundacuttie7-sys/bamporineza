/**
 * ES Module | middleware/adminOnly.js
 * Authorization middleware that restricts access to admin users only.
 * Must be used after the auth middleware (requires req.user to be set).
 */

const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Access denied. Admins only." });
  }
  next();
};

export default adminOnly;
