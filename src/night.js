// The playable night: one cat, three ghosts, and a lot of things on shelves.
import { G, $, ctx, cv, view, spr, img, clamp, rnd, pick, held, hit, staring, unlatch, input, say, think, goal, mutter, wait, until, tip, stampOn, calm } from './core.js';
import { FLOOR, STAIR, HATCH, LIFT_X, LITTER_X, PLATS, PROPS, fall, floorOf, roofY } from './house.js';
import { sfx, play, stare as hush } from './audio.js';

export const cat = G.cat = { x: 122, y: 325, vx: 0, vy: 0, dir: 1, ground: 1, eye: 1, blink: 0, paw: 0, anim: 0, asleep: 1, lock: 1 };
export const ghosts = {};
const gary = { x: LIFT_X + 6, y: 246, a: 0, ding: 2 }, doris = { a: 0, at: 3, from: 3, hop: 1, wait: 0, hits: 0, x: 535, y: 308 }, ah = { on: 0, x: 432, y: 150, i: 0, stage: 0, a: 0, cool: 0, rest: 0 };
Object.assign(ghosts, { gary, doris, ah });
const MUGS = PROPS.filter(p => p.mug != null), up = p => !G.knocks[p.id]; const bits = [], later = [];
const after = (s, fn) => later.push({ t: G.t + s, fn }), mark = n => { G.marks[n] ??= G.t; };
const GHOST = { gary: '#ffa24d', doris: '#ff6fb8', ah: '#7dff9b' };

export function stamp(n) { $(`#book [data-g=${n}]`).classList.add('on'); sfx('win'); }
export function setBook() { $('#book').replaceChildren(...[['gary', 'gary1'], ['doris', 'doris1'], ['ah', 'ah2']].map(([g, f]) => { const c = document.createElement('canvas'); stampOn(c, f); c.dataset.g = g; return c; })); }
function puff(x, y, n, c, sp = 40, up = 20) { for (let i = 0; i < n; i++) bits.push({ x, y, vx: rnd(-sp, sp), vy: rnd(-sp, sp * .3) - up, l: rnd(.4, 1.1), c: Array.isArray(c) ? pick(c) : c, s: rnd(1, 2.4), g: 90 }); }

// ---------------------------------------------------------------- seeing
const sees = (x, y) => {
  if (cat.zoom) return floorOf(y) === floorOf(cat.y) && Math.abs(x - cat.x) < 120; if (!cat.staring) return false;
  const dx = (x - cat.x) * cat.dir; return (cat.ride || floorOf(y) === floorOf(cat.y)) && dx > -12 && dx < 140 && Math.abs(y - cat.y) < 24 + dx * .36;
};
function eyes(dt) {
  const want = staring() && !cat.asleep && !cat.zoom && !(cat.lock && !G.talk && !cat.hold); cat.blink = Math.max(0, cat.blink - dt);
  const now = cat.hold || (want && cat.blink <= 0 && (cat.staring || cat.eye > .12)); if (now !== !!cat.staring) { sfx(now ? 'blinkIn' : 'blink'); hush(!!now); $('[data-k=stare]').classList.toggle('hot', !!now); } cat.staring = now;
  if (now && !G.talk && !cat.hold) { cat.eye -= dt / 7; if (cat.eye <= 0) { cat.eye = 0; cat.blink = 1; unlatch(); if (!G.f.dry) { G.f.dry = 1; think('You blinked. It happens to everyone.'); } } } else if (!now) cat.eye = Math.min(1, cat.eye + dt / 2);
}

