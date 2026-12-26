// Hova: legs and upper body play separate clips, so he can aim, throw or flinch while he runs.
window.HVHero=(T,z,clips)=>{
const LEG=/^(Hip|Pelvis|[LR]_(Thigh|Calf|Foot|Toe|Knee))/,mx=z.m,b={};z.w.traverse(o=>{if(o.isBone)b[o.name]=o});
const part=leg=>{const A={};for(const c of clips){const q=c.clone();q.tracks=q.tracks.filter(t=>LEG.test(t.name)==leg);q.name+=leg?'_l':'_u';A[c.name]=mx.clipAction(q);if(/^(shoot|throw|hit|death|climb|use)$/.test(c.name)){A[c.name].setLoop(T.LoopOnce);A[c.name].clampWhenFinished=true}}
 return{A,now:'',play(k,r=1,f=.16,at=0){if(this.now!=k){this.A[this.now]?.fadeOut(f);const a=A[k].reset();a.time=at;a.fadeIn(f).play();this.now=k}A[k].timeScale=r}}};
const L=part(true),U=part(false);let one='',oneT=0,oneR=1,full='',fullT=0,aim=0,aw=0,hitT=0,kind=0,hugF=false;
// ---- the gun: side outline pushed out to a bevelled solid, barrel along +z
const steel=new T.MeshStandardMaterial({color:0x2a2f34,roughness:.42,metalness:.65}),grip=new T.MeshStandardMaterial({color:0x14171a,roughness:.85});
const plate=(o,w,m,x=0)=>{const s=new T.Shape(o.map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(s,{depth:w-.006,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2});g.translate(0,0,-(w-.006)/2+x);g.rotateY(-Math.PI/2);return new T.Mesh(g,m)};
const tube=(p,m,y)=>{const g=new T.LatheGeometry(p.map(q=>new T.Vector2(q[1],q[0])),18);g.rotateX(Math.PI/2);g.translate(0,y,0);return new T.Mesh(g,m)};
const pistol=new T.Group();pistol.add(plate([[-.055,.028],[-.06,.05],[-.05,.062],[.125,.062],[.135,.054],[.135,.03],[.1,.026]],.027,steel),plate([[-.05,.03],[.1,.03],[.098,.012],[.045,.008],[.012,.006],[-.012,-.085],[-.055,-.092],[-.062,-.08],[-.034,.004],[-.058,.018]],.024,grip),plate([[.012,.01],[.05,.01],[.052,-.022],[.044,-.03],[.012,-.03],[.008,-.024],[.012,-.022],[.04,-.022],[.044,-.016],[.043,.004],[.012,.004]],.01,steel),tube([[.13,.001],[.13,.013],[.138,.016],[.25,.016],[.258,.012],[.258,.006]],grip,.046));
const tubeGun=new T.Group();tubeGun.add(tube([[-.17,.03],[-.17,.058],[-.13,.046],[-.08,.044],[.1,.044],[.34,.046],[.38,.058],[.46,.06],[.46,.045],[.3,.04]],steel,.1),plate([[-.03,.075],[.03,.075],[.016,.01],[-.008,-.085],[-.05,-.09],[-.056,-.078],[-.034,.01]],.026,grip),plate([[.2,.07],[.26,.07],[.25,-.03],[.215,-.035]],.024,grip),plate([[.04,.15],[.05,.2],[.12,.2],[.13,.15]],.022,grip));
const guns=[pistol,tubeGun];
// find how the gun sits in his right hand, and where his hands point, from the aiming pose itself
L.play('ready',1,0);U.play('ready',1,0);mx.update(0);z.w.updateMatrixWorld(true);const wp=(n,v=new T.Vector3())=>v.setFromMatrixPosition(b[n].matrixWorld),inv=new T.Matrix4().copy(b.R_Hand.matrixWorld).invert(),at=wp('R_Hand').lerp(wp('R_Mid1'),.8).add(new T.Vector3(0,.012,.012));
for(const g of guns){g.applyMatrix4(new T.Matrix4().makeTranslation(at.x,at.y,at.z).premultiply(inv));g.visible=false;b.R_Hand.add(g)}
const v1=new T.Vector3(),v2=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),ax=new T.Vector3();
const look=()=>{z.w.updateMatrixWorld(true);wp('R_Hand',v1).sub(wp('Spine02',v2)).applyQuaternion(z.w.getWorldQuaternion(q1).invert());return[Math.atan2(v1.x,v1.z),Math.atan2(v1.y,Math.hypot(v1.x,v1.z))]},ref=look();
const turn=(bn,axis,a)=>{b[bn].getWorldQuaternion(q1);q2.setFromAxisAngle(axis,a);b[bn].parent.getWorldQuaternion(q3).invert();b[bn].quaternion.copy(q3.multiply(q2).multiply(q1))};
z.A=null;z.hug=v=>{hugF=v};z.play=(k,r=1)=>{if(full)return;const a=(aim>0||hugF)&&k!='push'&&k!='crawl',s=a&&k=='idle'?'ready':k;L.play(s,s=='ready'?1:r);if(one)U.play(one,oneR,.08);else U.play(a?'ready':k,a?1:r);z.now=k};
const once=(k,r,at0=0)=>{if(full)return;U.now=U.now==k?'':U.now;const c=U.A[k];one=k;oneR=r;oneT=(c.getClip().duration-at0)/r;c.stop();U.play(k,r,.08,at0)};
z.fire=w=>{if(w<3){kind=w==2?1:0;const was=aim>0;aim=2.2;if(was&&w==0)once('shoot',1.3)}else if(w<5){aim=0;once('throw',1.7,.28)}};
z.use=()=>once('use',1.15);z.flinch=()=>{if(hitT<=0&&one!='throw'){hitT=.7;once('hit',1)}};
const whole=(k,r)=>{one='';aim=0;full=k;fullT=k=='death'?1e9:L.A[k].getClip().duration/r;L.now=U.now='';for(const a of[...Object.values(L.A),...Object.values(U.A)])if(a.isRunning())a.fadeOut(.12);L.play(k,r,.12);U.play(k,r,.12)};
z.climb=()=>whole('climb',1.15);z.die=()=>{if(full!='death')whole('death',1.15)};
z.reset=()=>{full=one='';aim=aw=0;hugF=false;mx.stopAllAction();L.now=U.now='';L.play('idle',1,0);U.play('idle',1,0)};z.lower=()=>{aim=0};
z.m={update(dt){hitT-=dt;if(aim>0)aim-=dt;if(one&&(oneT-=dt)<=0)one='';if(full&&(fullT-=dt)<=0)full='';mx.update(dt);const on=!full&&(U.now=='ready'||U.now=='shoot');aw+=((on?1:0)-aw)*Math.min(1,dt*12);guns.forEach((g,i)=>g.visible=aw>.35&&i==kind);
 // legs twist as he runs: turn the waist back so the gun stays on target
 if(aw>.02){for(let n=0;n<2;n++){const[y,p]=look();turn('Waist',ax.set(0,1,0),(ref[0]-y)*aw);z.w.updateMatrixWorld(true);ax.set(1,0,0).applyQuaternion(z.w.getWorldQuaternion(q1));turn('Waist',ax,-(ref[1]-p)*aw);z.w.updateMatrixWorld(true)}}}};
z.st=()=>({leg:L.now,top:U.now,full,gun:guns.findIndex(g=>g.visible)});z.b=b;z.reset();return z};

