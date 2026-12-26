// Where everything is. World is 640 x 400, one unit per art pixel; y is where feet go.
export const W = 640, H = 400, FLOOR = [150, 246, 342];
export const STAIR = { x0: 250, y0: 342, x1: 345, y1: 246 }, HATCH = { x0: 376, x1: 404, x: 390 }, LIFT_X = 390, LITTER_X = 451;

export const PLATS = [
  { x0: 72, x1: 570, y: 150, floor: 0 }, { x0: 20, x1: 620, y: 246, floor: 1 }, { x0: 20, x1: 620, y: 342, floor: 2 },
  // living room, hall, kitchen
  { x0: 30, x1: 78, y: 312 }, { x0: 90, x1: 156, y: 325 }, { x0: 92, x1: 154, y: 310 }, { x0: 162, x1: 202, y: 327 }, { x0: 202, x1: 215, y: 287 }, { x0: 353, x1: 372, y: 317 },
  { x0: 446, x1: 465, y: 324 }, { x0: 467, x1: 602, y: 308 }, { x0: 535, x1: 591, y: 265 }, { x0: 603, x1: 620, y: 279 },
  // bedroom, bathroom
  { x0: 43, x1: 134, y: 227 }, { x0: 142, x1: 161, y: 226 }, { x0: 183, x1: 213, y: 215 }, { x0: 481, x1: 513, y: 217 }, { x0: 523, x1: 587, y: 221 }, { x0: 596, x1: 614, y: 229 },
  // attic
  { x0: 111, x1: 139, y: 132 }, { x0: 139, x1: 161, y: 137 }, { x0: 195, x1: 237, y: 133 }, { x0: 485, x1: 507, y: 127 }, { x0: 509, x1: 539, y: 134 },
];
export const roofY = x => 47 + 107 * Math.abs(x - 320) / 288;
export const floorOf = y => y <= 151 ? 0 : y <= 247 ? 1 : 2;

// Everything that can be put on the floor. x is the middle, y the surface it sits on.
const P = (id, spr, x, y, name, cost, more) => ({ id, spr: 'p_' + spr, x, y, name, cost, ...more });
export const PROPS = [
  P('plant', 'plant', 40, 312, 'a houseplant', 12), P('remote', 'remote', 172, 327, 'the remote', 0, { soft: 1 }), P('cup', 'glass', 188, 327, 'a glass of water', 3), P('frame', 'frame', 208, 287, 'a family photo', 15),
  P('vase', 'vase', 366, 317, 'a vase', 40), P('keys', 'keys', 358, 317, 'the keys', 0, { soft: 1 }),
  ...['“World’s Okayest Dad”', 'the souvenir mug from a place nobody’s been', 'the yellow one', 'June’s mug', 'the good mug', 'the office mug', 'the chipped one'].map((n, i) => P('mug' + i, 'mug' + i, 484 + i * 17, 308, n, 9, { mug: i })),
  P('lamp', 'lamp', 152, 226, 'a lamp', 28), P('book', 'book', 193, 215, 'a book', 0, { soft: 1 }), P('water', 'glass', 206, 215, 'another glass of water', 3),
  P('brush', 'brush', 488, 217, 'the toothbrushes', 4), P('soap', 'soap', 506, 217, 'the nice soap', 8), P('shampoo', 'soap', 605, 229, 'more soap', 6),
  P('globe', 'globe', 126, 132, 'the world', 22), P('jar', 'vase', 224, 133, 'an urn. It was empty', 30),
];
const G = 560;
/** Where a prop is, dt seconds after it was sent flying. A pure function, so the morning replay can use it too. */
export function fall(p, k, dt) {
  if (!k || dt < 0) return { x: p.x, y: p.y, rest: 1, up: 1 };
  const fy = FLOOR[floorOf(p.y)], h = fy - p.y, T = (k.vy + Math.sqrt(k.vy * k.vy + 2 * G * h)) / G, t = Math.min(dt, T), at = Math.min(Math.max(p.x + k.vx * t, floorOf(p.y) ? 26 : 84), floorOf(p.y) ? 614 : 560);
  return { x: at, y: p.y - k.vy * t + G * t * t / 2, spin: p.soft ? 0 : t * 9 * Math.sign(k.vx || 1), down: dt >= T, T };
}
export const CAMS = { bedroom: [20, 158], landing: [220, 158], bathroom: [420, 158], living: [20, 254], hall: [220, 254], kitchen: [420, 254] };
export const camFor = (x, y) => { const f = floorOf(y), c = x < 220 ? 0 : x < 420 ? 1 : 2; return f === 0 ? 'landing' : [['bedroom', 'landing', 'bathroom'], ['living', 'hall', 'kitchen']][f - 1][c]; };
export const CAM_NAMES = { bedroom: 'BEDROOM', landing: 'LANDING', bathroom: 'BATHROOM (WHY)', living: 'LIVING ROOM', hall: 'FRONT HALL', kitchen: 'KITCHEN' };
