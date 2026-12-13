// Lantern Cove — every number, species, spot and price in one place.
export const W = 1280, H = 720;
export const SURFACE = 404;          // waterline; below it the cove is a cutaway
export const DECK = 378;             // pier deck height (angler's feet)
export const ANGLER_X = 308;
export const DAY_SECONDS = 150;      // one dusk, sunset to lantern-light

// Fish species: shape family, painted colours, weight range, coin value per kg,
// rarity stars and how hard it fights on the line (surge strength).
export const SPECIES = [
  { id:'perch',   name:'Sun Perch',        shape:'perch',   stars:1, kg:[0.3,1.4],  coins:14, fight:0.55,
    body:'#e8a13c', belly:'#f7d98b', fin:'#c96a2b', stripe:'#8a4d1d', pattern:'bars' },
  { id:'trout',   name:'Brook Trout',      shape:'trout',   stars:2, kg:[0.6,2.6],  coins:22, fight:0.8,
    body:'#5f8f6a', belly:'#e8e3c8', fin:'#3f6b4c', stripe:'#d96a4a', pattern:'spots' },
  { id:'koi',     name:'Ember Koi',        shape:'koi',     stars:3, kg:[1.0,4.2],  coins:34, fight:1.0,
    body:'#f2ede2', belly:'#ffffff', fin:'#e8b04b', stripe:'#e2543a', pattern:'patches' },
  { id:'pike',    name:'Moon Pike',        shape:'pike',    stars:3, kg:[1.4,5.5],  coins:38, fight:1.25,
    body:'#7d9bb3', belly:'#dfe9ee', fin:'#4d6f88', stripe:'#eaf4f8', pattern:'moons' },
  { id:'catfish', name:'Whisker Catfish',  shape:'catfish', stars:4, kg:[2.5,9.0],  coins:46, fight:1.5,
    body:'#5a5f8a', belly:'#b9bcd6', fin:'#3c4066', stripe:'#2e3252', pattern:'mottle' },
  { id:'golden',  name:'Golden Lanternfish', shape:'koi',   stars:5, kg:[1.8,3.6],  coins:160, fight:1.7,
    body:'#ffd94d', belly:'#fff3b0', fin:'#f59e0b', stripe:'#fff7cc', pattern:'glow' },
];
export const speciesById = (id) => SPECIES.find(s => s.id === id);

// Three spots along the pier. Farther spots hold rarer fish but the cast
// must land in the marked water and the fight is longer.
export const SPOTS = [
  { id:'shallows', name:'Pier Shallows', key:'1', zone:[560,720],  power:[2,30],  depth:0.25, rare:0.0,
    note:'Perch & trout, easy casts' },
  { id:'deep',     name:'Lantern Deep',  key:'2', zone:[720,880],  power:[32,62], depth:0.55, rare:0.35,
    note:'Koi & pike under the light' },
  { id:'rocks',    name:'Lighthouse Rocks', key:'3', zone:[880,990], power:[64,88], depth:0.85, rare:0.7,
    note:'Catfish — and something golden' },
];

// Shop stock. Rods widen the tension green zone and reel faster; bait
// shortens the wait and pulls rarer fish to the bobber.
export const RODS = [
  { id:'bamboo', name:'Bamboo Rod',      price:0,   green:26, reel:1.0,  note:'Grandad\u2019s old faithful' },
  { id:'carbon', name:'Carbon Rod',      price:120, green:34, reel:1.25, note:'Wider green zone, fast reel' },
  { id:'lantern',name:'Lanternwood Rod', price:320, green:44, reel:1.55, note:'Forgiving line, swift reel' },
];
export const BAITS = [
  { id:'worm',  name:'Garden Worms',  price:0,   wait:1.0,  rare:0.0,  note:'Honest, wriggly, free' },
  { id:'shrimp',name:'Glow Shrimp',   price:90,  wait:0.65, rare:0.25, note:'Bites sooner, rarer fish' },
  { id:'lure',  name:'Golden Lure',   price:260, wait:0.45, rare:0.55, note:'The cove cannot resist it' },
];

export const PALETTE = {
  ink:'#1c1430', cream:'#fff6e3', gold:'#ffc94d', amber:'#f59e0b',
  panel:'rgba(24,17,48,0.82)', panelEdge:'rgba(255,201,77,0.55)',
  teal:'#2dd4bf', red:'#fb7185', green:'#4ade80',
};
