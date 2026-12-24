import * as THREE from 'three';
import { disposeObjectTree } from './assetLoader';
import { createOptimizedWebGLRenderer } from './renderer';

export interface AmbientSceneController {
  setProgress: (p: number) => void;
  setReducedMotion: (r: boolean) => void;
  dispose: () => void;
}

/**
 * Ultra-light sculptural 3D accent for Editorial Light (#F6F4EF) backdrop.
 * Only 3 torus rings (~3 draw calls), DPR <= 2, full dispose, auto 2D fallback on error.
 */
export function mountAmbientLightScene(
  container: HTMLElement,
  onError?: () => void
): AmbientSceneController {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = createOptimizedWebGLRenderer(container);
    renderer.shadowMap.enabled = false;
  } catch {
    onError?.();
    return {
      setProgress: () => {},
      setReducedMotion: () => {},
      dispose: () => {},
    };
  }

  const scene = new THREE.Scene();
  const w = Math.max(container.clientWidth, 1);
  const h = Math.max(container.clientHeight, 1);
  const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 30);
  camera.position.set(0, 0, 7.2);

  const group = new THREE.Group();
  scene.add(group);

  const ringSpecs = [
    { radius: 2.35, tube: 0.012, color: '#0F6A62', opacity: 0.22 },
    { radius: 2.95, tube: 0.008, color: '#141413', opacity: 0.1 },
    { radius: 3.55, tube: 0.007, color: '#0F6A62', opacity: 0.09 },
  ];

  const rings: THREE.Mesh[] = [];
  ringSpecs.forEach((spec, i) => {
    const geo = new THREE.TorusGeometry(spec.radius, spec.tube, 12, 96);
    const mat = new THREE.MeshBasicMaterial({
      color: spec.color,
      transparent: true,
      opacity: spec.opacity,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = 0.5 + i * 0.22;
    mesh.rotation.y = -0.35 + i * 0.18;
    group.add(mesh);
    rings.push(mesh);
  });

  let targetProgress = 0;
  let currentProgress = 0;
  let reducedMotion = false;
  let rafId = 0;
  let disposed = false;

  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return;
    const nw = Math.max(container.clientWidth, 1);
    const nh = Math.max(container.clientHeight, 1);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh, false);
  });
  resizeObserver.observe(container);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    onError?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);

  const loop = (now: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(loop);

    currentProgress += (targetProgress - currentProgress) * (reducedMotion ? 1 : 0.08);
    const t = reducedMotion ? 0 : now * 0.00025;

    rings.forEach((ring, i) => {
      ring.rotation.z = t * (i % 2 === 0 ? 1 : -0.7) + currentProgress * (1.2 + i * 0.45);
      ring.rotation.x = 0.52 + i * 0.2 + currentProgress * 0.6;
    });

    group.scale.setScalar(1 + Math.sin(currentProgress * Math.PI) * 0.08);
    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(loop);

  return {
    setProgress: (p: number) => {
      targetProgress = Math.max(0, Math.min(1, p));
    },
    setReducedMotion: (r: boolean) => {
      reducedMotion = r;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      disposeObjectTree(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}

