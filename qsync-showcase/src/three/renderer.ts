import * as THREE from 'three';
import type { RendererInfo } from '../types';
import { ASSET_PIPELINE_CONFIG } from './assetLoader';

export async function probePreferredRenderer(): Promise<RendererInfo> {
  // Prefer WebGPU when present, then fall back cleanly to WebGL 2 / WebGL 1 / 2D poster
  const nav = navigator as Navigator & {
    gpu?: { requestAdapter: () => Promise<unknown | null> };
  };

  let hasWebGPU = false;
  if (typeof nav.gpu?.requestAdapter === 'function') {
    try {
      const adapter = await nav.gpu.requestAdapter();
      hasWebGPU = Boolean(adapter);
    } catch {
      hasWebGPU = false;
    }
  }

  try {
    const testCanvas = document.createElement('canvas');
    const gl2 = testCanvas.getContext('webgl2');
    if (gl2) {
      return hasWebGPU
        ? {
            mode: 'webgpu-detected-webgl2',
            label: 'WebGPU sẵn sàng · WebGL 2 active',
            detail: 'Trình duyệt hỗ trợ WebGPU; sử dụng WebGL 2 ổn định cho bản showcase hiện tại.',
          }
        : {
            mode: 'webgl2',
            label: 'WebGL 2',
            detail: 'Tự động fallback mượt từ WebGPU sang WebGL 2.',
          };
    }

    const gl1 = testCanvas.getContext('webgl');
    if (gl1) {
      return {
        mode: 'webgl1',
        label: 'WebGL 1',
        detail: 'Chế độ tương thích cho thiết bị cũ.',
      };
    }
  } catch {
    // Fall through to 2D poster fallback
  }

  return {
    mode: 'fallback-2d',
    label: 'Poster 2D',
    detail: 'Thiết bị không hỗ trợ tăng tốc 3D — chuyển sang giao diện 2D nhẹ.',
  };
}

export function createOptimizedWebGLRenderer(container: HTMLElement): THREE.WebGLRenderer {
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, ASSET_PIPELINE_CONFIG.maxDevicePixelRatio)
  );
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.setAttribute('aria-hidden', 'true');

  container.appendChild(renderer.domElement);
  return renderer;
}

