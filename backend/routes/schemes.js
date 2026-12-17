const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { parseProfile, findSchemes, schemes, OCCUPATIONS, GENDERS, CATEGORIES, PREFERENCES } = require("../utils/eligibility");

const router = express.Router();

// Public: dropdown options for the form.
router.get("/options", (req, res) => {
  res.json({ occupations: OCCUPATIONS, genders: GENDERS, categories: CATEGORIES, preferences: PREFERENCES, totalSchemes: schemes.length });
});

// Protected: needs login.
router.post("/check", requireAuth, (req, res) => {
  const { error, profile } = parseProfile(req.body);
  if (error) return res.status(400).json({ message: error });

  const results = findSchemes(profile);
  res.json({ count: results.length, total: schemes.length, schemes: results });
});

module.exports = router;
