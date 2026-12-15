<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="theme-color" content="#0a0a1a">
<title>Космический защитник v4.0 — Мобильная версия</title>
<style>
  * {
    box-sizing: border-box;
    -webkit-tap-highlight-color: transparent;
    -webkit-touch-callout: none;
    -webkit-user-select: none;
    user-select: none;
  }
  html, body {
    margin: 0; padding: 0;
    background: #0a0a1a;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    color: #fff;
    overflow: hidden;
    height: 100%;
    width: 100%;
    position: fixed;
    touch-action: none;
    overscroll-behavior: none;
  }
  #wrap {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
  }
  canvas {
    background: radial-gradient(circle at 50% 50%, #1a1a3a 0%, #05050f 100%);
    border-radius: 8px;
    box-shadow: 0 0 40px rgba(74, 74, 255, 0.5);
    display: block;
    touch-action: none;
  }
  /* Мобильные кнопки — крупные, с безопасными зонами */
  #controls {
    position: fixed;
    bottom: 0; left: 0; right: 0;
    display: none;
    justify-content: space-between;
    align-items: flex-end;
    padding: 12px 16px calc(12px + env(safe-area-inset-bottom)) 16px;
    pointer-events: none;
    z-index: 20;
  }
  #controls .pad {
    display: flex;
    gap: 12px;
    pointer-events: auto;
  }
  .btn {
    width: 68px; height: 68px;
    border-radius: 50%;
    background: rgba(74, 74, 255, 0.28);
    border: 2px solid rgba(74, 74, 255, 0.75);
    color: #fff;
    font-size: 26px;
    display: flex;
    align-items: center;
    justify-content: center;
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    font-weight: bold;
    touch-action: none;
    transition: transform 0.08s, background 0.08s;
  }
  .btn.active {
    background: rgba(74, 74, 255, 0.7);
    transform: scale(0.92);
  }
  #fireBtn {
    width: 84px; height: 84px;
    background: rgba(68, 255, 136, 0.28);
    border-color: rgba(68, 255, 136, 0.85);
    font-size: 32px;
  }
  #fireBtn.active {
    background: rgba(68, 255, 136, 0.7);
  }
  #soundToggle {
    position: fixed;
    top: calc(10px + env(safe-area-inset-top));
    right: calc(10px + env(safe-area-inset-right));
    width: 44px; height: 44px;
    border-radius: 50%;
    background: rgba(74, 74, 255, 0.28);
    border: 2px solid rgba(74, 74, 255, 0.75);
    display: flex; align-items: center; justify-content: center;
    font-size: 20px;
    cursor: pointer;
    z-index: 30;
    touch-action: none;
  }
  @media (hover: none) and (pointer: coarse) {
    #controls { display: flex; }
  }
  /* В альбомной ориентации прячем кнопки управления по бокам */
  @media (orientation: landscape) and (hover: none) and (pointer: coarse) {
    #controls {
      padding: 8px 20px calc(8px + env(safe-area-inset-bottom)) 20px;
    }
    .btn { width: 58px; height: 58px; font-size: 22px; }
    #fireBtn { width: 70px; height: 70px; font-size: 26px; }
  }
</style>
</head>
<body>
<div id="wrap">
  <canvas id="game"></canvas>
</div>
<div id="soundToggle">🔊</div>
<div id="controls">
  <div class="pad">
    <div class="btn" id="leftBtn">◀</div>
    <div class="btn" id="rightBtn">▶</div>
  </div>
  <div class="pad">
    <div class="btn" id="fireBtn">🔥</div>
  </div>
</div>

<script>
'use strict';

// ============================================================
// КОНФИГУРАЦИЯ
// ============================================================
// Логическое разрешение (соотношение 6:7) — масштабируется под экран
const W = 600;
const H = 700;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });

// Определяем тип устройства
const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || isTouch;

// Адаптивный canvas с учётом DPR и ориентации
let canvasScale = 1;
function fitCanvas() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const pad = isMobile ? 0 : 10;
  const maxW = vw - pad;
  const maxH = vh - pad;
  // Учитываем место под кнопки внизу на мобильных
  const controlSpace = (isMobile && state === 'playing') ? 100 : 0;
  const availH = maxH - controlSpace;
  canvasScale = Math.min(maxW / W, availH / H);
  // Ограничиваем DPR для производительности (не более 2)
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(W * dpr);
  canvas.height = Math.floor(H * dpr);
  canvas.style.width = Math.floor(W * canvasScale) + 'px';
  canvas.style.height = Math.floor(H * canvasScale) + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
}
window.addEventListener('resize', fitCanvas);
window.addEventListener('orientationchange', () => setTimeout(fitCanvas, 200));

// ============================================================
// ЗВУК (оптимизирован для мобильных)
// ============================================================
const Sound = (() => {
  let ctxAudio = null;
  let muted = false;
  let masterGain = null;
  let unlocked = false;

  function init() {
    if (ctxAudio) return;
    try {
      ctxAudio = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = ctxAudio.createGain();
      masterGain.gain.value = 0.25;
      masterGain.connect(ctxAudio.destination);
    } catch (e) { console.warn('Audio not supported'); }
  }

  function unlock() {
    if (unlocked) return;
    init();
    if (ctxAudio && ctxAudio.state === 'suspended') {
      ctxAudio.resume().then(() => { unlocked = true; });
    } else {
      unlocked = true;
    }
  }

  function tone({ freq, endFreq, type = 'square', duration = 0.1, volume = 0.3, attack = 0.005 }) {
    if (!ctxAudio || muted || ctxAudio.state === 'suspended') return;
    const now = ctxAudio.currentTime;
    const osc = ctxAudio.createOscillator();
    const gain = ctxAudio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noise({ duration = 0.2, volume = 0.3, filterFreq = 1000 }) {
    if (!ctxAudio || muted || ctxAudio.state === 'suspended') return;
    const now = ctxAudio.currentTime;
    const bufferSize = Math.floor(ctxAudio.sampleRate * duration);
    const buffer = ctxAudio.createBuffer(1, bufferSize, ctxAudio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctxAudio.createBufferSource();
    noise.buffer = buffer;
    const filter = ctxAudio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ctxAudio.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    noise.start(now);
  }

  return {
    init, unlock,
    toggleMute() { muted = !muted; return muted; },
    isMuted: () => muted,
    shoot() { tone({ freq: 900, endFreq: 400, type: 'square', duration: 0.08, volume: 0.15 }); },
    enemyHit() { tone({ freq: 300, endFreq: 150, type: 'sawtooth', duration: 0.06, volume: 0.2 }); },
    explosion() { noise({ duration: 0.3, volume: 0.4, filterFreq: 800 }); },
    bigExplosion() { noise({ duration: 0.6, volume: 0.5, filterFreq: 500 }); tone({ freq: 150, endFreq: 40, type: 'sawtooth', duration: 0.5, volume: 0.3 }); },
    playerHit() { tone({ freq: 250, endFreq: 60, type: 'sawtooth', duration: 0.4, volume: 0.4 }); },
    powerup() {
      tone({ freq: 500, endFreq: 1200, type: 'sine', duration: 0.15, volume: 0.3 });
      setTimeout(() => tone({ freq: 800, endFreq: 1600, type: 'sine', duration: 0.15, volume: 0.25 }), 100);
    },
    levelUp() {
      [523, 659, 784, 1047].forEach((f, i) => {
        setTimeout(() => tone({ freq: f, endFreq: f * 1.2, type: 'triangle', duration: 0.15, volume: 0.25 }), i * 90);
      });
    },
    bossAlert() {
      tone({ freq: 200, endFreq: 100, type: 'sawtooth', duration: 0.4, volume: 0.4 });
      setTimeout(() => tone({ freq: 200, endFreq: 100, type: 'sawtooth', duration: 0.4, volume: 0.4 }), 500);
    },
    gameOver() {
      [400, 350, 300, 200, 100].forEach((f, i) => {
        setTimeout(() => tone({ freq: f, type: 'sawtooth', duration: 0.3, volume: 0.35 }), i * 150);
      });
    },
    select() { tone({ freq: 700, endFreq: 900, type: 'sine', duration: 0.08, volume: 0.2 }); }
  };
})();

// Разблокировка звука по первому касанию
const unlockAudio = () => { Sound.unlock(); };
document.addEventListener('pointerdown', unlockAudio, { once: true });
document.addEventListener('touchstart', unlockAudio, { once: true, passive: true });

// Вибрация (если поддерживается)
const Vibrate = {
  supported: 'vibrate' in navigator,
  short() { if (this.supported) try { navigator.vibrate(10); } catch (e) {} },
  medium() { if (this.supported) try { navigator.vibrate(25); } catch (e) {} },
  long() { if (this.supported) try { navigator.vibrate([40, 30, 40]); } catch (e) {} }
};

const soundToggle = document.getElementById('soundToggle');
soundToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  Sound.unlock();
  const muted = Sound.toggleMute();
  soundToggle.textContent = muted ? '🔇' : '🔊';
});

