import type * as THREE from 'three';

/**
 * Modular asset swap configuration.
 * Khi có file `.glb` thật (nén Draco/Meshopt + texture KTX2 < 2048px),
 * đặt file vào `/public/models/` và bật `useGlbAssets: true`.
 */
export const ASSET_PIPELINE_CONFIG = {
  useGlbAssets: false,
  maxTextureSizePx: 1024, // Luôn < 2048px
  maxDevicePixelRatio: 2,
  mobileDrawCallBudget: 100,
  models: {
    table: '/models/qsync-table.glb',
    wifiNode: '/models/qsync-wifi-node.glb',
    phone: '/models/qsync-phone.glb',
    menuBoard: '/models/qsync-menu-board.glb',
  },
  decoders: {
    dracoPath: '/decoders/draco/',
    ktx2TranscoderPath: '/decoders/basis/',
  },
} as const;

export interface SwapReadyScenePart {
  group: THREE.Group;
  source: 'procedural' | 'glb';
  dispose: () => void;
}

export function disposeObjectTree(root: THREE.Object3D): void {
  const seenGeometries = new Set<THREE.BufferGeometry>();
  const seenMaterials = new Set<THREE.Material>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !seenGeometries.has(mesh.geometry)) {
      seenGeometries.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (seenMaterials.has(mat)) continue;
        seenMaterials.add(mat);
        for (const value of Object.values(mat)) {
          if (value && typeof value === 'object' && 'isTexture' in value) {
            (value as THREE.Texture).dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

