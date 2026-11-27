import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { tokens } from '../tokens';
import {
  ArticulatedArm,
  createClayMaterial,
  SculptedClayHead,
} from './CharacterParts';

export function PatientFigure({
  pose = 'seated',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  shirtColor = tokens.colors.coralSoft,
  trouserColor = tokens.colors.clayWarmSand,
}) {
  const headRef = useRef();
  const torsoRef = useRef();
  const rightUpperRef = useRef();
  const rightForearmRef = useRef();
  const leftUpperRef = useRef();
  const leftForearmRef = useRef();

  const materials = useMemo(() => {
    return {
      shirt: createClayMaterial({ color: shirtColor, roughness: 0.8 }),
      trouser: createClayMaterial({ color: trouserColor, roughness: 0.84 }),
      skin: createClayMaterial({ color: tokens.colors.clayPorcelainPatient, roughness: 0.74 }),
      hair: createClayMaterial({ color: tokens.colors.clayWarmHair, roughness: 0.84 }),
      shoe: createClayMaterial({ color: tokens.colors.clayWhite, roughness: 0.78 }),
      drape: createClayMaterial({ color: tokens.colors.clayTealSoft, roughness: 0.84 }),
    };
  }, [shirtColor, trouserColor]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (pose === 'seated' && headRef.current) {
      headRef.current.rotation.x = 0.04 + Math.sin(t * 1.4) * 0.055;
      headRef.current.rotation.y = -0.18 + Math.sin(t * 0.7) * 0.06;
    }
    if ((pose === 'lying' || pose === 'resting' || pose === 'surgical') && torsoRef.current) {
      torsoRef.current.position.z = Math.sin(t * 1.3) * 0.008;
    }
    if (pose === 'standing' && rightForearmRef.current) {
      rightForearmRef.current.rotation.z = 0.32 + Math.sin(t * 3.8) * 0.35;
    }
  });

  if (pose === 'seated') {
    return (
      <group position={position} rotation={rotation}>
        {/* Seated pelvis & thighs */}
        <RoundedBox
          args={[0.31, 0.14, 0.24]}
          radius={0.06}
          position={[0, 0.52, 0.02]}
          material={materials.trouser}
          castShadow
        />
        {[-0.088, 0.088].map((x, idx) => (
          <group key={`seat-leg-${idx}`} position={[x, 0.52, 0.05]}>
            {/* Thigh horizontal forward */}
            <mesh position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]} material={materials.trouser} castShadow>
              <capsuleGeometry args={[0.064, 0.26, 10, 16]} />
            </mesh>
            {/* Calf vertical down */}
            <mesh position={[0, -0.22, 0.32]} material={materials.trouser} castShadow>
              <capsuleGeometry args={[0.056, 0.28, 10, 16]} />
            </mesh>
            {/* Shoe resting on floor */}
            <RoundedBox
              args={[0.105, 0.068, 0.2]}
              radius={0.028}
              position={[0, -0.45, 0.36]}
              material={materials.shoe}
              castShadow
            />
          </group>
        ))}

        {/* Seated torso */}
        <group position={[0, 0.58, 0]} rotation={[0.04, 0, 0]}>
          <mesh position={[0, 0.24, 0]} material={materials.shirt} castShadow receiveShadow>
            <capsuleGeometry args={[0.148, 0.34, 12, 22]} />
          </mesh>
          <mesh position={[0, 0.34, 0]} scale={[1.05, 0.8, 0.68]} material={materials.shirt} castShadow>
            <sphereGeometry args={[0.175, 20, 18]} />
          </mesh>

          <ArticulatedArm
            side="left"
            position={[-0.195, 0.4, 0]}
            upperArmRef={leftUpperRef}
            forearmRef={leftForearmRef}
            initialUpperRot={[-0.25, 0, 0.12]}
            initialForearmRot={[-0.85, -0.15, 0]}
            sleeveMaterial={materials.shirt}
            handMaterial={materials.skin}
          />
          <ArticulatedArm
            side="right"
            position={[0.195, 0.4, 0]}
            upperArmRef={rightUpperRef}
            forearmRef={rightForearmRef}
            initialUpperRot={[-0.25, 0, -0.12]}
            initialForearmRot={[-0.85, 0.15, 0]}
            sleeveMaterial={materials.shirt}
            handMaterial={materials.skin}
          />

          <mesh position={[0, 0.52, 0]} material={materials.skin} castShadow>
            <cylinderGeometry args={[0.048, 0.056, 0.11, 14]} />
          </mesh>
          <group ref={headRef} position={[0, 0.67, 0.01]}>
            <SculptedClayHead
              skinMaterial={materials.skin}
              hairMaterial={materials.hair}
              hairStyle="bob"
              blinkOffset={1.1}
              expression="smile"
            />
          </group>
        </group>
      </group>
    );
  }

  if (pose === 'lying' || pose === 'surgical' || pose === 'resting') {
    const isSurgical = pose === 'surgical';
    const isResting = pose === 'resting';
    const reclineX = isResting ? -Math.PI / 2 + 0.32 : -Math.PI / 2;

    return (
      <group position={position} rotation={rotation}>
        <group rotation={[reclineX, 0, 0]}>
          {/* Legs lying relaxed */}
          {[-0.09, 0.09].map((x, idx) => (
            <mesh key={`lie-leg-${idx}`} position={[x, -0.5, 0]} material={materials.trouser} castShadow>
              <capsuleGeometry args={[0.06, 0.56, 10, 16]} />
            </mesh>
          ))}

          {/* Torso with subtle breathing */}
          <group ref={torsoRef}>
            <mesh position={[0, 0.05, 0]} material={materials.shirt} castShadow>
              <capsuleGeometry args={[0.145, 0.38, 12, 22]} />
            </mesh>

            {/* Sterile surgical drape in Operating Theatre */}
            {isSurgical && (
              <RoundedBox
                args={[0.56, 1.15, 0.16]}
                radius={0.07}
                position={[0, -0.28, 0.08]}
                material={materials.drape}
                castShadow
                receiveShadow
              />
            )}

            {/* Arms resting comfortably at sides */}
            {!isSurgical && (
              <>
                <mesh position={[-0.2, 0.02, -0.02]} rotation={[0, 0, 0.08]} material={materials.shirt} castShadow>
                  <capsuleGeometry args={[0.045, 0.36, 10, 14]} />
                </mesh>
                <mesh position={[0.2, 0.02, -0.02]} rotation={[0, 0, -0.08]} material={materials.shirt} castShadow>
                  <capsuleGeometry args={[0.045, 0.36, 10, 14]} />
                </mesh>
              </>
            )}

            {/* Neck & Head */}
            <mesh position={[0, 0.34, 0]} material={materials.skin} castShadow>
              <cylinderGeometry args={[0.046, 0.054, 0.1, 14]} />
            </mesh>
            <group position={[0, 0.49, 0.02]}>
              <SculptedClayHead
                skinMaterial={materials.skin}
                hairMaterial={materials.hair}
                maskMaterial={materials.drape}
                hairStyle="bob"
                hasCap={isSurgical}
                blinkOffset={0.6}
                expression={isResting ? 'smile' : 'calm'}
              />
            </group>
          </group>
        </group>
      </group>
    );
  }

  // Standing / Discharge happy patient
  return (
    <group position={position} rotation={rotation}>
      {[-0.09, 0.09].map((x, idx) => (
        <RoundedBox
          key={`pat-shoe-${idx}`}
          args={[0.11, 0.068, 0.22]}
          radius={0.03}
          position={[x, 0.034, 0.03]}
          material={materials.shoe}
          castShadow
        />
      ))}
      {[-0.085, 0.085].map((x, idx) => (
        <mesh key={`pat-leg-${idx}`} position={[x, 0.4, 0]} material={materials.trouser} castShadow>
          <capsuleGeometry args={[0.06, 0.56, 10, 16]} />
        </mesh>
      ))}
      <group position={[0, 0.72, 0]}>
        <mesh position={[0, 0.32, 0]} material={materials.shirt} castShadow>
          <capsuleGeometry args={[0.142, 0.38, 12, 22]} />
        </mesh>
        <ArticulatedArm
          side="left"
          position={[-0.19, 0.5, 0]}
          upperArmRef={leftUpperRef}
          forearmRef={leftForearmRef}
          initialUpperRot={[0.08, 0, -0.12]}
          initialForearmRot={[-0.2, 0, -0.05]}
          sleeveMaterial={materials.shirt}
          handMaterial={materials.skin}
        />
        <ArticulatedArm
          side="right"
          position={[0.19, 0.5, 0]}
          upperArmRef={rightUpperRef}
          forearmRef={rightForearmRef}
          initialUpperRot={[-0.18, -0.14, 2.15]}
          initialForearmRot={[0.1, 0, 0.32]}
          sleeveMaterial={materials.shirt}
          handMaterial={materials.skin}
        />
        <mesh position={[0, 0.64, 0]} material={materials.skin} castShadow>
          <cylinderGeometry args={[0.046, 0.054, 0.1, 14]} />
        </mesh>
        <group position={[0, 0.78, 0.01]}>
          <SculptedClayHead
            skinMaterial={materials.skin}
            hairMaterial={materials.hair}
            hairStyle="bob"
            blinkOffset={2.1}
            expression="smile"
          />
        </group>
      </group>
    </group>
  );
}

