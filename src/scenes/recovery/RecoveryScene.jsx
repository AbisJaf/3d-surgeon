import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { tokens } from '../../tokens';
import { Doctor } from '../../components/Doctor';
import { PatientFigure } from '../../components/PatientFigure';
import { ClayBlock, ClayPlanter, ClayPortalThreshold } from '../../components/ClayPrimitives';

function RecoveryBed({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <ClayBlock
        args={[1.28, 0.24, 2.15]}
        radius={0.09}
        position={[0, 0.24, 0]}
        color={tokens.colors.clayWhite}
      />
      <ClayBlock
        args={[1.32, 0.72, 0.14]}
        radius={0.06}
        position={[0, 0.54, -1.04]}
        color={tokens.colors.clayWarmSand}
      />
      <ClayBlock
        args={[1.18, 0.16, 1.98]}
        radius={0.07}
        position={[0, 0.44, 0.02]}
        color={tokens.colors.clayWarmIvory}
      />
      {/* Backrest angled pillow + resting patient */}
      <ClayBlock
        args={[0.76, 0.22, 0.36]}
        radius={0.07}
        position={[0, 0.63, -0.72]}
        rotation={[0.42, 0, 0]}
        color={tokens.colors.clayTealSoft}
      />
      <PatientFigure
        pose="resting"
        position={[0, 0.68, -0.02]}
        shirtColor={tokens.colors.clayTealSoft}
        trouserColor={tokens.colors.clayWarmIvory}
      />
      {/* Warm coral blanket draped across lower half */}
      <ClayBlock
        args={[1.22, 0.11, 1.15]}
        radius={0.05}
        position={[0, 0.62, 0.44]}
        color={tokens.colors.coralSoft}
      />
    </group>
  );
}

function RecoveryKineticMobile({ position = [1.95, 2.75, -47.25] }) {
  const mobileRef = useRef();
  const chimeRefs = useRef([]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (mobileRef.current) {
      mobileRef.current.rotation.y = Math.sin(t * 0.45) * 0.35;
    }
    chimeRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.position.y = -0.35 - idx * 0.1 + Math.sin(t * 1.1 + idx * 1.2) * 0.04;
    });
  });

  return (
    <group ref={mobileRef} position={position}>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.9, 8]} />
        <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.6} roughness={0.28} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.55, 0.012, 10, 42]} />
        <meshStandardMaterial color={tokens.colors.clayWarmSand} roughness={0.75} />
      </mesh>
      {[-0.48, 0, 0.48].map((x, idx) => (
        <mesh
          key={`chime-${idx}`}
          ref={(el) => {
            chimeRefs.current[idx] = el;
          }}
          position={[x, -0.35, idx === 1 ? 0.3 : -0.15]}
          castShadow
        >
          <sphereGeometry args={[idx === 1 ? 0.095 : 0.07, 18, 18]} />
          <meshStandardMaterial
            color={
              idx === 0
                ? tokens.colors.clayTeal
                : idx === 1
                ? tokens.colors.coralSoft
                : tokens.colors.clayWhite
            }
            roughness={0.76}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function RecoveryScene() {
  const louvers = useMemo(() => [0, 1, 2, 3, 4, 5, 6], []);
  const louverRefs = useRef([]);
  const breathRingRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    louverRefs.current.forEach((el, idx) => {
      if (!el) return;
      el.rotation.y = 0.28 + Math.sin(t * 0.7 + idx * 0.45) * 0.22;
    });
    if (breathRingRef.current) {
      const s = 1 + Math.sin(t * 0.9) * 0.14;
      breathRingRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group name="scene-recovery">
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.9, 0.004, -47.2]} receiveShadow>
        <circleGeometry args={[3.35, 64]} />
        <meshStandardMaterial
          color={tokens.colors.clayWarmApricot}
          roughness={0.88}
          metalness={0.02}
          envMapIntensity={0.88}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.76, 0.008, -46.8]}>
        <planeGeometry args={[0.036, 11.8]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={0.65}
        />
      </mesh>

      <Doctor pose="recovery" position={[0.85, 0, -46.85]} rotation={[0, 0.18, 0]} />

      <RecoveryBed position={[2.05, 0, -47.25]} rotation={[0, -0.26, 0]} />
      <RecoveryKineticMobile position={[1.95, 2.75, -47.25]} />

      {/* Bedside table with calm breathing aqua halo & warm lamp */}
      <group position={[2.88, 0, -47.85]} rotation={[0, -0.26, 0]}>
        <ClayBlock
          args={[0.48, 0.56, 0.44]}
          radius={0.06}
          position={[0, 0.28, 0]}
          color={tokens.colors.clayWhite}
        />
        <mesh position={[0, 0.62, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.12, 0.14, 20]} />
          <meshStandardMaterial
            color={tokens.colors.clayWarmSand}
            emissive={tokens.colors.lightWarm}
            emissiveIntensity={0.55}
          />
        </mesh>
        <mesh ref={breathRingRef} position={[0, 0.57, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.14, 0.16, 32]} />
          <meshStandardMaterial
            color={tokens.colors.aqua}
            emissive={tokens.colors.aqua}
            emissiveIntensity={1.15}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[-0.14, 0.59, 0.14]}>
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshStandardMaterial
            color={tokens.colors.coral}
            emissive={tokens.colors.coral}
            emissiveIntensity={0.65}
          />
        </mesh>
      </group>

      {/* Animated sunlit window louver screen */}
      <group position={[3.65, 0, -47.2]} rotation={[0, -0.18, 0]}>
        <ClayBlock
          args={[0.18, 0.22, 4.8]}
          radius={0.04}
          position={[0, 0.11, 0]}
          color={tokens.colors.clayWarmSand}
        />
        <ClayBlock
          args={[0.18, 0.22, 4.8]}
          radius={0.04}
          position={[0, 3.85, 0]}
          color={tokens.colors.clayWarmSand}
        />
        {louvers.map((idx) => (
          <group
            key={`louver-${idx}`}
            ref={(el) => {
              louverRefs.current[idx] = el;
            }}
            position={[0, 1.98, -1.95 + idx * 0.65]}
          >
            <ClayBlock
              args={[0.12, 3.6, 0.22]}
              radius={0.04}
              color={idx % 2 === 0 ? tokens.colors.clayWhite : tokens.colors.clayWarmIvory}
            />
          </group>
        ))}
      </group>

      <ClayPlanter
        position={[2.95, 0, -45.6]}
        foliagePrimary={tokens.colors.clayTeal}
        foliageSecondary={tokens.colors.coralSoft}
      />

      <ClayPortalThreshold
        position={[0.68, 0, -52.2]}
        outerColor={tokens.colors.clayWarmIvory}
        innerColor={tokens.colors.clayTeal}
        width={4.3}
        height={4.55}
      />
    </group>
  );
}
