import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { tokens } from '../../tokens';
import { Doctor } from '../../components/Doctor';
import { PatientFigure } from '../../components/PatientFigure';
import { ClayBlock, ClayPlanter } from '../../components/ClayPrimitives';

export default function ContactScene() {
  const compassRef = useRef();
  const beaconOrbRef = useRef();
  const beaconRingRef = useRef();

  const columns = useMemo(() => {
    const items = [];
    const count = 6;
    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI * 0.15 + (i / (count - 1)) * Math.PI * 0.72;
      const radius = 4.6;
      items.push({
        x: 1.0 + Math.cos(angle) * radius * 0.85,
        z: -60.2 - Math.sin(angle) * radius,
        height: 4.3,
      });
    }
    return items;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (compassRef.current) {
      compassRef.current.rotation.z = t * 0.22;
    }
    if (beaconOrbRef.current) {
      beaconOrbRef.current.position.y = 1.26 + Math.sin(t * 1.8) * 0.035;
    }
    if (beaconRingRef.current) {
      beaconRingRef.current.rotation.y = t * 0.8;
      beaconRingRef.current.rotation.x = Math.sin(t * 0.6) * 0.4 + 0.5;
    }
  });

  return (
    <group name="scene-contact">
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.88, 0.004, -60.1]} receiveShadow>
        <circleGeometry args={[3.55, 64]} />
        <meshStandardMaterial
          color={tokens.colors.clayTealSoft}
          roughness={0.86}
          metalness={0.02}
          envMapIntensity={0.88}
        />
      </mesh>

      <mesh ref={compassRef} rotation={[-Math.PI / 2, 0, 0]} position={[0.88, 0.008, -60.1]}>
        <ringGeometry args={[2.55, 2.59, 64, 1, 0, Math.PI * 1.75]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={1.25}
          toneMapped={false}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.78, 0.008, -55.4]}>
        <planeGeometry args={[0.036, 6.2]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={0.7}
        />
      </mesh>

      {/* Dr. Conrad Steele waving farewell & recovered patient smiling beside him */}
      <Doctor pose="contact" position={[0.78, 0, -59.5]} rotation={[0, -0.22, 0]} />
      <PatientFigure
        pose="standing"
        position={[1.55, 0, -59.8]}
        rotation={[0, -0.35, 0]}
        shirtColor={tokens.colors.coralSoft}
        trouserColor={tokens.colors.clayTealSoft}
      />

      {/* Concierge contact pedestal with hovering coral orb + spinning aqua ring */}
      <group position={[2.45, 0, -59.95]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.24, 0.28, 1.04, 28]} />
          <meshStandardMaterial color={tokens.colors.clayWhite} roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.06, 0]} castShadow>
          <cylinderGeometry args={[0.27, 0.27, 0.05, 28]} />
          <meshStandardMaterial color={tokens.colors.clayTeal} roughness={0.76} />
        </mesh>
        <mesh ref={beaconOrbRef} position={[0, 1.26, 0]} castShadow>
          <sphereGeometry args={[0.052, 16, 16]} />
          <meshStandardMaterial
            color={tokens.colors.coral}
            emissive={tokens.colors.coral}
            emissiveIntensity={0.9}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={beaconRingRef} position={[0, 1.26, 0]}>
          <torusGeometry args={[0.13, 0.009, 10, 36]} />
          <meshStandardMaterial
            color={tokens.colors.aqua}
            emissive={tokens.colors.aqua}
            emissiveIntensity={1.35}
            toneMapped={false}
          />
        </mesh>
      </group>

      {columns.map((col, idx) => (
        <mesh
          key={`col-${idx}`}
          position={[col.x, col.height / 2, col.z]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.22, 0.24, col.height, 24]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? tokens.colors.clayWhite : tokens.colors.clayTeal}
            roughness={0.82}
            metalness={0.02}
          />
        </mesh>
      ))}

      <group position={[2.85, 0, -58.4]} rotation={[0, -0.68, 0]}>
        <ClayBlock
          args={[1.6, 0.24, 0.56]}
          radius={0.09}
          position={[0, 0.12, 0]}
          color={tokens.colors.clayWhite}
        />
        <ClayBlock
          args={[1.52, 0.14, 0.5]}
          radius={0.065}
          position={[0, 0.31, 0]}
          color={tokens.colors.coralSoft}
        />
      </group>

      <ClayPlanter position={[3.15, 0, -61.1]} scale={1.08} />
      <ClayPlanter
        position={[-1.45, 0, -62.2]}
        scale={0.95}
        foliagePrimary={tokens.colors.clayTeal}
        foliageSecondary={tokens.colors.coralSoft}
      />
    </group>
  );
}
