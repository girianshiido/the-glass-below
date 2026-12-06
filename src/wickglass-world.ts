import {WICKGLASS_LIFT} from './meridian-world.ts';
import {roomMap} from './expedition-world.ts';
import type {Point} from './world.ts';
import type {RegionWorld} from './region-world.ts';

export const WICKGLASS_STAGE={arrived:22,witness:23,wardenDefeated:24,complete:25} as const;
export const PILINGS_LOCK={x:32,y:11};
export const WICKGLASS_DOCK={x:1,y:11};
export const WICKGLASS_MERRIN={x:7,y:10};
export const WICKGLASS_ENTRIES={
  north:{x:15,y:7},
  south:{x:15,y:15},
} as const;
export const WICKGLASS_FIXTURES={
  'wickglass-rest':{x:5,y:12,label:'Rest at the watch shelter'},
  'wickglass-ledger':{x:12,y:5,label:'Read the night register'},
  'wickglass-sluice':{x:13,y:17,label:'Release the service sluice'},
  'wickglass-names':{x:31,y:11,label:'Return the stolen names'},
} as const;
export const WICKGLASS_LAMPS=[
  {x:15.5,y:6.6},{x:15.5,y:15.4},{x:19.4,y:9},
  {x:21,y:9.6},{x:24,y:12.4},{x:28,y:10.58},{x:30.3,y:9.59},
];

export function insideWickglassFoundry({x}:Point){return x>=WICKGLASS_ENTRIES.north.x;}

export const WICKGLASS:RegionWorld={
  zone:'wickglass',outdoor:true,ceiling:6,
  spawn:{x:2,y:11},direction:0,entrances:[],
  residents:[{id:'merrin',name:'Merrin',...WICKGLASS_MERRIN}],
  buildings:[
    {x:4,y:7,w:3,d:2,h:3.85,roof:1.55,kind:'house'},
    {x:4,y:14,w:4,d:2,h:3.18,roof:1.25,kind:'house'},
    {x:11,y:2,w:3,d:2,h:3.67,roof:1.42,kind:'house'},
  ],
  map:roomMap(34,20,[
    [1,11,10,1],[4,9,5,5],[10,7,1,9],
    [10,4,4,3],[10,7,10,1],[10,15,10,1],[12,16,3,3],
    [19,7,1,9],[19,10,7,3],[25,11,5,1],[29,9,4,5],
  ]),
  passages:[
    {id:'meridian-lift',...WICKGLASS_LIFT,to:'meridian',spawn:{x:2,y:10},direction:0,exitDirection:0,label:'Take the service lift to the Bell Meridian'},
    {id:'wickglass-return',...WICKGLASS_DOCK,to:'pilings',spawn:{...PILINGS_LOCK},direction:2,exitDirection:2,label:'Take the lockboat back to White Pilings'},
  ],
  encounters:[
    {id:'wickglass-register-guard',x:10,y:6,kind:'scavenger',name:'Sealbound Porter',strength:2.12,tactic:'shell'},
    {id:'wickglass-sluice-guard',x:12,y:16,kind:'wraith',name:'Sluice Bailiff',strength:1.9,tactic:'riposte'},
    {id:'wickglass-north-guard',x:17,y:7,kind:'wraith',name:'Procession Shade',strength:1.98},
    {id:'wickglass-south-guard',x:17,y:15,kind:'scavenger',name:'Furnace Crawler',strength:2.06},
    {id:'wickglass-cinder-guard',x:23,y:11,kind:'scavenger',name:'Cinder Carapace',strength:2.14,tactic:'shell'},
    {id:'wickglass-cantor',x:27,y:11,kind:'sentinel',name:'The Hollow Cantor',strength:2.35,tactic:'recital'},
  ],
};