// ---------------------------------------------------------------- the cat
const nearStair = r => cat.lock || !cat.ground ? 0 : Math.abs(cat.y - STAIR.y0) < 2 && Math.abs(cat.x - STAIR.x0) < r ? 1 : Math.abs(cat.y - STAIR.y1) < 2 && Math.abs(cat.x - STAIR.x1) < r ? -1 : 0;
function stairs(way) { cat.path = { way, u: 0 }; cat.dir = way > 0 ? 1 : -1; cat.vx = 0; }
function drop() { cat.y += 3; cat.skip = .16; cat.ground = 0; cat.vy = 30; }
function move(dt) {
  const c = cat; c.paw = Math.max(0, c.paw - dt); c.skip = Math.max(0, (c.skip || 0) - dt);
  if (c.ride || c.held) return;
  if (c.path) {
    const p = c.path, len = c.zoom ? .42 : 1.05; p.u = Math.min(1, p.u + dt / len); const u = p.way > 0 ? p.u : 1 - p.u; c.x = STAIR.x0 + (STAIR.x1 - STAIR.x0) * u; c.y = STAIR.y0 + (STAIR.y1 - STAIR.y0) * u; c.anim += dt * (c.zoom ? 16 : 9);
    if (p.u >= 1) { c.path = null; c.ground = 1; c.vx = c.dir * (c.zoom ? 200 : 50); } return;
  }
  const go = c.lock ? 0 : (held.right ? 1 : 0) - (held.left ? 1 : 0), top = c.zoom ? 240 : c.staring ? 34 : 84;
  if (!c.lock) {
    const st = nearStair(c.zoom ? 24 : 15);
    if ((hit.jump || (c.zoom && held.jump)) && st > 0) return stairs(1); if ((hit.down || (c.zoom && (held.down || held.use))) && st < 0) return stairs(-1); if (c.zoom && held.use && st > 0) return stairs(1);
    if (hit.jump) c.buf = .12; if (hit.down && c.ground) { if (c.y < 151 ? c.x > HATCH.x0 && c.x < HATCH.x1 : !FLOOR.includes(c.y)) drop(); }
  }
  c.buf = Math.max(0, (c.buf || 0) - dt); c.coy = c.ground ? .09 : Math.max(0, (c.coy || 0) - dt);
  if (c.buf && c.coy) { c.vy = -226; c.ground = 0; c.buf = c.coy = 0; sfx('jump'); }
  if (go) { if (c.zoom && go !== Math.sign(c.vx) && Math.abs(c.vx) > 120 && c.ground && !c.sk) { sfx('skid'); puff(c.x, c.y, 5, '#8079b4', 30); c.sk = 1; } c.dir = go; const a = (c.zoom ? 900 : 620) * dt; c.vx += clamp(go * top - c.vx, -a, a); if (Math.sign(c.vx) === go) c.sk = 0; }
  else { const a = (c.zoom ? 420 : 760) * dt; c.vx -= clamp(c.vx, -a, a); }
  const ox = c.x, oy = c.y, fl = floorOf(c.y); c.x += c.vx * dt; const [lo, hi] = fl === 0 ? [92, 548] : [30, 610];
  if (c.x < lo || c.x > hi) { c.x = clamp(c.x, lo, hi); if (c.zoom && Math.abs(c.vx) > 130) { c.vx *= -.35; if (c.ground) { c.vy = -110; c.ground = 0; } sfx('thud'); } else c.vx = 0; }
  if (fl) for (const w of [220, 420]) if ((ox - w) * (c.x - w) <= 0 && ox !== c.x && c.y < FLOOR[fl] - 24) { c.x = ox; c.vx = 0; }
  if (c.ground) { const on = PLATS.some(p => Math.abs(p.y - c.y) < .5 && c.x > p.x0 - 3 && c.x < p.x1 + 3); if (!on) c.ground = 0; }
  if (!c.ground) {
    c.vy = Math.min(420, c.vy + 620 * dt); c.y += c.vy * dt; const roof = fl === 0 ? roofY(c.x) + 14 : FLOOR[fl - 1] + 26; if (c.vy < 0 && c.y < roof && !(fl === 1 && c.x > HATCH.x0 && c.x < HATCH.x1)) { c.y = roof; c.vy = 0; }
    if (c.vy >= 0 && !c.skip) for (const p of PLATS) if (oy <= p.y + .01 && c.y >= p.y && c.x > p.x0 - 3 && c.x < p.x1 + 3) { if (c.vy > 130) { sfx('land'); puff(c.x, p.y, 3, '#8079b4', 18, 6); } c.y = p.y; c.vy = 0; c.ground = 1; break; }
  }
  const sp = Math.abs(c.vx); c.idle = sp > 4 || !c.ground ? 0 : (c.idle || 0) + dt; const was = Math.floor(c.anim); c.anim += dt * sp / (c.zoom ? 15 : 10.5); if (c.ground && sp > 10 && Math.floor(c.anim) !== was && was % 2) sfx('step');
  if (c.zoom && sp > 110) { if (Math.random() < dt * 30) bits.push({ x: c.x - c.dir * 10, y: c.y - rnd(2, 14), vx: -c.dir * 30, vy: 0, l: .28, c: '#dfe6ff', s: 1, w: 9, g: 0 }); for (const p of PROPS) if (up(p) && Math.abs(p.x - c.x) < 12 && c.y - p.y > -4 && c.y - p.y < 37) knock(p, c.dir, 1); }
}
export function frame() {
  const c = cat, w = c.staring || c.zoom ? 'w_' : 'c_'; if (c.asleep) return G.t % 2 < 1 ? 'c_z0' : 'c_z1'; if (c.pose) return c.pose === 'dig' ? (G.t * 5 % 2 < 1 ? 'c_scratch0' : 'c_scratch1') : c.pose; if (c.ride) return 'w_sit';
  if (c.paw > 0) return c.paw > .16 ? 'c_swat0' : 'c_swat1'; if (!c.ground && !c.path) return w + (c.vy < 0 ? 's1' : 's2'); if (c.path || Math.abs(c.vx) > 6) return w + ['s0', 's1', 's0', 's2'][Math.floor(c.anim) % 4];
  if (c.idle > 9 && !c.staring) return G.t % 9 < 7 ? 'c_sit' : 'c_purr'; return w + 's0';
}

