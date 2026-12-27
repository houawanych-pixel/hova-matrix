export const A = '../../evertail/play/a/';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as skClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
export { THREE };
export const V3 = THREE.Vector3, TAU = Math.PI * 2;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const angD = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hsh = (x, y) => { let n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v) * 2 - 1; }
export const fbm = (x, y) => noise(x, y) * .6 + noise(x * 2.1 + 7, y * 2.1 + 3) * .3 + noise(x * 4.3, y * 4.3 + 9) * .1;
const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
const glbs = {};
export const glb = n => glbs[n] ??= L.loadAsync(A + n + '.glb').then(g => { if (/^c_|^m_|fox/.test(n)) g.scene.traverse(o => { if (o.isBone) o.name = o.name.replace(/_\d+$/, ''); }); return g; });
const tl = new THREE.TextureLoader();
export const tex = (n, rep) => { const t = tl.load(n); t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
/* ---------- shared motion clips ---------- */
export const clips = {}, qclips = {}; let hipRest = .9167;
export async function loadClips() { await loadClipSet(A + 'clips'); try { await loadClipSet('roam/clips_extra'); } catch (e) { console.warn('extra clips', e); }
  const fx = await glb('fox'); fxClips(fx); }
async function loadClipSet(base) {
  const [h, b] = await Promise.all([fetch(base + '.json').then(r => r.json()), fetch(base + '.bin').then(r => r.arrayBuffer())]);
  const d = new Int16Array(b), nb = h.bones.length, st = nb * 4 + 1; hipRest = h.hip;
  for (const k in h.clips) {
    const c = h.clips[k], times = new Float32Array(c.n), tr = []; for (let i = 0; i < c.n; i++) times[i] = c.len * i / (c.n - 1);
    h.bones.forEach((bn, bi) => { const v = new Float32Array(c.n * 4); for (let f = 0; f < c.n; f++) for (let q = 0; q < 4; q++) v[f * 4 + q] = d[c.o + f * st + bi * 4 + q] / 32767; tr.push(new THREE.QuaternionKeyframeTrack(bn.replace(/[\[\]\.:\/]/g, '') + '.quaternion', times, v)); });
    const y = new Float32Array(c.n); for (let f = 0; f < c.n; f++) y[f] = d[c.o + f * st + st - 1] / 10000;
    const clip = new THREE.AnimationClip(k, c.len, tr); clip.hipY = y; clip.hit = c.hit; clip.loop = c.loop; clips[k] = clip;
  }
}
function fxClips(fx) { for (const a of fx.animations) { const c = new THREE.AnimationClip(a.name, a.duration, a.tracks.filter(t => /quaternion/.test(t.name)).map(t => { const q = t.clone(); q.name = t.name.replace(/_\d+\./, '.'); return q; })); c.loop = 1; qclips[a.name] = c; }
}
/* ---------- see-through for anything standing between the camera and the hero ---------- */
export const fade = { uH: { value: new V3(0, 0, -10) }, uT: { value: 0 } };
export function seeThrough(m, wind = 0) {
  m.onBeforeCompile = s => { s.uniforms.uH = fade.uH; s.uniforms.uT = fade.uT;
    if (wind) s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      { vec3 ip=instanceMatrix[3].xyz; float hgt=max(0.,(instanceMatrix*vec4(position,1.)).y-ip.y); float w=sin(uT*1.7+ip.x*.6+ip.z*.4+position.y*2.)*.035*${wind.toFixed(2)}*hgt; transformed.x+=w/max(.01,length(instanceMatrix[0].xyz)); }
      #endif`);
    s.fragmentShader = 'uniform vec3 uH;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      { vec3 fp=-vViewPosition; float hd=length(uH); vec3 hn=uH/hd; float al=dot(fp,hn); float d=length(fp-hn*al); if(al<hd-.9&&d<1.5){ float b=fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25)))*1.3; if(b>ss_(.7,1.5,d)) discard; } }`).replace('void main() {', 'float ss_(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}\nvoid main() {'); };
  m.customProgramCacheKey = () => 'st' + wind; return m;
}
export const toLambert = (m, o = {}) => new THREE.MeshLambertMaterial({ map: m.map, color: m.color, alphaTest: m.alphaTest, side: THREE.DoubleSide, vertexColors: m.vertexColors, ...o });
/* ---------- the same motion clips on a body whose bones rest differently (the titan, the brass diver) ---------- */
const RT = {}, KID = { 'DEF-hips': 'DEF-spine001', 'DEF-spine001': 'DEF-spine002', 'DEF-spine002': 'DEF-spine003', 'DEF-spine003': 'DEF-neck', 'DEF-neck': 'DEF-head', 'DEF-shoulderL': 'DEF-upper_armL', 'DEF-shoulderR': 'DEF-upper_armR', 'DEF-upper_armL': 'DEF-forearmL', 'DEF-upper_armR': 'DEF-forearmR', 'DEF-forearmL': 'DEF-handL', 'DEF-forearmR': 'DEF-handR', 'DEF-thighL': 'DEF-shinL', 'DEF-thighR': 'DEF-shinR', 'DEF-shinL': 'DEF-footL', 'DEF-shinR': 'DEF-footR', 'DEF-footL': 'DEF-toeL', 'DEF-footR': 'DEF-toeR' };
async function remap(id, skin) { if (RT[id]) return RT[id]; const g = await glb('c_ossian'); let src; g.scene.traverse(o => { if (o.isSkinnedMesh) src = o; }); g.scene.updateMatrixWorld(true); const rest = sk => { const o = {}; sk.skeleton.bones.forEach((b, i) => { const m = sk.skeleton.boneInverses[i].clone().invert(), p = new V3(), q = new THREE.Quaternion(), s = new V3(); m.decompose(p, q, s); o[b.name] = { p, q, b }; }); return o; }, A = rest(src), B = rest(skin), fix = {}, order = skin.skeleton.bones.map(b => b.name); for (const n of order) { const k = KID[n]; fix[n] = new THREE.Quaternion(); if (k && A[n] && A[k] && B[k] && !/hips|spine|neck/.test(n)) { const da = A[k].p.clone().sub(A[n].p).normalize(), db = B[k].p.clone().sub(B[n].p).normalize(); fix[n].setFromUnitVectors(db, da); } if (/hand|toe|head/.test(n)) { const p = B[n]?.b.parent?.name; if (/hand|toe/.test(n) && fix[p]) fix[n].copy(fix[p]); } }
  const cache = {}, sn = Object.keys(A); return RT[id] = name => cache[name] ??= (() => { const c = clips[name]; if (!c) return null; const T = {}; for (const t of c.tracks) T[t.name.replace('.quaternion', '')] = t; const N = c.tracks[0].times.length, out = {}; for (const n of order) if (A[n]) out[n] = new Float32Array(N * 4); const W = {}, q = new THREE.Quaternion(), w = new THREE.Quaternion(), pre = {}; for (const n of sn) { let p = A[n].b.parent; pre[n] = p?.isBone && A[p.name] ? p.name : null; if (!pre[n]) { const r = new THREE.Quaternion(); p?.getWorldQuaternion(r); pre[n + '*'] = r; } } const ord = []; const add = n => { if (ord.includes(n)) return; if (pre[n]) add(pre[n]); ord.push(n); }; sn.forEach(add);
    for (let f = 0; f < N; f++) { for (const n of ord) { const t = T[n]; if (t) q.fromArray(t.values, f * 4); else q.copy(A[n].b.quaternion); W[n] = (pre[n] ? W[pre[n]].clone() : pre[n + '*'].clone()).multiply(q); } const X = {}; for (const n of order) { if (!A[n]) { X[n] = X[B[n].b.parent?.name]?.clone() || new THREE.Quaternion(); continue; } w.copy(W[n]).multiply(A[n].q.clone().invert()).multiply(fix[n]).multiply(B[n].q); X[n] = w.clone(); const p = B[n].b.parent; const l = (p?.isBone && X[p.name] ? X[p.name].clone().invert() : new THREE.Quaternion()).multiply(w); l.toArray(out[n], f * 4); } }
    const k = new THREE.AnimationClip(name, c.duration, Object.entries(out).map(([n, v]) => new THREE.QuaternionKeyframeTrack(n + '.quaternion', c.tracks[0].times, v))); k.hipY = c.hipY; k.hit = c.hit; k.loop = c.loop; return k; })(); }
/* ---------- actors ---------- */
const HEAD = { thalion: 1.28, bram: 1.25 };
export class Actor {
  constructor(id, kind, o = {}) { this.root = new THREE.Group(); this.id = id; this.kind = kind; this.o = o; this.acts = {}; this.cur = ''; this.flash = 0; this.ready = this.load(); this.blob(); }
  blob() { const m = new THREE.Mesh(blobG, blobM); m.scale.setScalar(this.o.blob || .42); m.position.y = .02; this.root.add(m); this.shadow = m; }
  async load() {
    const g = await glb(this.kind === 'h' ? 'c_' + this.id : this.id === 'fox' ? 'fox' : 'm_' + this.id), m = this.model = skClone(g.scene);
    m.traverse(o => { if (o.isSkinnedMesh) { this.skin = o; if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); o.frustumCulled = false; o.castShadow = true; o.material = toLambert(o.material); o.material.color.set(this.o.tint || 0xffffff).multiplyScalar(this.kind === 'h' ? 1.55 : 1.25); this.mat = o.material; } });
    this.inner = new THREE.Group(); this.inner.add(m); this.root.add(this.inner);
    if (this.kind === 'h') { this.B = n => this.skin.skeleton.bones.find(b => b.name === n); this.hips = this.B('DEF-hips'); this.hip0 = this.hips.position.clone(); this.hup = new V3(0, 1, 0).applyQuaternion(this.hips.parent.quaternion.clone().invert()); this.hk = this.hip0.dot(this.hup) / hipRest; const h = this.B('DEF-head'); if (h) h.scale.setScalar(HEAD[this.id] || this.o.head || 1.34); }
    if (this.id === 'fox') m.scale.setScalar(.0115); if (this.kind === 'h' && this.skin.skeleton.bones.length < 40) this.rt = await remap(this.id, this.skin);
    if (this.o.scale) this.inner.scale.setScalar(this.o.scale);
    this.mixer = new THREE.AnimationMixer(this.skin); this.mixer.addEventListener('finished', e => { if (this.onEnd && e.action === this.act) { const f = this.onEnd; this.onEnd = null; f(); } });
    const w = this.want; this.want = null; this.play(...(w || [this.kind === 'h' ? 'Idle_Loop' : 'Survey'])); this.mixer.update(Math.random());
  }
  play(n, o = {}) {
    if (!this.mixer) { this.want = [n, o]; return; } if (this.cur === n && !o.re) { if (o.speed) this.act.timeScale = o.speed; return; }
    const c = this.rt ? this.rt(n) : (this.kind === 'h' ? clips : qclips)[n]; if (!c) return; let k = n; if (o.re && this.cur === n) k = n + '*' + (this.alt = !this.alt);
    let a = this.acts[k]; if (!a) { a = this.acts[k] = this.mixer.clipAction(k === n ? c : Object.assign(c.clone(), { name: k, hipY: c.hipY }), this.skin); }
    const f = o.fade ?? .16; a.reset(); a.timeScale = o.speed || 1; a.setLoop(o.once || !c.loop ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = true; if (o.at) a.time = o.at; a.fadeIn(f).play(); if (this.act && this.act !== a) this.act.fadeOut(f); this.act = a; this.cur = n; this.curClip = c; this.onEnd = null;
  }
  get t() { return this.act ? this.act.time : 0; }
  update(dt) {
    if (!this.mixer) return; this.mixer.update(dt);
    if (this.hips && this.curClip.hipY) { const y = this.curClip.hipY, i = clamp(this.t / this.curClip.duration, 0, 1) * (y.length - 1), a = y[i | 0], b = y[Math.min(y.length - 1, (i | 0) + 1)], v = lerp(a, b, i % 1); this.hy = this.hy === undefined ? v : damp(this.hy, v, 22, dt); this.hips.position.copy(this.hip0).addScaledVector(this.hup, (this.hy - hipRest) * this.hk); }
    if (this.flash > 0) { this.flash -= dt; const k = clamp(this.flash * 7, 0, 1); this.mat.emissive.setRGB(k * (this.fr ?? 1), k * (this.fg ?? 1), k * (this.fb ?? 1)); } else if (this.glow) this.mat.emissive.setRGB(this.glow[0], this.glow[1], this.glow[2]); else this.mat.emissive.setRGB(0, 0, 0);
  }
  hold(node, bone, len, grip = .12, o = {}) { // put a weapon in the hand: blade along the knuckle line
    this.ready.then(() => { const b = this.B(bone), S = bone.endsWith('R') ? 'R' : 'L', p1 = this.B('DEF-f_pinky01' + S), p2 = this.B('DEF-f_index01' + S); const ax = p2.position.clone().sub(p1.position).normalize(), mid = p2.position.clone().add(p1.position).multiplyScalar(.5);
      b.updateWorldMatrix(true, false); const ws = b.getWorldScale(new V3()).x; const g = new THREE.Group(); const w = node.clone(true); const bx = new THREE.Box3().setFromObject(w), sz = bx.getSize(new V3()), c = bx.getCenter(new V3()), k = len / sz.y; const h = new THREE.Group(); w.position.sub(new V3(c.x, bx.min.y + sz.y * grip, c.z)); h.add(w); h.scale.setScalar(k / ws); if (o.flip) h.rotation.x = Math.PI; g.add(h); g.quaternion.setFromUnitVectors(new V3(0, 1, 0), ax); if (o.roll) h.rotation.y = o.roll; g.position.copy(mid); if (o.out) g.position.addScaledVector(mid.clone().normalize(), o.out / ws); b.add(g); this[o.as || 'weapon'] = g; this.wlen = len * (1 - grip) / ws; });
  }
  dispose() { this.root.removeFromParent(); }
}
const bc = document.createElement('canvas'); bc.width = bc.height = 64; { const x = bc.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
const blobG = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), blobM = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc), transparent: true, depthWrite: false });
/* ---------- shaped stone and wood: bevelled pieces, not plain boxes ---------- */
export class Mason {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  tri(a, b, c, col, cb = col, cc = col) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
    for (const [q, k] of [[a, col], [b, cb], [c, cc]]) { this.p.push(q[0], q[1], q[2]); this.n.push(nx, ny, nz); this.c.push(k[0], k[1], k[2]); if (ay >= ax && ay >= az) this.u.push(q[0] * .45, q[2] * .45); else if (ax > az) this.u.push(q[2] * .45, q[1] * .45); else this.u.push(q[0] * .45, q[1] * .45); } }
  quad(a, b, c, d, col, e = col) { this.tri(a, b, c, col, col, e); this.tri(a, c, d, col, e, e); }
  // raised stone with a worn edge. o corner, U V edges, N outward
  slab(o, U, V, N, d, bev, col, r = 0, rnd = Math.random) { const P = (u, v, n) => [0, 1, 2].map(i => o[i] + U[i] * u + V[i] * v + N[i] * n), lu = Math.hypot(...U), lv = Math.hypot(...V), bu = bev / lu, bv = bev / lv, j = () => (rnd() - .5) * r; const q = [P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], t = [P(bu + j(), bv + j(), d + j()), P(1 - bu + j(), bv + j(), d + j()), P(1 - bu + j(), 1 - bv + j(), d + j()), P(bu + j(), 1 - bv + j(), d + j())], dk = col.map(x => x * .5); this.quad(...t, col); for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; this.tri(q[i], q[k], t[k], dk, dk, col); this.tri(q[i], t[k], t[i], dk, col, col); } }
  // turned or carved upright: outline profile [[radius,y],...] swept round s sides, optional squash
  turn(x, y, z, prof, s, col, wob = 0, rnd = Math.random, sx = 1, sz = 1, off = 0) { const R = prof.map(([r, h]) => [...Array(s)].map((_, i) => { const a = off + i / s * TAU, k = r * (1 + (rnd() - .5) * wob); return [x + Math.cos(a) * k * sx, y + h, z + Math.sin(a) * k * sz]; })); for (let i = 0; i < R.length - 1; i++) { const sh = .72 + .28 * (i / R.length); for (let k = 0; k < s; k++) { const m = (k + 1) % s; this.quad(R[i][k], R[i + 1][k], R[i + 1][m], R[i][m], col.map(v => v * sh)); } } const T = R[R.length - 1], c = [x, y + prof[prof.length - 1][1], z]; for (let k = 0; k < s; k++) this.tri(c, T[(k + 1) % s], T[k], col.map(v => v * 1.12)); }
  // beam between two points with chamfered corners
  beam(a, b, w, h, col, up = [0, 1, 0]) { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A).normalize(), U = new V3(...up), s = new V3().crossVectors(d, U).normalize(), t = new V3().crossVectors(s, d), c = .28, oc = [[-1, -1 + c], [-1 + c, -1], [1 - c, -1], [1, -1 + c], [1, 1 - c], [1 - c, 1], [-1 + c, 1], [-1, 1 - c]], P = (o, [x, y]) => [o.x + s.x * x * w / 2 + t.x * y * h / 2, o.y + s.y * x * w / 2 + t.y * y * h / 2, o.z + s.z * x * w / 2 + t.z * y * h / 2]; for (let i = 0; i < 8; i++) { const k = (i + 1) % 8, sh = i === 5 ? 1.1 : i > 3 && i < 7 ? .95 : .68; this.quad(P(A, oc[i]), P(A, oc[k]), P(B, oc[k]), P(B, oc[i]), col.map(v => v * sh)); if (i > 0 && i < 7) { this.tri(P(A, oc[0]), P(A, oc[k]), P(A, oc[i]), col.map(v => v * 1.15)); this.tri(P(B, oc[0]), P(B, oc[i]), P(B, oc[k]), col.map(v => v * 1.15)); } } }
  geo() { const g = new THREE.BufferGeometry(), a = (n, v, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, k)); a('position', this.p, 3); a('normal', this.n, 3); a('color', this.c, 3); a('uv', this.u, 2); return g; }
  mesh(mat) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = m.receiveShadow = true; return m; }
}
/* ---------- sound ---------- */
export const snd = { on: true, vol: 1, ctx: null, buf: {}, music: null, mname: '' };
export function sfx(n, v = 1, rate = 1) { if (!snd.on || !snd.ctx) return; const b = snd.buf[n]; if (b === undefined) { snd.buf[n] = null; fetch('s/' + n + '.mp3').then(r => r.arrayBuffer()).then(a => snd.ctx.decodeAudioData(a)).then(x => { snd.buf[n] = x; }).catch(() => { }); return; } if (!b) return; const s = snd.ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate * (.95 + Math.random() * .1); const g = snd.ctx.createGain(); g.gain.value = v * .8; s.connect(g).connect(snd.ctx.destination); s.start(); }
export const preSfx = l => l.forEach(n => { if (snd.buf[n] === undefined) { snd.buf[n] = null; fetch('s/' + n + '.mp3').then(r => r.arrayBuffer()).then(a => snd.ctx.decodeAudioData(a)).then(x => { snd.buf[n] = x; }).catch(() => { }); } });
export function music(n) { if (snd.mname === n) return; snd.mname = n; const old = snd.music; if (old) { let v = old.volume; const t = setInterval(() => { v -= .06; if (v <= 0) { old.pause(); old.src = ''; clearInterval(t); } else old.volume = v; }, 60); } if (!n) { snd.music = null; return; } const a = snd.music = new Audio('s/m_' + n + '.mp3'); a.loop = true; a.volume = snd.on ? .42 : 0; a.play().catch(() => { }); }
export const mute = m => { snd.on = !m; if (snd.music) snd.music.volume = m ? 0 : .42; };
