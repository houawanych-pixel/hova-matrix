// HOVAGI room library + facility generator. Metres. x east, y north, z up. Lattice cell = 4 m.
(function(X){let NF=5;const C=4,N=28,FH=6,Q=4,GN=N*C*Q;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// name: cells wide, cells deep, height, corner style (r round, c cut, n notch), corner size, weight
const LIB={stairs:['Stairwell',3,4,4.5,'c',1.2,0],vault:['Core vault',4,4,6,'r',4,0],cache:['Strongroom',3,3,4.5,'c',1.6,0],
guard:['Guard post',3,3,4.5,'c',2.5,3],server:['Server hall',5,4,4.5,'c',2,3],control:['Control room',4,4,4.8,'r',3.6,2],barracks:['Barracks',4,3,4.5,'n',1.6,2],armory:['Armory',3,4,4.5,'n',1.8,2],lab:['Laboratory',4,4,4.5,'r',2.4,2],generator:['Generator hall',4,4,7.5,'r',4,2],storage:['Storage',4,5,5.4,'c',1.6,3],detention:['Detention block',5,3,4.5,'n',1.4,2],mess:['Mess hall',4,4,4.5,'c',3,1],cooling:['Cooling plant',4,5,7,'r',3.2,2],workshop:['Workshop',4,3,4.8,'c',2.2,2],medical:['Medical bay',3,3,4.5,'r',1.8,1],hangar:['Mech hangar',7,6,9,'c',4,1],
// sections: junction halls, an upper deck crossing over a lower one, a dead-end boss dome, and puzzle rooms
cross:['Crossroads',5,5,4.5,'n',7,0],tee:['T junction',5,5,4.5,'t',7,0],gallery:['Long gallery',7,1,4.2,'c',.45,2],deck:['Overpass',7,5,7.4,'c',2,2],puzzle:['Watch room',5,5,6,'c',1.2,2],dome:['Boss dome',7,7,12,'r',12,0],
comms:['Comms center',4,4,6.5,'c',2.4,2],pump:['Pump room',5,3,5,'c',1.4,2],archive:['Archive',4,4,4.5,'n',1.6,2],scan:['Scan checkpoint',5,3,4.5,'c',1.2,2],boiler:['Boiler room',4,3,6,'r',2.4,2],garage:['Vehicle bay',5,4,6,'c',2,2],
// signature rooms, one set for each place in the world
icestore:['Ice store',4,4,5,'n',1.8,3],kennel:['Dog kennel',5,3,4.5,'c',1.2,3],
green:['Greenhouse',4,5,6.5,'r',3.4,3],flood:['Flooded hall',5,4,5.4,'n',2.2,3],specimen:['Specimen vault',4,4,6,'r',4.2,3],
mine:['Drill gallery',5,5,6.5,'c',4,3],crystal:['Crystal cavern',4,4,7,'r',4.4,3],radar:['Radar room',5,4,7.5,'r',3.8,3],
relic:['Relic hall',4,6,7.5,'c',3,3],sift:['Sorting floor',5,4,5.4,'c',1.4,3],cistern:['Cistern',5,5,6.5,'r',5.5,3],
cold:['Cold store',4,4,4.8,'c',1,3],divepool:['Dive pool',6,5,7,'c',3,3],packing:['Packing line',5,4,5.6,'n',2,3],
observe:['Observation deck',6,4,5.4,'r',6,4],hydro:['Hydroponics ring',5,5,5.6,'r',7,3],crewpods:['Crew pods',5,3,4.6,'r',3,4],suitup:['Suit room',4,3,4.6,'c',2.6,3],fusion:['Fusion ring',5,5,8,'r',6.5,3],dockbay:['Docking bay',6,5,8.5,'c',5,3]};
const BASE=['guard','server','control','armory','storage','scan','gallery'],ALLOW=[[...BASE,'barracks','mess','medical','detention','generator','workshop','boiler','garage','comms','icestore','kennel'],
[...BASE,'lab','barracks','medical','pump','cooling','detention','archive','green','flood','specimen'],[...BASE,'workshop','generator','comms','cooling','barracks','boiler','mine','crystal','radar'],
[...BASE,'archive','workshop','mess','pump','generator','medical','relic','sift','cistern'],[...BASE,'garage','boiler','pump','workshop','mess','cooling','cold','divepool','packing'],['guard','control','scan','lab','medical','server','gallery','comms','observe','hydro','crewpods','suitup','fusion','dockbay']];let TH=0;
const JN={cross:1,tee:1},SOLO={dome:1,vault:1,cache:1};
// puzzle layouts, 2 m tiles: - and | walls, = low crate, o pillar, 1234 patrol loop
const PZ={Baffles:['..........','.1..|.....','....|..2..','.---..---.','..........','..........','.---..---.','..4.|.....','....|..3..','..........'],
Ring:['..........','.1......2.','..--..--..','..|....|..','...=..=...','...=..=...','..|....|..','..--..--..','.4......3.','..........'],
Slalom:['...|......','...|..|...','.1.|..|.2.','......|...','......|...','...|......','...|......','.4.|..|.3.','......|...','......|...'],
Pillars:['..........','.o..oo..o.','..1....2..','.o.=..=.o.','..........','..........','.o.=..=.o.','..4....3..','.o..oo..o.','..........'],
Pinwheel:['..........','.---|.....','....|..2..','.1..|--...','.......|..','..|.......','...--|..3.','..4..|....','.....|---.','..........'],
Comb:['..........','.|.|..|.|.','.|.|..|.|.','.1......2.','....==....','....==....','.4......3.','.|.|..|.|.','.|.|..|.|.','..........']};
const DIR=[[0,-1],[1,0],[0,1],[-1,0]]; // S E N W
function room(t,i,j,sw,v,ms=-1){let[n,w,h,H,k,q]=LIB[v||t];if(v)n='Objective: '+n.toLowerCase();if(sw&&t!='stairs')[w,h]=[h,w];const R={t,v,ms,name:n,i,j,w,h,H,x:i*C,y:j*C,W:w*C,D:h*C,doors:[null,null,null,null],props:[],k,q};
 const c=[[0,0,1,0,0,1],[R.W,0,0,1,-1,0],[R.W,R.D,-1,0,0,-1],[0,R.D,0,-1,1,0]],P=[];// corner + outgoing dir + incoming reversed
 for(const[a,b,ox,oy,ix,iy]of c){const p=[a+ix*q,b+iy*q],e=[a+ox*q,b+oy*q];if(k=='c')P.push(p,e);else if(k=='n'||k=='t'){const n=c.findIndex(z=>z[0]==a&&z[1]==b);if((ms+1)%4!=n||ms<0)P.push(p);P.push([a+(ix+ox)*q,b+(iy+oy)*q]);if(ms!=n)P.push(e)}else for(let z=0;z<=8;z++){const g=z/8*Math.PI/2,o=[a+(ix+ox)*q,b+(iy+oy)*q];P.push([o[0]-ox*q*Math.cos(g)-ix*q*Math.sin(g),o[1]-oy*q*Math.cos(g)-iy*q*Math.sin(g)])}}
 R.poly=P.map(p=>[p[0]+R.x,p[1]+R.y]);R.cx=R.x+R.W/2;R.cy=R.y+R.D/2;return R}
const sock=(R,s)=>{const a=(R.i+(R.w>>1)+.5)*C,b=(R.j+(R.h>>1)+.5)*C;return s==0?{x:a,y:R.y,c:[R.i+(R.w>>1),R.j-1]}:s==2?{x:a,y:R.y+R.D,c:[R.i+(R.w>>1),R.j+R.h]}:s==1?{x:R.x+R.W,y:b,c:[R.i+R.w,R.j+(R.h>>1)]}:{x:R.x,y:b,c:[R.i-1,R.j+(R.h>>1)]}};
const inP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[u,v]=P[j];if((b>y)!=(v>y)&&x<(u-a)*(y-b)/(v-b)+a)c=!c}return c};
const segd=(x,y,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1)));return Math.hypot(x-a[0]-u*t,y-a[1]-v*t)};
const polyd=(P,x,y)=>{let m=1e9;for(let i=0;i<P.length;i++)m=Math.min(m,segd(x,y,P[i],P[(i+1)%P.length]));return m};
function floor(f,r){const own=new Int16Array(N*N).fill(-1),rooms=[],cor=[];
 const fits=R=>{for(let j=R.j-1;j<=R.j+R.h;j++)for(let i=R.i-1;i<=R.i+R.w;i++)if(i<1||j<1||i>=N-1||j>=N-1||own[j*N+i]!=-1)return false;return true};
 const mark=(R,v)=>{for(let j=R.j;j<R.j+R.h;j++)for(let i=R.i;i<R.i+R.w;i++)own[j*N+i]=v};
 const link=(a,b,max)=>{let best=null;for(let s=0;s<4;s++)for(let t=0;t<4;t++){const A=rooms[a],B=rooms[b];if(A.doors[s]||B.doors[t]||A.ms==s||B.ms==t)continue;const p=sock(A,s),q=sock(B,t);const k0=p.c[1]*N+p.c[0],k1=q.c[1]*N+q.c[0];if(own[k0]!=-1||own[k1]!=-1)continue;const pr=new Map([[k0,-1]]),Z=[k0];for(let z=0;z<Z.length&&!pr.has(k1);z++){const c=Z[z],x=c%N,y=c/N|0;for(const[u,v]of DIR){const i=x+u,j=y+v,k=j*N+i;if(i<0||j<0||i>=N||j>=N||own[k]!=-1||pr.has(k))continue;pr.set(k,c);Z.push(k)}}if(!pr.has(k1))continue;const path=[];for(let c=k1;c!=-1;c=pr.get(c))path.unshift(c);if(path.length<=max&&(!best||path.length<best.path.length))best={path,s,t,p,q}}
  if(!best)return false;const id=cor.length;for(const c of best.path)own[c]=1000+id;const pts=[[best.p.x,best.p.y],...best.path.map(c=>[(c%N+.5)*C,((c/N|0)+.5)*C]),[best.q.x,best.q.y]],S=[pts[0]];
  for(let z=1;z<pts.length-1;z++){const a=pts[z-1],b=pts[z],c=pts[z+1],u=[Math.sign(b[0]-a[0]),Math.sign(b[1]-a[1])],v=[Math.sign(c[0]-b[0]),Math.sign(c[1]-b[1])];if(u[0]==v[0]&&u[1]==v[1])continue;const q=1.95,o=[b[0]-u[0]*q+v[0]*q,b[1]-u[1]*q+v[1]*q];for(let k=0;k<=7;k++){const g=k/7*Math.PI/2;S.push([o[0]-v[0]*q*Math.cos(g)+u[0]*q*Math.sin(g),o[1]-v[1]*q*Math.cos(g)+u[1]*q*Math.sin(g)])}}
  S.push(pts[pts.length-1]);const K={id,a,b,s:best.s,t:best.t,pts:S};cor.push(K);rooms[a].doors[best.s]={cor:id,to:b,x:best.p.x,y:best.p.y,s:best.s};rooms[b].doors[best.t]={cor:id,to:a,x:best.q.x,y:best.q.y,s:best.t};return true};
 const add=(t,from,sw)=>{const v=t=='vault'?['vault','server','lab','control','armory','medical'][r()*6|0]:undefined,ms=t=='tee'?r()*4|0:-1;const F=rooms[from],[,w0,h0]=LIB[v&&v!='vault'?v:t],[w,h]=sw?[h0,w0]:[w0,h0],s=r()*4|0,g=2+(r()*3|0),o=(r()*7|0)-3;let i,j;if(s==0){j=F.j-g-h;i=F.i+(F.w-w>>1)+o}else if(s==2){j=F.j+F.h+g;i=F.i+(F.w-w>>1)+o}else if(s==1){i=F.i+F.w+g;j=F.j+(F.h-h>>1)+o}else{i=F.i-g-w;j=F.j+(F.h-h>>1)+o}
  const R=room(t,i,j,sw,v=='vault'?undefined:v,ms);if(!fits(R))return false;R.id=rooms.length;rooms.push(R);mark(R,R.id);if(link(from,R.id,12))return true;rooms.pop();mark(R,-1);return false};
 const S=room('stairs',12,12);S.id=0;rooms.push(S);mark(S,0);
 const bag=[];for(const t in LIB)if(ALLOW[TH].includes(t))for(let k=0;k<LIB[t][6];k++)bag.push(t);const want=10+(r()*3|0),used={},bossF=f==NF-1||f==2,bt=f==2||r()<.6?'dome':'hangar';let big=r()<.25&&!bossF;const must=[r()<.5?'cross':'tee','puzzle','deck',r()<.5?'tee':'cross',...(r()<.5?['puzzle']:[])];if(r()<.5)[must[1],must[2]]=[must[2],must[1]];const from=(n)=>{const need=rooms.filter(R=>JN[R.t]&&R.doors.filter(Boolean).length<(R.t=='cross'?4:3));if(need.length&&r()<.7)return need[r()*need.length|0].id;return n?0:r()*rooms.length|0};let mt=0,bossR=-1;
 for(let g=0;g<900&&rooms.length<want;g++){const m=must.length>0,t=m?must[0]:big?'hangar':bag[r()*bag.length|0];if(!m&&!big&&(used[t]||0)>=(t=='hangar'?0:t=='deck'||t=='gallery'||t=='scan'?1:LIB[t][6]>2&&!BASE.includes(t)?2:ALLOW[TH].length>16?1:2))continue;if(add(t,from(rooms.length<2),r()<.5)){used[t]=(used[t]||0)+1;if(m){must.shift();mt=0}else if(t=='hangar')big=false}else if(m&&++mt>90){must.shift();mt=0}else if(big&&g>300)big=false;if(bossF&&bossR<0&&rooms.length>=5)for(let q=0;q<60&&bossR<0;q++)if(add(bt,1+(r()*(rooms.length-1)|0),r()<.5))bossR=rooms.length-1}
 if(bossF)for(let g=0;g<900&&bossR<0;g++)if(add(bt,1+(r()*(rooms.length-1)|0),r()<.5))bossR=rooms.length-1;const pk=()=>{let a;do a=1+(r()*(rooms.length-1)|0);while(a==bossR);return a};
 let vault=-1;if(f==NF-1){for(let g=0;g<900&&vault<0;g++)if(add('vault',pk(),false))vault=rooms.length-1;if(vault<0)return null}
 let cache=-1;if(f<NF-2)for(let g=0;g<300&&cache<0;g++)if(add('cache',pk(),false))cache=rooms.length-1;
 for(let g=0,n=0;g<70&&n<5;g++){const J=rooms.filter(R=>JN[R.t]&&R.doors.filter((d,s)=>d||R.ms==s).length<4);const a=J.length&&r()<.7?J[r()*J.length|0].id:r()*rooms.length|0,b=r()*rooms.length|0;if(a!=b&&![a,b].some(q=>q==vault||q==cache||q==bossR)&&!rooms[a].doors.some(d=>d&&d.to==b)&&link(a,b,14))n++}
 const boss=bossR;if(rooms.length<7||bossF&&boss<0||!rooms.some(R=>JN[R.t]))return null;
 const dist=[0];const Z=[0];for(let z=0;z<Z.length;z++)for(const d of rooms[Z[z]].doors)if(d&&d.to!=vault&&d.to!=cache&&dist[d.to]===undefined){dist[d.to]=dist[Z[z]]+1;Z.push(d.to)}
 const cand=rooms.filter(R=>R.id&&R.id!=vault&&R.id!=cache&&dist[R.id]>1),key=(cand.length?cand:rooms.filter(R=>R.id&&R.id!=vault&&R.id!=cache)),K=boss>=0?rooms[boss]:key[r()*key.length|0];
 for(const R of rooms)dress(R,r);const F={f,rooms,cor,key:K.id,vault,cache,dist,boss};
 raster(F);
 const v0=vault>=0?rooms[vault]:null,c0=cache>=0?rooms[cache]:null,gx=S.x+ST.x,gy=S.y+ST.y,dk=F.dk,lock=k=>{const x=(k%GN+.5)/Q,y=((k/GN|0)+.5)/Q;return x>gx&&x<gx+4&&y>gy&&y<gy+7.2||(v0&&inP(v0.poly,x,y))||(c0&&inP(c0.poly,x,y))},fd=flood(F,gx+3,gy-1.5,lock),ok=(x,y)=>fd[Math.floor(y*Q)*GN+Math.floor(x*Q)]>=0,nearOk=(x,y)=>{for(let a=-.5;a<=.5;a+=.25)for(let b=-.5;b<=.5;b+=.25)if(ok(x+a,y+b))return true;return false};
 for(const R of rooms)if(R!==v0&&R!==c0)for(const d of R.doors)if(d&&d.to!=vault&&d.to!=cache&&!nearOk(d.x,d.y))return null;for(const R of rooms)if(R.t=='puzzle')for(const p of R.loop)if(!ok(...p))return null;const spot=(R,min=0)=>{for(let g=0;g<400;g++){const x=R.x+r()*R.W,y=R.y+r()*R.D;if(ok(x,y)&&!dk[Math.floor(y*Q)*GN+Math.floor(x*Q)]&&inP(R.poly,x,y)&&polyd(R.poly,x,y)>1+min)return[x,y]}return null};F.keyAt=spot(K,.3);if(!F.keyAt)return null;if(c0)F.item=[c0.cx,c0.cy];if(vault>=0)F.core=[rooms[vault].cx,rooms[vault].cy-2.4];
 // enemies: one squad of six in the biggest room (floors 2-5), patrols elsewhere, none by the stairs
 F.guards=[];const free=rooms.filter(R=>R.id&&R.id!=vault&&R.id!=cache&&R.id!=boss);
 for(const R of free){if(R.t=='puzzle'){const L=R.loop,cw=r()<.5,o=cw?L:L.slice().reverse(),n=f?2:1;for(let k=0;k<n;k++)F.guards.push({room:R.id,squad:0,pz:1,r:[...o.slice(k*2),...o.slice(0,k*2)]});const e=r()<.5?1:-1,h=r()<.5?1:-1;F.guards.push({room:R.id,squad:0,t:'cam',a0:Math.atan2(-h,-e),r:[[R.cx+e*(R.W/2-1.1),R.cy+h*(R.D/2-1.1)]]})}if(R.t=='deck'){const u=R.W>R.D;F.guards.push({room:R.id,squad:0,r:[-1,1].map(e=>u?[R.cx+e*7.6,R.cy]:[R.cx,R.cy+e*7.6])})}if(R.t=='cross'&&f){F.guards.push({room:R.id,squad:0,t:'cam',a0:r()*6,spin:1,r:[[R.cx,R.cy]]})}}
 if(f>0){const B=free.filter(R=>!['puzzle','deck','cross','tee','gallery','scan'].includes(R.t)).sort((a,b)=>b.W*b.D-a.W*a.D)[0];if(!B)return null;for(let k=0;k<6;k++)F.guards.push({room:B.id,squad:1,r:[spot(B),spot(B)]})}
 for(const R of free.sort(()=>r()-.5)){if(F.guards.filter(g=>!g.t).length>=(f?12:5))break;if(F.guards.some(g=>g.room==R.id&&!g.t))continue;F.guards.push({room:R.id,squad:0,r:[spot(R),spot(R),spot(R)]})}for(const[t,on]of[['dog',f>=1],['drone',f>=2],['dog',f>=4]])if(on){const a=free[r()*free.length|0],b=free[r()*free.length|0];F.guards.push({room:a.id,squad:0,t,r:t=='dog'?[spot(a),spot(b)]:[spot(a),spot(a),spot(a)]})}{let n=0;F.guards=F.guards.filter(g=>g.t||++n<=12)}if(F.guards.some(g=>g.r.some(p=>!p)))return null;return F}
