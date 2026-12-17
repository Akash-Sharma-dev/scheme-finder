export default function AuthLayout({ title, subtitle, heading, text, points, children }) {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <aside className="auth-side">
          <span className="pill">Scheme Finder</span>
          <h1>{heading}</h1>
          <p>{text}</p>
          <ul>
            {points.map((p) => (
              <li key={p}>✓ {p}</li>
            ))}
          </ul>
        </aside>
        <div className="auth-form">
          <h2>{title}</h2>
          <p className="muted">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  );
}
