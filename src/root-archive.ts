import {roomMap} from './expedition-world.ts';
import type {RegionWorld} from './region-world.ts';

export const ARCHIVE_STAGE={briefed:30,registrarDefeated:31,complete:32} as const;
export const GREYHAVEN_ARCHIVE={x:10,y:5};
export const MERIDIAN_TRAIL={x:4,y:9};
export const ARCHIVE_EXIT={x:28,y:10};
export const ARCHIVE_ENTRY={x:1,y:10};
export const ARCHIVE_SEALS={
  keep:{x:10,y:6},
  return:{x:10,y:14},
} as const;
export const ARCHIVE_FIXTURES={
  'archive-echo':{x:7,y:6,label:'Speak the oath at the listening door'},
  'archive-affidavit':{x:7,y:14,label:'Present the survivors’ testimony'},
  'archive-shelf':{x:17,y:16,label:'Read the original transfer list'},
  'archive-roll':{x:27,y:10,label:'Restore the living roll'},
} as const;
export const ARCHIVE_LAMPS=[
  {x:2.2,y:9.55},{x:7,y:5.56},{x:7,y:14.42},{x:14.2,y:9.55},
  {x:17.2,y:15.6},{x:20.9,y:11.42},{x:25.2,y:8.58},{x:28,y:11.41},
];
export const ROOT_ARCHIVE:RegionWorld={
  zone:'rootarchive',outdoor:false,ceiling:5.2,
  spawn:{x:2,y:10},direction:0,entrances:[],buildings:[],residents:[],
  map:roomMap(30,21,[
    [1,10,5,1],[4,6,1,9],[4,6,8,1],[4,14,8,1],
    [11,6,1,9],[11,10,5,1],[15,8,5,5],[17,12,1,5],
    [16,15,4,3],[19,10,7,1],[24,8,5,5],
  ]),
  passages:[
    {id:'archive-capital',...ARCHIVE_EXIT,to:'capital',spawn:{x:0,y:10},direction:0,exitDirection:0,label:'Follow the passage to the capital'},
    {id:'root-archive-return',...ARCHIVE_ENTRY,to:'village',spawn:{...GREYHAVEN_ARCHIVE},direction:1,exitDirection:2,label:'Climb to Greyhaven'},
  ],
  encounters:[
    {id:'archive-echo-guard',x:8,y:6,kind:'wraith',name:'Oath Listener',strength:2.13,tactic:'riposte'},
    {id:'archive-affidavit-guard',x:8,y:14,kind:'scavenger',name:'Seal Custodian',strength:2.29,tactic:'shell'},
    {id:'archive-index-guard',x:15,y:10,kind:'quill',name:'Unlisted Scrivener',strength:2.17},
    {id:'archive-shelf-guard',x:17,y:14,kind:'scavenger',name:'Rootbound Scrivener',strength:2.3,tactic:'shell'},
    {id:'archive-registrar',x:22,y:10,kind:'sentinel',name:'The Red Registrar',strength:2.62,tactic:'redaction'},
  ],
};
