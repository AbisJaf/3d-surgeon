import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { tokens } from '../../tokens';
import { Doctor } from '../../components/Doctor';
import { PatientFigure } from '../../components/PatientFigure';
import { ClayBlock, ClayPortalThreshold } from '../../components/ClayPrimitives';

function ClayScannerGantry({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  const pulseRingRef = useRef();
  const scanBeamRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (pulseRingRef.current) {
      pulseRingRef.current.rotation.z = t * 0.85;
      const s = 1 + Math.sin(t * 1.8) * 0.018;
      pulseRingRef.current.scale.set(s, s, 1);
    }
    if (scanBeamRef.current) {
      scanBeamRef.current.position.z = 0.05 + Math.sin(t * 1.4) * 0.36;
    }
  });

  return (
    <group position={position} rotation={rotation}>
      <ClayBlock
        args={[1.88, 0.42, 1.25]}
        radius={0.14}
        position={[0, 0.21, 0]}
        color={tokens.colors.clayWhite}
      />

      <mesh position={[0, 1.38, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.88, 0.24, 24, 48]} />
        <meshStandardMaterial
          color={tokens.colors.clayWhite}
          roughness={0.76}
          metalness={0.02}
          envMapIntensity={0.94}
        />
      </mesh>

      <mesh position={[0, 1.38, 0.02]}>
        <torusGeometry args={[0.68, 0.06, 18, 48]} />
        <meshStandardMaterial color={tokens.colors.clayTeal} roughness={0.78} />
      </mesh>

      {/* Spinning segmented aqua bore light ring */}
      <mesh ref={pulseRingRef} position={[0, 1.38, 0.08]}>
        <torusGeometry args={[0.64, 0.016, 12, 48, Math.PI * 1.65]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={1.55}
          toneMapped={false}
        />
      </mesh>

      {/* Patient imaging couch + pillow */}
      <ClayBlock
        args={[0.72, 0.2, 2.35]}
        radius={0.08}
        position={[0, 0.72, 0.75]}
        color={tokens.colors.clayTeal}
      />
      <ClayBlock
        args={[0.56, 0.42, 0.85]}
        radius={0.08}
        position={[0, 0.36, 1.15]}
        color={tokens.colors.clayWhite}
      />
      <ClayBlock
        args={[0.42, 0.08, 0.28]}
        radius={0.04}
        position={[0, 0.85, 0.02]}
        color={tokens.colors.clayWhite}
      />

      {/* Patient lying cleanly on the CT/MRI couch */}
      <PatientFigure
        pose="lying"
        position={[0, 0.94, 0.58]}
        shirtColor={tokens.colors.clayWarmApricot}
        trouserColor={tokens.colors.clayTealSoft}
      />

      {/* Sweeping diagnostic laser ring scanning the patient's cranium */}
      <mesh ref={scanBeamRef} position={[0, 1.05, 0.05]}>
        <torusGeometry args={[0.42, 0.01, 10, 42]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={1.7}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function BrainSliceGraphic({ index, sweepRef }) {
  const isCenter = index === 1;
  const cortexScale = index === 0 ? 0.86 : isCenter ? 1.0 : 0.78;

  return (
    <group>
      {/* Cranial skull outer contour */}
      <mesh position={[0, 0, 0.016]} scale={[0.92, 1.12, 1]}>
        <torusGeometry args={[0.21 * cortexScale, 0.008, 10, 36]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={isCenter ? 1.55 : 0.95}
          toneMapped={false}
        />
      </mesh>

      {/* Left & Right cerebral hemisphere scan silhouettes */}
      {[-0.068, 0.068].map((xOff, idx) => (
        <mesh
          key={`hemi-scan-${idx}`}
          position={[xOff * cortexScale, 0, 0.015]}
          scale={[0.58, 1.05, 0.1]}
        >
          <sphereGeometry args={[0.145 * cortexScale, 18, 18]} />
          <meshStandardMaterial
            color={tokens.colors.clayTealSoft}
            emissive={tokens.colors.aqua}
            emissiveIntensity={0.35}
            roughness={0.5}
          />
        </mesh>
      ))}

      {/* Inner ventricular butterfly shape */}
      {[-0.024, 0.024].map((xOff, idx) => (
        <mesh
          key={`vent-${idx}`}
          position={[xOff * cortexScale, 0.01, 0.019]}
          rotation={[0, 0, idx === 0 ? 0.25 : -0.25]}
          scale={[0.45, 1.25, 0.2]}
        >
          <sphereGeometry args={[0.042 * cortexScale, 12, 12]} />
          <meshStandardMaterial
            color={tokens.colors.clayTealDeep}
            emissive={tokens.colors.aqua}
            emissiveIntensity={0.55}
          />
        </mesh>
      ))}

      {/* Sweeping live scan bar */}
      <mesh ref={sweepRef} position={[0, 0, 0.022]}>
        <boxGeometry args={[0.52, 0.008, 0.004]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      {/* Focal target highlight on center cranial slice */}
      {isCenter && (
        <group position={[0.065, 0.045, 0.024]}>
          <mesh>
            <sphereGeometry args={[0.022, 14, 14]} />
            <meshStandardMaterial
              color={tokens.colors.coral}
              emissive={tokens.colors.coral}
              emissiveIntensity={1.35}
              toneMapped={false}
            />
          </mesh>
          <mesh>
            <ringGeometry args={[0.036, 0.044, 24]} />
            <meshStandardMaterial
              color={tokens.colors.coral}
              emissive={tokens.colors.coral}
              emissiveIntensity={1.25}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

function CranialScanDisplay({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  const sliceOffsets = [-0.28, 0, 0.28];
  const sliceRefs = useRef([]);
  const sweepRefs = useRef([]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    sliceRefs.current.forEach((group, idx) => {
      if (!group) return;
      const spread = 1 + Math.sin(t * 1.1) * 0.2;
      group.position.z = sliceOffsets[idx] * spread;
      group.position.y = 1.45 + Math.sin(t * 1.4 + idx * 0.8) * 0.022;
    });
    sweepRefs.current.forEach((bar, idx) => {
      if (!bar) return;
      bar.position.y = Math.sin(t * 1.9 + idx * 0.9) * 0.22;
    });
  });

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.04, 0.06, 0.96, 16]} />
        <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.6} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.28, 0.05, 24]} />
        <meshStandardMaterial color={tokens.colors.clayWhite} roughness={0.82} />
      </mesh>

      <ClayBlock
        args={[1.15, 0.08, 0.22]}
        radius={0.03}
        position={[0, 1.0, 0]}
        color={tokens.colors.clayTeal}
      />

      {sliceOffsets.map((zOffset, idx) => (
        <group
          key={`slice-${idx}`}
          ref={(el) => {
            sliceRefs.current[idx] = el;
          }}
          position={[0, 1.45, zOffset]}
        >
          <ClayBlock
            args={[0.9, 0.68, 0.024]}
            radius={0.02}
            color={tokens.colors.clayWhite}
            roughness={0.55}
          />
          <BrainSliceGraphic
            index={idx}
            sweepRef={(el) => {
              sweepRefs.current[idx] = el;
            }}
          />
        </group>
      ))}
    </group>
  );
}

export default function DiagnosisScene() {
  return (
    <group name="scene-diagnosis">
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.9, 0.004, -22.1]} receiveShadow>
        <circleGeometry args={[3.45, 64]} />
        <meshStandardMaterial
          color={tokens.colors.clayTealSoft}
          roughness={0.86}
          metalness={0.02}
          envMapIntensity={0.88}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.9, 0.007, -22.1]}>
        <ringGeometry args={[3.42, 3.46, 64]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={0.95}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.78, 0.008, -22.0]}>
        <planeGeometry args={[0.036, 11.4]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={0.85}
        />
      </mesh>

      <Doctor pose="diagnosis" position={[-0.08, 0, -21.2]} rotation={[0, 0.36, 0]} />

      <CranialScanDisplay position={[0.75, 0, -21.85]} rotation={[0, -0.35, 0]} />
      <ClayScannerGantry position={[2.28, 0, -22.55]} rotation={[0, -0.48, 0]} />

      <group position={[3.85, 0, -22.2]} rotation={[0, -0.14, 0]}>
        <ClayBlock
          args={[0.24, 4.2, 5.2]}
          radius={0.08}
          position={[0.15, 2.1, 0]}
          color={tokens.colors.clayWhite}
        />
        <ClayBlock
          args={[0.04, 0.06, 4.4]}
          radius={0.01}
          position={[0.01, 2.35, 0]}
          color={tokens.colors.aqua}
        />
      </group>

      <ClayPortalThreshold
        position={[0.68, 0, -27.0]}
        outerColor={tokens.colors.clayWhite}
        innerColor={tokens.colors.clayTeal}
        width={4.3}
        height={4.6}
      />
    </group>
  );
}
