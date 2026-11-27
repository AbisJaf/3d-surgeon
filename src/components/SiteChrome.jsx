import { tokens } from '../tokens';

export function SiteChrome({ progressRef, percentRef, activeSceneIndex = 0 }) {
  const activeScene = tokens.scenes[activeSceneIndex] || tokens.scenes[0];

  return (
    <header className="site-chrome">
      <div className="chrome-brand">
        <span className="chrome-dot" aria-hidden="true" />
        <span>{tokens.surgeon.name}</span>
        <span className="chrome-divider" aria-hidden="true">
          /
        </span>
        <span className="chrome-sub">{tokens.surgeon.specialty}</span>
      </div>

      <div className="chrome-status">
        <span className="chrome-chapter">
          {activeScene.index} — {activeScene.title}
        </span>
        <span className="chrome-percent" ref={percentRef}>
          00%
        </span>
        <div className="chrome-progress-track" aria-hidden="true">
          <div
            className="chrome-progress-fill"
            ref={progressRef}
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>
    </header>
  );
}