// ============================================================
// РЕКОРДЫ (упрощённая, но надёжная версия)
// ============================================================
const HighScore = {
  KEY: 'spaceDefenderHighScores_v4',
  COOKIE_NAME: 'sd_scores_v4',
  MAX_SCORES: 10,
  _cache: null,

  _lsGet() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw) return [];
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : [];
    } catch (e) { return []; }
  },
  _lsSet(scores) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(scores));
      return localStorage.getItem(this.KEY) === JSON.stringify(scores);
    } catch (e) { return false; }
  },
  _cookieGet() {
    try {
      const match = document.cookie.match(new RegExp('(?:^|; )' + this.COOKIE_NAME + '=([^;]*)'));
      if (!match) return [];
      const data = JSON.parse(decodeURIComponent(match[1]));
      return Array.isArray(data) ? data : [];
    } catch (e) { return []; }
  },
  _cookieSet(scores) {
    try {
      const value = encodeURIComponent(JSON.stringify(scores));
      const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
      document.cookie = `${this.COOKIE_NAME}=${value}; expires=${expires}; path=/; SameSite=Lax`;
      return document.cookie.includes(this.COOKIE_NAME + '=');
    } catch (e) { return false; }
  },
  _merge(a, b) {
    const map = new Map();
    for (const s of [...a, ...b]) {
      if (!s || typeof s.score !== 'number') continue;
      const key = s.score + '|' + (s.date || '');
      if (!map.has(key)) map.set(key, s);
    }
    return Array.from(map.values()).sort((a, b) => b.score - a.score).slice(0, this.MAX_SCORES);
  },
  load() {
    if (this._cache) return this._cache;
    this._cache = this._merge(this._lsGet(), this._cookieGet());
    return this._cache;
  },
  submit(score) {
    if (typeof score !== 'number' || score <= 0) return 0;
    const scores = this.load();
    const date = new Date().toLocaleDateString('ru-RU');
    const exists = scores.find(s => s.score === score && s.date === date);
    if (exists) return scores.findIndex(s => s.score === score && s.date === date) + 1;
    scores.push({ score, date });
    scores.sort((a, b) => b.score - a.score);
    const top = scores.slice(0, this.MAX_SCORES);
    this._cache = top;
    this._lsSet(top);
    this._cookieSet(top);
    return top.findIndex(s => s.score === score && s.date === date) + 1;
  },
  best() {
    const s = this.load();
    return s.length ? s[0].score : 0;
  },
  getScores() { return this.load(); },
  clear() {
    this._cache = [];
    try { localStorage.removeItem(this.KEY); } catch (e) {}
    try { document.cookie = `${this.COOKIE_NAME}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/`; } catch (e) {}
  }
};

