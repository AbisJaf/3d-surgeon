import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { tokens } from '../../tokens';
import { Doctor } from '../../components/Doctor';
import { PatientFigure, SurgicalAssistant } from '../../components/PatientFigure';
import { ClayBlock, ClayPortalThreshold } from '../../components/ClayPrimitives';

function OperatingTable({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  const edgeMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: tokens.colors.aqua,
        emissive: tokens.colors.aqua,
        emissiveIntensity: 1.65,
        toneMapped: false,
      }),
    []
  );

  useEffect(() => () => edgeMaterial.dispose(), [edgeMaterial]);

  useFrame((state) => {
    edgeMaterial.emissiveIntensity = 1.45 + Math.sin(state.clock.elapsedTime * 2.0) * 0.35;
  });

  return (
    <group position={position} rotation={rotation}>
      <ClayBlock
        args={[0.96, 0.09, 0.64]}
        radius={0.04}
        position={[0, 0.045, 0]}
        color={tokens.colors.clayWhite}
      />
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.21, 0.74, 24]} />
        <meshStandardMaterial color={tokens.colors.clayTeal} roughness={0.78} metalness={0.02} />
      </mesh>

      <ClayBlock
        args={[2.16, 0.11, 0.76]}
        radius={0.045}
        position={[0, 0.86, 0]}
        color={tokens.colors.clayWhite}
      />

      <ClayBlock
        args={[1.82, 0.065, 0.62]}
        radius={0.03}
        position={[0.08, 0.94, 0]}
        color={tokens.colors.clayTealSoft}
      />
      {/* Cranial horseshoe headrest */}
      <ClayBlock
        args={[0.3, 0.08, 0.34]}
        radius={0.035}
        position={[-0.98, 0.95, 0]}
        color={tokens.colors.clayTeal}
      />

      {/* Patient prepped supine on the operating table */}
      <group position={[-0.35, 1.0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <PatientFigure
          pose="surgical"
          shirtColor={tokens.colors.clayTealSoft}
          trouserColor={tokens.colors.clayTeal}
        />
      </group>

      {/* Thin glowing aqua light lines along table perimeter */}
      {[-0.386, 0.386].map((zEdge, idx) => (
        <mesh key={`edge-long-${idx}`} position={[0, 0.86, zEdge]} material={edgeMaterial}>
          <boxGeometry args={[2.08, 0.018, 0.016]} />
        </mesh>
      ))}
      {[-1.086, 1.086].map((xEdge, idx) => (
        <mesh key={`edge-short-${idx}`} position={[xEdge, 0.86, 0]} material={edgeMaterial}>
          <boxGeometry args={[0.016, 0.018, 0.7]} />
        </mesh>
      ))}
    </group>
  );
}

function NeuroMicroscopeBoom({ position = [0.22, 3.25, -35.65] }) {
  const headRef = useRef();

  useFrame((state) => {
    if (headRef.current) {
      headRef.current.rotation.z = 0.22 + Math.sin(state.clock.elapsedTime * 0.7) * 0.02;
    }
  });

  return (
    <group position={position}>
      {/* Ceiling mount column */}
      <mesh position={[0, -0.35, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.065, 0.85, 16]} />
        <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.7} roughness={0.25} />
      </mesh>
      {/* Articulated arm extending forward toward cranial field */}
      <ClayBlock
        args={[0.1, 0.1, 0.72]}
        radius={0.035}
        position={[0, -0.78, 0.32]}
        rotation={[0.25, 0, 0]}
        color={tokens.colors.clayWhite}
      />
      <group ref={headRef} position={[0, -1.08, 0.62]} rotation={[0.18, 0, 0.22]}>
        <ClayBlock
          args={[0.18, 0.28, 0.22]}
          radius={0.045}
          color={tokens.colors.clayWhite}
        />
        {/* Objective lens housing + glowing aqua illumination ring */}
        <mesh position={[0, -0.18, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.068, 0.12, 20]} />
          <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.75} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.245, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.052, 0.008, 8, 24]} />
          <meshStandardMaterial
            color={tokens.colors.aqua}
            emissive={tokens.colors.aqua}
            emissiveIntensity={1.65}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

