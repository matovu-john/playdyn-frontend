// sound.js
const AudioCtx = window.AudioContext || window.webkitAudioContext;
const ctx = AudioCtx ? new AudioCtx() : null;

const soundFiles = {
  lost: new URL('../../../../assets/sounds/lost-1.mp3', import.meta.url),
  won: new URL('../../../../assets/sounds/won-1.mp3', import.meta.url),
  playCard: new URL('../../../../assets/sounds/play-card-3.mp3', import.meta.url),
  error: new URL('../../../../assets/sounds/error-1.mp3', import.meta.url),
  drawCard: new URL('../../../../assets/sounds/draw-card-1.mp3', import.meta.url),
  moveSuit: new URL('../../../../assets/sounds/move-suit-2.mp3', import.meta.url),
  cut: new URL('../../../../assets/sounds/cut-1.mp3', import.meta.url),
  pick2: new URL('../../../../assets/sounds/pick-2.mp3', import.meta.url),
};

const buffers = {};

async function loadSound(name, url) {
  if (!ctx) return;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const arrayBuffer = await res.arrayBuffer();
    buffers[name] = await ctx.decodeAudioData(arrayBuffer);
  } catch (err) {
    console.warn(`Failed to load sound "${name}":`, err);
  }
}

// Download and decode every sound once at startup
Object.entries(soundFiles).forEach(([name, url]) => loadSound(name, url));

function playBuffer(name, volume = 0.8) {
  if (!ctx || !buffers[name]) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const source = ctx.createBufferSource();
  const gainNode = ctx.createGain();

  source.buffer = buffers[name];
  gainNode.gain.value = volume;

  source.connect(gainNode);
  gainNode.connect(ctx.destination);
  source.start(0);
}

// Unlock AudioContext on first user interaction (required on mobile browsers)
function unlockAudio() {
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  window.removeEventListener('pointerdown', unlockAudio);
  window.removeEventListener('keydown', unlockAudio);
}

window.addEventListener('pointerdown', unlockAudio, { once: true });
window.addEventListener('keydown', unlockAudio, { once: true });

export const sounds = {
  lost: () => playBuffer('lost', 0.8),
  won: () => playBuffer('won', 0.8),
  playCard: () => playBuffer('playCard', 0.75),
  error: () => playBuffer('error', 0.8),
  drawCard: () => playBuffer('drawCard', 0.75),
  moveSuit: () => playBuffer('moveSuit', 0.75),
  cut: () => playBuffer('cut', 0.85),
  pick2: () => playBuffer('pick2', 0.85),

  gameOver(outcome) {
    if (outcome === 'won') this.won();
    else if (outcome === 'lost') this.lost();
  },
};
