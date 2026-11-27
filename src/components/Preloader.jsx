import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { tokens } from '../tokens';

export function Preloader({ canvasReady }) {
  const { active, progress, total } = useProgress();
  const [fontsReady, setFontsReady] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    let mounted = true;
    const timeoutId = window.setTimeout(() => {
      if (mounted) setFontsReady(true);
    }, 800);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        window.clearTimeout(timeoutId);
        if (mounted) setFontsReady(true);
      });
    } else {
      window.clearTimeout(timeoutId);
      setFontsReady(true);
    }

    return () => {
      mounted = false;
      window.clearTimeout(timeoutId);
    };
  }, []);

  const assetsDone = total === 0 ? canvasReady : !active && progress >= 100;
  const displayProgress = total === 0 ? (canvasReady && fontsReady ? 100 : 35) : Math.round(progress);

  useEffect(() => {
    if (canvasReady && fontsReady && assetsDone) {
      const id = window.setTimeout(() => setSettled(true), 220);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [canvasReady, fontsReady, assetsDone]);

  return (
    <div
      className={`preloader${settled ? ' is-ready' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading 3D experience"
    >
      <div className="preloader-name">{tokens.surgeon.name}</div>
      <div className="preloader-track">
        <div className="preloader-fill" style={{ width: `${displayProgress}%` }} />
      </div>
      <div className="preloader-meta">
        {tokens.surgeon.specialty} — {String(displayProgress).padStart(2, '0')}%
      </div>
    </div>
  );
}
