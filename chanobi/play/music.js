// Chanobi music. The game (tune.gd) calls chTune(mood, level) a few times a second; this plays and fades the right song.
{const at={},V=.5;let cur=null,key='',ok=false,off=false;try{off=localStorage.chMusic=='off'}catch{}
const get=n=>at[n]||(at[n]=Object.assign(new Audio('music/'+n+'.mp3'),{loop:true,volume:0,preload:'none'}));
const take={},name=(m,l)=>{const b=m=='stage'?'stage'+Math.max(1,Math.min(6,l)):m;return b+'-'+(take[b]||=1+(Math.random()*2|0))};
const go=a=>{const p=a.play();p&&p.then(()=>{ok=true}).catch(()=>{})};
setInterval(()=>{for(const n in at){const a=at[n],to=a==cur&&!off?V:0;if(a.paused&&to==0)continue;a.volume=Math.max(0,Math.min(V,a.volume+Math.sign(to-a.volume)*Math.min(.03,Math.abs(to-a.volume))));if(!to&&a.volume<=.001)a.pause()}},50);
window.chTune=(m,l)=>{const k=name(m,l);if(k!=key){key=k;cur=get(k);if(m!='stage')cur.currentTime=0;if(m=='stage')for(const x of['chase','battle','clutch'])delete take[x]}if(cur.paused&&!off&&!document.hidden)go(cur);return ok&&!cur.error};
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const n in at)at[n].pause()});
const b=document.getElementById('music');if(b){const t=()=>b.textContent='Music '+(off?'off':'on');t();b.onclick=()=>{off=!off;try{localStorage.chMusic=off?'off':'on'}catch{}t()}}
window.chMusic={get now(){return key},get on(){return !!cur&&!cur.paused},get t(){return cur?.currentTime}}}
