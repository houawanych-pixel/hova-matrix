// Puts moves from the shared motion library (chronicle-clash-mg3d/assets/anim/clips.json) on a rigged Tripo character.
// node bake.mjs light.glb clips.json hova.glb   (make light.glb first with lighten.mjs)
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {resample,prune,dedup} from '@gltf-transform/functions';
import * as T from 'three';import fs from 'fs';
const [,,HOVA,LIB,OUT]=process.argv,io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const V3=a=>new T.Vector3(...a),QN=a=>new T.Quaternion(...a),UP=V3([0,1,0]);
function rig(doc){const sk=doc.getRoot().listSkins()[0],J=sk.listJoints(),ib=sk.getInverseBindMatrices().getArray(),ix={},R={};
 J.forEach((n,i)=>{const m=new T.Matrix4().fromArray(ib,i*16).invert(),p=new T.Vector3(),q=new T.Quaternion();m.decompose(p,q,new T.Vector3());ix[n.getName()]=i;R[n.getName()]={p,q,n}});
 const nameOf=new Map(J.map(n=>[n,n.getName()]));for(const k in R){const p=R[k].n.getParentNode?.();R[k].par=p&&nameOf.has(p)?nameOf.get(p):null}
 // parents first
 const order=[],seen={};const go=k=>{if(seen[k])return;if(R[k].par)go(R[k].par);seen[k]=1;order.push(k)};Object.keys(R).forEach(go);
 const l=R.L_Thigh.p.clone().sub(R.R_Thigh.p);l.y=0;l.normalize();const fw=l.clone().cross(UP).normalize();
 return{R,order,l,fw,B:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(fw,UP,l.clone().negate())),hip:R.Hip.p.y,ank:(R.L_Foot.p.y+R.R_Foot.p.y)/2}}
const H=await io.read(HOVA),h=rig(H);
const parQ=(r,k,W)=>r.R[k].par?W[r.R[k].par]:new T.Quaternion();
// local rotation of the root bone's outside parent is folded in here
const outer=(()=>{const n=h.R[h.order[0]].n.getParentNode?.();return n?.getWorldRotation?QN(n.getWorldRotation()):new T.Quaternion()})();
const FL=k=>h.R[k+'_ToeBase'].p.clone().sub(h.R[k+'_Foot'].p);
function finish(name,frames,len,loop,o={}){ // frames: {W:{bone:world quat}, hip:Vector3}
 // measure where the soles are and set the clip on the floor
 const pos=(f,k)=>{let p=f.hip.clone(),c=[],q=k;while(q&&q!='Hip'){c.unshift(q);q=h.R[q].par}let prev='Hip';for(const b of c){const off=h.R[b].p.clone().sub(h.R[prev].p).applyQuaternion(h.R[prev].q.clone().invert()).applyQuaternion(f.W[prev]);p.add(off);prev=b}return p};
 const toe=(f,s)=>pos(f,s+'_ToeBase'),ank=(f,s)=>pos(f,s+'_Foot');const ta=Math.min(h.R.L_ToeBase.p.y,h.R.R_ToeBase.p.y);
 const low=f=>Math.min(toe(f,'L').y-ta,toe(f,'R').y-ta,ank(f,'L').y-h.ank,ank(f,'R').y-h.ank);
 if(o.ground=='each'){for(const f of frames)f.hip.y-=low(f)}else if(o.ground=='lie'){const a=frames.reduce((x,f)=>x+f.hip.y,0)/frames.length;for(const f of frames)f.hip.y+=.1-a}else if(o.ground!='no'){const m=frames.map(low).sort((a,b)=>a-b)[Math.floor(frames.length*.08)];for(const f of frames)f.hip.y-=m}
 // natural walking speed of the planted foot, in body heights per second
 let sp=[];const dt=len/(frames.length-1);for(let i=1;i<frames.length;i++)for(const s of['L','R']){const a=toe(frames[i-1],s),b=toe(frames[i],s);if(a.y-ta<.025&&b.y-ta<.025)sp.push(-(b.clone().sub(a).dot(h.fw))/dt)}sp.sort((a,b)=>a-b);
 const speed=sp.length?sp[sp.length>>1]*1.8:0;
 const an=H.createAnimation(name),buf=H.getRoot().listBuffers()[0],tm=H.createAccessor().setType('SCALAR').setArray(new Float32Array(frames.map((_,i)=>i/(frames.length-1)*len))).setBuffer(buf);
 const keys=o.bones||h.order;for(const k of keys){let last=null;const a=new Float32Array(frames.length*4);frames.forEach((f,i)=>{const pw=h.R[k].par?f.W[h.R[k].par]:outer,q=pw.clone().invert().multiply(f.W[k]).normalize();if(last&&q.dot(last)<0)q.set(-q.x,-q.y,-q.z,-q.w);last=q;a.set([q.x,q.y,q.z,q.w],i*4)});
  const s=H.createAnimationSampler().setInput(tm).setOutput(H.createAccessor().setType('VEC4').setArray(a).setBuffer(buf)).setInterpolation('LINEAR');an.addSampler(s).addChannel(H.createAnimationChannel().setTargetNode(h.R[k].n).setTargetPath('rotation').setSampler(s))}
 const pk=h.R.Hip.par,P0=pk?h.R[pk]:{p:new T.Vector3(),q:outer},a=new Float32Array(frames.length*3);frames.forEach((f,i)=>{const v=f.hip.clone().sub(P0.p).applyQuaternion(P0.q.clone().invert());a.set(v.toArray(),i*3)});
 const s=H.createAnimationSampler().setInput(tm).setOutput(H.createAccessor().setType('VEC3').setArray(a).setBuffer(buf)).setInterpolation('LINEAR');an.addSampler(s).addChannel(H.createAnimationChannel().setTargetNode(h.R.Hip.n).setTargetPath('translation').setSampler(s));
 console.log(name.padEnd(9),len.toFixed(2)+'s',frames.length,'natural speed',speed.toFixed(2),'m/s')}
