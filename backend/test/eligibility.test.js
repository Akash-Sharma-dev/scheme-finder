const assert = require("assert");
const { parseProfile, findSchemes, schemes } = require("../utils/eligibility");

const ids = (form) => {
  const { error, profile } = parseProfile(form);
  assert.ok(!error, error);
  return findSchemes(profile).map((s) => s.id);
};
const base = { state: "Uttar Pradesh", gender: "Male", age: 20, occupation: "Student", income: 150000, category: "General", preference: "Any" };

// 1. Every scheme has a real https link and tags.
for (const s of schemes) {
  assert.ok(/^https:\/\//.test(s.link), `${s.id} needs an https link`);
  assert.ok(s.tags.length > 0, `${s.id} needs tags`);
}
// 2. Unique ids.
assert.strictEqual(new Set(schemes.map((s) => s.id)).size, schemes.length);

// 3. UP student, general category.
let r = ids(base);
assert.ok(r.includes("up-scholarship"), "UP student gets UP scholarship");
assert.ok(r.includes("central-sector-scholarship"));
assert.ok(!r.includes("scholarship-sc"), "General category must not get SC scholarship");
assert.ok(!r.includes("pm-kisan"), "Student is not a farmer");
assert.ok(!r.includes("ssy"), "Male is not eligible for SSY");

// 4. State rules.
r = ids({ ...base, state: "Kerala" });
assert.ok(!r.includes("up-scholarship"), "Kerala student must not get UP scholarship");

// 5. SC student with low income.
r = ids({ ...base, category: "SC", income: 100000 });
assert.ok(r.includes("scholarship-sc"));
r = ids({ ...base, category: "SC", income: 900000 });
assert.ok(!r.includes("scholarship-sc"), "Income above limit");

// 6. Farmer.
r = ids({ ...base, occupation: "Farmer", age: 40 });
assert.ok(r.includes("pm-kisan") && r.includes("pmfby"));

// 7. anyOf rule: Stand-Up India for women OR SC/ST.
r = ids({ ...base, occupation: "Self-Employed", age: 30, gender: "Male", category: "General" });
assert.ok(!r.includes("standup-india"));
r = ids({ ...base, occupation: "Self-Employed", age: 30, gender: "Female", category: "General" });
assert.ok(r.includes("standup-india"));
r = ids({ ...base, occupation: "Self-Employed", age: 30, gender: "Male", category: "ST" });
assert.ok(r.includes("standup-india"));

// 8. Age rules.
r = ids({ ...base, age: 72, occupation: "Homemaker", income: 50000 });
assert.ok(r.includes("ayushman-vay-vandana") && r.includes("nsap-oap"));
r = ids({ ...base, age: 30 });
assert.ok(!r.includes("ayushman-vay-vandana"));

// 9. Disability flag.
assert.ok(!ids(base).includes("swavlamban"));
assert.ok(ids({ ...base, disability: true }).includes("swavlamban"));

// 10. Preference sorts matching schemes first.
const { profile } = parseProfile({ ...base, preference: "Education" });
const sorted = findSchemes(profile);
const firstNonPref = sorted.findIndex((s) => !s.preferenceMatch);
assert.ok(sorted.slice(0, firstNonPref).every((s) => s.tags.includes("Education")));
assert.ok(sorted.slice(firstNonPref).every((s) => !s.preferenceMatch));

// 11. Validation errors.
assert.ok(parseProfile({ ...base, age: -3 }).error);
assert.ok(parseProfile({ ...base, state: "" }).error);
assert.ok(parseProfile({ ...base, occupation: "Wizard" }).error);

console.log(`All eligibility tests passed (${schemes.length} schemes).`);
