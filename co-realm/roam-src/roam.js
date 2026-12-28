/* Co Realm free roam: walk the 3D land, slash an enemy to start the card duel.
   Built on Evertail's engine (core.js: actors, clips, ground look). */
import { A, THREE, V3, TAU, clamp, lerp, damp, ss, angD, noise, fbm, rng, glb, tex, Actor, loadClips, seeThrough, toLambert, fade, Mason, clips } from './core.js';
import { decorGeo, DECOR } from './decor.js';
import { aurora } from './aurora.js';

const W = 100, D = 100, R = 2, GX = W * R + 1, GZ = D * R + 1, CX = W / 2, CZ = D / 2;
const HAVE = new Set('baal barnaby bjorn bram brine carmilla coral dario elowen farid fenna gizmo granite hazel helios hexa hrolf indira ironbeard isolde ixa kade kestrel kheper luna marina mei morel moss nana nyx ossa ossian poseus rhea rosa samira tarek tembo thalion tomo wren'.split(' '));
const TEAMC = { dawn: 0xffc24a, dusk: 0x8a6bff }, WILD = 0xe0503c;
const WSPOTS = [[38, 30], [62, 70], [28, 60], [72, 40], [46, 18], [54, 82]];

/* ---------- the land: one big wood, the same for both sides (turned half way round) ---------- */
// river from the north-west corner to the south-east, bending through the middle
const RIV0 = [[-4, 22], [14, 26], [28, 36], [40, 44], [50, 50]];
const RIV = [...RIV0, ...RIV0.slice(0, -1).reverse().map(([x, z]) => [W - x, D - z])];
const FORDS = [[30, 37.5], [W - 30, D - 37.5], [50, 50]];
const segD = (x, z, P) => { let b = 1e9; for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); b = Math.min(b, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return b; };
export const VUL = [];
export const BASE = { dawn: [22, 78], dusk: [W - 22, D - 78] };
// trails from each base to the fords and the middle
const TR0 = [[[22, 78], [24, 66], [27, 54], [30, 40]], [[22, 78], [34, 72], [46, 62], [50, 51]], [[22, 78], [38, 84], [58, 84], [72, 76], [W - 30, D - 37.5]]];
const WOOD_TRAILS = [...TR0, ...TR0.map(p => p.map(([x, z]) => [W - x, D - z]))];
// three lanes like a battle arena: top, middle and bottom, base to base (the bottom lane is the top lane turned round)
const TOP = [[22, 78], [13, 62], [12, 30], [16, 14], [34, 11], [62, 12], [78, 22]];
const LANES = [TOP, TOP.map(([x, z]) => [W - x, D - z]), [[22, 78], [36, 64], [50, 50], [64, 36], [78, 22]]];
let TRAILS = WOOD_TRAILS;
// Evertail's way: flat meadow, raised plateaus with rock cliffs, a high wooded rim, trails cut through at ground level
function half(x, z) { return fbm(x * .05 + TH.off, z * .05 + (TH.off - 21) * .7); }
const RING = [CX, CZ, 6.5];
const FIRE_SPOTS = [[BASE.dawn[0] + 5, BASE.dawn[1] + 3], [BASE.dusk[0] - 5, BASE.dusk[1] - 3], [CX + RING[2] + 2.5, CZ - 1.5], [CX - RING[2] - 2.5, CZ + 1.5]];
function shape(x, z) {
  const n = fbm(x * .13, z * .13), e = Math.min(x, z, W - x, D - z);
  let rr = 99; for (const P of TRAILS) rr = Math.min(rr, segD(x, z, P) + n * .4);
  if (Math.hypot(x - RING[0], z - RING[1]) < RING[2] + n) rr = 0; // the old stone ring in the middle
  let lv = 0;
  if (e < 3 + n * 1.2) lv = 2; else if (e < 6 + n * 2) lv = 1;
  const hl = (half(x, z) + half(W - x, D - z)) * .5; if (hl > .2 && e > 7) lv = Math.max(lv, 1); if (hl > .48 && e > 7) lv = 2;
  for (const b of Object.values(BASE)) if (Math.hypot(x - b[0], z - b[1]) < 15 + n * 1.5) lv = 0;
  if (TH.canyon) { lv = e < 3 + n * 1.2 ? 2 : (fbm(x * .06 + 7, z * .06) + fbm((W - x) * .06 + 7, (D - z) * .06)) > .25 ? 2 : 1;
    for (const b of Object.values(BASE)) if (Math.hypot(x - b[0], z - b[1]) < 15 + n * 1.5) lv = 0;
    for (const [, hx, hz] of HERDS) if (Math.min(Math.hypot(x - hx, z - hz), Math.hypot(x - W + hx, z - D + hz)) < 5 + n) lv = 0;
    if (Math.hypot(x - CX, z - CZ) < RING[2] + 3 + n) lv = 0; if (rr < 3.6) lv = 0; else if (rr < 6.5 && lv === 2) lv = 1; }
  else if (TH.lanes) { // high snowy ground between the lanes, cut open at the lanes, the animal camps and the bases
    lv = e < 3 + n * 1.2 ? 2 : 1; for (const b of Object.values(BASE)) if (Math.hypot(x - b[0], z - b[1]) < 15 + n * 1.5) lv = 0;
    for (const [, hx, hz] of HERDS) if (Math.min(Math.hypot(x - hx, z - hz), Math.hypot(x - W + hx, z - D + hz)) < 5.5 + n) lv = 0;
    if (Math.hypot(x - CX, z - CZ) < RING[2] + 3 + n) lv = 0; if (rr < 4.2) lv = 0; }
  else if (rr < 2.4) lv = 0;
  if (Math.hypot(x - RING[0], z - RING[1]) < RING[2] + 1.5 + n) return 0; // the ring stands on an island crossing
  // the river and its fords
  const rd = segD(x, z, RIV), w = 2.5 + n * .8;
  if (rd < w && lv === 0) { let ford = 0; for (const [fx, fz] of FORDS) ford = Math.max(ford, Math.hypot(x - fx, z - fz) < 3.2 ? 1 : 0); return ford ? (TH.ford ?? -.5) : TH.dry ? -.45 : -1.1; }
  if (rd < w) return TH.dry ? -.45 : -1.1;
  return lv * 1.7;
}
const H = new Float32Array(GX * GZ), road = new Float32Array(GX * GZ); const at = (i, j) => clamp(j, 0, GZ - 1) * GX + clamp(i, 0, GX - 1);
function makeLand() { for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const x = i / R, z = j / R, k = at(i, j); H[k] = shape(x, z); let rr = 9; for (const P of TRAILS) rr = Math.min(rr, segD(x, z, P)); road[k] = 1 - ss(TH.lanes ? 2.8 : .9, TH.lanes ? 4 : 1.9, rr + fbm(x * .8, z * .8) * .5); }
  { const rm = (x, z) => fbm(x * .21 + 40, z * .21) + fbm((W - x) * .21 + 40, (D - z) * .21) > .5, dist = new Float32Array(GX * GZ).fill(99), q = [];
    for (let k = 0; k < H.length; k++) if (Math.abs(H[k] - 1.7) < .1) { dist[k] = 0; q.push(k); }
    for (let h = 0; h < q.length; h++) { const k = q[h], i = k % GX, j = k / GX | 0; for (const [p2, q2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = at(i + p2, j + q2); if (dist[n] > dist[k] + 1 && Math.abs(H[n]) < .1 && dist[k] < 6) { dist[n] = dist[k] + 1; q.push(n); } } }
    for (let k = 0; k < H.length; k++) if (dist[k] > 0 && dist[k] <= 6 && Math.abs(H[k]) < .1 && rm((k % GX) / R, (k / GX | 0) / R)) H[k] = 1.7 * (1 - dist[k] / 7); }
  if (TH.hills) for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const k = at(i, j), x = i / R, z = j / R; if (H[k] < -.25) continue;
    let flat = ss(10, 17, Math.min(...Object.values(BASE).map(b => Math.hypot(x - b[0], z - b[1])))) * ss(RING[2] + 1, RING[2] + 5, Math.hypot(x - CX, z - CZ));
    H[k] += (fbm(x * .045 + TH.off, z * .045) + fbm((W - x) * .045 + TH.off, (D - z) * .045) + .5) * .5 * TH.hills * flat; }
  // desert dunes: long wind ridges, gentle on the wind side and steep on the lee side, only on the low sand
  if (TH.dunes) for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const k = at(i, j), x = i / R, z = j / R; if (H[k] < -.2 || H[k] > 1.2) continue;
    const du = (x, z) => { const w = (x * .7 + z * .3) * .16 + fbm(x * .03 + 40, z * .03) * 2.2, f = w - Math.floor(w); return (f < .78 ? f / .78 : (1 - f) / .22) * (.5 + .5 * fbm(x * .05 + 9, z * .05 + 3)); };
    const e = Math.min(x, z, W - x, D - z), lane = Math.min(...TRAILS.map(P => segD(x, z, P))), keep = ss(2, 6, lane) * ss(3, 9, e) * ss(10, 18, Math.min(...Object.values(BASE).map(b => Math.hypot(x - b[0], z - b[1])))) * ss(RING[2] + 1, RING[2] + 6, Math.hypot(x - CX, z - CZ));
    H[k] += (du(x, z) + du(W - x, D - z)) * .32 * keep; }
  for (let p = 0; p < 2; p++) { const C = H.slice(); for (let j = 1; j < GZ - 1; j++) for (let i = 1; i < GX - 1; i++) { const k = at(i, j), n = [C[k - 1], C[k + 1], C[k - GX], C[k + GX]]; if (n.filter(v => Math.abs(v - C[k]) < .3).length < 2) { n.sort((a, b) => a - b); H[k] = n[1]; } } } }