function SurgicalLamp({ position = [0.72, 3.38, -35.0], targetPos = [0.72, 0.88, -35.0] }) {
  const spotRef = useRef();
  const targetRef = useRef();
  const domeRef = useRef();
  const haloRef = useRef();

  useEffect(() => {
    if (spotRef.current && targetRef.current) {
      spotRef.current.target = targetRef.current;
      spotRef.current.target.updateMatrixWorld();
    }
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (domeRef.current) {
      domeRef.current.rotation.z = Math.sin(t * 0.6) * 0.035;
      domeRef.current.rotation.x = Math.cos(t * 0.5) * 0.025;
    }
    if (haloRef.current) {
      haloRef.current.rotation.z = t * 0.5;
    }
  });

  return (
    <group>
      <object3D ref={targetRef} position={targetPos} />

      <group position={position}>
        <mesh position={[0, 0.62, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.055, 1.15, 16]} />
          <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.65} roughness={0.26} />
        </mesh>

        <group ref={domeRef}>
          <mesh position={[0, 0.08, 0]} castShadow>
            <cylinderGeometry args={[0.56, 0.74, 0.14, 36]} />
            <meshStandardMaterial color={tokens.colors.clayWhite} roughness={0.7} metalness={0.02} />
          </mesh>

          <mesh position={[0, -0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.55, 36]} />
            <meshStandardMaterial
              color={tokens.colors.lightPure}
              emissive={tokens.colors.lightPure}
              emissiveIntensity={1.65}
              toneMapped={false}
            />
          </mesh>

          <mesh ref={haloRef} position={[0, -0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.62, 0.018, 12, 48, Math.PI * 1.75]} />
            <meshStandardMaterial
              color={tokens.colors.aqua}
              emissive={tokens.colors.aqua}
              emissiveIntensity={1.7}
              toneMapped={false}
            />
          </mesh>
        </group>

        <spotLight
          ref={spotRef}
          position={[0, -0.05, 0]}
          color={tokens.colors.lightPure}
          intensity={tokens.rendering.theatreSpotIntensity}
          angle={tokens.rendering.theatreSpotAngle}
          penumbra={tokens.rendering.theatreSpotPenumbra}
          distance={tokens.rendering.theatreSpotDistance}
          decay={1.1}
        />
      </group>
    </group>
  );
}

