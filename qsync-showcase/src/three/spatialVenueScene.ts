import * as THREE from 'three';
import { disposeObjectTree } from './assetLoader';
import { createOptimizedWebGLRenderer } from './renderer';

export interface LabelProjection {
  id: string;
  label: string; // Max 2 words
  x: number; // px relative to container
  y: number;
  visible: boolean;
  active: boolean;
}

export interface SpatialSceneController {
  setProgress: (p: number) => void;
  setReducedMotion: (r: boolean) => void;
  dispose: () => void;
}

/**
 * Modular procedural F&B diorama.
 * Each assembly is returned as its own named THREE.Group so real `.glb` assets
 * can be swapped in one part at a time later without touching camera/signal logic.
 */
function createDiningTableGroup(): {
  group: THREE.Group;
  phoneScreenMat: THREE.MeshBasicMaterial;
  handGroup: THREE.Group;
  phoneWorldAnchor: THREE.Vector3;
} {
  const group = new THREE.Group();
  group.name = 'table-assembly';
  group.position.set(-3.1, 0, 1.3);

  // Table top (warm matte oak)
  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.1, 0.1, 36),
    new THREE.MeshStandardMaterial({ color: '#C8B094', roughness: 0.82, metalness: 0.04 })
  );
  top.position.y = 0.82;
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  // Pedestal & foot
  const leg = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.12, 0.82, 20),
    new THREE.MeshStandardMaterial({ color: '#2B2926', roughness: 0.5, metalness: 0.5 })
  );
  leg.position.y = 0.41;
  group.add(leg);

  const foot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.54, 0.06, 24),
    new THREE.MeshStandardMaterial({ color: '#2B2926', roughness: 0.5, metalness: 0.45 })
  );
  foot.position.y = 0.03;
  group.add(foot);

  // Espresso cup anchor
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.11, 0.2, 20),
    new THREE.MeshStandardMaterial({ color: '#F6F4EF', roughness: 0.55 })
  );
  cup.position.set(-0.46, 0.97, -0.26);
  cup.castShadow = true;
  group.add(cup);

  // Smartphone
  const phoneBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.04, 0.78),
    new THREE.MeshStandardMaterial({ color: '#141413', roughness: 0.3, metalness: 0.7 })
  );
  phoneBody.position.set(0.24, 0.9, 0.16);
  phoneBody.rotation.y = -0.35;
  phoneBody.castShadow = true;
  group.add(phoneBody);

  const phoneScreenMat = new THREE.MeshBasicMaterial({ color: '#D8D4CB' });
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.7), phoneScreenMat);
  phoneScreen.rotation.x = -Math.PI / 2;
  phoneScreen.position.set(0.24, 0.922, 0.16);
  phoneScreen.rotation.z = -0.35;
  group.add(phoneScreen);

  // Minimalist stylized hand (descends to tap phone at 0–18%)
  const handGroup = new THREE.Group();
  handGroup.name = 'stylized-hand';
  handGroup.position.set(0.36, 1.48, 0.32);

  const palmMat = new THREE.MeshStandardMaterial({ color: '#E2C4A8', roughness: 0.78 });
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.42), palmMat);
  palm.rotation.set(0.32, -0.35, 0.08);
  palm.castShadow = true;
  handGroup.add(palm);

  const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.36, 16), palmMat);
  finger.position.set(-0.1, -0.16, -0.14);
  finger.rotation.set(0.75, -0.35, 0.1);
  handGroup.add(finger);

  group.add(handGroup);

  const phoneWorldAnchor = new THREE.Vector3(-2.86, 0.96, 1.46);
  return { group, phoneScreenMat, handGroup, phoneWorldAnchor };
}

function createApWifiGroup(): { group: THREE.Group; ledMat: THREE.MeshBasicMaterial; anchor: THREE.Vector3 } {
  const group = new THREE.Group();
  group.name = 'ap-wifi-assembly';
  group.position.set(-1.3, 2.55, -0.35);

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.5, 0.14, 32),
    new THREE.MeshStandardMaterial({ color: '#FAF9F6', roughness: 0.35, metalness: 0.1 })
  );
  body.castShadow = true;
  group.add(body);

  const ledMat = new THREE.MeshBasicMaterial({ color: '#A8A49B' });
  const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 12, 40), ledMat);
  ledRing.rotation.x = Math.PI / 2;
  ledRing.position.y = -0.075;
  group.add(ledRing);

  return { group, ledMat, anchor: new THREE.Vector3(-1.3, 2.48, -0.35) };
}

