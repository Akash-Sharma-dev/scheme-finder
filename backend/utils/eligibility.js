const schemes = require("../data/schemes.json");

const OCCUPATIONS = [
  "Student",
  "Farmer",
  "Unemployed",
  "Private Job",
  "Government Employee",
  "Self-Employed",
  "Daily Wage Worker",
  "Homemaker",
  "Artisan",
  "Street Vendor",
];
const GENDERS = ["Male", "Female", "Other"];
const CATEGORIES = ["General", "OBC", "SC", "ST", "EWS"];
const PREFERENCES = [
  "Any",
  "Education",
  "Health",
  "Housing",
  "Agriculture",
  "Business",
  "Pension",
  "Women",
  "Skill",
  "Welfare",
];

const norm = (s) => String(s || "").trim().toLowerCase();

// Returns { ok, reasons } for one block of rules (the base rules or one anyOf option).
function checkRules(rules, p) {
  const reasons = [];

  if (rules.states) {
    if (!rules.states.some((s) => norm(s) === norm(p.state))) return { ok: false };
    reasons.push(`You live in ${p.state}`);
  }
  if (rules.gender) {
    if (!rules.gender.includes(p.gender)) return { ok: false };
    reasons.push(`Gender: ${p.gender}`);
  }
  if (rules.occupations) {
    if (!rules.occupations.includes(p.occupation)) return { ok: false };
    reasons.push(`Occupation: ${p.occupation}`);
  }
  if (rules.categories) {
    if (!rules.categories.includes(p.category)) return { ok: false };
    reasons.push(`Category: ${p.category}`);
  }
  if (rules.minAge !== undefined && p.age < rules.minAge) return { ok: false };
  if (rules.maxAge !== undefined && p.age > rules.maxAge) return { ok: false };
  if (rules.minAge !== undefined || rules.maxAge !== undefined) {
    const lo = rules.minAge ?? 0;
    const hi = rules.maxAge !== undefined ? `${rules.maxAge}` : "above";
    reasons.push(
      rules.maxAge !== undefined
        ? `Your age (${p.age}) is within ${lo}-${hi}`
        : `Your age (${p.age}) is ${lo} or more`
    );
  }
  if (rules.maxIncome !== undefined) {
    if (p.income > rules.maxIncome) return { ok: false };
    reasons.push(`Income is within ₹${rules.maxIncome.toLocaleString("en-IN")} per year`);
  }
  if (rules.disability) {
    if (!p.disability) return { ok: false };
    reasons.push("You have a disability");
  }
  return { ok: true, reasons };
}

function checkScheme(scheme, profile) {
  const { anyOf, ...base } = scheme.eligibility || {};
  const baseResult = checkRules(base, profile);
  if (!baseResult.ok) return { ok: false };
  let reasons = baseResult.reasons;

  if (anyOf && anyOf.length) {
    const hit = anyOf.map((r) => checkRules(r, profile)).find((r) => r.ok);
    if (!hit) return { ok: false };
    reasons = reasons.concat(hit.reasons);
  }
  if (reasons.length === 0) reasons = ["Open to everyone"];
  return { ok: true, reasons };
}

// Validates and cleans the form data. Returns { error } or { profile }.
function parseProfile(body = {}) {
  const state = String(body.state || "").trim();
  const gender = String(body.gender || "").trim();
  const occupation = String(body.occupation || "").trim();
  const category = String(body.category || "").trim();
  const preference = String(body.preference || "Any").trim();
  const age = Number(body.age);
  const income = Number(body.income);
  const disability = body.disability === true || body.disability === "true";

  if (!state) return { error: "State is required" };
  if (!GENDERS.includes(gender)) return { error: "Please choose a valid gender" };
  if (!OCCUPATIONS.includes(occupation)) return { error: "Please choose a valid occupation" };
  if (!CATEGORIES.includes(category)) return { error: "Please choose a valid category" };
  if (!PREFERENCES.includes(preference)) return { error: "Please choose a valid preference" };
  if (!Number.isFinite(age) || age < 0 || age > 120) return { error: "Enter a valid age (0-120)" };
  if (!Number.isFinite(income) || income < 0) return { error: "Enter a valid yearly income (0 or more)" };

  return { profile: { state, gender, occupation, category, preference, age: Math.floor(age), income, disability } };
}

function findSchemes(profile) {
  const results = [];
  for (const scheme of schemes) {
    const res = checkScheme(scheme, profile);
    if (!res.ok) continue;
    const { eligibility, ...publicFields } = scheme;
    results.push({
      ...publicFields,
      reasons: res.reasons,
      preferenceMatch: profile.preference !== "Any" && scheme.tags.includes(profile.preference),
    });
  }
  // Schemes that match the user's preference come first, then the rest alphabetically.
  results.sort(
    (a, b) => Number(b.preferenceMatch) - Number(a.preferenceMatch) || a.name.localeCompare(b.name)
  );
  return results;
}

module.exports = { parseProfile, findSchemes, checkScheme, OCCUPATIONS, GENDERS, CATEGORIES, PREFERENCES, schemes };
