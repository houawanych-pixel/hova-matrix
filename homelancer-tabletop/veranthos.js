// The Veranthos board: Unity's capital system, Galaxy F4. Every place is where the digital game has it (system builder, v13.576), in its own map squares: x 1 = A ... 11, y 1 ... 11.
// Lore, from the owner's rulebook and the digital game: Unity stands for law, order and diplomacy, and rules from here. Commander Voss leads. The Liberators are their allies, the Imperium is their rival (Galaxy Bible, December 2026 update, which replaced the older Unity and Orion pair) and watches from a hidden post in the nebula.
window.VERANTHOS = {
  id: 'veranthos', name: 'Veranthos', where: 'Galaxy F4, Unity’s capital system', board: 'veranthos-3600',
  lore: 'Veranthos is Unity’s capital system. Unity stands for law, order and diplomacy, and Commander Voss leads it from here. The Liberators are allies and keep a relay station. The Imperium is the rival, and has a post hidden near Veranthos Prime, watching the lanes. Orion pilots have no home here.',
  lanes: [['concord','customs-station'],['customs-station','senate-station'],['customs-station','veranthos-prime'],['senate-station','bastion'],['bastion','east-choke-point'],['east-choke-point','gate-outcast-belt'],['gate-solara','summit-turnoff'],['summit-turnoff','senate-station'],['summit-turnoff','summit-station'],['senate-station','fleet-hq'],['fleet-hq','south-choke-point'],['south-choke-point','gate-heart'],['gate-rimgate','south-choke-point'],['gate-federis','east-choke-point'],['east-choke-point','relay-turnoff'],['relay-turnoff','gate-dark-nursery'],['relay-turnoff','liberator-relay'],['gate-outcast-belt','liberator-relay'],['liberator-relay','gate-dark-nursery'],['gate-dark-nursery','gate-heart'],['gate-rimgate','concord']],
  groups: ['Stations','Worlds','Gates','Trade lanes','Clouds and rocks'],
  places: [
    {id:'senate-station',n:'Senate Station',g:0,x:6,y:6,r:.6,p:1,k:'Unity capital station',d:'The seat of Unity’s Senate, and the biggest station in the system.'},
    {id:'fleet-hq',n:'Fleet Headquarters',g:0,x:6,y:7.62,r:.32,p:2,k:'Unity station'},
    {id:'summit-station',n:'Diplomatic Summit Station',g:0,x:6.96,y:4.61,r:.32,p:3,k:'Unity station, no docking'},
    {id:'customs-station',n:'Customs Station',g:0,x:4.19,y:6,r:.32,p:3,k:'Unity station'},
    {id:'liberator-relay',n:'Liberator Relay',g:0,x:9.53,y:7.34,r:.32,p:2,k:'Liberator station, ally',d:'Unity’s allies trade, repair and pass word here.'},
    {id:'veranthos-prime',n:'Veranthos Prime',g:1,x:3.99,y:4.35,r:.3,p:1,k:'Large city world'},
    {id:'concord',n:'Concord',g:1,x:2.61,y:6.58,r:.22,p:3,k:'Medium ice world'},
    {id:'bastion',n:'Bastion',g:1,x:7.71,y:6,r:.15,p:3,k:'Small desert world'},
    {id:'veranthos-star',n:'Veranthos Star',g:1,x:2.25,y:2.71,r:.3,p:2,k:'Star'},
    {id:'gate-solara',n:'Solara Jump Gate',g:2,x:6,y:2.95,r:.26,p:2,k:'Jump gate'},
    {id:'gate-federis',n:'Federis Jump Gate',g:2,x:8.72,y:3.68,r:.26,p:3,k:'Jump gate'},
    {id:'gate-rimgate',n:'Rimgate Jump Gate',g:2,x:3.55,y:8.52,r:.26,p:3,k:'Jump gate'},
    {id:'gate-heart',n:'Heart Jump Gate',g:2,x:6,y:9.22,r:.26,p:3,k:'Jump gate'},
    {id:'gate-outcast-belt',n:'Outcast Belt Jump Gate',g:2,x:9.44,y:6,r:.26,p:3,k:'Jump gate'},
    {id:'gate-dark-nursery',n:'Dark Nursery Jump Gate',g:2,x:8.72,y:8.31,r:.26,p:3,k:'Jump gate'},
    {id:'east-choke-point',n:'East Choke Point',g:3,x:8.72,y:6,r:.07,p:5,k:'Lane junction'},
    {id:'south-choke-point',n:'South Choke Point',g:3,x:6,y:8.52,r:.07,p:5,k:'Lane junction'},
    {id:'summit-turnoff',n:'Summit Turnoff',g:3,x:6,y:4.61,r:.07,p:5,k:'Lane junction'},
    {id:'relay-turnoff',n:'Relay Turnoff',g:3,x:8.72,y:7.34,r:.07,p:5,k:'Lane junction'},
    {id:'veranthos-reach',n:'Veranthos Reach',g:4,x:8.07,y:2.4,r:.79,p:3,k:'Nebula',cloud:1},
    {id:'ver-haze',n:'Veranthos Haze',g:4,x:2.82,y:6.84,r:.44,p:5,k:'Nebula',cloud:1},
    {id:'ver-mists',n:'Veranthos Mists',g:4,x:7.78,y:8.31,r:.45,p:4,k:'Nebula',cloud:1},
    {id:'ver-veil',n:'Veranthos Veil',g:4,x:2.43,y:4.49,r:.38,p:4,k:'Nebula',cloud:1},
    {id:'ver-haze-2',n:'Veranthos Haze',g:4,x:7.26,y:7.46,r:.38,p:5,k:'Nebula',cloud:1},
    {id:'ver-rubble',n:'Veranthos Rubble',g:4,x:8.07,y:2.4,r:.38,p:5,k:'Rock field',rocks:1},
    {id:'ver-shards',n:'Veranthos Shards',g:4,x:2.66,y:3.73,r:.38,p:4,k:'Rock field',rocks:1},
    {id:'ver-belt',n:'Veranthos Belt',g:4,x:2.23,y:9.32,r:.36,p:4,k:'Asteroid belt',rocks:1},
    {id:'ver-watch-post',n:'Imperium Watch Post',g:0,x:4.76,y:4.11,r:.26,p:6,k:'Hidden Imperium station',secret:1}
  ]
};
if (typeof module !== 'undefined') module.exports = window.VERANTHOS;
