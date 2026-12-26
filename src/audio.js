// A very small band that only plays at night. All tunes are original.
let ac, master, music, fx, noise, wave, song = null, want = null, t0 = 0, idx = 0, pad = null;
export let muted = false; try { muted = localStorage.getItem('nothing-there-mute') === '1'; } catch {}
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
const CH = { Am: 'A C E', Dm: 'D F A', E: 'E G# B', F: 'F A C', C: 'C E G', G: 'G B D', Bb: 'Bb D F', Em: 'E G B' };
const SONGS = {
  creep: { bpm: 100, bar: 3, lead: 'pluck', chords: 'Am Am Dm Am F Dm E E Am C Bb Am Dm E Am Am', mel: 'A4 r E4 A4:.5 B4:.5 C5 r D5 r A4 C5 B4 r E5 r C5 D5:.5 C5:.5 A4 F4 G#4:2 r E4:2 r A4 r C5 E5 r G5 F5:.5 E5:.5 D5 Bb4 A4:2 r D5 r F5 E5 D5 B4 A4:3 r:3' },
  chase: { bpm: 172, bar: 4, lead: 'pulse', hat: 1, chords: 'Am Am F E Am C Dm E', mel: 'A4:.5 A4:.5 C5:.5 A4:.5 E5 D5:.5 C5:.5 B4:.5 C5:.5 B4:.5 A4:.5 E4 E5 F5:.5 F5:.5 A5:.5 F5:.5 C5 A4 B4:.5 C5:.5 B4:.5 G#4:.5 E4:2 A4:.5 A4:.5 C5:.5 A4:.5 E5 D5:.5 E5:.5 G5:.5 E5:.5 C5:.5 G4:.5 C5 E5 D5:.5 F5:.5 A5:.5 F5:.5 D5:.5 F5:.5 D5 E5:.5 D5:.5 B4:.5 G#4:.5 B4 E5' },
  morning: { bpm: 112, bar: 4, lead: 'soft', chords: 'C Am F G C Em F G', mel: 'E5:.5 G5:1.5 E5 C5 A4:.5 C5:1.5 E5:2 F5:.5 E5:.5 D5 C5 A4 D5:3 r E5:.5 G5:1.5 C6 B5 G5:.5 B4:1.5 E5:2 A5:.5 G5:.5 F5 E5 D5 C5:.5 D5:.5 E5 D5 r' },
  soft: { bpm: 72, bar: 3, lead: 'bell', chords: 'F C Dm Am Bb F G C', mel: 'A4 C5 F5 E5:2 C5 D5 F5 A5 G5:1.5 F5:.5 E5 D5 F5 Bb4 A4:2 C5 B4 D5 G5 E5:3' },
};
for (const s of Object.values(SONGS)) {
  const ev = []; let t = 0;
  for (const tok of s.mel.split(' ')) { const [n, l] = tok.split(':'), len = l ? +l : 1; if (n !== 'r') ev.push({ t, f: hz(n), len, v: 'lead' }); t += len; }
  const ch = s.chords.split(' '); ch.forEach((c, i) => { const n = CH[c].split(' '), at = i * s.bar; ev.push({ t: at, f: hz(n[0] + '2'), len: s.bar * .7, v: 'bass' }); for (let k = 1; k < s.bar; k++) ev.push({ t: at + k, f: hz(n[k % 2 + 1] + '3'), v: 'arp' }); if (s.hat) for (let k = 0; k < s.bar; k++) ev.push({ t: at + k + .5, v: 'hat' }); });
  s.len = ch.length * s.bar; s.ev = ev.filter(e => e.t < s.len).sort((a, b) => a.t - b.t);
}
export function unlock() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = muted ? 0 : .55; master.connect(ac.destination);
    music = ac.createGain(); music.gain.value = .5; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; music.connect(lp); lp.connect(master); fx = ac.createGain(); fx.gain.value = .85; fx.connect(master);
    const re = new Float32Array(16), im = new Float32Array(16); for (let i = 1; i < 16; i++) re[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * .25); wave = ac.createPeriodicWave(re, im);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setInterval(tick, 60);
  } catch { ac = null; }
}
export function mute(m) { muted = m; try { localStorage.setItem('nothing-there-mute', m ? '1' : '0'); } catch {} if (ac) master.gain.setTargetAtTime(m ? 0 : .55, ac.currentTime, .03); }
export const play = n => { want = n; };
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
function tick() {
  if (!ac || ac.state !== 'running') return;
  if (want !== (song?.name ?? null)) { song = want ? { ...SONGS[want], name: want } : null; t0 = ac.currentTime + .15; idx = 0; }
  if (!song) return; const b = 60 / song.bpm;
  for (;;) {
    if (idx >= song.ev.length) { t0 += song.len * b; idx = 0; } const e = song.ev[idx], at = t0 + e.t * b; if (at > ac.currentTime + .18) break; idx++; if (at < ac.currentTime - .1) continue;
    if (e.v === 'hat') hiss(at, .03, .04, 7000, music); else if (e.v === 'bass') tone(e.f, at, e.len * b, 'triangle', .22, music); else if (e.v === 'arp') tone(e.f, at, .16, 'triangle', .09, music);
    else if (song.lead === 'pluck') { tone(e.f, at, .3, 'triangle', .16, music); tone(e.f * 2, at, .09, 'sine', .05, music); } else if (song.lead === 'bell') { tone(e.f * 2, at, 1.1, 'sine', .1, music); } else tone(e.f, at, e.len * b * .85, 'pulse', .07, music);
  }
}
function tone(f, at, len, type, g, bus = fx, f2) { const o = ac.createOscillator(), a = ac.createGain(); type === 'pulse' ? o.setPeriodicWave(wave) : o.type = type; o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + len); a.gain.setValueAtTime(0, at); a.gain.linearRampToValueAtTime(g, at + .008); a.gain.exponentialRampToValueAtTime(.0008, at + len); o.connect(a); a.connect(bus); o.start(at); o.stop(at + len + .03); }
function hiss(at, len, g, freq, bus = fx, type = 'highpass') { const n = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); n.buffer = noise; f.type = type; f.frequency.value = freq; a.gain.setValueAtTime(g, at); a.gain.exponentialRampToValueAtTime(.0008, at + len); n.connect(f); f.connect(a); a.connect(bus); n.start(at, Math.random() * .5); n.stop(at + len + .02); }
/** The stare: everything else gets quieter and one wobbly chord leans in. */
export function stare(on) {
  if (!ac || !!pad === on) return; const t = ac.currentTime; music.gain.setTargetAtTime(on ? .14 : .5, t, .12);
  if (on) { const a = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.07, t + .4); l.frequency.value = 5.2; lg.gain.value = 5; l.connect(lg); a.connect(fx); const os = [220, 329.6, 466.2, 622.3].map((f, i) => { const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.detune.value = i * 5 - 8; lg.connect(o.detune); o.connect(a); o.start(); return o; }); l.start(); pad = { a, os: [...os, l] }; }
  else { const p = pad; pad = null; p.a.gain.cancelScheduledValues(t); p.a.gain.setTargetAtTime(0, t, .08); p.os.forEach(o => o.stop(t + .5)); }
}
export function sfx(n, x = 1) {
  if (!ac || ac.state !== 'running') return; const t = ac.currentTime;
  ({
    ding: () => { tone(1318, t, .9, 'sine', .22 * x); tone(2637, t, .5, 'sine', .06 * x); tone(1046, t + .32, 1.1, 'sine', .2 * x); },
    step: () => hiss(t, .03, .03, 2400, fx, 'bandpass'), jump: () => tone(240, t, .1, 'triangle', .12, fx, 420), land: () => hiss(t, .06, .12, 500, fx, 'lowpass'),
    paw: () => hiss(t, .06, .1, 1800, fx, 'bandpass'), smash: () => { hiss(t, .16, .32, 3200); for (let i = 0; i < 7; i++) tone(1500 + Math.random() * 2600, t + Math.random() * .16, .08 + Math.random() * .1, 'triangle', .08); tone(150, t, .1, 'sine', .3, fx, 60); },
    thud: () => { tone(130, t, .14, 'sine', .5, fx, 50); hiss(t, .08, .14, 700, fx, 'lowpass'); }, rattle: () => [0, .05, .1].forEach(d => tone(900 + Math.random() * 300, t + d, .04, 'triangle', .08 * x)),
    blip: () => tone(260 * x * (.94 + Math.random() * .12), t, .045, 'pulse', .05), blink: () => tone(700, t, .08, 'sine', .1, fx, 260), blinkIn: () => tone(320, t, .14, 'sine', .07, fx, 640),
    snip: () => { hiss(t, .05, .3, 4200); hiss(t + .09, .06, .35, 5200); tone(2400, t + .09, .06, 'triangle', .1); }, flop: () => { hiss(t, .3, .3, 480, fx, 'lowpass'); tone(90, t, .2, 'sine', .4, fx, 45); },
    win: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, t + i * .12, .5, 'sine', .15)), hum: () => tone(82, t, .5, 'triangle', .12, fx, 92),
    ah: () => { tone(330 * x, t, .28, 'triangle', .22, fx, 520 * x); hiss(t, .25, .07, 1500, fx, 'bandpass'); }, choo: () => { hiss(t, .9, .9, 900, fx, 'lowpass'); hiss(t, .5, .5, 2200, fx, 'bandpass'); tone(420, t, .5, 'pulse', .25, fx, 60); tone(80, t, .8, 'sine', .8, fx, 28); },
    scratch: () => [0, .1, .2].forEach(d => hiss(t + d, .08, .2, 2600, fx, 'bandpass')), zoom: () => { tone(200, t, .5, 'pulse', .16, fx, 1400); hiss(t + .1, .5, .16, 1600, fx, 'bandpass'); }, skid: () => hiss(t, .16, .12, 3000, fx, 'bandpass'),
    static: () => hiss(t, .14, .22, 1800, fx, 'bandpass'), purr: () => { for (let i = 0; i < 14; i++) hiss(t + i * .05, .035, .2, 170, fx, 'lowpass'); },
    meow: () => { const o = ac.createOscillator(), a = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(480, t); o.frequency.linearRampToValueAtTime(770, t + .14); o.frequency.exponentialRampToValueAtTime(420, t + .42); f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1900, t + .18); f.frequency.linearRampToValueAtTime(700, t + .42); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.4, t + .05); a.gain.exponentialRampToValueAtTime(.001, t + .44); o.connect(f); f.connect(a); a.connect(fx); o.start(t); o.stop(t + .5); },
  })[n]?.();
}
