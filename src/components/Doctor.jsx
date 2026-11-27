import { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { tokens } from '../tokens';
import {
  ArticulatedArm,
  createClayMaterial,
  SculptedClayHead,
} from './CharacterParts';

const AVAILABLE_MODELS = typeof __AVAILABLE_MODELS__ !== 'undefined' ? __AVAILABLE_MODELS__ : [];
const HAS_DOCTOR_GLB = AVAILABLE_MODELS.includes('doctor.glb');

useGLTF.setDecoderPath(tokens.rendering.dracoDecoderPath);

class DoctorErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const DOCTOR_POSE_CONFIG = {
  arrival: {
    rightUpper: [-0.2, -0.15, 2.24],
    rightForearm: [0.1, 0, 0.36],
    waveForearmZ: 0.44,
    waveSpeed: 4.8,
    leftUpper: [0.1, 0, -0.14],
    leftForearm: [-0.28, 0, -0.06],
    headRot: [0.02, -0.06, 0],
    torsoLean: [0.02, 0, 0],
  },
  consultation: {
    rightUpper: [-0.45, -0.25, -0.25],
    rightForearm: [-0.72, 0.1, 0.15],
    waveForearmZ: 0.14,
    waveSpeed: 2.2,
    leftUpper: [-0.32, 0.2, 0.16],
    leftForearm: [-0.95, 0.18, -0.15],
    headRot: [0.04, -0.12, 0],
    torsoLean: [0.06, 0, 0],
  },
  diagnosis: {
    rightUpper: [-0.85, -0.22, -0.2],
    rightForearm: [-0.42, 0, 0.08],
    waveForearmZ: 0.12,
    waveSpeed: 1.8,
    leftUpper: [-0.24, 0.16, 0.14],
    leftForearm: [-0.92, 0.2, -0.1],
    headRot: [-0.04, 0.14, 0],
    torsoLean: [0.03, 0, 0],
  },
  theatre: {
    rightUpper: [-0.55, -0.28, -0.16],
    rightForearm: [-0.85, -0.12, 0.18],
    waveForearmZ: 0.04,
    waveSpeed: 1.4,
    leftUpper: [-0.55, 0.28, 0.16],
    leftForearm: [-0.85, 0.12, -0.18],
    headRot: [0.18, 0, 0],
    torsoLean: [0.09, 0, 0],
  },
  recovery: {
    rightUpper: [-0.28, -0.14, -0.18],
    rightForearm: [-0.55, 0, 0.12],
    waveForearmZ: 0.1,
    waveSpeed: 1.6,
    leftUpper: [-0.26, 0.16, 0.14],
    leftForearm: [-0.96, 0.22, -0.12],
    headRot: [0.08, 0.12, 0],
    torsoLean: [0.05, 0, 0],
  },
  contact: {
    rightUpper: [-0.2, -0.14, 2.18],
    rightForearm: [0.1, 0, 0.34],
    waveForearmZ: 0.4,
    waveSpeed: 4.4,
    leftUpper: [0.08, 0, -0.14],
    leftForearm: [-0.25, 0, -0.06],
    headRot: [0, -0.05, 0],
    torsoLean: [0.02, 0, 0],
  },
};

function DoctorEquipmentStethoscope() {
  return (
    <group>
      {/* Tubing around collar */}
      <mesh position={[0, 1.35, 0.015]} rotation={[0.52, 0, 0]} castShadow>
        <torusGeometry args={[0.118, 0.014, 12, 32, Math.PI * 1.38]} />
        <meshStandardMaterial color={tokens.colors.clayTealDeep} roughness={0.5} />
      </mesh>
      {/* Left drop tube + metal earpiece accent */}
      <mesh position={[-0.105, 1.24, 0.11]} rotation={[0.15, 0, -0.08]} castShadow>
        <capsuleGeometry args={[0.009, 0.14, 6, 10]} />
        <meshStandardMaterial color={tokens.colors.clayTealDeep} roughness={0.5} />
      </mesh>
      {/* Right drop tube + brushed metal & coral chest piece */}
      <mesh position={[0.102, 1.24, 0.112]} rotation={[0.15, 0, 0.08]} castShadow>
        <capsuleGeometry args={[0.009, 0.12, 6, 10]} />
        <meshStandardMaterial color={tokens.colors.clayTealDeep} roughness={0.5} />
      </mesh>
      <mesh position={[0.106, 1.15, 0.132]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.028, 0.016, 20]} />
        <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.75} roughness={0.22} />
      </mesh>
      <mesh position={[0.106, 1.15, 0.141]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.008, 16]} />
        <meshStandardMaterial
          color={tokens.colors.coral}
          emissive={tokens.colors.coral}
          emissiveIntensity={0.35}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