// ---------------------------------------------------------------- knocking things off
const MUTTERS = ['…Shwimp.', 'Mmf. Shwimp.', 'Shwimp, no.', 'What was that?', 'It’s the cat.', '…It’s always the cat.', 'We need plastic ones.', 'Shwimp.', 'I’m not getting up.', 'You get up.'];
export function knock(p, dir, fast = 0, vy = rnd(34, 60)) {
  if (!up(p)) return; G.knocks[p.id] = { t: G.t, vx: dir * (fast ? rnd(50, 120) : rnd(16, 30)), vy: fast ? rnd(70, 130) : vy }; const k = G.knocks[p.id], e = fall(p, k, 9);
  after(e.T, () => { sfx(p.soft ? 'thud' : 'smash'); puff(e.x, e.y, p.soft ? 3 : 8, p.soft ? '#8079b4' : ['#dfe6ff', '#a9b4e0'], 45, 40); if (!calm) G.shake = Math.max(G.shake, p.soft ? .5 : 1.6); if (!G.f.end) { G.n = (G.n || 0) + 1; if (!G.talk && (G.n < 4 || G.n % 2)) after(.35, () => G.f.end || mutter(MUTTERS[(G.n - 1) % MUTTERS.length], 60, 196)); } });
}
function pawAt(p) {
  cat.paw = .32; cat.dir = Math.sign(p.x - cat.x) || cat.dir; sfx('paw');
  after(.13, () => {
    if (!up(p)) return; if (p.mug == null || G.f.doris === 2) return knock(p, cat.dir);
    if (!G.f.doris) { p.wob = G.t; sfx('rattle'); if (!G.f.slid) { G.f.slid = 1; think('The mug slides back where it was. You didn’t do that.'); after(4.4, () => G.f.doris || think('Something is in there. Stare at the mugs.')); } return; }
    const right = doris.at === p.mug && doris.hop >= 1; knock(p, cat.dir); mark('mug'); if (right) dorisHit(); else if (doris.hop >= 1) { mutter(pick(['Cold.', 'Not even close.', 'That was a perfectly good mug.', 'Ha.']), doris.x, doris.y - 40, GHOST.doris, 1.5); if (!MUGS.some(up)) dorisOut(); }
  });
}

// ---------------------------------------------------------------- Gary
async function meetGary() {
  G.f.gary = 1; mark('gary'); cat.lock = 1; cat.hold = 1; cat.dir = Math.sign(LIFT_X - cat.x) || 1; sfx('ding'); await wait(.5);
  await say('gary', ['Oh! Hello. Going up?', 'Somebody shouted “hold the elevator.” So I’m holding it.', 'That was 1987.', 'I know there isn’t an elevator any more. But nobody told me I could let go.'], () => [gary.x, gary.y - 44]);
  cat.lock = cat.hold = 0; unlatch(); goal('Ride the elevator that isn’t there.'); think(input.touch ? 'It’s only there while you stare. Tap Stare, then Paw to get in.' : 'It’s only there while you stare. Hold SPACE, then E to get in.', 7);
}
function ride() { cat.ride = 1; cat.vx = cat.vy = 0; cat.t0 = G.t; cat.x0 = cat.x; sfx('ding', .7); if (!G.f.rode) after(.7, () => cat.ride && mutter('Nobody’s ever actually gotten in before.', gary.x, () => gary.y - 74, GHOST.gary, 2.4)); }
function riding(dt) {
  cat.x += (LIFT_X - cat.x) * Math.min(1, dt * 9); if (!cat.staring) { cat.ride = 0; cat.ground = 0; cat.vy = 0; G.f.slip = (G.f.slip || 0) + 1; think(G.f.slip > 1 ? 'Eyes open. All the way up.' : 'You looked away. It’s hard to ride an elevator that isn’t there.'); return; }
  if (G.t - cat.t0 > .45) { cat.y -= 30 * dt; if ((cat.hm = (cat.hm || 0) - dt) < 0) { cat.hm = .42; sfx('hum'); } }
  if (cat.y <= 150) { cat.y = 150; cat.ride = 0; cat.ground = 1; sfx('ding'); if (!G.f.rode) arrive(); else { cat.vx = -90; cat.dir = -1; } }
}
async function arrive() {
  G.f.rode = 1; G.marks.ride = [cat.t0, G.t]; cat.lock = cat.hold = 1; cat.held = 1; await wait(.4);
  await say('gary', ['Attic. Boxes, regrets, Christmas.', 'That’s it. That’s all I wanted. One passenger.', 'I might stay on, though. If that’s all right. I like the button.'], () => [gary.x, 150 - 44]);
  cat.held = cat.lock = cat.hold = 0; cat.vx = 70; cat.dir = 1; cat.x = 402; unlatch(); stamp('gary'); goal(G.f.scissors ? 'Find the quilt. Cut the last thread.' : 'An attic. Smell everything.');
}

