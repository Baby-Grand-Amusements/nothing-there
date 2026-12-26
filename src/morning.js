// The morning after: the family watches the pet cam. It didn't record any ghosts.
import { G, $, ctx, cv, view, wait, stampOn, clamp } from './core.js';
import { CAMS, CAM_NAMES, camFor, PROPS } from './house.js';
import { world, light } from './night.js';
import { sfx, play } from './audio.js';

const F = { segs: null, i: 0, t: 0, cam: 'living', still: null, push: 0 }; let skip = null;
const NAMES = { mom: 'Mom', dad: 'Dad', june: 'June', tape: 'On the tape' };
$('#cam').addEventListener('click', () => skip?.()); addEventListener('keydown', e => { if (G.mode === 'morning' && [' ', 'Enter', 'e'].includes(e.key)) { if (document.activeElement?.tagName === 'BUTTON') return; e.preventDefault(); skip?.(); } });

function at(t) { const r = G.rec; let a = 0, b = r.length - 1; while (b - a > 1) { const m = a + b >> 1; r[m][0] <= t ? a = m : b = m; } const p = r[a], q = r[b], u = clamp((t - p[0]) / (q[0] - p[0] || 1), 0, 1); return { x: p[1] + (q[1] - p[1]) * u, y: p[2] + (q[2] - p[2]) * u, fr: p[3], dir: p[4], sc: p[5] }; }
const clock = t => { const m = (23 * 60 + 58 + Math.min(254, t * .42)) | 0, h = (m / 60 | 0) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
function cut() { sfx('static'); $('#film').classList.add('cut'); wait(.13).then(() => $('#film').classList.remove('cut')); }
export function updateMorning(dt) {
  if (F.still) { F.push += dt; return; } const s = F.segs?.[F.i]; if (!s || F.done) return; F.t += dt * (s.speed || 1);
  if (F.t >= s.b) { if (F.i + 1 < F.segs.length) { if (F.i + 1 > F.gate) { F.t = s.b; return; } F.i++; F.t = F.segs[F.i].a; cut(); } else { F.t = s.b; F.done = 1; } }
  const c = at(F.t), cam = F.segs[F.i].cam || camFor(c.x, c.y); if (cam !== F.cam) { F.cam = cam; if (!F.segs[F.i].cam) cut(); }
}
export function drawMorning() {
  const W = innerWidth, H = innerHeight, w = Math.min(W - 24, 1080, (H - 220) / .48), h = w * .48, x = (W - w) / 2, y = Math.max(W < 1160 ? 48 : 16, (H - h - 150) * (W < 600 ? .3 : .4)), d = view.dpr, film = $('#film'), talk = $('#talk'), head = $('#cam header');
  const css = `left:${x}px;top:${y}px;width:${w}px;`; film.style.cssText = css + `height:${h}px`; head.style.cssText = css; talk.style.cssText = `left:${x}px;top:${y + h + 18}px;width:${w}px`;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#07081a'; ctx.fillRect(0, 0, cv.width, cv.height); const c = F.still || at(F.t), [cx, cy] = CAMS[F.cam], z = 1 + (F.still?.push ? Math.min(1.7, F.push * F.push * .008) : 0), s = w * d / 200;
  ctx.save(); ctx.beginPath(); ctx.rect(x * d, y * d, w * d, h * d); ctx.clip(); ctx.imageSmoothingEnabled = false; ctx.setTransform(s, 0, 0, s, x * d, y * d); if (z > 1) { ctx.translate(100, 48); ctx.scale(z, z); ctx.translate(-100, -48); ctx.translate((100 - ((c.look || c.x) - cx)) * (1 - 1 / z), (48 - (c.y - 12 - cy)) * (1 - 1 / z)); }
  ctx.translate(-cx, -cy); world(F.still ? F.still.t : F.t, false, c); const m9 = ctx.getTransform(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'color'; ctx.fillStyle = '#4f9a72'; ctx.fillRect(x * d, y * d, w * d, h * d); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = '#16301f'; ctx.fillRect(x * d, y * d, w * d, h * d); ctx.globalCompositeOperation = 'source-over'; if (c.nine) { ctx.setTransform(m9); light(); ctx.setTransform(1, 0, 0, 1, 0, 0); }
  ctx.fillStyle = '#cfe8d6'; for (let i = 0; i < 26; i++) { ctx.globalAlpha = Math.random() * .2; ctx.fillRect((x + Math.random() * w) * d, (y + Math.random() * h) * d, 3 * d, 1.5 * d); } ctx.restore();
  $('#room').textContent = CAM_NAMES[F.cam]; $('#clock').textContent = F.still?.clock || clock(F.t) + ((F.segs?.[F.i]?.speed || 1) > 1.5 && !F.done ? ' ▶▶' : ''); $('#rec').textContent = '● REC';
}
async function line(who, text) {
  const t = $('#talk'); t.replaceChildren(); if (who !== 'tape') { const c = document.createElement('canvas'); stampOn(c, who); t.append(c); } const d = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'); b.textContent = NAMES[who]; p.textContent = who === 'tape' ? '♪ ' + text : text; d.append(b, p); d.className = 'in'; t.append(d); sfx('blip', { mom: 1.1, dad: .7, june: 1.7, tape: 1.1 }[who]);
  await Promise.race([wait(1.35 + text.length * .055), new Promise(r => { skip = r; })]); skip = null;
}
/** Roll some tape and let the family talk over it. The tape stops before a `wait` segment until somebody's line calls for it. */
async function clip(segs, lines) {
  Object.assign(F, { segs, i: 0, t: segs[0].a, done: 0, still: null, gate: segs.findIndex(g => g.wait) < 0 ? 99 : segs.findIndex(g => g.wait) - 1 }); F.cam = segs[0].cam || camFor(at(F.t).x, at(F.t).y); cut(); await wait(.7);
  for (const [who, text, seg] of lines) { if (seg != null) { F.gate = seg; while (F.i < seg) await wait(.03); await wait(segs[seg].hold ?? .5); } if (text) await line(who, text); }
  while (!F.done) await wait(.05); await wait(.35);
}
export async function morning() {
  const M = G.marks, K = G.knocks, end = M.choo ?? 1e9; G.mode = 'morning'; $('#hud').hidden = $('#pad').hidden = true; $('#cam').hidden = false;
  Object.assign(F, { segs: [{ a: .3, b: 2, speed: .3, cam: 'living' }], i: 0, t: .3, cam: 'living', done: 0 }); $('#fade').classList.remove('on'); play('morning'); await wait(.9);
  await line('june', 'Can we watch what Shwimp did last night?'); await line('dad', 'It’s eight hours of a cat asleep.'); await line('mom', 'Then why is my house on the floor?');

  const [r0, r1] = M.ride, a = Math.max(M.gary - 1, r0 - 70), n = Math.max(5, Math.round(r0 - a));
  await clip([{ a, b: r0, speed: Math.max(1, (r0 - a) / 5.5), cam: 'landing' }, { a: r0, b: r1 + .1, cam: 'landing', wait: 1, hold: 1.7, speed: .62 }], [['dad', 'So that’s the wall.'], ['june', 'How long does she look at it?'], ['mom', `${n} seconds.`], ['dad', '…Is she going up?', 1], ['june', 'She’s going up.'], ['dad', 'The camera does that.']]);

  const mugs = PROPS.filter(p => p.mug != null && K[p.id]?.t < M.snip).map(p => [K[p.id].t, p]).sort((p, q) => p[0] - q[0]);
  if (mugs.length) {
    const show = mugs.slice(0, 5), dad = K.mug0?.t < M.snip; await clip(show.map(([t]) => ({ a: t - .9, b: t + .85, cam: 'kitchen' })), [['mom', 'Not the mugs.'], ['june', mugs.length > 1 ? 'She’s choosing.' : 'She chose that one.'], ...(dad ? [['dad', 'That one was World’s Okayest Dad.'], ['mom', 'It had a good run.']] : [['dad', 'She left World’s Okayest Dad.'], ['mom', 'She has standards. Low ones.']])]);
  }
  play('soft'); await clip([{ a: M.go - .6, b: M.go + 3.4, cam: 'landing', hold: 0 }], [['june', 'Where did that come from?'], ['mom', '…That’s Nana’s quilt.'], ['mom', 'She never finished it.'], ['dad', 'It looks finished.'], ['mom', 'She used to say I was always cold.']]); await wait(.6);
  play('morning'); await clip([{ a: M.litter - .2, b: M.zoom - .5, cam: 'bathroom' }, { a: M.zoom - .5, b: M.zoom + .9, cam: 'bathroom', wait: 1, hold: 0 }], [['dad', 'Oh. She’s— okay.'], ['mom', 'Skip this bit.'], ['june', 'Do NOT skip this bit.'], ['', '', 1]]);
  play('chase'); const z1 = Math.min(M.zoom + 9, end - 2.3); await clip([{ a: M.zoom, b: z1 }, { a: Math.max(z1, end - 2.2), b: end + 4.6, wait: 1, hold: 2.7 }], [['june', 'There it is.'], ['dad', 'What is she chasing?'], ['mom', 'Nothing. She’s chasing nothing.'], ['dad', 'She didn’t touch any of that.', 1], ['tape', '…bless you.'], ['dad', 'Who were you saying bless you to?'], ['mom', 'I was asleep.']]);

  play(null); await wait(.3); cut(); F.cam = 'living'; F.push = 0; F.still = { x: 68, y: 312, look: 59, dir: 1, fr: 'w_sit', t: M.end, clock: '4:44 AM', push: 1 }; await wait(2.4);
  await line('june', 'What’s she looking at?'); await line('dad', 'The camera, I think.'); await line('june', 'No. Behind it.'); await line('mom', 'Nothing, love.'); await wait(.5); F.still.nine = 1; sfx('ding', .4); await line('mom', 'There’s nothing there.'); await wait(.7);
  sfx('static'); $('#cam').hidden = true; G.mode = 'end'; bill();
}
function bill() {
  const broke = PROPS.filter(p => G.knocks[p.id] && !p.soft), n = broke.filter(p => p.mug != null).length, rest = broke.filter(p => p.mug == null).sort((a, b) => b.cost - a.cost), rows = []; if (n) rows.push([n === 1 ? 'A mug' : `${n} mugs`, n * 9]); for (const p of rest.slice(0, 5)) rows.push([p.name[0].toUpperCase() + p.name.slice(1), p.cost]);
  const more = rest.slice(5); if (more.length) rows.push(['Assorted', more.reduce((s, p) => s + p.cost, 0)]); const sum = rows.reduce((s, r) => s + r[1], 0), e = $('#end'); e.replaceChildren(); const el = (t, x, c) => { const n = document.createElement(t); n.textContent = x; if (c) n.className = c; return n; };
  const ul = document.createElement('ul'); for (const [a, b, c] of [...rows.map(r => [r[0], '$' + r[1]]), ['One quilt, finished', 'no charge'], ['Suspect: the cat', '$' + sum, 'sum']]) { const li = el('li', '', c); li.append(el('span', a), el('span', b)); ul.append(li); }
  const again = el('button', 'Play the night again'); again.onclick = () => location.reload(); e.append(el('h1', 'Nothing There', 'in'), el('h2', 'End of the first night'), ul, el('p', 'Somebody’s light is on at number 9. Nobody lives at number 9.'), again); e.hidden = false; play('soft');
}