// ============================================================
// ГАРДЕРОБ
// ============================================================
function drawFlame(ctx, color, offsetX = 0, offsetY = 14) {
  const flicker = Math.random();
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.7 + flicker * 0.3;
  ctx.beginPath();
  ctx.moveTo(offsetX - 6, offsetY);
  ctx.lineTo(offsetX + 6, offsetY);
  ctx.lineTo(offsetX + 3, offsetY + 6 + flicker * 4);
  ctx.lineTo(offsetX, offsetY + 3 + Math.random() * 3);
  ctx.lineTo(offsetX - 3, offsetY + 6 + flicker * 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffdd44';
  ctx.beginPath();
  ctx.moveTo(offsetX - 2.5, offsetY);
  ctx.lineTo(offsetX + 2.5, offsetY);
  ctx.lineTo(offsetX, offsetY + 5 + Math.random() * 3);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

const OUTFITS = [
  { id: 'hoodie', name: 'Худи', icon: '🧥', primary: '#27ae60', dark: '#1e8449', accent: '#f1c40f', glow: '#44ff88',
    draw(c, o) {
      c.fillStyle = this.primary;
      c.beginPath(); c.moveTo(-16,-10); c.lineTo(-26,-2); c.lineTo(-24,12); c.lineTo(-16,10); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(16,-10); c.lineTo(26,-2); c.lineTo(24,12); c.lineTo(16,10); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-14,-14); c.lineTo(14,-14); c.lineTo(18,14); c.lineTo(-18,14); c.closePath(); c.fill();
      c.fillStyle = this.dark;
      c.beginPath(); c.moveTo(-12,-14); c.quadraticCurveTo(0,-22,12,-14); c.lineTo(10,-10); c.quadraticCurveTo(0,-16,-10,-10); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-12,4); c.lineTo(12,4); c.lineTo(14,12); c.lineTo(-14,12); c.closePath(); c.fill();
      c.strokeStyle = this.accent; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(-4,-10); c.lineTo(-3,0); c.moveTo(4,-10); c.lineTo(3,0); c.stroke();
      c.fillStyle = this.dark; c.fillRect(-15,0,30,2.5);
      drawFlame(c, '#ffaa00');
    }
  },
  { id: 'tshirt', name: 'Футболка', icon: '👕', primary: '#3498db', dark: '#2980b9', accent: '#ffffff', glow: '#66ccff',
    draw(c, o) {
      c.fillStyle = this.primary;
      c.beginPath(); c.moveTo(-14,-12); c.lineTo(-28,-4); c.lineTo(-26,2); c.lineTo(-14,-2); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(14,-12); c.lineTo(28,-4); c.lineTo(26,2); c.lineTo(14,-2); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-13,-13); c.lineTo(13,-13); c.lineTo(15,14); c.lineTo(-15,14); c.closePath(); c.fill();
      c.fillStyle = this.dark; c.beginPath(); c.arc(0,-13,6,0,Math.PI); c.fill();
      c.fillStyle = this.accent; c.beginPath();
      for (let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2===0?7:3.15, px=Math.cos(a)*r, py=2+Math.sin(a)*r; if(i===0)c.moveTo(px,py); else c.lineTo(px,py); }
      c.closePath(); c.fill();
      drawFlame(c, '#ffaa00');
    }
  },
  { id: 'jacket', name: 'Куртка', icon: '🧥', primary: '#2c2c2c', dark: '#1a1a1a', accent: '#e74c3c', glow: '#ff6644',
    draw(c, o) {
      c.fillStyle = this.primary;
      c.beginPath(); c.moveTo(-16,-10); c.lineTo(-27,-2); c.lineTo(-25,13); c.lineTo(-16,11); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(16,-10); c.lineTo(27,-2); c.lineTo(25,13); c.lineTo(16,11); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-14,-14); c.lineTo(14,-14); c.lineTo(17,14); c.lineTo(-17,14); c.closePath(); c.fill();
      c.fillStyle = this.dark;
      c.beginPath(); c.moveTo(-13,-14); c.lineTo(-8,-18); c.lineTo(8,-18); c.lineTo(13,-14); c.lineTo(10,-12); c.lineTo(-10,-12); c.closePath(); c.fill();
      c.strokeStyle = this.accent; c.lineWidth = 2; c.beginPath(); c.moveTo(0,-12); c.lineTo(0,14); c.stroke();
      c.fillStyle = this.accent; for(let i=0;i<6;i++) c.fillRect(-2,-10+i*4,4,1.5);
      c.strokeStyle = this.dark; c.lineWidth = 1.5; c.strokeRect(-13,4,8,7); c.strokeRect(5,4,8,7);
      c.fillStyle = this.accent; c.beginPath(); c.arc(-9,6,1.2,0,Math.PI*2); c.fill(); c.beginPath(); c.arc(9,6,1.2,0,Math.PI*2); c.fill();
      c.fillStyle = this.dark; c.fillRect(-28,9,13,4); c.fillRect(15,9,13,4);
      drawFlame(c, '#ff6644');
    }
  },
  { id: 'sweater', name: 'Свитер', icon: '🧶', primary: '#e67e22', dark: '#b35c14', accent: '#f1c40f', glow: '#ffaa44',
    draw(c, o) {
      c.fillStyle = this.primary;
      c.beginPath(); c.moveTo(-15,-10); c.lineTo(-28,-2); c.lineTo(-26,15); c.lineTo(-15,12); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(15,-10); c.lineTo(28,-2); c.lineTo(26,15); c.lineTo(15,12); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-14,-14); c.lineTo(14,-14); c.lineTo(17,14); c.lineTo(-17,14); c.closePath(); c.fill();
      c.strokeStyle = this.dark; c.lineWidth = 1.2;
      for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(-15,-8+i*6); c.lineTo(15,-8+i*6); c.stroke(); }
      c.strokeStyle = this.accent; c.lineWidth = 1; c.beginPath();
      for(let x=-10;x<=10;x+=3){ c.moveTo(x,-8); c.lineTo(x+1.5,10); }
      c.stroke();
      c.fillStyle = this.dark; c.beginPath(); c.arc(0,-14,7,0,Math.PI); c.fill();
      c.fillRect(-29,11,13,4); c.fillRect(16,11,13,4);
      drawFlame(c, '#ffaa44');
    }
  },
  { id: 'shorts', name: 'Шорты', icon: '🩳', primary: '#9b59b6', dark: '#7d3c98', accent: '#f1c40f', glow: '#cc66ff',
    draw(c, o) {
      c.fillStyle = this.dark; c.fillRect(-16,-14,32,5);
      c.fillStyle = this.primary;
      c.beginPath(); c.moveTo(-16,-9); c.lineTo(-2,-9); c.lineTo(-4,14); c.lineTo(-18,12); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(2,-9); c.lineTo(16,-9); c.lineTo(18,12); c.lineTo(4,14); c.closePath(); c.fill();
      c.strokeStyle = this.dark; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0,-9); c.lineTo(0,10); c.stroke();
      c.fillStyle = this.accent; c.fillRect(-17,-7,3,18); c.fillRect(14,-7,3,18);
      c.strokeStyle = this.accent; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-2,-12); c.lineTo(-1,-5); c.moveTo(2,-12); c.lineTo(1,-5); c.stroke();
      drawFlame(c, '#ffaa00', -8, 14); drawFlame(c, '#ffaa00', 8, 14);
    }
  },
  { id: 'robe', name: 'Халат', icon: '🥼', primary: '#c0392b', dark: '#922b21', accent: '#f1c40f', glow: '#ff7766',
    draw(c, o) {
      c.fillStyle = this.primary;
      c.beginPath(); c.moveTo(-15,-10); c.lineTo(-28,0); c.lineTo(-26,16); c.lineTo(-15,13); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(15,-10); c.lineTo(28,0); c.lineTo(26,16); c.lineTo(15,13); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-13,-14); c.lineTo(13,-14); c.lineTo(18,18); c.lineTo(-18,18); c.closePath(); c.fill();
      c.fillStyle = this.dark;
      c.beginPath(); c.moveTo(-12,-14); c.lineTo(0,-2); c.lineTo(12,-14); c.lineTo(10,-14); c.lineTo(0,-4); c.lineTo(-10,-14); c.closePath(); c.fill();
      c.fillStyle = this.accent; c.fillRect(-17,4,34,3); c.beginPath(); c.arc(-6,5.5,3,0,Math.PI*2); c.fill();
      c.beginPath(); c.moveTo(-7,5); c.lineTo(-10,14); c.lineTo(-6,12); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-5,5); c.lineTo(-2,14); c.lineTo(-6,12); c.closePath(); c.fill();
      drawFlame(c, '#ffaa00');
    }
  }
];

let selectedOutfitId = 'hoodie';
function getSelectedOutfit() { return OUTFITS.find(o => o.id === selectedOutfitId) || OUTFITS[0]; }
try {
  const saved = localStorage.getItem('spaceDefenderOutfit');
  if (saved && OUTFITS.find(o => o.id === saved)) selectedOutfitId = saved;
} catch (e) {}
function selectOutfit(id) {
  if (selectedOutfitId === id) return;
  selectedOutfitId = id;
  try { localStorage.setItem('spaceDefenderOutfit', id); } catch (e) {}
  Sound.select();
  Vibrate.short();
}

// ============================================================
// СОСТОЯНИЕ
// ============================================================
let state = 'menu';
let score = 0;
let level = 1;
let lives = 3;
let lastTime = 0;
let spawnTimer = 0;
let bossTimer = 0;
let elapsed = 0;
let screenShake = 0;
let backgroundHue = 0;
let boss = null;
let bossPending = false;
let gameOverRank = 0;

const player = {
  x: W / 2, y: H - 60, w: 40, h: 30,
  speed: 380, cooldown: 0, invuln: 0,
  weapon: 1, weaponTimer: 0,
  shield: 0, shieldTimer: 0,
  tilt: 0, bob: 0
};

const bullets = [];
const enemies = [];
const enemyBullets = [];
const particles = [];
const powerups = [];
const stars = [];
const floatingTexts = [];

// Меньше звёзд на мобильных для производительности
const STAR_COUNT = isMobile ? 60 : 120;
for (let i = 0; i < STAR_COUNT; i++) {
  stars.push({
    x: Math.random() * W, y: Math.random() * H,
    r: Math.random() * 1.8 + 0.3,
    speed: Math.random() * 40 + 10, depth: Math.random()
  });
}

// ============================================================
// UI RECTS
// ============================================================
function getWardrobeBtnRect() { return { x: W / 2 - 110, y: H - 170, w: 220, h: 46 }; }
function getPlayBtnRect() { return { x: W / 2 - 110, y: H / 2 + 30, w: 220, h: 46 }; }
function getBackBtnRect() { return { x: 20, y: H - 60, w: 100, h: 40 }; }
function getPauseMenuBtnRect() { return { x: W / 2 - 130, y: H / 2 + 100, w: 260, h: 48 }; }
function getGameOverMenuBtnRect() { return { x: W / 2 - 130, y: H - 110, w: 260, h: 44 }; }
function getInGameMenuBtnRect() { return { x: 15, y: 130, w: 110, h: 34 }; }
function getClearScoresBtnRect() { return { x: W - 130, y: H - 60, w: 110, h: 40 }; }

