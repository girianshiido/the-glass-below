import {COURT_QUAY,HARBOUR_ENTRY} from './harbour-world.ts';
import {roomMap} from './expedition-world.ts';
import {WEST_ASSIZE_DOOR} from './west-weir.ts';
import type {RegionWorld} from './region-world.ts';
import type {Point} from './world.ts';

export const ASSIZE_STAGE={arrived:45,marshalDefeated:46,complete:47} as const;
export const ASSIZE_ENTRY={x:0,y:4};
export const ASSIZE_GATES={record:{x:7,y:1},private:{x:7,y:9}} as const;
export const ASSIZE_FIXTURES={
  'assize-rest':{x:3,y:5,label:'Approach the refuge'},
  'assize-cord':{x:15,y:12,label:'Disconnect the bell’s auxiliary cord'},
  'assize-order':{x:27,y:4,label:'Lift the emergency order'},
} as const;

export function assizeGateLocked(ending:'record'|'private'|undefined,{x,y}:Point){
  return x===ASSIZE_GATES.record.x&&(
    y===ASSIZE_GATES.record.y&&ending!=='record'||y===ASSIZE_GATES.private.y&&ending!=='private');
}

export function assizeTerrace({x,y}:Point){
  return x>=5&&x<=13&&y<=2;
}

export const ASSIZE:RegionWorld={
  zone:'assize',outdoor:true,ceiling:5.2,spawn:{x:1,y:4},direction:0,
  buildings:[],entrances:[],residents:[{id:'assize-lys',name:'Lys',frame:3,x:3,y:3}],
  map:roomMap(29,15,[
    [0,4,6,1],[2,3,3,3],[5,1,1,9],[5,1,9,1],[9,2,5,1],[5,9,9,1],
    [13,2,1,8],[13,4,8,1],[15,4,1,9],[14,11,3,3],[20,1,8,7],
  ]),
  passages:[
    {id:'court-quay',...COURT_QUAY,to:'harbour',spawn:HARBOUR_ENTRY,direction:1,exitDirection:1,label:'Walk down to the harbour'},
    {id:'assize-return',...ASSIZE_ENTRY,to:'westweir',spawn:{...WEST_ASSIZE_DOOR},direction:2,exitDirection:2,label:'Return to the West Weir'},
  ],
  encounters:[
    {id:'assize-balcony',x:10,y:1,kind:'kite',strength:2.73},
    {id:'assize-service',x:10,y:9,kind:'effigy',strength:2.67},
    {id:'assize-cord-guard',x:15,y:8,kind:'effigy',strength:2.81},
    {id:'assize-outer-clerk',x:18,y:4,kind:'kite',strength:2.83},
    {id:'assize-marshal',x:23,y:4,kind:'marshal',strength:3.05},
  ],
};
