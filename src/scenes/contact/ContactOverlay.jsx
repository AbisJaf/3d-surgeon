import { tokens } from '../../tokens';

export function ContactOverlay({ onReturnTop }) {
  const { contact } = tokens.surgeon;

  return (
    <section className="scene-section" data-scene="contact" aria-label="Scene 06 Discharge and Contact">
      <div className="scene-sticky">
        <div className="ghost-index ghost-index-right" data-kinetic="ghost" aria-hidden="true">
          06
        </div>

        <div className="scene-copy scene-copy-wide">
          <div className="eyebrow-row" data-kinetic="stagger">
            <span className="eyebrow-accent">06 / Discharge &amp; Contact</span>
            <span>{tokens.surgeon.country}</span>
          </div>

          <h2 className="scene-headline" data-kinetic="headline">
            {contact.headline}
          </h2>
          <p className="scene-intro" data-kinetic="stagger">
            {contact.intro}
          </p>

          <div className="contact-card-grid">
            <div className="contact-card contact-card-full" data-kinetic="stagger" data-interactive="true">
              <span className="info-card-label">Direct Email</span>
              <span className="contact-card-value">{tokens.surgeon.email}</span>
            </div>

            <div className="contact-card" data-kinetic="stagger" data-interactive="true">
              <span className="info-card-label">Telephone</span>
              <span className="contact-card-value">{tokens.surgeon.phone}</span>
            </div>

            <div className="contact-card" data-kinetic="stagger">
              <span className="info-card-label">Practice Location</span>
              <span className="contact-card-value">
                {tokens.surgeon.clinic} · {tokens.surgeon.country}
              </span>
            </div>

            <div className="contact-card contact-card-full" data-kinetic="stagger">
              <span className="info-card-label">Referrals</span>
              <span className="contact-card-value">{contact.referralNote}</span>
            </div>
          </div>

          <div className="contact-actions" data-kinetic="stagger">
            <button
              type="button"
              className="action-button"
              data-interactive="true"
              onClick={onReturnTop}
            >
              <span className="chrome-dot" aria-hidden="true" />
              <span>Return to Arrival</span>
            </button>
          </div>
        </div>

        <div className="scene-footer-cue">
          <span>Scene 06 — Discharge Atrium</span>
          <span>{tokens.surgeon.name}</span>
        </div>
      </div>
    </section>
  );
}
