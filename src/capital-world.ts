import {roomMap} from './expedition-world.ts';
import {ARCHIVE_EXIT} from './root-archive.ts';
import type {Building,RegionWorld} from './region-world.ts';
import type {Point} from './world.ts';

export const CAPITAL_MINT_DOOR={x:24,y:8};
export const CAPITAL_STAGE={arrived:33,magistrateDefeated:34,complete:35} as const;
export const CAPITAL_ENTRY={x:0,y:10};
export const CAPITAL_COURT={x:16,y:10};
export const CAPITAL_LYS={x:8,y:15};
export const CAPITAL_FIXTURES={
  'capital-rest':{x:7,y:16,label:'Approach the safehouse'},
  'capital-orders':{x:11,y:4,label:'Read the countersigned orders'},
  'capital-docket':{x:24,y:10,label:'Open the public docket'},
} as const;

const buildings:Building[]=[
  {x:4,y:6,w:3,d:3,h:7.1,roof:2,kind:'house'},
  {x:10,y:6,w:4,d:3,h:7.95,roof:2.1,kind:'hall'},
  {x:4,y:12,w:3,d:3,h:7.5,roof:2.25,kind:'house'},
  {x:10,y:12,w:4,d:4,h:8.25,roof:2.3,kind:'hall'},
];

export function capitalCovered({x}:Point){return x<=3||x>=CAPITAL_COURT.x;}

export const CAPITAL:RegionWorld={
  zone:'capital',outdoor:true,ceiling:5.2,
  spawn:{x:1,y:10},direction:0,entrances:[],buildings,
  residents:[{id:'lys-capital',name:'Lys',frame:3,...CAPITAL_LYS}],
  map:roomMap(26,19,[
    [0,10,5,1],[4,9,12,3],[8,5,2,5],[8,3,6,3],
    [8,11,2,5],[7,15,3,2],[15,10,4,1],[18,8,7,5],
  ]),
  passages:[
    {id:'capital-mint',...CAPITAL_MINT_DOOR,to:'mint',spawn:{x:0,y:8},direction:0,exitDirection:0,label:'Enter the Crown Mint'},
    {id:'capital-return',...CAPITAL_ENTRY,to:'rootarchive',spawn:{...ARCHIVE_EXIT},direction:2,exitDirection:2,label:'Return through the archive passage'},
  ],
  encounters:[
    {id:'capital-hound',x:6,y:10,kind:'hound',name:'Crown Hound',strength:2.35},
    {id:'capital-orders-guard',x:8,y:6,kind:'quill',strength:2.34},
    {id:'capital-lys-guard',x:8,y:13,kind:'moth',strength:2.18},
    {id:'capital-magistrate',x:19,y:10,kind:'magistrate',strength:2.65},
  ],
};
