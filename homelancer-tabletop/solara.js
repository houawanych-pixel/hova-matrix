// The Solara board. Places are in the game's own map squares: x 1 = A ... 11, y 1 ... 11 (dumped from Homelancer Digital v13.576).
window.SOLARA = {
  name: 'Solara', where: 'Galaxy F3, Unity space',
  lanes: [['liberty-hub','north-choke-point'],['north-choke-point','new-terra'],['north-choke-point','liberator-freeport'],['new-terra','gate-vega'],['liberty-hub','liberty-crossing'],['liberty-crossing','gate-veranthos'],['liberty-crossing','liberator-freeport'],['liberty-crossing','haven-station'],['haven-station','gate-veranthos']],
  groups: ['Stations','Worlds','Gates','Trade lanes','Clouds and rocks'],
  places: [
    {id:'liberty-hub',n:'Liberty Hub',g:0,x:6,y:6,r:.32,p:1,c:'#5fb4ff',k:'Unity station, home',art:'hub',d:'Unity trade and patrol hub. Repairs, outfitting and a ship dealer.'},
    {id:'liberator-freeport',n:'Liberator Freeport',g:0,x:8.6,y:7.2,r:.32,p:2,c:'#5fd6a4',k:'Liberator station, ally',art:'freeport',d:'Unity’s allies run a fuel depot, a mech shop and a clinic for pilots passing through.'},
    {id:'haven-station',n:'Haven Station',g:0,x:2.4,y:8.2,r:.32,p:2,c:'#5fb4ff',k:'Unity station, trade',art:'haven-station',d:'Unity’s west corner station by Haven: ice haulers, a repair dock and a quiet bar for new pilots.'},
    {id:'new-terra',n:'New Terra',g:1,x:7.6,y:3.4,r:.3,p:1,c:'#6fc7a0',k:'Large world, 3 x 3 surface map',art:'new-terra',t:'body',d:'Temperate colony world. Orbital landing field at Port Meridian.',
      s:[['Port Meridian','Unity, capital city'],['Iron Foundry','Elyza air dock, rival']],go:['new-terra/','Open the New Terra map']},
    {id:'haven',n:'Haven',g:1,x:2.62,y:8.96,r:.17,p:3,c:'#aad2eb',k:'Small ice world, 1 surface map',art:'haven',t:'body',d:'Ice world. Mining camps and a quiet harbour for new pilots.',
      s:[['Unity Sky Port','Unity sky dock'],['Elyza Air Dock','Elyza sky dock']],go:['haven/','Open the Haven map']},
    {id:'solara-star',n:'Solara Star',g:1,x:4,y:4,r:.3,p:2,c:'#ffe0a0',k:'Star',art:'star',t:'body',d:'The star at the centre of the system. New Terra and Haven each keep their own orbit around it.',rule:'You can fly in, but the heat drains your shield and then your hull. A Heat Shield stops it.'},
    {id:'gate-vega',n:'Vega Jump Gate',g:2,x:6.2,y:2.25,r:.26,p:2,c:'#96ffaf',k:'Jump gate',art:'gate',d:'Leads to the Vega system, at Galaxy F2.'},
    {id:'gate-veranthos',n:'Veranthos Jump Gate',g:2,x:5.6,y:9,r:.26,p:2,c:'#96ffaf',k:'Jump gate',art:'gate',d:'Leads to Veranthos, the Unity capital, at Galaxy F4.'},
    {id:'warp-gate',n:'Warp Gate',g:2,x:3.21,y:3.38,r:.12,p:4,c:'#8fb8ff',k:'Warp gate',art:'warp-gate',t:'sky',d:'Leads to the Void System, at Galaxy C1. That is enemy space.'},
    {id:'north-choke-point',n:'North Choke Point',g:3,x:6.9,y:4.7,r:.07,p:4,c:'#78e6ff',k:'Lane junction',art:'north-choke-point',t:'sky',d:'Where the lane from Liberty Hub splits.'},
    {id:'liberty-crossing',n:'Liberty Crossing',g:3,x:6.6,y:7.7,r:.07,p:4,c:'#78e6ff',k:'Lane junction',art:'liberty-crossing',t:'sky',d:'Four trade lanes meet here.'},
    {id:'violet-reach',n:'Violet Reach',g:4,x:2.8,y:2.6,r:.79,p:3,c:'#b45cf0',k:'Nebula',art:'violet-reach',t:'sky',cloud:1},
    {id:'frost-veil',n:'Frost Veil',g:4,x:8.5,y:2,r:1,p:3,c:'#73b2f2',k:'Nebula',art:'frost-veil',t:'sky',cloud:1},
    {id:'north-veil',n:'North Veil',g:4,x:4.9,y:2.4,r:.38,p:5,c:'#a868ee',k:'Nebula',art:'north-veil',t:'sky',cloud:1},
    {id:'lantern-cloud',n:'Lantern Cloud',g:4,x:4.6,y:6.9,r:.38,p:5,c:'#f2b266',k:'Nebula',art:'lantern-cloud',t:'sky',cloud:1},
    {id:'liberty-haze',n:'Liberty Haze',g:4,x:7.4,y:8.6,r:.38,p:5,c:'#5999f2',k:'Nebula',art:'liberty-haze',t:'sky',cloud:1},
    {id:'ash-wisps',n:'Ash Wisps',g:4,x:2,y:8.4,r:.38,p:5,c:'#9488d8',k:'Nebula',art:'ash-wisps',t:'sky',cloud:1},
    {id:'outer-drift',n:'Outer Drift',g:4,x:8.5,y:9.4,r:1.56,p:3,c:'#b8ada2',k:'Rock field',art:'outer-drift',t:'sky',rocks:1},
    {id:'ion-shoals',n:'Ion Shoals',g:4,x:9,y:2,r:.38,p:5,c:'#a3b2cc',k:'Rock field',art:'ion-shoals',t:'sky',rocks:1},
    {id:'crossing-rocks',n:'Crossing Rocks',g:4,x:4.9,y:8.6,r:.38,p:5,c:'#b39c88',k:'Rock field',art:'crossing-rocks',t:'sky',rocks:1},
    {id:'solara-belt',n:'Solara Belt',g:4,x:4.4,y:5.6,r:.46,p:4,c:'#d8cbb8',k:'Asteroid belt',art:'solara-belt',t:'sky',rocks:1,d:'Asteroids you can mine.'}
  ]
};
