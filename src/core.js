// Canvas, input, and every way the game puts words on the screen.
import { FRAMES } from './frames.js';
import { sfx, unlock } from './audio.js';
export const $ = q => document.querySelector(q), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
export const cv = $('#game'), ctx = cv.getContext('2d', { alpha: false });
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Shared state for the whole night. t is seconds since Shwimp woke up. */
export const G = { mode: 'title', t: 0, f: {}, knocks: {}, marks: {}, rec: [], cam: { x: 110, y: 290 }, shake: 0, talk: null, act: null };
export const view = { s: 3, w: 400, h: 250, dpr: 1 };
export function resize() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 3); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const s = Math.min(h / 250, Math.max(w / 400, 2)); view.dpr = dpr; view.s = Math.max(1, Math.round(s * dpr)); view.w = cv.width / view.s; view.h = cv.height / view.s;
}
addEventListener('resize', resize);
export const toCss = (x, y) => [((x - G.cam.x) * view.s + cv.width / 2) / view.dpr, ((y - G.cam.y) * view.s + cv.height / 2) / view.dpr];

const load = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = globalThis.NT_ASSETS?.[n] || 'src/assets/' + n; });
export const img = {};
export async function loadAll() { [img.house, img.sheet] = await Promise.all([load('house.png'), load('sheet.png'), document.fonts.load('22px Jersey')]); }
/** Draw a frame with its feet at x, y. */
export function spr(n, x, y, o = {}) {
  const f = FRAMES[n]; if (!f) return; const [sx, sy, w, h] = f, k = o.scale || 1;
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.translate(x, y); if (o.rot) { ctx.translate(0, -h / 2); ctx.rotate(o.rot); ctx.translate(0, h / 2); }
  ctx.scale((o.flip ? -1 : 1) * k * (o.sx || 1), k * (o.sy || 1)); ctx.drawImage(img.sheet, sx, sy, w, h, -w / 2, -h, w, h); ctx.restore();
}
export function stampOn(canvas, n) { const [x, y, w, h] = FRAMES[n]; canvas.width = w; canvas.height = h; const c = canvas.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(img.sheet, x, y, w, h, 0, 0, w, h); canvas.style.imageRendering = 'pixelated'; }

// ---------------------------------------------------------------- input
const KEYS = { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'jump', w: 'jump', arrowdown: 'down', s: 'down', ' ': 'stare', shift: 'stare', e: 'use', enter: 'use' };
export const held = {}, hit = {}; let latch = false, wasLatched = false, downAt = 0; export const input = { touch: false };
export const staring = () => !!held.stare || latch; export const unlatch = () => { latch = false; };
function press(k) {
  if (held[k]) return; held[k] = 1; unlock(); if (G.talk) { if (k === 'use' || k === 'stare' || k === 'jump') nextLine(); return; }
  hit[k] = 1; if (k === 'stare') { wasLatched = latch; latch = false; downAt = performance.now(); }
}
function release(k) { if (!held[k]) return; held[k] = 0; if (k === 'stare' && !G.talk) latch = !wasLatched && performance.now() - downAt < 230; }
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; const k = KEYS[e.key.toLowerCase()]; if (!k || G.mode !== 'night') return; e.preventDefault(); if (!e.repeat) { if (input.touch) setTouch(false); press(k); } });
addEventListener('keyup', e => { const k = KEYS[e.key.toLowerCase()]; if (k) release(k); });
addEventListener('blur', () => { for (const k in held) held[k] = 0; latch = false; });
export function setTouch(on) { input.touch = on; document.body.classList.toggle('touch', on); $('#pad').hidden = !on || G.mode !== 'night'; }
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !input.touch) setTouch(true); }, true);
if (matchMedia('(pointer: coarse)').matches) input.touch = true;
for (const b of document.querySelectorAll('#pad button')) {
  const k = b.dataset.k, up = () => { release(k); b.classList.remove('on'); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('on'); press(k); }); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', e => e.preventDefault());
}
// sliding a thumb from one arrow to the other should work
$('#pad div').addEventListener('pointermove', e => { const l = $('[data-k=left]'), r = $('[data-k=right]'); if (!held.left && !held.right) return; const right = e.clientX > (l.getBoundingClientRect().right + r.getBoundingClientRect().left) / 2; const [on, off] = right ? ['right', 'left'] : ['left', 'right']; if (!held[on]) { held[off] = 0; held[on] = 1; l.classList.toggle('on', !right); r.classList.toggle('on', right); } });
$('#pad div').addEventListener('pointerup', () => { held.left = held.right = 0; document.querySelectorAll('#pad div:first-child button').forEach(b => b.classList.remove('on')); });

