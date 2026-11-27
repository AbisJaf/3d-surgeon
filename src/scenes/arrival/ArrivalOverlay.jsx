import { tokens } from '../../tokens';

export function ArrivalOverlay() {
  const { arrival, marqueeItems } = tokens.surgeon;
  const marqueeLoop = [...marqueeItems, ...marqueeItems];

  return (
    <section className="scene-section" data-scene="arrival" aria-label="Scene 01 Arrival">
      <div className="scene-sticky scene-layout-arrival">
        <div className="ghost-index ghost-index-right" data-kinetic="ghost" aria-hidden="true">
          01
        </div>

        <div className="scene-copy arrival-hero-block">
          <div className="eyebrow-row" data-kinetic="stagger">
            <span className="eyebrow-accent">01 / Arrival</span>
            <span className="eyebrow-location">{tokens.surgeon.country}</span>
            <span className="eyebrow-dot" aria-hidden="true" />
          </div>

          <h1 className="arrival-headline" data-kinetic="headline">
            <span className="headline-line">{tokens.surgeon.firstName}</span>
            <span className="headline-line headline-italic">{tokens.surgeon.lastName}</span>
          </h1>

          <div className="arrival-specialty" data-kinetic="stagger">
            <span>{tokens.surgeon.specialty}</span>
            <span className="arrival-separator" aria-hidden="true">
              /
            </span>
            <span>{tokens.surgeon.credentials}</span>
          </div>

          <p className="scene-intro" data-kinetic="stagger">
            {arrival.intro}
          </p>

          <div className="arrival-meta-grid" data-kinetic="stagger">
            <div className="meta-pill">
              <span className="meta-pill-dot" aria-hidden="true" />
              <span>{tokens.surgeon.clinic}</span>
            </div>
            <div className="meta-pill">
              <span>{tokens.surgeon.country}</span>
            </div>
          </div>
        </div>

        <div className="arrival-bottom-band">
          <div className="marquee-strip" aria-hidden="true">
            <div className="marquee-track">
              {marqueeLoop.map((item, idx) => (
                <span className="marquee-item" key={`${item}-${idx}`}>
                  <span>{item}</span>
                  <span className="marquee-dot" />
                </span>
              ))}
            </div>
          </div>

          <div className="scene-footer-cue">
            <div className="scroll-cue">
              <span className="scroll-cue-pulse" aria-hidden="true" />
              <span>Scroll to enter the journey</span>
            </div>
            <span>{arrival.footerNote}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