function getOutfitCards() {
  const cols = 2, rows = 3;
  const cardW = 150, cardH = 130;
  const gapX = 20, gapY = 16;
  const totalW = cols * cardW + (cols - 1) * gapX;
  const startX = (W - totalW) / 2;
  const startY = 130;
  const cards = [];
  for (let i = 0; i < OUTFITS.length; i++) {
    const col = i % cols, row = Math.floor(i / cols);
    cards.push({
      id: OUTFITS[i].id,
      x: startX + col * (cardW + gapX),
      y: startY + row * (cardH + gapY),
      w: cardW, h: cardH
    });
  }
  return cards;
}

function pointInRect(px, py, r) {
  return r && px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

// ============================================================
// ВЫХОД В МЕНЮ
// ============================================================
function returnToMenu() {
  state = 'menu';
  bullets.length = 0;
  enemies.length = 0;
  enemyBullets.length = 0;
  particles.length = 0;
  powerups.length = 0;
  floatingTexts.length = 0;
  boss = null;
  bossPending = false;
  screenShake = 0;
  Sound.select();
  fitCanvas();
}

// ============================================================
// УПРАВЛЕНИЕ (клавиатура + тач)
// ============================================================
const keys = {};
const touch = { left: false, right: false, fire: false };

document.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyP') {
    if (state === 'playing') state = 'paused';
    else if (state === 'paused') state = 'playing';
  }
  if (e.code === 'Escape') {
    if (state === 'playing' || state === 'paused' || state === 'wardrobe' || state === 'gameover') {
      returnToMenu();
    }
  }
  if (e.code === 'KeyM') {
    Sound.unlock();
    const muted = Sound.toggleMute();
    soundToggle.textContent = muted ? '🔇' : '🔊';
  }
  if (state === 'menu' && (e.code === 'Space' || e.code === 'Enter')) { Sound.unlock(); startGame(); }
  if (state === 'menu' && e.code === 'KeyC') state = 'wardrobe';
  if (state === 'gameover' && (e.code === 'Space' || e.code === 'Enter')) { Sound.unlock(); startGame(); }
  if (state === 'paused' && (e.code === 'Space' || e.code === 'Enter')) state = 'playing';
});
document.addEventListener('keyup', e => keys[e.code] = false);

// === КНОПКИ УПРАВЛЕНИЯ (оптимизировано для тач) ===
function bindButton(id, prop) {
  const el = document.getElementById(id);
  if (!el) return;
  const press = (e) => {
    e.preventDefault();
    e.stopPropagation();
    Sound.unlock();
    touch[prop] = true;
    el.classList.add('active');
  };
  const release = (e) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    touch[prop] = false;
    el.classList.remove('active');
  };
  el.addEventListener('touchstart', press, { passive: false });
  el.addEventListener('touchend', release, { passive: false });
  el.addEventListener('touchcancel', release, { passive: false });
  el.addEventListener('mousedown', press);
  el.addEventListener('mouseup', release);
  el.addEventListener('mouseleave', release);
  // Блокируем контекстное меню по долгому тапу
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}
bindButton('leftBtn', 'left');
bindButton('rightBtn', 'right');
bindButton('fireBtn', 'fire');

// === СВАЙП ПО ЭКРАНУ (альтернативное управление) ===
// Игрок может водить пальцем по экрану — корабль следует за пальцем
let dragActive = false;
let dragStartX = 0;
let dragStartPlayerX = 0;

function getCanvasPos(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = (clientX - rect.left) / rect.width * W;
  const y = (clientY - rect.top) / rect.height * H;
  return { x, y };
}

canvas.addEventListener('touchstart', (e) => {
  Sound.unlock();
  const rect = canvas.getBoundingClientRect();
  const t = e.touches[0];
  const pos = getCanvasPos(t.clientX, t.clientY);

  if (state === 'menu') {
    if (pointInRect(pos.x, pos.y, getWardrobeBtnRect())) { state = 'wardrobe'; Sound.select(); e.preventDefault(); return; }
    if (pointInRect(pos.x, pos.y, getPlayBtnRect())) { startGame(); e.preventDefault(); return; }
    startGame();
    e.preventDefault();
  } else if (state === 'wardrobe') {
    for (const c of getOutfitCards()) {
      if (pointInRect(pos.x, pos.y, c)) { selectOutfit(c.id); e.preventDefault(); return; }
    }
    if (pointInRect(pos.x, pos.y, getClearScoresBtnRect())) {
      if (confirm('Удалить все рекорды?')) HighScore.clear();
      e.preventDefault(); return;
    }
    if (pointInRect(pos.x, pos.y, getBackBtnRect())) { state = 'menu'; Sound.select(); e.preventDefault(); return; }
  } else if (state === 'playing') {
    if (pointInRect(pos.x, pos.y, getInGameMenuBtnRect())) { returnToMenu(); e.preventDefault(); return; }
    // Свайп-управление: корабль следует за пальцем
    if (pos.y > 100) {
      dragActive = true;
      dragStartX = pos.x;
      dragStartPlayerX = player.x;
    }
  } else if (state === 'paused') {
    if (pointInRect(pos.x, pos.y, getPauseMenuBtnRect())) { returnToMenu(); e.preventDefault(); return; }
    state = 'playing';
    e.preventDefault();
  } else if (state === 'gameover') {
    if (pointInRect(pos.x, pos.y, getGameOverMenuBtnRect())) { returnToMenu(); e.preventDefault(); return; }
    startGame();
    e.preventDefault();
  }
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
  if (state !== 'playing' || !dragActive) return;
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const t = e.touches[0];
  const pos = getCanvasPos(t.clientX, t.clientY);
  // Плавно двигаем корабль к позиции пальца (ускоренное следование)
  const delta = pos.x - dragStartX;
  const target = dragStartPlayerX + delta * 1.2;
  player.x = Math.max(player.w / 2, Math.min(W - player.w / 2, target));
}, { passive: false });

canvas.addEventListener('touchend', (e) => {
  if (dragActive) {
    dragActive = false;
  }
}, { passive: true });

canvas.addEventListener('touchcancel', () => {
  dragActive = false;
  touch.fire = false;
});

// Клик мышью (для ПК)
canvas.addEventListener('click', (e) => {
  if (isMobile) return; // на мобильных уже обработано в touchstart
  Sound.unlock();
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (W / rect.width);
  const my = (e.clientY - rect.top) * (H / rect.height);

  if (state === 'menu') {
    if (pointInRect(mx, my, getWardrobeBtnRect())) { state = 'wardrobe'; Sound.select(); return; }
    if (pointInRect(mx, my, getPlayBtnRect())) { startGame(); return; }
    startGame();
  } else if (state === 'wardrobe') {
    for (const c of getOutfitCards()) {
      if (pointInRect(mx, my, c)) { selectOutfit(c.id); return; }
    }
    if (pointInRect(mx, my, getClearScoresBtnRect())) {
      if (confirm('Удалить все рекорды?')) HighScore.clear();
      return;
    }
    if (pointInRect(mx, my, getBackBtnRect())) { state = 'menu'; Sound.select(); }
  } else if (state === 'playing') {
    if (pointInRect(mx, my, getInGameMenuBtnRect())) { returnToMenu(); return; }
  } else if (state === 'paused') {
    if (pointInRect(mx, my, getPauseMenuBtnRect())) { returnToMenu(); return; }
    state = 'playing';
  } else if (state === 'gameover') {
    if (pointInRect(mx, my, getGameOverMenuBtnRect())) { returnToMenu(); return; }
    startGame();
  }
});

