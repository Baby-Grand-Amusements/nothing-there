import { G, $, resize, loadAll, tickWords, hit, setTouch, input, wait, hideWords, view, clamp } from './core.js';
import { update, draw, begin, cat, setBook, ghosts } from './night.js';
import { updateMorning, drawMorning, morning } from './morning.js';
import { unlock, mute, muted, sfx, stare } from './audio.js';

resize(); loadAll().then(start);
function start() {
const m = $('#mute'), label = () => { m.textContent = muted ? 'Sound off' : 'Sound on'; }; label(); m.onclick = () => { unlock(); mute(!muted); label(); m.blur(); };
$('#title button').onclick = async () => { unlock(); $('#title').hidden = true; G.mode = 'night'; G.t = 0; $('#hud').hidden = false; setTouch(input.touch); begin(); };
$('#title button').focus({ preventScroll: true }); setBook();
let last = performance.now();
function step(now) {
  requestAnimationFrame(step); let dt = Math.min(.1, (now - last) / 1000); last = now; if (dt <= 0) return;
  if (G.mode === 'night') { for (let left = dt; left > 0; left -= 1 / 60) { update(Math.min(left, 1 / 60)); for (const k in hit) hit[k] = 0; } draw(); if (G.done === 1) { G.done = 2; stare(false); $('#fade').classList.add('on'); wait(1.6).then(() => { hideWords(); morning(); }); } }
  else if (G.mode === 'title') { G.t += dt * .5; const hw = view.w / 2, hh = view.h / 2; G.cam.x = view.w > 640 ? 320 : clamp(320 + Math.sin(G.t * .16 - 1.2) * 320, hw, 640 - hw); G.cam.y = view.h > 400 ? 200 : clamp(290, hh, 400 - hh); draw(); }
  else if (G.mode === 'morning') { updateMorning(dt); if (G.mode === 'morning') drawMorning(); }
  tickWords(dt);
}
requestAnimationFrame(step);
}
globalThis.NT = { G, cat, ghosts };
