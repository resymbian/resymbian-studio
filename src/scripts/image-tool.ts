import { parseGIF, decompressFrames } from 'gifuct-js';
import { GIFEncoder, quantize, applyPalette } from 'gifenc';
import { DEVICES, type Device } from '../data/devices';

type AnimatedFrame = { canvas: HTMLCanvasElement; delay: number };
type LoadedImage = {
  kind: 'static' | 'animated';
  width: number;
  height: number;
  fileName: string;
  bitmap?: ImageBitmap;
  frames?: AnimatedFrame[];
};

type Format = 'png' | 'jpeg' | 'gif';

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Falta #${id}`);
  return el as T;
};

const dropzone = $<HTMLDivElement>('dropzone');
const fileInput = $<HTMLInputElement>('file-input');
const demoBtn = $<HTMLButtonElement>('demo-btn');
const fileInfo = $<HTMLDivElement>('file-info');

const canvas = $<HTMLCanvasElement>('preview-canvas');
const ctx = canvas.getContext('2d')!;
const canvasDims = $<HTMLSpanElement>('canvas-dims');

const zoomSlider = $<HTMLInputElement>('zoom');
const zoomValue = $<HTMLSpanElement>('zoom-value');
const zoomOutBtn = $<HTMLButtonElement>('zoom-out');
const zoomInBtn = $<HTMLButtonElement>('zoom-in');
const fitCoverBtn = $<HTMLButtonElement>('fit-cover');
const fitContainBtn = $<HTMLButtonElement>('fit-contain');
const resetCenterBtn = $<HTMLButtonElement>('reset-center');

const deviceFilter = $<HTMLInputElement>('device-filter');
const deviceSelect = $<HTMLSelectElement>('device-select');
const quickRes = $<HTMLDivElement>('quick-res');
const orientRadios = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="orient"]'));

const sourceSize = $<HTMLElement>('source-size');
const targetSize = $<HTMLElement>('target-size');
const animationInfo = $<HTMLElement>('animation-info');
const bgColorSelect = $<HTMLSelectElement>('bg-color');

const fmtRadios = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="fmt"]'));
const fmtGifRadio = $<HTMLInputElement>('fmt-gif');
const qualityRow = $<HTMLDivElement>('quality-row');
const qualityInput = $<HTMLInputElement>('quality');
const qualityValue = $<HTMLSpanElement>('quality-value');
const exportBtn = $<HTMLButtonElement>('export-btn');
const exportStatus = $<HTMLDivElement>('export-status');
const exportResult = $<HTMLDivElement>('export-result');
const resultName = $<HTMLElement>('result-name');
const resultSize = $<HTMLElement>('result-size');
const downloadLink = $<HTMLAnchorElement>('download-link');

