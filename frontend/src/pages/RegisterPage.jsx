import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/check" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) return setError("Password must be at least 6 characters");
    setBusy(true);
    try {
      await register(form);
      navigate("/check", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Register"
      subtitle="Create account first to use Scheme Finder"
      heading="Create Account"
      text="Register once and unlock a cleaner way to discover schemes that match your details and eligibility."
      points={["Quick registration", "Smart scheme matching", "Smooth protected access"]}
    >
      <form onSubmit={submit} noValidate>
        {error && <div className="alert">{error}</div>}
        <label>
          Full Name
          <input placeholder="Enter name" value={form.name} onChange={set("name")} autoComplete="name" required />
        </label>
        <label>
          Email Address
          <input type="email" placeholder="Enter email" value={form.email} onChange={set("email")} autoComplete="email" required />
        </label>
        <label>
          Password
          <input type="password" placeholder="At least 6 characters" value={form.password} onChange={set("password")} autoComplete="new-password" required />
        </label>
        <button className="btn btn-green btn-block" disabled={busy}>
          {busy ? "Creating account..." : "Register"}
        </button>
        <p className="switch">
          Already have account? <Link to="/login">Login</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