// ---- shared motion library: limb directions and torso turns
const AIM={L_Upperarm:'L_Forearm',L_Forearm:'L_Hand',R_Upperarm:'R_Forearm',R_Forearm:'R_Hand',L_Thigh:'L_Calf',L_Calf:'L_Foot',R_Thigh:'R_Calf',R_Calf:'R_Foot'};
function lib(map){const C=JSON.parse(fs.readFileSync(LIB));for(const[src,name,o={}]of map){const c=C[src],n=c.frames.length,fr=[];for(const f of c.frames){const Dl={},W={};for(const k of h.order){const p=h.R[k].par,ap=p?Dl[p]:new T.Quaternion();let q=ap.clone();if(AIM[k]&&f.d[k]){const rd=h.R[AIM[k]].p.clone().sub(h.R[k].p).normalize(),w=V3(f.d[k]).applyQuaternion(h.B).normalize().applyQuaternion(ap.clone().invert());q=ap.clone().multiply(new T.Quaternion().setFromUnitVectors(rd,w))}else if(f.t[k])q=ap.clone().multiply(h.B.clone().multiply(QN(f.t[k])).multiply(h.B.clone().invert())).normalize();if(k=='Head'&&o.look){const f0=h.fw.clone().applyQuaternion(q).setY(0).normalize(),y=Math.atan2(h.fw.clone().cross(f0).y,h.fw.dot(f0));q=q.clone().slerp(new T.Quaternion().setFromAxisAngle(UP,y),o.look)}Dl[k]=q}
   // feet: flat when planted, heel up when the leg trails, carried by the shin in the air
   const hipP=h.R.Hip.p.clone();hipP.y+=(f.lift||0)*h.hip;for(const s of['L','R']){let p=hipP.clone();let q=s+'_Foot',c=[];while(q!='Hip'){c.unshift(q);q=h.R[q].par}let prev='Hip';for(const b of c){p.add(h.R[b].p.clone().sub(h.R[prev].p).applyQuaternion(Dl[prev]));prev=b}
    const sh=Dl[s+'_Calf'],side=h.l.clone(),up=Math.max(0,p.y-h.ank),L=.115;const kn=h.R[s+'_Foot'].p.clone().sub(h.R[s+'_Calf'].p).normalize().applyQuaternion(sh),tr=Math.max(0,-kn.dot(h.fw));// how far the shin trails
    const pitch=o.feet=='free'?null:Math.min(1.0,Math.asin(Math.min(1,up/L)))*Math.min(1,tr*2.2);
    // heading: the thigh's turn about the vertical
    const t0=h.fw.clone().applyQuaternion(Dl[s+'_Thigh']),yw=t0.setY(0).length()>.35?h.fw.clone().cross(t0.normalize()).y:0,ya=Math.asin(Math.max(-.6,Math.min(.6,yw)));
    if(pitch!==null){const fl=new T.Quaternion().setFromAxisAngle(UP,ya).multiply(new T.Quaternion().setFromAxisAngle(side,pitch)),air=Math.min(1,Math.max(0,(up-.09)/.12));fl.slerp(sh,air*.75);Dl[s+'_Foot']=fl;Dl[s+'_ToeBase']=o.noToe?fl:fl.clone().slerp(new T.Quaternion().setFromAxisAngle(UP,ya),Math.min(1,pitch*.9)*(1-air))}}
   for(const k of h.order){W[k]=Dl[k].clone().multiply(h.R[k].q)}
   // twist bones and fingers ride their parent; a gun grip closes the fingers
   if(o.grip)for(const s of o.grip)for(const g of['Index','Mid','Ring','Pinky'])for(const j of[1,2,3]){const k=s+'_'+g+j;if(!h.R[k])continue;const hd=h.R[s+'_Mid1'].p.clone().sub(h.R[s+'_Hand'].p).normalize(),ac=h.R[s+'_Pinky1'].p.clone().sub(h.R[s+'_Index1'].p).normalize(),a=(g=='Index'?[.25,.5,.3]:[.9,1.1,.7]).slice(0,j).reduce((x,y)=>x+y);const ax=ac.clone().multiplyScalar(s=='L'?-1:1);W[k]=Dl[s+'_Hand'].clone().multiply(new T.Quaternion().setFromAxisAngle(ax,a*(o.gs||1))).multiply(h.R[k].q)}
   fr.push({W,hip:hipP})}
  if(c.loop)fr.push({W:fr[0].W,hip:fr[0].hip.clone()});const st=o.step||1;finish(name,fr.filter((_,i)=>i%st==0||i==fr.length-1),c.length,c.loop,o)}}
const G={grip:['R','L']};
const all=[['mx_idle','idle',{step:3,look:.3}],['mx_walk','walk'],['mx_run','run'],['mx_sneak','sneak',{look:.7}],['ual_crouch_idle','crouch',{step:3,look:.8}],['ual_push','push',{look:.6}],['ual_pistol_idle','ready',{...G,step:3}],['ual_pistol_shoot','shoot',G],['ual_throw','throw'],['ual_hit_chest','hit'],['ual_death','death',{ground:'no'}],['ual_mantle','climb',{ground:'no'}],['ual_interact','use'],['ual_swim','crawl',{ground:'lie',feet:'free',look:.5}]];
lib(all);
// Hova's model looks along +X, the game expects +Z
const sc=H.getRoot().listScenes()[0],w=H.createNode('Hova').setRotation([0,Math.sin(-Math.PI/4),0,Math.cos(-Math.PI/4)]);for(const c of sc.listChildren()){sc.removeChild(c);w.addChild(c)}sc.addChild(w);
await H.transform(resample(),prune(),dedup());await io.write(OUT,H);console.log((fs.statSync(OUT).size/1e6).toFixed(2),'MB')