function DoctorClayPlaceholder({ pose = 'arrival', outlineAqua = false }) {
  const torsoRef = useRef();
  const headRef = useRef();
  const rightUpperRef = useRef();
  const rightForearmRef = useRef();
  const leftUpperRef = useRef();
  const leftForearmRef = useRef();
  const ringRef = useRef();

  const cfg = DOCTOR_POSE_CONFIG[pose] || DOCTOR_POSE_CONFIG.arrival;
  const isTheatre = pose === 'theatre';
  const holdsTablet = pose === 'consultation' || pose === 'diagnosis' || pose === 'recovery';

  const materials = useMemo(() => {
    return {
      coat: createClayMaterial({
        color: isTheatre ? tokens.colors.clayTealSoft : tokens.colors.clayWhite,
        roughness: 0.78,
        outlineAqua,
      }),
      coatShell: createClayMaterial({
        color: isTheatre ? tokens.colors.clayTealSoft : tokens.colors.clayWhite,
        roughness: 0.78,
        side: THREE.DoubleSide,
        outlineAqua,
      }),
      scrub: createClayMaterial({
        color: tokens.colors.clayTeal,
        roughness: 0.82,
        outlineAqua,
      }),
      porcelain: createClayMaterial({
        color: tokens.colors.clayPorcelain,
        roughness: 0.74,
        outlineAqua,
      }),
      hair: createClayMaterial({
        color: tokens.colors.claySlateHair,
        roughness: 0.84,
        outlineAqua,
      }),
      mask: createClayMaterial({
        color: tokens.colors.clayTealDeep,
        roughness: 0.82,
        outlineAqua,
      }),
    };
  }, [isTheatre, outlineAqua]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (torsoRef.current) {
      torsoRef.current.position.y = Math.sin(t * 1.4) * 0.015;
      torsoRef.current.rotation.y = THREE.MathUtils.damp(
        torsoRef.current.rotation.y,
        state.pointer.x * 0.08,
        4,
        dt
      );
    }

    if (headRef.current) {
      const targetY = cfg.headRot[1] + state.pointer.x * 0.2 + Math.sin(t * 0.9) * 0.05;
      const targetX = cfg.headRot[0] - state.pointer.y * 0.08 + Math.sin(t * 1.5) * 0.03;
      headRef.current.rotation.y = THREE.MathUtils.damp(headRef.current.rotation.y, targetY, 4.5, dt);
      headRef.current.rotation.x = THREE.MathUtils.damp(headRef.current.rotation.x, targetX, 4.5, dt);
    }

    if (rightForearmRef.current) {
      rightForearmRef.current.rotation.z =
        cfg.rightForearm[2] + Math.sin(t * cfg.waveSpeed) * cfg.waveForearmZ;
      if (pose === 'consultation' || pose === 'diagnosis') {
        rightForearmRef.current.rotation.x =
          cfg.rightForearm[0] + Math.cos(t * cfg.waveSpeed) * 0.14;
      }
    }

    if (leftUpperRef.current && (pose === 'arrival' || pose === 'contact')) {
      leftUpperRef.current.rotation.z = cfg.leftUpper[2] + Math.sin(t * 1.2) * 0.02;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.45;
    }
  });

  return (
    <group>
      {/* Animated subtle aqua floor anchor ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[0.36, 0.388, 48, 1, 0, Math.PI * 1.65]} />
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={outlineAqua ? 1.45 : 0.8}
          toneMapped={!outlineAqua}
        />
      </mesh>

      {/* Shoes */}
      {[-0.095, 0.095].map((x, idx) => (
        <RoundedBox
          key={`shoe-${idx}`}
          args={[0.115, 0.072, 0.23]}
          radius={0.032}
          smoothness={4}
          position={[x, 0.036, 0.03]}
          material={materials.coat}
          castShadow
          receiveShadow
        />
      ))}

      {/* Scrub trousers */}
      {[-0.088, 0.088].map((x, idx) => (
        <mesh
          key={`leg-${idx}`}
          position={[x, 0.42, 0]}
          material={materials.scrub}
          castShadow
          receiveShadow
        >
          <capsuleGeometry args={[0.062, 0.58, 10, 18]} />
        </mesh>
      ))}

      {/* Upper body */}
      <group ref={torsoRef} rotation={cfg.torsoLean}>
        <mesh position={[0, 1.13, 0.01]} material={materials.scrub} castShadow receiveShadow>
          <capsuleGeometry args={[0.148, 0.42, 12, 24]} />
        </mesh>

        <mesh
          position={[0, 0.99, -0.012]}
          material={materials.coatShell}
          castShadow
          receiveShadow
        >
          <cylinderGeometry
            args={[0.172, 0.22, 0.72, 24, 1, false, Math.PI * 0.16, Math.PI * 1.68]}
          />
        </mesh>

        {/* Contoured shoulders */}
        <mesh
          position={[0, 1.24, -0.008]}
          scale={[1.05, 0.85, 0.68]}
          material={materials.coat}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[0.195, 22, 20]} />
        </mesh>
        {[-0.195, 0.195].map((x, idx) => (
          <mesh
            key={`shoulder-${idx}`}
            position={[x, 1.32, -0.005]}
            material={materials.coat}
            castShadow
            receiveShadow
          >
            <sphereGeometry args={[0.064, 16, 16]} />
          </mesh>
        ))}

        {/* Coat lapels + breast pocket with dual diagnostic penlights */}
        {!isTheatre && (
          <>
            {[-0.075, 0.075].map((x, idx) => (
              <RoundedBox
                key={`lapel-${idx}`}
                args={[0.062, 0.25, 0.036]}
                radius={0.016}
                smoothness={3}
                position={[x, 1.21, 0.11]}
                rotation={[0.08, 0, x < 0 ? 0.15 : -0.15]}
                material={materials.coat}
                castShadow
              />
            ))}

            {/* Breast pocket & penlights */}
            <RoundedBox
              args={[0.082, 0.08, 0.022]}
              radius={0.008}
              position={[-0.115, 1.17, 0.12]}
              material={materials.coat}
              castShadow
            />
            <mesh position={[-0.128, 1.225, 0.125]} rotation={[0.06, 0, 0.06]}>
              <capsuleGeometry args={[0.007, 0.055, 6, 8]} />
              <meshStandardMaterial color={tokens.colors.coral} roughness={0.35} />
            </mesh>
            <mesh position={[-0.104, 1.225, 0.125]} rotation={[0.06, 0, -0.04]}>
              <capsuleGeometry args={[0.007, 0.055, 6, 8]} />
              <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.75} roughness={0.25} />
            </mesh>

            {/* Clinician ID badge */}
            <RoundedBox
              args={[0.054, 0.078, 0.012]}
              radius={0.008}
              position={[0.115, 1.06, 0.14]}
              castShadow
            >
              <meshStandardMaterial
                color={tokens.colors.aqua}
                emissive={tokens.colors.aqua}
                emissiveIntensity={0.65}
                roughness={0.35}
              />
            </RoundedBox>

            <DoctorEquipmentStethoscope />
          </>
        )}

        {/* Articulated Left Arm */}
        <ArticulatedArm
          side="left"
          position={[-0.21, 1.32, 0]}
          upperArmRef={leftUpperRef}
          forearmRef={leftForearmRef}
          initialUpperRot={cfg.leftUpper}
          initialForearmRot={cfg.leftForearm}
          sleeveMaterial={materials.coat}
          forearmMaterial={isTheatre ? materials.scrub : materials.coat}
          handMaterial={isTheatre ? materials.scrub : materials.porcelain}
        >
          {holdsTablet && (
            <group position={[0.06, -0.02, 0.09]} rotation={[-0.45, 0.2, 0]}>
              <RoundedBox args={[0.22, 0.016, 0.28]} radius={0.008} castShadow>
                <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.65} roughness={0.28} />
              </RoundedBox>
              <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.18, 0.24]} />
                <meshStandardMaterial
                  color={tokens.colors.aquaSoft}
                  emissive={tokens.colors.aqua}
                  emissiveIntensity={0.85}
                />
              </mesh>
            </group>
          )}
        </ArticulatedArm>

        {/* Articulated Right Arm (actively waves in Arrival & Contact!) */}
        <ArticulatedArm
          side="right"
          position={[0.21, 1.32, 0]}
          upperArmRef={rightUpperRef}
          forearmRef={rightForearmRef}
          initialUpperRot={cfg.rightUpper}
          initialForearmRot={cfg.rightForearm}
          sleeveMaterial={materials.coat}
          forearmMaterial={isTheatre ? materials.scrub : materials.coat}
          handMaterial={isTheatre ? materials.scrub : materials.porcelain}
        >
          {isTheatre && (
            <mesh position={[-0.02, -0.06, 0.07]} rotation={[Math.PI / 3, 0, 0]}>
              <cylinderGeometry args={[0.006, 0.003, 0.16, 8]} />
              <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.85} roughness={0.2} />
            </mesh>
          )}
        </ArticulatedArm>

        {/* Neck */}
        <mesh position={[0, 1.44, 0]} material={materials.porcelain} castShadow receiveShadow>
          <cylinderGeometry args={[0.05, 0.058, 0.12, 16]} />
        </mesh>

        {/* Expressive Sculpted Head & Face */}
        <group ref={headRef} position={[0, 1.59, 0.01]} rotation={cfg.headRot}>
          <SculptedClayHead
            skinMaterial={materials.porcelain}
            hairMaterial={materials.hair}
            maskMaterial={materials.mask}
            eyewear={isTheatre ? 'loupes' : 'glasses'}
            hairStyle="parted"
            hasMask={isTheatre}
            hasCap={isTheatre}
            expression="smile"
          />
        </group>
      </group>
    </group>
  );
}

