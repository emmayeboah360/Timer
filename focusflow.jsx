import { useState, useEffect, useRef, useCallback } from "react";

// ─── CSS injection ───────────────────────────────────────────────────────────
const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@300;400;700&family=DM+Sans:wght@300;400;500&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg: #050810;
  --bg2: #080d1a;
  --glass: rgba(255,255,255,0.04);
  --glass2: rgba(255,255,255,0.07);
  --border: rgba(255,255,255,0.08);
  --accent: #7c6dfa;
  --accent2: #a78bfa;
  --glow: rgba(124,109,250,0.4);
  --text: #e8e6f0;
  --muted: #6b6880;
  --danger: #f87171;
  --success: #34d399;
  --warn: #fbbf24;
}

body { background: var(--bg); color: var(--text); font-family: 'DM Sans', sans-serif; overflow-x: hidden; }

.app { min-height: 100vh; position: relative; }

/* Stars background */
.stars { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; }
.star { position: absolute; border-radius: 50%; background: white; animation: twinkle linear infinite; }
@keyframes twinkle { 0%,100%{opacity:0.1} 50%{opacity:0.8} }

/* Floating orbs */
.orb { position: fixed; border-radius: 50%; filter: blur(80px); pointer-events: none; z-index: 0; animation: floatOrb ease-in-out infinite; }
@keyframes floatOrb { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-30px) scale(1.05)} }

/* Layout */
.layout { display: flex; min-height: 100vh; position: relative; z-index: 1; }

/* Sidebar */
.sidebar { width: 72px; background: rgba(5,8,16,0.8); border-right: 1px solid var(--border); display: flex; flex-direction: column; align-items: center; padding: 20px 0; gap: 8px; position: fixed; height: 100vh; z-index: 100; backdrop-filter: blur(20px); }
.logo { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 18px; color: var(--accent2); margin-bottom: 16px; cursor: default; }
.nav-btn { width: 44px; height: 44px; border-radius: 12px; border: 1px solid transparent; background: transparent; color: var(--muted); cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 18px; transition: all 0.2s; position: relative; }
.nav-btn:hover { background: var(--glass2); color: var(--text); border-color: var(--border); }
.nav-btn.active { background: rgba(124,109,250,0.15); color: var(--accent2); border-color: rgba(124,109,250,0.3); }
.nav-btn.active::before { content:''; position:absolute; left:0; top:50%; transform:translateY(-50%); width:3px; height:24px; background: var(--accent); border-radius:0 3px 3px 0; left:-1px; }

/* Main content */
.main { margin-left: 72px; flex: 1; padding: 32px; min-height: 100vh; }

/* Glass card */
.card { background: var(--glass); backdrop-filter: blur(20px); border: 1px solid var(--border); border-radius: 20px; padding: 24px; }
.card-sm { padding: 16px; border-radius: 14px; }

/* Timer page */
.timer-page { display: grid; grid-template-columns: 1fr 320px; gap: 24px; max-width: 1100px; }
.timer-center { display: flex; flex-direction: column; align-items: center; gap: 24px; }

