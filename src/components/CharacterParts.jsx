import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { tokens } from '../tokens';

export function createClayMaterial({
  color,
  roughness = 0.78,
  metalness = 0.02,
  envMapIntensity = 0.94,
  side = THREE.FrontSide,
  outlineAqua = false,
}) {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    envMapIntensity,
    side,
  });

  if (outlineAqua) {
    const aquaColor = new THREE.Color(tokens.colors.aqua);
    material.onBeforeCompile = (shader) => {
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
    material.customProgramCacheKey = () => 'clay-aqua-outline';
  }

  return material;
}

export function SculptedClayHead({
  skinMaterial,
  hairMaterial,
  maskMaterial,
  eyewear = 'none',
  hairStyle = 'parted',
  hasMask = false,
  hasCap = false,
  blinkOffset = 0,
  expression = 'smile',
}) {
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();

  useFrame((state) => {
    const cycle = (state.clock.elapsedTime + blinkOffset) % 3.6;
    const isBlinking = cycle > 3.44;
    const scaleY = isBlinking ? 0.12 : 1;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = scaleY;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = scaleY;
  });

  return (
    <group>
      {/* Head base */}
      <mesh material={skinMaterial} castShadow receiveShadow>
        <sphereGeometry args={[0.128, 28, 28]} />
      </mesh>

      {/* Sculpted ears */}
      {[-0.124, 0.124].map((x, idx) => (
        <mesh
          key={`ear-${idx}`}
          position={[x, -0.005, -0.005]}
          scale={[0.55, 0.9, 0.7]}
          material={skinMaterial}
          castShadow
        >
          <sphereGeometry args={[0.026, 12, 12]} />
        </mesh>
      ))}

      {/* Subtle nose bridge */}
      <mesh
        position={[0, -0.008, 0.122]}
        rotation={[0.22, 0, 0]}
        material={skinMaterial}
        castShadow
      >
        <capsuleGeometry args={[0.012, 0.026, 6, 10]} />
      </mesh>

      {/* Warm rosy clay cheeks */}
      {[-0.068, 0.068].map((x, idx) => (
        <mesh
          key={`cheek-${idx}`}
          position={[x, -0.028, 0.098]}
          scale={[1.15, 0.72, 0.5]}
        >
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshStandardMaterial color={tokens.colors.coralSoft} roughness={0.85} />
        </mesh>
      ))}

      {/* Crisp eyes with tiny glossy catchlights */}
      {[-0.044, 0.044].map((x, idx) => (
        <group
          key={`eye-${idx}`}
          ref={idx === 0 ? leftEyeRef : rightEyeRef}
          position={[x, 0.014, 0.114]}
        >
          <mesh>
            <sphereGeometry args={[0.0145, 14, 14]} />
            <meshStandardMaterial color={tokens.colors.ink} roughness={0.25} />
          </mesh>
          <mesh position={[0.004, 0.004, 0.012]}>
            <sphereGeometry args={[0.0045, 8, 8]} />
            <meshStandardMaterial
              color={tokens.colors.lightPure}
              emissive={tokens.colors.lightPure}
              emissiveIntensity={0.6}
            />
          </mesh>
        </group>
      ))}

      {/* Expressive eyebrows */}
      {[-0.044, 0.044].map((x, idx) => (
        <RoundedBox
          key={`brow-${idx}`}
          args={[0.032, 0.009, 0.014]}
          radius={0.004}
          smoothness={2}
          position={[x, 0.044, 0.112]}
          rotation={[0, 0, idx === 0 ? 0.08 : -0.08]}
          material={hairMaterial}
        />
      ))}

      {/* Gentle smile (hidden when surgical mask is worn) */}
      {!hasMask && expression === 'smile' && (
        <mesh position={[0, -0.044, 0.114]} rotation={[0.15, 0, Math.PI * 1.12]}>
          <torusGeometry args={[0.026, 0.0055, 8, 18, Math.PI * 0.76]} />
          <meshStandardMaterial color={tokens.colors.coral} roughness={0.6} />
        </mesh>
      )}
      {!hasMask && expression === 'calm' && (
        <RoundedBox
          args={[0.038, 0.007, 0.01]}
          radius={0.003}
          position={[0, -0.048, 0.114]}
        >
          <meshStandardMaterial color={tokens.colors.coralBlush} roughness={0.7} />
        </RoundedBox>
      )}

      {/* Clinician eyewear / surgical loupes + headlamp */}
      {eyewear !== 'none' && (
        <group position={[0, 0.016, 0.125]}>
          {[-0.044, 0.044].map((x, idx) => (
            <mesh key={`lens-frame-${idx}`} position={[x, 0, 0]}>
              <torusGeometry args={[0.026, 0.004, 8, 20]} />
              <meshStandardMaterial
                color={tokens.colors.ink}
                metalness={0.55}
                roughness={0.28}
              />
            </mesh>
          ))}
          <mesh position={[0, 0.003, 0]}>
            <boxGeometry args={[0.036, 0.004, 0.004]} />
            <meshStandardMaterial color={tokens.colors.ink} metalness={0.55} roughness={0.28} />
          </mesh>
          {eyewear === 'loupes' && (
            <>
              {[-0.044, 0.044].map((x, idx) => (
                <mesh
                  key={`loupe-${idx}`}
                  position={[x, -0.006, 0.016]}
                  rotation={[Math.PI / 2 + 0.15, 0, 0]}
                >
                  <cylinderGeometry args={[0.011, 0.013, 0.028, 14]} />
                  <meshStandardMaterial
                    color={tokens.colors.clayMetal}
                    metalness={0.75}
                    roughness={0.25}
                  />
                </mesh>
              ))}
              {/* Surgical headlamp band & glowing optical emitter */}
              <mesh position={[0, 0.056, -0.11]} rotation={[0.08, 0, 0]}>
                <torusGeometry args={[0.126, 0.008, 8, 32]} />
                <meshStandardMaterial color={tokens.colors.clayMetal} metalness={0.5} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.06, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.016, 0.018, 0.022, 16]} />
                <meshStandardMaterial
                  color={tokens.colors.lightPure}
                  emissive={tokens.colors.aqua}
                  emissiveIntensity={1.65}
                  toneMapped={false}
                />
              </mesh>
            </>
          )}
        </group>
      )}

      {/* Surgical cap or stylized sculpted hair */}
      {hasCap ? (
        <mesh
          position={[0, 0.048, -0.012]}
          scale={[1.05, 0.96, 1.06]}
          material={maskMaterial || hairMaterial}
          castShadow
        >
          <sphereGeometry args={[0.126, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        </mesh>
      ) : (
        <group>
          <mesh
            position={[0, 0.048, -0.018]}
            scale={[1.04, 0.94, 1.05]}
            material={hairMaterial}
            castShadow
          >
            <sphereGeometry args={[0.126, 22, 22, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          </mesh>
          {hairStyle === 'parted' && (
            <RoundedBox
              args={[0.16, 0.048, 0.14]}
              radius={0.022}
              smoothness={4}
              position={[0.022, 0.106, 0.032]}
              rotation={[0.14, 0, -0.14]}
              material={hairMaterial}
              castShadow
            />
          )}
          {hairStyle === 'bob' && (
            <mesh position={[0, 0.01, -0.058]} scale={[1.1, 1.05, 0.85]} material={hairMaterial} castShadow>
              <sphereGeometry args={[0.118, 20, 20]} />
            </mesh>
          )}
        </group>
      )}

      {/* Surgical mask */}
      {hasMask && (
        <RoundedBox
          args={[0.155, 0.082, 0.068]}
          radius={0.028}
          smoothness={4}
          position={[0, -0.038, 0.095]}
          material={maskMaterial || hairMaterial}
          castShadow
        />
      )}
    </group>
  );
}

export function ArticulatedArm({
  side = 'right',
  position,
  upperArmRef,
  forearmRef,
  initialUpperRot = [0, 0, 0],
  initialForearmRot = [0, 0, 0],
  sleeveMaterial,
  forearmMaterial,
  handMaterial,
  children,
}) {
  const xSign = side === 'left' ? -1 : 1;

  return (
    <group ref={upperArmRef} position={position} rotation={initialUpperRot}>
      {/* Upper arm */}
      <mesh position={[0, -0.115, 0]} material={sleeveMaterial} castShadow receiveShadow>
        <capsuleGeometry args={[0.048, 0.19, 10, 16]} />
      </mesh>

      {/* Elbow pivot */}
      <group ref={forearmRef} position={[0, -0.225, 0]} rotation={initialForearmRot}>
        <mesh material={forearmMaterial || sleeveMaterial} castShadow>
          <sphereGeometry args={[0.045, 14, 14]} />
        </mesh>

        {/* Forearm */}
        <mesh
          position={[0, -0.11, 0]}
          material={forearmMaterial || sleeveMaterial}
          castShadow
          receiveShadow
        >
          <capsuleGeometry args={[0.042, 0.18, 10, 16]} />
        </mesh>

        {/* Sculpted palm + thumb */}
        <group position={[0, -0.23, 0.012]}>
          <RoundedBox
            args={[0.068, 0.078, 0.036]}
            radius={0.016}
            smoothness={3}
            material={handMaterial}
            castShadow
            receiveShadow
          />
          <mesh
            position={[-xSign * 0.036, 0.01, 0.012]}
            rotation={[0, 0, xSign * 0.45]}
            material={handMaterial}
            castShadow
          >
            <capsuleGeometry args={[0.012, 0.028, 6, 10]} />
          </mesh>
          {children}
        </group>
      </group>
    </group>
  );
}
