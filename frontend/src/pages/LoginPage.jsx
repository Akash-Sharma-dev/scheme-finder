import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { user, login, notice, clearNotice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/check" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    clearNotice();
    setBusy(true);
    try {
      await login(form);
      navigate(location.state?.from || "/check", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Login"
      subtitle="Login to access scheme checker"
      heading="Welcome Back"
      text="Login to continue and check the most relevant government schemes based on your profile, income, category and preferences."
      points={["Secure login flow", "Protected scheme checker", "Fast personalized results"]}
    >
      <form onSubmit={submit} noValidate>
        {(notice || error) && <div className="alert">{error || notice}</div>}
        <label>
          Email Address
          <input type="email" placeholder="Enter email" value={form.email} onChange={set("email")} autoComplete="email" required />
        </label>
        <label>
          Password
          <input type="password" placeholder="Enter password" value={form.password} onChange={set("password")} autoComplete="current-password" required />
        </label>
        <button className="btn btn-green btn-block" disabled={busy}>
          {busy ? "Logging in..." : "Login"}
        </button>
        <p className="switch">
          New user? <Link to="/register">Create account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
