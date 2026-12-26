import { normalizeDriveImageUrl } from './media';

export interface SealExportOptions {
  size: number;
  maskable?: boolean;
  fullBg?: boolean;
  logoUrl?: string;
}

const CARDINAL_DOT_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

async function ensureBengaliSerifFontLoaded(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.race([
      Promise.all([
        document.fonts.ready,
        document.fonts.load("700 120px 'Noto Serif Bengali'"),
      ]),
      new Promise<void>((resolve) => window.setTimeout(resolve, 2500)),
    ]);
  } catch {
    // fallback gracefully if font API is restricted
  }
}

function loadCorsImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/**
 * Renders the finalized Royal 'শু' (রাজকীয় ‘শু’) circular seal directly to an HTML5 Canvas
 * after awaiting 'Noto Serif Bengali' webfont readiness so PNG exports stay razor-sharp.
 * - For maskable / apple-touch icons, fills full-bleed #8B1E2D and scales the seal comfortably
 *   inside the central 78% safe zone so Android launchers never clip the antique-gold ring.
 */
export async function renderRoyalSealCanvas(
  options: SealExportOptions
): Promise<HTMLCanvasElement> {
  await ensureBengaliSerifFontLoaded();

  const { size, maskable = false, fullBg = false, logoUrl } = options;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, size, size);

  if (maskable || fullBg) {
    ctx.fillStyle = '#8B1E2D';
    ctx.fillRect(0, 0, size, size);
  }

  const cx = size / 2;
  const cy = size / 2;
  const s = (size / 120) * (maskable ? 0.78 : 1.0);

  // Radial Sindoor Maroon circular backdrop
  const grad = ctx.createRadialGradient(
    cx,
    cy - 12 * s,
    4 * s,
    cx,
    cy,
    58 * s
  );
  grad.addColorStop(0, '#9E2536');
  grad.addColorStop(0.68, '#8B1E2D');
  grad.addColorStop(1, '#6A1420');

  ctx.beginPath();
  ctx.arc(cx, cy, 58 * s, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Symmetric antique-gold concentric outer ring
  ctx.beginPath();
  ctx.arc(cx, cy, 54.5 * s, 0, Math.PI * 2);
  ctx.strokeStyle = '#C89B3C';
  ctx.lineWidth = 2.4 * s;
  ctx.stroke();

  // Subtle dotted alpana ring (50 crisp beads)
  const numBeads = 50;
  for (let k = 0; k < numBeads; k += 1) {
    const angle = (Math.PI * 2 * k) / numBeads;
    const bx = cx + 49.5 * s * Math.cos(angle);
    const by = cy + 49.5 * s * Math.sin(angle);
    ctx.beginPath();
    ctx.arc(bx, by, 0.78 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#E5C169';
    ctx.fill();
  }

  // Cardinal & diagonal decorative alpana dots
  for (const deg of CARDINAL_DOT_ANGLES) {
    const rad = (deg * Math.PI) / 180;
    const dx = cx + 54.5 * s * Math.cos(rad);
    const dy = cy + 54.5 * s * Math.sin(rad);
    const isCardinal = deg % 90 === 0;
    ctx.beginPath();
    ctx.arc(dx, dy, (isCardinal ? 2.7 : 1.7) * s, 0, Math.PI * 2);
    ctx.fillStyle = isCardinal ? '#E5C169' : '#C89B3C';
    ctx.fill();
  }

  // Fine inner hairline circle
  ctx.beginPath();
  ctx.arc(cx, cy, 43.5 * s, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(229, 193, 105, 0.75)';
  ctx.lineWidth = 1.0 * s;
  ctx.stroke();

  // Optional custom Logo_URL clipped inside inner circle; otherwise draw Royal 'শু' monogram
  let drewCustom = false;
  const normalizedLogo = normalizeDriveImageUrl(logoUrl || '');
  if (normalizedLogo) {
    const img = await loadCorsImage(normalizedLogo);
    if (img) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 42 * s, 0, Math.PI * 2);
      ctx.clip();
      const box = 84 * s;
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      let dw = box;
      let dh = box;
      if (aspect > 1) dw = box * aspect;
      else dh = box / aspect;
      ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
      ctx.restore();
      drewCustom = true;
    }
  }

  if (!drewCustom) {
    ctx.fillStyle = '#E5C169';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `700 ${Math.round(45 * s)}px "Noto Serif Bengali", Georgia, serif`;
    // Generous vertical placement so descending ু-kar stays comfortably inside inner ring
    ctx.fillText('শু', cx, cy + 9 * s);
  }

  return canvas;
}

export async function generateRoyalSealDataUrl(
  options: SealExportOptions
): Promise<string> {
  const canvas = await renderRoyalSealCanvas(options);
  return canvas.toDataURL('image/png');
}

export async function downloadRoyalSealPng(
  filename: string,
  options: SealExportOptions
): Promise<void> {
  const canvas = await renderRoyalSealCanvas(options);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export const PWA_ICON_PRESETS: Array<{
  filename: string;
  label: string;
  purpose: string;
  size: number;
  maskable: boolean;
  fullBg: boolean;
}> = [
  {
    filename: 'icon-192.png',
    label: '192×192 PNG',
    purpose: 'purpose: "any"',
    size: 192,
    maskable: false,
    fullBg: false,
  },
  {
    filename: 'icon-512.png',
    label: '512×512 PNG',
    purpose: 'purpose: "any"',
    size: 512,
    maskable: false,
    fullBg: false,
  },
  {
    filename: 'icon-512-maskable.png',
    label: '512×512 Maskable',
    purpose: 'purpose: "maskable" (78% safe)',
    size: 512,
    maskable: true,
    fullBg: true,
  },
  {
    filename: 'apple-touch-icon.png',
    label: '180×180 iOS Touch',
    purpose: 'apple-touch-icon',
    size: 180,
    maskable: true,
    fullBg: true,
  },
];

export async function downloadAllPwaIcons(logoUrl?: string): Promise<void> {
  for (const preset of PWA_ICON_PRESETS) {
    await downloadRoyalSealPng(preset.filename, {
      size: preset.size,
      maskable: preset.maskable,
      fullBg: preset.fullBg,
      logoUrl,
    });
    await new Promise((r) => window.setTimeout(r, 260));
  }
}
