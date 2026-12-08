type AudioFormat = 'aac' | 'wav';
type SizeMode = 'approx' | 'strict';

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Falta #${id}`);
  return el as T;
};

const dropzone = $<HTMLDivElement>('audio-dropzone');
const fileInput = $<HTMLInputElement>('audio-input');
const audioInfo = $<HTMLDivElement>('audio-info');
const playerWrap = $<HTMLDivElement>('audio-player-wrap');
const audioPreview = $<HTMLAudioElement>('audio-preview');

const waveform = $<HTMLCanvasElement>('waveform');
const waveCtx = waveform.getContext('2d')!;
const trimStartInput = $<HTMLInputElement>('trim-start');
const trimEndInput = $<HTMLInputElement>('trim-end');
const trimDurationLabel = $<HTMLElement>('trim-duration');
const trim30sBtn = $<HTMLButtonElement>('trim-30s');
const trimAllBtn = $<HTMLButtonElement>('trim-all');
const trimPlayBtn = $<HTMLButtonElement>('trim-play');

const targetPresets = $<HTMLDivElement>('target-presets');
const customKB = $<HTMLInputElement>('custom-kb');
const fmtRadios = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="afmt"]'));
const sizeModeRadios = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="size-mode"]'));

const aacSettings = $<HTMLDivElement>('aac-settings');
const wavSettings = $<HTMLDivElement>('wav-settings');
const aacRate = $<HTMLSelectElement>('aac-rate');
const aacChannels = $<HTMLSelectElement>('aac-channels');
const aacBitrateLabel = $<HTMLElement>('aac-bitrate');
const aacBrowserNote = $<HTMLParagraphElement>('aac-browser-note');

const wavRate = $<HTMLSelectElement>('wav-rate');
const wavChannels = $<HTMLSelectElement>('wav-channels');
const wavBits = $<HTMLSelectElement>('wav-bits');
const wavAutoBtn = $<HTMLButtonElement>('wav-auto');

const estimateSize = $<HTMLElement>('estimate-size');
const exportBtn = $<HTMLButtonElement>('audio-export');
const statusEl = $<HTMLDivElement>('audio-status');
const resultBox = $<HTMLDivElement>('audio-result');
const resultName = $<HTMLElement>('audio-result-name');
const resultSize = $<HTMLElement>('audio-result-size');
const resultPlayer = $<HTMLAudioElement>('audio-result-player');
const downloadLink = $<HTMLAnchorElement>('audio-download');

const WAV_PRESETS: Array<{ rate: number; channels: 1 | 2; bits: 8 | 16 }> = [
  { rate: 44100, channels: 2, bits: 16 },
  { rate: 32000, channels: 2, bits: 16 },
  { rate: 22050, channels: 2, bits: 16 },
  { rate: 44100, channels: 1, bits: 16 },
  { rate: 32000, channels: 1, bits: 16 },
  { rate: 22050, channels: 1, bits: 16 },
  { rate: 16000, channels: 1, bits: 16 },
  { rate: 11025, channels: 1, bits: 16 },
  { rate: 8000, channels: 1, bits: 16 },
  { rate: 22050, channels: 1, bits: 8 },
  { rate: 16000, channels: 1, bits: 8 },
  { rate: 11025, channels: 1, bits: 8 },
  { rate: 8000, channels: 1, bits: 8 }
];

let sourceBuffer: AudioBuffer | null = null;
let sourceFile: File | null = null;
let sourceUrl: string | null = null;
let resultUrl: string | null = null;

let trimStart = 0;
let trimEnd = 0;
let targetKB = 250;
let format: AudioFormat = 'aac';
let sizeMode: SizeMode = 'approx';
let processing = false;