// ---------------------------------------------------------------- Doris
async function meetDoris() {
  G.f.doris = 1; mark('doris'); cat.lock = cat.hold = 1; play('creep'); await wait(.25);
  await say('doris', ['No.', 'Whatever you want, no. You can’t have the good scissors.', 'And you’ll never guess which mug.'], () => [doris.x, doris.y - 18]);
  cat.lock = cat.hold = 0; unlatch(); jumpMug(); goal('Knock Doris out of her mug. Three times.'); think('She only moves when you’re not looking.', 5);
}
function jumpMug() { const o = MUGS.filter(m => up(m) && m.mug !== doris.at); if (!o.length) return; doris.from = doris.at; doris.at = pick(o).mug; doris.hop = 0; doris.wait = 0; }
function dorisHit() {
  doris.hits++; puff(doris.x, 298, 10, GHOST.doris, 60); sfx('ah', 1.6); if (doris.hits >= 3 || !MUGS.some(up)) return dorisOut();
  mutter(['Those are FABRIC scissors!', 'Somebody cut a PIZZA with these!'][doris.hits - 1], doris.x, 256, GHOST.doris, 2.4); jumpMug(); goal(`Knock Doris out of her mug. ${['', 'Twice more.', 'Once more.'][doris.hits]}`);
}
async function dorisOut() {
  if (G.f.doris === 2) return; G.f.doris = 2; mark('dorisEnd'); doris.out = 1; doris.x = clamp(cat.x + (cat.x > 535 ? -34 : 34), 484, 590); doris.y = 308; cat.lock = cat.hold = 1; await wait(.7); cat.dir = Math.sign(doris.x - cat.x) || 1;
  await say('doris', ['All right. ALL right. You’re worse than the children.', 'Thirty years I’ve hidden these. Everybody who borrows them cuts paper.', 'I was finishing a quilt. One thread left. I put the scissors down for a minute, and then I was dead.', 'It’s in the attic. You do it. Fabric only. And don’t run with them.'], () => [doris.x, doris.y - 38]);
  G.f.scissors = 1; sfx('win'); doris.out = 0; puff(doris.x, 296, 12, GHOST.doris); cat.lock = cat.hold = 0; unlatch(); goal(G.f.rode ? 'Take the good scissors to the attic. Walk.' : 'Find a way into the attic. Walk.');
}
async function quiltAct() {
  if (!G.f.scissors) { G.f.quilt = 1; cat.paw = .32; sfx('paw'); think('A quilt, hanging by one last thread. You need something sharp, and you don’t have thumbs.', 6); goal('Find something sharp. Kitchens have sharp things.'); return; }
  cat.lock = cat.hold = 1; cat.dir = 1; cat.x = Math.min(cat.x, 430); cat.paw = .32; await wait(.16); sfx('snip'); G.f.scissors = 0; G.f.snip = 1; G.marks.snip = G.t; await wait(.4); sfx('flop'); puff(432, 146, 46, ['#8079b4', '#a9b4e0', '#6a5f98'], 70, 30); G.shake = calm ? 0 : 2;
  doris.out = 1; doris.x = 470; doris.y = 150; play('soft'); await wait(.9);
  await say('doris', ['Oh.', 'That’s it. That’s finished.', 'It’s for my granddaughter. She’s asleep downstairs. She was always cold.'], () => [470, 108]);
  G.marks.go = G.t; sfx('flop'); await wait(1.5); sfx('flop'); await wait(.7); await say('doris', ['There. She’ll find it.', 'All this dust, though. Forty years of it. I hope nobody’s got a—'], () => [470, 108]);
  play(null); ah.on = 1; ah.x = 432; ah.y = 146; sfx('ah', .9); mutter('Ah…', 432, 118, GHOST.ah, 1.4); await wait(1.5); await say('doris', ['Oh, don’t you start.'], () => [470, 108]);
  doris.out = 0; puff(470, 135, 16, GHOST.doris); stamp('doris'); cat.lock = cat.hold = 0; unlatch(); ah.run = 1; sfx('ah', 1.5); play('creep'); goal('Catch the sneeze.'); ah.t0 = G.t;
}

