// Homelancer's animation library (AnimLib) for three.js: the same rig-independent clips the game plays.
// Each frame holds every limb's direction in the character's own frame (+X forward, +Y up, +Z right) and the
// torso/head turns, so one clip plays on any humanoid skeleton. Port of scripts/anim_lib.gd.
import * as THREE from 'three';
import { CLIPS } from './clips.js';

const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const Q = (a) => new THREE.Quaternion(a[0], a[1], a[2], a[3]).normalize();

export const has = n => !!CLIPS[n];
export const length = n => CLIPS[n] ? CLIPS[n].length : 1;
export const moveRate = n => CLIPS[n] ? (CLIPS[n].move || 0) : 0;

// the pose at time t (loops wrap, one-shots hold their last frame)
export function sample(name, t) {
  const c = CLIPS[name]; if (!c) return {};
  const fr = c.frames, n = fr.length, L = c.length;
  let u = c.loop ? (((t % L) + L) % L) / L * n : Math.min(Math.max(t / L, 0), 0.9999) * (n - 1);
  const i0 = Math.floor(u) % n, i1 = c.loop ? (i0 + 1) % n : Math.min(i0 + 1, n - 1), k = u - Math.floor(u);
  const a = fr[i0], b = fr[i1], p = {};
  for (const key in a.d) p[key] = slerpV(V(a.d[key]), V(b.d[key]), k);
  for (const key in a.t) p[key] = Q(a.t[key]).slerp(Q(b.t[key]), k);
  p.lift = a.lift + (b.lift - a.lift) * k;
  return p;
}
function slerpV(a, b, k) {
  const d = Math.min(1, Math.max(-1, a.dot(b)));
  if (d > 0.9995) return a.clone().lerp(b, k).normalize();
  const th = Math.acos(d), s = Math.sin(th);
  return a.clone().multiplyScalar(Math.sin((1 - k) * th) / s).add(b.clone().multiplyScalar(Math.sin(k * th) / s)).normalize();
}
export function mix(a, b, k) {
  if (!a || !Object.keys(a).length) return b;
  if (!b || !Object.keys(b).length) return a;
  const out = Object.assign({}, a);
  for (const key in b) {
    if (!(key in a)) out[key] = b[key];
    else if (a[key].isVector3) out[key] = slerpV(a[key], b[key], k);
    else if (a[key].isQuaternion) out[key] = a[key].clone().slerp(b[key], k);
    else out[key] = a[key] + (b[key] - a[key]) * k;
  }
  return out;
}
// walk / run / idle blended by ground speed, phase advancing with distance so the feet don't slide
export function locomotion(st, dt, speed, hipH, walk = 'mx_walk', run = 'mx_run', idle = 'mx_idle') {
  const w = Math.min(1, Math.max(0, (speed - 1.6) / 2.4));
  const ws = moveRate(walk) * hipH * length(walk), rs = moveRate(run) * hipH * length(run);
  const stride = ws + (rs - ws) * w;
  st.ph = (((st.ph || 0) + dt * Math.min(speed / Math.max(stride, 0.1), 2.3)) % 1 + 1) % 1;
  st.t = (st.t || 0) + dt;
  const moving = mix(sample(walk, st.ph * length(walk)), sample(run, st.ph * length(run)), w);
  return mix(sample(idle, st.t), moving, Math.min(1, Math.max(0, speed)));
}

const ALIASES = {
  Hip: ['Hip', 'Hips', 'hips', 'pelvis', 'Pelvis'], Waist: ['Waist', 'Spine', 'spine', 'spine_01'],
  Spine01: ['Spine01', 'Spine1', 'Chest', 'chest', 'spine_02'], Spine02: ['Spine02', 'Spine2', 'UpperChest', 'upper_chest', 'spine_03'],
  Head: ['Head', 'head'],
  L_Upperarm: ['L_Upperarm', 'LeftUpperArm', 'LeftArm', 'upperarm_l'], L_Forearm: ['L_Forearm', 'LeftLowerArm', 'LeftForeArm', 'lowerarm_l'], L_Hand: ['L_Hand', 'LeftHand', 'hand_l'],
  R_Upperarm: ['R_Upperarm', 'RightUpperArm', 'RightArm', 'upperarm_r'], R_Forearm: ['R_Forearm', 'RightLowerArm', 'RightForeArm', 'lowerarm_r'], R_Hand: ['R_Hand', 'RightHand', 'hand_r'],
  L_Thigh: ['L_Thigh', 'LeftUpperLeg', 'LeftUpLeg', 'thigh_l'], L_Calf: ['L_Calf', 'LeftLowerLeg', 'LeftLeg', 'calf_l'], L_Foot: ['L_Foot', 'LeftFoot', 'foot_l'],
  R_Thigh: ['R_Thigh', 'RightUpperLeg', 'RightUpLeg', 'thigh_r'], R_Calf: ['R_Calf', 'RightLowerLeg', 'RightLeg', 'calf_r'], R_Foot: ['R_Foot', 'RightFoot', 'foot_r'],
};
const AIM = {L_Upperarm: 'L_Forearm', L_Forearm: 'L_Hand', R_Upperarm: 'R_Forearm', R_Forearm: 'R_Hand', L_Thigh: 'L_Calf', L_Calf: 'L_Foot', R_Thigh: 'R_Calf', R_Calf: 'R_Foot'};
const TURN = ['Hip', 'Waist', 'Spine01', 'Spine02', 'Head'];
const ORDER = ['Hip', 'Waist', 'Spine01', 'Spine02', 'Head', 'L_Upperarm', 'L_Forearm', 'R_Upperarm', 'R_Forearm', 'L_Thigh', 'L_Calf', 'R_Thigh', 'R_Calf'];