export const hAt = (x, z) => { const fx = clamp(x * R, 0, GX - 1.001), fz = clamp(z * R, 0, GZ - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, a = H[at(i, j)], b = H[at(i + 1, j)], c = H[at(i, j + 1)], d = H[at(i + 1, j + 1)]; if (Math.max(a, b, c, d) - Math.min(a, b, c, d) > .62) return H[at(Math.round(fx), Math.round(fz))]; return lerp(lerp(H[at(i, j)], H[at(i + 1, j)], u), lerp(H[at(i, j + 1)], H[at(i + 1, j + 1)], u), v); };
const WATER = -.36, deep = (x, z) => !TH.ice && !TH.dry && hAt(x, z) < -.6;
/* stage themes: same build method, different land */
const THEMES = {
  wood: { name: 'Whisperwood Wilds', off: 21, sky: 0x9fc4e0, fog: [40, 75], hemi: [0xe6f0ff, 0x8c8a5a, 1.75], sun: [0xfff0d2, 2.5],
    trees: ['normal_tree_2', 'normal_tree_3', 'pine_tree_1', 'pine_tree_2', 'maple_tree_1', 'maple_tree_2'], bushes: ['bush', 'bush_flowers', 'bush_large', 'plant_1', 'plant_2', 'flower_1_clump', 'flower_2_clump', 'plant_flowers'],
    leaf: { normal: [.42, .66, .36], pine: [.3, .62, .5], maple: [1.05, .82, .72], bush: [.42, .68, .34], plant: [.78, 1, .62], flower: [1, 1, 1] }, apples: true },
  ice: { name: 'Frostpeak Hollow', ice: true, lanes: true, off: 57, sky: 0xc9dbea, fog: [30, 66], hemi: [0xeef6ff, 0x8a9aae, 1.9], sun: [0xf4f8ff, 2.2],
    trees: ['pine_tree_1', 'pine_tree_2', 'pine_tree_1', 'pine_tree_2', 'pine_tree_1', 'normal_tree_3'], bushes: ['bush', 'bush_large', 'bush', 'plant_2'],
    leaf: { normal: [1.25, 1.35, 1.45], pine: [1.2, 1.35, 1.45], bush: [1.3, 1.4, 1.5], plant: [1.2, 1.35, 1.5] }, apples: false,
    beasts: { boar: 'wolf', elephant: 'bear' }, names: { wolf: 'Frost Wolf', bear: 'White Bear', tiger: 'Snow Tiger', horse: 'Black Horse' } } };
THEMES.lava = { name: 'Cinder Peak', lava: true, lanes: true, off: 83, hills: 1.1, ford: -.15, sky: 0x3a1f1a, fog: [26, 62], hemi: [0xffb08a, 0x3a2420, 1.35], sun: [0xffc8a0, 2.1],
  trees: ['normal_tree_2', 'normal_tree_3', 'pine_tree_2', 'normal_tree_2', 'pine_tree_1', 'normal_tree_3'], bushes: ['plant_2', 'bush', 'plant_1'], dens: .45, rocks: .3,
  leaf: { normal: [.75, .2, .1], pine: [.6, .18, .1], bush: [.9, .3, .12], plant: [1.1, .35, .12], flower: [1.2, .5, .2] }, apples: false, rockC: [.55, .5, .5], cliffC: [.55, .42, .38],
  beasts: { horse: 'boar', elephant: 'bear' }, names: { wolf: 'Ash Wolf', boar: 'Ember Boar', bear: 'Magma Bear', tiger: 'Flame Tiger' } };
THEMES.desert = { name: 'Sunscar Canyon', dry: true, canyon: true, off: 111, hills: .8, ford: -.45, sky: 0xf0c890, fog: [36, 80], hemi: [0xfff0d8, 0xb08050, 1.8], sun: [0xfff0c8, 2.8],
  trees: ['x_cactus', 'x_cactus', 'x_dead', 'x_cactus', 'x_cactus', 'x_dead'], bushes: ['x_barrel', 'x_barrel', 'x_bones'], bushP: .16, dens: .3, rocks: .35, dunes: 1, vultures: 5,
  leaf: { normal: [1.5, .78, .26], pine: [1.25, .78, .3], bush: [1.6, .85, .3], plant: [1.7, .9, .32], flower: [1.4, 1.1, .6] }, apples: false, rockC: [1.7, 1.15, .8], cliffC: [1.5, .78, .45],
  beasts: { bear: 'tiger', wolf: 'boar' }, names: { tiger: 'Sand Lion', boar: 'Dune Boar', horse: 'Desert Horse', elephant: 'Mesa Elephant' } };
THEMES.wood.hills = .9; THEMES.ice.hills = .7;
let TH = THEMES.wood;

/* ---------- build the world mesh ---------- */
const solids = [], BUSH = [], FIRES = [], APPLES = [], CRYS = {}, TREEH = []; let SG = {};
const sgAdd = s => { for (let i = (s.x - s.r - 1) >> 2; i <= (s.x + s.r + 1) >> 2; i++) for (let j = (s.z - s.r - 1) >> 2; j <= (s.z + s.r + 1) >> 2; j++) (SG[i + '|' + j] ??= []).push(s); };
async function buildWorld(scene) {
  solids.length = 0; SG = {}; TREEH.length = 0; makeLand();
  const [nat, vil] = await Promise.all([glb('nature'), glb('village')]), g = new THREE.Group(); scene.add(g);
  const gt = tex(A + 'grass.webp', 1), C = new THREE.Color();
  const P = [], Q = [], U = [], I = [];
  for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const k = at(i, j), x = i / R, z = j / R, h = H[k], n = fbm(x * .16, z * .16), n2 = noise(x * 1.1, z * 1.1);
    P.push(x, h + noise(x * .5, z * .5) * .04, z); U.push(x / 3.4, z / 3.4);
    if (TH.lava) { const v = .16 + n * .05 + n2 * .02; C.setRGB(v * 1.1, v * .92, v * .85); const crack = ss(.42, .5, Math.abs(noise(x * .55, z * .55))); C.lerp(new THREE.Color(.9, .32, .06), (1 - crack) * .0 + ss(.3, .0, Math.abs(noise(x * .4 + 3, z * .4))) * .35); C.lerp(new THREE.Color(.32, .27, .25), road[k] * .7); }
    else if (TH.dry) { const v = .78 + n * .08 + n2 * .04; C.setRGB(v * 1.0, v * .8, v * .55); C.lerp(new THREE.Color(.62, .44, .28), road[k] * .55); if (h < -.2) C.lerp(new THREE.Color(.82, .7, .5), .6); if (h > 2.5) C.lerp(new THREE.Color(.78, .5, .32), .5); }
    else if (TH.ice) { const v = .74 + n * .07 + n2 * .03; C.setRGB(v * .95, v * .98, v * 1.04); C.lerp(new THREE.Color(.66, .7, .76), road[k] * .7); if (h < -.2) C.lerp(new THREE.Color(.62, .82, .92), ss(-.2, -.6, h)); }
    else { C.setRGB(.25 + n * .07 + n2 * .035, .47 + n * .11 + n2 * .05, .085 + n * .03);
    C.lerp(new THREE.Color(.56, .4, .22), road[k] * .85); // dirt trails
    if (h < -.2) C.lerp(new THREE.Color(.62, .55, .38), ss(-.2, -.7, h)); } // wet sand by the river
    const sl = Math.hypot(H[at(i + 1, j)] - H[at(i - 1, j)], H[at(i, j + 1)] - H[at(i, j - 1)]) * R * .5; C.lerp(TH.cliffC ? new THREE.Color(TH.cliffC[0] * .5, TH.cliffC[1] * .5, TH.cliffC[2] * .5) : new THREE.Color(.45, .42, .38), ss(.55, 1, sl) * .8);
    Q.push(C.r, C.g, C.b); }
  for (let j = 0; j < GZ - 1; j++) for (let i = 0; i < GX - 1; i++) { const a = j * GX + i; I.push(a, a + GX, a + 1, a + 1, a + GX, a + GX + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(Q, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeVertexNormals(); { const nn = geo.attributes.normal; for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const k = at(i, j); let st = 0; for (const [p, q2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) st = Math.max(st, Math.abs(H[at(i + p, j + q2)] - H[k])); if (st > .62) nn.setXYZ(j * GX + i, 0, 1, 0); } }
  const ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial(TH.ice || TH.lava || TH.dry ? { vertexColors: true } : { map: gt, vertexColors: true })); ground.receiveShadow = true; g.add(ground);
  { const rt = tex(A + 'rock.webp', 1), rc = rng(3), cols = [0, 1, 2].map(k => { const M = new Mason(), q = rng(k + 3); M.turn(0, 0, 0, [[.36, 0], [.39, .3], [.36, .62], [.38, .86], [.33, .96], [.2, 1]], 7, [1, 1, 1], .22, q); return M.geo(); }), cb = [[], [], []];
    for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const k = at(i, j), h = H[k]; let lo = h, dx = 0, dz = 0; for (const [p, q2] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const v = H[at(i + p, j + q2)]; if (h - v > .62) { lo = Math.min(lo, v); dx += p; dz += q2; } } if (lo === h) continue; const l = Math.hypot(dx, dz) || 1; cb[rc() * 3 | 0].push([i / R + dx / l * .27 + (rc() - .5) * .14, lo - .15, j / R + dz / l * .27 + (rc() - .5) * .14, h + .03 + rc() * .16 - lo + .15, rc()]); }
    const cm = seeThrough(new THREE.MeshLambertMaterial({ map: rt, vertexColors: true })), m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), upv = new V3(0, 1, 0), cc = new THREE.Color();
    cb.forEach((a, k) => { const im = new THREE.InstancedMesh(cols[k], cm, a.length); a.forEach(([x, y, z, h, s2], i) => { const w2 = .78 + s2 * .42; m4.compose(new V3(x, y, z), qq.setFromAxisAngle(upv, s2 * 19), new V3(w2, h, w2)); im.setMatrixAt(i, m4); const nn = .85 + s2 * .5; im.setColorAt(i, TH.cliffC ? cc.setRGB(TH.cliffC[0] * nn, TH.cliffC[1] * nn, TH.cliffC[2] * nn) : TH.ice ? cc.setRGB(1.05 * nn, 1.15 * nn, 1.3 * nn) : cc.setRGB(1.3 * nn, .86 * nn, .5 * nn)); }); im.castShadow = im.receiveShadow = true; g.add(im); }); }
  // water with a soft moving shine
  const wm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: fade.uT },
    vertexShader: 'varying vec3 vp;void main(){vp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float t;varying vec3 vp;void main(){float w=sin(vp.x*1.3+t*1.4)*sin(vp.z*1.1-t*1.1)*.5+.5;vec3 c=mix(vec3(.13,.36,.43),vec3(.36,.66,.7),w*.35);gl_FragColor=vec4(c,.82);}' });
  if (TH.ice) wm.fragmentShader = 'uniform float t;varying vec3 vp;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float cr(vec2 p){vec2 i=floor(p),f=fract(p);float d=1.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(h(i+g),h(i+g+7.));d=min(d,length(g+o-f));}return d;}void main(){float c=smoothstep(.04,.0,abs(cr(vp.xz*.45)-cr(vp.xz*.45+.03)));float s=sin(vp.x*.7+vp.z*.4+t*.3)*.5+.5;vec3 col=mix(vec3(.66,.86,.94),vec3(.86,.96,1.),s*.4)+c*.25;gl_FragColor=vec4(col,.9);}';
  if (TH.lava) { wm.transparent = false; wm.fragmentShader = 'uniform float t;varying vec3 vp;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){vec2 p=vp.xz*.35;float a=n(p+vec2(t*.15,t*.1))*.6+n(p*2.3-vec2(t*.2,0.))*.4;float crust=smoothstep(.55,.75,a);vec3 hot=mix(vec3(1.,.28,.02),vec3(1.,.75,.2),smoothstep(.2,.5,a));gl_FragColor=vec4(mix(hot,vec3(.12,.06,.05),crust*.85),1.);}'; }
  const water = new THREE.Mesh(new THREE.PlaneGeometry(W, D, 1, 1).rotateX(-Math.PI / 2), wm); if (TH.dry) water.visible = false; water.position.set(CX, TH.ice ? -.33 : WATER, CZ); g.add(water);
  // trees, bushes, rocks: placed on one half, copied to the other half turned round
  const r = rng(7), bins = {};
  const free = (x, z, m) => !solids.some(s => Math.hypot(s.x - x, s.z - z) < s.r + m);
  const clear = (x, z) => { let rr = 99; for (const P of TRAILS) rr = Math.min(rr, segD(x, z, P)); if (rr < (TH.lanes ? 4.6 : 2.6)) return false; if (segD(x, z, RIV) < 4) return false; for (const b of Object.values(BASE)) if (Math.hypot(x - b[0], z - b[1]) < 15) return false; if (Math.hypot(x - CX, z - CZ) < RING[2] + 1) return false; if (FIRE_SPOTS.some(([fx, fz]) => Math.hypot(x - fx, z - fz) < 2.6)) return false; return true; };
  const edge = (x, z) => { const h = hAt(x, z); return [[.8, 0], [-.8, 0], [0, .8], [0, -.8]].some(([p, q2]) => Math.abs(hAt(x + p, z + q2) - h) > .5) || h < -.2; };
  const put = (n, x, z, s, a, solid) => { (bins[n] ??= []).push([x, hAt(x, z), z, s, a]); if (solid) solids.push({ x, z, r: solid }); };
  BUSH.length = 0;
  const TREES = TH.trees;
  for (let t = 0; t < 9000; t++) { const x = 1 + r() * (W - 2), z = 1 + r() * (D - 2); if (x + z > W || edge(x, z)) continue; // north-west half; mirrored below
    const e = Math.min(x, z, W - x, D - z), den = fbm(x * .06 + 5, z * .06) * 1.4 + (e < 9 ? 1.2 : 0) + (hAt(x, z) > 1 ? .35 : 0); if (!clear(x, z) && e > 6) continue;
    const roll = r(), a = r() * TAU;
    if (r() < ss(-.4, .25, den) * .92 * (TH.dens ?? 1) && free(x, z, 1.35)) { const n = TREES[(fbm(x * .03, z * .03) > 0 ? 2 : 0) + (r() * 2 | 0) + (r() < .12 ? 2 : 0)] || TREES[0], s = .85 + r() * .5; put(n, x, z, s, a, .24 * s); put(n, W - x, D - z, s, a + Math.PI, .24 * s); continue; }
    if (roll < (TH.rocks ?? .08) && free(x, z, 1)) { const n = 'rock_' + (1 + (r() * 5 | 0)), s = .7 + r() * .8; put(n, x, z, s, a, .55 * s); put(n, W - x, D - z, s, a + Math.PI, .55 * s); continue; }
    if (roll < (TH.bushP ?? .4)) { const n = TH.bushes[r() * TH.bushes.length | 0], s = .7 + r() * .5; put(n, x, z, s, a, 0); put(n, W - x, D - z, s, a + Math.PI, 0); } }
  window.__bins = Object.fromEntries(Object.entries(bins).map(([k, v]) => [k, v.length]));
  const leaf = TH.leaf, mats = {}; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new V3(0, 1, 0);
  for (const n in bins) { if (!n.startsWith('x_') || !DECOR[n]) continue; const L = bins[n], geo = decorGeo(n), mat = new THREE.MeshLambertMaterial({ vertexColors: true, color: /cactus|barrel/.test(n) ? 0xc8c09a : 0xffffff }), im = new THREE.InstancedMesh(geo, mat, L.length);
    L.forEach(([x, y, z, sc, a], i) => { const s2 = n === 'x_bones' ? sc * .9 : n === 'x_barrel' ? sc * (.55 + (i % 3) * .15) : sc * 1.05; im.setMatrixAt(i, new THREE.Matrix4().compose(new V3(x, y - .04, z), new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), a), new V3(s2, s2, s2))); });
    im.castShadow = true; im.receiveShadow = true; g.add(im);
    if (n === 'x_barrel') L.forEach(([x, , z, sc]) => solids.push({ x, z, r: .45 * sc })); }
  for (const n in bins) { if (n.startsWith('x_')) continue; const o = nat.scene.getObjectByName(n); if (!o) continue; o.updateWorldMatrix(true, true); const parts = []; o.traverse(m => { if (m.isMesh) parts.push(m); });
    for (const m of parts) { const lf = m.material.alphaTest > 0, fam = n.split('_')[0]; const tint = (lf || /^plant|^bush|^flower/.test(n)) && !/Bark|Rock/.test(m.material.name) && leaf[fam]; const mat = mats[(tint ? fam : '') + m.material.name] ??= seeThrough(toLambert(m.material, tint ? { color: new THREE.Color(...leaf[fam]) } : { color: /rock/.test(n) ? (TH.rockC ? new THREE.Color(...TH.rockC) : TH.ice ? new THREE.Color(1.5, 1.6, 1.75) : new THREE.Color(1.5, 1.45, 1.4)) : new THREE.Color(1, 1, 1) }), lf ? 1 : 0);
      const im = new THREE.InstancedMesh(m.geometry, mat, bins[n].length); bins[n].forEach(([x, y, z, s, a], i) => { m4.compose(new V3(x, y - .05, z), q.setFromAxisAngle(up, a), new V3(s, s, s)).multiply(m.matrixWorld); im.setMatrixAt(i, m4); if (TH.trees.includes(n)) { let t = TREEH.find(t => t.x === x && t.z === z); if (!t) TREEH.push(t = { x, z, y, s, a, parts: [], wob: 0 }); t.parts.push([im, i, m4.clone()]); } if (/^bush|^plant/.test(n)) { let b = BUSH.find(b => b.x === x && b.z === z); if (!b) BUSH.push(b = { x, z, y, parts: [], cut: 0 }); b.parts.push([im, i]); } }); im.castShadow = true; im.receiveShadow = true; g.add(im); } }
  // a village round each base: Evertail's houses, the same layout turned round for the other side
  { const hm = {}, HO = [['b12', -9, 3, 5.4, .3], ['b20', -4, 9.5, 4.7, -.4], ['b01', 4.5, 10.5, 5.2, .9], ['b06', -10.5, -4.5, 4.6, 1.7], ['b17', 10.5, 4, 4.6, -.2], ['b09', -3.5, -10.5, 5, 2.4]];
    for (const t in BASE) { const [bx, bz] = BASE[t], f = t === 'dawn' ? 1 : -1; for (const [n, ox, oz, w2, a2] of HO) { const ps = vil.scene.getObjectByName(n); if (!ps) continue; const x = bx + ox * f, z = bz + oz * f, o2 = new THREE.Group();
      ps.updateWorldMatrix(true, true); ps.traverse(m => { if (m.isMesh) { const mm = new THREE.Mesh(m.geometry, hm[m.material.name] ??= seeThrough(toLambert(m.material, { color: new THREE.Color(1.18, 1.14, 1.08) }))); mm.applyMatrix4(m.matrixWorld); mm.castShadow = mm.receiveShadow = true; o2.add(mm); } });
      const bb = new THREE.Box3().setFromObject(o2), sz = bb.getSize(new V3()), c = bb.getCenter(new V3()); o2.children.forEach(m => m.position.sub(new V3(c.x, bb.min.y, c.z))); const k = w2 / Math.max(sz.x, sz.z); o2.scale.setScalar(k); o2.position.set(x, hAt(x, z) - .06, z); o2.rotation.y = a2 + (f < 0 ? Math.PI : 0); g.add(o2); solids.push({ x, z, r: Math.min(sz.x, sz.z) * k * .5 + .2 }); } } }
  // campfires to cook meat: one in each village, one beside the stone ring (Evertail's fire look)
  { FIRES.length = 0; const spots = FIRE_SPOTS;
    const logG = new THREE.CylinderGeometry(.09, .11, .9, 7).rotateZ(Math.PI / 2), logM = new THREE.MeshLambertMaterial({ color: 0x6b4426 }), stG = new THREE.DodecahedronGeometry(.16, 0), stM = new THREE.MeshLambertMaterial({ color: 0x8a8580 });
    const fl = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: fade.uT }, vertexShader: 'varying vec2 vu;void main(){vu=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t;varying vec2 vu;void main(){vec2 p=vu-vec2(.5,.1);float f=sin(p.y*9.-t*9.+sin(p.x*7.+t*5.))*.08;float d=length(vec2(p.x*(1.7+p.y*2.),p.y*.75-f));float a=smoothstep(.42,.05,d)*smoothstep(1.,.5,vu.y);vec3 c=mix(vec3(1.,.35,.05),vec3(1.,.9,.45),smoothstep(.3,.05,d));gl_FragColor=vec4(c*a,a);}' });
    for (const [x, z] of spots) { const y = hAt(x, z), f = new THREE.Group(); for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(logG, logM); l.rotation.y = i * 2.1; l.position.y = .1; l.castShadow = true; f.add(l); } for (let i = 0; i < 9; i++) { const st = new THREE.Mesh(stG, stM), a = i / 9 * TAU; st.position.set(Math.cos(a) * .55, .08, Math.sin(a) * .55); f.add(st); }
      for (let i = 0; i < 2; i++) { const q2 = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.5), fl); q2.position.y = .75; q2.rotation.y = i * Math.PI / 2; f.add(q2); }
      const lt = new THREE.PointLight(0xff9a40, 6, 7, 1.6); lt.position.y = 1; f.add(lt); f.position.set(x, y, z); g.add(f); FIRES.push({ x, z, lt }); solids.push({ x, z, r: .55 }); } }
  // every tree shakes when you hit it; in the forest about a third of the leafy trees carry apples that fall when hit
  { const aG = new THREE.SphereGeometry(.12, 8, 6), aM = new THREE.MeshLambertMaterial({ color: 0xd8241c, emissive: 0x3a0503 }), fr = TH.apples ? TREEH.filter((t, i) => !/pine/.test(t.parts[0][0].name || '') && (i * 7919 % 3 === 0)) : [];
    const im = new THREE.InstancedMesh(aG, aM, Math.max(1, fr.length * 4)); let k = 0; const mm = new THREE.Matrix4();
    for (const t of fr) { t.fruitIdx = []; t.left = 4; t.cd = 0; t.hgt = 4.6 * t.s; for (let j = 0; j < 4; j++) { const a = j / 4 * TAU + t.a, r = (1 + (j % 2) * .45) * t.s; mm.makeTranslation(t.x + Math.cos(a) * r, t.y + t.hgt * (.62 + (j % 2) * .1), t.z + Math.sin(a) * r); im.setMatrixAt(k, mm); t.fruitIdx.push(k++); } t.fruitIM = im; }
    im.count = k; if (k) g.add(im); }
  // apple trees: slash the trunk to shake an apple loose; each apple gives life points
  { APPLES.length = 0; const tr = nat.scene.getObjectByName('normal_tree_2'), aG = new THREE.SphereGeometry(.13, 8, 6), aM = new THREE.MeshLambertMaterial({ color: 0xd8241c, emissive: 0x3a0503 });
    const AT = TH.apples ? [[30, 70], [46, 76], [20, 56], [56, 92], [36, 46]] : [];
    for (const [x0, z0] of [...AT, ...AT.map(([x, z]) => [W - x, D - z])]) { let x = x0, z = z0; for (let k = 0; k < 30 && (blocked(x, z, 1.4) || hAt(x, z) < -.2); k++) { x = x0 + Math.cos(k * 2.4) * k * .3; z = z0 + Math.sin(k * 2.4) * k * .3; }
      const t = new THREE.Group(); if (tr) { tr.updateWorldMatrix(true, true); tr.traverse(m => { if (m.isMesh) { const lf = m.material.alphaTest > 0, mm = new THREE.Mesh(m.geometry, seeThrough(toLambert(m.material, { color: lf ? new THREE.Color(.34, .55, .28) : new THREE.Color(1, 1, 1) }), lf ? 1 : 0)); mm.applyMatrix4(m.matrixWorld); mm.castShadow = true; t.add(mm); } }); }
      const bb = new THREE.Box3().setFromObject(t), hgt = bb.max.y - bb.min.y, fruit = [];
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3, r = .9 + (i % 3) * .35, ap = new THREE.Mesh(aG, aM); ap.position.set(Math.cos(a) * r * 1.3, hgt * (.78 + (i % 2) * .12), Math.sin(a) * r * 1.3); t.add(ap); fruit.push(ap); }
      t.position.set(x, hAt(x, z) - .05, z); g.add(t); solids.push({ x, z, r: .5 }); APPLES.push({ x, z, t, fruit, left: 3, cd: 0, hgt }); } }
  // a crystal at each base (the side's king)
  // vultures circling high over the desert, some over the bones
  VUL.length = 0; if (TH.vultures) { const vg = decorGeo('x_vulture'), vm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), bonesAt = (bins.x_bones || []).map(b => [b[0], b[2]]);
    for (let i = 0; i < TH.vultures; i++) { const m = new THREE.Mesh(vg, vm); m.castShadow = true; m.scale.setScalar(1.1); g.add(m); const c = bonesAt[i] && i < 3 ? bonesAt[i * 7 % bonesAt.length] : [20 + Math.random() * 60, 20 + Math.random() * 60];
      VUL.push({ m, cx: c[0], cz: c[1], r: 6 + Math.random() * 7, h: 11 + Math.random() * 6, a: Math.random() * TAU, sp: (.22 + Math.random() * .12) * (i % 2 ? 1 : -1) }); } }
  const cg = decorGeo('x_crystal'); for (const t in BASE) { const [x, z] = BASE[t], m = new THREE.Mesh(cg, new THREE.MeshLambertMaterial({ vertexColors: true, color: TEAMC[t], emissive: TEAMC[t], emissiveIntensity: .35 })); m.scale.setScalar(1.6); m.position.set(x, hAt(x, z), z); m.castShadow = true; g.add(m); CRYS[t] = { t, m, x, z, inC: 0, pts: 0 }; }
  { const pg = decorGeo('x_pillar'), pm = new THREE.MeshLambertMaterial({ vertexColors: true, map: tex(A + 'rock.webp', 1) }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2, x = RING[0] + Math.cos(a) * (RING[2] - .8), z = RING[1] + Math.sin(a) * (RING[2] - .8), m = new THREE.Mesh(pg, pm); m.position.set(x, hAt(x, z), z); m.scale.setScalar(i % 2 ? .9 : 1.15); m.castShadow = true; g.add(m); solids.push({ x, z, r: .5 }); } }
  SG = {}; solids.forEach(sgAdd);
  return g;
}
const around = (x, z) => SG[(x >> 2) + '|' + (z >> 2)] || [];
function blocked(x, z, r, h0) { if (x < 2 || z < 2 || x > W - 2 || z > D - 2 || deep(x, z)) return true; if (h0 !== undefined && Math.abs(hAt(x, z) - h0) > .62) return true; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const s of SG[((x >> 2) + i) + '|' + ((z >> 2) + j)] || []) if (Math.hypot(s.x - x, s.z - z) < s.r + r) return true; return false; }
// high ground: you can't climb a cliff from below, but anyone up top can jump or walk off it and drop down
let CLIFF = null; // the last cliff a walker bumped into (for climbing)
function step1(o, nx, nz, r) { const h0 = hAt(o.x, o.z), e = h0 + (o.canFall ? o.y || 0 : 0), hn = hAt(nx, nz); if (blocked(nx, nz, r)) return false; if (hn - e > .62) { if (o.canFall) CLIFF = { o, nx, nz, hn, h0 }; return false; } if (!o.canFall && h0 - hn > .62) return false; if (o.canFall && e - hn > .62) o.y = e - hn; o.x = nx; o.z = nz; return true; }
function move(o, dx, dz, r = .35) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .2)); dx /= n; dz /= n; let hit = false; for (let i = 0; i < n; i++) { if (!step1(o, o.x + dx, o.z, r)) hit = true; if (!step1(o, o.x, o.z + dz, r)) hit = true; } return hit; }