function createGatewayGroup(): {
  group: THREE.Group;
  gatewayLedMat: THREE.MeshBasicMaterial;
  mailLedMat: THREE.MeshBasicMaterial;
  gatewayAnchor: THREE.Vector3;
  mailAnchor: THREE.Vector3;
} {
  const group = new THREE.Group();
  group.name = 'gateway-mail-assembly';

  // Pedestal shelf for Switch/Gateway
  const shelf = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.08, 1.0),
    new THREE.MeshStandardMaterial({ color: '#DDD8CD', roughness: 0.7 })
  );
  shelf.position.set(0.25, 1.25, -1.65);
  shelf.receiveShadow = true;
  group.add(shelf);

  const gwBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.24, 0.56),
    new THREE.MeshStandardMaterial({ color: '#1F1F1D', roughness: 0.35, metalness: 0.65 })
  );
  gwBox.position.set(-0.08, 1.42, -1.65);
  gwBox.castShadow = true;
  group.add(gwBox);

  const gatewayLedMat = new THREE.MeshBasicMaterial({ color: '#78756E' });
  const gwLed = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.04), gatewayLedMat);
  gwLed.position.set(-0.08, 1.43, -1.36);
  group.add(gwLed);

  // Secondary parallel MAIL backup node
  const mailBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.2, 0.46),
    new THREE.MeshStandardMaterial({ color: '#0F6A62', roughness: 0.35, metalness: 0.3 })
  );
  mailBox.position.set(0.72, 1.4, -1.65);
  mailBox.castShadow = true;
  group.add(mailBox);

  const mailLedMat = new THREE.MeshBasicMaterial({ color: '#7BC2B9' });
  const mailLed = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 14), mailLedMat);
  mailLed.position.set(0.72, 1.54, -1.52);
  group.add(mailLed);

  return {
    group,
    gatewayLedMat,
    mailLedMat,
    gatewayAnchor: new THREE.Vector3(-0.08, 1.44, -1.65),
    mailAnchor: new THREE.Vector3(0.72, 1.44, -1.65),
  };
}

function createKitchenGroup(): {
  group: THREE.Group;
  kdsScreenMat: THREE.MeshBasicMaterial;
  receiptMesh: THREE.Mesh;
  kdsAnchor: THREE.Vector3;
  printerAnchor: THREE.Vector3;
} {
  const group = new THREE.Group();
  group.name = 'kitchen-assembly';

  // Kitchen counter
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.9, 1.0),
    new THREE.MeshStandardMaterial({ color: '#E3DFD6', roughness: 0.72 })
  );
  counter.position.set(2.55, 0.45, -1.25);
  counter.castShadow = true;
  counter.receiveShadow = true;
  group.add(counter);

  // KDS display stand
  const kdsFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.72, 0.08),
    new THREE.MeshStandardMaterial({ color: '#141413', roughness: 0.35, metalness: 0.65 })
  );
  kdsFrame.position.set(2.1, 1.38, -1.35);
  kdsFrame.rotation.y = -0.25;
  kdsFrame.castShadow = true;
  group.add(kdsFrame);

  const kdsScreenMat = new THREE.MeshBasicMaterial({ color: '#D8D4CB' });
  const kdsScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.6), kdsScreenMat);
  kdsScreen.position.set(2.1, 1.38, -1.305);
  kdsScreen.rotation.y = -0.25;
  group.add(kdsScreen);

  const kdsStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.14, 0.18, 16),
    new THREE.MeshStandardMaterial({ color: '#2B2926', roughness: 0.5 })
  );
  kdsStand.position.set(2.1, 0.98, -1.36);
  group.add(kdsStand);

  // Thermal printer
  const printerBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.34, 0.52),
    new THREE.MeshStandardMaterial({ color: '#F6F4EF', roughness: 0.42 })
  );
  printerBody.position.set(3.22, 1.07, -1.15);
  printerBody.castShadow = true;
  group.add(printerBody);

  const receiptMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.5),
    new THREE.MeshBasicMaterial({ color: '#FFFFFF', side: THREE.DoubleSide })
  );
  receiptMesh.position.set(3.22, 1.18, -1.15);
  receiptMesh.rotation.x = -0.15;
  receiptMesh.scale.y = 0.05;
  group.add(receiptMesh);

  return {
    group,
    kdsScreenMat,
    receiptMesh,
    kdsAnchor: new THREE.Vector3(2.1, 1.38, -1.3),
    printerAnchor: new THREE.Vector3(3.22, 1.24, -1.15),
  };
}

