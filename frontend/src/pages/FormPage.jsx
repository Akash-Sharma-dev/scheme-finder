import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../api";
import ResultCard from "../components/ResultCard.jsx";
import { STATES } from "../utils/states";

const FALLBACK = {
  genders: ["Male", "Female", "Other"],
  categories: ["General", "OBC", "SC", "ST", "EWS"],
  occupations: ["Student", "Farmer", "Unemployed", "Private Job", "Government Employee", "Self-Employed", "Daily Wage Worker", "Homemaker", "Artisan", "Street Vendor"],
  preferences: ["Any", "Education", "Health", "Housing", "Agriculture", "Business", "Pension", "Women", "Skill", "Welfare"],
};

const EMPTY = { state: "", gender: "", age: "", income: "", category: "", occupation: "", disability: false, preference: "Any" };

export default function FormPage() {
  const [opts, setOpts] = useState(FALLBACK);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [filter, setFilter] = useState("All");
  const resultsRef = useRef(null);

  useEffect(() => {
    api.options().then(setOpts).catch(() => {});
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await api.checkSchemes({ ...form, age: Number(form.age), income: Number(form.income) });
      setResult(data);
      setFilter("All");
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const tags = useMemo(() => {
    if (!result) return [];
    return ["All", ...new Set(result.schemes.flatMap((s) => s.tags))];
  }, [result]);

  const shown = result ? result.schemes.filter((s) => filter === "All" || s.tags.includes(filter)) : [];

  return (
    <main className="check-page">
      <section className="form-card">
        <h1>Check Your Eligibility</h1>
        <p className="muted">Fill in your details. We will show the government schemes you can apply for.</p>

        <form onSubmit={submit}>
          <div className="grid">
            <label>
              State
              <select value={form.state} onChange={set("state")} required>
                <option value="">Select state</option>
                {STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Gender
              <select value={form.gender} onChange={set("gender")} required>
                <option value="">Select gender</option>
                {opts.genders.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <label>
              Age (years)
              <input type="number" min="0" max="120" placeholder="e.g. 21" value={form.age} onChange={set("age")} required />
            </label>
            <label>
              Annual family income (₹)
              <input type="number" min="0" step="1000" placeholder="e.g. 200000" value={form.income} onChange={set("income")} required />
            </label>
            <label>
              Category
              <select value={form.category} onChange={set("category")} required>
                <option value="">Select category</option>
                {opts.categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Occupation
              <select value={form.occupation} onChange={set("occupation")} required>
                <option value="">Select occupation</option>
                {opts.occupations.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <label>
              What are you looking for?
              <select value={form.preference} onChange={set("preference")}>
                {opts.preferences.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label className="check">
              <input type="checkbox" checked={form.disability} onChange={set("disability")} />
              <span>I have a disability (certificate holder)</span>
            </label>
          </div>

          {error && <div className="alert">{error}</div>}
          <button className="btn btn-green btn-block" disabled={busy}>
            {busy ? "Checking..." : "Check Eligibility"}
          </button>
        </form>
      </section>

      {result && (
        <section className="results" ref={resultsRef}>
          <div className="results-head">
            <h2>
              {result.count > 0
                ? `You may be eligible for ${result.count} scheme${result.count > 1 ? "s" : ""}`
                : "No matching schemes found"}
            </h2>
            <p className="muted">
              {result.count > 0
                ? "Tap “Open Official Website” on any scheme to apply or read the full rules on the government site."
                : "Try changing the details, for example the category or occupation."}
            </p>
          </div>

          {tags.length > 2 && (
            <div className="chips">
              {tags.map((t) => (
                <button key={t} className={`chip ${filter === t ? "on" : ""}`} onClick={() => setFilter(t)}>
                  {t}
                </button>
              ))}
            </div>
          )}

          <div className="result-list">
            {shown.map((s) => (
              <ResultCard key={s.id} scheme={s} />
            ))}
          </div>

          {result.count > 0 && (
            <p className="disclaimer">
              Results are a guide based on simplified rules. Final eligibility is decided by the government department, so
              please confirm on the official website before applying.
            </p>
          )}
        </section>
      )}
    </main>
  );
}