/* ---------- fighters ---------- */
let wep; const wnode = n => { const o = wep.scene.getObjectByName(n).clone(true); o.traverse(m => { if (m.isMesh) { m.material = toLambert(m.material, { color: 0xffffff }); m.castShadow = true; } }); const g = new THREE.Group(); g.add(o); return g; };
const ringG = new THREE.RingGeometry(.48, .62, 32).rotateX(-Math.PI / 2);
// the move set: left slash, right slash, thrust; spin (hold and let go); jump slash. hit/end are in clip seconds
const MOVES = { a1: { c: 'SlashA', sp: 1.35, hit: .2, end: .42, reach: 1.7, arc: 1.25, lunge: 3.4, next: 'a2' }, a2: { c: 'SlashB', sp: 1.4, hit: .19, end: .45, reach: 1.7, arc: 1.35, lunge: 3, next: 'a3' },
  a3: { c: 'Sword_Attack', sp: 1.35, hit: .32, end: .62, reach: 2.2, arc: .65, lunge: 5.5 }, spin: { c: 'SlashC', sp: 1.75, hit: .25, hits: [.25, .5, .75], end: .92, reach: 2.1, arc: 4 }, jump: { c: 'DashSlash', sp: 1.3, hit: .25, end: .55, reach: 2, arc: 1.2, lunge: 6.5 } };
const SLASH = MOVES.a1, JUMPV = 5.6, GRAV = 16;
const CLIMBSP = .9; // slow on purpose: a climber is an easy target
const PARRY = .3, ROLL = .42, ROLLSP = 7.5, SPEED = 4.6;
// wild animals (Evertail's beasts and numbers): fight them in real time, wear them down, then ride to tame or spin for meat
const BEAST = { wolf: { hp: 5, sp: 4.6, bite: 300, r: .42, ride: 8.6, back: .66, mean: 1, name: 'Snow Wolf' }, boar: { hp: 6, sp: 4.4, bite: 300, r: .45, ride: 7, back: .66, mean: 1, name: 'Tusk Boar' },
  bear: { hp: 14, sp: 3.4, bite: 600, r: .65, ride: 6.4, back: 1.13, mean: 1, name: 'White Bear' }, tiger: { hp: 9, sp: 5, bite: 500, r: .5, ride: 9, back: .8, mean: 1, name: 'Tiger' },
  horse: { hp: 7, sp: 4, bite: 200, r: .5, ride: 10.4, back: 1.02, name: 'Black Horse' }, elephant: { hp: 16, sp: 2.4, bite: 600, r: .85, ride: 6.2, back: 1.5, name: 'War Elephant' } };
const HERDS = [['horse', 34, 66], ['horse', 36, 64], ['wolf', 40, 26], ['wolf', 42, 24], ['boar', 24, 44], ['tiger', 60, 38], ['bear', 12, 30], ['elephant', 44, 86]]; // one half; the other half is the same turned round
const DMG = { a1: 1, a2: 1, a3: 2, spin: 2, jump: 2, ram: 2 };
function makeUnit(scene, u) {
  const char = HAVE.has(u.char) ? u.char : 'dario', Ac = new Actor(char, 'h', { blob: .48 });
  Ac.ready.then(() => { Ac.hold(wnode('sword'), 'DEF-handR', .8, .1); Ac.hold(wnode('shield'), 'DEF-handL', .46, .5, { as: 'shield', out: .1 }); });
  const ring = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: u.wander ? WILD : TEAMC[u.team], transparent: true, opacity: u.player ? 1 : .7, depthWrite: false })); ring.position.y = .05; Ac.root.add(ring); if (u.player) { const r2 = ring.clone(); r2.material = ring.material.clone(); r2.scale.setScalar(1.35); Ac.root.add(r2); }
  scene.add(Ac.root);
  return { ...u, A: Ac, x: u.x, z: u.z, a: u.team === 'dawn' ? Math.PI * .75 : -Math.PI * .25, st: 'idle', t: 0, cd: 0, think: Math.random(), bk0: 0, ctr: 0, gone: false };
}