function DoctorGLB({ modelUrl, pose = 'arrival', outlineAqua = false }) {
  const groupRef = useRef();
  const gltf = useGLTF(modelUrl, tokens.rendering.dracoDecoderPath);

  const clonedScene = useMemo(() => {
    const clone = cloneSkinned(gltf.scene);
    const aquaColor = new THREE.Color(tokens.colors.aqua);
    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          const mat = child.material.clone();
          mat.roughness = Math.max(mat.roughness ?? 0.8, 0.78);
          mat.metalness = Math.min(mat.metalness ?? 0.05, 0.05);
          if (outlineAqua) {
            mat.onBeforeCompile = (shader) => {
              shader.uniforms.uAquaRimColor = { value: aquaColor };
              shader.fragmentShader =
                `uniform vec3 uAquaRimColor;\n` +
                shader.fragmentShader.replace(
                  '#include <emissivemap_fragment>',
                  `#include <emissivemap_fragment>
                   float aquaFresnel = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition)));
                   float aquaEdge = smoothstep(0.64, 0.92, aquaFresnel);
                   totalEmissiveRadiance += uAquaRimColor * aquaEdge * 1.45;`
                );
            };
            mat.customProgramCacheKey = () => 'glb-aqua-outline';
          }
          child.material = mat;
        }
      }
    });
    return clone;
  }, [gltf.scene, outlineAqua]);

  const { actions, names } = useAnimations(gltf.animations, groupRef);

  useEffect(() => {
    if (!names.length) return;
    const match =
      names.find((name) => name.toLowerCase().includes(pose.toLowerCase())) || names[0];
    const action = actions[match];
    if (action) {
      action.reset().fadeIn(0.35).play();
      return () => {
        action.fadeOut(0.25);
      };
    }
    return undefined;
  }, [actions, names, pose]);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.1,
        4,
        Math.min(delta, 0.05)
      );
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />
    </group>
  );
}

export function Doctor({
  pose = 'arrival',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  outlineAqua = false,
  modelUrl = tokens.models.doctor,
}) {
  const placeholder = <DoctorClayPlaceholder pose={pose} outlineAqua={outlineAqua} />;
  const shouldLoadGlb = HAS_DOCTOR_GLB && Boolean(modelUrl);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {shouldLoadGlb ? (
        <DoctorErrorBoundary fallback={placeholder}>
          <Suspense fallback={placeholder}>
            <DoctorGLB modelUrl={modelUrl} pose={pose} outlineAqua={outlineAqua} />
          </Suspense>
        </DoctorErrorBoundary>
      ) : (
        placeholder
      )}
    </group>
  );
}
