import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { tokens } from '../../tokens';
import { Doctor } from '../../components/Doctor';
import {
  ClayBlock,
  ClayPlanter,
  ClayPortalThreshold,
  CurvedReceptionDesk,
} from '../../components/ClayPrimitives';

function KineticNeuralBeacon({ position = [0, 0, 0] }) {
  const outerRingRef = useRef();
  const innerRingRef = useRef();
  const coreRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.y = t * 0.65;
      outerRingRef.current.rotation.x = Math.sin(t * 0.5) * 0.35 + 0.5;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -t * 0.85;
      innerRingRef.current.rotation.x = Math.cos(t * 0.6) * 0.4 - 0.4;
    }
    if (coreRef.current) {
      coreRef.current.position.y = Math.sin(t * 1.6) * 0.035;
    }
  });

  return (
    <group position={position}>
      <mesh ref={coreRef} castShadow>
        <sphereGeometry args={[0.085, 22, 22]} />
        <meshStandardMaterial color={tokens.colors.clayWhite} roughness={0.42} metalness={0.05} />
      </mesh>
      <mesh ref={outerRingRef}>
        <torusGeometry args={[0.19, 0.011, 12, 42]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={1.4}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={innerRingRef}>
        <torusGeometry args={[0.14, 0.008, 12, 36]} />
        <meshStandardMaterial
          color={tokens.colors.coral}
          emissive={tokens.colors.coral}
          emissiveIntensity={1.15}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function ReceptionCheckInTerminal({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  const barRefs = useRef([]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    barRefs.current.forEach((bar, idx) => {
      if (!bar) return;
      bar.scale.x = 0.55 + (Math.sin(t * 2.2 + idx * 0.8) * 0.5 + 0.5) * 0.65;
    });
  });

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.035, 0.14, 14]} />
        <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.7} roughness={0.25} />
      </mesh>
      <ClayBlock
        args={[0.48, 0.3, 0.04]}
        radius={0.018}
        position={[0, 0.22, 0]}
        rotation={[-0.22, 0, 0]}
        color={tokens.colors.clayWhite}
      />
      {/* Animated reception screen UI bars */}
      {[-0.045, 0, 0.045].map((yOff, idx) => (
        <mesh
          key={`rec-ui-${idx}`}
          ref={(el) => {
            barRefs.current[idx] = el;
          }}
          position={[0, 0.22 + yOff, 0.024]}
          rotation={[-0.22, 0, 0]}
        >
          <boxGeometry args={[0.26, 0.018, 0.006]} />
          <meshStandardMaterial
            color={idx === 0 ? tokens.colors.coral : tokens.colors.aqua}
            emissive={idx === 0 ? tokens.colors.coral : tokens.colors.aqua}
            emissiveIntensity={1.2}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function ArrivalBench({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <ClayBlock
        args={[1.65, 0.24, 0.58]}
        radius={0.09}
        position={[0, 0.12, 0]}
        color={tokens.colors.clayWhite}
      />
      <ClayBlock
        args={[1.56, 0.15, 0.52]}
        radius={0.068}
        position={[0, 0.31, 0]}
        color={tokens.colors.coralSoft}
      />
      {/* Throw pillows */}
      <ClayBlock
        args={[0.28, 0.24, 0.14]}
        radius={0.06}
        position={[-0.5, 0.48, -0.1]}
        rotation={[-0.2, 0.15, 0.12]}
        color={tokens.colors.clayWhite}
      />
      <ClayBlock
        args={[0.26, 0.22, 0.14]}
        radius={0.06}
        position={[0.45, 0.47, -0.1]}
        rotation={[-0.18, -0.15, -0.1]}
        color={tokens.colors.clayTealSoft}
      />
    </group>
  );
}

function AtriumPendant({ position = [0, 0, 0], phase = 0 }) {
  const globeRef = useRef();

  useFrame((state) => {
    if (globeRef.current) {
      globeRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.1 + phase) * 0.03;
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.9, 8]} />
        <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.65} roughness={0.25} />
      </mesh>
      <mesh ref={globeRef} castShadow>
        <sphereGeometry args={[0.14, 20, 20]} />
        <meshStandardMaterial
          color={tokens.colors.clayWhite}
          emissive={tokens.colors.lightWarm}
          emissiveIntensity={0.65}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

export default function ArrivalScene() {
  const wallRibs = useMemo(() => [0, 1, 2, 3, 4, 5], []);
  const ceilingBaffles = useMemo(() => [-1.8, -0.7, 0.4, 1.5], []);
  const baffleRefs = useRef([]);
  const pulseRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    baffleRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.position.y = Math.sin(t * 1.1 + idx * 0.7) * 0.05;
      mesh.rotation.x = Math.sin(t * 0.8 + idx * 0.5) * 0.05;
    });
    if (pulseRef.current) {
      const cycle = ((t * 0.48) % 1) * 5.8;
      pulseRef.current.position.z = 0.2 - cycle;
    }
  });

  return (
    <group name="scene-arrival">
      {/* Recessed mint arrival medallion inlay */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.95, 0.004, -0.25]} receiveShadow>
        <circleGeometry args={[2.65, 64]} />
        <meshStandardMaterial
          color={tokens.colors.clayTealSoft}
          roughness={0.86}
          metalness={0.02}
          envMapIntensity={0.88}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.95, 0.007, -0.25]}>
        <ringGeometry args={[2.63, 2.66, 64]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={0.95}
        />
      </mesh>

      {/* Guide track + animated floor pulse traveling into the hospital */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.92, 0.008, -2.65]}>
        <planeGeometry args={[0.038, 6.2]} />
        <meshStandardMaterial
          color={tokens.colors.aquaSoft}
          emissive={tokens.colors.aqua}
          emissiveIntensity={0.65}
        />
      </mesh>
      <mesh ref={pulseRef} rotation={[-Math.PI / 2, 0, 0]} position={[0.92, 0.012, -1.5]}>
        <planeGeometry args={[0.068, 0.7]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      {/* Dr. Conrad Steele waving cheerfully in Arrival */}
      <Doctor pose="arrival" position={[0.26, 0, 0.58]} rotation={[0, -0.26, 0]} />

      {/* Curved reception counter + live animated check-in terminal + floating neural orb */}
      <group position={[2.2, 0, -0.45]} rotation={[0, -Math.PI * 0.72, 0]}>
        <CurvedReceptionDesk radius={1.45} arcAngle={Math.PI * 0.58} height={1.02} />
        <ReceptionCheckInTerminal position={[1.38, 1.03, 0.14]} rotation={[0, -Math.PI * 0.48, 0]} />
        <KineticNeuralBeacon position={[1.42, 1.38, -0.35]} />
      </group>

      {/* Warm hanging atrium pendants */}
      <AtriumPendant position={[1.65, 3.2, -0.3]} phase={0} />
      <AtriumPendant position={[2.25, 3.05, 0.5]} phase={1.4} />

      {/* Portal arch framing the onward path into Scene 2 */}
      <ClayPortalThreshold
        position={[0.85, 0, -3.5]}
        outerColor={tokens.colors.clayWhite}
        innerColor={tokens.colors.clayTeal}
        width={4.35}
        height={4.6}
      />

      {/* Right-side fluted architectural reception backdrop */}
      <group position={[3.75, 0, -1.6]} rotation={[0, -0.32, 0]}>
        <ClayBlock
          args={[0.24, 4.3, 4.4]}
          radius={0.08}
          position={[0.18, 2.15, 0]}
          color={tokens.colors.clayAlabaster}
        />
        {wallRibs.map((i) => (
          <ClayBlock
            key={`rib-${i}`}
            args={[0.14, 3.7, 0.28]}
            radius={0.05}
            position={[0, 1.95, -1.55 + i * 0.62]}
            color={i % 2 === 0 ? tokens.colors.clayWhite : tokens.colors.clayTeal}
          />
        ))}
      </group>

      {/* Animated overhead sculptural acoustic ceiling slats */}
      <group position={[1.15, 4.42, -1.2]}>
        {ceilingBaffles.map((z, idx) => (
          <group
            key={`baffle-${idx}`}
            ref={(el) => {
              baffleRefs.current[idx] = el;
            }}
            position={[0, 0, z]}
          >
            <ClayBlock
              args={[4.2, 0.14, 0.22]}
              radius={0.05}
              color={idx % 2 === 0 ? tokens.colors.clayWhite : tokens.colors.clayTealSoft}
            />
          </group>
        ))}
      </group>

      {/* Waiting bench & sculpted botanical clay planter */}
      <ArrivalBench position={[2.85, 0, 1.8]} rotation={[0, -0.58, 0]} />
      <ClayPlanter position={[3.25, 0, 0.62]} />
    </group>
  );
}