// Блокируем контекстное меню на канвасе
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// ============================================================
// ЗАПУСК ИГРЫ
// ============================================================
function startGame() {
  state = 'playing';
  score = 0;
  level = 1;
  lives = 3;
  elapsed = 0;
  spawnTimer = 0;
  bossTimer = 30000;
  boss = null;
  bossPending = false;
  screenShake = 0;
  bullets.length = 0;
  enemies.length = 0;
  enemyBullets.length = 0;
  particles.length = 0;
  powerups.length = 0;
  floatingTexts.length = 0;
  player.x = W / 2;
  player.cooldown = 0;
  player.invuln = 2000;
  player.weapon = 1;
  player.weaponTimer = 0;
  player.shield = 0;
  player.shieldTimer = 0;
  player.tilt = 0;
  player.bob = 0;
  gameOverRank = 0;
  fitCanvas();
}

// ============================================================
// СПАВН
// ============================================================
const ENEMY_TYPES = [
  { w: 36, h: 28, hp: 1, color: '#ff4466', speed: 60, score: 10, shootChance: 0.3 },
  { w: 44, h: 34, hp: 2, color: '#ffaa22', speed: 45, score: 20, shootChance: 0.5 },
  { w: 56, h: 42, hp: 3, color: '#aa44ff', speed: 30, score: 35, shootChance: 0.7 }
];

function spawnEnemy() {
  const r = Math.random();
  let idx;
  if (level === 1) idx = r < 0.7 ? 0 : 1;
  else if (level === 2) idx = r < 0.4 ? 0 : r < 0.85 ? 1 : 2;
  else idx = r < 0.25 ? 0 : r < 0.7 ? 1 : 2;
  const t = ENEMY_TYPES[idx];
  enemies.push({
    x: 40 + Math.random() * (W - 80), y: -50,
    w: t.w, h: t.h, hp: t.hp, maxHp: t.hp,
    color: t.color, speed: t.speed + level * 10,
    score: t.score, shootChance: t.shootChance,
    shootTimer: 800 + Math.random() * 1500,
    wobble: Math.random() * Math.PI * 2, age: 0
  });
}

function spawnBoss() {
  bossPending = false;
  Sound.bossAlert();
  Vibrate.long();
  boss = {
    x: W / 2, y: -120, w: 160, h: 120,
    hp: 40 + level * 15, maxHp: 40 + level * 15,
    color: '#ff00aa',
    entering: true, pattern: 0, patternTimer: 1500, shootTimer: 800,
    wobble: 0, score: 200 + level * 50
  };
}

// ============================================================
// БОНУСЫ
// ============================================================
const POWERUP_TYPES = [
  { type: 'weapon', color: '#00ffaa', symbol: '⚡', chance: 0.35 },
  { type: 'shield', color: '#00aaff', symbol: '🛡', chance: 0.35 },
  { type: 'life', color: '#ff4488', symbol: '❤', chance: 0.1 },
  { type: 'bomb', color: '#ffaa00', symbol: '💣', chance: 0.2 }
];

function maybeDropPowerup(x, y) {
  if (Math.random() > 0.18) return;
  const p = Math.random();
  let acc = 0;
  for (const t of POWERUP_TYPES) {
    acc += t.chance;
    if (p <= acc) { powerups.push({ x, y, w: 28, h: 28, vy: 80, ...t, wobble: 0 }); return; }
  }
}

function applyPowerup(p) {
  Sound.powerup();
  Vibrate.short();
  addFloatingText(player.x, player.y - 40, p.symbol + ' ' + ({
    weapon: 'ОРУЖИЕ+', shield: 'ЩИТ', life: '+1 ЖИЗНЬ', bomb: 'БОМБА'
  })[p.type], p.color);

  if (p.type === 'weapon') { player.weapon = Math.min(3, player.weapon + 1); player.weaponTimer = 12000; }
  else if (p.type === 'shield') { player.shield = Math.min(2, player.shield + 1); player.shieldTimer = 12000; }
  else if (p.type === 'life') { lives = Math.min(5, lives + 1); }
  else if (p.type === 'bomb') {
    for (const e of enemies) { explode(e.x + e.w / 2, e.y + e.h / 2, e.color, 15); score += Math.floor(e.score / 2); }
    enemies.length = 0; enemyBullets.length = 0;
    if (boss) { boss.hp -= 20; if (boss.hp <= 0) defeatBoss(); }
    screenShake = 20; Sound.bigExplosion(); Vibrate.medium();
  }
}

// ============================================================
// ЭФФЕКТЫ (с ограничением количества частиц)
// ============================================================
const MAX_PARTICLES = isMobile ? 150 : 300;