// Guards: a carbine in the hands, legs and upper body on separate clips so they can aim while they move.
window.HVGuard=(T,z,clips)=>{
const LEG=/^(BoneRoot|Hip|Pelvis|[LR]_(Thigh|Calf|Foot|Toe|Knee))/,mx=z.m,b={};z.w.traverse(o=>{if(o.isBone)b[o.name]=o});mx.stopAllAction();
const part=leg=>{const A={};for(const c of clips){const q=c.clone();q.tracks=q.tracks.filter(t=>LEG.test(t.name)==leg);q.name+=leg?'_l':'_u';const k=c.name.replace(/^idle_guard$/,'stand');A[k]=mx.clipAction(q);if(/^(punch|hit_|fall|dive)/.test(k)){A[k].setLoop(T.LoopOnce);A[k].clampWhenFinished=true}}
 return{A,now:'',play(k,r=1,f=.18){if(!A[k])k='stand';if(this.now!=k){A[this.now]?.fadeOut(f);A[k].reset().fadeIn(f).play();this.now=k}A[k].timeScale=r}}};
const L=part(true),U=part(false);let aim=0,want=0,one='',oneT=0;
const steel=new T.MeshStandardMaterial({color:0x15181b,roughness:.5,metalness:.55}),poly=new T.MeshStandardMaterial({color:0x08090a,roughness:.9});
const plate=(o,w,m)=>{const s=new T.Shape(o.map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(s,{depth:w-.006,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2});g.translate(0,0,-(w-.006)/2);g.rotateY(-Math.PI/2);return new T.Mesh(g,m)};
const tube=(p,m,y)=>{const g=new T.LatheGeometry(p.map(q=>new T.Vector2(q[1],q[0])),14);g.rotateX(Math.PI/2);g.translate(0,y,0);return new T.Mesh(g,m)};
const gun=new T.Group();gun.add(
 plate([[-.1,.03],[-.1,.075],[-.02,.09],[.2,.09],[.22,.075],[.22,.03],[.1,.022]],.04,steel),// receiver
 plate([[-.1,.07],[-.34,.075],[-.36,.06],[-.36,-.03],[-.33,-.04],[-.27,.0],[-.1,.03]],.034,poly),// stock
 plate([[-.03,.03],[.01,.03],[-.005,-.03],[-.02,-.095],[-.06,-.1],[-.066,-.088],[-.045,-.02]],.03,poly),// grip
 plate([[.06,.025],[.12,.025],[.135,-.11],[.15,-.17],[.105,-.18],[.085,-.12]],.026,steel),// magazine
 plate([[.2,.028],[.46,.034],[.47,.045],[.47,.08],[.46,.088],[.2,.088]],.046,poly),// handguard
 plate([[.0,.09],[.02,.118],[.16,.118],[.17,.09]],.02,steel),// sight rail
 tube([[.46,.004],[.46,.013],[.6,.013],[.6,.019],[.66,.019],[.66,.008]],steel,.06));
z.A.fire.reset().play();z.A.fire.time=.3;mx.update(0);z.w.updateMatrixWorld(true);const wp=(n,v=new T.Vector3())=>v.setFromMatrixPosition(b[n].matrixWorld),inv=new T.Matrix4().copy(b.R_Hand.matrixWorld).invert(),at=wp('R_Hand').lerp(wp('R_Mid1'),.8).add(new T.Vector3(0,.035,.0));
// point it where the hands point in the firing pose
gun.applyMatrix4(new T.Matrix4().makeTranslation(at.x,at.y,at.z).premultiply(inv));b.R_Hand.add(gun);mx.stopAllAction();
z.play=(k,r=1)=>{if(!L.A[k])k='stand';if(one){L.play(/^(hit_|fall|dive)/.test(one)?one:k,r);U.play(one,1,.1)}else{const still=k=='stand'||k=='idle';L.play(aim>.5&&still?'fire':k,aim>.5&&still?.6:r);U.play(aim>.5?'fire':k,aim>.5?.6:r)}z.now=k};
z.aim=v=>{want=v?1:0};z.once=(k,t)=>{if(one==k&&oneT>0)return;one=k;oneT=t||U.A[k].getClip().duration;U.now=''};
const q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),ax=new T.Vector3(),v1=new T.Vector3();
const dir=()=>{z.w.updateMatrixWorld(true);v1.set(0,0,1).transformDirection(gun.matrixWorld).applyQuaternion(z.w.getWorldQuaternion(q1).invert());return[Math.atan2(v1.x,v1.z),Math.asin(Math.max(-1,Math.min(1,v1.y)))]};
const turn=(bn,axis,a)=>{b[bn].getWorldQuaternion(q1);q2.setFromAxisAngle(axis,a);b[bn].parent.getWorldQuaternion(q3).invert();b[bn].quaternion.copy(q3.multiply(q2).multiply(q1))};
z.m={update(dt){aim+=(want-aim)*Math.min(1,dt*10);if(one&&(oneT-=dt)<=0)one='';mx.update(dt);
 // legs lean and twist as he runs: bring the waist back so the muzzle stays level and on target
 if(aim>.5&&!one&&U.now=='fire'&&L.now!='fire')for(let n=0;n<2;n++){const[y,p]=dir();turn('Waist',ax.set(0,1,0).applyQuaternion(z.w.getWorldQuaternion(q1)),-y);z.w.updateMatrixWorld(true);ax.set(1,0,0).applyQuaternion(z.w.getWorldQuaternion(q1));turn('Waist',ax,p)}}};z.gun=gun;z.st=()=>({leg:L.now,top:U.now});z.play('stand');return z};
