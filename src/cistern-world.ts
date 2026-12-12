import {roomMap} from './expedition-world.ts';
import type {RegionWorld} from './region-world.ts';
import type {Point} from './world.ts';

export const CISTERN_STAGE={arrived:53,answered:54,quiet:55,rescued:56,complete:57} as const;
export const FOUNTAIN_HATCH={x:10,y:9};
export const CISTERN_STAIR={x:12,y:23};
export const PIVOT={x:12,y:12};
export const BRIDGE_SECONDS=.85;
export const CISTERN_FIXTURES={
  'cistern-bridge':{...PIVOT,label:'Turn the bridge'},
  'cistern-recall':{x:12,y:16,label:'Recall the bridge'},
  'cistern-book':{x:22,y:7,label:'Read the pump log'},
  'cistern-pipes':{x:2,y:7,label:'Listen to the pipes'},
  'cistern-felt':{x:3,y:18,label:'Inspect the damper'},
  'cistern-iva':{x:12,y:1,label:'Open the air lock'},
} as const;
export const CISTERN_LIGHTS=[
  [12.4,21],[11.6,17],[12.4,15.7],[11.6,8.3],[8.3,12.4],[15.7,11.6],
  [5,11.6],[2.4,8],[3.4,17],[19,12.4],[21.6,7],[12.4,6],[10.6,2],[13.4,2],
] as const;
export function inBasin({x,y}:Point){return Math.max(Math.abs(x-PIVOT.x),Math.abs(y-PIVOT.y))<=3;}
export function overWater(p:Point,crosswise=false){
  return inBasin(p)&&(crosswise?p.y!==PIVOT.y:p.x!==PIVOT.x);
}
export function behindOrganGate({x,y}:Point){return y<=7&&Math.abs(x-PIVOT.x)<=2;}

// The two surviving work crews used different calls, with the same seven-beat rule.
export function pipeSignal(first?:'west'|'east'){
  return first==='west'?{call:5,replies:[5,2,3]}:{call:3,replies:[2,3,4]};
}

export const CISTERN:RegionWorld={
  zone:'cistern',outdoor:false,ceiling:5.8,spawn:{...CISTERN_STAIR},direction:3,
  buildings:[],entrances:[],residents:[],
  map:roomMap(25,25,[
    [12,5,1,19],[9,12,7,1],[11,20,3,3],
    [2,12,7,1],[2,9,1,4],[2,9,4,1],[5,7,1,3],[1,6,4,3],[4,7,2,1],
    [6,12,1,5],[3,16,4,1],[2,17,3,3],[3,16,1,2],
    [16,12,6,1],[21,10,1,3],[18,10,4,1],[18,7,1,4],[18,7,5,1],[21,6,3,3],
    [10,1,5,4],
  ]),
  passages:[
    {id:'cistern-up',...CISTERN_STAIR,to:'village',spawn:FOUNTAIN_HATCH,direction:1,exitDirection:1,label:'Climb to Greyhaven'},
  ],
  encounters:[
    {id:'cistern-stair',x:12,y:18,kind:'bat',strength:3.05},
    {id:'cistern-east',x:19,y:12,kind:'snail',strength:3.1,tactic:'shell'},
    {id:'cistern-bend',x:18,y:9,kind:'bat',strength:3.14},
    {id:'cistern-log',x:20,y:7,kind:'snail',strength:3.15,tactic:'shell'},
    {id:'cistern-west',x:4,y:12,kind:'bat',strength:3.16},
    {id:'cistern-gallery',x:4,y:9,kind:'snail',strength:3.18,tactic:'shell'},
    {id:'cistern-damper',x:6,y:15,kind:'bat',strength:3.25},
    {id:'cistern-guard',x:12,y:7,kind:'snail',strength:3.22,tactic:'shell'},
    {id:'cistern-choir',x:12,y:4,kind:'choir',strength:3.28},
  ],
};
