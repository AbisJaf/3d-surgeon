import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { tokens } from '../tokens';
import { buildCameraRigData, sampleTintColor } from './cameraPath';

export function CameraRig({ scrollProgressRef }) {
  const { camera, scene, pointer } = useThree();
  const { activeScenes, positionCurve, lookAtCurve } = useMemo(() => buildCameraRigData(), []);

  const smoothedProgress = useRef(0);
  const currentPos = useRef(new THREE.Vector3());
  const currentLookAt = useRef(new THREE.Vector3());
  const targetPos = useRef(new THREE.Vector3());
  const targetLookAt = useRef(new THREE.Vector3());
  const tintColor = useRef(new THREE.Color(tokens.colors.bg));
  const initialized = useRef(false);

  useEffect(() => {
    const startPos = positionCurve.getPointAt(0);
    const startLook = lookAtCurve.getPointAt(0);
    currentPos.current.copy(startPos);
    currentLookAt.current.copy(startLook);
    camera.position.copy(startPos);
    camera.lookAt(startLook);
    initialized.current = true;
  }, [camera, positionCurve, lookAtCurve]);

  useFrame((_, delta) => {
    if (!initialized.current) return;

    const dt = Math.min(delta, 0.05);
    const rawProgress = THREE.MathUtils.clamp(scrollProgressRef.current ?? 0, 0, 1);

    smoothedProgress.current = THREE.MathUtils.damp(
      smoothedProgress.current,
      rawProgress,
      tokens.motion.cameraDamp,
      dt
    );

    const t = THREE.MathUtils.clamp(smoothedProgress.current, 0, 1);
    positionCurve.getPointAt(t, targetPos.current);
    lookAtCurve.getPointAt(t, targetLookAt.current);

    targetPos.current.x += pointer.x * tokens.motion.parallaxX;
    targetPos.current.y += pointer.y * tokens.motion.parallaxY;

    currentPos.current.x = THREE.MathUtils.damp(currentPos.current.x, targetPos.current.x, tokens.motion.cameraDamp, dt);
    currentPos.current.y = THREE.MathUtils.damp(currentPos.current.y, targetPos.current.y, tokens.motion.cameraDamp, dt);
    currentPos.current.z = THREE.MathUtils.damp(currentPos.current.z, targetPos.current.z, tokens.motion.cameraDamp, dt);

    currentLookAt.current.x = THREE.MathUtils.damp(currentLookAt.current.x, targetLookAt.current.x, tokens.motion.cameraDamp, dt);
    currentLookAt.current.y = THREE.MathUtils.damp(currentLookAt.current.y, targetLookAt.current.y, tokens.motion.cameraDamp, dt);
    currentLookAt.current.z = THREE.MathUtils.damp(currentLookAt.current.z, targetLookAt.current.z, tokens.motion.cameraDamp, dt);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);

    sampleTintColor(t, activeScenes, tintColor.current);
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(tintColor.current);
    }
    if (scene.fog) {
      scene.fog.color.copy(tintColor.current);
    }
  });

  return null;
}