/* ---------- the roam session ---------- */
export async function start(o) {
  TH = THEMES[o.theme] || THEMES.wood; TRAILS = TH.lanes ? LANES : WOOD_TRAILS;
  const host = document.createElement('div'); host.id = 'roam'; host.innerHTML = `<canvas></canvas><canvas class="rm-edge"></canvas><div class="rm-mini"><canvas width="240" height="240" style="width:100%;height:100%;border-radius:8px"></canvas><b>MAP</b></div>
  <div class="rm-top"><b>${TH.name}</b><span class="rm-msg"></span></div>
  <div class="rm-crys" style="display:none"><span>💎 Your Crystal: what should I do?</span><button data-o="stay" class="on">STAY</button><button data-o="move">PUSH</button><button data-o="retreat">RETREAT</button><button data-o="hide">HIDE</button><button data-o="point">SET POINT</button></div>
  <div class="rm-stick"><i></i></div>
  <div class="rm-btns"><button data-k="atk">⚔<small>SLASH</small></button><button data-k="blk">🛡<small>BLOCK</small></button><button data-k="roll">↯<small>DODGE</small></button><button data-k="jump" class="sm">⤒<small>JUMP</small></button><button data-k="swap" class="sm">⇄<small>SWAP</small></button></div>
  <div class="rm-help">Tap SLASH for a 3-hit combo, hold and let go to SPIN, JUMP then SLASH for a jump attack. Land 3 hits on a dueler to start the duel (a spin can land all 3). Press JUMP again in the air to open your glider. Walk into a cliff to climb it slowly (JUMP lets go; a hit knocks you off). Walk up to your Crystal and TALK to give it an order: STAY, PUSH, RETREAT, HIDE or SET POINT (one order each round). It stays put until you tell it. Every 20-second round you draw a card. Your hits cost them 300 LP; theirs cost you 100. DODGE rolls clear; BLOCK as the blade lands to PARRY.</div>`;
  const css = document.createElement('style'); css.textContent = `#roam{position:fixed;inset:0;z-index:60;background:#0d1a10;touch-action:none;user-select:none;-webkit-user-select:none;font-family:system-ui,sans-serif}#roam canvas{width:100%;height:100%;display:block}
  #roam .rm-top{position:absolute;top:8px;left:0;right:0;text-align:center;color:#fff;text-shadow:0 2px 4px #000;pointer-events:none}#roam .rm-top b{display:block;font-size:15px;letter-spacing:.08em}#roam .rm-msg{display:block;font-size:22px;font-weight:800;margin-top:6px;color:#ffe9a0;transition:opacity .3s}
  #roam .rm-stick{position:absolute;left:22px;bottom:34px;width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.25)}#roam .rm-stick i{position:absolute;left:40px;top:40px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.45)}
  #roam .rm-btns{position:absolute;right:16px;bottom:26px;display:grid;grid-template-columns:76px 76px;gap:10px;align-items:end}#roam button{width:76px;height:76px;border-radius:50%;border:2px solid rgba(255,255,255,.4);background:rgba(20,20,30,.55);color:#fff;font-size:26px;line-height:1}#roam button small{display:block;font-size:10px;letter-spacing:.06em;margin-top:2px}#roam button.on{background:rgba(255,210,90,.6)}#roam button[data-k=atk]{grid-column:2;grid-row:1/3;height:162px;border-radius:40px;font-size:34px;background:rgba(160,40,30,.6)}#roam button.sm{width:76px;height:48px;border-radius:24px;font-size:18px}
  #roam .rm-hud{position:absolute;left:10px;top:8px;color:#fff;text-shadow:0 1px 3px #000;font-size:13px;pointer-events:none;min-width:150px}#roam .rm-hud b{display:block;font-size:15px}#roam .rm-hud span{font-size:20px;font-weight:900}#roam .rm-hud i{display:block;height:7px;border-radius:4px;background:#0008;margin-top:3px;overflow:hidden}#roam .rm-hud s{display:block;height:100%;background:linear-gradient(90deg,#ffcf4a,#7ee06a);transform-origin:0 50%}#roam .rm-hud em{display:inline-block;margin:4px 6px 0 0;font-style:normal;font-weight:800;background:#0007;border-radius:8px;padding:1px 7px}
  #roam .rm-ctx{grid-column:1/3;width:auto!important;height:46px!important;border-radius:23px!important;font-size:15px!important;font-weight:900;background:rgba(40,120,70,.75)!important}
  #roam .rm-tame{position:absolute;left:50%;top:22%;transform:translateX(-50%);display:none;text-align:center;color:#fff;text-shadow:0 2px 3px #000;pointer-events:none}#roam .rm-tame.on{display:block}#roam .rm-tame b{display:block;font-size:18px}#roam .rm-tame i{display:block;width:220px;height:12px;border-radius:6px;background:#0009;margin:6px auto;overflow:hidden}#roam .rm-tame s{display:block;height:100%;background:#ff7a9a;transform-origin:0 50%}#roam .rm-tame::after{content:'';display:block;width:calc(220px * var(--t,0));height:4px;background:#9fdcff;margin:0 auto}
  @media (max-width:560px){#roam .rm-help{display:none}}
  #roam .rm-help{position:absolute;left:12px;right:12px;bottom:4px;color:#cde;font-size:11px;text-align:center;opacity:.8;pointer-events:none;transition:opacity 1.2s}#roam .rm-help.gone{opacity:0}
  #roam .rm-mini{position:absolute;right:78px;top:8px;width:120px;height:120px;border-radius:10px;border:2px solid #ffffff55;background:#0008;box-shadow:0 2px 10px #0008;pointer-events:none}
  #roam .rm-mini b{position:absolute;left:0;right:0;bottom:-15px;text-align:center;font-size:9px;letter-spacing:.06em;color:#fff;text-shadow:0 1px 2px #000}
  #roam .rm-edge{position:absolute;inset:0;pointer-events:none}
  @media (max-height:420px){#roam .rm-mini{width:96px;height:96px}}`;
  document.head.append(css); document.body.append(host);
  const R3 = new THREE.WebGLRenderer({ canvas: host.querySelector('canvas'), antialias: true }); R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(TH.sky); scene.fog = new THREE.Fog(TH.sky, TH.fog[0], TH.fog[1]);
  const cam = new THREE.PerspectiveCamera(30, 1, .5, 120);
  const size = () => { R3.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); R3.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();
  const hemi = new THREE.HemisphereLight(...TH.hemi), sun = new THREE.DirectionalLight(...TH.sun); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 80 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(hemi, sun, sun.target);
  const [, w] = await Promise.all([loadClips(), glb('weapons'), buildWorld(scene)]); wep = await glb('weapons');
  // place the fighters around their base
  let wi = 0; const units = o.units.filter(u => !u.isKing).map((u, i, l) => { if (u.wander) { const [hx, hz] = WSPOTS[wi++ % WSPOTS.length]; return makeUnit(scene, { ...u, x: hx, z: hz, home: [hx, hz] }); } const k = l.filter(v => v.team === u.team).indexOf(u), [bx, bz] = BASE[u.team], s = u.team === 'dawn' ? 1 : -1, a = Math.PI / 4 + (k - 1) * .55; return makeUnit(scene, { ...u, x: bx + Math.cos(a) * 4.5 * s, z: bz - Math.sin(a) * 4.5 * s }); });
  // the beasts
  const beasts = [], meat = [], spot = (x, z) => { for (let k = 0; k < 40; k++) { const a = k * 2.4, r = k * .3, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (!blocked(X, Z, .7) && hAt(X, Z) > -.2) return [X, Z]; } return [x, z]; };
  for (const [t0, x, z] of [...HERDS, ...HERDS.map(([t, x, z]) => [t, W - x, D - z])]) { const t = (TH.beasts && TH.beasts[t0]) || t0, [X, Z] = spot(x, z), d = { ...BEAST[t], name: (TH.names && TH.names[t]) || BEAST[t].name }, Ab = new Actor(t, 'q', { blob: d.r * 1.15 }); scene.add(Ab.root); beasts.push({ t, d, A: Ab, x: X, z: Z, hx: X, hz: Z, hp: d.hp, a: Math.random() * TAU, st: 'idle', T: Math.random() * 3, kx: 0, kz: 0, cd: 0 }); }
  let carried = 0;
  const kings = Object.fromEntries(o.units.filter(u => u.isKing).map(u => [u.team, u]));
  let me = units.find(u => u.player) || units.find(u => u.team === o.playerTeam);
  const ux = u => u.A.root;
  /* input */
  const inp = { x: 0, z: 0, k: {} }, keys = {};
  const KM = { KeyJ: 'atk', KeyK: 'blk', KeyL: 'roll', ShiftLeft: 'roll', Space: 'jump', Tab: 'swap' };
  const down = k => { inp.k[k] = 1; if (k === 'blk') inp.blk = true; if (k === 'atk') { inp.atkH = true; inp.atkT = 0; } }, up = k => { if (k === 'blk') inp.blk = false; if (k === 'atk') { if (inp.atkH && inp.atkT > .5) inp.k.spin = 1; inp.atkH = false; } };
  const kd = e => { if (e.repeat) return; keys[e.code] = 1; if (KM[e.code]) { down(KM[e.code]); e.preventDefault(); } }, ku = e => { keys[e.code] = 0; if (KM[e.code]) up(KM[e.code]); };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  host.querySelectorAll('button').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('on'); down(b.dataset.k); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => { if (b.classList.contains('on')) { b.classList.remove('on'); up(b.dataset.k); } }); });
  { const st = host.querySelector('.rm-stick'), kn = st.firstChild; let id = null, cx, cy; st.addEventListener('pointerdown', e => { id = e.pointerId; const r = st.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; st.setPointerCapture(id); mv(e); }); const mv = e => { if (e.pointerId !== id) return; const dx = e.clientX - cx, dy = e.clientY - cy, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 50); inp.sx = dx / l * k; inp.sz = dy / l * k; kn.style.transform = `translate(${dx / l * k * 40}px,${dy / l * k * 40}px)`; }; st.addEventListener('pointermove', mv); const end = e => { if (e.pointerId !== id) return; id = null; inp.sx = inp.sz = 0; kn.style.transform = ''; }; st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end); }
  // pinch to zoom the map; it eases back to the normal view a moment after you let go
  let zoom = 1, zoomT = 0; { const cv = host.querySelector('canvas'), P = new Map(); let d0 = 0, z0 = 1;
    cv.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const [a, b] = [...P.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = zoom; } });
    cv.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2 && d0) { const [a, b] = [...P.values()]; zoom = clamp(z0 * d0 / Math.hypot(a[0] - b[0], a[1] - b[1]), .35, 2.4); zoomT = 2.5; } });
    const end = e => { P.delete(e.pointerId); if (P.size < 2) d0 = 0; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom * (1 + e.deltaY * .001), .35, 2.4); zoomT = 2.5; }, { passive: false }); }
  const msgEl = host.querySelector('.rm-msg'); let msgT; const msg = t => { msgEl.textContent = t; msgEl.style.opacity = 1; clearTimeout(msgT); msgT = setTimeout(() => msgEl.style.opacity = 0, 1400); };
  /* actions */
  const live = u => !u.gone && o.alive(u.id);
  const act = (u, s) => { u.st = s; u.t = 0; };
  const aim = u => { const tg = units.filter(e => live(e) && e.team !== u.team && Math.hypot(e.x - u.x, e.z - u.z) < 3.2).sort((a, b) => Math.hypot(a.x - u.x, a.z - u.z) - Math.hypot(b.x - u.x, b.z - u.z))[0]; if (tg) u.a = Math.atan2(tg.x - u.x, tg.z - u.z); else { const kg = kingNear(u); if (kg) u.a = Math.atan2(kg.x - u.x, kg.z - u.z); } };
  const swing = (u, mv = 'a1') => { // start a move; a tap during a slash queues the next hit of the combo
    if (u.ride) return;
    if (u.st === 'atk') { if (MOVES[u.mv].next && u.t * MOVES[u.mv].sp > MOVES[u.mv].hit * .6) u.queue = MOVES[u.mv].next; return; }
    if (u.st === 'jump') mv = 'jump'; else if (!['idle', 'run', 'block', 'counter'].includes(u.st)) return;
    aim(u); const M = MOVES[mv]; u.ctrHit = u.ctr > T; u.mv = mv; u.queue = null; u.run = Math.hypot(u.vx || 0, u.vz || 0) > 3; u.st = 'atk'; u.t = 0; u.did = false; u.hn = 0; u.A.play(M.c, { once: 1, re: 1, speed: M.sp, fade: .06 }); };
  const WING = (() => { const sh = new THREE.Shape(); sh.moveTo(0, .55); sh.quadraticCurveTo(.5, .42, 1.25, .05); sh.lineTo(1.1, -.12); sh.quadraticCurveTo(.75, -.05, .55, -.3); sh.quadraticCurveTo(.3, -.12, 0, -.28); sh.quadraticCurveTo(-.3, -.12, -.55, -.3); sh.quadraticCurveTo(-.75, -.05, -1.1, -.12); sh.lineTo(-1.25, .05); sh.quadraticCurveTo(-.5, .42, 0, .55);
    const g = new THREE.ShapeGeometry(sh, 10); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, -Math.abs(p.getX(i)) * .18 + .06 * Math.cos(p.getZ(i) * 2)); g.computeVertexNormals(); return g; })();
  const glideOn = (u, on) => { u.glide = on; if (on && !u.wing) { const w = new THREE.Group(), cloth = new THREE.Mesh(WING, new THREE.MeshLambertMaterial({ color: TEAMC[u.team] || 0xd9b56a, side: THREE.DoubleSide })); cloth.castShadow = true; const bar = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-1.15, -.2, .02), new THREE.Vector3(0, .05, .05), new THREE.Vector3(1.15, -.2, .02)]), 12, .025, 5), new THREE.MeshLambertMaterial({ color: 0x5a3b22 })); w.add(cloth, bar); w.position.y = 2.15; u.A.root.add(w); u.wing = w; } if (u.wing) u.wing.visible = on; };
  const jump = u => { if (u.st === 'climb') { act(u, 'jump'); u.vy = 0; const k = u.a + Math.PI; u.kx = Math.sin(k) * 2; u.kz = Math.cos(k) * 2; return; } if (u.st === 'jump' && !u.glide && u.y > .5) { glideOn(u, true); u.vy = Math.max(u.vy, -.4); u.gy = hAt(u.x, u.z) + u.y; if (u === me) msg('GLIDER!'); return; } if (u.st === 'jump' && u.glide) { glideOn(u, false); return; } if (!['idle', 'run'].includes(u.st)) return; u.vy = JUMPV; u.y = 0; act(u, 'jump'); u.A.play('Jump_Loop', { fade: .08 }); };
  const roll = (u, dx, dz) => { if (!['idle', 'run', 'block'].includes(u.st)) return; const l = Math.hypot(dx, dz); u.ra = l > .2 ? Math.atan2(dx, dz) : u.a + Math.PI; u.a = u.ra; act(u, 'roll'); u.A.play('Roll', { once: 1, re: 1, speed: 1.5, fade: .05 }); };
  const block = (u, on) => { if (on && ['idle', 'run'].includes(u.st)) { act(u, 'block'); u.bk0 = T; u.A.play('Block', { fade: .06 }); } else if (!on && u.st === 'block') { act(u, 'idle'); } };
  const kingNear = u => { const t = u.team === 'dawn' ? 'dusk' : 'dawn', c = CRYS[t]; return c && kings[t] && o.alive(kings[t].id) && Math.hypot(c.x - u.x, c.z - u.z) < 3.2 ? { x: c.x, z: c.z, id: kings[t].id } : null; };
  let paused = false, T = 0, OV = null, hudT = 0, roundT = 0, round = 1; const ROUND_S = o.roundSec || 20, WIN_PTS = o.winPts || 20;
  /* duels between two other fighters happen right on the map: a glowing column, cards up, duel disk on the arm. Walk up and strike either one to jump in. */
  const cylG = new THREE.CylinderGeometry(2.6, 2.6, 3, 48, 1, true), cardG = new THREE.PlaneGeometry(.16, .23), diskG = new THREE.CylinderGeometry(.34, .34, .035, 28);
  const cardM = new THREE.MeshBasicMaterial({ color: 0xffe9a8, side: THREE.DoubleSide }), backM = new THREE.MeshBasicMaterial({ color: 0x5a2d8a, side: THREE.DoubleSide }), diskM = new THREE.MeshLambertMaterial({ color: 0x2a3a6a, emissive: 0x113366 });
  const BG = []; let G_join = null;
  function props(u, on) {
    const R = u.A.B && u.A.B('DEF-hand.R') || u.A.B && u.A.B('DEF-handR'), L = u.A.B && u.A.B('DEF-hand.L') || u.A.B && u.A.B('DEF-handL'); if (!R || !L) return;
    if (on) { u.propHid = [...R.children, ...L.children].filter(c => c.visible); u.propHid.forEach(c => { c.visible = false; });
      const ws = R.getWorldScale(new V3()).x || 1, fan = new THREE.Group(); for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(cardG, i % 2 ? cardM : backM); c.position.set((i - 1.5) * .05, .12, 0); c.rotation.z = (i - 1.5) * .22; fan.add(c); } fan.scale.setScalar(1 / ws); fan.position.set(0, .08 / ws, .04 / ws); R.add(fan);
      const disk = new THREE.Group(), base = new THREE.Mesh(diskG, diskM); disk.add(base); for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(cardG, cardM); c.rotation.x = -Math.PI / 2; c.position.set((i - 2) * .12, .03, 0); c.scale.setScalar(.7); disk.add(c); }
      disk.scale.setScalar(1 / ws); disk.position.set(0, .12 / ws, 0); disk.rotation.z = Math.PI / 2; L.add(disk); u.propAdd = [fan, disk]; }
    else { (u.propAdd || []).forEach(m => m.removeFromParent()); (u.propHid || []).forEach(c => { c.visible = true; }); u.propAdd = u.propHid = null; }
  }
  function bgDuel(a, d, why) {
    if (!a || !d || a.duelBg || d.duelBg) return; const mx = (a.x + d.x) / 2, mz = (a.z + d.z) / 2;
    const col = new THREE.Mesh(cylG, new THREE.MeshBasicMaterial({ color: TEAMC[a.team] || 0x66ccff, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    col.position.set(mx, hAt(mx, mz) + 1.5, mz); scene.add(col);
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.45, 2.65, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .8, depthWrite: false })); ring.position.set(mx, hAt(mx, mz) + .06, mz); scene.add(ring);
    const D = { a, d, col, ring, t: 22, x: mx, z: mz }; BG.push(D); a.duelBg = d.duelBg = D;
    for (const u of [a, d]) { u.kx = u.kz = 0; if (u.ride) dismount(u); act(u, 'idle'); u.A.play('Block', { fade: .2 }); props(u, true); }
    toast(`${a.name} and ${d.name} are dueling nearby. Walk up and strike to jump in!`); AU && AU.log(`${a.name} duels ${d.name} on the map (${why})`);
  }
  function endBg(D, joined) {
    BG.splice(BG.indexOf(D), 1); D.col.removeFromParent(); D.ring.removeFromParent();
    for (const u of [D.a, D.d]) { u.duelBg = null; props(u, false); if (u.st !== 'idle') act(u, 'idle'); u.cd = 2; }
    if (!joined && o.onBgDuel) o.onBgDuel(D.a.id, D.d.id);
  }
  function tickBg(dt) {
    for (const D of BG.slice()) { D.t -= dt; D.col.rotation.y += dt * .6; D.col.material.opacity = .18 + Math.sin(T * 4) * .06;
      for (const u of [D.a, D.d]) { const f = u === D.a ? D.d : D.a; u.a = Math.atan2(f.x - u.x, f.z - u.z); u.kx = u.kz = 0; if (u.A.cur !== 'Block') u.A.play('Block', { fade: .2 }); }
      if (D.t <= 0 || !live(D.a) || !live(D.d)) endBg(D, false); }
  }
  const clash = (a, dId, why) => { const dd = units.find(x => x.id === dId); if (a !== me && dd && dd !== me && o.onBgDuel && !G_join) return bgDuel(a, dd, why); paused = true; AU && AU.log(`${a.name} starts a duel with ${dId} (${why})`); msg(why || 'DUEL!'); host.querySelector('canvas').style.filter = 'brightness(1.6)'; setTimeout(() => { host.style.display = 'none'; host.querySelector('canvas').style.filter = ''; o.onClash(a.id, dId, G_join); G_join = null; }, 650); };
  function strike(u) { // the blade comes down: dodge, parry, block or hit
    const M = MOVES[u.mv], kg = kingNear(u); const tg = units.filter(e => live(e) && e.team !== u.team && (!e.duelBg || u === me)).find(e => { const dx = e.x - u.x, dz = e.z - u.z; return Math.hypot(dx, dz) < M.reach && Math.abs(angD(u.a, Math.atan2(dx, dz))) < M.arc; });
    if (tg && tg.duelBg && u === me) { const D = tg.duelBg, mate = D.a.team === me.team ? D.a : D.d.team === me.team ? D.d : null, foe = D.a.team === me.team ? D.d : D.a; endBg(D, true); msg('YOU JUMP IN!'); if (mate) { G_join = me.id; return clash(mate, foe.id, 'TAG DUEL!'); } return clash(me, tg.id, 'You jump into the duel!'); }
    if (!tg) { if (kg && Math.abs(angD(u.a, Math.atan2(kg.x - u.x, kg.z - u.z))) < 1.4) { const cr = CRYS[u.team === 'dawn' ? 'dusk' : 'dawn']; const c = (cr.hitBy && cr.hitBy.id === u.id && T - cr.hitBy.t < 6 ? cr.hitBy.n : 0) + 1; o.hurt && o.hurt(kg.id, 300); cr.hitBy = { id: u.id, n: c, t: T }; if (c < 3) { if (u === me) msg(`CRYSTAL HIT ${c}/3`); return; } cr.hitBy = null; clash(u, kg.id, 'CRYSTAL ATTACK!'); return; }
      const inArc = (x, z, r) => { const dx = x - u.x, dz = z - u.z; return Math.hypot(dx, dz) < M.reach + r && Math.abs(angD(u.a, Math.atan2(dx, dz))) < M.arc; };
      for (const b of beasts) if (b.st !== 'dead' && b.st !== 'ridden' && !b.tame && inArc(b.x, b.z, b.d.r)) hitBeast(b, u, DMG[u.mv] || 1, u.mv === 'spin');
      for (const b of BUSH) if (!b.cut && inArc(b.x, b.z, .3)) cutBush(b);
      for (const t of APPLES) if (inArc(t.x, t.z, .5)) shakeTree(t, u);
      for (const t of TREEH) if (inArc(t.x, t.z, .24 * t.s + .3)) hitTree(t, u);
      return; }
    const face = Math.abs(angD(tg.a, Math.atan2(u.x - tg.x, u.z - tg.z))) < 1.5;
    if (tg.st === 'roll' && tg.t < ROLL * .85) { if (u === me || tg === me) msg('DODGED!'); return; }
    if (tg.st === 'block' && face) {
      if (T - tg.bk0 < PARRY) { act(u, 'stagger'); u.A.play('Knockback', { once: 1, re: 1, speed: .9, fade: .05 }); u.kx = Math.sin(tg.a) * 1.5; u.kz = Math.cos(tg.a) * 1.5; tg.ctr = T + 1.6; act(tg, 'counter'); tg.A.play('ShieldBash', { once: 1, re: 1, speed: 1.4 }); if (u === me || tg === me) msg('PARRY! Hit back!'); return; }
      u.kx = Math.sin(tg.a) * 5; u.kz = Math.cos(tg.a) * 5; tg.kx = -u.kx * .3; tg.kz = -u.kz * .3; u.queue = null; if (u === me || tg === me) msg('BLOCKED'); return; }
    // it takes 3 landed hits to start the duel (a spin can land up to 3); each hit costs 300 LP. Hits from the same attacker count if they come within 6 seconds
    if (tg.st === 'climb') { act(tg, 'jump'); tg.vy = 0; if (tg === me) msg('Knocked off the wall!'); }
    { const w = 1, c = (tg.hitBy && tg.hitBy.id === u.id && T - tg.hitBy.t < 6 ? tg.hitBy.n : 0) + w; tg.hitBy = { id: u.id, n: c, t: T }; const dmg = tg.team === me.team ? 100 : 300; o.hurt && o.hurt(tg.id, dmg); if (!live(tg)) { tg.hitBy = null; return; }
      if (c < 3) { const k = Math.atan2(tg.x - u.x, tg.z - u.z); tg.kx = Math.sin(k) * 3; tg.kz = Math.cos(k) * 3; tg.A.flash = .25; if (tg.st === 'atk') { tg.st = 'idle'; tg.queue = null; } if (u === me || tg === me) msg(`HIT ${c}/3  -${dmg} LP`); return; } }
    tg.hitBy = null;
    clash(u, tg.id, u.ctrHit ? 'COUNTER! You go first' : 'THIRD HIT! Duel!');
  }
  /* apples */
  const dropped = [];
  function hitTree(t, u) { t.wob = .55; puff(t.x, t.y + 1.2, t.z, 0x6b8f3a, 6);
    if (!t.fruitIdx) return; if (t.left <= 0 || t.cd > T) { if (u === me && t.left <= 0) msg('No apples left on this tree. They grow back soon.'); return; } t.cd = T + .5; t.left--;
    const fi = t.fruitIdx[t.left]; const zm = new THREE.Matrix4().makeScale(0, 0, 0); t.fruitIM.setMatrixAt(fi, zm); t.fruitIM.instanceMatrix.needsUpdate = true;
    const a = Math.random() * TAU, x = t.x + Math.cos(a) * 1.2, z = t.z + Math.sin(a) * 1.2, m = new THREE.Mesh(t.fruitIM.geometry, t.fruitIM.material); m.position.set(x, hAt(x, z) + t.hgt * .6, z); scene.add(m); dropped.push({ m, x, z, vy: 0, t }); if (u === me) msg('An apple fell! Grab it for 100 LP.'); }
  function shakeTree(t, u) { t.wob = .5; if (t.left <= 0 || t.cd > T) { if (u === me && t.left <= 0) msg('No apples left. They grow back soon.'); return; } t.cd = T + .6; t.left--; const ap = t.fruit.find(f => f.visible); if (ap) ap.visible = false;
    const a = Math.random() * TAU, x = t.x + Math.cos(a) * 1.2, z = t.z + Math.sin(a) * 1.2, m = new THREE.Mesh(ap ? ap.geometry : new THREE.SphereGeometry(.13), ap ? ap.material : new THREE.MeshLambertMaterial({ color: 0xd8241c })); m.position.set(x, hAt(x, z) + t.hgt * .6, z); scene.add(m); dropped.push({ m, x, z, vy: 0, t }); if (u === me) msg('An apple fell! Grab it for life points.'); }
  /* beasts */
  const toast = t => msg(t);
  function cutBush(b) { b.cut = 1; const m4 = new THREE.Matrix4().makeScale(0, 0, 0); for (const [im, i] of b.parts) { im.setMatrixAt(i, m4); im.instanceMatrix.needsUpdate = true; } puff(b.x, b.y + .4, b.z, 0x6fae4a); }
  const puffs = []; const pg = new THREE.SphereGeometry(.09, 5, 4);
  function puff(x, y, z, c, n = 10) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: c, transparent: true })); m.position.set(x, y, z); scene.add(m); puffs.push({ m, v: new V3((Math.random() - .5) * 4, 1.5 + Math.random() * 2.5, (Math.random() - .5) * 4), l: .7 }); } }
  function hitBeast(b, u, dmg, spin) {
    if (b.st === 'tired') { if (spin) { b.st = 'dead'; b.T = 0; puff(b.x, hAt(b.x, b.z) + .5, b.z, 0xd8c8a8, 16); meat.push(dropMeat(b.x, b.z)); if (u === me) toast(`${b.d.name} turned into meat. Pick it up!`); return; } b.A.flash = .25; return; }
    b.hp -= dmg; b.A.flash = .3; const k = Math.atan2(b.x - u.x, b.z - u.z); b.kx = Math.sin(k) * 6; b.kz = Math.cos(k) * 6; b.foe = u; b.cd = Math.max(b.cd, .5);
    if (b.hp <= Math.max(1, b.d.hp * .4)) { b.hp = Math.max(1, b.hp); b.st = 'tired'; b.T = 0; b.A.play('Survey', { speed: .6 }); if (u === me) toast('Worn out! RIDE it to tame it, or SPIN for meat'); }
    else if (!b.d.mean) { b.st = 'flee'; b.T = 0; } }
  const meatG = new THREE.CapsuleGeometry(.12, .22, 3, 6).rotateZ(Math.PI / 2), meatM = new THREE.MeshLambertMaterial({ color: 0xb4573e, emissive: 0x401008 });
  function dropMeat(x, z) { const m = new THREE.Mesh(meatG, meatM); m.position.set(x, hAt(x, z) + .3, z); m.castShadow = true; scene.add(m); return { m, x, z }; }
  function beastStep(b, dt) {
    b.T += dt; b.cd -= dt; const y0 = hAt(b.x, b.z);
    if (b.st === 'dead') { b.A.root.position.y = y0 - Math.min(1.2, b.T * .8); if (b.T > 1.6) b.A.root.visible = false; if (b.T > 60) { b.st = 'idle'; b.hp = b.d.hp; b.x = b.hx; b.z = b.hz; b.A.root.visible = true; b.A.play('Survey'); } return; }
    if (b.kx || b.kz) { move(b, b.kx * dt, b.kz * dt, b.d.r); b.kx = damp(b.kx, 0, 8, dt); b.kz = damp(b.kz, 0, 8, dt); if (Math.abs(b.kx) + Math.abs(b.kz) < .05) b.kx = b.kz = 0; }
    let mx = 0, mz = 0, sp = 0;
    if (b.st === 'ridden') return;
    if (b.st === 'tired') { b.A.play('Survey', { speed: .6 }); if (b.T > 14) { b.st = 'idle'; b.hp = b.d.hp; } }
    else if (b.tame) { const r = b.owner && !b.owner.ride ? b.owner : null; if (r) { const d = Math.hypot(r.x - b.x, r.z - b.z); if (d > 3) { mx = (r.x - b.x) / d; mz = (r.z - b.z) / d; sp = Math.min(b.d.ride * .7, d * 1.4); } } }
    else { const mine = [...units.filter(e => live(e) && !e.wander)].sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z))[0], dm = mine ? Math.hypot(mine.x - b.x, mine.z - b.z) : 99;
      if (b.st === 'flee') { if (mine) { mx = b.x - mine.x; mz = b.z - mine.z; const l = Math.hypot(mx, mz) || 1; mx /= l; mz /= l; sp = b.d.sp * 1.2; } if (b.T > 3) b.st = 'idle'; }
      else if (b.d.mean && mine && (dm < 7 || b.foe === mine) && Math.hypot(b.x - b.hx, b.z - b.hz) < 22) { // charge and bite
        mx = (mine.x - b.x) / dm; mz = (mine.z - b.z) / dm; sp = dm > 1.3 ? b.d.sp : 0;
        if (dm < 1.4 + b.d.r && b.cd <= 0) { b.cd = 1.6 + Math.random(); b.lunge = .25; const blk = mine.st === 'block' && Math.abs(angD(mine.a, Math.atan2(b.x - mine.x, b.z - mine.z))) < 1.5, dodge = mine.st === 'roll' || mine.st === 'jump';
          if (!blk && !dodge) { o.hurt && o.hurt(mine.id, 100); mine.kx = mx * 5; mine.kz = mz * 5; mine.A.flash = .3; if (mine === me) toast(`${b.d.name} bites! -100 LP`); if (mine !== me && ['idle', 'run'].includes(mine.st)) { mine.a = Math.atan2(b.x - mine.x, b.z - mine.z); swing(mine); } } else { b.kx = -mx * 5; b.kz = -mz * 5; } } }
      else { if (!b.wp || Math.hypot(b.wp[0] - b.x, b.wp[1] - b.z) < 1 || b.T > 8) { const a = Math.random() * TAU, r = Math.random() * 7; b.wp = [b.hx + Math.cos(a) * r, b.hz + Math.sin(a) * r]; b.T = 0; b.rest = Math.random() < .5 ? 2 + Math.random() * 3 : 0; }
        if (b.rest > 0) b.rest -= dt; else { const d = Math.hypot(b.wp[0] - b.x, b.wp[1] - b.z) || 1; mx = (b.wp[0] - b.x) / d; mz = (b.wp[1] - b.z) / d; sp = b.d.sp * .35; } } }
    if (b.lunge > 0) { b.lunge -= dt; sp = b.d.sp * 1.8; }
    if (sp > .05) { move(b, mx * sp * dt, mz * sp * dt, b.d.r); b.a += angD(b.a, Math.atan2(mx, mz)) * Math.min(1, dt * 8); if (b.st !== 'tired') b.A.play(sp > 3 ? 'Run' : 'Walk', { speed: sp > 3 ? sp / 5 : sp / 1.6 }); } else if (b.st !== 'tired') b.A.play('Survey');
    b.A.root.position.set(b.x, hAt(b.x, b.z), b.z); if (b.A.inner) b.A.inner.rotation.y = b.a; }
  /* riding: climb on a worn-out beast and tap SLASH fast to stay on until it is tamed */
  const tameBar = document.createElement('div'); tameBar.className = 'rm-tame'; tameBar.innerHTML = '<b></b> is bucking!<i><s></s></i><small>Tap SLASH fast to hold on (holding it down does nothing)</small>'; host.append(tameBar);
  function mount(u, b) { u.ride = b; b.st = 'ridden'; b.rider = u; act(u, 'ride'); u.A.play('Driving_Loop', { fade: .1 }); u.rs = 0; if (!b.tame) { u.buck = 0; u.bal = .62; tameBar.classList.add('on'); tameBar.querySelector('b').textContent = b.d.name; } }
  function dismount(u, thrown) { const b = u.ride; if (!b) return; u.ride = null; b.rider = null; act(u, 'idle'); if (b.tame) { b.st = 'idle'; } else { b.st = thrown ? 'tired' : 'flee'; b.T = 0; } u.x += Math.cos(b.a) * 1.1; u.z -= Math.sin(b.a) * 1.1; if (blocked(u.x, u.z, .35)) { u.x = b.x; u.z = b.z; } tameBar.classList.remove('on'); }
  function rideStep(u, dt, mx, mz) { const b = u.ride, d = b.d;
    if (!b.tame) { u.buck += dt; if (u.buck > .5) u.bal -= dt * (.24 + .07 * (d.hp / 5)); const tap = inp.k.atk && !u.atkWas; u.atkWas = !!inp.k.atk; if (tap) u.bal = Math.min(1, u.bal + .115); tameBar.querySelector('s').style.transform = `scaleX(${clamp(u.bal, 0, 1)})`; tameBar.style.setProperty('--t', clamp(u.buck / 4.2, 0, 1));
      b.a += dt * Math.sin(u.buck * 5) * 5; move(b, Math.sin(b.a) * 2.4 * dt, Math.cos(b.a) * 2.4 * dt, d.r); b.A.play('Run', { speed: 1.5 }); b.hop = Math.abs(Math.sin(u.buck * 9)) * .35;
      if (u.bal <= 0) { dismount(u, true); u.kx = Math.sin(b.a + 2) * 7; u.kz = Math.cos(b.a + 2) * 7; toast('Thrown off! Tap SLASH faster next time'); b.hop = 0; return; }
      if (u.buck > 4.2) { b.tame = 1; b.owner = u; b.hp = d.hp; b.hop = 0; tameBar.classList.remove('on'); toast(d.name + ' is your friend now! Ride it with RIDE.'); puff(b.x, hAt(b.x, b.z) + 1.4, b.z, 0xff9ab4, 24); } }
    else { const l = Math.hypot(mx, mz), top = d.ride; let tgt = l * top; if (b.ram > 0) { b.ram -= dt; tgt = top * 1.5; mx = Math.sin(b.a); mz = Math.cos(b.a); }
      u.rs = damp(u.rs || 0, tgt, tgt > (u.rs || 0) ? 3.5 : 6, dt); if (l > .1) b.a += clamp(angD(b.a, Math.atan2(mx, mz)), -dt * 7, dt * 7); move(b, Math.sin(b.a) * u.rs * dt, Math.cos(b.a) * u.rs * dt, Math.min(.5, d.r));
      if (inp.k.atk && !(b.rcd > T)) { b.ram = .45; b.rcd = T + 1.1; u.mv = 'ram'; }
      if (b.ram > 0) { for (const e of units) if (live(e) && e.team !== u.team && Math.hypot(e.x - b.x, e.z - b.z) < d.r + 1) { b.ram = 0; dismount(u); clash(u, e.id, 'RAMMED! Duel!'); return; } for (const o2 of beasts) if (o2 !== b && !o2.tame && o2.st !== 'dead' && Math.hypot(o2.x - b.x, o2.z - b.z) < d.r + o2.d.r + .5) hitBeast(o2, u, 2, false); for (const bb of BUSH) if (!bb.cut && Math.hypot(bb.x - b.x, bb.z - b.z) < d.r + .6) cutBush(bb); }
      b.A.play(u.rs > 4 ? 'Run' : u.rs > .3 ? 'Walk' : 'Survey', { speed: u.rs > 4 ? u.rs / 7 : Math.max(.4, u.rs / 1.6) }); b.hop = 0; }
    u.x = b.x; u.z = b.z; u.a = b.a; u.y = d.back - .34 + (b.hop || 0); b.A.root.position.set(b.x, hAt(b.x, b.z) + (b.hop || 0) * .3, b.z); if (b.A.inner) b.A.inner.rotation.y = b.a; }
  /* context button: RIDE / GET OFF / COOK */
  host.querySelectorAll('.rm-crys button').forEach(b => b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); const c = CRYS[me.team]; if (!c) return; const od = b.dataset.o; host.querySelector('.rm-crys').style.display = 'none'; talkOpen = false; if (c.ordRound === round) { msg('Your Crystal already took an order this round. Wait for the next round.'); return; } if (od !== 'point') c.ordRound = round;
    if (od === 'point') { placing = true; msg('Walk to a spot and press PLACE POINT'); return; } c.order = od; if (od === 'hide') c.hideAt = hideSpot(me.team); host.querySelectorAll('.rm-crys button').forEach(x => x.classList.toggle('on', x === b));
    msg({ stay: 'Crystal: I will STAY here', move: 'Crystal: PUSHING to the middle', retreat: 'Crystal: RETREATING home', hide: 'Crystal: going to HIDE in the trees' }[od]); }));
  let talkOpen = false, placing = false; const ptM = new THREE.Mesh(new THREE.TorusGeometry(.9, .07, 6, 28), new THREE.MeshBasicMaterial({ color: TEAMC[me.team], transparent: true, opacity: .85 })); ptM.rotation.x = -Math.PI / 2; ptM.visible = false; scene.add(ptM);
  // HIDE: the spot on your own half with the most tree trunks around it
  const hideSpot = t => { const [bx, bz] = BASE[t]; let best = [bx, bz], bn = -1; for (let i = 0; i < 400; i++) { const x = 6 + Math.random() * (W - 12), z = 6 + Math.random() * (D - 12); if (Math.hypot(x - bx, z - bz) > Math.hypot(x - (W - bx), z - (D - bz))) continue; if (blocked(x, z, 1) || deep(x, z)) continue; let n = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of SG[((x >> 2) + a) + '|' + ((z >> 2) + b)] || []) if (Math.hypot(q.x - x, q.z - z) < 5) n++; if (n > bn) { bn = n; best = [x, z]; } } return best; };
  { const st = document.createElement('style'); st.textContent = '#roam .rm-crys{position:absolute;left:50%;transform:translateX(-50%);bottom:150px;max-width:92vw;display:flex;flex-wrap:wrap;justify-content:center;gap:7px;align-items:center;background:rgba(10,14,30,.78);border:2px solid rgba(120,170,255,.6);border-radius:14px;padding:10px;z-index:5;pointer-events:auto}#roam .rm-crys span{color:#fff;font:700 13px system-ui;width:100%;text-align:center}#roam .rm-crys button{width:auto;height:38px;border-radius:19px;padding:0 14px;font:700 12px system-ui;background:rgba(20,20,30,.6);border:2px solid rgba(255,255,255,.35)}#roam .rm-crys button.on{background:rgba(70,140,255,.75);border-color:#fff}'; host.appendChild(st); }
  const ctxB = document.createElement('button'); ctxB.className = 'rm-ctx'; host.querySelector('.rm-btns').prepend(ctxB); let ctxF = null;
  ctxB.addEventListener('pointerdown', e => { e.preventDefault(); ctxF && ctxF(); });
  function context() { ctxF = null; let t = ''; const myC = CRYS[me.team], nearC = myC && myC.m.visible && Math.hypot(myC.x - me.x, myC.z - me.z) < 3.6;
    if (!nearC && talkOpen) { talkOpen = false; host.querySelector('.rm-crys').style.display = 'none'; }
    if (placing) { t = 'PLACE POINT'; ctxF = () => { placing = false; myC.ordRound = round; myC.order = 'point'; myC.pt = [me.x, me.z]; host.querySelectorAll('.rm-crys button').forEach(x => x.classList.toggle('on', x.dataset.o === 'point')); msg('Crystal: heading to your point'); }; }
    else if (nearC && !me.ride) { t = talkOpen ? 'CLOSE' : 'TALK'; ctxF = () => { talkOpen = !talkOpen; host.querySelector('.rm-crys').style.display = talkOpen ? '' : 'none'; }; }
    else if (me.ride) { t = 'GET OFF'; ctxF = () => dismount(me); }
    else { const b = beasts.find(b => (b.tame && b.owner === me || b.st === 'tired') && b.st !== 'ridden' && b.st !== 'dead' && Math.hypot(b.x - me.x, b.z - me.z) < 1.4 + b.d.r); const f = FIRES.find(f => Math.hypot(f.x - me.x, f.z - me.z) < 2.2);
      if (b) { t = b.tame ? 'RIDE' : 'CLIMB ON'; ctxF = () => mount(me, b); } else if (f && carried > 0) { t = 'COOK'; ctxF = () => { carried--; const n = o.heal ? o.heal(me.id, 300) : 0; puff(f.x, hAt(f.x, f.z) + 1, f.z, 0xffc070, 14); toast(`Cooked meat! +${n} LP` + (carried ? ` (${carried} left)` : '')); hudUp(); }; } else if (f && !carried) t = ''; }
    ctxB.textContent = t; ctxB.style.display = t ? '' : 'none'; }
  /* your life points and food, top left */
  const hudE = document.createElement('div'); hudE.className = 'rm-hud'; host.append(hudE);
  function hudUp() { const i = o.info ? o.info(me.id) : {}, mx = i.max || 8000, lp = i.lp ?? mx; const pb = CRYS.dawn ? `<em>Round ${round} · Blue ${CRYS.dawn.pts} · Red ${CRYS.dusk.pts} / ${WIN_PTS}</em>` : ''; hudE.innerHTML = `<b>${me.name}</b><span>${lp} LP</span><i><s style="transform:scaleX(${clamp(lp / mx, 0, 1)})"></s></i>${carried ? `<em>🍖 ${carried}</em>` : ''}${me.ride && me.ride.tame ? `<em>on ${me.ride.d.name}</em>` : ''}<br>${pb}`; }
  /* the computer's fighters */
  function brain(u, dt) {
    u.think -= dt; const foes = units.filter(e => live(e) && e.team !== u.team && !(u.wander && e.wander));
    // react to a blade coming in
    for (const e of foes) if (!u.calm && e.st === 'atk' && !e.did && Math.hypot(e.x - u.x, e.z - u.z) < 2.4 && !u.reacted) { u.reacted = e; const r = Math.random(); if (r < .28) roll(u, u.x - e.x + (Math.random() - .5) * 2, u.z - e.z); else if (r < .55) { u.a = Math.atan2(e.x - u.x, e.z - u.z); u.wantBk = T + (MOVES[e.mv].hit / MOVES[e.mv].sp) - .08 - Math.random() * .3; } }
    if (u.reacted && u.reacted.st !== 'atk') { u.reacted = null; if (u.st === 'block') block(u, false); }
    if (u.wantBk && T > u.wantBk) { u.wantBk = 0; block(u, true); u.bkEnd = T + .5; } if (u.st === 'block' && T > (u.bkEnd || 0)) block(u, false);
    if (!['idle', 'run', 'counter'].includes(u.st)) return [0, 0];
    { const bb = beasts.find(b => b.d.mean && !b.tame && b.st !== 'dead' && b.st !== 'tired' && b.foe !== undefined && Math.hypot(b.x - u.x, b.z - u.z) < 1.6 + b.d.r); if (bb && u.cd <= 0) { u.a = Math.atan2(bb.x - u.x, bb.z - u.z); u.cd = .8; swing(u); return [0, 0]; } }
    let tg = foes.sort((a, b) => Math.hypot(a.x - u.x, a.z - u.z) - Math.hypot(b.x - u.x, b.z - u.z))[0]; let tx, tz;
    if (u.wander) { if (tg && Math.hypot(tg.x - u.x, tg.z - u.z) < 9 && Math.hypot(tg.x - u.home[0], tg.z - u.home[1]) < 20) { tx = tg.x; tz = tg.z; } else { tg = null; if (!u.wp || Math.hypot(u.wp[0] - u.x, u.wp[1] - u.z) < 1.5 || Math.random() < dt * .08) { const a = Math.random() * TAU, r = 3 + Math.random() * 9; u.wp = [u.home[0] + Math.cos(a) * r, u.home[1] + Math.sin(a) * r]; } [tx, tz] = u.wp; if (Math.hypot(tx - u.x, tz - u.z) < 2.5) return [0, 0]; } }
    else if (tg && Math.hypot(tg.x - u.x, tg.z - u.z) < 26) { tx = tg.x; tz = tg.z; } else { const t = u.team === 'dawn' ? 'dusk' : 'dawn'; tx = CRYS[t].x; tz = CRYS[t].z; tg = null; }
    const d = Math.hypot(tx - u.x, tz - u.z);
    if (tg && d < 1.55 && (u.st === 'counter' || (u.cd <= 0 && u.think <= 0))) { u.think = .4 + Math.random() * .8; u.cd = 1.2 + Math.random(); swing(u); if (Math.random() < .5) u.queue = 'a2'; return [0, 0]; }
    if (tg && d > 3 && d < 4.5 && u.cd <= 0 && Math.random() < dt * .8) { u.cd = 2.5; jump(u); u.jumpAt = T + .18; }
    if (u.jumpAt && T > u.jumpAt && u.st === 'jump') { u.jumpAt = 0; swing(u); }
    if (!tg && !u.wander && kingNear(u) && u.cd <= 0) { u.cd = 2; swing(u); return [0, 0]; }
    if (u.wander && !tg) { const a = Math.atan2(tx - u.x, tz - u.z); return [Math.sin(a) * .45, Math.cos(a) * .45]; }
    if (d < 1.2) return [0, 0];
    let a = Math.atan2(tx - u.x, tz - u.z); for (const k of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const b = a + k * (u.side ||= Math.random() < .5 ? 1 : -1); if (!blocked(u.x + Math.sin(b) * 1.2, u.z + Math.cos(b) * 1.2, .35)) { a = b; break; } }
    return [Math.sin(a) * .85, Math.cos(a) * .85];
  }
  /* loop */
  let auP = false; const AU = aurora({ scene, host, me: () => me, decks: () => (o.decks ? o.decks() : []), setDeck: k => (o.setDeck ? o.setDeck(me.id, k) : 'Deck switching is not ready.'), setCrystalDeck: k => (o.setCrystalDeck ? o.setCrystalDeck(k) : 'Not ready.'), busy: () => paused, pause: v => { auP = v; last = performance.now(); }, mute: () => !!(o.muted && o.muted()),
    state: () => { const i = o.info ? o.info(me.id) : {}, foes = units.filter(e => live(e) && e.team !== me.team).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z)), f = foes[0], dir = f ? ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][((Math.round(Math.atan2(f.x - me.x, -(f.z - me.z)) * 180 / Math.PI / 45) % 8) + 8) % 8] : '';
      return `PLAYER NOW: playing ${me.name} on the ${me.team === 'dawn' ? 'Blue' : 'Red'} team, deck ${i.deck || 'unknown'}, ${i.lp ?? '?'} LP, ${3 - (i.flees || 0)} flees left. Position x ${me.x.toFixed(0)} z ${me.z.toFixed(0)}, doing ${me.st}. Nearest enemy: ${f ? `${f.name}${f.wander ? ' (wanderer)' : ''}, ${Math.hypot(f.x - me.x, f.z - me.z).toFixed(0)} m to the ${dir}` : 'none'}. Allies alive: ${units.filter(u => u.team === me.team && live(u)).map(u => u.name).join(', ')}.`; } });
  const camT = new V3(me.x, 0, me.z); let last = performance.now(), raf;
  function step(dt) {
    T += dt; fade.uT.value = T; tickBg(dt);
    for (const v of VUL) { v.a += v.sp * dt; const x = v.cx + Math.cos(v.a) * v.r, z = v.cz + Math.sin(v.a) * v.r; v.m.position.set(x, hAt(clamp(x, 1, W - 1), clamp(z, 1, D - 1)) * .3 + v.h + Math.sin(T * .7 + v.r) * .6, z); v.m.rotation.set(0, Math.atan2(-Math.sin(v.a) * Math.sign(v.sp), Math.cos(v.a) * Math.sign(v.sp)), -Math.sign(v.sp) * .35, 'YXZ'); const fl = Math.sin(T * 1.3 + v.r * 3); v.m.scale.y = 1.1 * (1 + Math.max(0, fl - .85) * 2); }
    for (const u of units) { if (!live(u)) { if (!u.gone && ux(u).visible) ux(u).visible = false; continue; } if (!ux(u).visible) { ux(u).visible = true; if (u.home) { u.x = u.home[0]; u.z = u.home[1]; } else { const [bx, bz] = BASE[u.team]; u.x = bx + (u.team === 'dawn' ? 3 : -3); u.z = bz + (u.team === 'dawn' ? -3 : 3); } act(u, 'idle'); }
      let mx = 0, mz = 0; u.t += dt; u.cd -= dt; u.canFall = true;
      if (u.y > 0 && !u.ride && ['idle', 'run', 'block', 'counter'].includes(u.st)) { u.vy = u.vy || 0; act(u, 'jump'); u.A.play('Jump_Loop', { fade: .08 }); }
      if (u.ride && u.y > 0) u.y = Math.max(0, u.y - 9 * dt);
      if (u.ride) { if (u === me) { mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + (inp.sx || 0); mz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + (inp.sz || 0); } rideStep(u, dt, mx, mz); ux(u).position.set(u.x, hAt(u.x, u.z) + (u.y || 0), u.z); u.A.inner && (u.A.inner.rotation.y = u.a); u.A.play('Driving_Loop'); u.A.update(dt); continue; }
      if (u === me) { mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + (inp.sx || 0); mz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + (inp.sz || 0); const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
        if (inp.atkH) inp.atkT += dt; if (inp.k.spin && ['idle', 'run', 'counter'].includes(u.st)) swing(u, 'spin'); else if (inp.k.atk) swing(u); if (inp.k.jump) jump(u); if (inp.k.roll) roll(u, mx, mz); block(u, !!inp.blk && u.st !== 'atk' && u.st !== 'jump'); u.A.glow = inp.atkH && inp.atkT > .5 ? [.35, .3, .1] : null; }
      else if (u.duelBg) { mx = mz = 0; }
      else [mx, mz] = brain(u, dt);
      if (u.st === 'atk') { const M = MOVES[u.mv], ct = u.t * M.sp; if (M.lunge && !u.did) { const k = (u.run ? 1.5 : 1) * M.lunge; move(u, Math.sin(u.a) * k * dt, Math.cos(u.a) * k * dt); }
        if (u.y > 0 || u.vy) { u.vy -= GRAV * dt; u.y += u.vy * dt; if (u.y <= 0) { u.y = 0; u.vy = 0; } }
        { const hs = M.hits || [M.hit]; while (!u.did && (u.hn || 0) < hs.length && ct >= hs[u.hn || 0]) { u.hn = (u.hn || 0) + 1; if (u.hn >= hs.length) u.did = true; strike(u); if (u.st !== 'atk' || paused) break; } } if (ct > M.end && u.queue && u.st === 'atk') { const q = u.queue; act(u, 'idle'); swing(u, q); } else if (ct > M.end + .12 && u.st === 'atk' && !u.y) act(u, u.ctr > T ? 'counter' : 'idle'); mx = mz = 0; }
      else if (u.st === 'jump' && u.glide) { u.y = u.gy - hAt(u.x, u.z); u.vy = Math.max(u.vy - 3 * dt, -1.1); u.y += u.vy * dt; u.gy = hAt(u.x, u.z) + u.y; mx *= 1.25; mz *= 1.25; if (u.wing) { u.wing.rotation.z = -(mx * Math.cos(u.a) - mz * Math.sin(u.a)) * .25; } if (u.y <= 0) { u.y = 0; u.vy = 0; glideOn(u, false); act(u, 'idle'); } }
      else if (u.st === 'jump') { u.vy -= GRAV * dt; u.y += u.vy * dt; mx *= .8; mz *= .8; if (u.y <= 0) { u.y = 0; u.vy = 0; act(u, 'idle'); } }
      else if (u.st === 'climb') { mx = mz = 0; const c = u.cl; u.y = (u.y || 0) + CLIMBSP * dt; u.a += angD(u.a, c.a) * Math.min(1, dt * 10);
        if (hAt(u.x, u.z) + u.y >= c.top + .05) { const g0 = hAt(u.x, u.z) + u.y; if (!blocked(c.tx, c.tz, .3)) { u.x = c.tx; u.z = c.tz; } u.y = Math.max(0, g0 - hAt(u.x, u.z)); act(u, 'idle'); if (u === me) msg('Made it up!'); } }
      else if (u.st === 'roll') { const k = 1 - u.t / ROLL; move(u, Math.sin(u.ra) * ROLLSP * k * dt, Math.cos(u.ra) * ROLLSP * k * dt); mx = mz = 0; if (u.t > ROLL) act(u, 'idle'); }
      else if (u.st === 'stagger') { mx = mz = 0; if (u.t > 1.1) act(u, 'idle'); }
      else if (u.st === 'block') { mx *= .25; mz *= .25; }
      else if (u.st === 'counter' && T > u.ctr) act(u, 'idle');
      if (u.kx || u.kz) { move(u, u.kx * dt, u.kz * dt); u.kx = damp(u.kx, 0, 8, dt); u.kz = damp(u.kz, 0, 8, dt); if (Math.abs(u.kx) + Math.abs(u.kz) < .05) u.kx = u.kz = 0; }
      const sp = Math.hypot(mx, mz);
      u.vx = mx * SPEED; u.vz = mz * SPEED; const onIce = TH.ice && hAt(u.x, u.z) < -.2; if (onIce) { u.ix = damp(u.ix || 0, mx * SPEED * 1.1, 1.4, dt); u.iz = damp(u.iz || 0, mz * SPEED * 1.1, 1.4, dt); if (move(u, u.ix * dt, u.iz * dt)) { u.ix *= -.3; u.iz *= -.3; } } else { u.ix = u.iz = 0; } if (sp > .1 && !onIce) { const wet = hAt(u.x, u.z) < -.2 ? .55 : 1; CLIFF = null; move(u, mx * SPEED * wet * dt, mz * SPEED * wet * dt);
        if (CLIFF && CLIFF.o === u && u.st === 'run' && sp > .5 && CLIFF.hn - CLIFF.h0 < 5) { u.cliffT = (u.cliffT || 0) + dt; if (u.cliffT > .35) { const dx = CLIFF.nx - u.x, dz = CLIFF.nz - u.z, l = Math.hypot(dx, dz) || 1; u.cl = { top: CLIFF.hn, tx: u.x + dx / l * .8, tz: u.z + dz / l * .8, a: Math.atan2(dx, dz) }; u.cliffT = 0; act(u, 'climb'); u.A.play(clips.Climb_Loop ? 'Climb_Loop' : 'Push_Loop', { speed: clips.Climb_Loop ? .62 : .8 }); if (u === me) msg('Climbing... (JUMP to let go)'); } } else u.cliffT = 0; } if (sp > .1 && u.st !== 'block') u.a += angD(u.a, Math.atan2(mx, mz)) * Math.min(1, dt * 14);
      if (['idle', 'run', 'counter'].includes(u.st)) { const want = sp > .1 ? 'Jog_Fwd_Loop' : 'Sword_Idle'; if (u.st !== 'counter' || sp > .1) u.A.play(want, { speed: sp > .1 ? .8 + sp * .5 : 1 }); u.st = u.st === 'counter' ? 'counter' : sp > .1 ? 'run' : 'idle'; }
      ux(u).position.set(u.x, hAt(u.x, u.z) + (u.y || 0), u.z); u.A.inner && (u.A.inner.rotation.y = u.a); u.A.update(dt); }
    // Crystals float slowly: into the stone ring in the middle when it's safe, back home when enemies come close.
    // A Crystal that stays in the middle for a whole round scores 1 point; 20 points wins.
    for (const t in CRYS) { const c = CRYS[t], k = kings[t]; if (!k || !o.alive(k.id)) { c.m.visible = false; continue; } c.m.visible = true;
      const near = units.some(e => live(e) && e.team !== t && Math.hypot(e.x - c.x, e.z - c.z) < 7), guard = units.some(e => live(e) && e.team === t && Math.hypot(e.x - c.x, e.z - c.z) < 6);
      const ord = t === me.team ? c.order || 'stay' : null, home = BASE[t];
      if (t === me.team) { ptM.visible = ord === 'point' && !!c.pt; if (ptM.visible) ptM.position.set(c.pt[0], hAt(c.pt[0], c.pt[1]) + .08, c.pt[1]); }
      const [gx, gz] = ord === 'stay' ? [c.x, c.z] : ord === 'retreat' ? home : ord === 'hide' ? c.hideAt || home : ord === 'point' ? c.pt || [c.x, c.z] : ord === 'move' ? [CX + (t === 'dawn' ? -1.6 : 1.6), CZ + (t === 'dawn' ? 1.6 : -1.6)] : near && !guard ? home : [CX + (t === 'dawn' ? -1.6 : 1.6), CZ + (t === 'dawn' ? 1.6 : -1.6)], d = Math.hypot(gx - c.x, gz - c.z);
      if (d > .3) { const sp = Math.min(d, SPEED / 2 * dt), a0 = Math.atan2(gx - c.x, gz - c.z); for (const k of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3]) { const a = a0 + k * (c.side ||= 1), lx = c.x + Math.sin(a) * 1.4, lz = c.z + Math.cos(a) * 1.4; if (!blocked(lx, lz, .6) && Math.abs(hAt(lx, lz) - hAt(c.x, c.z)) < .9) { c.x += Math.sin(a) * sp; c.z += Math.cos(a) * sp; if (k) c.stuck = (c.stuck || 0) + dt; if (c.stuck > 4) { c.side = -c.side; c.stuck = 0; } break; } } }
      c.m.position.set(c.x, hAt(c.x, c.z) + .35 + Math.sin(T * 1.6 + (t === 'dawn' ? 0 : 2)) * .18, c.z); c.m.rotation.y += dt * .5;
      if (Math.hypot(c.x - CX, c.z - CZ) > RING[2]) c.whole = false; }
    roundT += dt; if (roundT >= ROUND_S) { roundT = 0; round++; const both = CRYS.dawn.whole && CRYS.dusk.whole && CRYS.dawn.m.visible && CRYS.dusk.m.visible; if (both) msg('Both Crystals are in the middle: contested, no points!'); for (const t in CRYS) { const c = CRYS[t]; if (c.whole && c.m.visible && !both) { c.pts++; o.point && o.point(t, c.pts); if (t === me.team) msg(`Your Crystal held the middle: ${c.pts}/${WIN_PTS} points`); else msg(`Enemy Crystal scores: ${c.pts}/${WIN_PTS}`); } c.whole = Math.hypot(c.x - CX, c.z - CZ) <= RING[2]; } }
    for (const b of beasts) { beastStep(b, dt); b.A.update(dt); }
    for (let i = meat.length - 1; i >= 0; i--) { const m = meat[i]; m.m.rotation.y += dt * 2; m.m.position.y = hAt(m.x, m.z) + .35 + Math.sin(T * 3 + i) * .06; if (Math.hypot(m.x - me.x, m.z - me.z) < 1) { scene.remove(m.m); meat.splice(i, 1); carried++; toast(`Got meat (${carried}). Cook it at a campfire for LP!`); } }
    for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.l -= dt; p.v.y -= 9 * dt; p.m.position.addScaledVector(p.v, dt); p.m.material.opacity = Math.max(0, p.l / .7); if (p.l <= 0) { scene.remove(p.m); puffs.splice(i, 1); } }
    for (let i = dropped.length - 1; i >= 0; i--) { const d = dropped[i], gy = hAt(d.x, d.z) + .13; if (d.m.position.y > gy) { d.vy -= 14 * dt; d.m.position.y = Math.max(gy, d.m.position.y + d.vy * dt); }
      const who = units.find(u => live(u) && !u.wander && Math.hypot(u.x - d.x, u.z - d.z) < 1); if (who && d.m.position.y <= gy + .05) { scene.remove(d.m); dropped.splice(i, 1); const n = o.heal ? o.heal(who.id, 100) : 0; puff(d.x, gy + .3, d.z, 0xff6a5a, 8); if (who === me) msg(`Ate an apple! +${n} LP`); } }
    for (const t of TREEH) { if (t.wob > 0 || t.wobOn) { t.wob = Math.max(0, t.wob - dt); const ang = Math.sin(t.wob * 38) * t.wob * .05, rot = new THREE.Matrix4().makeRotationZ(ang), base = new THREE.Matrix4(); for (const [im, i, m0] of t.parts) { const tr = new THREE.Matrix4().makeTranslation(t.x, t.y, t.z), inv = new THREE.Matrix4().makeTranslation(-t.x, -t.y, -t.z); base.copy(tr).multiply(rot).multiply(inv).multiply(m0); im.setMatrixAt(i, base); im.instanceMatrix.needsUpdate = true; } t.wobOn = t.wob > 0; }
      if (t.fruitIdx && t.left < 4 && T > t.cd + 45) { const fi = t.fruitIdx[t.left], j = t.left, a = j / 4 * TAU + t.a, r = (1 + (j % 2) * .45) * t.s; t.fruitIM.setMatrixAt(fi, new THREE.Matrix4().makeTranslation(t.x + Math.cos(a) * r, t.y + t.hgt * (.62 + (j % 2) * .1), t.z + Math.sin(a) * r)); t.fruitIM.instanceMatrix.needsUpdate = true; t.left++; t.cd = T; } }
    for (const t of APPLES) { if (t.wob > 0) { t.wob -= dt; t.t.rotation.z = Math.sin(t.wob * 40) * t.wob * .06; } else t.t.rotation.z = 0; if (t.left < 3 && T > t.cd + 45) { t.left++; t.cd = T; const f = t.fruit.find(f => !f.visible); if (f) f.visible = true; } }
    for (const f of FIRES) f.lt.intensity = 5 + Math.sin(T * 13 + f.x) * .8 + Math.sin(T * 7.3) * .6;
    context(); if ((hudT -= dt) < 0) { hudT = .25; hudUp(); }
    inp.k = {};
    // camera follows your fighter
    camT.x = damp(camT.x, me.x, 6, dt); camT.z = damp(camT.z, me.z, 6, dt); camT.y = damp(camT.y, hAt(me.x, me.z), 6, dt);
    zoomT -= dt; if (zoomT < 0) zoom = damp(zoom, 1, 3, dt); const pit = .95, dist = (innerWidth < innerHeight ? 27 : 23) * zoom; cam.position.set(camT.x, camT.y + Math.sin(pit) * dist, camT.z + Math.cos(pit) * dist); cam.lookAt(camT.x, camT.y + .6, camT.z); if (OV) { cam.position.set(OV[0], OV[2], OV[1] + OV[2] * .35); cam.lookAt(OV[0], 0, OV[1]); scene.fog.far = 400; if (cam.far < 400) { cam.far = 400; cam.updateProjectionMatrix(); } }
    fade.uH.value.set(me.x, hAt(me.x, me.z) + 1, me.z).applyMatrix4(cam.matrixWorldInverse);
    sun.position.set(camT.x + 10, camT.y + 22, camT.z + 6); sun.target.position.copy(camT);
    AU.update(dt, cam, hAt);
  }
  function frame(now) { raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; const held = o.hold && o.hold(); host.style.visibility = held === 'hide' ? 'hidden' : ''; if (held === 'hide') return; if (!paused && !held && !auP) step(dt); R3.render(scene, cam); if ((++hudN & 3) === 0) drawHud(); }
  let hudN = 0; const mini = host.querySelector('.rm-mini canvas'), mx = mini.getContext('2d'), edge = host.querySelector('.rm-edge'), ex = edge.getContext('2d'), pv = new V3();
  setTimeout(() => host.querySelector('.rm-help')?.classList.add('gone'), 15000);
  function drawHud() {
    const S = 240, k = S / Math.max(W, D), P = (x, z) => [x * k, z * k];
    mx.clearRect(0, 0, S, S); mx.fillStyle = TH.mini || '#2e4a26'; mx.fillRect(0, 0, S, S);
    mx.strokeStyle = '#ffffff55'; mx.lineWidth = 2; mx.beginPath(); mx.arc(CX * k, CZ * k, 7 * k, 0, 7); mx.stroke();
    for (const t in CRYS) { const c = CRYS[t]; if (!c) continue; const [x, y] = P(c.x, c.z); mx.save(); mx.translate(x, y); mx.rotate(.785); mx.fillStyle = t === 'dawn' ? '#4ab8ff' : '#ff5a5a'; mx.strokeStyle = '#fff'; mx.lineWidth = 2; mx.fillRect(-11, -11, 22, 22); mx.strokeRect(-11, -11, 22, 22); mx.restore(); }
    for (const b of beasts) { if (b.dead) continue; const [x, y] = P(b.x, b.z); mx.fillStyle = '#c99a5b'; mx.fillRect(x - 3, y - 3, 6, 6); }
    const foes = [];
    for (const u of units) { if (!live(u) || u.isKing) continue; const [x, y] = P(u.x, u.z), mine = u.team === me.team; mx.fillStyle = u === me ? '#ffffff' : mine ? '#4ab8ff' : u.wander ? '#ffb347' : '#ff4040'; mx.beginPath(); mx.arc(x, y, u === me ? 12 : 9, 0, 7); mx.fill(); mx.strokeStyle = '#000a'; mx.lineWidth = 1.5; mx.stroke(); if (!mine) foes.push(u); }
    // what the camera can see
    const vw = (innerWidth / innerHeight) * 16 * zoom * 1.5, vh = 16 * zoom * 1.2, [cx, cy] = P(camT.x, camT.z); mx.strokeStyle = '#ffffffaa'; mx.lineWidth = 1.5; mx.strokeRect(cx - vw * k / 2, cy - vh * k / 2, vw * k, vh * k);
    // arrows at the screen edge pointing at enemies you can't see
    const w = edge.clientWidth, h = edge.clientHeight; if (edge.width !== w) edge.width = w; if (edge.height !== h) edge.height = h; ex.clearRect(0, 0, w, h);
    for (const u of foes) { const d = Math.hypot(u.x - me.x, u.z - me.z); if (d > 60) continue; pv.set(u.x, hAt(u.x, u.z) + 1, u.z).project(cam); let sx = (pv.x + 1) / 2 * w, sy = (1 - pv.y) / 2 * h; const on = pv.z < 1 && sx > 10 && sx < w - 10 && sy > 10 && sy < h - 10;
      if (on) { ex.fillStyle = u.wander ? '#ffb347' : '#ff4040'; ex.font = '900 13px system-ui'; ex.textAlign = 'center'; ex.fillText(u.name.split(' ')[0], sx, sy - 34); continue; }
      const ang = Math.atan2(sy - h / 2, sx - w / 2), m = 34, ix = Math.max(m, Math.min(w - m, w / 2 + Math.cos(ang) * w)), iy = Math.max(m, Math.min(h - m, h / 2 + Math.sin(ang) * h));
      ex.save(); ex.translate(ix, iy); ex.rotate(ang); ex.fillStyle = u.wander ? '#ffb347dd' : '#ff4040dd'; ex.strokeStyle = '#000a'; ex.lineWidth = 2; ex.beginPath(); ex.moveTo(16, 0); ex.lineTo(-8, -11); ex.lineTo(-8, 11); ex.closePath(); ex.fill(); ex.stroke(); ex.restore();
      ex.fillStyle = '#fff'; ex.font = '800 11px system-ui'; ex.textAlign = 'center'; ex.fillText(`${u.name.split(' ')[0]} ${d | 0}m`, ix - Math.cos(ang) * 26, iy - Math.sin(ang) * 26 + 4); }
  }
  raf = requestAnimationFrame(frame);
  host.querySelector('[data-k=swap]').addEventListener('click', () => { const mine = units.filter(u => u.team === me.team && live(u)); if (mine.length < 2) return; me = mine[(mine.indexOf(me) + 1) % mine.length]; msg('Now playing ' + me.name); });
  setTimeout(() => msg('Find the enemy and SLASH!'), 600);
  return {
    toast: t => toast(t), meId: () => me && me.id,
    near: (id, r) => { const u = units.find(x => x.id === id); return u ? units.filter(o => o !== u && live(o) && Math.hypot(o.x - u.x, o.z - u.z) < r).map(o => o.id) : []; },
    resume(info = {}) { // back from a duel: push the two fighters apart, carry on
      host.style.display = ''; paused = false; last = performance.now();
      for (const u of units) { if (u.ride) dismount(u); u.reacted = null; u.y = u.vy = 0; if (u.glide) glideOn(u, false); u.queue = null; if (u.st !== 'idle') act(u, 'idle'); }
      const [a, d] = [units.find(u => u.id === info.a), units.find(u => u.id === info.d)]; if (a && d) { const k = Math.atan2(a.x - d.x, a.z - d.z); a.kx = Math.sin(k) * 6; a.kz = Math.cos(k) * 6; d.kx = -a.kx; d.kz = -a.kz; a.cd = d.cd = 2.5; }
      if (!live(me)) { const n = units.find(u => u.team === me.team && live(u)); if (n) { me = n; msg('Now playing ' + me.name); } }
    },
    debug: { bgDuel: (a, d) => bgDuel(units.find(u => u.id === a), units.find(u => u.id === d), 'test'), bg: () => BG, trees: () => TREEH, crys: () => CRYS, apples: () => APPLES, dropped: () => dropped, beasts: () => beasts, meat: () => meat, carried: () => carried, bushes: () => BUSH, fires: () => FIRES, aurora: () => AU, ov: v => { OV = v; }, freeze() { cancelAnimationFrame(raf); }, draw() { R3.render(scene, cam); }, press: down, release: up, run(n, dt = 1 / 60) { const L = []; for (let i = 0; i < n; i++) { step(dt); L.push(me.st + ':' + (me.mv || '') + ':' + (me.y || 0).toFixed(2)); } return L; }, units, get me() { return me; }, step, hAt },
    stop() { cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); R3.dispose(); host.remove(); css.remove(); }
  };
}