function createCashierGroup(): {
  group: THREE.Group;
  qrStandMat: THREE.MeshBasicMaterial;
  anchor: THREE.Vector3;
} {
  const group = new THREE.Group();
  group.name = 'cashier-assembly';

  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.92, 0.95),
    new THREE.MeshStandardMaterial({ color: '#C8B094', roughness: 0.78 })
  );
  desk.position.set(2.25, 0.46, 1.55);
  desk.castShadow = true;
  desk.receiveShadow = true;
  group.add(desk);

  const posBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.48, 0.08),
    new THREE.MeshStandardMaterial({ color: '#141413', roughness: 0.35, metalness: 0.6 })
  );
  posBase.position.set(2.55, 1.2, 1.55);
  posBase.rotation.y = -0.45;
  posBase.castShadow = true;
  group.add(posBase);

  const qrStandMat = new THREE.MeshBasicMaterial({ color: '#DDD8CD' });
  const qrStand = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.05), qrStandMat);
  qrStand.position.set(1.72, 1.2, 1.62);
  qrStand.rotation.y = -0.22;
  qrStand.castShadow = true;
  group.add(qrStand);

  return {
    group,
    qrStandMat,
    anchor: new THREE.Vector3(1.72, 1.22, 1.62),
  };
}

function buildSignalRoute(points: THREE.Vector3[], color: string): {
  curve: THREE.CatmullRomCurve3;
  line: THREE.Line;
  lineMat: THREE.LineBasicMaterial;
  pulse: THREE.Mesh;
} {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(42));
  const lineMat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.28,
  });
  const line = new THREE.Line(geo, lineMat);
  const pulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 16, 16),
    new THREE.MeshBasicMaterial({ color })
  );
  pulse.visible = false;
  return { curve, line, lineMat, pulse };
}