// plays clip poses on one skinned model
export class Driver {
  setup(model) {
    let sm = null; model.traverse(o => { if (o.isSkinnedMesh && !sm) sm = o; });
    if (!sm) return false;
    this.bones = sm.skeleton.bones;
    const set = new Set(this.bones);
    this.root = this.bones.find(b => !set.has(b.parent)).parent;   // the skeleton's space
    model.updateMatrixWorld(true);
    const inv = this.root.matrixWorld.clone().invert();
    const G = new Map(), Gq = new Map();
    for (const b of this.bones) {
      const m = inv.clone().multiply(b.matrixWorld); G.set(b, new THREE.Vector3().setFromMatrixPosition(m));
      const q = new THREE.Quaternion(); m.decompose(new THREE.Vector3(), q, new THREE.Vector3()); Gq.set(b, q);
    }
    const names = {}; for (const b of this.bones) names[b.name.split(':').pop()] = b;
    this.idx = {};
    for (const ours in ALIASES) for (const alt of ALIASES[ours]) if (names[alt]) { this.idx[ours] = names[alt]; break; }
    for (const need of ['Hip', 'L_Thigh', 'R_Thigh', 'L_Calf', 'R_Calf', 'L_Upperarm', 'R_Upperarm']) if (!this.idx[need]) return false;
    const l = G.get(this.idx.L_Thigh), r = G.get(this.idx.R_Thigh);
    const left = new THREE.Vector3(l.x - r.x, 0, l.z - r.z).normalize(), up = new THREE.Vector3(0, 1, 0);
    const fwd = left.clone().cross(up).normalize();
    this.M = new THREE.Matrix3().set(fwd.x, up.x, -left.x, fwd.y, up.y, -left.y, fwd.z, up.z, -left.z);
    this.Mi = this.M.clone().invert();
    const m4 = new THREE.Matrix4().set(fwd.x, up.x, -left.x, 0, fwd.y, up.y, -left.y, 0, fwd.z, up.z, -left.z, 0, 0, 0, 0, 1);
    this.Mq = new THREE.Quaternion().setFromRotationMatrix(m4);
    this.restQ = new Map(); this.parentQ = new Map();
    for (const b of this.bones) { this.restQ.set(b, b.quaternion.clone()); this.parentQ.set(b, set.has(b.parent) ? Gq.get(b.parent).clone() : new THREE.Quaternion()); }
    this.restDir = {}; this.cur = {};
    for (const a in AIM) if (this.idx[a] && this.idx[AIM[a]]) {
      const d = G.get(this.idx[AIM[a]]).clone().sub(G.get(this.idx[a])).normalize();
      this.restDir[a] = d; this.cur[a] = d.clone().applyMatrix3(this.Mi).normalize();
    }
    this.turn = {}; for (const t of TURN) this.turn[t] = new THREE.Quaternion();
    this.set = set;
    return true;
  }
  apply(pose, dt, rate = 14) {
    const k = dt > 0 ? 1 - Math.exp(-rate * dt) : 1;
    for (const a in AIM) if (pose[a] && this.cur[a]) this.cur[a] = slerpV(this.cur[a], pose[a], k);
    for (const t of TURN) this.turn[t].slerp(pose[t] || new THREE.Quaternion(), k);
    const acc = new Map();
    const accOf = b => { let j = b; while (j && this.set.has(j) && !acc.has(j)) j = j.parent; return (j && acc.has(j)) ? acc.get(j) : new THREE.Quaternion(); };
    for (const name of ORDER) {
      const b = this.idx[name]; if (!b) continue;
      const accp = accOf(b.parent);
      let r;
      if (this.restDir[name]) {
        const want = this.cur[name].clone().applyMatrix3(this.M).applyQuaternion(accp.clone().invert()).normalize();
        r = new THREE.Quaternion().setFromUnitVectors(this.restDir[name], want);
      } else r = this.Mq.clone().multiply(this.turn[name]).multiply(this.Mq.clone().invert());
      acc.set(b, accp.clone().multiply(r));
      const pq = this.parentQ.get(b);
      b.quaternion.copy(pq.clone().invert().multiply(r).multiply(pq).multiply(this.restQ.get(b))).normalize();
    }
  }
}
