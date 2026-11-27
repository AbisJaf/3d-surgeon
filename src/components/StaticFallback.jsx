import { tokens } from '../tokens';

export function StaticFallback() {
  return (
    <main className="static-fallback">
      <header className="eyebrow-row">
        <span className="eyebrow-accent">01 / Arrival</span>
        <span>{tokens.surgeon.country}</span>
      </header>

      <div className="static-fallback-visual">
        <img
          src={tokens.rendering.fallbackImagePath}
          alt={`${tokens.surgeon.name} — ${tokens.surgeon.specialty}`}
        />
      </div>

      <section className="scene-copy">
        <h1 className="arrival-headline">{tokens.surgeon.name}</h1>
        <div className="arrival-specialty">
          <span>{tokens.surgeon.specialty}</span>
          <span className="arrival-separator" aria-hidden="true">
            /
          </span>
          <span>{tokens.surgeon.credentials}</span>
        </div>
        <p className="scene-intro">{tokens.surgeon.arrival.intro}</p>

        <div className="skill-glass-grid">
          {tokens.surgeon.theatre.skills.map((skill) => (
            <div className="skill-glass-card" key={skill.code}>
              <span className="skill-glass-code">{skill.code}</span>
              <span className="skill-glass-title">{skill.title}</span>
            </div>
          ))}
        </div>

        <div className="arrival-meta-grid">
          <div className="meta-pill">
            <span className="meta-pill-dot" aria-hidden="true" />
            <span>{tokens.surgeon.clinic}</span>
          </div>
          <div className="meta-pill">
            <span>{tokens.surgeon.email}</span>
          </div>
          <div className="meta-pill">
            <span>{tokens.surgeon.phone}</span>
          </div>
        </div>
      </section>
    </main>
  );
}
