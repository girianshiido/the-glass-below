import {roomMap} from './expedition-world.ts';
import {MINT_SKY_DOOR} from './mint-world.ts';
import type {RegionWorld} from './region-world.ts';
import type {Point} from './world.ts';

export const SKY_STAGE={arrived:39,astronomerDefeated:40,complete:41} as const;
export const SKY_WEIR_DOOR={x:26,y:4};
export const SKY_ENTRY={x:0,y:6};
export const SKY_DOME={x:16,y:6};
export const SKY_FIXTURES={
  'sky-log':{x:3,y:7,label:'Read the keeper’s log'},
  'sky-rest':{x:3,y:5,label:'Approach the shelter'},
  'sky-lens':{x:11,y:2,label:'Set the transit lens'},
  'sky-contract':{x:12,y:12,label:'Read the sealed contract'},
  'sky-release':{x:26,y:6,label:'Release the borrowed years'},
} as const;

export function observatoryTerrace({x}:Point){return x>=4&&x<SKY_DOME.x;}

export const OBSERVATORY:RegionWorld={
  zone:'observatory',outdoor:true,ceiling:5.2,spawn:{x:1,y:6},direction:0,
  buildings:[],entrances:[],residents:[],
  map:roomMap(28,16,[
    [0,6,6,1],[2,5,2,3],[4,5,11,3],[8,3,1,3],[8,1,5,3],
    [11,7,1,5],[10,11,5,3],[14,6,7,1],[19,4,8,5],
  ]),
  passages:[
    {id:'sky-west',...SKY_WEIR_DOOR,to:'westweir',spawn:{x:0,y:4},direction:0,exitDirection:0,label:'Follow the conduit to the West Weir'},
    {id:'sky-return',...SKY_ENTRY,to:'mint',spawn:{...MINT_SKY_DOOR},direction:2,exitDirection:2,label:'Return to the Crown Mint'},
  ],
  encounters:[
    {id:'sky-hound',x:8,y:4,kind:'crescent',strength:2.46},
    {id:'sky-eye',x:13,y:6,kind:'armillary',strength:2.5},
    {id:'sky-contract-guard',x:11,y:10,kind:'scrip',strength:2.49},
    {id:'sky-inner-eye',x:18,y:6,kind:'armillary',strength:2.58},
    {id:'sky-astronomer',x:22,y:6,kind:'astronomer',strength:2.85},
  ],
};
