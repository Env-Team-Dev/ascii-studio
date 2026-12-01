const CHARSETS = {
  standard: '@%#*+=-:. ',
  detailed: '$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,"^`\'. ',
  blocks: '█▓▒░ ',
  matrix: '10 ',
  minimal: '#+-. '
};

const THEMES = {
  'mono-dark': { bg: '#000000', fg: '#ffffff' },
  'mono-light': { bg: '#ffffff', fg: '#111111' },
  'original': { bg: '#000000', fg: null },
  'matrix': { bg: '#020a04', fg: '#22c55e' },
  'amber': { bg: '#0c0800', fg: '#f59e0b' }
};

const $ = (id) => document.getElementById(id);

const ui = {
  dropzone: $('dropzone'),
  fileInput: $('fileInput'),
  charset: $('charsetSelect'),
  theme: $('themeSelect'),
  cols: $('colsRange'),
  colsVal: $('colsVal'),
  contrast: $('contrastRange'),
  contrastVal: $('contrastVal'),
  brightness: $('brightnessRange'),
  brightnessVal: $('brightnessVal'),
  fontSize: $('fontSizeRange'),
  fontSizeVal: $('fontSizeVal'),
  invert: $('invertCheck'),
  videoControls: $('videoControls'),
  playPauseBtn: $('playPauseBtn'),
  muteBtn: $('muteBtn'),
  copyBtn: $('copyBtn'),
  txtBtn: $('txtBtn'),
  pngBtn: $('pngBtn'),
  recBtn: $('recBtn'),
  emptyState: $('emptyState'),
  outCvs: $('outCanvas'),
  workCvs: $('workCanvas'),
  vid: $('srcVideo')
};

const outCtx = ui.outCvs.getContext('2d');
const workCtx = ui.workCvs.getContext('2d', { willReadFrequently: true });

let state = {
  mode: null, // 'image' | 'video'
  img: null,
  rafId: null,
  rawText: '',
  isRecording: false
};

// File input & drag-n-drop handlers
ui.dropzone.addEventListener('click', () => ui.fileInput.click());

ui.dropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  ui.dropzone.classList.add('dragover');
});

ui.dropzone.addEventListener('dragleave', () => {
  ui.dropzone.classList.remove('dragover');
});

ui.dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  ui.dropzone.classList.remove('dragover');
  if (e.dataTransfer.files.length) loadMedia(e.dataTransfer.files[0]);
});

ui.fileInput.addEventListener('change', (e) => {
  if (e.target.files.length) loadMedia(e.target.files[0]);
});

function loadMedia(file) {
  cancelAnimationFrame(state.rafId);
  ui.vid.pause();

  const blobUrl = URL.createObjectURL(file);

  if (file.type.startsWith('video/')) {
    state.mode = 'video';
    state.img = null;
    ui.vid.src = blobUrl;
    ui.vid.onloadeddata = () => {
      showCanvas();
      ui.videoControls.hidden = false;
      ui.recBtn.disabled = false;
      ui.playPauseBtn.textContent = 'Pause';
      ui.vid.play();
      tick();
    };
  } else if (file.type.startsWith('image/')) {
    state.mode = 'image';
    const img = new Image();
    img.onload = () => {
      state.img = img;
      showCanvas();
      ui.videoControls.hidden = true;
      ui.recBtn.disabled = true;
      drawAscii(img);
    };
    img.src = blobUrl;
  }
}

function showCanvas() {
  ui.emptyState.hidden = true;
  ui.outCvs.hidden = false;
  ui.copyBtn.disabled = false;
  ui.txtBtn.disabled = false;
  ui.pngBtn.disabled = false;
}

function tick() {
  if (state.mode !== 'video') return;
  if (!ui.vid.paused && !ui.vid.ended) {
    drawAscii(ui.vid);
  }
  state.rafId = requestAnimationFrame(tick);
}

