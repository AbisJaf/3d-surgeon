import { tokens } from '../../tokens';

function ConsultPathwayGraphic() {
  return (
    <svg className="consult-pathway-svg" viewBox="0 0 120 26" fill="none" aria-hidden="true">
      <line x1="12" y1="13" x2="108" y2="13" stroke="var(--color-ink-subtle)" strokeWidth="1.5" />
      <line
        className="pathway-pulse-line"
        x1="12"
        y1="13"
        x2="108"
        y2="13"
        stroke="var(--color-aqua)"
        strokeWidth="2"
        strokeDasharray="18 78"
        strokeLinecap="round"
      />
      <circle cx="12" cy="13" r="4" fill="var(--color-aqua)" />
      <circle cx="60" cy="13" r="4" fill="var(--color-glass-bg-strong)" stroke="var(--color-aqua)" strokeWidth="1.5" />
      <circle cx="108" cy="13" r="4.5" fill="var(--color-coral)" />
    </svg>
  );
}

export function ConsultationOverlay() {
  const { consultation } = tokens.surgeon;

  return (
    <section className="scene-section" data-scene="consultation" aria-label="Scene 02 Consultation">
      <div className="scene-sticky scene-layout-right">
        <div className="ghost-index ghost-index-left" data-kinetic="ghost" aria-hidden="true">
          02
        </div>

        <div className="scene-copy scene-copy-right">
          <div className="eyebrow-row" data-kinetic="stagger">
            <span className="eyebrow-accent">02 / Consultation</span>
            <ConsultPathwayGraphic />
          </div>

          <h2 className="scene-headline" data-kinetic="headline">
            {consultation.headline}
          </h2>
          <p className="scene-intro" data-kinetic="stagger">
            {consultation.intro}
          </p>

          <div className="dossier-stack">
            {consultation.cards.map((card, idx) => (
              <div className="dossier-card" data-kinetic="stagger" key={card.label}>
                <div className="dossier-header">
                  <span className="dossier-index">0{idx + 1}</span>
                  <span className="info-card-label">{card.label}</span>
                </div>
                <span className="info-card-value">{card.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="scene-footer-cue">
          <span>Scene 02 — Clinical Consultation</span>
          <span>{tokens.surgeon.clinic}</span>
        </div>
      </div>
    </section>
  );
}
