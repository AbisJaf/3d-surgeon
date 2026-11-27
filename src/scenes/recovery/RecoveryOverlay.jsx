import { tokens } from '../../tokens';

function BreathingVisualizer() {
  return (
    <div className="breath-widget" aria-hidden="true">
      <svg className="breath-svg" viewBox="0 0 64 64" fill="none">
        <circle className="breath-ring-outer" cx="32" cy="32" r="24" stroke="var(--color-aqua)" strokeWidth="1.2" />
        <circle className="breath-ring-inner" cx="32" cy="32" r="12" fill="var(--color-aqua-wash)" stroke="var(--color-aqua)" strokeWidth="1" />
        <circle cx="32" cy="32" r="3" fill="var(--color-coral)" />
      </svg>
      <span className="breath-label">RECOVERY CADENCE</span>
    </div>
  );
}

export function RecoveryOverlay() {
  const { recovery } = tokens.surgeon;

  return (
    <section className="scene-section" data-scene="recovery" aria-label="Scene 05 Recovery">
      <div className="scene-sticky scene-layout-horizon">
        <div className="ghost-index ghost-index-right" data-kinetic="ghost" aria-hidden="true">
          05
        </div>

        <div className="scene-copy recovery-copy">
          <div className="eyebrow-row" data-kinetic="stagger">
            <span className="eyebrow-accent">05 / Recovery</span>
            <BreathingVisualizer />
          </div>

          <h2 className="scene-headline" data-kinetic="headline">
            {recovery.headline}
          </h2>
          <p className="scene-intro" data-kinetic="stagger">
            {recovery.intro}
          </p>

          <div className="horizon-card-row">
            {recovery.cards.map((card) => (
              <div className="info-card" data-kinetic="stagger" key={card.label}>
                <span className="info-card-label">{card.label}</span>
                <span className="info-card-value">{card.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="scene-footer-cue">
          <span>Scene 05 — Recovery Suite</span>
          <span>Continuous Support</span>
        </div>
      </div>
    </section>
  );
}