const at=(g,x,y)=>{const i=Math.floor(x*Q),j=Math.floor(y*Q);return i>=0&&j>=0&&i<GN&&j<GN?g[j*GN+i]:0};
// props: {k kind,x,y,w,d,a(quarter turns),low}. Never placed on the lanes that join the doors.
function dress(R,r){const c=[(R.i+(R.w>>1)+.5)*C,(R.j+(R.h>>1)+.5)*C];const lane=(x0,y0,x1,y1)=>R.doors.some(d=>{if(!d)return false;const a=Math.min(d.x,c[0])-1.25,b=Math.max(d.x,c[0])+1.25,e=Math.min(d.y,c[1])-1.25,g=Math.max(d.y,c[1])+1.25;return x0<b&&x1>a&&y0<g&&y1>e});
 const RS=[];const put=(k,x,y,w,d,o={})=>{x+=R.x;y+=R.y;const x0=x-w/2,x1=x+w/2,y0=y-d/2,y1=y+d/2;if(o.raw){R.props.push({k,x,y,w,d,...o});return true}if(RS.some(q=>x0<q[2]&&x1>q[0]&&y0<q[3]&&y1>q[1]))return false;for(const[a,b]of[[x0,y0],[x1,y0],[x0,y1],[x1,y1],[x,y0],[x,y1],[x0,y],[x1,y]])if(!inP(R.poly,a,b)||polyd(R.poly,a,b)<(o.wall?.34:1.05))return false;if(lane(x0,y0,x1,y1)&&!o.force)return false;for(const p of R.props){const g=p.wall&&o.wall?.05:o.tight?.05:1.1;if(x0<p.x+p.w/2+g&&x1>p.x-p.w/2-g&&y0<p.y+p.d/2+g&&y1>p.y-p.d/2-g)return false}R.props.push({k,x,y,w,d,...o});return true};
 const W=R.W,D=R.D,T=R.v||R.t,walls=(k,w,d,o)=>{for(let x=1.5;x<W-1;x+=w+.12){put(k,x,.4+d/2,w,d,{wall:1,a:2,...o});put(k,x,D-.4-d/2,w,d,{wall:1,a:0,...o})}for(let y=1.5;y<D-1;y+=w+.12){put(k,.4+d/2,y,d,w,{wall:1,a:1,...o});put(k,W-.4-d/2,y,d,w,{wall:1,a:3,...o})}},some=(k,n,w,d,o)=>{for(let g=0;g<n*12&&n>0;g++){const s=r()<.5;if(put(k,1.5+r()*(W-3),1.5+r()*(D-3),s?w:d,s?d:w,{a:s?0:1,...o}))n--}};
 if(R.t=='vault'){put('core',W/2,D/2,2.6,2.6,{raw:1});RS.push([R.cx-1.2,R.cy-3.7,R.cx+1.2,R.cy-1.2])}
 if(T=='deck'){const u=W>D,h=DK.half+1.3,l=DK.end+.6;RS.push(u?[R.cx-l,R.cy-h,R.cx+l,R.cy+h]:[R.cx-h,R.cy-l,R.cx+h,R.cy+l]);some('box',2,4,1.8);some('crate',7,1.5,1.3,{low:1});some('drum',5,.7,.7,{low:1});some('rack',2,1,.95)}
 else if(T=='dome'){for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;put('pillar',W/2+8.4*Math.cos(a),D/2+8.4*Math.sin(a),1.4,1.4,{raw:1})}some('box',3,4,1.8);some('crate',8,1.6,1.6,{low:1})}
 else if(JN[T]){const n=LIB[T][5];for(const[a,b]of[[n,n],[W-n,n],[n,D-n],[W-n,D-n]]){const e=a<W/2?1:-1,f=b<D/2?1:-1;if(r()<.6)put('crate',a+e*1.0,b-f*(2+r()*2.5),1.3,1.3,{low:1})}}
 else if(T=='icestore'){for(let y=2.8;y<D-2;y+=3.1)for(let x=2.6;x<W-2;x+=2.9)if(r()<.75)put('ice',x+r()*.5,y+r()*.4,1.9,1.4,{low:r()<.3})}
 else if(T=='kennel'){const u=W>D,L=u?W:D,B=u?D:W;for(let c=2.2;c<L-2;c+=3.1)for(const e of[1.7,B-1.7])put('cage',u?c:e,u?e:c,2.6,2.2);some('crate',2,1.5,1.2,{low:1})}
 else if(T=='green'){const u=W>D,L=u?W:D,B=u?D:W;for(let b=3.1;b<B-2;b+=2.7)for(let c=3.4;c<L-2.6;c+=3.7)if(r()<.85)put('planter',u?c:b,u?b:c,u?3.2:1.1,u?1.1:3.2,{a:u?0:1,low:1});some('roots',2,2.2,2.2)}
 else if(T=='flood'){some('roots',4,2.2,2.2);some('crate',4,1.5,1.3,{low:1});some('drum',4,.7,.7,{low:1});some('rack',2,1,.95)}
 else if(T=='specimen'){for(let k=0;k<7;k++){const a=k/7*6.283+.3;put('spec',W/2+(W/2-2.9)*Math.cos(a),D/2+(D/2-2.9)*Math.sin(a),1.4,1.4)}put('spec',W/2+1.9,D/2+1.9,1.4,1.4);some('bench',2,2.6,1.1,{low:1})}
 else if(T=='mine'){const u=W>D;put('drillm',W/2+3.4,D/2+3.4,2.6,5.2);some('cart',4,1.9,1.2,{low:1});some('rockp',5,1.8,1.6);some('drum',3,.7,.7,{low:1})}
 else if(T=='crystal'){some('crys',6,2,2);some('crys',4,1.2,1.2,{low:1});some('cart',1,1.9,1.2,{low:1})}
 else if(T=='radar'){put('radard',W/2+(W>D?4.2:0),D/2+(W>D?0:4.2),3.4,3.4);walls('screen',2.2,.3);some('console',3,1.8,.95,{low:1});some('rack',3,1,.95)}
 else if(T=='relic'){const u=W>D,L=u?W:D,B=u?D:W;for(let c=4;c<L-3;c+=4)for(const e of[3,B-3])put('relicp',u?c:e,u?e:c,1.5,1.5);put('monolith',W/2+2.6,D/2+2.6,1.8,1.8);some('chest',4,2.2,1.1,{low:1});some('jar',5,.8,.8,{low:1})}
 else if(T=='sift'||T=='packing'){const u=W>D;for(const e of[-3.1,3.1])for(const c of[-4,.9,5.6])if(r()<.8)put('belt',W/2+(u?c-.8:e),D/2+(u?e:c-.8),u?4:1.3,u?1.3:4,{a:u?0:1,low:1});some(T=='sift'?'rockp':'box',2,T=='sift'?1.8:4,T=='sift'?1.6:1.8);some('crate',4,1.5,1.3,{low:1})}
 else if(T=='cistern'){for(const[a,b]of[[-4.6,-4.6],[4.6,-4.6],[-4.6,4.6],[4.6,4.6]])put('pool',W/2+a,D/2+b,4,4,{low:1});for(const[a,b]of[[-1.95,-1.95],[1.95,1.95],[1.95,-1.95],[-1.95,1.95]])put('relicp',W/2+a*1.2,D/2+b*1.2,1.5,1.5);some('jar',5,.8,.8,{low:1})}
 else if(T=='cold'){for(let y=2.6;y<D-2;y+=3.2)for(let x=2.6;x<W-2;x+=3.4)if(r()<.8)put(r()<.45?'ice':'freezer',x,y,r()<.5?2.2:2.2,1.2);some('crate',2,1.5,1.3,{low:1})}
 else if(T=='divepool'){put('pool',W/2-5.4,D/2-4.4,4,4,{low:1});put('pool',W/2+5.4,D/2+4.4,4,4,{low:1});put('subm',W/2+5,D/2-4.6,5.4,2.6);some('crate',3,1.5,1.3,{low:1});some('drum',4,.7,.7,{low:1});some('mast',1,1.8,1.8)}
 else if(T=='observe'){walls('win',2.4,.35);some('seat',5,1.8,1,{low:1});some('console',2,1.8,.95,{low:1});some('planter',2,3.2,1.1,{low:1,a:0})}
 else if(T=='hydro'){for(let k=0;k<8;k++){const a=k*Math.PI/4+Math.PI/8;put('spec',W/2+5.4*Math.cos(a),D/2+5.4*Math.sin(a),1.4,1.4)}for(const[a,b]of[[0,3],[0,-3]])put('planter',W/2+a+2.9,D/2+b,3.2,1.1,{low:1,a:0});walls('win',2.4,.35)}
 else if(T=='crewpods'){walls('crewpod',1.5,1.1);some('seat',2,1.8,1,{low:1});some('table',2,2.4,1,{low:1})}
 else if(T=='suitup'){walls('suit',1.1,.8);some('bench',2,2.6,1.1,{low:1});some('crate',2,1.5,1.3,{low:1})}
 else if(T=='fusion'){put('ringc',W/2+3.9,D/2+3.9,3.6,3.6);put('ringc',W/2-3.9,D/2-3.9,3.6,3.6);some('console',3,1.8,.95,{low:1});some('tank',2,2.6,2.6);walls('win',2.4,.35)}
 else if(T=='dockbay'){const u=W>D;put('shuttle',W/2+(u?5.6:0),D/2+(u?0:5.6)+(u?3.4:0),3.8,6.6);some('jbx',4,1.6,1.1,{low:1});some('crate',4,1.5,1.3,{low:1});some('tank',1,2.6,2.6)}
 else if(T=='comms'){put('mast',W/2+3.4,D/2+3.4,1.8,1.8);put('mast',W/2-3.4,D/2-3.4,1.8,1.8);walls('screen',2.2,.3);for(const[a,b,q]of[[3.6,-3,0],[-3.6,3,2]])put('console',W/2+a,D/2+b,1.8,.95,{a:q,low:1});some('rack',3,1,.95)}
 else if(T=='pump'){const u=W>D;for(const a of[-6.2,-3,3,6.2])for(const b of[-3,3])if(r()<.75)put('pump',W/2+(u?a:b),D/2+(u?b:a),u?2.4:1.5,u?1.5:2.4,{a:u?0:1});some('drum',3,.7,.7,{low:1})}
 else if(T=='archive'){for(let y=2.7;y<D-2;y+=2.5)for(let x=2.6;x<W-1.6;x+=2.45)if(r()<.86)put('shelf',x,y,2.4,.7,{a:0,tight:1})}
 else if(T=='scan'){const u=W>D,L=u?W:D,B=u?D:W;R.gates=[];for(const e of[-1,1]){const c=L/2+e*3.8;for(const[a,b]of[[.1,B/2-1.2],[B/2+1.2,B-.1]]){const m=(a+b)/2;put('part',u?c:m,u?m:c,u?.5:b-a,u?b-a:.5,{raw:1,a:u?1:0})}R.gates.push(u?[R.x+c,R.cy,1]:[R.cx,R.y+c,0])}put('console',u?2.6:1.1,u?1.1:2.6,u?1.8:.95,u?.95:1.8,{a:u?2:1,low:1,raw:1});walls('screen',2.2,.3)}
 else if(T=='boiler'){for(const[a,b]of[[-4.6,-2.6],[4.6,-2.6],[-4.6,2.6],[4.6,2.6]])put('boiler',W/2+(W>D?a:b),D/2+(W>D?b:a),2.2,2.2);some('crate',2,1.5,1.2,{low:1});some('drum',3,.7,.7,{low:1})}
 else if(T=='garage'){const u=W>D;for(const a of[-5.6,0,5.6])for(const b of[-4.4,4.4])if(r()<.7)put('truck',W/2+(u?a:b),D/2+(u?b:a),u?2.4:5,u?5:2.4,{a:u?0:1});some('crate',3,1.5,1.3,{low:1});some('drum',3,.7,.7,{low:1})}
 else if(T=='gallery'){}
 else if(T=='puzzle'){const ks=Object.keys(PZ);R.pz=ks[r()*ks.length|0];let g=PZ[R.pz].map(q=>[...q]);const tr=()=>{g=g[0].map((_,i)=>g.map(q=>({'-':'|','|':'-'})[q[i]]||q[i]))};if(r()<.5)g.reverse();if(r()<.5)g=g.map(q=>q.reverse());if(r()<.5)tr();R.loop=[];const c=(i,j)=>[i*2+1,j*2+1];for(let j=0;j<10;j++)for(let i=0;i<10;i++){const q=g[j][i],[x,y]=c(i,j);if(q=='-'&&g[j][i-1]!='-'){let n=1;while(g[j][i+n]=='-')n++;put('part',x+n-1,y,n*2+.5,.5,{raw:1,a:0})}if(q=='|'&&(j==0||g[j-1][i]!='|')){let n=1;while(j+n<10&&g[j+n][i]=='|')n++;let y0=y-1,y1=y+n*2-1;if(j==0)y0=.1;if(j+n==10)y1=D-.1;put('part',x,(y0+y1)/2,.5,y1-y0+(j&&j+n<10?.5:0),{raw:1,a:1})}if(q=='=')put('crate',x,y,1.5,1.3,{raw:1,low:1});if(q=='o')put('pillar',x,y,1.4,1.4,{raw:1});if(+q)R.loop[q-1]=[x+R.x,y+R.y]}}
 else if(T=='server'){for(let y=2.6;y<D-2;y+=2.7)for(let x=2;x<W-1.4;x+=1.08)put('rack',x,y,1,.95,{a:0,tight:1})}
 else if(T=='control'){walls('screen',2.2,.3);for(const q of[-1,1])for(let x=2.4;x<W-2;x+=1.9)put('console',x,D/2+q*3,1.8,.95,{a:q>0?0:2,low:1,tight:1})}
 else if(T=='barracks'){walls('bunk',2.1,.95);some('table',2,2,1,{low:1})}
 else if(T=='armory'){walls('gunrack',1.8,.5);some('crate',4,1.5,1.2,{low:1})}
 else if(T=='lab'){walls('screen',2.2,.3);some('bench',5,2.6,1.1,{low:1});some('tube',4,1.1,1.1)}
 else if(T=='generator'){for(const[a,b]of[[-3.7,-3.7],[3.7,3.7],[-3.7,3.7],[3.7,-3.7],[0,0]])put('gen',W/2+a,D/2+b,3,3);some('drum',4,.7,.7,{low:1})}
 else if(T=='storage'){some('box',5,4,1.8);some('crate',7,1.5,1.5,{low:1});some('drum',4,.7,.7,{low:1})}
 else if(T=='detention'){for(let x=2.2;x<W-1.6;x+=3)for(const y of[1.7,D-1.7])put('cell',x,y,2.8,2.4,{wall:1,a:y>D/2?0:2,tight:1})}
 else if(T=='mess'){some('table',7,2.4,1,{low:1});walls('locker',1.4,.6)}
 else if(T=='cooling'){for(let y=3.4;y<D-2.5;y+=4.2)for(let x=3.4;x<W-2.5;x+=4.2)put('tank',x,y,2.6,2.6);some('drum',3,.7,.7,{low:1})}
 else if(T=='workshop'){walls('locker',1.4,.6);some('bench',4,2.6,1.1,{low:1});some('crate',3,1.5,1.2,{low:1})}
 else if(T=='medical'){walls('bunk',2.1,.95,{low:1});some('tube',2,1.1,1.1)}
 else if(T=='guard'){walls('screen',2.2,.3);some('console',2,1.8,.95,{low:1});some('crate',2,1.4,1.2,{low:1})}
 else if(T=='hangar'){for(const[a,b]of[[.2,.24],[.8,.24],[.2,.76],[.8,.76]])put('gantry',W*a,D*b,3.4,3.4);some('box',5,4,1.8);some('crate',8,1.6,1.6,{low:1});some('rack',4,1,.95)}
 else if(T=='vault'){walls('screen',2.2,.3)}
 if(!['stairs','vault','cache','puzzle','dome','gallery','scan'].includes(R.t)){for(let g=0,n=0;g<90&&n<2;g++){const s=r()*4|0,u=1.6+r()*((s%2?D:W)-3.2);if(s==0?put('locker',u,.7,1.4,.6,{wall:1,a:2}):s==2?put('locker',u,D-.7,1.4,.6,{wall:1,a:0}):s==3?put('locker',.7,u,.6,1.4,{wall:1,a:1}):put('locker',W-.7,u,.6,1.4,{wall:1,a:3}))n++}if(!JN[T])some('crate',T=='server'?1:2,1.5,1.3,{low:1});if(['guard','storage','cooling','server'].includes(T))some('table',1,2.4,1,{low:1})}}