let playCtx: AudioContext | null = null;
let playNode: AudioBufferSourceNode | null = null;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function bytesFmt(bytes: number) {
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function slug(name: string) {
  return name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'audio';
}

function trimDur() {
  return Math.max(0.1, trimEnd - trimStart);
}

function calcAacBitrate() {
  if (!sourceBuffer) return 64;
  const dur = trimDur();
  const targetBits = targetKB * 1024 * 8 * 0.94;
  const rawKbps = Math.floor(targetBits / dur / 1000);
  return clamp(rawKbps, 16, 192);
}

function autoPickWav() {
  if (!sourceBuffer) return;
  const dur = trimDur();
  const maxBytes = targetKB * 1024;
  let picked = WAV_PRESETS[WAV_PRESETS.length - 1];
  for (const opt of WAV_PRESETS) {
    const est = 44 + dur * opt.rate * opt.channels * (opt.bits / 8);
    if (est <= maxBytes) {
      picked = opt;
      break;
    }
  }
  wavRate.value = String(picked.rate);
  wavChannels.value = String(picked.channels);
  wavBits.value = String(picked.bits);
  updateEstimates();
}

function updateEstimates() {
  if (!sourceBuffer) {
    aacBitrateLabel.textContent = '— kbps';
    estimateSize.textContent = '—';
    return;
  }
  const dur = trimDur();
  trimDurationLabel.textContent = `${dur.toFixed(1)} s`;

  if (format === 'aac') {
    const kbps = calcAacBitrate();
    aacBitrateLabel.textContent = `${kbps} kbps`;
    const estBytes = (kbps * 1000 * dur) / 8;
    const maxBytes = targetKB * 1024;
    if (sizeMode === 'strict' && estBytes > maxBytes) {
      estimateSize.textContent = `≤ ${bytesFmt(maxBytes)} (auto-trimmed)`;
    } else {
      estimateSize.textContent = `~${bytesFmt(estBytes)}`;
    }
  } else {
    const rate = Number(wavRate.value);
    const ch = Number(wavChannels.value);
    const bits = Number(wavBits.value);
    const estBytes = 44 + dur * rate * ch * (bits / 8);
    const maxBytes = targetKB * 1024;
    if (sizeMode === 'strict' && estBytes > maxBytes) {
      estimateSize.textContent = `≤ ${bytesFmt(maxBytes)} (auto-trimmed)`;
    } else {
      estimateSize.textContent = `~${bytesFmt(estBytes)}`;
    }
  }
}

function drawWaveform() {
  const w = waveform.width;
  const h = waveform.height;
  waveCtx.fillStyle = '#ffffff';
  waveCtx.fillRect(0, 0, w, h);

  if (!sourceBuffer) {
    waveCtx.fillStyle = '#888888';
    waveCtx.font = '12px sans-serif';
    waveCtx.textAlign = 'center';
    waveCtx.fillText('Load an audio file to see waveform & trim', w / 2, h / 2 + 4);
    return;
  }

  const dur = sourceBuffer.duration;
  const sx = Math.floor((trimStart / dur) * w);
  const ex = Math.ceil((trimEnd / dur) * w);

  // Highlight selected trim range
  waveCtx.fillStyle = '#dce8ff';
  waveCtx.fillRect(sx, 0, Math.max(2, ex - sx), h);

  const data = sourceBuffer.getChannelData(0);
  const step = Math.max(1, Math.floor(data.length / w));
  const mid = h / 2;

  for (let x = 0; x < w; x++) {
    let min = 1;
    let max = -1;
    const base = x * step;
    for (let i = 0; i < step && base + i < data.length; i++) {
      const v = data[base + i];
      if (v < min) min = v;
      if (v > max) max = v;
    }
    const inRange = x >= sx && x <= ex;
    waveCtx.fillStyle = inRange ? '#003399' : '#aaaaaa';
    const y1 = mid + min * (h * 0.45);
    const y2 = mid + max * (h * 0.45);
    waveCtx.fillRect(x, y1, 1, Math.max(1, y2 - y1));
  }

  // Draw start/end markers
  waveCtx.fillStyle = '#cc0000';
  waveCtx.fillRect(sx, 0, 2, h);
  waveCtx.fillRect(Math.max(0, ex - 2), 0, 2, h);
}

function setTrim(start: number, end: number) {
  if (!sourceBuffer) return;
  const dur = sourceBuffer.duration;
  trimStart = clamp(Number(start.toFixed(1)), 0, Math.max(0, dur - 0.1));
  trimEnd = clamp(Number(end.toFixed(1)), trimStart + 0.1, dur);
  trimStartInput.value = trimStart.toFixed(1);
  trimEndInput.value = trimEnd.toFixed(1);
  drawWaveform();

if (navigator.userAgent.includes('Firefox')) {
  aacBrowserNote.textContent =
    'Firefox note: AAC encoding uses WebAssembly and may fail on some systems. If it fails, use WAV (always works).';
}
  updateEstimates();
}

function stopPreviewPlay() {
  if (playNode) {
    try {
      playNode.stop();
    } catch {
      /* ignore */
    }
    playNode.disconnect();
    playNode = null;
  }
  trimPlayBtn.textContent = '▶ Preview clip';
}

async function loadAudio(file: File) {
  stopPreviewPlay();
  resultBox.classList.add('hidden');
  statusEl.textContent = 'Decoding audio...';
  statusEl.className = 'muted';

  try {
    const arr = await file.arrayBuffer();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    try {
      sourceBuffer = await ctx.decodeAudioData(arr.slice(0));
    } finally {
      await ctx.close();
    }

    sourceFile = file;
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    sourceUrl = URL.createObjectURL(file);
    audioPreview.src = sourceUrl;
    playerWrap.classList.remove('hidden');

    audioInfo.textContent = `${file.name} · ${bytesFmt(file.size)} · ${sourceBuffer.duration.toFixed(1)} s · ${sourceBuffer.sampleRate} Hz`;

    trimStartInput.disabled = false;
    trimEndInput.disabled = false;
    trimStartInput.max = sourceBuffer.duration.toFixed(1);
    trimEndInput.max = sourceBuffer.duration.toFixed(1);
    trim30sBtn.disabled = false;
    trimAllBtn.disabled = false;
    trimPlayBtn.disabled = false;
    exportBtn.disabled = false;

    setTrim(0, sourceBuffer.duration);
    if (format === 'wav') autoPickWav();
    statusEl.textContent = 'Audio loaded. Set trim range and click download.';
  } catch (err) {
    console.error(err);
    statusEl.textContent = 'Could not decode that audio file.';
    statusEl.className = 'err';
  }
}

function trimAdtsToLimit(data: Uint8Array, maxBytes: number): Uint8Array | null {
  if (data.length <= maxBytes) return data;
  let off = 0;
  let lastValidEnd = 0;
  while (off + 7 <= data.length) {
    // ADTS syncword 0xFFF
    if (data[off] !== 0xff || (data[off + 1] & 0xf0) !== 0xf0) {
      return lastValidEnd > 0 ? data.subarray(0, lastValidEnd) : null;
    }
    const frameLen =
      ((data[off + 3] & 0x03) << 11) |
      (data[off + 4] << 3) |
      ((data[off + 5] & 0xe0) >> 5);
    if (frameLen < 7 || off + frameLen > data.length) break;
    if (off + frameLen > maxBytes) break;
    off += frameLen;
    lastValidEnd = off;
  }
  return lastValidEnd > 0 ? data.subarray(0, lastValidEnd) : null;
}

async function renderTrimmed(
  buffer: AudioBuffer,
  rate: number,
  channels: 1 | 2,
  maxDur?: number
): Promise<AudioBuffer> {
  const dur = maxDur !== undefined ? Math.max(0.1, Math.min(trimDur(), maxDur)) : trimDur();
  const length = Math.max(1, Math.round(dur * rate));
  const offline = new OfflineAudioContext(channels, length, rate);
  const src = offline.createBufferSource();
  src.buffer = buffer;
  src.connect(offline.destination);
  src.start(0, trimStart, dur);
  return offline.startRendering();
}

function encodeWav(buffer: AudioBuffer, bits: 8 | 16): Blob {
  const channels = buffer.numberOfChannels;
  const frames = buffer.length;
  const bytesPerSample = bits / 8;
  const blockAlign = channels * bytesPerSample;
  const dataSize = frames * blockAlign;
  const ab = new ArrayBuffer(44 + dataSize);
  const view = new DataView(ab);

  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bits, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const chData: Float32Array[] = [];
  for (let c = 0; c < channels; c++) chData.push(buffer.getChannelData(c));

  let off = 44;
  if (bits === 16) {
    for (let i = 0; i < frames; i++) {
      for (let c = 0; c < channels; c++) {
        const s = clamp(chData[c][i], -1, 1);
        view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        off += 2;
      }
    }
  } else {
    for (let i = 0; i < frames; i++) {
      for (let c = 0; c < channels; c++) {
        const s = clamp(chData[c][i], -1, 1);
        view.setUint8(off, clamp(Math.round(s * 127 + 128), 0, 255));
        off += 1;
      }
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}

async function encodeAac(buffer: AudioBuffer, kbps: number): Promise<Uint8Array> {
  const channels = buffer.numberOfChannels;
  const { default: aac } = await import('@audio/encode-aac');
  const encoder = await aac({
    sampleRate: buffer.sampleRate,
    channels,
    bitrate: kbps,
    profile: 'lc'
  });

  const left = buffer.getChannelData(0);
  const right = channels > 1 ? buffer.getChannelData(1) : null;
  const chunk = 16384;
  const parts: Uint8Array[] = [];

  for (let start = 0; start < buffer.length; start += chunk) {
    const end = Math.min(buffer.length, start + chunk);
    const input = right ? [left.subarray(start, end), right.subarray(start, end)] : [left.subarray(start, end)];
    const part = await encoder.encode(input);
    if (part.length) parts.push(part);
    if (start % (chunk * 4) === 0) {
      statusEl.textContent = `Encoding AAC: ${Math.round((end / buffer.length) * 100)}%...`;
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  const tail = await encoder.flush();
  if (tail.length) parts.push(tail);
  encoder.free?.();

  const total = parts.reduce((acc, p) => acc + p.length, 0);
  const merged = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    merged.set(p, off);
    off += p.length;
  }
  return merged;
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
  if (f) void loadAudio(f);
});

fileInput.addEventListener('change', () => {
  const f = fileInput.files?.[0];
  if (f) void loadAudio(f);
});

// Waveform drag selection
let waveDragging = false;
let waveAnchor = 0;

function timeFromPointer(clientX: number) {
  if (!sourceBuffer) return 0;
  const rect = waveform.getBoundingClientRect();
  const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
  return ratio * sourceBuffer.duration;
}

waveform.addEventListener('pointerdown', (e) => {
  if (!sourceBuffer) return;
  waveDragging = true;
  waveAnchor = timeFromPointer(e.clientX);
  waveform.setPointerCapture(e.pointerId);
});

waveform.addEventListener('pointermove', (e) => {
  if (!waveDragging || !sourceBuffer) return;
  const t = timeFromPointer(e.clientX);
  const s = Math.min(waveAnchor, t);
  const en = Math.max(waveAnchor, t);
  if (en - s >= 0.2) setTrim(s, en);
});

waveform.addEventListener('pointerup', (e) => {
  if (!waveDragging) return;
  waveDragging = false;
  if (waveform.hasPointerCapture(e.pointerId)) waveform.releasePointerCapture(e.pointerId);
});

trimStartInput.addEventListener('change', () => setTrim(Number(trimStartInput.value), trimEnd));
trimEndInput.addEventListener('change', () => setTrim(trimStart, Number(trimEndInput.value)));

trim30sBtn.addEventListener('click', () => {
  if (!sourceBuffer) return;
  setTrim(0, Math.min(30, sourceBuffer.duration));
});

trimAllBtn.addEventListener('click', () => {
  if (!sourceBuffer) return;
  setTrim(0, sourceBuffer.duration);
});

trimPlayBtn.addEventListener('click', async () => {
  if (!sourceBuffer) return;
  if (playNode) {
    stopPreviewPlay();
    return;
  }
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!playCtx) playCtx = new AudioCtx();
  if (playCtx.state === 'suspended') await playCtx.resume();

  const src = playCtx.createBufferSource();
  src.buffer = sourceBuffer;
  src.connect(playCtx.destination);
  src.onended = () => {
    if (playNode === src) stopPreviewPlay();
  };
  playNode = src;
  trimPlayBtn.textContent = '■ Stop';
  src.start(0, trimStart, trimDur());
});

targetPresets.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-kb]');
  if (!btn) return;
  targetKB = Number(btn.dataset.kb);
  customKB.value = String(targetKB);
  if (format === 'wav') autoPickWav();
  updateEstimates();
});

