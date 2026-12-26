// pinch, mouse wheel or + and - to zoom the camera. The same zoom runs in every stage, room and view.
window.HVZ=(()=>{const LO=.65,HI=3.2,f=new Map(),held=new Set();let z=1,d0=0,z0=1,t=0;const el=()=>document.getElementById('zoom');
const set=v=>{z=Math.max(LO,Math.min(HI,v));if(Math.abs(z-1)<.05)z=1;const b=el();if(b){b.textContent=z==1?'1x':z.toFixed(1)+'x';b.hidden=false;clearTimeout(t);if(z==1)t=setTimeout(()=>b.hidden=true,900)}};
const gap=()=>{const[a,b]=[...f.values()];return Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]))},on=(n,h)=>addEventListener(n,h,{capture:true,passive:false});
on('pointerdown',e=>{if(e.pointerType=='mouse'||!/^(g|i_g)$/.test(e.target.id))return;f.set(e.pointerId,[e.clientX,e.clientY]);if(f.size==2){d0=gap();z0=z;for(const k of f.keys())held.add(k)}else if(f.size>2)held.add(e.pointerId)});
on('pointermove',e=>{if(!f.has(e.pointerId))return;f.set(e.pointerId,[e.clientX,e.clientY]);if(f.size==2&&held.size)set(z0*gap()/d0);if(held.has(e.pointerId))e.stopImmediatePropagation()});
const up=e=>{f.delete(e.pointerId);held.delete(e.pointerId);if(f.size==2){d0=gap();z0=z}};on('pointerup',up);on('pointercancel',up);
on('wheel',e=>{if(!/^(g|i_g)$/.test(e.target.id))return;e.preventDefault();set(z*Math.exp(-e.deltaY*.0012))});
on('keydown',e=>{if(e.key=='='||e.key=='+')set(z*1.15);else if(e.key=='-')set(z/1.15);else if(e.key=='0')set(1)});
for(const n of['gesturestart','gesturechange','dblclick'])on(n,e=>e.preventDefault());on('touchmove',e=>{if(e.touches.length>1)e.preventDefault()});
addEventListener('blur',()=>{f.clear();held.clear()});return{get z(){return z},set}})();
