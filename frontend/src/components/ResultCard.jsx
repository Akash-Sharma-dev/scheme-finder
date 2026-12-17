export default function ResultCard({ scheme }) {
  return (
    <article className="result">
      <div className="result-head">
        <div>
          <h3>{scheme.name}</h3>
          <div className="badges">
            <span className={`badge ${scheme.level === "Central" ? "badge-blue" : "badge-amber"}`}>{scheme.level}</span>
            {scheme.tags.map((t) => (
              <span key={t} className="badge">
                {t}
              </span>
            ))}
            {scheme.preferenceMatch && <span className="badge badge-green">Matches your preference</span>}
          </div>
        </div>
      </div>

      <p className="benefit">
        <strong>Benefit:</strong> {scheme.benefit}
      </p>
      <p className="muted">{scheme.description}</p>

      <div className="why">
        <strong>Why you are eligible</strong>
        <ul>
          {scheme.reasons.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </div>

      {scheme.documents?.length > 0 && (
        <p className="docs">
          <strong>Keep ready:</strong> {scheme.documents.join(", ")}
        </p>
      )}

      <a className="btn btn-green" href={scheme.link} target="_blank" rel="noopener noreferrer">
        Open Official Website ↗
      </a>
    </article>
  );
}
