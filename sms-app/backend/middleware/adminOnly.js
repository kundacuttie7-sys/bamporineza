// Middleware isuzuma niba umukoresha ufite uruhare rwa admin
// Ikoreshwa ku bikorwa bigenewe admin gusa (gusiba, gucunga abakoresha)
const adminOnly = (req, res, next) => {
  // Suzuma niba uruhare rw'umukoresha ni admin
  if (req.user?.role !== "admin") {
    // Niba si admin, mubuze kugera kuri iyi nzira
    return res.status(403).json({ message: "Access denied. Admins only." });
  }
  // Admin yemerewe, komeza gusubiramo isaba
  next();
};

// Ohereza middleware nk'ibanze
export default adminOnly;
