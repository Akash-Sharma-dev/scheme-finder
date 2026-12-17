import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const FEATURES = [
  ["Personalized suggestions", "Only schemes that match your state, age, income, category and occupation."],
  ["Reasons for every match", "See exactly why you qualify, and which documents to keep ready."],
  ["Official links only", "One tap opens the real government website for that scheme."],
  ["Secure login", "Your account is protected with encrypted passwords and token-based access."],
];

const STEPS = [
  ["Create account", "Register with your name, email and a password. It takes under a minute."],
  ["Fill your details", "Enter your state, age, income, category and occupation."],
  ["Open the official site", "Check the list of schemes you are eligible for and apply on the official website."],
];

export default function HomePage() {
  const { user } = useAuth();
  const cta = user ? "/check" : "/register";

  return (
    <main>
      <section className="hero">
        <div className="hero-text">
          <span className="tag">Smart Public Welfare Discovery</span>
          <h1>
            Find the right <span className="accent">government schemes</span> for your profile
          </h1>
          <p>
            A modern eligibility platform that helps citizens discover government schemes based on income, category, state,
            gender, occupation and age. Fast, simple, secure, and easy to use.
          </p>
          <Link to={cta} className="btn btn-green">
            Go to Eligibility Form
          </Link>
          <div className="mini-tags">
            <span>Income-based matching</span>
            <span>Secure login access</span>
            <span>Official scheme links</span>
          </div>
        </div>

        <div className="hero-card" aria-hidden="true">
          <div className="dots">
            <i /> <i /> <i />
          </div>
          <h3>Eligibility Overview</h3>
          <div className="stats">
            <div>
              <strong>40+</strong>
              <span>Scheme Records</span>
            </div>
            <div>
              <strong>Fast</strong>
              <span>Smart Filtering</span>
            </div>
          </div>
          {["Personalized scheme suggestions", "Secure token-based access", "Accurate eligibility scoring", "Direct official scheme website links"].map(
            (t) => (
              <div className="row" key={t}>
                <b>✓</b>
                {t}
              </div>
            )
          )}
        </div>
      </section>

      <section className="section" id="about">
        <h2>About</h2>
        <p className="lead">
          Many families miss out on benefits simply because they do not know a scheme exists. Scheme Finder brings central and
          state schemes together, filters them for your situation, and sends you straight to the official website to apply.
        </p>
      </section>

      <section className="section alt" id="features">
        <h2>Features</h2>
        <div className="cards">
          {FEATURES.map(([t, d]) => (
            <div className="card" key={t}>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="how">
        <h2>How It Works</h2>
        <div className="cards three">
          {STEPS.map(([t, d], i) => (
            <div className="card" key={t}>
              <span className="step">{i + 1}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="footer" id="contact">
        <div>
          <strong>Scheme Finder</strong>
          <p>Government Benefits Discovery Platform</p>
        </div>
        <p className="small">
          This is an independent guide and not an official government website. Always confirm details on the official scheme
          site.
        </p>
      </footer>
    </main>
  );
}
