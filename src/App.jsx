import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { tokens } from './tokens';
import { SceneCanvas } from './components/SceneCanvas';
import { Preloader } from './components/Preloader';
import { SiteChrome } from './components/SiteChrome';
import { MotionGraphicsHud } from './components/MotionGraphicsHud';
import { CustomCursor } from './components/CustomCursor';
import { StaticFallback } from './components/StaticFallback';
import { ArrivalOverlay } from './scenes/arrival/ArrivalOverlay';
import { ConsultationOverlay } from './scenes/consultation/ConsultationOverlay';
import { DiagnosisOverlay } from './scenes/diagnosis/DiagnosisOverlay';
import { TheatreOverlay } from './scenes/theatre/TheatreOverlay';
import { RecoveryOverlay } from './scenes/recovery/RecoveryOverlay';
import { ContactOverlay } from './scenes/contact/ContactOverlay';

gsap.registerPlugin(ScrollTrigger);

function shouldUseStaticFallback() {
  if (typeof window === 'undefined') return false;

  const isNarrowMobile = window.innerWidth < 768;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lowCores =
    typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;
  const lowMemory = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;

  let hasWebGL = true;
  try {
    const probe = document.createElement('canvas');
    hasWebGL = Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
  } catch {
    hasWebGL = false;
  }

  return isNarrowMobile || prefersReducedMotion || lowCores || lowMemory || !hasWebGL;
}

export default function App() {
  const [isFallback, setIsFallback] = useState(() => shouldUseStaticFallback());
  const [canvasReady, setCanvasReady] = useState(false);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);

  const overlayRef = useRef(null);
  const lenisRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const progressBarRef = useRef(null);
  const railProgressRef = useRef(null);
  const percentRef = useRef(null);
  const lastSceneIdxRef = useRef(0);

  useEffect(() => {
    const onResize = () => setIsFallback(shouldUseStaticFallback());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (isFallback || !overlayRef.current) return undefined;

    const lenis = new Lenis({
      lerp: tokens.motion.lenisLerp,
      wheelMultiplier: tokens.motion.lenisWheelMultiplier,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e) => {
      scrollVelocityRef.current = e.velocity ?? 0;
      ScrollTrigger.update();
    });

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const sceneCount = tokens.scenes.length;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: overlayRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${self.progress})`;
          }
          if (railProgressRef.current) {
            railProgressRef.current.style.transform = `scaleY(${self.progress})`;
          }
          if (percentRef.current) {
            percentRef.current.textContent = `${String(Math.round(self.progress * 100)).padStart(2, '0')}%`;
          }

          const nextIdx = Math.min(
            sceneCount - 1,
            Math.max(0, Math.round(self.progress * (sceneCount - 1)))
          );
          if (nextIdx !== lastSceneIdxRef.current) {
            lastSceneIdxRef.current = nextIdx;
            setActiveSceneIndex(nextIdx);
          }
        },
      });

      const sections = overlayRef.current.querySelectorAll('.scene-section');
      sections.forEach((section, idx) => {
        const ghost = section.querySelector('[data-kinetic="ghost"]');
        if (ghost) {
          gsap.fromTo(
            ghost,
            { yPercent: 18 },
            {
              yPercent: -18,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }

        if (idx > 0) {
          const targets = section.querySelectorAll('[data-kinetic="headline"], [data-kinetic="stagger"]');
          gsap.fromTo(
            targets,
            { y: 28, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              stagger: 0.06,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 72%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }
      });
    }, overlayRef);

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isFallback]);

  const handleSelectScene = useCallback((idx) => {
    if (!overlayRef.current) return;
    const sections = overlayRef.current.querySelectorAll('.scene-section');
    const targetSection = sections[idx];
    if (!targetSection) return;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let targetY = 0;
    if (idx === tokens.scenes.length - 1) {
      targetY = maxScroll;
    } else if (idx > 0) {
      targetY = Math.min(maxScroll, targetSection.offsetTop + targetSection.offsetHeight * 0.18);
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.15, force: true });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }, []);

  if (isFallback) {
    return <StaticFallback />;
  }

  return (
    <div className="app-shell">
      <Preloader canvasReady={canvasReady} />
      <CustomCursor />
      <SiteChrome
        progressRef={progressBarRef}
        percentRef={percentRef}
        activeSceneIndex={activeSceneIndex}
      />
      <MotionGraphicsHud
        activeSceneIndex={activeSceneIndex}
        railProgressRef={railProgressRef}
        scrollVelocityRef={scrollVelocityRef}
        onSelectScene={handleSelectScene}
      />

      <SceneCanvas
        scrollProgressRef={scrollProgressRef}
        onCanvasCreated={() => setCanvasReady(true)}
      />

      <main className="overlay-layer" ref={overlayRef}>
        <ArrivalOverlay />
        <ConsultationOverlay />
        <DiagnosisOverlay />
        <TheatreOverlay />
        <RecoveryOverlay />
        <ContactOverlay onReturnTop={() => handleSelectScene(0)} />
      </main>
    </div>
  );
}
