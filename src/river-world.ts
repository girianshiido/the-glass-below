import {ARCHIVE_LANDING} from './pilings-world.ts';
import {roomMap} from './expedition-world.ts';
import type {RegionWorld} from './region-world.ts';
import type {Point} from './world.ts';

export const RIVER_STAGE={gateOpen:15,keeperDefeated:16,complete:17} as const;
export const SALTREACH_FERRY={x:22,y:11};
export const RIVER_FERRY={x:1,y:12};
export const RIVER_GATE={x:17,y:6};
export const RIVER_LEVER={x:8,y:3};
export const RIVER_LETTERS={x:13,y:12};
export const RIVER_REGISTER={x:31,y:6};
export const RIVER_LAMPS=[
  {x:17.85,y:5.59},{x:19.9,y:4.54},{x:23,y:7.43},{x:26,y:2.55},{x:26,y:11.45},{x:30.95,y:5.61},
];

export const RIVER_FIXTURES={
  'open-river-gate':{...RIVER_LEVER,label:'Lift the archive grille'},
  'river-letters':{...RIVER_LETTERS,label:'Search the stranded mail chest'},
  'river-register':{...RIVER_REGISTER,label:'Read the register of names'},
} as const;

export function insideRiverArchive({x}:Point){return x>=RIVER_GATE.x;}

export const RIVER:RegionWorld={
  zone:'river',outdoor:true,ceiling:4.9,
  spawn:{x:2,y:12},direction:0,buildings:[],residents:[],entrances:[],
  map:roomMap(33,16,[
    [1,12,5,1],[5,9,1,4],[5,9,4,1],[8,4,1,6],[6,2,4,3],
    [8,6,9,1],[11,7,1,5],[11,11,4,3],[16,6,4,1],
    [19,4,4,5],[22,5,3,3],[24,2,5,3],[24,8,5,4],
    [28,4,1,5],[28,6,3,1],[30,5,2,3],[31,3,1,3],
  ]),
  passages:[
    {id:'pilings-ferry',...ARCHIVE_LANDING,to:'pilings',spawn:{x:2,y:11},direction:0,exitDirection:3,label:'Take the canal skiff to the White Pilings'},
    {id:'return-ferry',...RIVER_FERRY,to:'estuary',spawn:SALTREACH_FERRY,direction:2,exitDirection:2,label:'Take the ferry back to Saltreach'},
  ],
  encounters:[
    {id:'river-towpath',x:5,y:9,kind:'scavenger',name:'Reedglass Crawler',strength:1.8},
    {id:'river-sluice',x:8,y:5,kind:'wraith',name:'Drowned Locktender',strength:1.69},
    {id:'river-mail',x:12,y:11,kind:'scavenger',name:'Mudglass Carapace',strength:1.85,tactic:'shell'},
    {id:'river-vestibule',x:21,y:6,kind:'scavenger',name:'Chainbound Porter',strength:2,tactic:'shell'},
    {id:'river-index',x:26,y:3,kind:'wraith',name:'Pale Indexer',strength:1.75,tactic:'riposte'},
    {id:'river-drain',x:26,y:9,kind:'wraith',name:'Silt Wraith',strength:1.6},
    {id:'river-keeper',x:29,y:6,kind:'sentinel',name:'The Keeper of Names',strength:1.78,tactic:'riposte'},
  ],
};
