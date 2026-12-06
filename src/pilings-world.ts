import {PILINGS_LOCK} from './wickglass-world.ts';
import {roomMap} from './expedition-world.ts';
import type {RegionWorld} from './region-world.ts';
import type {Point} from './world.ts';

export const PILINGS_STAGE={arrived:18,reunited:19,guardianDefeated:20,complete:21} as const;
export const ARCHIVE_LANDING={x:31,y:3};
export const PILINGS_DOCK={x:1,y:11};
export const PILINGS_GATE={x:15,y:11};
export const PILINGS_LYS={x:6,y:10};
export const PILINGS_LAMPS=[
  {x:15.5,y:10.58},{x:17.2,y:9.55},{x:20.8,y:10.59},
  {x:23.1,y:6.62},{x:25.85,y:15.7},{x:28,y:10.56},{x:31.2,y:9.6},
];

export const PILINGS_FIXTURES={
  'pilings-camp':{x:5,y:12,label:'Approach the lantern camp'},
  northRatchet:{x:8,y:6,label:'Set the north counterweight'},
  southRatchet:{x:8,y:17,label:'Set the south counterweight'},
  'pilings-stock':{x:25,y:7,label:'Search the keeper’s supply chest'},
  'pilings-memory':{x:31,y:11,label:'Release the witness cylinder'},
} as const;

export function insidePilingsStation({x}:Point){return x>=PILINGS_GATE.x;}

export const PILINGS:RegionWorld={
  zone:'pilings',outdoor:true,ceiling:5.7,
  spawn:{x:2,y:11},direction:0,buildings:[],entrances:[],
  residents:[{id:'lys-pilings',name:'Lys',frame:3,...PILINGS_LYS}],
  map:roomMap(34,21,[
    [1,11,11,1],[4,10,5,3],[8,7,1,5],[6,5,5,3],
    [8,12,1,5],[6,16,5,3],[11,10,4,3],[14,11,3,1],
    [16,9,5,5],[20,11,3,1],[22,6,6,11],
    [27,11,4,1],[30,9,3,5],
  ]),
  passages:[
    {id:'wickglass-lock',...PILINGS_LOCK,to:'wickglass',spawn:{x:2,y:11},direction:0,exitDirection:0,label:'Take the lockboat to Wickglass'},
    {id:'pilings-return',...PILINGS_DOCK,to:'river',spawn:{x:ARCHIVE_LANDING.x,y:ARCHIVE_LANDING.y+1},direction:1,exitDirection:2,label:'Return by boat to the Weir Archive'},
  ],
  encounters:[
    {id:'pilings-north-guard',x:8,y:8,kind:'scavenger',name:'Chalkglass Carapace',strength:1.9,tactic:'shell'},
    {id:'pilings-south-guard',x:8,y:15,kind:'wraith',name:'Counterweight Wraith',strength:1.8},
    {id:'pilings-gantry',x:12,y:11,kind:'wraith',name:'Gantry Watcher',strength:1.85},
    {id:'pilings-strainer',x:18,y:11,kind:'scavenger',name:'Sill Crawler',strength:1.95},
    {id:'pilings-store-guard',x:25,y:8,kind:'scavenger',name:'Sluice Carapace',strength:2,tactic:'shell'},
    {id:'pilings-warden',x:29,y:11,kind:'sentinel',name:'The Undertow Warden',strength:2.12,tactic:'undertow'},
  ],
};
