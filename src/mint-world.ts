import {roomMap} from './expedition-world.ts';
import {CAPITAL_MINT_DOOR} from './capital-world.ts';
import type {RegionWorld} from './region-world.ts';
import type {Point} from './world.ts';

export const MINT_STAGE={arrived:36,assayerDefeated:37,complete:38} as const;
export const MINT_SKY_DOOR={x:24,y:6};
export const MINT_ENTRY={x:0,y:8};
export const MINT_GATES={public:{x:6,y:4},sealed:{x:6,y:12}} as const;
export const MINT_FIXTURES={
  'mint-merrin':{x:3,y:7,label:'Read Merrin’s note'},
  'mint-rest':{x:2,y:9,label:'Approach the watch room'},
  'mint-ledger':{x:14,y:14,label:'Read the wage ledger'},
  'mint-crucible':{x:24,y:8,label:'Release the crucible clamp'},
} as const;

export function mintGateLocked(verdict:'public'|'sealed'|undefined,{x,y}:Point){
  return x===6&&(y===MINT_GATES.public.y&&verdict!=='public'||y===MINT_GATES.sealed.y&&verdict!=='sealed');
}

export const MINT:RegionWorld={
  zone:'mint',outdoor:false,ceiling:5.2,spawn:{x:2,y:8},direction:0,
  buildings:[],entrances:[],residents:[],
  map:roomMap(27,18,[
    [0,8,6,1],[2,7,2,3],[5,4,1,9],[5,4,7,1],[5,12,7,1],
    [11,4,1,9],[11,8,9,1],[14,8,1,7],[13,13,3,3],[18,6,7,5],
  ]),
  passages:[
    {id:'mint-observatory',...MINT_SKY_DOOR,to:'observatory',spawn:{x:0,y:6},direction:0,exitDirection:0,label:'Climb to the royal observatory'},
    {id:'mint-return',...MINT_ENTRY,to:'capital',spawn:{...CAPITAL_MINT_DOOR},direction:2,exitDirection:2,label:'Return to the Crown Ward'},
  ],
  encounters:[
    {id:'mint-north',x:8,y:4,kind:'scarab',strength:2.33,tactic:'shell'},
    {id:'mint-south',x:8,y:12,kind:'scrip',strength:2.25},
    {id:'mint-feed',x:13,y:8,kind:'scrip',strength:2.4},
    {id:'mint-ledger-guard',x:14,y:12,kind:'scarab',strength:2.4,tactic:'shell'},
    {id:'mint-assayer',x:21,y:8,kind:'assayer',strength:2.75},
  ],
};