function drawAscii(src) {
  const sw = src.videoWidth || src.width;
  const sh = src.videoHeight || src.height;
  if (!sw || !sh) return;

  const cols = +ui.cols.value;
  // Monospace glyph height is roughly 1.8x its width
  const rows = Math.max(1, Math.floor((sh / sw) * cols * 0.55));

  ui.workCvs.width = cols;
  ui.workCvs.height = rows;
  workCtx.drawImage(src, 0, 0, cols, rows);

  const pixels = workCtx.getImageData(0, 0, cols, rows).data;

  const fontSize = +ui.fontSize.value;
  const charW = fontSize * 0.6;
  const charH = fontSize;

  ui.outCvs.width = Math.ceil(cols * charW);
  ui.outCvs.height = Math.ceil(rows * charH);

  const theme = THEMES[ui.theme.value];
  outCtx.fillStyle = theme.bg;
  outCtx.fillRect(0, 0, ui.outCvs.width, ui.outCvs.height);
  outCtx.font = `${fontSize}px monospace`;
  outCtx.textBaseline = 'top';

  let chars = CHARSETS[ui.charset.value];
  if (ui.invert.checked) chars = chars.split('').reverse().join('');

  const brightness = +ui.brightness.value;
  const contrast = +ui.contrast.value;
  const contrastFactor = (259 * (contrast + 255)) / (255 * (259 - contrast));

  const lines = [];
  const charLen = chars.length;

  for (let y = 0; y < rows; y++) {
    let rowStr = '';
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      let r = pixels[i];
      let g = pixels[i + 1];
      let b = pixels[i + 2];

      r = clamp(contrastFactor * (r - 128) + 128 + brightness);
      g = clamp(contrastFactor * (g - 128) + 128 + brightness);
      b = clamp(contrastFactor * (b - 128) + 128 + brightness);

      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      const idx = Math.min(charLen - 1, Math.floor((luma / 256) * charLen));
      const ch = chars[idx];

      rowStr += ch;

      if (ch !== ' ') {
        outCtx.fillStyle = theme.fg ? theme.fg : `rgb(${r},${g},${b})`;
        outCtx.fillText(ch, x * charW, y * charH);
      }
    }
    lines.push(rowStr);
  }

  state.rawText = lines.join('\n');
}

function clamp(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

// Live control updates
const controls = [ui.charset, ui.theme, ui.cols, ui.contrast, ui.brightness, ui.fontSize, ui.invert];
controls.forEach((el) => {
  el.addEventListener('input', () => {
    ui.colsVal.textContent = ui.cols.value;
    ui.contrastVal.textContent = ui.contrast.value;
    ui.brightnessVal.textContent = ui.brightness.value;
    ui.fontSizeVal.textContent = `${ui.fontSize.value}px`;

    if (state.mode === 'image' && state.img) {
      drawAscii(state.img);
    }
  });
});

// Playback buttons
ui.playPauseBtn.addEventListener('click', () => {
  if (ui.vid.paused) {
    ui.vid.play();
    ui.playPauseBtn.textContent = 'Pause';
  } else {
    ui.vid.pause();
    ui.playPauseBtn.textContent = 'Play';
  }
});

ui.muteBtn.addEventListener('click', () => {
  ui.vid.muted = !ui.vid.muted;
  ui.muteBtn.textContent = ui.vid.muted ? 'Unmute' : 'Mute';
});

// Exports
ui.copyBtn.addEventListener('click', async () => {
  await navigator.clipboard.writeText(state.rawText);
  const prev = ui.copyBtn.textContent;
  ui.copyBtn.textContent = 'Copied!';
  setTimeout(() => (ui.copyBtn.textContent = prev), 1200);
});

ui.txtBtn.addEventListener('click', () => {
  const blob = new Blob([state.rawText], { type: 'text/plain;charset=utf-8' });
  saveFile(URL.createObjectURL(blob), `ascii-${Date.now()}.txt`);
});

ui.pngBtn.addEventListener('click', () => {
  saveFile(ui.outCvs.toDataURL('image/png'), `ascii-${Date.now()}.png`);
});

ui.recBtn.addEventListener('click', () => {
  if (state.mode !== 'video' || state.isRecording) return;

  state.isRecording = true;
  ui.recBtn.classList.add('recording');
  ui.recBtn.textContent = 'Recording...';

  const stream = ui.outCvs.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
  const chunks = [];

  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    saveFile(URL.createObjectURL(blob), `ascii-${Date.now()}.webm`);
    state.isRecording = false;
    ui.recBtn.classList.remove('recording');
    ui.recBtn.textContent = 'Record .WEBM';
  };

  ui.vid.currentTime = 0;
  ui.vid.play();
  recorder.start();

  const durationMs = (ui.vid.duration || 5) * 1000;
  setTimeout(() => {
    if (recorder.state === 'recording') recorder.stop();
  }, durationMs);
});

function saveFile(url, name) {
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
}