// ---------------------------------------------------------------- the sneeze
const ROUTE = [[0, 432], [0, 390], [1, 390], [1, 48, 1], [1, 345], [2, 250], [2, 44, 1], [2, 598, 1], [2, 250], [1, 345], [1, 604, 1], [1, 48, 1]], LOOP = 3;
function sneeze(dt) {
  const s = ah; if (!s.on) return; s.a += ((s.gone ? 0 : s.big || sees(s.x, s.y) ? 1 : .45) - s.a) * Math.min(1, dt * 8); s.cool = Math.max(0, s.cool - dt); if (!s.run) return;
  const n = ROUTE[s.i], ty = FLOOR[n[0]], dx = n[1] - s.x, dy = ty - s.y, d = Math.hypot(dx, dy), v = (cat.zoom ? 192 + s.stage * 11 : 250) * dt, near = floorOf(cat.y) === floorOf(s.y) && Math.abs(cat.x - s.x) < 84;
  if (s.rest > 0) { s.rest -= dt; if (near && s.rest < 4.2) s.rest = 0; if (s.rest <= 0) { sfx('ah', 1.6); s.fled = (s.fled || 0) + 1; } }
  else if (d <= v) { s.x = n[1]; s.y = ty; if (n[2]) s.rest = cat.zoom ? 1.6 : 6; s.i = s.i + 1 < ROUTE.length ? s.i + 1 : LOOP + 1; } else { s.x += dx / d * v; s.y += dy / d * v; if (Math.random() < dt * 14) puff(s.x, s.y - 6, 1, GHOST.ah, 14, 2); }
  if (!cat.zoom) { if (!G.f.slow && (s.fled > 1 || G.t - s.t0 > 9)) { G.f.slow = 1; think('Too fast. You need to be faster than is reasonable.', 4); goal('There’s a cure for slow. It’s in the bathroom, in a box.'); } return; }
  if (!s.cool && floorOf(cat.y) === floorOf(s.y) && Math.abs(cat.x - s.x) < 15 && !cat.path) { s.stage++; s.cool = 1.4; s.rest = 0; puff(s.x, s.y - 8, 14, GHOST.ah, 80); sfx('ah', [1.3, 1, .7][s.stage - 1]); if (s.stage >= 3) return achoo(); mutter(['Ah—', 'AAH—'][s.stage - 1], s.x, s.y - 44, GHOST.ah, 1.3); goal(['', 'It’s building. Twice more.', 'It’s really building. Once more.'][s.stage]); }
}
async function litter() {
  G.marks.litter = G.t; cat.lock = 1; cat.x = LITTER_X; cat.vx = 0; cat.pose = 'dig'; for (let i = 0; i < 4; i++) { sfx('scratch'); puff(LITTER_X, 238, 4, '#c2b8a8', 30, 30); await wait(.42); }
  cat.pose = 'c_sit'; await wait(1.3); cat.pose = 'w_sit'; await wait(.8); sfx('meow'); await wait(.35); cat.pose = null; cat.lock = 0; cat.zoom = 1; cat.vx = -240; cat.dir = -1; G.marks.zoom = G.t; sfx('zoom'); play('chase'); puff(LITTER_X, 238, 26, '#c2b8a8', 90, 40); think('You feel INCREDIBLE.', 3); goal('Run it down. Three times.');
}
async function achoo() {
  const s = ah; s.run = 0; s.big = 1; cat.lock = 1; cat.zoom = 0; cat.vx = 0; cat.pose = 'w_sit'; play(null); goal(''); s.x = clamp(s.x, 40, 600); cat.x = clamp(s.x + (cat.x < s.x ? -26 : 26), 30, 610); cat.dir = Math.sign(s.x - cat.x); G.f.end = 1;
  mutter('AAAAAH—', s.x, s.y - 58, GHOST.ah, 1.5); sfx('ah', .5); for (let i = 0; i < 5; i++) { PROPS.forEach(p => up(p) && (p.wob = G.t)); sfx('rattle', .5 + i * .3); await wait(.28); }
  G.marks.choo = G.t; s.choo = G.t; sfx('choo'); G.shake = calm ? 1 : 9; puff(s.x, s.y - 10, 90, GHOST.ah, 210, 40);
  for (const p of PROPS) if (up(p)) { const w = Math.hypot(p.x - s.x, (p.y - s.y) * 1.5) / 640; after(w * .7, () => knock(p, Math.sign(p.x - s.x) || 1, 1)); }
  await wait(1.7); G.look = [96, 216]; await wait(1.5); mutter('…Bless you.', 70, 192, '', 2); await wait(2.1); s.small = 1; s.big = 0; G.look = null; await wait(1.1); await say('ah', ['…Thank you.'], () => [s.x, s.y - 22]); s.gone = 1; stamp('ah'); puff(s.x, s.y - 8, 14, GHOST.ah, 30); cat.pose = 'c_purr'; sfx('purr'); await wait(2.4); G.marks.end = G.t; G.done = 1;
}

