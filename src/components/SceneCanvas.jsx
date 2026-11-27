import { lazy, Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { Bloom, EffectComposer, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import { tokens } from '../tokens';
import { CameraRig } from '../rig/CameraRig';

const ArrivalScene = lazy(() => import('../scenes/arrival/ArrivalScene'));
const ConsultationScene = lazy(() => import('../scenes/consultation/ConsultationScene'));
const DiagnosisScene = lazy(() => import('../scenes/diagnosis/DiagnosisScene'));
const TheatreScene = lazy(() => import('../scenes/theatre/TheatreScene'));
const RecoveryScene = lazy(() => import('../scenes/recovery/RecoveryScene'));
const ContactScene = lazy(() => import('../scenes/contact/ContactScene'));

function KeyLightRig() {
  const lightRef = useRef();
  const targetRef = useRef();

  useEffect(() => {
    if (lightRef.current && targetRef.current) {
      lightRef.current.target = targetRef.current;
      targetRef.current.updateMatrixWorld();
    }
  }, []);

  useFrame(({ camera }) => {
    if (!lightRef.current || !targetRef.current) return;
    const focusZ = camera.position.z - 4.8;
    const [ox, oy, oz] = tokens.rendering.keyLightOffset;
    targetRef.current.position.set(0.6, 0, focusZ);
    targetRef.current.updateMatrixWorld();
    lightRef.current.position.set(0.6 + ox, oy, focusZ + oz);
  });

  return (
    <>
      <object3D ref={targetRef} position={[0.6, 0, -1]} />
      <directionalLight
        ref={lightRef}
        castShadow
        position={[
          0.6 + tokens.rendering.keyLightOffset[0],
          tokens.rendering.keyLightOffset[1],
          -1 + tokens.rendering.keyLightOffset[2],
        ]}
        intensity={tokens.rendering.keyLightIntensity}
        color={tokens.colors.lightWarm}
        shadow-mapSize={[tokens.rendering.shadowMapSize, tokens.rendering.shadowMapSize]}
        shadow-camera-near={1}
        shadow-camera-far={36}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-bias={tokens.rendering.shadowBias}
        shadow-normalBias={tokens.rendering.shadowNormalBias}
        shadow-radius={tokens.rendering.shadowRadius}
      />
    </>
  );
}

function ContinuousFloor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -28]} receiveShadow>
      <planeGeometry args={[84, 120]} />
      <meshStandardMaterial
        color={tokens.colors.clayFloor}
        roughness={0.92}
        metalness={0}
        envMapIntensity={0.86}
      />
    </mesh>
  );
}

export function SceneCanvas({ scrollProgressRef, onCanvasCreated }) {
  return (
    <div className="canvas-layer" aria-hidden="true">
      <Canvas
        shadows="soft"
        dpr={[tokens.rendering.dprMin, tokens.rendering.dprMax]}
        camera={{
          fov: tokens.rendering.fov,
          near: tokens.rendering.near,
          far: tokens.rendering.far,
          position: tokens.scenes[0].cameraPoints[0],
        }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.NeutralToneMapping,
          toneMappingExposure: tokens.rendering.toneMappingExposure,
        }}
        onCreated={({ gl }) => {
          onCanvasCreated?.(gl);
        }}
      >
        <color attach="background" args={[tokens.sceneTints.arrival]} />
        <fog
          attach="fog"
          args={[tokens.sceneTints.arrival, tokens.rendering.fogNear, tokens.rendering.fogFar]}
        />

        {/* Single Poly Haven studio HDRI for clean clay IBL and bright soft shadows */}
        <Environment
          files={tokens.rendering.hdriPath}
          environmentIntensity={tokens.rendering.envIntensity}
        />

        {/* Single soft-shadow key light tracking the active corridor bay */}
        <KeyLightRig />

        <CameraRig scrollProgressRef={scrollProgressRef} />
        <ContinuousFloor />

        <Suspense fallback={null}>
          <ArrivalScene />
          <ConsultationScene />
          <DiagnosisScene />
          <TheatreScene />
          <RecoveryScene />
          <ContactScene />
        </Suspense>

        <EffectComposer multisampling={4}>
          <Bloom
            mipmapBlur
            luminanceThreshold={tokens.rendering.bloomThreshold}
            luminanceSmoothing={tokens.rendering.bloomSmoothing}
            intensity={tokens.rendering.bloomIntensity}
          />
          <Noise opacity={tokens.rendering.grainOpacity} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
