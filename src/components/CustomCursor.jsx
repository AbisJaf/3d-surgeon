import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export function CustomCursor() {
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const coordsRef = useRef(null);

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return undefined;

    const ring = ringRef.current;
    const dot = dotRef.current;
    const coords = coordsRef.current;
    if (!ring || !dot) return undefined;

    const moveRingX = gsap.quickTo(ring, 'x', { duration: 0.32, ease: 'power3.out' });
    const moveRingY = gsap.quickTo(ring, 'y', { duration: 0.32, ease: 'power3.out' });
    const moveDotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power2.out' });
    const moveDotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power2.out' });

    const onMove = (e) => {
      ring.style.opacity = '1';
      dot.style.opacity = '1';
      moveRingX(e.clientX);
      moveRingY(e.clientY);
      moveDotX(e.clientX);
      moveDotY(e.clientY);

      if (coords) {
        const nx = (e.clientX / Math.max(1, window.innerWidth)).toFixed(2);
        const ny = (e.clientY / Math.max(1, window.innerHeight)).toFixed(2);
        coords.textContent = `${nx} / ${ny}`;
      }

      const interactive = e.target?.closest?.('button, a, [data-interactive]');
      ring.classList.toggle('is-hovering', Boolean(interactive));
    };

    const onLeave = () => {
      ring.style.opacity = '0';
      dot.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div className="custom-cursor-layer" aria-hidden="true">
      <div className="cursor-ring" ref={ringRef}>
        <span className="cursor-coords" ref={coordsRef}>
          0.50 / 0.50
        </span>
      </div>
      <div className="cursor-dot" ref={dotRef} />
    </div>
  );
}
