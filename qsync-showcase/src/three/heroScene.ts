import * as THREE from 'three';
import { disposeObjectTree } from './assetLoader';
import { createAbstractMenuCardTexture, createMatteWoodTexture } from './proceduralTextures';
import { createOptimizedWebGLRenderer } from './renderer';

export interface HeroSceneController {
  setActivated: (active: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  dispose: () => void;
}

export function mountHeroScene(
  container: HTMLElement,
  onFpsSample?: (fps: number) => void,
  onError?: () => void
): HeroSceneController {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = createOptimizedWebGLRenderer(container);
  } catch {
    onError?.();
    return {
      setActivated: () => {},
      setReducedMotion: () => {},
      dispose: () => {},
    };
  }

  const scene = new THREE.Scene();

  // Isometric-style 45° camera angle
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
  camera.position.set(5.4, 4.4, 5.4);
  camera.lookAt(0, 0.25, 0);

  // Studio Editorial lighting (3-point setup, low cost)
  const ambient = new THREE.AmbientLight('#CBD5E1', 0.62);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight('#F8FAFC', 2.05);
  keyLight.position.set(4.5, 8.2, 5.0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -4;
  keyLight.shadow.camera.right = 4;
  keyLight.shadow.camera.top = 4;
  keyLight.shadow.camera.bottom = -4;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimTeal = new THREE.PointLight('#14B8A6', 8, 12, 2);
  rimTeal.position.set(-2.5, 2.2, -1.8);
  scene.add(rimTeal);

  const fillCyan = new THREE.DirectionalLight('#38BDF8', 0.65);
  fillCyan.position.set(-5, 3, 4);
  scene.add(fillCyan);

  // Root group (for subtle mouse parallax)
  const stage = new THREE.Group();
  scene.add(stage);

  // 1. Matte wood / dark stone café table
  const woodTex = createMatteWoodTexture();
  const tableTopGeo = new THREE.CylinderGeometry(2.45, 2.38, 0.16, 48);
  const tableTopMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.78,
    metalness: 0.08,
  });
  const tableTop = new THREE.Mesh(tableTopGeo, tableTopMat);
  tableTop.position.y = -0.08;
  tableTop.receiveShadow = true;
  tableTop.castShadow = true;
  stage.add(tableTop);

  const rimGeo = new THREE.TorusGeometry(2.43, 0.028, 12, 64);
  const rimMat = new THREE.MeshStandardMaterial({
    color: '#334155',
    roughness: 0.35,
    metalness: 0.75,
  });
  const tableRim = new THREE.Mesh(rimGeo, rimMat);
  tableRim.rotation.x = Math.PI / 2;
  tableRim.position.y = -0.01;
  stage.add(tableRim);

  const pedestalGeo = new THREE.CylinderGeometry(0.18, 0.24, 1.4, 24);
  const pedestalMat = new THREE.MeshStandardMaterial({
    color: '#0F172A',
    roughness: 0.45,
    metalness: 0.65,
  });
  const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
  pedestal.position.y = -0.84;
  stage.add(pedestal);

  // 2. Central Q-SYNC Wi-Fi Node (minimal anodized cylinder)
  const nodeGroup = new THREE.Group();
  nodeGroup.position.set(0, 0.0, 0);
  stage.add(nodeGroup);

  const nodeBaseGeo = new THREE.CylinderGeometry(0.56, 0.62, 0.12, 40);
  const nodeBaseMat = new THREE.MeshStandardMaterial({
    color: '#0F172A',
    roughness: 0.35,
    metalness: 0.72,
  });
  const nodeBase = new THREE.Mesh(nodeBaseGeo, nodeBaseMat);
  nodeBase.position.y = 0.06;
  nodeBase.castShadow = true;
  nodeBase.receiveShadow = true;
  nodeGroup.add(nodeBase);

  const nodeCapGeo = new THREE.CylinderGeometry(0.5, 0.54, 0.08, 40);
  const nodeCapMat = new THREE.MeshStandardMaterial({
    color: '#1E293B',
    roughness: 0.28,
    metalness: 0.6,
  });
  const nodeCap = new THREE.Mesh(nodeCapGeo, nodeCapMat);
  nodeCap.position.y = 0.15;
  nodeGroup.add(nodeCap);

  const ledRingGeo = new THREE.TorusGeometry(0.32, 0.022, 12, 48);
  const ledRingMat = new THREE.MeshBasicMaterial({
    color: '#2DD4BF',
  });
  const ledRing = new THREE.Mesh(ledRingGeo, ledRingMat);
  ledRing.rotation.x = Math.PI / 2;
  ledRing.position.y = 0.195;
  nodeGroup.add(ledRing);

  // Expanding Wi-Fi light ripples
  const ripples: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }> = [];
  const rippleGeo = new THREE.RingGeometry(0.45, 0.495, 56);
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i === 2 ? '#38BDF8' : '#14B8A6',
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(rippleGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.012 + i * 0.002;
    stage.add(mesh);
    ripples.push({ mesh, mat, phase: i / 3 });
  }

  // 3. Minimal smartphone with sliding abstract E-Menu card
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(1.08, 0.055, 0.92);
  phoneGroup.rotation.set(0, -0.42, 0);
  stage.add(phoneGroup);

  const phoneBodyGeo = new THREE.BoxGeometry(0.76, 0.06, 1.48);
  const phoneBodyMat = new THREE.MeshStandardMaterial({
    color: '#0F172A',
    roughness: 0.25,
    metalness: 0.85,
  });
  const phoneBody = new THREE.Mesh(phoneBodyGeo, phoneBodyMat);
  phoneBody.castShadow = true;
  phoneBody.receiveShadow = true;
  phoneGroup.add(phoneBody);

  const menuTex = createAbstractMenuCardTexture();
  const screenGeo = new THREE.PlaneGeometry(0.68, 1.38);
  const screenMat = new THREE.MeshBasicMaterial({
    color: '#1E293B',
  });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.rotation.x = -Math.PI / 2;
  screen.position.y = 0.032;
  phoneGroup.add(screen);

  // Sliding E-Menu card (lifts smoothly above phone when hovered/activated)
  const cardGeo = new THREE.PlaneGeometry(0.66, 1.24);
  const cardMat = new THREE.MeshBasicMaterial({
    map: menuTex,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
  });
  const menuCard = new THREE.Mesh(cardGeo, cardMat);
  menuCard.rotation.x = -Math.PI / 2;
  menuCard.position.set(0, 0.04, 0.16);
  phoneGroup.add(menuCard);

  // 4. Matte ceramic espresso cup (editorial scale anchor)
  const cupGroup = new THREE.Group();
  cupGroup.position.set(-1.12, 0, 0.56);
  stage.add(cupGroup);

  const saucerGeo = new THREE.CylinderGeometry(0.46, 0.34, 0.05, 32);
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: '#E2E8F0',
    roughness: 0.65,
    metalness: 0.02,
  });
  const saucer = new THREE.Mesh(saucerGeo, ceramicMat);
  saucer.position.y = 0.025;
  saucer.receiveShadow = true;
  saucer.castShadow = true;
  cupGroup.add(saucer);

  const cupGeo = new THREE.CylinderGeometry(0.26, 0.22, 0.38, 28);
  const cup = new THREE.Mesh(cupGeo, ceramicMat);
  cup.position.y = 0.23;
  cup.castShadow = true;
  cupGroup.add(cup);

  const coffeeGeo = new THREE.CircleGeometry(0.23, 24);
  const coffeeMat = new THREE.MeshStandardMaterial({
    color: '#3B2418',
    roughness: 0.2,
    metalness: 0.05,
  });
  const coffee = new THREE.Mesh(coffeeGeo, coffeeMat);
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.422;
  cupGroup.add(coffee);

  // Interactive state
  let activated = false;
  let reducedMotion = false;
  let activationProgress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let rafId = 0;
  let lastTime = performance.now();
  let frameCount = 0;
  let fpsTimer = lastTime;
  let disposed = false;

  const onPointerMove = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };
  container.addEventListener('pointermove', onPointerMove, { passive: true });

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

  const renderLoop = (now: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(renderLoop);

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    // FPS counter sample every ~800ms
    frameCount++;
    if (now - fpsTimer >= 800) {
      const fps = Math.round((frameCount * 1000) / (now - fpsTimer));
      onFpsSample?.(fps);
      frameCount = 0;
      fpsTimer = now;
    }

    const targetActivation = activated ? 1 : 0;
    const lerpSpeed = reducedMotion ? 1 : 6 * dt;
    activationProgress += (targetActivation - activationProgress) * Math.min(lerpSpeed, 1);

    // Subtle table tilt on pointer
    if (!reducedMotion) {
      stage.rotation.y += (pointerX * 0.14 - stage.rotation.y) * Math.min(4 * dt, 1);
      stage.rotation.x += (pointerY * 0.06 - stage.rotation.x) * Math.min(4 * dt, 1);
    }

    // Ripple animation
    const elapsed = now * 0.001;
    for (const ripple of ripples) {
      const cycle = reducedMotion ? ripple.phase : (elapsed * (activated ? 0.55 : 0.32) + ripple.phase) % 1;
      const scale = 0.75 + cycle * 4.2;
      ripple.mesh.scale.set(scale, scale, 1);
      ripple.mat.opacity = (1 - cycle) * (activated ? 0.65 : 0.38);
    }

    // Phone screen wakes & E-Menu card slides up smoothly
    const glowColor = new THREE.Color('#0F172A').lerp(new THREE.Color('#14B8A6'), activationProgress * 0.55);
    screenMat.color.copy(glowColor);
    menuCard.position.y = 0.045 + activationProgress * 0.56;
    menuCard.position.z = 0.18 - activationProgress * 0.22;
    menuCard.rotation.x = -Math.PI / 2 + activationProgress * 0.72;
    cardMat.opacity = 0.34 + activationProgress * 0.66;

    // Slight floating pulse on phone when activated
    phoneGroup.position.y = 0.055 + activationProgress * 0.08;

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(renderLoop);

  return {
    setActivated: (active: boolean) => {
      activated = active;
    },
    setReducedMotion: (reduced: boolean) => {
      reducedMotion = reduced;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      disposeObjectTree(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}

