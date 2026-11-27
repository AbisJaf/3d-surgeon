import * as THREE from 'three';
import { tokens } from '../tokens';

export function getActiveScenes() {
  return tokens.scenes.filter((scene) => scene.enabled !== false && Array.isArray(scene.cameraPoints));
}

export function buildCameraRigData() {
  const activeScenes = getActiveScenes();
  const cameraVectors = [];
  const lookAtVectors = [];
  const sceneStops = [];

  activeScenes.forEach((scene, idx) => {
    const startIdx = cameraVectors.length;
    scene.cameraPoints.forEach((pt) => cameraVectors.push(new THREE.Vector3(...pt)));
    scene.lookAtPoints.forEach((pt) => lookAtVectors.push(new THREE.Vector3(...pt)));
    sceneStops.push({
      ...scene,
      order: idx,
      startIdx,
      endIdx: cameraVectors.length - 1,
      tintColor: new THREE.Color(scene.tint),
    });
  });

  const positionCurve = new THREE.CatmullRomCurve3(cameraVectors, false, 'catmullrom', 0.5);
  const lookAtCurve = new THREE.CatmullRomCurve3(lookAtVectors, false, 'catmullrom', 0.5);

  return {
    activeScenes: sceneStops,
    positionCurve,
    lookAtCurve,
  };
}

export function sampleTintColor(progress, sceneStops, outColor = new THREE.Color()) {
  if (!sceneStops.length) {
    return outColor.set(tokens.colors.bg);
  }
  if (sceneStops.length === 1) {
    return outColor.copy(sceneStops[0].tintColor);
  }

  const clamped = THREE.MathUtils.clamp(progress, 0, 1);
  const scaled = clamped * (sceneStops.length - 1);
  const indexA = Math.floor(scaled);
  const indexB = Math.min(indexA + 1, sceneStops.length - 1);
  const alpha = scaled - indexA;

  return outColor.copy(sceneStops[indexA].tintColor).lerp(sceneStops[indexB].tintColor, alpha);
}
