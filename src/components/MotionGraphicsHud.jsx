import { useEffect, useRef } from 'react';
import { tokens } from '../tokens';

export function NeuralPulseWave({ scrollVelocityRef }) {
  const pathRef = useRef(null);

  useEffect(() => {
    let rafId = 0;
    let phase = 0;
    let lastTime = performance.now();

    const draw = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const velocity = Math.min(4, Math.abs(scrollVelocityRef?.current ?? 0) * 0.08);
      phase += dt * (2.6 + velocity * 3.2);
      const amp = 4.5 + velocity * 3.8;

      const points = [];
      const steps = 28;
      for (let i = 0; i <= steps; i += 1) {
        const x = (i / steps) * 96;
        const env = Math.sin((i / steps) * Math.PI);
        const y =
          12 +
          Math.sin(i * 0.55 - phase) * amp * env +
          Math.sin(i * 1.35 - phase * 1.6) * (amp * 0.35) * env;
        points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(2)}`);
      }

      if (pathRef.current) {
        pathRef.current.setAttribute('d', points.join(' '));
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [scrollVelocityRef]);

  return (
    <svg className="neural-wave-svg" viewBox="0 0 96 24" fill="none" aria-hidden="true">
      <path
        ref={pathRef}
        d="M0,12 L96,12"
        stroke="var(--color-aqua)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="92" cy="12" r="2.2" fill="var(--color-coral)" />
    </svg>
  );
}

export function MotionGraphicsHud({
  activeSceneIndex = 0,
  railProgressRef,
  scrollVelocityRef,
  onSelectScene,
}) {
  return (
    <div className="hud-layer">
      {/* Subtle architectural corner registration crosshairs */}
      <span className="hud-crosshair hud-crosshair-bl" aria-hidden="true">
        +
      </span>

      {/* Interactive Vertical Journey Rail */}
      <nav className="journey-rail" aria-label="Patient Journey Chapters">
        <div className="journey-rail-track" aria-hidden="true">
          <div
            className="journey-rail-fill"
            ref={railProgressRef}
            style={{ transform: 'scaleY(0)' }}
          />
        </div>
        {tokens.scenes.map((scene, idx) => {
          const isActive = idx === activeSceneIndex;
          return (
            <button
              key={scene.id}
              type="button"
              data-interactive="true"
              className={`journey-node${isActive ? ' is-active' : ''}`}
              onClick={() => onSelectScene?.(idx)}
              aria-label={`Jump to ${scene.index} ${scene.title}`}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="journey-node-label">{scene.title}</span>
              <span className="journey-node-code">{scene.index}</span>
              <span className="journey-node-dot" aria-hidden="true" />
            </button>
          );
        })}
      </nav>

      {/* Live Neural Pulse Telemetry Badge */}
      <div className="hud-telemetry" aria-hidden="true">
        <NeuralPulseWave scrollVelocityRef={scrollVelocityRef} />
        <span className="hud-telemetry-label">SIGNAL / LIVE</span>
      </div>
    </div>
  );
}