const DK={h:2.9,half:1.25,x:4.9,top:4.9,end:9.9};// overpass: bridge half length, ramp ends, measured from the middle
const dkAt=(R,x,y)=>{const u=R.W>R.D?x-R.cx:y-R.cy,v=R.W>R.D?y-R.cy:x-R.cx;return[Math.abs(u),Math.abs(v)]};
const rampZ=u=>u<=DK.top?DK.h:u>=DK.end?0:DK.h*(DK.end-u)/(DK.end-DK.top);
const deckZ=(F,x,y,up)=>{const k=Math.floor(y*Q)*GN+Math.floor(x*Q),d=F.dk[k];if(!d)return 0;const R=F.rooms[F.own[k]];return d==1?(up?DK.h:0):rampZ(dkAt(R,x,y)[0])};
const ST={x:4,y:4,m:2,run:5.1,l:2};// stairs block inside the stairwell: half A goes down, half B comes from above
function raster(F){const g=new Uint8Array(GN*GN),s=new Uint8Array(GN*GN),own=new Int16Array(GN*GN).fill(-1);F.walk=g;F.sight=s;F.own=own;const each=(x0,y0,x1,y1,fn)=>{for(let j=Math.max(0,Math.floor(y0*Q));j<Math.min(GN,Math.ceil(y1*Q));j++)for(let i=Math.max(0,Math.floor(x0*Q));i<Math.min(GN,Math.ceil(x1*Q));i++)fn(j*GN+i,(i+.5)/Q,(j+.5)/Q)};
 for(const R of F.rooms)each(R.x,R.y,R.x+R.W,R.y+R.D,(k,x,y)=>{if(inP(R.poly,x,y)){own[k]=R.id;s[k]=1;if(polyd(R.poly,x,y)>.55)g[k]=1}});
 for(const K of F.cor){const P=K.pts,e=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[a[0]-(b[0]-a[0])/l*1.1,a[1]-(b[1]-a[1])/l*1.1]},H=[e(P[0],P[1]),...P,e(P[P.length-1],P[P.length-2])];for(let z=0;z<H.length-1;z++){const a=H[z],b=H[z+1],end=z==0||z==H.length-2;each(Math.min(a[0],b[0])-1.7,Math.min(a[1],b[1])-1.7,Math.max(a[0],b[0])+1.7,Math.max(a[1],b[1])+1.7,(k,x,y)=>{const d=segd(x,y,a,b);if(d<(end?.85:1.05))g[k]=1;if(d<(end?1.2:1.5)){s[k]=1;if(own[k]<0)own[k]=1000+K.id}})}
  for(const[a,b]of[[P[0],P[1]],[P[P.length-1],P[P.length-2]]]){const dx=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1]);each(a[0]-1.5,a[1]-1.5,a[0]+1.5,a[1]+1.5,(k,x,y)=>{const al=dx?Math.abs(x-a[0]):Math.abs(y-a[1]),ac=dx?Math.abs(y-a[1]):Math.abs(x-a[0]);if(al<.45&&ac>.85&&ac<1.5){g[k]=0;if(ac>1.2)s[k]=0}})}}
 const S=F.rooms[0],x=S.x+ST.x,y=S.y+ST.y,L=ST.run+ST.l;each(x-.35,y-.35,x+4.35,y+L+.35,(k,u,v)=>{const A=u<x+2,a=A?F.f<NF-1:F.f>0,lx=A?u-x:u-x-2,ok=a&&u>x+.3&&u<x+3.7&&v<y+L-.3&&(v>y+ST.run+.1||(A?lx<1.7:lx>.3));g[k]=ok?1:0;const A_=F.f<NF-1,B_=F.f>0,gap=v<y+.25&&(A_&&u>x+.15&&u<x+1.85||B_&&u>x+2.15&&u<x+3.85);if((u<x+.25||u>x+3.75||v>y+L-.25||v<y+.25)&&!gap||B_&&Math.abs(u-x-2)<.13&&v<y+ST.run)s[k]=0});
 F.dk=new Uint8Array(GN*GN);for(const R of F.rooms)if(R.t=='deck')each(R.x,R.y,R.x+R.W,R.y+R.D,(k,x,y)=>{const[u,v]=dkAt(R,x,y);if(u<DK.end){if(v<1){F.dk[k]=u<DK.x-.6?1:2;g[k]=1}else if(v<1.6&&u>=DK.x-.6)g[k]=0}});
 F.base=g.slice();F.bs=s.slice();F.all=F.rooms.flatMap(R=>R.props);
 for(const R of F.rooms)for(const p of R.props)each(p.x-p.w/2-.3,p.y-p.d/2-.3,p.x+p.w/2+.3,p.y+p.d/2+.3,(k,x,y)=>{g[k]=0;if(!p.low&&Math.abs(x-p.x)<p.w/2&&Math.abs(y-p.y)<p.d/2)s[k]=0});}