// ---------------------------------------------------------------- what the paw does right now
function actions() {
  const c = cat; if (c.lock || c.path || c.ride || !c.ground || G.talk || c.asleep) return null; const f = floorOf(c.y);
  if (G.f.gary && c.staring && f === 1 && gary.a > .4 && Math.abs(c.x - LIFT_X) < 24) return { text: 'Get in', fn: ride };
  if (!G.f.snip && f === 0 && c.x > 404 && c.x < 464) return { text: G.f.scissors ? 'Cut the last thread' : 'Paw at the quilt', fn: quiltAct };
  if (ah.run && !c.zoom && f === 1 && c.y > 240 && Math.abs(c.x - LITTER_X) < 22) return { text: 'Use the litter box', fn: litter };
  if (c.zoom) return null; let best = null, bd = 19; for (const p of PROPS) if (up(p) && c.y - p.y > -4 && c.y - p.y < 31) { const d = Math.abs(p.x - c.x) + ((p.x - c.x) * c.dir < -3 ? 7 : 0); if (d < bd) { bd = d; best = p; } }
  if (best) return { text: 'Knock it off', fn: () => pawAt(best) };
  const st = nearStair(15); if (st) return { text: st > 0 ? 'Upstairs' : 'Downstairs', fn: () => stairs(st) }; if (f === 0 && c.y > 149 && c.x > HATCH.x0 && c.x < HATCH.x1) return { text: 'Drop down', fn: drop }; return null;
}
export async function begin() {
  setBook(); play(null); await wait(2.2); sfx('ding', .5); await wait(1.1); cat.asleep = 0; cat.pose = 'c_d0'; sfx('ding', .5); await wait(1.2); cat.pose = null; cat.lock = 0; play('creep');
  think('Something went ding upstairs. This house has nothing that dings.', 6); goal('Find out what went ding.'); await until(() => Math.abs(cat.x - 122) > 14); if (!G.f.gary) think(input.touch ? 'Paw at things on tables. You know you want to.' : 'E knocks things off tables. You know you want to.', 5);
}
export function update(dt) {
  G.t += dt; for (let i = later.length - 1; i >= 0; i--) if (later[i].t <= G.t) later.splice(i, 1)[0].fn();
  eyes(dt); move(dt); if (cat.ride) riding(dt); G.act = actions(); if (hit.use && G.act) G.act.fn();
  const f = floorOf(cat.y); gary.y = cat.ride || cat.held ? cat.y : 246; const near = f === 1 && Math.abs(cat.x - LIFT_X) < 90;
  gary.a += ((cat.ride || cat.held || (sees(LIFT_X, 246) && f === 1) ? 1 : 0) - gary.a) * Math.min(1, dt * 7); if (!G.f.gary) { if ((gary.ding -= dt) < 0) { gary.ding = 5; if (!cat.asleep) sfx('ding', f === 1 ? .6 : .22); } if (gary.a > .7 && !cat.lock) meetGary(); if (near && !G.f.hint && !cat.staring) { G.f.hint = 1; think(input.touch ? 'There’s something in the corner. Tap Stare.' : 'There’s something in the corner. Hold SPACE and stare at it.', 7); } }
  const m = MUGS[doris.at]; if (!G.f.doris || G.f.doris === 1) {
    doris.hop = Math.min(1, doris.hop + dt / .32); const a = MUGS[doris.from], h = doris.hop; doris.x = a.x + (m.x - a.x) * h; doris.y = 308 - Math.sin(h * Math.PI) * 22; const seen = sees(doris.x, 308) && cat.x > 424; doris.a += ((seen || h < 1 && cat.staring ? 1 : 0) - doris.a) * Math.min(1, dt * 9);
    if (!G.f.doris) { if (doris.a > .75 && !cat.lock) meetDoris(); } else if (!cat.lock) { if (h >= 1 && !m.landed) { m.landed = 1; m.wob = G.t; sfx('rattle', .8); } if (!seen && h >= 1 && (doris.wait += dt) > 1.5 - doris.hits * .3) { m.landed = 0; jumpMug(); } if (h < 1) m.landed = 0; if (seen) doris.wait = Math.min(doris.wait, .5); }
  } else doris.a += ((doris.out ? 1 : 0) - doris.a) * Math.min(1, dt * 7);
  sneeze(dt); for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.l -= dt; if (b.l <= 0) { bits.splice(i, 1); continue; } b.vy += b.g * dt; b.vx *= 1 - dt * 1.5; b.x += b.vx * dt; b.y += b.vy * dt; }
  G.shake = Math.max(0, G.shake - dt * (G.shake > 3 ? 6 : 8)); if (!G.recT || G.t - G.recT > 1 / 30) { G.recT = G.t; G.rec.push([G.t, cat.x, cat.y, frame(), cat.dir, G.f.scissors ? 1 : 0]); }
  let fx = cat.x + cat.dir * (cat.zoom ? 34 : 18), fy = cat.y - 34; if (G.talk?.at && G.talk.who !== 'mom') { const [a, b] = G.talk.at(); fx = (cat.x + a) / 2; fy = (cat.y + b) / 2 - 8; }
  if (G.look) [fx, fy] = G.look; const k = 1 - Math.exp(-dt * (cat.zoom ? 6 : 3.6)), hw = view.w / 2, hh = view.h / 2; G.cam.x += (fx - G.cam.x) * k; G.cam.y += (fy - G.cam.y) * k; G.cam.x = hw * 2 > 640 ? 320 : clamp(G.cam.x, hw, 640 - hw); G.cam.y = hh * 2 > 400 ? 200 : clamp(G.cam.y, hh, 400 - hh);
  tip(G.act, cat.x, cat.y - 36);
}