customKB.addEventListener('input', () => {
  const v = Number(customKB.value);
  if (v >= 10) {
    targetKB = v;
    if (format === 'wav') autoPickWav();
    updateEstimates();
  }
});

for (const r of fmtRadios) {
  r.addEventListener('change', () => {
    if (!r.checked) return;
    format = r.value as AudioFormat;
    aacSettings.classList.toggle('hidden', format !== 'aac');
    wavSettings.classList.toggle('hidden', format !== 'wav');
    if (format === 'wav') autoPickWav();
    updateEstimates();
  });
}

for (const r of sizeModeRadios) {
  r.addEventListener('change', () => {
    if (!r.checked) return;
    sizeMode = r.value as SizeMode;
    updateEstimates();
  });
}

aacRate.addEventListener('change', updateEstimates);
aacChannels.addEventListener('change', updateEstimates);
wavRate.addEventListener('change', updateEstimates);
wavChannels.addEventListener('change', updateEstimates);
wavBits.addEventListener('change', updateEstimates);
wavAutoBtn.addEventListener('click', autoPickWav);

exportBtn.addEventListener('click', async () => {
  if (!sourceBuffer || !sourceFile || processing) return;
  processing = true;
  exportBtn.disabled = true;
  resultBox.classList.add('hidden');
  statusEl.className = 'muted';

  try {
    const base = slug(sourceFile.name);
    let blob: Blob;
    let filename: string;

    const maxBytes = targetKB * 1024;
    let trimmedToFit = false;

    if (format === 'wav') {
      const rate = Number(wavRate.value);
      const ch = Number(wavChannels.value) as 1 | 2;
      const bits = Number(wavBits.value) as 8 | 16;
      const bytesPerSec = rate * ch * (bits / 8);
      const maxDur = sizeMode === 'strict' ? Math.max(0.1, (maxBytes - 44) / bytesPerSec) : undefined;
      if (maxDur !== undefined && maxDur < trimDur()) trimmedToFit = true;
      statusEl.textContent = 'Trimming & resampling WAV...';
      const rendered = await renderTrimmed(sourceBuffer, rate, ch, maxDur);
      blob = encodeWav(rendered, bits);
      filename = `${base}-${rate}hz-${bits}bit.wav`;
    } else {
      const rate = Number(aacRate.value);
      const ch = Number(aacChannels.value) as 1 | 2;
      const kbps = calcAacBitrate();
      statusEl.textContent = 'Preparing AAC encoder...';
      const rendered = await renderTrimmed(sourceBuffer, rate, ch);
      let bytes = await encodeAac(rendered, kbps);
      if (sizeMode === 'strict' && bytes.length > maxBytes) {
        const adtsTrimmed = trimAdtsToLimit(bytes, maxBytes);
        if (adtsTrimmed) {
          bytes = adtsTrimmed;
          trimmedToFit = true;
        } else {
          const ratio = (maxBytes * 0.95) / bytes.length;
          const shorter = await renderTrimmed(sourceBuffer, rate, ch, trimDur() * ratio);
          bytes = await encodeAac(shorter, kbps);
          trimmedToFit = true;
        }
      }
      blob = new Blob([bytes as unknown as BlobPart], { type: 'audio/aac' });
      filename = `${base}-${kbps}kbps.aac`;
    }

    if (resultUrl) URL.revokeObjectURL(resultUrl);
    resultUrl = URL.createObjectURL(blob);
    resultName.textContent = filename;
    resultSize.textContent = bytesFmt(blob.size);
    resultPlayer.src = resultUrl;
    downloadLink.href = resultUrl;
    downloadLink.download = filename;
    resultBox.classList.remove('hidden');
    downloadLink.click();

    const over = blob.size > maxBytes;
    statusEl.textContent = over
      ? `Done (${bytesFmt(blob.size)}), exceeds ${targetKB} KB. Switch to "Strict limit" or use a shorter clip.`
      : trimmedToFit
        ? `Done: ${filename} (${bytesFmt(blob.size)}, auto-trimmed to fit ${targetKB} KB).`
        : `Done: ${filename} (${bytesFmt(blob.size)}).`;
    statusEl.className = over ? 'muted' : 'ok';
  } catch (err) {
    console.error(err);
    const msg = err instanceof Error ? err.message : String(err);
    statusEl.textContent =
      format === 'aac'
        ? `AAC conversion failed (${msg}). Switch to WAV format — it works in all browsers.`
        : `Failed to convert audio (${msg}).`;
    statusEl.className = 'err';
  } finally {
    processing = false;
    exportBtn.disabled = !sourceBuffer;
  }
});

drawWaveform();

if (navigator.userAgent.includes('Firefox')) {
  aacBrowserNote.textContent =
    'Firefox note: AAC encoding uses WebAssembly and may fail on some systems. If it fails, use WAV (always works).';
}
