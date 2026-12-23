import * as THREE from 'three';

/**
 * Generates compact 512x512 procedural textures (well under 2048px limit)
 * with zero detailed text baked onto 3D surfaces.
 */
export function createMatteWoodTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#2A231E';
    ctx.fillRect(0, 0, size, size);

    // Subtle organic wood grain streaks
    for (let i = 0; i < 160; i++) {
      const y = (i / 160) * size;
      const alpha = 0.04 + (i % 7) * 0.012;
      ctx.strokeStyle = i % 2 === 0 ? `rgba(18, 14, 11, ${alpha})` : `rgba(88, 70, 56, ${alpha})`;
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= size; x += 64) {
        const wave = Math.sin((x / size) * Math.PI * 2 + i * 0.35) * 4;
        ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createAbstractMenuCardTexture(): THREE.CanvasTexture {
  // Pure abstract geometric layout — NO readable text baked into 3D texture
  const width = 256;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep slate screen base
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(1, '#09111F');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Teal header band
    ctx.fillStyle = '#0D9488';
    ctx.fillRect(20, 30, 88, 14);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.fillRect(20, 56, 160, 10);

    // Minimal menu item card skeletons (blocks only, no small text)
    const rowY = [104, 188, 272, 356];
    rowY.forEach((y, idx) => {
      ctx.fillStyle = 'rgba(30, 41, 59, 0.92)';
      roundRect(ctx, 20, y, width - 40, 68, 14);
      ctx.fill();

      // Abstract thumbnail block
      ctx.fillStyle = idx % 2 === 0 ? '#14B8A6' : '#38BDF8';
      ctx.globalAlpha = 0.25;
      roundRect(ctx, 32, y + 12, 44, 44, 10);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Abstract lines
      ctx.fillStyle = '#E2E8F0';
      roundRect(ctx, 88, y + 18, 92, 9, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      roundRect(ctx, 88, y + 36, 62, 7, 3);
      ctx.fill();
    });

    // Bottom CTA pill
    ctx.fillStyle = '#14B8A6';
    roundRect(ctx, 24, 444, width - 48, 40, 20);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