// ---------------------------------------------------------------- drawing (the morning uses this too)
const SOFT = {}; function glow(x, y, r, c, a) { if (a < .01) return; if (!SOFT[c]) { const o = SOFT[c] = document.createElement('canvas'); o.width = o.height = 64; const g = o.getContext('2d'), k = g.createRadialGradient(32, 32, 0, 32, 32, 32); k.addColorStop(0, c); k.addColorStop(.4, c + '66'); k.addColorStop(1, c + '00'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); } ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.imageSmoothingEnabled = true; ctx.drawImage(SOFT[c], x - r, y - r, r * 2, r * 2); ctx.restore(); }
const dk = document.createElement('canvas'), dc = dk.getContext('2d'); let dark = .5;
function shade(x0, y0) {
  const q = 4, w = dk.width = Math.ceil(view.w / q) + 1, h = dk.height = Math.ceil(view.h / q) + 1, c = cat; dark += ((c.staring ? .8 : c.zoom ? .3 : .5) - dark) * .08; dc.setTransform(1, 0, 0, 1, 0, 0); dc.fillStyle = `rgba(5,6,22,${dark})`; dc.fillRect(0, 0, w, h); dc.setTransform(1 / q, 0, 0, 1 / q, -x0 / q, -y0 / q); dc.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a) => { const g = dc.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); dc.fillStyle = g; dc.fillRect(x - r, y - r, r * 2, r * 2); }; hole(c.x, c.y - 10, 84, .85);
  for (const [x, y] of [[54, 293], [505, 281], [165, 195], [320, 80]]) hole(x, y, 44, .6); if (ah.big) hole(ah.x, ah.y, 200, .7);
  if (c.staring) { const g = dc.createRadialGradient(c.x, c.y - 12, 0, c.x, c.y - 12, 160); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(.7, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); dc.fillStyle = g; dc.beginPath(); dc.moveTo(c.x, c.y - 14); dc.lineTo(c.x + c.dir * 160, c.y - 72); dc.lineTo(c.x + c.dir * 160, c.y + 26); dc.fill(); }
  dc.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = true; ctx.drawImage(dk, x0, y0, w * q, h * q); ctx.imageSmoothingEnabled = false;
}
function quilt(t) {
  const cut = G.marks.snip, go = G.marks.go; if (cut == null || t < cut) { const s = Math.sin(t * .9) * .012; ctx.fillStyle = '#c8cce8'; ctx.fillRect(431.5, 88, 1, 16); spr('quilt', 432, 145, { rot: s }); return; }
  if (t < cut + .42) return spr('quilt', 432, 145 + Math.min(5, (t - cut) * 20), { sy: 1 - (t - cut) * 1.6, sx: 1 + (t - cut) * .3 }); if (go == null || t < go) return spr('quilt_heap', 432, 150);
  const u = t - go; if (u < 1.1) return spr('quilt_heap', 432 - 42 * (u / 1.1) ** 2, 150); const v = Math.min(u - 1.1, .58); spr('quilt_heap', 390, Math.min(246, 150 + 285 * v * v + 2), { sy: v < .58 ? 1.15 : 1 });
}
const zee = (x, y, s) => { ctx.fillRect(x, y, 3 * s, s); ctx.fillRect(x + s, y + s, s, s); ctx.fillRect(x, y + 2 * s, 3 * s, s); };
/** The window at number 9. */
export function light() { glow(53, 302, 14, '#ffa24d', .9); ctx.fillStyle = '#ffd98a'; ctx.fillRect(51, 300, 4, 5); }
/** Draws the house as it was at time t. Live nights get ghosts; recordings don't. */
export function world(t, live, c) {
  ctx.drawImage(img.house, 0, 0);
  ctx.fillStyle = '#a9b4e0'; for (let i = 0; i < 3; i++) { const u = (t * .35 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * Math.PI) * .8; zee(66 + u * 14 + Math.sin(u * 6) * 2, 208 - u * 22, .6 + u * .7); } ctx.globalAlpha = 1;
  quilt(t); const thing = p => {
    const k = G.knocks[p.id], o = fall(p, k, k ? t - k.t : -1); if (o.down && !p.soft) { ctx.globalAlpha = .85; spr(p.mug % 2 ? 'shard0' : 'shard1', o.x, o.y + 1); ctx.globalAlpha = 1; return; }
    const w = live && p.wob && t - p.wob < .45 ? Math.sin((t - p.wob) * 46) * .16 * (1 - (t - p.wob) / .45) : 0; spr(p.spr, o.x, o.y + 1, { rot: (o.spin || 0) + w });
  };
  const kitty = () => { if (c.hide) return; spr(c.fr, c.x, c.y + 1, { flip: c.dir > 0 && !/sit|d0|purr/.test(c.fr) }); if (c.sc) spr('scissors', c.x + c.dir * 13, c.y - 4, { flip: c.dir < 0 }); };
  if (!live) { kitty(); PROPS.forEach(thing); return; }
  PROPS.forEach(thing); shade(G.cam.x - view.w / 2, G.cam.y - view.h / 2);
  if (!G.f.gary) { ctx.globalAlpha = .3 + .2 * Math.sin(t * 2.1); ctx.fillStyle = GHOST.gary; ctx.fillRect(LIFT_X, 194, 1, 52); ctx.globalAlpha = 1; }
  if (gary.a > .02) { glow(LIFT_X, gary.y - 24, 74, GHOST.gary, gary.a * .55); spr('lift', LIFT_X, gary.y + 1, { alpha: gary.a }); spr(G.f.rode ? 'gary1' : 'gary0', cat.ride || cat.held ? LIFT_X + 15 : LIFT_X + 5, gary.y - 1 + Math.sin(t * 2) * 1.4, { alpha: gary.a * .96 }); }
  if (cat.staring) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(c.x, c.y - 12, 4, c.x, c.y - 12, 150); g.addColorStop(0, '#e8ff9628'); g.addColorStop(1, '#e8ff9600'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(c.x + c.dir * 8, c.y - 13); ctx.lineTo(c.x + c.dir * 150, c.y - 68); ctx.lineTo(c.x + c.dir * 150, c.y + 22); ctx.fill(); ctx.restore(); }
  glow(c.x, c.y - 9, 30, '#9db6ff', .16); kitty();
  for (const p of PROPS) { const peek = p.mug === doris.at && p.mug != null && doris.a > .02 && G.f.doris !== 2 && doris.hop >= 1; if (peek) { glow(p.x, p.y - 8, 26, GHOST.doris, doris.a * .7); spr('peek', p.x, p.y - 5 + Math.sin(t * 3), { alpha: doris.a }); } if (peek || (Math.abs(p.x - c.x) < 34 && Math.abs(p.y - c.y) < 40)) thing(p); }
  if (G.f.doris === 1 && doris.hop < 1 && doris.a > .02) { glow(doris.x, doris.y - 8, 26, GHOST.doris, doris.a * .7); spr('peek', doris.x, doris.y - 4, { alpha: doris.a }); }
  if (G.f.doris === 2 && doris.a > .02) { glow(doris.x, doris.y - 16, 52, GHOST.doris, doris.a * .6); spr(G.f.snip ? 'doris1' : 'doris0', doris.x, doris.y + Math.sin(t * 2) * 1.4, { alpha: doris.a, flip: doris.x < c.x }); }
  if (ah.on && ah.a > .02) { const big = ah.big ? (ah.choo ? Math.max(.01, 1 - (t - ah.choo) * 6) : 1.2 + Math.sin(t * 40) * .06) : 1, f = ah.small ? 'ahh' : 'ah' + ah.stage; if (!(ah.choo && !ah.small && t - ah.choo > .16)) { glow(ah.x, ah.y - 10, 34 + ah.stage * 12, GHOST.ah, ah.a * .6); spr(f, ah.x, ah.y - (ah.run ? 2 + Math.abs(Math.sin(t * 9)) * 5 : 0), { alpha: ah.a, scale: big }); } }
  for (const b of bits) { ctx.globalAlpha = Math.min(1, b.l * 2.5); ctx.fillStyle = b.c; ctx.fillRect(b.x, b.y, b.w || b.s, b.s); } ctx.globalAlpha = 1;
  if (!cat.zoom && (cat.staring || cat.eye < 1) && !cat.hold && !cat.lock) { const w = 18, x = c.x - w / 2, y = c.y - 27; ctx.fillStyle = '#0b0c20'; ctx.fillRect(x - 1, y - 1, w + 2, 4); ctx.fillStyle = cat.eye < .3 ? '#ff7a6a' : '#e8ff96'; ctx.fillRect(x, y, w * cat.eye, 2); }
  if (ah.run && (Math.abs(ah.x - G.cam.x) > view.w / 2 - 6 || Math.abs(ah.y - G.cam.y) > view.h / 2 - 4)) { const x = clamp(ah.x, G.cam.x - view.w / 2 + 12, G.cam.x + view.w / 2 - 12), y = clamp(ah.y - 8, G.cam.y - view.h / 2 + 34, G.cam.y + view.h / 2 - 40); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(ah.y - 8 - y, ah.x - x)); ctx.fillStyle = GHOST.ah; ctx.globalAlpha = .6 + .4 * Math.sin(t * 8); ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-3, -5); ctx.lineTo(-3, 5); ctx.fill(); ctx.restore(); }
}
export function draw() {
  const s = view.s, sh = G.shake, x = Math.round((cv.width / 2 / s - G.cam.x + rnd(-sh, sh)) * s), y = Math.round((cv.height / 2 / s - G.cam.y + rnd(-sh, sh)) * s); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#0a0b24'; ctx.fillRect(0, 0, cv.width, cv.height);
  if (view.h > 400) { ctx.fillStyle = '#10132e'; ctx.fillRect(0, cv.height / 2 + 190 * s, cv.width, cv.height); } ctx.setTransform(s, 0, 0, s, x, y); world(G.t, true, { x: cat.x, y: cat.y, dir: cat.dir, fr: frame(), sc: G.f.scissors });
}
