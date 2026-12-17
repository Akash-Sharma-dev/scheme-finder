const jwt = require("jsonwebtoken");

function getSecret() {
  return process.env.JWT_SECRET;
}

function signToken(user) {
  return jwt.sign({ id: user.id }, getSecret(), { expiresIn: "7d" });
}

// Protects a route. Sends a clear message for each failure, so debugging is easy.
function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Please login first (no token received)" });
  }
  try {
    const payload = jwt.verify(token, getSecret());
    req.userId = payload.id;
    next();
  } catch (err) {
    const expired = err.name === "TokenExpiredError";
    res.status(401).json({
      message: expired ? "Session expired, please login again" : "Invalid token, please login again",
    });
  }
}

module.exports = { signToken, requireAuth };
