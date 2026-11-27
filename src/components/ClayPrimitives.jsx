import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { tokens } from '../tokens';

export function ClayBlock({
  args = [1, 1, 1],
  radius = 0.08,
  smoothness = 4,
  color = tokens.colors.clayWhite,
  roughness = 0.84,
  castShadow = true,
  receiveShadow = true,
  ...props
}) {
  return (
    <RoundedBox
      args={args}
      radius={radius}
      smoothness={smoothness}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      {...props}
    >
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={0.02}
        envMapIntensity={0.9}
      />
    </RoundedBox>
  );
}

export function ClayArch({
  outerWidth = 3.2,
  outerHeight = 3.8,
  thickness = 0.36,
  depth = 0.42,
  color = tokens.colors.clayWhite,
  ...props
}) {
  const geometry = useMemo(() => {
    const outerRadius = outerWidth / 2;
    const innerRadius = Math.max(0.2, outerRadius - thickness);
    const straightHeight = Math.max(0.2, outerHeight - outerRadius);

    const shape = new THREE.Shape();
    shape.moveTo(-outerRadius, 0);
    shape.lineTo(-outerRadius, straightHeight);
    shape.absarc(0, straightHeight, outerRadius, Math.PI, 0, true);
    shape.lineTo(outerRadius, 0);
    shape.lineTo(innerRadius, 0);
    shape.lineTo(innerRadius, straightHeight);
    shape.absarc(0, straightHeight, innerRadius, 0, Math.PI, false);
    shape.lineTo(-innerRadius, 0);
    shape.closePath();

    const extrude = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 4,
      curveSegments: 32,
    });
    extrude.translate(0, 0, -depth / 2);
    extrude.computeVertexNormals();
    return extrude;
  }, [outerWidth, outerHeight, thickness, depth]);

  return (
    <mesh geometry={geometry} castShadow receiveShadow {...props}>
      <meshStandardMaterial
        color={color}
        roughness={0.85}
        metalness={0.02}
        envMapIntensity={0.9}
      />
    </mesh>
  );
}

export function ClayPortalThreshold({
  position = [0, 0, 0],
  outerColor = tokens.colors.clayWhite,
  innerColor = tokens.colors.clayTealSoft,
  width = 4.2,
  height = 4.45,
}) {
  return (
    <group position={position}>
      <ClayArch
        outerWidth={width}
        outerHeight={height}
        thickness={0.46}
        depth={0.55}
        color={outerColor}
      />
      <ClayArch
        outerWidth={width - 0.82}
        outerHeight={height - 0.46}
        thickness={0.14}
        depth={0.62}
        position={[0, 0, -0.02]}
        color={innerColor}
      />
    </group>
  );
}

export function ClayPlanter({
  position = [0, 0, 0],
  scale = 1,
  potColor = tokens.colors.clayWhite,
  foliagePrimary = tokens.colors.clayTeal,
  foliageSecondary = tokens.colors.aquaMint,
  foliageAccent = tokens.colors.clayTealDeep,
}) {
  const crownRef = useRef();

  useFrame((state) => {
    if (crownRef.current) {
      const t = state.clock.elapsedTime;
      crownRef.current.rotation.z = Math.sin(t * 0.9) * 0.035;
      crownRef.current.rotation.x = Math.cos(t * 0.7) * 0.025;
    }
  });

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.2, 0.56, 28]} />
        <meshStandardMaterial color={potColor} roughness={0.78} metalness={0.02} envMapIntensity={0.94} />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.032, 0.045, 0.56, 14]} />
        <meshStandardMaterial color={foliageAccent} roughness={0.86} metalness={0.02} />
      </mesh>
      <group ref={crownRef} position={[0, 0.8, 0]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.28, 22, 22]} />
          <meshStandardMaterial color={foliagePrimary} roughness={0.82} metalness={0.02} envMapIntensity={0.9} />
        </mesh>
        <mesh position={[-0.17, 0.14, 0.1]} castShadow receiveShadow>
          <sphereGeometry args={[0.19, 18, 18]} />
          <meshStandardMaterial color={foliageSecondary} roughness={0.82} metalness={0.02} envMapIntensity={0.9} />
        </mesh>
        <mesh position={[0.16, 0.38, -0.06]} castShadow receiveShadow>
          <sphereGeometry args={[0.17, 18, 18]} />
          <meshStandardMaterial color={foliageAccent} roughness={0.82} metalness={0.02} envMapIntensity={0.9} />
        </mesh>
      </group>
    </group>
  );
}

export function ClayChair({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  shellColor = tokens.colors.clayWhite,
  cushionColor = tokens.colors.clayTealSoft,
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Central pedestal + foot */}
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.26, 0.06, 24]} />
        <meshStandardMaterial color={shellColor} roughness={0.82} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.045, 0.055, 0.36, 16]} />
        <meshStandardMaterial color={tokens.colors.clayTealDeep} roughness={0.78} metalness={0.02} />
      </mesh>
      {/* Seat & rounded backrest */}
      <ClayBlock
        args={[0.56, 0.1, 0.52]}
        radius={0.045}
        position={[0, 0.44, 0]}
        color={cushionColor}
      />
      <ClayBlock
        args={[0.56, 0.44, 0.1]}
        radius={0.045}
        position={[0, 0.68, -0.21]}
        rotation={[-0.1, 0, 0]}
        color={shellColor}
      />
    </group>
  );
}

export function CurvedReceptionDesk({
  radius = 1.7,
  arcAngle = Math.PI * 0.56,
  height = 1.02,
  thickness = 0.46,
  ...props
}) {
  const { bodyGeo, topGeo, stripGeo } = useMemo(() => {
    const createArcBand = (rInner, rOuter, h, bevel = 0.03) => {
      const start = -arcAngle / 2;
      const end = arcAngle / 2;
      const shape = new THREE.Shape();
      shape.absarc(0, 0, rOuter, start, end, false);
      shape.absarc(0, 0, rInner, end, start, true);
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: h,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 4,
        curveSegments: 36,
      });
      geo.rotateX(-Math.PI / 2);
      geo.computeVertexNormals();
      return geo;
    };

    const rInner = radius - thickness / 2;
    const rOuter = radius + thickness / 2;
    return {
      bodyGeo: createArcBand(rInner, rOuter, height - 0.1, 0.03),
      topGeo: createArcBand(rInner - 0.04, rOuter + 0.05, 0.09, 0.025),
      stripGeo: createArcBand(rOuter + 0.005, rOuter + 0.022, 0.028, 0.005),
    };
  }, [radius, arcAngle, height, thickness]);

  return (
    <group {...props}>
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={tokens.colors.clayTeal}
          roughness={0.8}
          metalness={0.02}
          envMapIntensity={0.94}
        />
      </mesh>
      <mesh geometry={topGeo} position={[0, height - 0.08, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          color={tokens.colors.clayWhite}
          roughness={0.75}
          metalness={0.02}
          envMapIntensity={0.96}
        />
      </mesh>
      <mesh geometry={stripGeo} position={[0, 0.16, 0]}>
        <meshStandardMaterial
          color={tokens.colors.aqua}
          emissive={tokens.colors.aqua}
          emissiveIntensity={1.45}
          toneMapped={false}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}