export function mountSpatialVenueScene(
  container: HTMLElement,
  onLabelsUpdate: (labels: LabelProjection[]) => void,
  onError?: () => void
): SpatialSceneController {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = createOptimizedWebGLRenderer(container);
  } catch {
    onError?.();
    return { setProgress: () => {}, setReducedMotion: () => {}, dispose: () => {} };
  }

  const scene = new THREE.Scene();

  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
  camera.position.set(-2.5, 4.8, 8.8);

  // Soft Editorial Daylight Lighting
  scene.add(new THREE.AmbientLight('#F6F4EF', 1.15));
  const sun = new THREE.DirectionalLight('#FFFDF8', 1.6);
  sun.position.set(5, 11, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -6.5;
  sun.shadow.camera.right = 6.5;
  sun.shadow.camera.top = 5.5;
  sun.shadow.camera.bottom = -5.5;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const rim = new THREE.DirectionalLight('#B8D8D4', 0.55);
  rim.position.set(-6, 4, -5);
  scene.add(rim);

  // Diorama Floor Plinth
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.24, 6.2),
    new THREE.MeshStandardMaterial({ color: '#EDE9E0', roughness: 0.9, metalness: 0.02 })
  );
  floor.position.set(0.1, -0.12, 0.1);
  floor.receiveShadow = true;
  scene.add(floor);

  // Subtle floor grid lines
  const grid = new THREE.GridHelper(9.2, 14, '#D6D1C6', '#E1DCD2');
  grid.position.set(0.1, 0.008, 0.1);
  scene.add(grid);

  // Modular Assemblies (swap points for future .glb assets)
  const table = createDiningTableGroup();
  const ap = createApWifiGroup();
  const gw = createGatewayGroup();
  const kitchen = createKitchenGroup();
  const cashier = createCashierGroup();

  scene.add(table.group, ap.group, gw.group, kitchen.group, cashier.group);

  // Signal Routes
  const rPhoneToAp = buildSignalRoute(
    [
      table.phoneWorldAnchor.clone(),
      new THREE.Vector3(-2.1, 2.05, 0.65),
      ap.anchor.clone(),
    ],
    '#0F6A62'
  );
  const rApToGw = buildSignalRoute(
    [ap.anchor.clone(), new THREE.Vector3(-0.7, 2.15, -1.05), gw.gatewayAnchor.clone()],
    '#0F6A62'
  );
  const rGwToMail = buildSignalRoute(
    [gw.gatewayAnchor.clone(), new THREE.Vector3(0.32, 1.82, -1.5), gw.mailAnchor.clone()],
    '#C46A2B'
  );
  const rGwToKds = buildSignalRoute(
    [gw.gatewayAnchor.clone(), new THREE.Vector3(1.1, 1.72, -1.45), kitchen.kdsAnchor.clone()],
    '#0F6A62'
  );
  const rMailToPrinter = buildSignalRoute(
    [gw.mailAnchor.clone(), new THREE.Vector3(2.05, 1.75, -1.35), kitchen.printerAnchor.clone()],
    '#C46A2B'
  );
  const rKdsToCashier = buildSignalRoute(
    [kitchen.kdsAnchor.clone(), new THREE.Vector3(1.9, 1.65, 0.3), cashier.anchor.clone()],
    '#0F6A62'
  );

  const routes = [rPhoneToAp, rApToGw, rGwToMail, rGwToKds, rMailToPrinter, rKdsToCashier];
  routes.forEach((r) => {
    scene.add(r.line);
    scene.add(r.pulse);
  });

  // Short HTML labels (strictly <= 2 words each)
  const labelSpecs = [
    { id: 'table', label: 'Bàn khách', pos: new THREE.Vector3(-3.1, 1.65, 1.3), range: [0, 0.36] },
    { id: 'ap', label: 'AP Wi-Fi', pos: new THREE.Vector3(-1.3, 2.95, -0.35), range: [0.16, 0.5] },
    { id: 'gw', label: 'Switch/GW', pos: new THREE.Vector3(-0.08, 1.92, -1.65), range: [0.34, 0.62] },
    { id: 'mail', label: 'Nhánh MAIL', pos: new THREE.Vector3(0.72, 1.92, -1.65), range: [0.34, 0.72] },
    { id: 'kds', label: 'KDS bếp', pos: new THREE.Vector3(2.1, 2.02, -1.35), range: [0.54, 0.85] },
    { id: 'printer', label: 'Máy in', pos: new THREE.Vector3(3.22, 1.75, -1.15), range: [0.54, 0.85] },
    { id: 'cashier', label: 'Quầy QR', pos: new THREE.Vector3(1.72, 1.85, 1.62), range: [0.76, 1.01] },
  ];

  // Keyframe camera waypoints matching the 5 scroll acts
  const camKeys = [
    { p: 0.0, pos: new THREE.Vector3(-4.1, 2.95, 4.3), look: new THREE.Vector3(-2.9, 1.0, 1.25) },
    { p: 0.18, pos: new THREE.Vector3(-3.6, 3.35, 4.8), look: new THREE.Vector3(-2.1, 1.65, 0.45) },
    { p: 0.36, pos: new THREE.Vector3(-0.4, 3.65, 4.9), look: new THREE.Vector3(0.15, 1.5, -1.35) },
    { p: 0.55, pos: new THREE.Vector3(1.4, 3.45, 4.5), look: new THREE.Vector3(2.2, 1.25, -1.15) },
    { p: 0.78, pos: new THREE.Vector3(2.9, 3.0, 5.2), look: new THREE.Vector3(2.0, 1.05, 1.1) },
    { p: 1.0, pos: new THREE.Vector3(0.2, 4.9, 8.6), look: new THREE.Vector3(0.1, 0.9, 0.1) },
  ];

  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();
  const currentLook = new THREE.Vector3(-2.9, 1.0, 1.25);
  const projVec = new THREE.Vector3();

  let targetProgress = 0;
  let progress = 0;
  let reducedMotion = false;
  let rafId = 0;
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

  const sampleCamera = (p: number) => {
    for (let i = 0; i < camKeys.length - 1; i++) {
      const a = camKeys[i];
      const b = camKeys[i + 1];
      if (p >= a.p && p <= b.p) {
        const t = (p - a.p) / (b.p - a.p);
        const smooth = t * t * (3 - 2 * t);
        desiredPos.lerpVectors(a.pos, b.pos, smooth);
        desiredLook.lerpVectors(a.look, b.look, smooth);
        return;
      }
    }
    desiredPos.copy(camKeys[camKeys.length - 1].pos);
    desiredLook.copy(camKeys[camKeys.length - 1].look);
  };

  const animate = (now: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);

    const lerp = reducedMotion ? 1 : 0.085;
    progress += (targetProgress - progress) * lerp;
    const t = now * 0.001;

    // 1. Camera choreography
    sampleCamera(progress);
    camera.position.lerp(desiredPos, lerp);
    currentLook.lerp(desiredLook, lerp);
    camera.lookAt(currentLook);

    // 2. Act 1 (0–18%): Hand taps phone
    const tapWindow = Math.min(1, Math.max(0, progress / 0.14));
    const tapBounce = Math.sin(tapWindow * Math.PI);
    table.handGroup.position.y = 1.52 - tapBounce * 0.34;
    table.phoneScreenMat.color.set(progress > 0.08 ? '#0F6A62' : '#D8D4CB');

    // 3. Act 2 (18–36%): Phone -> AP Wi-Fi signal
    ap.ledMat.color.set(progress >= 0.16 ? '#0F6A62' : '#A8A49B');
    const s1 = progress >= 0.16 && progress <= 0.42;
    rPhoneToAp.lineMat.opacity = s1 ? 0.9 : 0.2;
    rPhoneToAp.pulse.visible = s1;
    if (s1) rPhoneToAp.pulse.position.copy(rPhoneToAp.curve.getPoint((t * 0.85) % 1));

    // 4. Act 3 (36–55%): AP -> Gateway & MAIL parallel branch
    gw.gatewayLedMat.color.set(progress >= 0.34 ? '#0F6A62' : '#78756E');
    gw.mailLedMat.color.set(progress >= 0.38 ? '#E07A38' : '#7BC2B9');
    const s2 = progress >= 0.32 && progress <= 0.6;
    rApToGw.lineMat.opacity = s2 ? 0.9 : 0.2;
    rApToGw.pulse.visible = s2;
    if (s2) rApToGw.pulse.position.copy(rApToGw.curve.getPoint((t * 0.9) % 1));

    rGwToMail.lineMat.opacity = s2 ? 0.95 : 0.2;
    rGwToMail.pulse.visible = s2;
    if (s2) rGwToMail.pulse.position.copy(rGwToMail.curve.getPoint(((t * 0.9) + 0.35) % 1));

    // 5. Act 4 (55–78%): Split to KDS & Thermal Printer
    const s3 = progress >= 0.52 && progress <= 0.82;
    kitchen.kdsScreenMat.color.set(progress >= 0.55 ? '#0F6A62' : '#D8D4CB');
    rGwToKds.lineMat.opacity = s3 ? 0.9 : 0.2;
    rGwToKds.pulse.visible = s3;
    if (s3) rGwToKds.pulse.position.copy(rGwToKds.curve.getPoint((t * 0.85) % 1));

    rMailToPrinter.lineMat.opacity = s3 ? 0.92 : 0.2;
    rMailToPrinter.pulse.visible = s3;
    if (s3) rMailToPrinter.pulse.position.copy(rMailToPrinter.curve.getPoint(((t * 0.85) + 0.4) % 1));

    // Receipt slides up from thermal printer during Act 4–5
    const receiptAmt = Math.min(1, Math.max(0, (progress - 0.58) / 0.16));
    kitchen.receiptMesh.scale.y = 0.05 + receiptAmt * 0.95;
    kitchen.receiptMesh.position.y = 1.2 + receiptAmt * 0.18;

    // 6. Act 5 (78–100%): Cashier Counter & QR stand
    const s4 = progress >= 0.76;
    cashier.qrStandMat.color.set(s4 ? '#0F6A62' : '#DDD8CD');
    rKdsToCashier.lineMat.opacity = s4 ? 0.9 : 0.2;
    rKdsToCashier.pulse.visible = s4;
    if (s4) rKdsToCashier.pulse.position.copy(rKdsToCashier.curve.getPoint((t * 0.8) % 1));

    renderer.render(scene, camera);

    // Project 3D anchor points to crisp HTML labels (<= 2 words)
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    const projected: LabelProjection[] = labelSpecs.map((spec) => {
      projVec.copy(spec.pos).project(camera);
      const visible = projVec.z >= -1 && projVec.z <= 1;
      return {
        id: spec.id,
        label: spec.label,
        x: (projVec.x * 0.5 + 0.5) * cw,
        y: (-projVec.y * 0.5 + 0.5) * ch,
        visible,
        active: progress >= spec.range[0] && progress <= spec.range[1],
      };
    });
    onLabelsUpdate(projected);
  };

  rafId = requestAnimationFrame(animate);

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