export function SurgicalAssistant({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) {
  const rightUpperRef = useRef();
  const rightForearmRef = useRef();
  const leftUpperRef = useRef();
  const leftForearmRef = useRef();
  const headRef = useRef();

  const materials = useMemo(() => {
    return {
      gown: createClayMaterial({ color: tokens.colors.clayTealSoft, roughness: 0.8 }),
      scrub: createClayMaterial({ color: tokens.colors.clayTealDeep, roughness: 0.84 }),
      skin: createClayMaterial({ color: tokens.colors.clayPorcelain, roughness: 0.74 }),
      hair: createClayMaterial({ color: tokens.colors.claySlateHair, roughness: 0.84 }),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (rightForearmRef.current) {
      rightForearmRef.current.rotation.x = -0.82 + Math.sin(t * 1.5) * 0.06;
    }
    if (headRef.current) {
      headRef.current.rotation.x = 0.16 + Math.sin(t * 1.1) * 0.03;
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {[-0.085, 0.085].map((x, idx) => (
        <mesh key={`asst-leg-${idx}`} position={[x, 0.41, 0]} material={materials.scrub} castShadow>
          <capsuleGeometry args={[0.06, 0.56, 10, 16]} />
        </mesh>
      ))}
      <mesh position={[0, 1.05, 0]} material={materials.gown} castShadow>
        <capsuleGeometry args={[0.15, 0.44, 12, 22]} />
      </mesh>
      <ArticulatedArm
        side="left"
        position={[-0.195, 1.24, 0]}
        upperArmRef={leftUpperRef}
        forearmRef={leftForearmRef}
        initialUpperRot={[-0.4, 0.2, 0.14]}
        initialForearmRot={[-0.8, 0, -0.1]}
        sleeveMaterial={materials.gown}
        handMaterial={materials.scrub}
      />
      <ArticulatedArm
        side="right"
        position={[0.195, 1.24, 0]}
        upperArmRef={rightUpperRef}
        forearmRef={rightForearmRef}
        initialUpperRot={[-0.45, -0.2, -0.14]}
        initialForearmRot={[-0.82, 0, 0.1]}
        sleeveMaterial={materials.gown}
        handMaterial={materials.scrub}
      />
      <mesh position={[0, 1.38, 0]} material={materials.skin} castShadow>
        <cylinderGeometry args={[0.046, 0.054, 0.1, 14]} />
      </mesh>
      <group ref={headRef} position={[0, 1.52, 0.01]}>
        <SculptedClayHead
          skinMaterial={materials.skin}
          hairMaterial={materials.hair}
          maskMaterial={materials.scrub}
          eyewear="glasses"
          hasCap
          hasMask
          blinkOffset={1.8}
        />
      </group>
    </group>
  );
}