let image: LoadedImage | null = null;
let targetW = 240;
let targetH = 320;
let zoom = 1;
let offsetX = 0;
let offsetY = 0;
let format: Format = 'png';
let frameIndex = 0;
let animTimer = 0;
let exporting = false;
let lastUrl: string | null = null;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function bytesFmt(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function slug(name: string) {
  return name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'imagen';
}

function coverScale() {
  if (!image) return 1;
  return Math.max(targetW / image.width, targetH / image.height);
}

function containScale() {
  if (!image) return 1;
  return Math.min(targetW / image.width, targetH / image.height);
}

function currentScale() {
  return coverScale() * zoom;
}

function updateTarget(w: number, h: number) {
  targetW = w;
  targetH = h;
  canvas.width = targetW;
  canvas.height = targetH;
  // Escalar visualmente pantallas muy pequeñas para manipularlas cómodo sin cambiar los píxeles reales
  canvas.style.width = `${targetW < 220 ? targetW * 2 : targetW}px`;
  canvasDims.textContent = `${targetW} × ${targetH}`;
  targetSize.textContent = `${targetW} × ${targetH} px`;
  draw();
}

function applyOrientation(baseW: number, baseH: number) {
  const orient = orientRadios.find((r) => r.checked)?.value ?? 'portrait';
  const min = Math.min(baseW, baseH);
  const max = Math.max(baseW, baseH);
  if (baseW === baseH) {
    updateTarget(baseW, baseH);
  } else if (orient === 'portrait') {
    updateTarget(min, max);
  } else {
    updateTarget(max, min);
  }
}

function setDevice(device: Device) {
  deviceSelect.value = device.model;
  const isLandscape = device.width > device.height;
  for (const r of orientRadios) {
    r.checked = r.value === (isLandscape ? 'landscape' : 'portrait');
  }
  updateTarget(device.width, device.height);
}

function drawFrameTo(targetCtx: CanvasRenderingContext2D, source: CanvasImageSource) {
  const bg = bgColorSelect.value;
  targetCtx.clearRect(0, 0, targetW, targetH);
  if (bg !== 'transparent') {
    targetCtx.fillStyle = bg;
    targetCtx.fillRect(0, 0, targetW, targetH);
  }
  if (!image) return;

  const scale = currentScale();
  const drawW = image.width * scale;
  const drawH = image.height * scale;
  const x = (targetW - drawW) / 2 + offsetX;
  const y = (targetH - drawH) / 2 + offsetY;

  targetCtx.imageSmoothingEnabled = true;
  targetCtx.imageSmoothingQuality = 'high';
  targetCtx.drawImage(source, x, y, drawW, drawH);
}

function draw() {
  if (!image) {
    ctx.fillStyle = '#222222';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.fillStyle = '#cccccc';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Load an image', targetW / 2, targetH / 2);
    return;
  }
  const src = image.kind === 'animated' && image.frames ? image.frames[frameIndex].canvas : image.bitmap!;
  drawFrameTo(ctx, src);
}

function stopAnim() {
  if (animTimer) {
    window.clearTimeout(animTimer);
    animTimer = 0;
  }
}

function startAnim() {
  stopAnim();
  if (!image || image.kind !== 'animated' || !image.frames || image.frames.length <= 1) return;
  const tick = () => {
    if (!image || image.kind !== 'animated' || !image.frames) return;
    frameIndex = (frameIndex + 1) % image.frames.length;
    draw();
    const delay = Math.max(20, image.frames[frameIndex].delay || 100);
    animTimer = window.setTimeout(tick, delay);
  };
  const delay = Math.max(20, image.frames[0].delay || 100);
  animTimer = window.setTimeout(tick, delay);
}

function setZoom(nextZoom: number) {
  zoom = clamp(nextZoom, 0.2, 6);
  zoomSlider.value = String(zoom);
  zoomValue.textContent = `${zoom.toFixed(2)}×`;
  draw();
}

function resetView(mode: 'cover' | 'contain' | 'center') {
  if (!image) return;
  offsetX = 0;
  offsetY = 0;
  if (mode === 'cover') {
    setZoom(1);
  } else if (mode === 'contain') {
    setZoom(containScale() / coverScale());
  } else {
    draw();
  }
}

async function decodeAnimatedGif(buffer: ArrayBuffer): Promise<AnimatedFrame[] | null> {
  try {
    const gif = parseGIF(buffer);
    const rawFrames = decompressFrames(gif, true);
    if (rawFrames.length <= 1) return null;

    const fullW = gif.lsd.width;
    const fullH = gif.lsd.height;
    const comp = document.createElement('canvas');
    comp.width = fullW;
    comp.height = fullH;
    const compCtx = comp.getContext('2d')!;

    const patchCanvas = document.createElement('canvas');
    const patchCtx = patchCanvas.getContext('2d')!;

    const frames: AnimatedFrame[] = [];
    for (const f of rawFrames) {
      let prevImage: ImageData | null = null;
      if (f.disposalType === 3) {
        prevImage = compCtx.getImageData(0, 0, fullW, fullH);
      }

      patchCanvas.width = f.dims.width;
      patchCanvas.height = f.dims.height;
      const imgData = new ImageData(new Uint8ClampedArray(f.patch), f.dims.width, f.dims.height);
      patchCtx.putImageData(imgData, 0, 0);
      compCtx.drawImage(patchCanvas, f.dims.left, f.dims.top);

      const snapshot = document.createElement('canvas');
      snapshot.width = fullW;
      snapshot.height = fullH;
      snapshot.getContext('2d')!.drawImage(comp, 0, 0);

      frames.push({
        canvas: snapshot,
        delay: Math.max(20, f.delay || 100)
      });

      if (f.disposalType === 2) {
        compCtx.clearRect(f.dims.left, f.dims.top, f.dims.width, f.dims.height);
      } else if (f.disposalType === 3 && prevImage) {
        compCtx.putImageData(prevImage, 0, 0);
      }
    }
    return frames;
  } catch {
    return null;
  }
}

async function loadFile(file: File) {
  stopAnim();
  exportResult.classList.add('hidden');
  exportStatus.textContent = '';

  const isGif = file.type === 'image/gif' || file.name.toLowerCase().endsWith('.gif');
  if (isGif) {
    const buf = await file.arrayBuffer();
    const frames = await decodeAnimatedGif(buf);
    if (frames && frames.length > 1) {
      image = {
        kind: 'animated',
        width: frames[0].canvas.width,
        height: frames[0].canvas.height,
        fileName: file.name,
        frames
      };
      frameIndex = 0;
      fileInfo.textContent = `${file.name} (${bytesFmt(file.size)}) · Animated GIF (${frames.length} frames)`;
      sourceSize.textContent = `${image.width} × ${image.height} px`;
      animationInfo.textContent = `Animated GIF (${frames.length} frames)`;
      fmtGifRadio.checked = true;
      setFormat('gif');
      exportBtn.disabled = false;
      resetView('cover');
      startAnim();
      return;
    }
  }

  const bitmap = await createImageBitmap(file);
  image = {
    kind: 'static',
    width: bitmap.width,
    height: bitmap.height,
    fileName: file.name,
    bitmap
  };
  fileInfo.textContent = `${file.name} (${bytesFmt(file.size)})`;
  sourceSize.textContent = `${image.width} × ${image.height} px`;
  animationInfo.textContent = 'Static image';
  if (format === 'gif') {
    fmtRadios[0].checked = true;
    setFormat('png');
  }
  exportBtn.disabled = false;
  resetView('cover');
}

function setFormat(next: Format) {
  format = next;
  qualityRow.classList.toggle('hidden', format !== 'jpeg');
}

/* ---------- Events ---------- */

dropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropzone.classList.add('drag');
});
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag'));
dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('drag');
  const f = e.dataTransfer?.files?.[0];
  if (f) void loadFile(f);
});

