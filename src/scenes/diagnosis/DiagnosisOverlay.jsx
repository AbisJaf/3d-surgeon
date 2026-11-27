import { tokens } from '../../tokens';

function ScanReticleGraphic() {
  return (
    <svg className="scan-reticle-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle
        cx="32"
        cy="32"
        r="27"
        stroke="var(--color-aqua)"
        strokeWidth="1.2"
        strokeDasharray="10 6"
      />
      <circle
        cx="32"
        cy="32"
        r="17"
        stroke="var(--color-ink-muted)"
        strokeWidth="1"
        strokeDasharray="3 4"
      />
      <line x1="32" y1="2" x2="32" y2="12" stroke="var(--color-ink)" strokeWidth="1.2" />
      <line x1="32" y1="52" x2="32" y2="62" stroke="var(--color-ink)" strokeWidth="1.2" />
      <line x1="2" y1="32" x2="12" y2="32" stroke="var(--color-ink)" strokeWidth="1.2" />
      <line x1="52" y1="32" x2="62" y2="32" stroke="var(--color-ink)" strokeWidth="1.2" />
      <circle cx="36" cy="28" r="3" fill="var(--color-coral)" />
    </svg>
  );
}

function ScanSliceSweepGraphic() {
  return (
    <div className="scan-sweep-badge" aria-hidden="true">
      <svg className="scan-sweep-svg" viewBox="0 0 180 34" fill="none">
        <rect x="1" y="1" width="178" height="32" rx="6" stroke="var(--color-glass-border)" strokeWidth="1" />
        <ellipse cx="32" cy="17" rx="11" ry="12" stroke="var(--color-aqua)" strokeWidth="1.2" />
        <ellipse cx="90" cy="17" rx="13" ry="13" stroke="var(--color-aqua)" strokeWidth="1.4" />
        <circle cx="94" cy="14" r="2.6" fill="var(--color-coral)" />
        <ellipse cx="148" cy="17" rx="10" ry="11" stroke="var(--color-aqua)" strokeWidth="1.2" />
        <line className="scan-sweep-beam" x1="12" y1="17" x2="168" y2="17" stroke="var(--color-coral)" strokeWidth="1.2" />
      </svg>
      <span className="scan-sweep-tag">AXIAL / CORONAL / SAGITTAL</span>
    </div>
  );
}

export function DiagnosisOverlay() {
  const { diagnosis } = tokens.surgeon;

  return (
    <section className="scene-section" data-scene="diagnosis" aria-label="Scene 03 Diagnosis">
      <div className="scene-sticky">
        <div className="ghost-index ghost-index-right" data-kinetic="ghost" aria-hidden="true">
          03
        </div>

        <div className="scene-copy">
          <div className="eyebrow-row" data-kinetic="stagger">
            <ScanReticleGraphic />
            <div className="eyebrow-stack">
              <span className="eyebrow-accent">03 / Diagnosis</span>
              <span>{tokens.surgeon.specialty}</span>
            </div>
          </div>

          <h2 className="scene-headline" data-kinetic="headline">
            {diagnosis.headline}
          </h2>
          <p className="scene-intro" data-kinetic="stagger">
            {diagnosis.intro}
          </p>

          <ScanSliceSweepGraphic />

          <div className="info-card-stack">
            {diagnosis.cards.map((card) => (
              <div className="info-card info-card-blueprint" data-kinetic="stagger" key={card.label}>
                <span className="info-card-label">{card.label}</span>
                <span className="info-card-value">{card.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="scene-footer-cue">
          <span>Scene 03 — Diagnostic Suite</span>
          <span>Pre-Operative Mapping</span>
        </div>
      </div>
    </section>
  );
}
