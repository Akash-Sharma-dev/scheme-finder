const path = require("path");
const fs = require("fs");
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const store = require("./utils/userStore");

const isProd = process.env.NODE_ENV === "production";

if (!process.env.JWT_SECRET) {
  if (isProd) {
    console.error("JWT_SECRET is missing. Set it in your hosting environment variables.");
    process.exit(1);
  }
  process.env.JWT_SECRET = "dev-only-secret-change-me";
  console.warn("JWT_SECRET not set. Using a development secret (do not use in production).");
}

const app = express();
app.set("trust proxy", 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : true }));
app.use(express.json({ limit: "50kb" }));

app.get("/api/health", (req, res) => res.json({ ok: true }));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, standardHeaders: true, legacyHeaders: false });
app.use("/api/auth", authLimiter, require("./routes/auth"));
app.use("/api/schemes", require("./routes/schemes"));

app.use("/api", (req, res) => res.status(404).json({ message: "API route not found" }));

// In production the built frontend is served from the same server.
const dist = path.join(__dirname, "..", "frontend", "dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get("*", (req, res) => res.sendFile(path.join(dist, "index.html")));
}

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
});

const PORT = process.env.PORT || 5000;
store
  .init()
  .then((kind) => {
    console.log(`Users stored in: ${kind}`);
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Could not start (database error):", err.message);
    process.exit(1);
  });

module.exports = app;
