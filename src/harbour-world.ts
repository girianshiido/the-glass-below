import {roomMap} from './expedition-world.ts';
import type {RegionWorld} from './region-world.ts';
import type {Point} from './world.ts';

export const HARBOUR_STAGE={arrived:48,lit:49,clear:50,home:51,complete:52} as const;
export type Beacon='west'|'east';
export const COURT_QUAY={x:25,y:7};
export const HARBOUR_ENTRY={x:12,y:0};
export const HARBOUR_BOOM={x:12,y:16};
export const BEACON_OFFSET=2.36;
export const LANDING={x:12,y:22};
export const HOME_GATE={x:10,y:15};
export const HARBOUR_FIXTURES={
  'harbour-rest':{x:11,y:8,label:'Enter the watch hut'},
  'harbour-west':{x:2,y:14,label:'West beacon'},
  'harbour-east':{x:22,y:14,label:'East beacon'},
  'harbour-wreck':{x:23,y:7,label:'Search the wreck'},
} as const;

export function beyondBoom({x,y}:Point){return x===12&&y>=HARBOUR_BOOM.y;}
export function beaconLit(side:Beacon,first:Beacon|undefined,stage:number){
  return stage>=HARBOUR_STAGE.lit||first===side;
}

export const HARBOUR:RegionWorld={
  zone:'harbour',outdoor:true,ceiling:4,spawn:{x:12,y:7},direction:1,
  buildings:[],entrances:[],residents:[],
  map:roomMap(25,24,[
    [12,0,1,8],[10,7,5,3],[5,9,15,1],
    // Two breakwaters and an outer catwalk around the basin.
    [5,9,1,4],[2,12,4,1],[1,13,3,3],[19,9,1,4],[19,12,4,1],[21,13,3,3],
    [4,14,17,1],[12,10,1,13],[19,7,5,1],[19,8,1,1],
  ]),
  passages:[
    {id:'harbour-court',...HARBOUR_ENTRY,to:'assize',spawn:COURT_QUAY,direction:3,exitDirection:3,label:'Return to the hearing chamber'},
    {id:'harbour-home',...LANDING,to:'village',spawn:HOME_GATE,direction:3,exitDirection:1,label:'Sail to Greyhaven'},
  ],
  encounters:[
    {id:'harbour-west-pier',x:7,y:9,kind:'reef',strength:2.86},
    {id:'harbour-west-steps',x:4,y:12,kind:'veil',strength:2.91},
    {id:'harbour-east-pier',x:17,y:9,kind:'veil',strength:2.86},
    {id:'harbour-east-steps',x:20,y:12,kind:'reef',strength:2.91},
    {id:'harbour-salvage',x:21,y:7,kind:'veil',strength:3.12},
    {id:'harbour-west-span',x:7,y:14,kind:'reef',strength:2.98},
    {id:'harbour-east-span',x:17,y:14,kind:'veil',strength:2.98},
    {id:'harbour-centre',x:12,y:12,kind:'reef',strength:2.9},
    {id:'harbour-wyrm',x:12,y:19,kind:'wyrm',strength:3.14},
  ],
};
