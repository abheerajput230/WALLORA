import type {
  MakeYourWallAdminRules,
  WallBackgroundState,
  WallCanvasFrameItem,
} from '@/types/makeYourWall';
import { getRelativeCanvasWidthPct } from '@/utils/makeYourWallStore';

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawCoverCropped(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  zoom: number = 1,
  panXPct: number = 50,
  panYPct: number = 50
) {
  const imgRatio = img.width / img.height;
  const targetRatio = dw / dh;

  let drawW = dw * zoom;
  let drawH = dh * zoom;
  if (imgRatio > targetRatio) {
    drawH = dh * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = dw * zoom;
    drawH = drawW / imgRatio;
  }

  const maxOffsetX = Math.max(0, drawW - dw);
  const maxOffsetY = Math.max(0, drawH - dh);
  const ox = dx - maxOffsetX * (panXPct / 100);
  const oy = dy - maxOffsetY * (panYPct / 100);

  ctx.drawImage(img, ox, oy, drawW, drawH);
}

/**
 * Exports clean high-res PNG or JPG of the completed Make Your Wall design without UI handles.
 */
export async function exportWallDesignImage(
  background: WallBackgroundState,
  frames: WallCanvasFrameItem[],
  rules: MakeYourWallAdminRules,
  format: 'png' | 'jpeg' = 'png'
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1000; // Clean 16:10 canvas proportion
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  // 1. Background
  ctx.fillStyle = background.solidColorHex || '#F5F3EF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (background.imageUrl) {
    try {
      const bgImg = await loadImageElement(background.imageUrl);
      drawCoverCropped(
        ctx,
        bgImg,
        0,
        0,
        canvas.width,
        canvas.height,
        (background.zoomPct || 100) / 100,
        background.panXPct ?? 50,
        background.panYPct ?? 50
      );
    } catch {
      // fallback silently to clean wall color if remote CORS blocks external template
    }
  } else {
    // Subtle plaster gradient
    const grad = ctx.createRadialGradient(500, 220, 80, 800, 500, 950);
    grad.addColorStop(0, 'rgba(255,255,255,0.45)');
    grad.addColorStop(1, 'rgba(220,212,200,0.2)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // 2. Render frames sorted by layer zIndex
  const sorted = [...frames].sort((a, b) => a.zIndex - b.zIndex);

  for (const frame of sorted) {
    const baseW = (getRelativeCanvasWidthPct(frame.sizeLabel) / 100) * canvas.width;
    const w = baseW * frame.scaleMultiplier;
    const h = w / frame.aspectRatio;
    const cx = (frame.xPct / 100) * canvas.width;
    const cy = (frame.yPct / 100) * canvas.height;

    const colorObj =
      rules.frameColors.find((c) => c.id === frame.colorId) || rules.frameColors[0];
    const borderPx = Math.max(8, Math.round(w * 0.055));

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((frame.rotationDeg * Math.PI) / 180);

    // Subtle realistic wall drop shadow
    ctx.shadowColor = 'rgba(23, 23, 23, 0.34)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 6;
    ctx.shadowOffsetY = 14;

    // Outer moulding frame
    ctx.fillStyle = colorObj?.hex || '#171717';
    ctx.fillRect(-w / 2, -h / 2, w, h);

    // Clear shadow for artwork & inner bezel
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = colorObj?.innerHex || '#0A0A0A';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-w / 2, -h / 2, w, h);

    const artX = -w / 2 + borderPx;
    const artY = -h / 2 + borderPx;
    const artW = w - borderPx * 2;
    const artH = h - borderPx * 2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(artX, artY, artW, artH);
    ctx.clip();

    if (frame.withPoster && frame.artworkImage) {
      try {
        const artImg = await loadImageElement(frame.artworkImage);
        drawCoverCropped(ctx, artImg, artX, artY, artW, artH, 1, 50, 50);
      } catch {
        ctx.fillStyle = '#EAE4DA';
        ctx.fillRect(artX, artY, artW, artH);
      }
    } else {
      ctx.fillStyle = '#ECE7DF';
      ctx.fillRect(artX, artY, artW, artH);
    }

    // Subtle glass/acrylic sheen
    const sheen = ctx.createLinearGradient(artX, artY, artX + artW, artY + artH);
    sheen.addColorStop(0, frame.sheet === 'glass' ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)');
    sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(artX, artY, artW, artH);

    ctx.restore();
    ctx.restore();
  }

  return canvas.toDataURL(format === 'jpeg' ? 'image/jpeg' : 'image/png', 0.92);
}