function explode(x, y, color, count = 15, speedMult = 1) {
  // Ограничиваем количество частиц для производительности
  if (particles.length > MAX_PARTICLES) return;
  const actualCount = isMobile ? Math.ceil(count * 0.7) : count;
  for (let i = 0; i < actualCount; i++) {
    if (particles.length > MAX_PARTICLES) break;
    const a = Math.random() * Math.PI * 2;
    const s = (Math.random() * 200 + 50) * speedMult;
    particles.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      life: 0.5 + Math.random() * 0.5, maxLife: 0.5 + Math.random() * 0.5,
      color, size: Math.random() * 3 + 1
    });
  }
}
function addFloatingText(x, y, text, color) {
  floatingTexts.push({ x, y, text, color, life: 1.2, maxLife: 1.2 });
}
function rects(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// ============================================================
// ОБНОВЛЕНИЕ
// ============================================================
function update(dt) {
  for (const s of stars) {
    s.y += s.speed * (1 + s.depth) * dt;
    if (s.y > H) { s.y = -5; s.x = Math.random() * W; }
  }
  backgroundHue = (backgroundHue + dt * 10) % 360;

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; p.vx *= 0.98;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const t = floatingTexts[i];
    t.y -= 40 * dt; t.life -= dt;
    if (t.life <= 0) floatingTexts.splice(i, 1);
  }
  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 60);

  if (state !== 'playing') return;

  elapsed += dt * 1000;

  const speed = player.speed;
  const moveLeft = keys['ArrowLeft'] || keys['KeyA'] || touch.left;
  const moveRight = keys['ArrowRight'] || keys['KeyD'] || touch.right;
  let moveDir = 0;
  if (moveLeft) { player.x -= speed * dt; moveDir = -1; }
  if (moveRight) { player.x += speed * dt; moveDir = 1; }
  player.x = Math.max(player.w / 2, Math.min(W - player.w / 2, player.x));

  const targetTilt = moveDir * 0.25;
  player.tilt += (targetTilt - player.tilt) * Math.min(1, dt * 12);
  player.bob += dt * 4;

  if (player.invuln > 0) player.invuln -= dt * 1000;
  if (player.weaponTimer > 0) { player.weaponTimer -= dt * 1000; if (player.weaponTimer <= 0) player.weapon = 1; }
  if (player.shieldTimer > 0) { player.shieldTimer -= dt * 1000; if (player.shieldTimer <= 0) player.shield = 0; }

  player.cooldown -= dt * 1000;
  const firing = keys['Space'] || keys['KeyW'] || keys['ArrowUp'] || touch.fire;
  if (firing && player.cooldown <= 0) {
    shoot();
    player.cooldown = player.weapon === 1 ? 180 : 200;
  }

  if (!boss && !bossPending) {
    spawnTimer -= dt * 1000;
    const spawnInterval = Math.max(400, 1200 - level * 80);
    if (spawnTimer <= 0) { spawnEnemy(); spawnTimer = spawnInterval; }
  }

  if (!boss && !bossPending) {
    bossTimer -= dt * 1000;
    if (bossTimer <= 0 && level >= 2) {
      bossPending = true;
      for (const e of enemies) explode(e.x + e.w / 2, e.y + e.h / 2, e.color, 10);
      enemies.length = 0;
      setTimeout(() => { if (state === 'playing') spawnBoss(); }, 1500);
      addFloatingText(W / 2, H / 2, '⚠ БОСС ⚠', '#ff00aa');
    }
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.x += (b.vx || 0) * dt;
    b.y -= b.speed * dt;
    if (b.y < -20 || b.x < -20 || b.x > W + 20) bullets.splice(i, 1);
  }

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.age += dt * 1000; e.wobble += dt * 2;
    e.y += e.speed * dt; e.x += Math.sin(e.wobble) * 30 * dt;

    if (e.y > 0 && e.y < H - 200) {
      e.shootTimer -= dt * 1000;
      if (e.shootTimer <= 0 && Math.random() < e.shootChance) {
        enemyBullets.push({ x: e.x + e.w / 2, y: e.y + e.h, w: 6, h: 12, speed: 280 + level * 20 });
        e.shootTimer = 1500 + Math.random() * 1500;
      }
    }

    if (e.y > H) { enemies.splice(i, 1); hitPlayer(); continue; }

    let killed = false;
    for (let j = bullets.length - 1; j >= 0; j--) {
      const b = bullets[j];
      if (rects({ x: e.x, y: e.y, w: e.w, h: e.h }, { x: b.x - 2, y: b.y, w: b.w || 4, h: b.h })) {
        e.hp -= b.damage; bullets.splice(j, 1);
        explode(e.x + e.w / 2, e.y + e.h / 2, e.color, 5);
        Sound.enemyHit();
        if (e.hp <= 0) {
          score += e.score;
          explode(e.x + e.w / 2, e.y + e.h / 2, e.color, 20);
          Sound.explosion();
          maybeDropPowerup(e.x + e.w / 2, e.y + e.h / 2);
          enemies.splice(i, 1); killed = true; break;
        }
      }
    }
    if (killed) continue;

    if (rects({ x: e.x, y: e.y, w: e.w, h: e.h },
              { x: player.x - player.w / 2, y: player.y - player.h / 2, w: player.w, h: player.h })) {
      explode(e.x + e.w / 2, e.y + e.h / 2, e.color, 25);
      enemies.splice(i, 1); hitPlayer();
    }
  }

  if (boss) updateBoss(dt);

  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    const b = enemyBullets[i];
    b.x += (b.vx || 0) * dt; b.y += (b.vy || b.speed || 0) * dt;
    if (b.life !== undefined) b.life -= dt;
    if (b.y > H + 20 || b.x < -20 || b.x > W + 20 || (b.life !== undefined && b.life <= 0)) {
      enemyBullets.splice(i, 1); continue;
    }
    if (rects({ x: b.x - 3, y: b.y, w: b.w, h: b.h },
              { x: player.x - player.w / 2, y: player.y - player.h / 2, w: player.w, h: player.h })) {
      enemyBullets.splice(i, 1); hitPlayer();
    }
  }

  for (let i = powerups.length - 1; i >= 0; i--) {
    const p = powerups[i];
    p.y += p.vy * dt; p.wobble += dt * 5;
    if (p.y > H + 20) { powerups.splice(i, 1); continue; }
    if (rects({ x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h },
              { x: player.x - player.w / 2, y: player.y - player.h / 2, w: player.w, h: player.h })) {
      applyPowerup(p); powerups.splice(i, 1);
    }
  }

  const newLevel = 1 + Math.floor(score / 200);
  if (newLevel > level) {
    level = newLevel;
    Sound.levelUp();
    addFloatingText(W / 2, H / 2 - 100, `УРОВЕНЬ ${level}`, '#44ff88');
  }
}

function shoot() {
  Sound.shoot();
  if (player.weapon === 1) {
    bullets.push({ x: player.x, y: player.y - 20, w: 4, h: 14, speed: 600, damage: 1 });
  } else if (player.weapon === 2) {
    bullets.push({ x: player.x - 10, y: player.y - 15, w: 4, h: 14, speed: 600, damage: 1 });
    bullets.push({ x: player.x + 10, y: player.y - 15, w: 4, h: 14, speed: 600, damage: 1 });
  } else {
    bullets.push({ x: player.x, y: player.y - 20, w: 4, h: 14, speed: 650, damage: 1, vx: 0 });
    bullets.push({ x: player.x - 12, y: player.y - 15, w: 4, h: 14, speed: 600, damage: 1, vx: -150 });
    bullets.push({ x: player.x + 12, y: player.y - 15, w: 4, h: 14, speed: 600, damage: 1, vx: 150 });
  }
}

function updateBoss(dt) {
  const b = boss;
  b.wobble += dt * 2;
  if (b.entering) { b.y += 80 * dt; if (b.y >= 80) { b.y = 80; b.entering = false; } return; }
  b.x = W / 2 + Math.sin(b.wobble * 0.7) * (W / 2 - b.w / 2 - 20);

  b.patternTimer -= dt * 1000; b.shootTimer -= dt * 1000;
  if (b.patternTimer <= 0) { b.pattern = (b.pattern + 1) % 3; b.patternTimer = 3000; }

  if (b.shootTimer <= 0) {
    const bx = b.x, by = b.y + b.h;
    if (b.pattern === 0) {
      for (let a = -3; a <= 3; a++) {
        const angle = a * 0.25 + Math.PI / 2;
        enemyBullets.push({ x: bx, y: by, w: 8, h: 8, vx: Math.cos(angle) * 220, vy: Math.sin(angle) * 220, speed: 0, life: 6 });
      }
      b.shootTimer = 900;
    } else if (b.pattern === 1) {
      const dx = player.x - bx, dy = player.y - by;
      for (let k = -1; k <= 1; k++) {
        const angle = Math.atan2(dy, dx) + k * 0.1;
        enemyBullets.push({ x: bx, y: by, w: 8, h: 8, vx: Math.cos(angle) * 320, vy: Math.sin(angle) * 320, speed: 0, life: 6 });
      }
      b.shootTimer = 700;
    } else {
      for (let a = 0; a < 12; a++) {
        const angle = (a / 12) * Math.PI * 2;
        enemyBullets.push({ x: bx, y: by, w: 8, h: 8, vx: Math.cos(angle) * 180, vy: Math.sin(angle) * 180, speed: 0, life: 6 });
      }
      b.shootTimer = 1400;
    }
  }

  for (let j = bullets.length - 1; j >= 0; j--) {
    const bl = bullets[j];
    if (rects({ x: b.x - b.w / 2, y: b.y, w: b.w, h: b.h }, { x: bl.x - 2, y: bl.y, w: bl.w || 4, h: bl.h })) {
      b.hp -= bl.damage; bullets.splice(j, 1);
      explode(bl.x, bl.y, b.color, 4); Sound.enemyHit();
      if (b.hp <= 0) { defeatBoss(); return; }
    }
  }
  if (rects({ x: b.x - b.w / 2, y: b.y, w: b.w, h: b.h },
            { x: player.x - player.w / 2, y: player.y - player.h / 2, w: player.w, h: player.h })) hitPlayer();
}

