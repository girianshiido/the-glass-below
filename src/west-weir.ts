import {roomMap} from './expedition-world.ts';
import {SKY_WEIR_DOOR} from './observatory-world.ts';
import type {RegionWorld} from './region-world.ts';
import type {Point} from './world.ts';

export const WEST_STAGE={arrived:42,regentDefeated:43,complete:44} as const;
export const WEST_ASSIZE_DOOR={x:27,y:3};
export const WEST_ENTRY={x:0,y:4};
export const WEST_FLOOD_GATE={x:12,y:4};
export const WEST_FIXTURES={
  'west-merrin':{x:3,y:3,label:'Read Merrin’s account'},
  'west-rest':{x:3,y:5,label:'Approach the pump shelter'},
  'west-drain':{x:8,y:2,label:'Drain the lower gallery'},
  'west-covenant':{x:16,y:10,label:'Read the original covenant'},
  'west-release':{x:27,y:4,label:'Open the final register'},
} as const;

export function westFlooded({x}:Point){return x>=WEST_FLOOD_GATE.x;}

export const WEST_WEIR:RegionWorld={
  zone:'westweir',outdoor:false,ceiling:5.2,spawn:{x:1,y:4},direction:0,
  buildings:[],entrances:[],residents:[],
  map:roomMap(29,14,[
    [0,4,18,1],[2,3,3,3],[7,2,3,3],[16,3,4,3],[17,5,1,6],
    [15,9,5,3],[19,4,5,1],[22,2,6,6],
  ]),
  passages:[
    {id:'west-assize',...WEST_ASSIZE_DOOR,to:'assize',spawn:{x:0,y:4},direction:0,exitDirection:0,label:'Take the court stair to the Last Assize'},
    {id:'west-return',...WEST_ENTRY,to:'observatory',spawn:{...SKY_WEIR_DOOR},direction:2,exitDirection:2,label:'Return to the Royal Observatory'},
  ],
  encounters:[
    {id:'west-pump-guard',x:8,y:3,kind:'lamprey',strength:2.55},
    {id:'west-gate-guard',x:14,y:4,kind:'shellback',strength:2.64,tactic:'shell'},
    {id:'west-covenant-guard',x:17,y:8,kind:'lamprey',strength:2.66},
    {id:'west-regent',x:24,y:4,kind:'regent',strength:2.95},
  ],
};
