import { tokens } from '../../tokens';

export function TheatreOverlay() {
  const { theatre } = tokens.surgeon;
  const leftSkills = theatre.skills.slice(0, 2);
  const rightSkills = theatre.skills.slice(2, 4);

  return (
    <section className="scene-section" data-scene="theatre" aria-label="Scene 04 Operating Theatre">
      <div className="scene-sticky scene-layout-theatre">
        <div className="ghost-index ghost-index-center" data-kinetic="ghost" aria-hidden="true">
          04
        </div>

        <div className="theatre-top-band" data-kinetic="stagger">
          <div>
            <div className="eyebrow-row">
              <span className="eyebrow-accent">04 / Operating Theatre</span>
              <span>Hero Sanctuary</span>
            </div>
            <h2 className="scene-headline theatre-headline" data-kinetic="headline">
              {theatre.subheadline}
            </h2>
          </div>
          <p className="scene-intro theatre-intro">{theatre.intro}</p>
        </div>

        <div className="theatre-flank-grid">
          <div className="theatre-flank-col">
            {leftSkills.map((skill) => (
              <div
                className="skill-glass-card"
                data-kinetic="stagger"
                data-interactive="true"
                key={skill.code}
              >
                <div className="skill-glass-top">
                  <span className="skill-glass-code">{skill.code}</span>
                  <span className="skill-glass-pulse" aria-hidden="true" />
                </div>
                <span className="skill-glass-title">{skill.title}</span>
              </div>
            ))}
          </div>

          <div className="theatre-flank-col theatre-flank-col-right">
            {rightSkills.map((skill) => (
              <div
                className="skill-glass-card"
                data-kinetic="stagger"
                data-interactive="true"
                key={skill.code}
              >
                <div className="skill-glass-top">
                  <span className="skill-glass-code">{skill.code}</span>
                  <span className="skill-glass-pulse" aria-hidden="true" />
                </div>
                <span className="skill-glass-title">{skill.title}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="scene-footer-cue">
          <span>Scene 04 — Operating Theatre</span>
          <span>{tokens.surgeon.name}</span>
        </div>
      </div>
    </section>
  );
}