// ---------------------------------------------------------------- words
export const WHO = {
  gary: { name: 'Gary', c: '#ffa24d', p: .8 }, doris: { name: 'Doris', c: '#ff8cc8', p: 1.5 }, ah: { name: 'A sneeze', c: '#7dff9b', p: 2.3 }, mom: { name: 'Someone asleep', c: '#a9b6ea', p: 1.1 },
};
const say$ = $('#say'), sayP = say$.querySelector('p');
/** A ghost speaks. Resolves when the player has read it. */
export function say(who, lines, at) { return new Promise(res => { G.talk = { ...WHO[who], who, lines, i: 0, n: 0, at, res }; say$.style.setProperty('--c', WHO[who].c); say$.querySelector('b').textContent = WHO[who].name; say$.hidden = false; showLine(); }); }
function showLine() { const l = G.talk.lines[Math.min(G.talk.i, G.talk.lines.length - 1)], n = Math.floor(G.talk.n); sayP.textContent = l.slice(0, n); const s = document.createElement('span'); s.textContent = l.slice(n); sayP.append(s); say$.querySelector('i').hidden = n < l.length; }
export function nextLine() { const T = G.talk; if (!T) return; if (T.n < T.lines[T.i].length) { T.n = 999; showLine(); return; } if (++T.i < T.lines.length) { T.n = 0; showLine(); return; } G.talk = null; say$.hidden = true; T.res(); }
say$.addEventListener('click', nextLine); cv.addEventListener('pointerdown', () => { if (G.talk) nextLine(); });
let thinkT = 0; export function think(text, secs = 2 + text.length * .055) { $('#think').textContent = text; $('#think').classList.add('on'); thinkT = secs; }
export const goal = t => { G.goal = t; $('#goal').textContent = t; };
let mut = null; export function mutter(text, x, y, color = '', secs = 1.9) { mut = { x, y, t: secs }; const m = $('#mutter'); m.textContent = text; m.style.color = color; m.hidden = false; }
const waits = []; export const wait = s => new Promise(res => waits.push({ s, res })), until = fn => new Promise(res => waits.push({ fn, res }));
export function tickWords(dt) {
  for (let i = waits.length - 1; i >= 0; i--) { const w = waits[i]; if (w.fn ? w.fn() : (w.s -= dt) <= 0) { waits.splice(i, 1); w.res(); } }
  const T = G.talk; if (T) {
    const l = T.lines[T.i]; if (T.n < l.length) { const was = Math.floor(T.n); T.n += dt * 38; if (Math.floor(T.n) !== was) { if (was % 3 === 0 && /\w/.test(l[was] || '')) sfx('blip', T.p); showLine(); } }
    const [x, y] = toCss(...T.at()), r = say$.getBoundingClientRect(), lo = input.touch ? 104 : 14; say$.style.transform = `translate(${Math.round(clamp(x - r.width / 2, 12, innerWidth - r.width - 12))}px,${Math.round(clamp(y - r.height - 10, 60, innerHeight - r.height - lo))}px)`;
  }
  if (thinkT > 0 && (thinkT -= dt) <= 0) $('#think').classList.remove('on');
  if (mut) { const m = $('#mutter'); if ((mut.t -= dt) <= 0) { mut = null; m.hidden = true; } else { const [x, y] = toCss(typeof mut.x === 'function' ? mut.x() : mut.x, typeof mut.y === 'function' ? mut.y() : mut.y), w = m.offsetWidth; m.style.transform = `translate(${Math.round(clamp(x - w / 2, 10, innerWidth - w - 10))}px,${Math.round(clamp(y, 64, innerHeight - 130))}px)`; } }
}
export function hideWords() { say$.hidden = true; G.talk = null; $('#think').classList.remove('on'); $('#tip').hidden = true; $('#mutter').hidden = true; mut = null; }
let tipKey = ''; export function tip(act, x, y) {
  const el = $('#tip'), b = $('[data-k=use]'), k = act ? act.text : ''; if (k + input.touch !== tipKey) { tipKey = k + input.touch; el.replaceChildren(); if (act) { if (!input.touch) { const e = document.createElement('b'); e.textContent = 'E'; el.append(e); } el.append(act.text); } b.classList.toggle('hot', !!act); }
  el.hidden = !act; if (act) { const [cx, cy] = toCss(x, y), w = el.offsetWidth; el.style.transform = `translate(${Math.round(clamp(cx - w / 2, 8, innerWidth - w - 8))}px,${Math.round(cy)}px)`; }
}