function defeatBoss() {
  if (!boss) return;
  const b = boss;
  Sound.bigExplosion(); Vibrate.long(); screenShake = 30;
  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      explode(b.x + (Math.random() - 0.5) * b.w, b.y + (Math.random() - 0.5) * b.h, '#ffaa00', 25, 1.5);
    }, i * 100);
  }
  score += b.score;
  addFloatingText(b.x, b.y, `+${b.score}`, '#ffaa00');
  enemyBullets.length = 0; boss = null; bossTimer = 45000;
  powerups.push({ x: b.x - 40, y: b.y, w: 28, h: 28, vy: 80, ...POWERUP_TYPES[0], wobble: 0 });
  powerups.push({ x: b.x + 40, y: b.y, w: 28, h: 28, vy: 80, ...POWERUP_TYPES[1], wobble: 0 });
}

function hitPlayer() {
  if (player.invuln > 0) return;
  if (player.shield > 0) {
    player.shield--; player.invuln = 800;
    Sound.enemyHit(); Vibrate.medium();
    explode(player.x, player.y, '#00aaff', 20);
    addFloatingText(player.x, player.y - 40, 'ЩИТ!', '#00aaff');
    return;
  }
  lives--; player.invuln = 1800; screenShake = 15;
  explode(player.x, player.y, getSelectedOutfit().glow, 30);
  Sound.playerHit(); Vibrate.long();
  if (lives <= 0) {
    state = 'gameover';
    Sound.gameOver();
    gameOverRank = HighScore.submit(score);
  }
}