fileInput.addEventListener('change', () => {
  const f = fileInput.files?.[0];
  if (f) void loadFile(f);
});

window.addEventListener('paste', (e) => {
  const item = Array.from(e.clipboardData?.items ?? []).find((i) => i.type.startsWith('image/'));
  const f = item?.getAsFile();
  if (f) void loadFile(f);
});

demoBtn.addEventListener('click', async () => {
  const c = document.createElement('canvas');
  c.width = 800;
  c.height = 600;
  const g = c.getContext('2d')!;
  g.fillStyle = '#1b4f72';
  g.fillRect(0, 0, 800, 600);
  g.fillStyle = '#f4d03f';
  g.beginPath();
  g.arc(400, 260, 120, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#ffffff';
  g.font = 'bold 42px sans-serif';
  g.textAlign = 'center';
  g.fillText('NOKIA S60', 400, 460);
  const blob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), 'image/png'));
  void loadFile(new File([blob], 'sample-s60.png', { type: 'image/png' }));
});

// Pan by dragging on canvas
let dragging = false;
let startX = 0;
let startY = 0;
let origOffsetX = 0;
let origOffsetY = 0;

canvas.addEventListener('pointerdown', (e) => {
  if (!image) return;
  dragging = true;
  startX = e.clientX;
  startY = e.clientY;
  origOffsetX = offsetX;
  origOffsetY = offsetY;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const rect = canvas.getBoundingClientRect();
  const ratioX = canvas.width / rect.width;
  const ratioY = canvas.height / rect.height;
  offsetX = origOffsetX + (e.clientX - startX) * ratioX;
  offsetY = origOffsetY + (e.clientY - startY) * ratioY;
  draw();
});

canvas.addEventListener('pointerup', (e) => {
  dragging = false;
  if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
});
canvas.addEventListener('pointercancel', () => {
  dragging = false;
});

canvas.addEventListener(
  'wheel',
  (e) => {
    if (!image) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.08 : 0.92;
    setZoom(zoom * factor);
  },
  { passive: false }
);

zoomSlider.addEventListener('input', () => setZoom(Number(zoomSlider.value)));
zoomOutBtn.addEventListener('click', () => setZoom(zoom - 0.1));
zoomInBtn.addEventListener('click', () => setZoom(zoom + 0.1));
fitCoverBtn.addEventListener('click', () => resetView('cover'));
fitContainBtn.addEventListener('click', () => resetView('contain'));
resetCenterBtn.addEventListener('click', () => resetView('center'));
bgColorSelect.addEventListener('change', draw);

