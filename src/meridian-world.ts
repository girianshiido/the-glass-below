import {MERIDIAN_TRAIL} from './root-archive.ts';
import {roomMap} from './expedition-world.ts';
import type {RegionWorld} from './region-world.ts';
import type {Point} from './world.ts';

export const MERIDIAN_STAGE={arrived:26,aligned:27,echoDefeated:28,complete:29} as const;
export const WICKGLASS_LIFT={x:32,y:11};
export const MERIDIAN_LIFT={x:1,y:10};
export const MERIDIAN_THRESHOLD={x:12,y:10};
export const MERIDIAN_LYS={x:5,y:9};
export const MERIDIAN_LAMPS=[
  {x:12.58,y:9.55},{x:16.5,y:8.61},{x:18.3,y:11.42},
  {x:20.9,y:8.59},{x:23.1,y:11.42},{x:29.5,y:8.57},{x:31.15,y:11.43},
];

export const MERIDIAN_ORDER=['meridian-bronze','meridian-glass','meridian-stone'] as const;
export const MERIDIAN_FIXTURES={
  'meridian-rest':{x:5,y:11,label:'Rest at the watchfire'},
  'meridian-inscription':{x:8,y:10,label:'Read the keeper’s inscription'},
  'meridian-bronze':{x:7,y:16,label:'Strike the bronze resonator'},
  'meridian-glass':{x:8,y:4,label:'Strike the glass resonator'},
  'meridian-stone':{x:10,y:12,label:'Strike the stone resonator'},
  'meridian-tablet':{x:18,y:13,label:'Read the erased duty roster'},
  'meridian-memory':{x:31,y:10,label:'Touch the last mirror'},
} as const;

export function insideMeridian({x}:Point){return x>=MERIDIAN_THRESHOLD.x;}

export const MERIDIAN:RegionWorld={
  zone:'meridian',outdoor:true,ceiling:6.25,
  spawn:{x:2,y:10},direction:0,entrances:[],buildings:[],
  residents:[{id:'lys-meridian',name:'Lys',frame:3,...MERIDIAN_LYS}],
  map:roomMap(34,20,[
    [1,10,16,1],[4,9,4,3],[8,5,1,6],[7,3,3,3],
    [6,10,1,7],[6,15,4,3],[10,10,1,3],
    [16,8,7,5],[18,12,1,2],[22,9,3,3],[24,10,6,1],[28,8,5,5],
  ]),
  passages:[
    {id:'meridian-trail',...MERIDIAN_TRAIL,to:'village',spawn:{x:8,y:6},direction:0,exitDirection:3,label:'Follow the mountain path to Greyhaven'},
    {id:'meridian-return',...MERIDIAN_LIFT,to:'wickglass',spawn:{...WICKGLASS_LIFT},direction:2,exitDirection:2,label:'Take the lift back to Wickglass'},
  ],
  encounters:[
    {id:'meridian-bronze-guard',x:6,y:13,kind:'scavenger',name:'Patina Sentinel',strength:2.19,tactic:'shell'},
    {id:'meridian-glass-guard',x:8,y:6,kind:'wraith',name:'Glasswind Echo',strength:2.01,tactic:'riposte'},
    {id:'meridian-aperture',x:15,y:10,kind:'wraith',name:'Nightglass Watcher',strength:2.0},
    {id:'meridian-roster-guard',x:18,y:12,kind:'scavenger',name:'Oathbound Custodian',strength:2.18,tactic:'shell'},
    {id:'meridian-double',x:26,y:10,kind:'sentinel',name:'Kael’s Echo',strength:2.43,tactic:'mirror'},
  ],
};