// ============================================================
// ОТРИСОВКА
// ============================================================
function draw() {
  ctx.save();
  if (screenShake > 0) {
    ctx.translate((Math.random() - 0.5) * screenShake, (Math.random() - 0.5) * screenShake);
  }

  ctx.clearRect(-20, -20, W + 40, H + 40);

  const grad = ctx.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, H);
  grad.addColorStop(0, `hsl(${230 + Math.sin(backgroundHue * Math.PI / 180) * 20}, 40%, 15%)`);
  grad.addColorStop(1, '#05050f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  for (const s of stars) {
    ctx.fillStyle = `rgba(255,255,255,${0.2 + s.r * 0.35 + s.depth * 0.2})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }

  if (state === 'menu') { drawMenu(); ctx.restore(); return; }
  if (state === 'wardrobe') { drawWardrobe(); ctx.restore(); return; }

  if (!(player.invuln > 0 && Math.floor(player.invuln / 80) % 2 === 0)) drawPlayer();

  if (player.shield > 0) {
    ctx.strokeStyle = `rgba(0, 170, 255, ${0.5 + Math.sin(elapsed / 100) * 0.3})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(player.x, player.y, 32 + player.shield * 4, 0, Math.PI * 2); ctx.stroke();
  }

  ctx.fillStyle = '#44ffcc'; ctx.shadowColor = '#44ffcc'; ctx.shadowBlur = 10;
  for (const b of bullets) ctx.fillRect(b.x - 2, b.y, b.w || 4, b.h);
  ctx.shadowBlur = 0;

  for (const e of enemies) drawEnemy(e);
  if (boss) drawBoss(boss);

  ctx.shadowBlur = 8;
  for (const b of enemyBullets) {
    ctx.fillStyle = boss ? '#ff00aa' : '#ff4466';
    ctx.shadowColor = ctx.fillStyle;
    ctx.beginPath(); ctx.arc(b.x, b.y + b.h / 2, (b.w || 6) / 2 + 1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.shadowBlur = 0;

  for (const p of powerups) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.wobble) * 0.3);
    ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 15;
    ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(p.symbol, 0, 1);
    ctx.restore();
  }

  for (const p of particles) {
    ctx.globalAlpha = p.life / p.maxLife;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  for (const t of floatingTexts) {
    ctx.globalAlpha = t.life / t.maxLife;
    ctx.fillStyle = t.color;
    ctx.font = 'bold 20px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;

  drawHUD();

  if (state === 'playing') {
    drawButton(getInGameMenuBtnRect(), '🏠 Меню', '#ffaa00', '#3d2a00', 14);
  }

  if (state === 'paused') drawPause();
  if (state === 'gameover') drawGameOver();

  ctx.restore();
}

function drawPlayer() {
  const outfit = getSelectedOutfit();
  const x = player.x, y = player.y;
  const bob = Math.sin(player.bob) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(player.tilt);
  ctx.shadowColor = outfit.glow;
  ctx.shadowBlur = 15;
  outfit.draw(ctx, { bob, tilt: player.tilt, t: elapsed });
  ctx.restore();
  ctx.shadowBlur = 0;
}

function drawEnemy(e) {
  ctx.fillStyle = e.color; ctx.shadowColor = e.color; ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(e.x + e.w / 2, e.y + e.h);
  ctx.lineTo(e.x, e.y + e.h * 0.4);
  ctx.lineTo(e.x + e.w * 0.25, e.y);
  ctx.lineTo(e.x + e.w * 0.75, e.y);
  ctx.lineTo(e.x + e.w, e.y + e.h * 0.4);
  ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;
  if (e.hp < e.maxHp) {
    ctx.fillStyle = '#000'; ctx.fillRect(e.x, e.y - 6, e.w, 3);
    ctx.fillStyle = '#ff5566'; ctx.fillRect(e.x, e.y - 6, e.w * (e.hp / e.maxHp), 3);
  }
}

function drawBoss(b) {
  const hpPct = b.hp / b.maxHp;
  ctx.save(); ctx.translate(b.x, b.y);
  const wob = Math.sin(b.wobble * 3) * 4;
  ctx.shadowColor = b.color; ctx.shadowBlur = 30;
  ctx.fillStyle = b.color;
  ctx.beginPath();
  ctx.moveTo(-b.w / 2, 0);
  ctx.lineTo(-b.w / 2 + 20, -b.h * 0.6);
  ctx.lineTo(0, -b.h + wob);
  ctx.lineTo(b.w / 2 - 20, -b.h * 0.6);
  ctx.lineTo(b.w / 2, 0);
  ctx.lineTo(b.w / 2 - 30, b.h * 0.4);
  ctx.lineTo(0, b.h * 0.6);
  ctx.lineTo(-b.w / 2 + 30, b.h * 0.4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.shadowBlur = 20;
  ctx.beginPath(); ctx.arc(0, -b.h * 0.3, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff0044';
  ctx.beginPath(); ctx.arc(Math.sin(b.wobble * 2) * 5, -b.h * 0.3, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.shadowBlur = 0;

  const barW = W - 60, barX = 30, barY = 20;
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(barX, barY, barW, 16);
  ctx.fillStyle = '#ff0044'; ctx.fillRect(barX, barY, barW * hpPct, 16);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(barX, barY, barW, 16);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('БОСС', W / 2, barY + 8);
  ctx.textBaseline = 'alphabetic';
}

function drawHUD() {
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Очки: ${score}`, 15, 30);
  ctx.fillText(`Уровень: ${level}`, 15, 55);
  ctx.font = '14px "Segoe UI", sans-serif';
  ctx.fillStyle = '#888';
  ctx.fillText(`Рекорд: ${HighScore.best()}`, 15, 76);

  if (player.weapon > 1 || player.shield > 0) {
    ctx.textAlign = 'left';
    ctx.font = 'bold 14px "Segoe UI"';
    ctx.fillStyle = '#00ffaa';
    if (player.weapon > 1) {
      ctx.fillText(`⚡ Оружие ур.${player.weapon} (${Math.ceil(player.weaponTimer / 1000)}с)`, 15, 100);
    }
    ctx.fillStyle = '#00aaff';
    if (player.shield > 0) {
      ctx.fillText(`🛡 Щит ×${player.shield}`, 15, 120);
    }
  }

  ctx.textAlign = 'right';
  ctx.font = 'bold 20px "Segoe UI"';
  ctx.fillStyle = '#ff4466';
  ctx.fillText('❤'.repeat(Math.max(0, lives)), W - 70, 30);
}

function drawPause() {
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 44px "Segoe UI", sans-serif';
  ctx.fillText('ПАУЗА', W / 2, H / 2 - 40);

  ctx.font = '16px "Segoe UI"';
  ctx.fillStyle = '#aaa';
  ctx.fillText('P / Пробел — продолжить', W / 2, H / 2 + 10);
  ctx.fillText('Esc — выйти в меню', W / 2, H / 2 + 35);

  drawButton(getPauseMenuBtnRect(), '🏠 В МЕНЮ', '#ffaa00', '#3d2a00');
}

function drawMenu() {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 48px "Segoe UI", sans-serif';
  ctx.shadowColor = '#4a4aff';
  ctx.shadowBlur = 20;
  ctx.fillText('КОСМИЧЕСКИЙ', W / 2, 100);
  ctx.fillText('ЗАЩИТНИК', W / 2, 155);
  ctx.shadowBlur = 0;

  ctx.font = '16px "Segoe UI", sans-serif';
  ctx.fillStyle = '#aaa';
  ctx.fillText('v4.0 — мобильная версия', W / 2, 190);

  const outfit = getSelectedOutfit();
  ctx.save();
  ctx.translate(W / 2, 340);
  ctx.scale(2.5, 2.5);
  ctx.shadowColor = outfit.glow;
  ctx.shadowBlur = 20;
  outfit.draw(ctx, { bob: 0, tilt: 0, t: elapsed });
  ctx.restore();
  ctx.shadowBlur = 0;

  ctx.fillStyle = outfit.glow;
  ctx.font = 'bold 20px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${outfit.icon} ${outfit.name}`, W / 2, 460);

  drawButton(getPlayBtnRect(), '▶ ИГРАТЬ', '#44ff88', '#1a3d2a');
  drawButton(getWardrobeBtnRect(), '👕 ГАРДЕРОБ (C)', '#4a4aff', '#1a1a3d');

  ctx.fillStyle = '#888';
  ctx.font = '14px "Segoe UI"';
  ctx.textAlign = 'center';
  ctx.fillText('← → / A D — движение   •   Пробел — выстрел', W / 2, H - 110);
  ctx.fillText('P — пауза   •   M — звук   •   Esc — в меню', W / 2, H - 85);
  const best = HighScore.best();
  ctx.fillStyle = '#ffaa00';
  ctx.font = 'bold 16px "Segoe UI"';
  ctx.fillText(`🏆 Рекорд: ${best}`, W / 2, H - 60);
}

function drawWardrobe() {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 36px "Segoe UI", sans-serif';
  ctx.shadowColor = '#4a4aff';
  ctx.shadowBlur = 15;
  ctx.fillText('👕 ГАРДЕРОБ', W / 2, 60);
  ctx.shadowBlur = 0;

  ctx.font = '14px "Segoe UI"';
  ctx.fillStyle = '#888';
  ctx.fillText('Выбери модель корабля-одежды', W / 2, 90);

  const cards = getOutfitCards();
  for (let i = 0; i < OUTFITS.length; i++) {
    const outfit = OUTFITS[i];
    const c = cards[i];
    const selected = outfit.id === selectedOutfitId;

    ctx.fillStyle = selected ? 'rgba(74, 74, 255, 0.35)' : 'rgba(30, 30, 60, 0.6)';
    ctx.strokeStyle = selected ? outfit.glow : 'rgba(74, 74, 255, 0.4)';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(c.x, c.y, c.w, c.h, 8); ctx.fill(); ctx.stroke();

    ctx.save();
    ctx.translate(c.x + c.w / 2, c.y + 55);
    ctx.scale(1.5, 1.5);
    ctx.shadowColor = outfit.glow;
    ctx.shadowBlur = selected ? 15 : 5;
    outfit.draw(ctx, { bob: 0, tilt: 0, t: elapsed });
    ctx.restore();
    ctx.shadowBlur = 0;

    ctx.fillStyle = selected ? outfit.glow : '#ccc';
    ctx.font = 'bold 15px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${outfit.icon} ${outfit.name}`, c.x + c.w / 2, c.y + c.h - 12);
  }

  drawButton(getBackBtnRect(), '← Назад', '#666', '#222');
  drawButton(getClearScoresBtnRect(), '🗑 Сбросить рекорды', '#ff4466', '#3d0a15', 12);
}

function drawButton(r, text, borderColor, fillColor, fontSize = 18) {
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  roundRect(r.x, r.y, r.w, r.h, 8);
  ctx.fill(); ctx.stroke();

  ctx.fillStyle = borderColor;
  ctx.font = `bold ${fontSize}px "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, r.x + r.w / 2, r.y + r.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawGameOver() {
  ctx.fillStyle = 'rgba(0,0,0,0.8)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';

  ctx.fillStyle = '#ff4466';
  ctx.font = 'bold 50px "Segoe UI", sans-serif';
  ctx.shadowColor = '#ff4466';
  ctx.shadowBlur = 20;
  ctx.fillText('ИГРА ОКОНЧЕНА', W / 2, H / 2 - 170);
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 32px "Segoe UI", sans-serif';
  ctx.fillText(`Счёт: ${score}`, W / 2, H / 2 - 100);

  if (gameOverRank > 0 && gameOverRank <= 5) {
    ctx.fillStyle = '#ffaa00';
    ctx.font = 'bold 24px "Segoe UI"';
    ctx.fillText(`🏆 МЕСТО №${gameOverRank} В РЕКОРДАХ!`, W / 2, H / 2 - 60);
  }

  const scores = HighScore.getScores();
  if (scores.length) {
    ctx.font = 'bold 18px "Segoe UI"';
    ctx.fillStyle = '#ffaa00';
    ctx.fillText('ЛУЧШИЕ РЕЗУЛЬТАТЫ', W / 2, H / 2 + 0);
    ctx.font = '16px "Segoe UI"';
    const showCount = Math.min(scores.length, 5);
    for (let i = 0; i < showCount; i++) {
      const s = scores[i];
      const medal = ['🥇', '🥈', '🥉', '4.', '5.'][i];
      const highlight = (i === gameOverRank - 1);
      ctx.fillStyle = highlight ? '#44ff88' : '#ccc';
      ctx.fillText(`${medal} ${s.score} — ${s.date}`, W / 2, H / 2 + 30 + i * 24);
    }
  }

  ctx.fillStyle = '#44ff88';
  ctx.font = 'bold 18px "Segoe UI"';
  ctx.fillText('ПРОБЕЛ или клик — сыграть снова', W / 2, H - 150);

  drawButton(getGameOverMenuBtnRect(), '🏠 В МЕНЮ', '#ffaa00', '#3d2a00');
}

// ============================================================
// ИГРОВОЙ ЦИКЛ
// ============================================================
let rafId = null;
let paused = false;

function loop(timestamp) {
  if (paused) { rafId = null; return; }
  if (!lastTime) lastTime = timestamp;
  let dt = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  if (dt > 0.1) dt = 0.1;
  update(dt);
  draw();
  rafId = requestAnimationFrame(loop);
}

// Пауза при сворачивании вкладки — экономия батареи
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    paused = true;
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (state === 'playing') state = 'paused';
  } else {
    paused = false;
    lastTime = 0;
    rafId = requestAnimationFrame(loop);
  }
});

// Блокируем зум жестами
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault());
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
  const now = Date.now();
  if (now - lastTouchEnd < 300) e.preventDefault();
  lastTouchEnd = now;
}, { passive: false });

// Запуск
fitCanvas();
rafId = requestAnimationFrame(loop);
</script>
</body>
</html>