deviceFilter.addEventListener('input', () => {
  const q = deviceFilter.value.trim().toLowerCase();
  const options = Array.from(deviceSelect.options);
  let firstVisible: HTMLOptionElement | null = null;
  for (const opt of options) {
    const match = !q || opt.text.toLowerCase().includes(q);
    opt.hidden = !match;
    if (match && !firstVisible) firstVisible = opt;
  }
  if (firstVisible && deviceSelect.selectedOptions[0]?.hidden) {
    deviceSelect.value = firstVisible.value;
    deviceSelect.dispatchEvent(new Event('change'));
  }
});

deviceSelect.addEventListener('change', () => {
  const dev = DEVICES.find((d) => d.model === deviceSelect.value);
  if (dev) setDevice(dev);
});

quickRes.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-w]');
  if (!btn) return;
  const w = Number(btn.dataset.w);
  const h = Number(btn.dataset.h);
  const isLandscape = w > h;
  for (const r of orientRadios) {
    r.checked = r.value === (isLandscape ? 'landscape' : 'portrait');
  }
  updateTarget(w, h);
});

for (const r of orientRadios) {
  r.addEventListener('change', () => applyOrientation(targetW, targetH));
}

for (const r of fmtRadios) {
  r.addEventListener('change', () => {
    if (r.checked) setFormat(r.value as Format);
  });
}

qualityInput.addEventListener('input', () => {
  qualityValue.textContent = `${qualityInput.value}%`;
});

exportBtn.addEventListener('click', async () => {
  if (!image || exporting) return;
  exporting = true;
  exportBtn.disabled = true;
  exportResult.classList.add('hidden');
  exportStatus.textContent = 'Processing...';

  try {
    let blob: Blob;
    let ext = format === 'jpeg' ? 'jpg' : format;

    if (format === 'gif') {
      const frames =
        image.kind === 'animated' && image.frames
          ? image.frames
          : [{ canvas: image.bitmap!, delay: 100 }];
      const off = document.createElement('canvas');
      off.width = targetW;
      off.height = targetH;
      const offCtx = off.getContext('2d', { willReadFrequently: true })!;
      const gif = GIFEncoder();

      for (let i = 0; i < frames.length; i++) {
        drawFrameTo(offCtx, frames[i].canvas);
        const rgba = offCtx.getImageData(0, 0, targetW, targetH).data;
        const palette = quantize(rgba, 256);
        const index = applyPalette(rgba, palette);
        gif.writeFrame(index, targetW, targetH, {
          palette,
          delay: frames[i].delay
        });
        if (i % 5 === 0) {
          exportStatus.textContent = `Encoding GIF: ${i + 1}/${frames.length}...`;
          await new Promise((r) => setTimeout(r, 0));
        }
      }
      gif.finish();
      blob = new Blob([gif.bytes() as unknown as BlobPart], { type: 'image/gif' });
    } else {
      const off = document.createElement('canvas');
      off.width = targetW;
      off.height = targetH;
      const offCtx = off.getContext('2d')!;
      const src = image.kind === 'animated' && image.frames ? image.frames[frameIndex].canvas : image.bitmap!;
      drawFrameTo(offCtx, src);
      const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
      const q = format === 'jpeg' ? Number(qualityInput.value) / 100 : undefined;
      blob = await new Promise<Blob>((res, rej) =>
        off.toBlob((b) => (b ? res(b) : rej(new Error('Error al generar imagen'))), mime, q)
      );
    }

    if (lastUrl) URL.revokeObjectURL(lastUrl);
    lastUrl = URL.createObjectURL(blob);
    const filename = `${slug(image.fileName)}-${targetW}x${targetH}.${ext}`;
    resultName.textContent = filename;
    resultSize.textContent = bytesFmt(blob.size);
    downloadLink.href = lastUrl;
    downloadLink.download = filename;
    exportResult.classList.remove('hidden');
    exportStatus.textContent = '';
    downloadLink.click();
  } catch (err) {
    console.error(err);
    exportStatus.textContent = 'Failed to export image.';
  } finally {
    exporting = false;
    exportBtn.disabled = !image;
  }
});

/* ---------- Init from URL params ---------- */
const params = new URLSearchParams(window.location.search);
const paramModel = params.get('modelo');
const paramRes = params.get('res');
if (paramModel) {
  const found = DEVICES.find((d) => d.model.toLowerCase() === paramModel.toLowerCase());
  if (found) setDevice(found);
} else if (paramRes) {
  const m = paramRes.match(/^(\d+)x(\d+)$/i);
  if (m) updateTarget(Number(m[1]), Number(m[2]));
} else {
  const n95 = DEVICES.find((d) => d.model === 'Nokia N95');
  if (n95) setDevice(n95);
}