/* Circular timer */
.ring-wrap { position: relative; display: flex; align-items: center; justify-content: center; }
.ring-svg { transform: rotate(-90deg); }
.ring-track { fill: none; stroke: rgba(255,255,255,0.06); }
.ring-progress { fill: none; stroke-linecap: round; transition: stroke-dashoffset 0.5s ease, stroke 0.3s ease; }
.ring-inner { position: absolute; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
.timer-display { font-family: 'JetBrains Mono', monospace; font-size: 56px; font-weight: 700; letter-spacing: -2px; line-height: 1; }
.timer-label { font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: var(--muted); font-family: 'Syne', sans-serif; }

@keyframes warningPulse { 0%,100%{filter:drop-shadow(0 0 8px #f87171)} 50%{filter:drop-shadow(0 0 24px #f87171)} }
@keyframes glow-pulse { 0%,100%{filter:drop-shadow(0 0 8px var(--glow))} 50%{filter:drop-shadow(0 0 24px var(--glow))} }
.ring-wrap.active { animation: glow-pulse 2s ease-in-out infinite; }
.ring-wrap.warning { animation: warningPulse 0.6s ease-in-out infinite; }

/* Controls */
.controls { display: flex; gap: 12px; align-items: center; }
.btn { border: none; cursor: pointer; border-radius: 12px; font-family: 'DM Sans', sans-serif; font-weight: 500; transition: all 0.2s; display: flex; align-items: center; gap: 8px; }
.btn-icon { width: 52px; height: 52px; border-radius: 50%; font-size: 18px; background: var(--glass2); border: 1px solid var(--border); color: var(--text); display: flex; align-items: center; justify-content: center; }
.btn-icon:hover { transform: scale(1.08); background: rgba(255,255,255,0.1); }
.btn-play { width: 68px; height: 68px; font-size: 22px; background: linear-gradient(135deg, var(--accent), #9333ea); border: 1px solid rgba(124,109,250,0.5); color: white; box-shadow: 0 8px 32px rgba(124,109,250,0.4); }
.btn-play:hover { transform: scale(1.06); box-shadow: 0 12px 40px rgba(124,109,250,0.6); }
.btn-sm { padding: 8px 16px; font-size: 13px; background: var(--glass); border: 1px solid var(--border); color: var(--text); }
.btn-sm:hover { background: var(--glass2); }
.btn-accent { background: linear-gradient(135deg, var(--accent), #9333ea); color: white; padding: 10px 20px; font-size: 14px; box-shadow: 0 4px 20px var(--glow); }
.btn-accent:hover { transform: translateY(-1px); box-shadow: 0 8px 30px var(--glow); }

/* Presets */
.presets { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.preset-btn { padding: 6px 14px; border-radius: 20px; font-size: 12px; font-family: 'JetBrains Mono', monospace; background: var(--glass); border: 1px solid var(--border); color: var(--muted); cursor: pointer; transition: all 0.2s; }
.preset-btn:hover, .preset-btn.active { background: rgba(124,109,250,0.15); color: var(--accent2); border-color: rgba(124,109,250,0.4); }

/* Mode tabs */
.mode-tabs { display: flex; gap: 4px; background: var(--glass); border: 1px solid var(--border); border-radius: 14px; padding: 4px; }
.mode-tab { padding: 8px 18px; border-radius: 10px; border: none; background: transparent; color: var(--muted); cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500; transition: all 0.2s; }
.mode-tab.active { background: rgba(124,109,250,0.2); color: var(--accent2); }

/* Sidebar panel (right) */
.side-panel { display: flex; flex-direction: column; gap: 16px; }

/* Sound mixer */
.sound-item { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); }
.sound-item:last-child { border: none; }
.sound-icon { width: 36px; height: 36px; border-radius: 10px; background: var(--glass2); border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; cursor: pointer; transition: all 0.2s; }
.sound-icon.playing { background: rgba(124,109,250,0.2); border-color: rgba(124,109,250,0.4); }
.sound-info { flex: 1; }
.sound-name { font-size: 13px; font-weight: 500; }
.sound-vol { font-size: 11px; color: var(--muted); margin-top: 4px; }
.slider { -webkit-appearance: none; appearance: none; width: 100%; height: 3px; border-radius: 2px; background: var(--border); outline: none; cursor: pointer; }
.slider::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; border-radius: 50%; background: var(--accent2); cursor: pointer; }

/* Stats */
.stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.stat-card { background: var(--glass); border: 1px solid var(--border); border-radius: 14px; padding: 16px; text-align: center; }
.stat-val { font-family: 'Syne', sans-serif; font-size: 26px; font-weight: 700; color: var(--accent2); }
.stat-lbl { font-size: 11px; color: var(--muted); margin-top: 2px; }

/* Tasks */
.task-item { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 10px; background: var(--glass); border: 1px solid var(--border); margin-bottom: 8px; transition: all 0.2s; }
.task-item:hover { border-color: rgba(124,109,250,0.3); }
.task-check { width: 20px; height: 20px; border-radius: 6px; border: 1.5px solid var(--muted); background: transparent; cursor: pointer; flex-shrink: 0; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
.task-check.done { background: var(--accent); border-color: var(--accent); }
.task-text { flex: 1; font-size: 14px; }
.task-text.done { text-decoration: line-through; color: var(--muted); }
.task-priority { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.task-input { width: 100%; background: var(--glass); border: 1px solid var(--border); border-radius: 10px; padding: 10px 14px; color: var(--text); font-family: 'DM Sans', sans-serif; font-size: 14px; outline: none; margin-bottom: 8px; }
.task-input:focus { border-color: rgba(124,109,250,0.5); }
.task-input::placeholder { color: var(--muted); }

/* Pomodoro */
.pomo-sessions { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
.pomo-dot { width: 12px; height: 12px; border-radius: 50%; background: var(--border); transition: all 0.3s; }
.pomo-dot.done { background: var(--accent); box-shadow: 0 0 8px var(--glow); }
.pomo-dot.current { background: var(--accent2); animation: pulseDot 1s ease-in-out infinite; }
@keyframes pulseDot { 0%,100%{transform:scale(1)} 50%{transform:scale(1.3)} }

/* Lap list */
.lap-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--border); font-family: 'JetBrains Mono', monospace; font-size: 13px; }
.lap-item:first-child { color: var(--success); }

/* Page title */
.page-title { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 700; margin-bottom: 24px; }

/* Analytics page */
.analytics-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
.big-stat { background: var(--glass); border: 1px solid var(--border); border-radius: 18px; padding: 20px; }
.big-stat-val { font-family: 'Syne', sans-serif; font-size: 36px; font-weight: 800; background: linear-gradient(135deg, var(--accent2), #60a5fa); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
.big-stat-lbl { font-size: 12px; color: var(--muted); margin-top: 4px; }
.big-stat-trend { font-size: 11px; color: var(--success); margin-top: 6px; }

/* Heatmap */
.heatmap { display: grid; grid-template-columns: repeat(53, 1fr); gap: 3px; }
.hm-cell { aspect-ratio: 1; border-radius: 2px; background: var(--border); transition: all 0.2s; cursor: pointer; }
.hm-cell:hover { transform: scale(1.2); }

/* Bar chart */
.bar-chart { display: flex; align-items: flex-end; gap: 8px; height: 140px; }
.bar-wrap { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; height: 100%; }
.bar { width: 100%; border-radius: 6px 6px 0 0; background: linear-gradient(to top, var(--accent), var(--accent2)); min-height: 4px; transition: height 0.6s cubic-bezier(0.34,1.56,0.64,1); }
.bar-lbl { font-size: 10px; color: var(--muted); font-family: 'JetBrains Mono', monospace; }

/* Badges */
.badges-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }
.badge-card { background: var(--glass); border: 1px solid var(--border); border-radius: 16px; padding: 16px; text-align: center; transition: all 0.3s; }
.badge-card.unlocked { border-color: rgba(124,109,250,0.4); background: rgba(124,109,250,0.08); }
.badge-card.unlocked:hover { transform: translateY(-3px); box-shadow: 0 8px 30px rgba(124,109,250,0.2); }
.badge-icon { font-size: 32px; margin-bottom: 8px; display: block; }
.badge-name { font-size: 12px; font-weight: 600; font-family: 'Syne', sans-serif; }
.badge-desc { font-size: 10px; color: var(--muted); margin-top: 3px; }
.badge-locked { filter: grayscale(1) opacity(0.4); }

/* XP bar */
.xp-bar-wrap { background: var(--border); border-radius: 10px; height: 8px; overflow: hidden; }
.xp-bar { height: 100%; border-radius: 10px; background: linear-gradient(90deg, var(--accent), var(--accent2)); transition: width 0.6s cubic-bezier(0.34,1.56,0.64,1); }

/* Settings */
.settings-section { margin-bottom: 28px; }
.settings-title { font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 600; color: var(--muted); letter-spacing: 2px; text-transform: uppercase; margin-bottom: 14px; }
.theme-swatches { display: flex; gap: 10px; flex-wrap: wrap; }
.swatch { width: 40px; height: 40px; border-radius: 50%; cursor: pointer; border: 3px solid transparent; transition: all 0.2s; }
.swatch.active { border-color: white; transform: scale(1.1); }
.toggle-row { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--border); }
.toggle { position: relative; width: 44px; height: 24px; }
.toggle input { opacity: 0; width: 0; height: 0; }
.toggle-slider { position: absolute; inset: 0; background: var(--border); border-radius: 24px; cursor: pointer; transition: 0.3s; }
.toggle-slider:before { content:''; position:absolute; width:18px; height:18px; left:3px; top:3px; background:var(--muted); border-radius:50%; transition:0.3s; }
input:checked + .toggle-slider { background: var(--accent); }
input:checked + .toggle-slider:before { transform:translateX(20px); background:white; }

/* Notifications */
.toast { position: fixed; top: 24px; right: 24px; z-index: 999; background: rgba(124,109,250,0.15); backdrop-filter: blur(20px); border: 1px solid rgba(124,109,250,0.3); border-radius: 14px; padding: 14px 20px; font-size: 14px; font-weight: 500; animation: slideIn 0.3s ease; max-width: 300px; }
@keyframes slideIn { from{transform:translateX(120%);opacity:0} to{transform:translateX(0);opacity:1} }

/* Confetti */
.confetti-piece { position: fixed; pointer-events: none; z-index: 998; border-radius: 3px; animation: confettiFall linear forwards; }
@keyframes confettiFall { to { transform: translateY(110vh) rotate(720deg); opacity: 0; } }

@keyframes alarmPulse { 0%,100%{box-shadow:0 4px 40px rgba(124,109,250,0.5)} 50%{box-shadow:0 4px 60px rgba(124,109,250,0.9)} }

/* Scrollbar */
::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

/* Responsive */
@media (max-width: 768px) {
  .sidebar { width: 100%; height: 60px; flex-direction: row; bottom: 0; top: auto; border-right: none; border-top: 1px solid var(--border); padding: 0 16px; justify-content: space-around; }
  .main { margin-left: 0; margin-bottom: 60px; padding: 20px 16px; }
  .timer-page { grid-template-columns: 1fr; }
  .analytics-grid { grid-template-columns: repeat(2, 1fr); }
  .timer-display { font-size: 40px; }
}

.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.tag { font-size: 11px; padding: 4px 10px; border-radius: 20px; background: rgba(124,109,250,0.15); color: var(--accent2); border: 1px solid rgba(124,109,250,0.3); font-family: 'Syne', sans-serif; font-weight: 600; }

.streak-fire { font-size: 28px; animation: fireWiggle 0.5s ease-in-out infinite alternate; }
@keyframes fireWiggle { from{transform:rotate(-5deg)} to{transform:rotate(5deg)} }

.animate-in { animation: fadeUp 0.4s ease forwards; }
@keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
`;

// ─── Data & constants ─────────────────────────────────────────────────────────
const SOUNDS = [
  { id: "rain", icon: "🌧️", name: "Rain", color: "#60a5fa" },
  { id: "forest", icon: "🌲", name: "Forest", color: "#34d399" },
  { id: "ocean", icon: "🌊", name: "Ocean", color: "#38bdf8" },
  { id: "cafe", icon: "☕", name: "Coffee Shop", color: "#f59e0b" },
  { id: "fire", icon: "🔥", name: "Fireplace", color: "#f87171" },
  { id: "white", icon: "🌫️", name: "White Noise", color: "#a78bfa" },
];

const PRESETS = [
  { label: "5m", seconds: 300 },
  { label: "15m", seconds: 900 },
  { label: "25m", seconds: 1500 },
  { label: "45m", seconds: 2700 },
  { label: "1h", seconds: 3600 },
  { label: "2h", seconds: 7200 },
];

const BADGES = [
  { id: "first", icon: "⚡", name: "First Session", desc: "Complete your first timer", xp: 10 },
  { id: "pomo5", icon: "🍅", name: "Pomodoro Pro", desc: "Complete 5 pomodoro sessions", xp: 50 },
  { id: "streak3", icon: "🔥", name: "3-Day Streak", desc: "Focus 3 days in a row", xp: 75 },
  { id: "streak7", icon: "💎", name: "7-Day Streak", desc: "Focus 7 days in a row", xp: 150 },
  { id: "deepwork", icon: "🧠", name: "Deep Work", desc: "Complete a 2h session", xp: 100 },
  { id: "nightowl", icon: "🦉", name: "Night Owl", desc: "Focus after midnight", xp: 30 },
  { id: "earlybird", icon: "🌅", name: "Early Bird", desc: "Focus before 7am", xp: 30 },
  { id: "total1h", icon: "🏅", name: "Hour Master", desc: "Accumulate 1h total", xp: 25 },
];

const QUOTES = [
  "The secret of getting ahead is getting started.",
  "Focus on being productive instead of busy.",
  "Deep work is the superpower of the 21st century.",
  "Small progress is still progress.",
  "You don't have to be great to start, but you have to start to be great.",
];

const THEMES = [
  { id: "violet", accent: "#7c6dfa", accent2: "#a78bfa", glow: "rgba(124,109,250,0.4)" },
  { id: "blue", accent: "#3b82f6", accent2: "#60a5fa", glow: "rgba(59,130,246,0.4)" },
  { id: "emerald", accent: "#10b981", accent2: "#34d399", glow: "rgba(16,185,129,0.4)" },
  { id: "orange", accent: "#f59e0b", accent2: "#fbbf24", glow: "rgba(245,158,11,0.4)" },
  { id: "mono", accent: "#9ca3af", accent2: "#d1d5db", glow: "rgba(156,163,175,0.3)" },
];

const NAV = [
  { id: "timer", icon: "⏱", label: "Timer" },
  { id: "pomodoro", icon: "🍅", label: "Pomodoro" },
  { id: "stopwatch", icon: "🕐", label: "Stopwatch" },
  { id: "analytics", icon: "📊", label: "Analytics" },
  { id: "tasks", icon: "✅", label: "Tasks" },
  { id: "badges", icon: "🏆", label: "Badges" },
  { id: "settings", icon: "⚙️", label: "Settings" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtTime(s) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function fmtMs(ms) {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const cs = Math.floor((ms % 1000) / 10);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

// ─── Audio engine (Web Audio API — no files needed) ──────────────────────────
let _audioCtx = null;
function getAudioCtx() {
  if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return _audioCtx;
}

// Warm bell tone: fundamental + harmonics + exponential decay
function playBell(ctx, freq, startTime, duration = 1.8, gain = 0.5) {
  const harmonics = [1, 2.76, 5.4, 8.93]; // bell-like partials
  const gains     = [1,  0.5,  0.25, 0.12];
  harmonics.forEach((mult, i) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.connect(env);
    env.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * mult, startTime);
    env.gain.setValueAtTime(0, startTime);
    env.gain.linearRampToValueAtTime(gain * gains[i], startTime + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.start(startTime);
    osc.stop(startTime + duration);
  });
}

// Active alarm state — kept outside React so audio nodes persist across renders
let _alarmNodes = [];
let _alarmTimeout = null;

// Schedule one "ring" pattern: C5→E5→G5 chord, then silence, repeating
function _scheduleRing(ctx, startTime) {
  const pattern = [
    { freq: 523.25, offset: 0,    dur: 0.55, gain: 0.5  }, // C5
    { freq: 659.25, offset: 0.22, dur: 0.55, gain: 0.45 }, // E5
    { freq: 783.99, offset: 0.44, dur: 0.55, gain: 0.55 }, // G5
    { freq: 1046.5, offset: 0.66, dur: 0.7,  gain: 0.38 }, // C6
  ];
  pattern.forEach(({ freq, offset, dur, gain }) => {
    const harmonics = [1, 2.76, 5.4, 8.93];
    const hgains    = [1, 0.5,  0.25, 0.12];
    harmonics.forEach((mult, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.connect(env); env.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * mult, startTime + offset);
      env.gain.setValueAtTime(0, startTime + offset);
      env.gain.linearRampToValueAtTime(gain * hgains[i], startTime + offset + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + offset + dur);
      osc.start(startTime + offset);
      osc.stop(startTime + offset + dur + 0.05);
      _alarmNodes.push(osc);
    });
  });
}

// Start alarm: plays repeating ring pattern for up to 60 seconds then auto-stops
function startAlarm(onStop) {
  try {
    stopAlarm();
    const ctx = getAudioCtx();
    if (ctx.state === "suspended") ctx.resume();
    const RING_INTERVAL = 2.0; // seconds between each ring pattern
    const DURATION = 60;       // total alarm duration in seconds
    const rings = Math.ceil(DURATION / RING_INTERVAL);
    const now = ctx.currentTime;
    for (let i = 0; i < rings; i++) {
      _scheduleRing(ctx, now + i * RING_INTERVAL);
    }
    _alarmTimeout = setTimeout(() => { stopAlarm(); onStop && onStop(); }, DURATION * 1000);
  } catch (e) { console.warn("Alarm error:", e); }
}

function stopAlarm() {
  try {
    _alarmNodes.forEach(n => { try { n.stop(); } catch (_) {} });
    _alarmNodes = [];
    if (_alarmTimeout) { clearTimeout(_alarmTimeout); _alarmTimeout = null; }
  } catch (e) {}
}

// Softer break alarm — 2-tone pattern for 60s
function startBreakAlarm(onStop) {
  try {
    stopAlarm();
    const ctx = getAudioCtx();
    if (ctx.state === "suspended") ctx.resume();
    const RING_INTERVAL = 2.5;
    const DURATION = 60;
    const rings = Math.ceil(DURATION / RING_INTERVAL);
    const now = ctx.currentTime;
    for (let i = 0; i < rings; i++) {
      const t = now + i * RING_INTERVAL;
      [{ freq: 440, offset: 0, dur: 0.6, gain: 0.4 }, { freq: 523.25, offset: 0.45, dur: 0.7, gain: 0.45 }].forEach(({ freq, offset, dur, gain }) => {
        const harmonics = [1, 2.76, 5.4];
        harmonics.forEach((mult, hi) => {
          const osc = ctx.createOscillator(); const env = ctx.createGain();
          osc.connect(env); env.connect(ctx.destination);
          osc.type = "sine"; osc.frequency.setValueAtTime(freq * mult, t + offset);
          env.gain.setValueAtTime(0, t + offset);
          env.gain.linearRampToValueAtTime(gain * [1,0.4,0.15][hi], t + offset + 0.01);
          env.gain.exponentialRampToValueAtTime(0.0001, t + offset + dur);
          osc.start(t + offset); osc.stop(t + offset + dur + 0.05);
          _alarmNodes.push(osc);
        });
      });
    }
    _alarmTimeout = setTimeout(() => { stopAlarm(); onStop && onStop(); }, DURATION * 1000);
  } catch (e) { console.warn("Break alarm error:", e); }
}

// Subtle tick for the last 10 seconds
function playTick() {
  try {
    const ctx = getAudioCtx();
    if (ctx.state === "suspended") ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.connect(env); env.connect(ctx.destination);
    osc.type = "square";
    osc.frequency.setValueAtTime(1200, now);
    env.gain.setValueAtTime(0.08, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.start(now); osc.stop(now + 0.06);
  } catch (e) {}
}

// ─── Stars component ──────────────────────────────────────────────────────────
const Stars = () => {
  const stars = Array.from({ length: 80 }, (_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100,
    size: Math.random() * 2 + 0.5, dur: Math.random() * 4 + 3, delay: Math.random() * 4,
  }));
  return (
    <div className="stars">
      {stars.map(s => (
        <div key={s.id} className="star" style={{
          left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size,
          animationDuration: `${s.dur}s`, animationDelay: `${s.delay}s`,
        }} />
      ))}
    </div>
  );
};

// ─── Ring timer ───────────────────────────────────────────────────────────────
const RingTimer = ({ total, remaining, isRunning, warning, size = 260 }) => {
  const r = (size / 2) - 18;
  const circ = 2 * Math.PI * r;
  const pct = total > 0 ? remaining / total : 1;
  const offset = circ * (1 - pct);
  const stroke = warning ? "#f87171" : isRunning ? "#a78bfa" : "#7c6dfa";
  return (
    <div className={`ring-wrap ${isRunning ? (warning ? "warning" : "active") : ""}`} style={{ width: size, height: size }}>
      <svg className="ring-svg" width={size} height={size}>
        <circle className="ring-track" cx={size/2} cy={size/2} r={r} strokeWidth={6} />
        <circle className="ring-progress" cx={size/2} cy={size/2} r={r} strokeWidth={6}
          stroke={stroke} strokeDasharray={circ} strokeDashoffset={offset} />
      </svg>
      <div className="ring-inner">
        <span className="timer-display" style={{ color: warning ? "#f87171" : "var(--text)" }}>
          {fmtTime(remaining)}
        </span>
        <span className="timer-label">{isRunning ? "FOCUSING" : remaining === total ? "READY" : "PAUSED"}</span>
      </div>
    </div>
  );
};

// ─── Confetti ─────────────────────────────────────────────────────────────────
function spawnConfetti() {
  const colors = ["#a78bfa","#60a5fa","#34d399","#fbbf24","#f87171","#f9a8d4"];
  const container = document.createElement("div");
  document.body.appendChild(container);
  for (let i = 0; i < 60; i++) {
    const el = document.createElement("div");
    el.className = "confetti-piece";
    el.style.cssText = `left:${20+Math.random()*60}vw;top:-10px;width:${6+Math.random()*6}px;height:${6+Math.random()*6}px;background:${colors[i%colors.length]};animation-duration:${1.5+Math.random()*2}s;animation-delay:${Math.random()*0.5}s`;
    container.appendChild(el);
  }
  setTimeout(() => document.body.removeChild(container), 4000);
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function FocusFlow() {
  const [page, setPage] = useState("timer");
  const [theme, setTheme] = useState(0);
  const [toast, setToast] = useState(null);
  const [settings, setSettings] = useState({ notifications: true, sounds: true, autoStart: false });
  const [stats, setStats] = useState({ sessions: 12, streak: 3, totalMins: 347, todayMins: 47 });
  const [xp, setXp] = useState(340);
  const [unlockedBadges, setUnlockedBadges] = useState(["first", "total1h", "earlybird"]);
  const [alarmRinging, setAlarmRinging] = useState(false);

  const dismissAlarm = useCallback(() => {
    stopAlarm();
    setAlarmRinging(false);
  }, []);

  // Timer state
  const [timerTotal, setTimerTotal] = useState(1500);
  const [timerLeft, setTimerLeft] = useState(1500);
  const [timerRunning, setTimerRunning] = useState(false);
  const [inputH, setInputH] = useState(0);
  const [inputM, setInputM] = useState(25);
  const [inputS, setInputS] = useState(0);
  const timerRef = useRef(null);

  // Pomodoro state
  const [pomoPhase, setPomoPhase] = useState("work"); // work | short | long
  const [pomoSession, setPomoSession] = useState(1);
  const [pomoLeft, setPomoLeft] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);
  const pomoConfig = { work: 25 * 60, short: 5 * 60, long: 15 * 60 };
  const pomoRef = useRef(null);

  // Stopwatch
  const [swMs, setSwMs] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const [laps, setLaps] = useState([]);
  const swRef = useRef(null);
  const swStart = useRef(0);

  // Sounds
  const [soundVols, setSoundVols] = useState({ rain: 0, forest: 0, ocean: 0, cafe: 0, fire: 0, white: 0 });

  // Tasks
  const [tasks, setTasks] = useState([
    { id: 1, text: "Review project proposal", done: false, priority: "high" },
    { id: 2, text: "Write documentation", done: false, priority: "med" },
    { id: 3, text: "Code review session", done: true, priority: "high" },
    { id: 4, text: "Team standup notes", done: false, priority: "low" },
  ]);
  const [newTask, setNewTask] = useState("");
  const [taskPriority, setTaskPriority] = useState("med");

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const addXp = useCallback((amount) => {
    setXp(prev => prev + amount);
    showToast(`+${amount} XP! 🎉`);
  }, [showToast]);

  // Apply theme
  useEffect(() => {
    const t = THEMES[theme];
    document.documentElement.style.setProperty("--accent", t.accent);
    document.documentElement.style.setProperty("--accent2", t.accent2);
    document.documentElement.style.setProperty("--glow", t.glow);
  }, [theme]);

  // Timer logic
  useEffect(() => {
    if (timerRunning && timerLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimerLeft(p => {
          if (p <= 10 && p > 1) playTick();
          return p - 1;
        });
      }, 1000);
    } else if (timerLeft === 0 && timerRunning) {
      setTimerRunning(false);
      setAlarmRinging(true);
      startAlarm(() => setAlarmRinging(false));
      spawnConfetti();
      addXp(25);
      setStats(s => ({ ...s, sessions: s.sessions + 1, totalMins: s.totalMins + Math.floor(timerTotal / 60), todayMins: s.todayMins + Math.floor(timerTotal / 60) }));
      showToast("🎉 Timer complete! Great focus!");
    }
    return () => clearInterval(timerRef.current);
  }, [timerRunning, timerLeft]);

  // Pomodoro logic
  useEffect(() => {
    if (pomoRunning && pomoLeft > 0) {
      pomoRef.current = setInterval(() => {
        setPomoLeft(p => {
          if (p <= 10 && p > 1) playTick();
          return p - 1;
        });
      }, 1000);
    } else if (pomoLeft === 0 && pomoRunning) {
      setPomoRunning(false);
      if (pomoPhase === "work") {
        setAlarmRinging(true);
        startAlarm(() => setAlarmRinging(false));
        spawnConfetti();
        addXp(30);
        setStats(s => ({ ...s, sessions: s.sessions + 1 }));
        const nextSession = pomoSession + 1;
        if (nextSession % 4 === 0) {
          setPomoPhase("long"); setPomoLeft(pomoConfig.long);
          showToast("🏖️ Time for a long break!");
        } else {
          setPomoPhase("short"); setPomoLeft(pomoConfig.short);
          showToast("☕ Short break time!");
        }
        setPomoSession(nextSession);
      } else {
        setAlarmRinging(true);
        startBreakAlarm(() => setAlarmRinging(false));
        setPomoPhase("work"); setPomoLeft(pomoConfig.work);
        showToast("🍅 Back to work! You got this.");
      }
    }
    return () => clearInterval(pomoRef.current);
  }, [pomoRunning, pomoLeft]);

  // Stopwatch
  useEffect(() => {
    if (swRunning) {
      swStart.current = Date.now() - swMs;
      swRef.current = setInterval(() => setSwMs(Date.now() - swStart.current), 50);
    }
    return () => clearInterval(swRef.current);
  }, [swRunning]);

  const applyPreset = (sec) => {
    if (timerRunning) return;
    setTimerTotal(sec); setTimerLeft(sec);
    setInputH(Math.floor(sec / 3600)); setInputM(Math.floor((sec % 3600) / 60)); setInputS(sec % 60);
  };

  const applyCustom = () => {
    const sec = inputH * 3600 + inputM * 60 + inputS;
    if (sec > 0) { setTimerTotal(sec); setTimerLeft(sec); setTimerRunning(false); }
  };

  const resetTimer = () => { setTimerRunning(false); setTimerLeft(timerTotal); };

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks(t => [...t, { id: Date.now(), text: newTask, done: false, priority: taskPriority }]);
    setNewTask("");
  };

  const toggleTask = (id) => {
    setTasks(t => t.map(task => task.id === id ? { ...task, done: !task.done } : task));
  };

  const quote = QUOTES[Math.floor(Date.now() / 86400000) % QUOTES.length];
  const xpLevel = Math.floor(xp / 100) + 1;
  const xpPct = (xp % 100);

  // Heatmap data
  const heatData = Array.from({ length: 371 }, (_, i) => {
    const v = Math.random();
    return v < 0.4 ? 0 : v < 0.65 ? 1 : v < 0.82 ? 2 : v < 0.93 ? 3 : 4;
  });
  const heatColors = ["var(--border)", "rgba(124,109,250,0.2)", "rgba(124,109,250,0.4)", "rgba(124,109,250,0.65)", "rgba(124,109,250,0.9)"];

  // Weekly bar data
  const weekDays = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  const weekData = [45,82,30,95,68,20,47];
  const maxW = Math.max(...weekData);

  const priorityColor = { high: "#f87171", med: "#fbbf24", low: "#34d399" };

  return (
    <>
      <style>{STYLES}</style>
      <div className="app">
        <Stars />
        <div className="orb" style={{ width:600,height:600,background:"radial-gradient(circle,rgba(124,109,250,0.12) 0%,transparent 70%)",top:"-10%",left:"-5%",animationDuration:"12s" }} />
        <div className="orb" style={{ width:400,height:400,background:"radial-gradient(circle,rgba(147,51,234,0.1) 0%,transparent 70%)",bottom:"10%",right:"10%",animationDuration:"18s",animationDelay:"4s" }} />
        
        {toast && <div className="toast">{toast}</div>}
        {alarmRinging && (
          <div style={{
            position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
            background: "linear-gradient(90deg, rgba(124,109,250,0.95), rgba(147,51,234,0.95))",
            backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.15)",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "14px 28px", animation: "alarmPulse 1s ease-in-out infinite",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontSize: 24, animation: "fireWiggle 0.4s ease-in-out infinite alternate" }}>🔔</span>
              <div>
                <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 15 }}>Session Complete!</div>
                <div style={{ fontSize: 12, opacity: 0.8 }}>Alarm ringing — stops automatically in 60s</div>
              </div>
            </div>
            <button onClick={dismissAlarm} style={{
              background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.3)",
              borderRadius: 10, padding: "8px 20px", color: "white", cursor: "pointer",
              fontFamily: "Syne", fontWeight: 600, fontSize: 13, transition: "all 0.2s",
            }}>
              ✕ Dismiss
            </button>
          </div>
        )}

        <div className="layout">
          {/* Sidebar */}
          <nav className="sidebar">
            <div className="logo">FF</div>
            {NAV.map(n => (
              <button key={n.id} className={`nav-btn ${page === n.id ? "active" : ""}`} title={n.label} onClick={() => setPage(n.id)}>
                {n.icon}
              </button>
            ))}
          </nav>

          <main className="main">
            {/* ── TIMER PAGE ── */}
            {page === "timer" && (
              <div className="animate-in">
                <div className="section-header">
                  <h1 className="page-title">Countdown Timer</h1>
                  <div className="tag">FOCUS</div>
                </div>
                <div className="timer-page">
                  <div className="timer-center">
                    <RingTimer total={timerTotal} remaining={timerLeft} isRunning={timerRunning} warning={timerLeft <= 10 && timerLeft > 0} />
                    <div className="controls">
                      <button className="btn btn-icon" onClick={resetTimer} title="Reset">↺</button>
                      <button className="btn btn-icon btn-play" onClick={() => setTimerRunning(r => !r)}>
                        {timerRunning ? "⏸" : "▶"}
                      </button>
                      <button className="btn btn-icon" onClick={() => { setTimerLeft(timerTotal); setTimerRunning(false); }} title="Restart">⏮</button>
                    </div>
                    <div className="presets">
                      {PRESETS.map(p => (
                        <button key={p.label} className={`preset-btn ${timerTotal === p.seconds ? "active" : ""}`} onClick={() => applyPreset(p.seconds)}>
                          {p.label}
                        </button>
                      ))}
                    </div>
                    <div className="card card-sm" style={{ width: "100%", display: "flex", gap: 8, alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: 13, color: "var(--muted)" }}>Custom:</span>
                      {[{ val: inputH, set: setInputH, max: 23, label: "h" }, { val: inputM, set: setInputM, max: 59, label: "m" }, { val: inputS, set: setInputS, max: 59, label: "s" }].map(({ val, set, max, label }) => (
                        <div key={label} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <input type="number" min={0} max={max} value={val}
                            onChange={e => set(Math.min(max, Math.max(0, parseInt(e.target.value)||0)))}
                            style={{ width: 48, background: "var(--glass)", border: "1px solid var(--border)", borderRadius: 8, padding: "5px 8px", color: "var(--text)", fontFamily: "JetBrains Mono", textAlign: "center", fontSize: 14 }} />
                          <span style={{ fontSize: 12, color: "var(--muted)" }}>{label}</span>
                        </div>
                      ))}
                      <button className="btn btn-accent" onClick={applyCustom}>Set</button>
                    </div>
                    <div className="card card-sm" style={{ width: "100%", textAlign: "center" }}>
                      <p style={{ fontSize: 14, fontStyle: "italic", color: "var(--muted)", lineHeight: 1.5 }}>"{quote}"</p>
                    </div>
                  </div>
                  {/* Right panel */}
                  <div className="side-panel">
                    <div className="card card-sm">
                      <div className="section-header" style={{ marginBottom: 12 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, fontFamily: "Syne" }}>Ambient Sounds</span>
                      </div>
                      {SOUNDS.map(s => (
                        <div className="sound-item" key={s.id}>
                          <div className={`sound-icon ${soundVols[s.id] > 0 ? "playing" : ""}`}
                            onClick={() => setSoundVols(v => ({ ...v, [s.id]: v[s.id] > 0 ? 0 : 60 }))}>
                            {s.icon}
                          </div>
                          <div className="sound-info">
                            <div className="sound-name">{s.name}</div>
                            <input type="range" className="slider" min={0} max={100} value={soundVols[s.id]}
                              onChange={e => setSoundVols(v => ({ ...v, [s.id]: parseInt(e.target.value) }))}
                              style={{ "--track-color": s.color }} />
                          </div>
                          {soundVols[s.id] > 0 && (
                            <div style={{ fontSize: 10, color: "var(--muted)", fontFamily: "JetBrains Mono" }}>{soundVols[s.id]}</div>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="card card-sm">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, fontFamily: "Syne" }}>Level {xpLevel}</span>
                        <span style={{ fontSize: 11, color: "var(--muted)" }}>{xp} XP</span>
                      </div>
                      <div className="xp-bar-wrap">
                        <div className="xp-bar" style={{ width: `${xpPct}%` }} />
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                        <span style={{ fontSize: 10, color: "var(--muted)" }}>Level {xpLevel}</span>
                        <span style={{ fontSize: 10, color: "var(--muted)" }}>Level {xpLevel + 1}</span>
                      </div>
                    </div>
                    <div className="stat-grid">
                      <div className="stat-card">
                        <div className="stat-val">{stats.sessions}</div>
                        <div className="stat-lbl">Sessions</div>
                      </div>
                      <div className="stat-card">
                        <div className="stat-val" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                          <span className="streak-fire">🔥</span>{stats.streak}
                        </div>
                        <div className="stat-lbl">Day Streak</div>
                      </div>
                      <div className="stat-card">
                        <div className="stat-val">{stats.todayMins}m</div>
                        <div className="stat-lbl">Today</div>
                      </div>
                      <div className="stat-card">
                        <div className="stat-val">{Math.floor(stats.totalMins / 60)}h</div>
                        <div className="stat-lbl">Total</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── POMODORO PAGE ── */}
            {page === "pomodoro" && (
              <div className="animate-in">
                <div className="section-header">
                  <h1 className="page-title">Pomodoro</h1>
                  <div className="tag">🍅 SESSION {pomoSession}</div>
                </div>
                <div className="timer-page">
                  <div className="timer-center">
                    <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                      {["work","short","long"].map(ph => (
                        <button key={ph} className={`mode-tab ${pomoPhase === ph ? "active" : ""}`}
                          onClick={() => { setPomoPhase(ph); setPomoLeft(pomoConfig[ph]); setPomoRunning(false); }}>
                          {ph === "work" ? "🍅 Work" : ph === "short" ? "☕ Short" : "🏖️ Long"}
                        </button>
                      ))}
                    </div>
                    <RingTimer total={pomoConfig[pomoPhase]} remaining={pomoLeft} isRunning={pomoRunning}
                      warning={pomoLeft <= 10 && pomoLeft > 0}
                      size={260} />
                    <div className="controls">
                      <button className="btn btn-icon" onClick={() => { setPomoLeft(pomoConfig[pomoPhase]); setPomoRunning(false); }}>↺</button>
                      <button className="btn btn-icon btn-play" onClick={() => setPomoRunning(r => !r)}>
                        {pomoRunning ? "⏸" : "▶"}
                      </button>
                    </div>
                    <div className="card card-sm" style={{ width: "100%", textAlign: "center" }}>
                      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>Session Progress</div>
                      <div className="pomo-sessions">
                        {Array.from({ length: 8 }, (_, i) => (
                          <div key={i} className={`pomo-dot ${i < pomoSession - 1 ? "done" : i === pomoSession - 1 ? "current" : ""}`} />
                        ))}
                      </div>
                      <div style={{ marginTop: 12, fontSize: 13, color: "var(--muted)" }}>
                        {pomoPhase === "work" ? `Work session ${pomoSession} of 8` : pomoPhase === "short" ? "Short break - relax!" : "Long break - recharge!"}
                      </div>
                    </div>
                  </div>
                  <div className="side-panel">
                    <div className="card card-sm">
                      <div style={{ fontSize: 13, fontWeight: 600, fontFamily: "Syne", marginBottom: 12 }}>Pomodoro Settings</div>
                      {[{ label: "🍅 Work", key: "work", val: 25 }, { label: "☕ Short Break", key: "short", val: 5 }, { label: "🏖️ Long Break", key: "long", val: 15 }].map(item => (
                        <div key={item.key} className="toggle-row">
                          <span style={{ fontSize: 13 }}>{item.label}</span>
                          <span style={{ fontSize: 13, fontFamily: "JetBrains Mono", color: "var(--accent2)" }}>{item.val} min</span>
                        </div>
                      ))}
                    </div>
                    <div className="card card-sm">
                      <div style={{ fontSize: 13, fontWeight: 600, fontFamily: "Syne", marginBottom: 12 }}>Auto-start next session</div>
                      <label className="toggle">
                        <input type="checkbox" checked={settings.autoStart} onChange={e => setSettings(s => ({ ...s, autoStart: e.target.checked }))} />
                        <span className="toggle-slider" />
                      </label>
                    </div>
                    <div className="stat-grid">
                      <div className="stat-card"><div className="stat-val">{stats.sessions}</div><div className="stat-lbl">Completed</div></div>
                      <div className="stat-card"><div className="stat-val">{Math.floor(stats.sessions * 25 / 60)}h</div><div className="stat-lbl">Focus Time</div></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── STOPWATCH PAGE ── */}
            {page === "stopwatch" && (
              <div className="animate-in">
                <div className="section-header">
                  <h1 className="page-title">Stopwatch</h1>
                  <div className="tag">LAP {laps.length + 1}</div>
                </div>
                <div className="timer-page">
                  <div className="timer-center">
                    <div style={{ fontSize: 72, fontFamily: "JetBrains Mono", fontWeight: 300, letterSpacing: -2, textShadow: swRunning ? "0 0 40px var(--glow)" : "none", transition: "text-shadow 0.3s" }}>
                      {fmtMs(swMs)}
                    </div>
                    <div className="controls">
                      <button className="btn btn-icon" onClick={() => { setSwMs(0); setSwRunning(false); setLaps([]); }}>↺</button>
                      <button className="btn btn-icon btn-play" onClick={() => setSwRunning(r => !r)}>
                        {swRunning ? "⏸" : "▶"}
                      </button>
                      <button className="btn btn-icon" disabled={!swRunning && swMs === 0}
                        onClick={() => setLaps(l => [fmtMs(swMs), ...l])}>◉</button>
                    </div>
                    <div style={{ width: "100%", fontSize: 12, color: "var(--muted)", textAlign: "center" }}>◉ = Record Lap</div>
                  </div>
                  <div className="side-panel">
                    <div className="card" style={{ maxHeight: 400, overflowY: "auto" }}>
                      <div style={{ fontSize: 13, fontWeight: 600, fontFamily: "Syne", marginBottom: 12 }}>Lap History</div>
                      {laps.length === 0 ? (
                        <div style={{ color: "var(--muted)", fontSize: 13, textAlign: "center", padding: "20px 0" }}>No laps recorded yet</div>
                      ) : laps.map((l, i) => (
                        <div className="lap-item" key={i}>
                          <span style={{ color: "var(--muted)" }}>Lap {laps.length - i}</span>
                          <span>{l}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── ANALYTICS PAGE ── */}
            {page === "analytics" && (
              <div className="animate-in">
                <h1 className="page-title">Analytics</h1>
                <div className="analytics-grid">
                  <div className="big-stat card">
                    <div className="big-stat-val">{stats.todayMins}m</div>
                    <div className="big-stat-lbl">Today's Focus</div>
                    <div className="big-stat-trend">↑ 15% vs yesterday</div>
                  </div>
                  <div className="big-stat card">
                    <div className="big-stat-val">{Math.floor(stats.totalMins / 60)}h {stats.totalMins % 60}m</div>
                    <div className="big-stat-lbl">Total Focus Time</div>
                    <div className="big-stat-trend">All time</div>
                  </div>
                  <div className="big-stat card">
                    <div className="big-stat-val">{stats.sessions}</div>
                    <div className="big-stat-lbl">Sessions Done</div>
                    <div className="big-stat-trend">↑ 3 this week</div>
                  </div>
                  <div className="big-stat card">
                    <div className="big-stat-val">🔥 {stats.streak}</div>
                    <div className="big-stat-lbl">Day Streak</div>
                    <div className="big-stat-trend">Personal best: 7</div>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                  <div className="card">
                    <div style={{ fontSize: 14, fontWeight: 600, fontFamily: "Syne", marginBottom: 20 }}>Weekly Activity (minutes)</div>
                    <div className="bar-chart">
                      {weekData.map((v, i) => (
                        <div className="bar-wrap" key={i}>
                          <div className="bar" style={{ height: `${(v / maxW) * 100}%` }} />
                          <div className="bar-lbl">{weekDays[i]}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="card">
                    <div style={{ fontSize: 14, fontWeight: 600, fontFamily: "Syne", marginBottom: 12 }}>Contribution Heatmap</div>
                    <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 12 }}>Last 53 weeks</div>
                    <div className="heatmap">
                      {heatData.map((v, i) => (
                        <div key={i} className="hm-cell" style={{ background: heatColors[v] }} title={`${v} sessions`} />
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 12 }}>
                      <span style={{ fontSize: 11, color: "var(--muted)" }}>Less</span>
                      {heatColors.map((c, i) => <div key={i} style={{ width: 10, height: 10, borderRadius: 2, background: c }} />)}
                      <span style={{ fontSize: 11, color: "var(--muted)" }}>More</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── TASKS PAGE ── */}
            {page === "tasks" && (
              <div className="animate-in">
                <h1 className="page-title">Task Manager</h1>
                <div style={{ maxWidth: 640 }}>
                  <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                    <input className="task-input" style={{ marginBottom: 0, flex: 1 }} placeholder="Add a new task..." value={newTask}
                      onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === "Enter" && addTask()} />
                    <select value={taskPriority} onChange={e => setTaskPriority(e.target.value)}
                      style={{ background: "var(--glass)", border: "1px solid var(--border)", borderRadius: 10, padding: "0 12px", color: "var(--text)", cursor: "pointer" }}>
                      <option value="high">🔴 High</option>
                      <option value="med">🟡 Medium</option>
                      <option value="low">🟢 Low</option>
                    </select>
                    <button className="btn btn-accent" onClick={addTask}>Add</button>
                  </div>
                  {tasks.map(task => (
                    <div className="task-item" key={task.id}>
                      <div className={`task-check ${task.done ? "done" : ""}`} onClick={() => toggleTask(task.id)}>
                        {task.done && <span style={{ fontSize: 10, color: "white" }}>✓</span>}
                      </div>
                      <span className={`task-text ${task.done ? "done" : ""}`}>{task.text}</span>
                      <div className="task-priority" style={{ background: priorityColor[task.priority] }} />
                      <button style={{ background: "none", border: "none", color: "var(--muted)", cursor: "pointer", fontSize: 14, padding: "0 4px" }}
                        onClick={() => setTasks(t => t.filter(tt => tt.id !== task.id))}>×</button>
                    </div>
                  ))}
                  {tasks.length === 0 && (
                    <div style={{ textAlign: "center", padding: "40px", color: "var(--muted)" }}>No tasks yet. Add one above!</div>
                  )}
                  <div style={{ display: "flex", gap: 12, marginTop: 16, fontSize: 13, color: "var(--muted)" }}>
                    <span>{tasks.filter(t => !t.done).length} remaining</span>
                    <span>•</span>
                    <span>{tasks.filter(t => t.done).length} completed</span>
                    {tasks.some(t => t.done) && (
                      <>
                        <span>•</span>
                        <span style={{ cursor: "pointer", color: "var(--accent2)" }} onClick={() => setTasks(t => t.filter(tt => !tt.done))}>Clear done</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ── BADGES PAGE ── */}
            {page === "badges" && (
              <div className="animate-in">
                <div className="section-header">
                  <h1 className="page-title">Achievements</h1>
                  <div className="tag">{unlockedBadges.length}/{BADGES.length} UNLOCKED</div>
                </div>
                <div className="card card-sm" style={{ marginBottom: 24, display: "flex", gap: 20, alignItems: "center" }}>
                  <div style={{ fontSize: 40 }}>⭐</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 18 }}>Level {xpLevel} — {["Beginner","Apprentice","Focused","Skilled","Expert","Master"][Math.min(xpLevel-1,5)]}</div>
                    <div style={{ color: "var(--muted)", fontSize: 13, marginTop: 2 }}>{xp} XP total — {100 - xpPct} XP to Level {xpLevel + 1}</div>
                    <div className="xp-bar-wrap" style={{ marginTop: 10 }}>
                      <div className="xp-bar" style={{ width: `${xpPct}%` }} />
                    </div>
                  </div>
                </div>
                <div className="badges-grid">
                  {BADGES.map(b => {
                    const unlocked = unlockedBadges.includes(b.id);
                    return (
                      <div key={b.id} className={`badge-card ${unlocked ? "unlocked" : ""}`}
                        onClick={() => { if (!unlocked) { setUnlockedBadges(u => [...u, b.id]); addXp(b.xp); } }}>
                        <span className={`badge-icon ${!unlocked ? "badge-locked" : ""}`}>{b.icon}</span>
                        <div className={`badge-name ${!unlocked ? "badge-locked" : ""}`}>{b.name}</div>
                        <div className="badge-desc">{b.desc}</div>
                        {unlocked && <div style={{ fontSize: 11, color: "var(--accent2)", marginTop: 6 }}>+{b.xp} XP</div>}
                        {!unlocked && <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 6 }}>Locked</div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── SETTINGS PAGE ── */}
            {page === "settings" && (
              <div className="animate-in" style={{ maxWidth: 640 }}>
                <h1 className="page-title">Settings</h1>
                <div className="card" style={{ marginBottom: 20 }}>
                  <div className="settings-section">
                    <div className="settings-title">Accent Color</div>
                    <div className="theme-swatches">
                      {THEMES.map((t, i) => (
                        <div key={t.id} className={`swatch ${theme === i ? "active" : ""}`}
                          style={{ background: `linear-gradient(135deg, ${t.accent}, ${t.accent2})` }}
                          onClick={() => setTheme(i)} />
                      ))}
                    </div>
                  </div>
                  <div className="settings-section">
                    <div className="settings-title">Preferences</div>
                    {[
                      { label: "Browser Notifications", key: "notifications", icon: "🔔" },
                      { label: "Completion Sounds", key: "sounds", icon: "🔊" },
                      { label: "Auto-start Next Session", key: "autoStart", icon: "▶️" },
                    ].map(item => (
                      <div className="toggle-row" key={item.key}>
                        <span style={{ fontSize: 14 }}>{item.icon} {item.label}</span>
                        <label className="toggle">
                          <input type="checkbox" checked={settings[item.key]}
                            onChange={e => setSettings(s => ({ ...s, [item.key]: e.target.checked }))} />
                          <span className="toggle-slider" />
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card" style={{ marginBottom: 20 }}>
                  <div className="settings-section" style={{ marginBottom: 0 }}>
                    <div className="settings-title">Alarm Sounds</div>
                    <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 14 }}>
                      Played automatically when a timer or Pomodoro session ends. A subtle tick sounds in the final 10 seconds.
                    </div>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      {[
                        { label: "🔔 Completion Alarm", fn: () => { setAlarmRinging(true); startAlarm(() => setAlarmRinging(false)); }, desc: "Rings for 60s — dismiss anytime" },
                        { label: "🌊 Break Alarm", fn: () => { setAlarmRinging(true); startBreakAlarm(() => setAlarmRinging(false)); }, desc: "Softer 60s break bell" },
                        { label: "⏱ Tick", fn: playTick, desc: "Last-10s warning click" },
                      ].map(({ label, fn, desc }) => (
                        <div key={label} style={{ flex: "1 1 160px", background: "var(--glass)", border: "1px solid var(--border)", borderRadius: 12, padding: "14px 16px" }}>
                          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{label}</div>
                          <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 10 }}>{desc}</div>
                          <button className="btn btn-sm" style={{ width: "100%", justifyContent: "center" }} onClick={fn}>▶ Preview</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="card">
                  <div className="settings-section" style={{ marginBottom: 0 }}>
                    <div className="settings-title">Keyboard Shortcuts</div>
                    {[["Space", "Play / Pause"], ["R", "Reset Timer"], ["L", "Lap (Stopwatch)"], ["1-6", "Preset Times"]].map(([k, v]) => (
                      <div key={k} className="toggle-row">
                        <span style={{ fontSize: 14, color: "var(--muted)" }}>{v}</span>
                        <kbd style={{ background: "var(--glass2)", border: "1px solid var(--border)", borderRadius: 6, padding: "2px 10px", fontFamily: "JetBrains Mono", fontSize: 12 }}>{k}</kbd>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  );
}
