import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/#about", label: "About" },
  { to: "/#features", label: "Features" },
  { to: "/#how", label: "How It Works" },
  { to: "/#contact", label: "Contact" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const onLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand" onClick={() => setMenu(false)}>
        <span className="brand-logo">SF</span>
        <span>
          <strong>Scheme Finder</strong>
          <small>Government Benefits Discovery Platform</small>
        </span>
      </Link>

      <nav className={`nav-links ${menu ? "show" : ""}`}>
        {LINKS.map((l) => (
          <NavLink key={l.label} to={l.to} end onClick={() => setMenu(false)}>
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="nav-actions">
        <Link to="/check" className="btn btn-green btn-sm">
          Check Scheme
        </Link>
        {user ? (
          <div className="avatar-wrap" ref={box}>
            <button className="avatar" onClick={() => setOpen((o) => !o)} aria-label="Account menu">
              {user.name.trim().charAt(0).toUpperCase()}
            </button>
            {open && (
              <div className="menu">
                <div className="menu-user">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
                <button onClick={onLogout}>Logout</button>
              </div>
            )}
          </div>
        ) : (
          <Link to="/login" className="btn btn-ghost btn-sm">
            Login
          </Link>
        )}
        <button className="hamburger" onClick={() => setMenu((m) => !m)} aria-label="Menu">
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