function SurgicalLightMotes({ center = [0.65, 1.6, -34.95] }) {
  const moteRefs = useRef([]);
  const seeds = useMemo(
    () =>
      Array.from({ length: 16 }, (_, idx) => ({
        x: ((idx * 37) % 100) / 100 - 0.5,
        yOffset: ((idx * 53) % 100) / 100,
        z: ((idx * 71) % 100) / 100 - 0.5,
        speed: 0.16 + (idx % 4) * 0.05,
        radius: 0.012 + (idx % 3) * 0.004,
        isAqua: idx % 3 === 0,
      })),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    moteRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const s = seeds[idx];
      const cycle = (s.yOffset + t * s.speed) % 1;
      mesh.position.x = center[0] + s.x * 1.7 + Math.sin(t * 0.8 + idx) * 0.08;
      mesh.position.y = 0.95 + cycle * 2.25;
      mesh.position.z = center[2] + s.z * 1.25 + Math.cos(t * 0.7 + idx) * 0.08;
    });
  });

  return (
    <group>
      {seeds.map((s, idx) => (
        <mesh
          key={`mote-${idx}`}
          ref={(el) => {
            moteRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[s.radius, 10, 10]} />
          <meshStandardMaterial
            color={s.isAqua ? tokens.colors.aqua : tokens.colors.lightPure}
            emissive={s.isAqua ? tokens.colors.aqua : tokens.colors.lightPure}
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function IVInfusionStand({ position = [0, 0, 0] }) {
  const dripRef = useRef();

  useFrame((state) => {
    if (dripRef.current) {
      dripRef.current.position.y = 1.62 + Math.sin(state.clock.elapsedTime * 2.6) * 0.018;
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.22, 0.05, 18]} />
        <meshStandardMaterial color={tokens.colors.clayWhite} roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.024, 1.98, 12]} />
        <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.72} roughness={0.24} />
      </mesh>
      <mesh position={[0, 1.96, 0]}>
        <boxGeometry args={[0.28, 0.018, 0.018]} />
        <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.72} roughness={0.24} />
      </mesh>
      {/* Translucent infusion bags */}
      {[-0.1, 0.1].map((x, idx) => (
        <ClayBlock
          key={`bag-${idx}`}
          args={[0.09, 0.18, 0.05]}
          radius={0.02}
          position={[x, 1.82, 0]}
          color={idx === 0 ? tokens.colors.clayTealSoft : tokens.colors.clayWhite}
        />
      ))}
      <mesh ref={dripRef} position={[0.1, 1.62, 0]}>
        <sphereGeometry args={[0.016, 10, 10]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={1.35}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function InstrumentConsole({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  const barRefs = useRef([]);
  const navBrainRef = useRef();
  const barOffsets = useMemo(() => [-0.18, -0.09, 0, 0.09, 0.18], []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    barRefs.current.forEach((bar, idx) => {
      if (!bar) return;
      const wave = 0.4 + (Math.sin(t * 3.4 + idx * 0.9) * 0.5 + 0.5) * 1.1;
      bar.scale.y = wave;
    });
    if (navBrainRef.current) {
      navBrainRef.current.rotation.y = t * 0.95;
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Sterile Mayo instrument tray with sculpted metallic instruments */}
      <ClayBlock
        args={[0.76, 0.05, 0.5]}
        radius={0.02}
        position={[0, 0.88, 0]}
        color={tokens.colors.clayWhite}
      />
      {[-0.22, -0.08, 0.06, 0.2].map((xOff, idx) => (
        <mesh key={`tool-${idx}`} position={[xOff, 0.92, 0]} rotation={[Math.PI / 2, 0, 0.1]}>
          <cylinderGeometry args={[0.008, 0.005, 0.26, 8]} />
          <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.82} roughness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 0.44, 0]} castShadow>
        <cylinderGeometry args={[0.036, 0.042, 0.86, 16]} />
        <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.68} roughness={0.26} />
      </mesh>
      <ClayBlock
        args={[0.52, 0.05, 0.4]}
        radius={0.02}
        position={[0, 0.03, 0]}
        color={tokens.colors.clayWhite}
      />

      {/* Dual Neuronavigation & Telemetry Monitors */}
      <mesh position={[0.18, 0.92, -0.48]} castShadow>
        <cylinderGeometry args={[0.032, 0.042, 1.82, 16]} />
        <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.68} roughness={0.25} />
      </mesh>
      <ClayBlock
        args={[1.18, 0.5, 0.045]}
        radius={0.024}
        position={[0.18, 1.72, -0.44]}
        color={tokens.colors.clayWhite}
      />

      {/* Left monitor panel: Rotating 3D neuronavigation brain target */}
      <group ref={navBrainRef} position={[-0.14, 1.72, -0.4]}>
        <mesh>
          <torusGeometry args={[0.13, 0.009, 10, 30]} />
          <meshStandardMaterial
            color={tokens.colors.aqua}
            emissive={tokens.colors.aqua}
            emissiveIntensity={1.35}
            toneMapped={false}
          />
        </mesh>
        <mesh scale={[0.8, 0.9, 1.1]}>
          <sphereGeometry args={[0.078, 16, 16]} />
          <meshStandardMaterial color={tokens.colors.clayTealSoft} roughness={0.5} />
        </mesh>
        <mesh position={[0.03, 0.03, 0.075]}>
          <sphereGeometry args={[0.018, 10, 10]} />
          <meshStandardMaterial
            color={tokens.colors.coral}
            emissive={tokens.colors.coral}
            emissiveIntensity={1.25}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Right monitor panel: Live animated vital waveforms */}
      {barOffsets.map((xOff, idx) => (
        <mesh
          key={`vital-bar-${idx}`}
          ref={(el) => {
            barRefs.current[idx] = el;
          }}
          position={[0.45 + xOff, 1.72, -0.405]}
        >
          <boxGeometry args={[0.042, 0.16, 0.012]} />
          <meshStandardMaterial
            color={idx === 2 ? tokens.colors.coral : tokens.colors.aqua}
            emissive={idx === 2 ? tokens.colors.coral : tokens.colors.aqua}
            emissiveIntensity={1.35}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function TheatreScene() {
  const outerRingRef = useRef();

  useFrame((state) => {
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = state.clock.elapsedTime * 0.25;
    }
  });

  return (
    <group name="scene-theatre">
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.68, 0.004, -34.95]} receiveShadow>
        <circleGeometry args={[3.9, 64]} />
        <meshStandardMaterial
          color={tokens.colors.clayWhite}
          roughness={0.86}
          metalness={0.02}
          envMapIntensity={0.94}
        />
      </mesh>

      {/* Thin rotating glowing aqua theatre perimeter ring */}
      <mesh ref={outerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0.68, 0.008, -34.95]}>
        <ringGeometry args={[3.22, 3.265, 64, 1, 0, Math.PI * 1.82]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={1.45}
          toneMapped={false}
        />
      </mesh>

      {/* Dr. Conrad Steele with surgical loupes, headlamp, and thin aqua outline */}
      <Doctor
        pose="theatre"
        outlineAqua
        position={[0.1, 0, -34.25]}
        rotation={[0, 0.34, 0]}
      />

      {/* Scrub nurse / surgical assistant standing across the table */}
      <SurgicalAssistant position={[1.08, 0, -35.8]} rotation={[0, -0.25, 0]} />

      {/* Surgical table with patient & thin aqua light lines */}
      <OperatingTable position={[0.82, 0, -35.05]} rotation={[0, -0.18, 0]} />

      {/* Articulated overhead surgical lamp & neurosurgical microscope */}
      <SurgicalLamp position={[0.72, 3.42, -34.95]} targetPos={[0.72, 0.88, -34.95]} />
      <NeuroMicroscopeBoom position={[0.18, 3.35, -35.65]} />
      <SurgicalLightMotes center={[0.65, 1.6, -34.95]} />

      {/* IV Infusion Stand & Dual-Screen Neuronavigation Console */}
      <IVInfusionStand position={[-0.38, 0, -35.48]} />
      <InstrumentConsole position={[2.22, 0, -34.45]} rotation={[0, -0.45, 0]} />

      {/* Mint-teal & white curved perimeter screens */}
      <group position={[3.85, 0, -35.0]} rotation={[0, -0.18, 0]}>
        <ClayBlock
          args={[0.24, 4.3, 5.4]}
          radius={0.08}
          position={[0.16, 2.15, 0]}
          color={tokens.colors.clayTealSoft}
        />
        <ClayBlock
          args={[0.04, 0.024, 4.6]}
          radius={0.008}
          position={[0.02, 2.6, 0]}
          color={tokens.colors.aqua}
        />
      </group>
      <group position={[-2.65, 0, -35.0]} rotation={[0, 0.2, 0]}>
        <ClayBlock
          args={[0.24, 4.3, 4.8]}
          radius={0.08}
          position={[-0.16, 2.15, 0]}
          color={tokens.colors.clayWhite}
        />
      </group>

      <ClayPortalThreshold
        position={[0.68, 0, -39.8]}
        outerColor={tokens.colors.clayWhite}
        innerColor={tokens.colors.clayTeal}
        width={4.3}
        height={4.6}
      />
    </group>
  );
}