const stairZ=(F,x,y)=>{const S=F.rooms[0],u=x-S.x-ST.x,v=y-S.y-ST.y;if(u<0||u>4||v<0||v>ST.run+ST.l)return 0;const k=Math.min(1,v/ST.run)*3;return u<2?(F.f<NF-1?-k:0):(F.f>0?k:0)};
function facility(seed){const r=rng(seed),fl=[];for(let f=0;f<NF;f++){let F=null;for(let t=0;t<60&&!F;t++)F=floor(f,r);if(!F)return facility(seed+7919);fl.push(F)}return{seed,fl}}
// two-storey aware: a cell under the bridge has a second node (index + GN*GN) for the deck above it
const G2=GN*GN,nb=(F,n,o)=>{const up=n>=G2,c=up?n-G2:n,k=c+o;if(k<0||k>=G2||!F.walk[k])return -1;const a=F.dk[c],b=F.dk[k];if(a==1&&up)return b==1?k+G2:b==2?k:-1;if(a==2)return b==1?k+G2:b==2||rampFoot(F,c,k)?k:-1;if(b==2)return a==1?-1:rampFoot(F,k,c)?k:-1;return k};
const rampFoot=(F,c,k)=>{const R=F.rooms[F.own[c]];if(!R||R.t!='deck')return false;return dkAt(R,(c%GN+.5)/Q,((c/GN|0)+.5)/Q)[0]>DK.end-.5};
const node=(F,e)=>{const k=Math.floor(e.y*Q)*GN+Math.floor(e.x*Q);return e.up2&&F.dk[k]==1?k+G2:k};
const pass=(F,e,x,y)=>{const n=node(F,e),k=Math.floor(y*Q)*GN+Math.floor(x*Q),c=n%G2;if(k==c)return true;const a=F.dk[c],b=F.dk[k];if(!a&&!b)return true;if(a==1&&n>=G2)return b>0;if(a==2)return b>0||rampFoot(F,c,k);if(b==2)return a!=1&&rampFoot(F,k,c);return true};
const settle=(F,e,ox,oy)=>{const a=F.dk[Math.floor(oy*Q)*GN+Math.floor(ox*Q)],b=F.dk[Math.floor(e.y*Q)*GN+Math.floor(e.x*Q)];if(b==2)e.up2=1;else if(!b)e.up2=0;else if(a==2)e.up2=1;else if(!a)e.up2=0};
const flood=(F,x,y,block,up)=>{const d=new Int32Array(G2*2).fill(-1),k0=node(F,{x,y,up2:up}),Z=[k0];d[k0]=0;for(let z=0;z<Z.length;z++){const c=Z[z];for(let q=0;q<4;q++){const o=q<2?1-2*q:q==2?GN:-GN,z0=c+o,k=c<G2&&!F.dk[c]&&!F.dk[z0]?(F.walk[z0]?z0:-1):nb(F,c,o);if(k>=0&&d[k]<0&&!(block&&block(k%G2))){d[k]=d[c]+1;Z.push(k)}}}return d};
// next place to step for someone following a flood field; null when there is nowhere better
const next=(F,D,e)=>{const c=node(F,e);let b=c,bv=D[c]<0?1e9:D[c];for(const o of[1,-1,GN,-GN]){const k=nb(F,c,o);if(k>=0&&D[k]>=0&&D[k]<bv){bv=D[k];b=k}}if(b==c)return null;const q=b%G2;return[(q%GN+.5)/Q,((q/GN|0)+.5)/Q]};
X.HV={get NF(){return NF},setNF(n){NF=n},setTH(n){TH=n},ALLOW,LIB,C,N,FH,Q,GN,ST,rng,room,dress,facility,at,inP,polyd,segd,stairZ,flood,sock,deckZ,DK,PZ,node,pass,settle,next,G2,JN}})(typeof window=='undefined'?module.exports:window);
