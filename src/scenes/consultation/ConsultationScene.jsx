import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { tokens } from '../../tokens';
import { Doctor } from '../../components/Doctor';
import { PatientFigure } from '../../components/PatientFigure';
import {
  ClayBlock,
  ClayChair,
  ClayPlanter,
  ClayPortalThreshold,
} from '../../components/ClayPrimitives';

function LevitatingCranialSculpture({ position = [0, 0, 0] }) {
  const groupRef = useRef();
  const leftHemiRef = useRef();
  const rightHemiRef = useRef();
  const ringARef = useRef();
  const ringBRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + 0.24 + Math.sin(t * 1.4) * 0.03;
      groupRef.current.rotation.y = t * 0.35;
    }
    const split = 0.02 + (Math.sin(t * 1.1) * 0.5 + 0.5) * 0.032;
    if (leftHemiRef.current) leftHemiRef.current.position.x = -split;
    if (rightHemiRef.current) rightHemiRef.current.position.x = split;
    if (ringARef.current) {
      ringARef.current.rotation.x = t * 0.7;
      ringARef.current.rotation.y = t * 0.4;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z = -t * 0.6;
      ringBRef.current.rotation.x = Math.cos(t * 0.5) * 0.6;
    }
  });

  return (
    <group position={[position[0], 0, position[2]]}>
      <mesh position={[0, position[1] + 0.025, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 0.045, 24]} />
        <meshStandardMaterial color={tokens.colors.clayTeal} roughness={0.78} />
      </mesh>
      <mesh position={[0, position[1] + 0.048, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.075, 0.095, 32]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={1.2}
          toneMapped={false}
        />
      </mesh>

      <group ref={groupRef} position={[0, position[1] + 0.24, 0]}>
        <mesh ref={leftHemiRef} scale={[0.62, 0.92, 1.2]} castShadow>
          <sphereGeometry args={[0.115, 22, 22]} />
          <meshStandardMaterial color={tokens.colors.clayWhite} roughness={0.74} />
        </mesh>
        <mesh ref={rightHemiRef} scale={[0.62, 0.92, 1.2]} castShadow>
          <sphereGeometry args={[0.115, 22, 22]} />
          <meshStandardMaterial color={tokens.colors.clayTeal} roughness={0.74} />
        </mesh>

        <mesh ref={ringARef}>
          <torusGeometry args={[0.185, 0.009, 10, 42]} />
          <meshStandardMaterial
            color={tokens.colors.aqua}
            emissive={tokens.colors.aqua}
            emissiveIntensity={1.35}
            toneMapped={false}
          />
        </mesh>

        <group ref={ringBRef}>
          <mesh>
            <torusGeometry args={[0.155, 0.006, 10, 36]} />
            <meshStandardMaterial color={tokens.colors.clayTealDeep} roughness={0.5} />
          </mesh>
          <mesh position={[0.155, 0, 0]}>
            <sphereGeometry args={[0.022, 14, 14]} />
            <meshStandardMaterial
              color={tokens.colors.coral}
              emissive={tokens.colors.coral}
              emissiveIntensity={1.05}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function ConsultationWallMotionDisplay({ position = [0, 0, 0] }) {
  const barRefs = useRef([]);
  const nodeRingRef = useRef();
  const barIndices = useMemo(() => [0, 1, 2, 3, 4], []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    barRefs.current.forEach((bar, idx) => {
      if (!bar) return;
      bar.scale.z = 0.55 + (Math.sin(t * 2.0 + idx * 0.75) * 0.5 + 0.5) * 0.75;
    });
    if (nodeRingRef.current) {
      nodeRingRef.current.rotation.x = t * 0.55;
    }
  });

  return (
    <group position={position}>
      <ClayBlock
        args={[0.06, 1.45, 2.25]}
        radius={0.04}
        color={tokens.colors.clayWhite}
        roughness={0.5}
      />
      <mesh position={[0.036, 0.25, -0.55]} rotation={[0, Math.PI / 2, 0]} ref={nodeRingRef}>
        <torusGeometry args={[0.24, 0.012, 10, 32, Math.PI * 1.55]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={1.35}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0.04, 0.25, -0.55]}>
        <sphereGeometry args={[0.045, 14, 14]} />
        <meshStandardMaterial
          color={tokens.colors.coral}
          emissive={tokens.colors.coral}
          emissiveIntensity={0.95}
          toneMapped={false}
        />
      </mesh>

      {barIndices.map((idx) => (
        <mesh
          key={`consult-bar-${idx}`}
          ref={(el) => {
            barRefs.current[idx] = el;
          }}
          position={[0.036, 0.36 - idx * 0.16, 0.35]}
        >
          <boxGeometry args={[0.014, 0.038, 0.72]} />
          <meshStandardMaterial
            color={idx === 1 ? tokens.colors.coral : tokens.colors.aqua}
            emissive={idx === 1 ? tokens.colors.coral : tokens.colors.aqua}
            emissiveIntensity={1.15}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function ConsultationTable({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <ClayBlock
        args={[1.95, 0.085, 1.02]}
        radius={0.042}
        position={[0, 0.74, 0]}
        color={tokens.colors.clayWhite}
      />
      {[-0.68, 0.68].map((x, idx) => (
        <mesh key={`leg-${idx}`} position={[x, 0.36, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.068, 0.085, 0.72, 22]} />
          <meshStandardMaterial color={tokens.colors.clayWarmSand} roughness={0.82} metalness={0.02} />
        </mesh>
      ))}
      <ClayBlock
        args={[1.48, 0.04, 0.24]}
        radius={0.018}
        position={[0, 0.02, 0]}
        color={tokens.colors.clayTeal}
      />

      {/* Levitating animated cranial sculpture */}
      <LevitatingCranialSculpture position={[0.05, 0.78, 0.04]} />

      {/* Clinical notes pad + coral stylus highlight */}
      <ClayBlock
        args={[0.34, 0.022, 0.25]}
        radius={0.008}
        position={[-0.55, 0.795, 0.14]}
        rotation={[0, -0.18, 0]}
        color={tokens.colors.clayWarmApricot}
      />
      <mesh position={[-0.4, 0.81, 0.08]} rotation={[0, 0.28, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.01, 0.14, 6, 10]} />
        <meshStandardMaterial
          color={tokens.colors.coral}
          emissive={tokens.colors.coral}
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Warm sculpted dome desk lamp */}
      <group position={[0.68, 0.78, -0.22]}>
        <mesh position={[0, 0.15, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.026, 0.3, 12]} />
          <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.31, 0]} castShadow>
          <sphereGeometry args={[0.14, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial
            color={tokens.colors.clayWarmSand}
            emissive={tokens.colors.lightWarm}
            emissiveIntensity={0.6}
            roughness={0.55}
          />
        </mesh>
      </group>
    </group>
  );
}

export default function ConsultationScene() {
  return (
    <group name="scene-consultation">
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.45, 0.004, -11.25]} receiveShadow>
        <circleGeometry args={[3.35, 64]} />
        <meshStandardMaterial
          color={tokens.colors.clayWarmSand}
          roughness={0.88}
          metalness={0.02}
          envMapIntensity={0.88}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.78, 0.008, -11.2]}>
        <planeGeometry args={[0.036, 11.4]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={0.65}
        />
      </mesh>

      {/* Consultation table, patient seated on chair, and Dr. Conrad Steele */}
      <ConsultationTable position={[-0.1, 0, -11.35]} />
      <ClayChair
        position={[0.38, 0, -10.22]}
        rotation={[0, -2.55, 0]}
        shellColor={tokens.colors.clayWhite}
        cushionColor={tokens.colors.coralSoft}
      />
      <PatientFigure
        pose="seated"
        position={[0.38, 0, -10.22]}
        rotation={[0, -2.55, 0]}
        shirtColor={tokens.colors.clayTealSoft}
        trouserColor={tokens.colors.clayWarmSand}
      />

      <Doctor pose="consultation" position={[-0.45, 0, -11.98]} rotation={[0, 0.48, 0]} />

      {/* Left-hand warm architectural wall alcove + live motion-graphic display */}
      <group position={[-2.35, 0, -11.4]} rotation={[0, 0.24, 0]}>
        <ClayBlock
          args={[0.26, 4.1, 4.8]}
          radius={0.08}
          position={[-0.16, 2.05, 0]}
          color={tokens.colors.clayWarmIvory}
        />
        <ConsultationWallMotionDisplay position={[0.02, 2.05, 0]} />
        <ClayBlock
          args={[0.2, 0.06, 2.1]}
          radius={0.02}
          position={[0.05, 1.15, 0]}
          color={tokens.colors.clayWarmSand}
        />
      </group>

      <ClayPlanter
        position={[-1.25, 0, -13.1]}
        foliagePrimary={tokens.colors.clayTeal}
        foliageSecondary={tokens.colors.coralSoft}
      />

      <ClayPortalThreshold
        position={[0.72, 0, -15.4]}
        outerColor={tokens.colors.clayWarmIvory}
        innerColor={tokens.colors.clayTeal}
        width={4.3}
        height={4.55}
      />
    </group>
  );
}
