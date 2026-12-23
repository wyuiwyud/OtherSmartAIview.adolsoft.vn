import * as THREE from 'three';
import { disposeObjectTree } from './assetLoader';
import { createAbstractMenuCardTexture } from './proceduralTextures';
import { createOptimizedWebGLRenderer } from './renderer';

export interface ScrollySceneController {
  setActiveLayer: (layerIndex: 0 | 1 | 2) => void;
  setReducedMotion: (reduced: boolean) => void;
  dispose: () => void;
}

export function mountScrollyScene(
  container: HTMLElement,
  onError?: () => void
): ScrollySceneController {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = createOptimizedWebGLRenderer(container);
  } catch {
    onError?.();
    return {
      setActiveLayer: () => {},
      setReducedMotion: () => {},
      dispose: () => {},
    };
  }

  const scene = new THREE.Scene();
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
  camera.position.set(0, 2.2, 6.2);
  camera.lookAt(0, 0.4, 0);

  scene.add(new THREE.AmbientLight('#CBD5E1', 0.72));
  const key = new THREE.DirectionalLight('#F8FAFC', 1.85);
  key.position.set(4, 7, 5);
  scene.add(key);

  const rim = new THREE.PointLight('#38BDF8', 7, 14, 2);
  rim.position.set(-3, 2.5, 2);
  scene.add(rim);

  const root = new THREE.Group();
  scene.add(root);

  // Layer 1: Wi-Fi Node (exploded shell stack)
  const wifiBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.05, 0.18, 40),
    new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.35, metalness: 0.75 })
  );
  wifiBase.position.y = -0.35;
  root.add(wifiBase);

  const pcbPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.76, 0.06, 32),
    new THREE.MeshStandardMaterial({ color: '#0D9488', roughness: 0.45, metalness: 0.5 })
  );
  pcbPlate.position.y = -0.2;
  root.add(pcbPlate);

  const wifiLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.94, 0.14, 40),
    new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.28, metalness: 0.68 })
  );
  wifiLid.position.y = -0.05;
  root.add(wifiLid);

  const wifiGlow = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.025, 12, 48),
    new THREE.MeshBasicMaterial({ color: '#2DD4BF' })
  );
  wifiGlow.rotation.x = Math.PI / 2;
  wifiGlow.position.y = 0.04;
  root.add(wifiGlow);

  // Layer 2: Floating Digital Menu Board frame
  const boardGroup = new THREE.Group();
  boardGroup.position.set(0, 1.0, 0);
  root.add(boardGroup);

  const boardFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.48, 0.1),
    new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.32, metalness: 0.78 })
  );
  boardGroup.add(boardFrame);

  const screenTex = createAbstractMenuCardTexture();
  const boardScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 1.28),
    new THREE.MeshBasicMaterial({ map: screenTex, color: '#E2E8F0' })
  );
  boardScreen.position.z = 0.056;
  boardGroup.add(boardScreen);

  // Layer 3: MAIL parallel nodes (KDS, Staff Phone, Zalo Fallback)
  const nodesGroup = new THREE.Group();
  root.add(nodesGroup);

  const nodePositions = [
    new THREE.Vector3(-1.9, 0.15, 0.9), // KDS
    new THREE.Vector3(1.9, 0.15, 0.9),  // Staff Web fallback
    new THREE.Vector3(0, 1.95, -0.6),   // Zalo Bot fallback
  ];
  const nodeColors = ['#14B8A6', '#38BDF8', '#F59E0B'];

  const nodeMeshes: THREE.Mesh[] = [];
  nodePositions.forEach((pos, idx) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.56, 0.14),
      new THREE.MeshStandardMaterial({
        color: '#0F172A',
        emissive: nodeColors[idx],
        emissiveIntensity: 0.38,
        roughness: 0.3,
        metalness: 0.7,
      })
    );
    mesh.position.copy(pos);
    nodesGroup.add(mesh);
    nodeMeshes.push(mesh);

    // Connecting line to center Wi-Fi base
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -0.1, 0),
      pos,
    ]);
    const lineMat = new THREE.LineBasicMaterial({
      color: nodeColors[idx],
      transparent: true,
      opacity: 0.55,
    });
    const line = new THREE.Line(lineGeo, lineMat);
    nodesGroup.add(line);
  });

  // Animated signal beads traveling along MAIL fallback routes
  const signalBeads: Array<{ mesh: THREE.Mesh; target: THREE.Vector3; offset: number }> = [];
  nodePositions.forEach((pos, idx) => {
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 16, 16),
      new THREE.MeshBasicMaterial({ color: nodeColors[idx] })
    );
    nodesGroup.add(bead);
    signalBeads.push({ mesh: bead, target: pos, offset: idx * 0.33 });
  });

  let activeLayer: 0 | 1 | 2 = 0;
  let reducedMotion = false;
  let rafId = 0;
  let lastTime = performance.now();
  let disposed = false;

  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return;
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  });
  resizeObserver.observe(container);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    onError?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);

  const animate = (now: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const lerp = reducedMotion ? 1 : Math.min(5 * dt, 1);
    const t = now * 0.001;

    // Layer-specific exploded separation & focus
    const lidTargetY = activeLayer === 0 ? 0.36 : -0.05;
    const pcbTargetY = activeLayer === 0 ? 0.08 : -0.2;
    wifiLid.position.y += (lidTargetY - wifiLid.position.y) * lerp;
    pcbPlate.position.y += (pcbTargetY - pcbPlate.position.y) * lerp;
    wifiGlow.position.y = wifiLid.position.y + 0.095;

    // Board rises and turns toward camera in Layer 2
    const boardScale = activeLayer === 1 ? 1.18 : activeLayer === 2 ? 0.85 : 0.72;
    const boardY = activeLayer === 1 ? 0.95 : activeLayer === 2 ? 1.25 : 1.45;
    boardGroup.scale.setScalar(boardGroup.scale.x + (boardScale - boardGroup.scale.x) * lerp);
    boardGroup.position.y += (boardY - boardGroup.position.y) * lerp;

    // Nodes fan out in Layer 3
    const nodeScale = activeLayer === 2 ? 1.15 : 0.55;
    nodesGroup.scale.setScalar(nodesGroup.scale.x + (nodeScale - nodesGroup.scale.x) * lerp);

    // Subtle rotation for editorial depth
    const targetRotY = activeLayer === 0 ? -0.35 : activeLayer === 1 ? 0.14 : -0.06;
    root.rotation.y += (targetRotY - root.rotation.y) * lerp;

    const targetCamZ = activeLayer === 0 ? 5.2 : activeLayer === 1 ? 5.6 : 6.4;
    camera.position.z += (targetCamZ - camera.position.z) * lerp;
    camera.lookAt(0, activeLayer === 0 ? 0.1 : 0.7, 0);

    // Signal beads moving from Wi-Fi node to MAIL parallel channels
    for (const bead of signalBeads) {
      const p = reducedMotion ? 0.55 : (t * 0.65 + bead.offset) % 1;
      bead.mesh.position.lerpVectors(new THREE.Vector3(0, -0.1, 0), bead.target, p);
      bead.mesh.visible = activeLayer === 2;
    }

    nodeMeshes.forEach((m, idx) => {
      if (!reducedMotion && activeLayer === 2) {
        m.rotation.y = Math.sin(t * 1.4 + idx) * 0.25;
      }
    });

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(animate);

  return {
    setActiveLayer: (layerIndex) => {
      activeLayer = layerIndex;
    },
    setReducedMotion: (reduced) => {
      reducedMotion = reduced;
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

