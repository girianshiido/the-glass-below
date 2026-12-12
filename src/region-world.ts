import {CISTERN,CISTERN_FIXTURES,CISTERN_STAGE,CISTERN_STAIR,FOUNTAIN_HATCH,behindOrganGate,overWater,inBasin,BRIDGE_SECONDS} from './cistern-world.ts';
import {HARBOUR,HARBOUR_ENTRY,HARBOUR_STAGE,HARBOUR_FIXTURES,COURT_QUAY,HOME_GATE,LANDING,beyondBoom} from './harbour-world.ts';
import {ASSIZE,ASSIZE_ENTRY,ASSIZE_FIXTURES,ASSIZE_STAGE,assizeGateLocked} from './assize-world.ts';
import {WEST_WEIR,WEST_ASSIZE_DOOR,WEST_ENTRY,WEST_FIXTURES,WEST_STAGE,westFlooded} from './west-weir.ts';
import {OBSERVATORY,SKY_DOME,SKY_ENTRY,SKY_FIXTURES,SKY_STAGE,SKY_WEIR_DOOR} from './observatory-world.ts';
import {MINT,MINT_ENTRY,MINT_FIXTURES,MINT_SKY_DOOR,MINT_STAGE,mintGateLocked} from './mint-world.ts';
import {CAPITAL,CAPITAL_COURT,CAPITAL_ENTRY,CAPITAL_FIXTURES,CAPITAL_MINT_DOOR,CAPITAL_STAGE} from './capital-world.ts';
import {ANNEALING,WAREHOUSE,ANNEALING_DOOR,ANNEALING_RETURN,ANNEALING_SERVICE,SERVICE_DOOR,BELL_BARRIER,EXPEDITION_FIXTURES} from './expedition-world.ts';
import {burnersLit,cryptAccess,keeperAccess,lowWater,isFloatingWalkway,pilingsGateOpen,wickglassEntryLocked,archiveSealLocked} from './expedition-state.ts';
import {ESTUARY_STAGE,ESTUARY,LOCKWORKS,ROAD_TO_ESTUARY,COASTAL_GATE,COASTAL_BRIDGE_TILES,ESTUARY_LINK,SLUICE_WHEEL,MOORING,TIDE_GATE} from './estuary-world.ts';
import {RIVER,RIVER_STAGE,RIVER_FIXTURES,insideRiverArchive} from './river-world.ts';
import {PILINGS,PILINGS_STAGE,PILINGS_FIXTURES,insidePilingsStation} from './pilings-world.ts';
import {WICKGLASS,WICKGLASS_STAGE,WICKGLASS_FIXTURES} from './wickglass-world.ts';
import {MERIDIAN,MERIDIAN_STAGE,MERIDIAN_FIXTURES,MERIDIAN_ORDER,insideMeridian} from './meridian-world.ts';
import {ARCHIVE_ENTRY,ARCHIVE_EXIT,ARCHIVE_FIXTURES,ARCHIVE_STAGE,GREYHAVEN_ARCHIVE,ROOT_ARCHIVE} from './root-archive.ts';
import type {Zone} from './campaign.ts';
import type {Game} from './engine.ts';
import {MAP as OLD_MAP,ENCOUNTERS as OLD_ENCOUNTERS,DIRECTIONS,GATE,same} from './world.ts';
import type {Point,EncounterDef} from './world.ts';
export interface Building{x:number;y:number;w:number;d:number;h:number;roof:number;kind:'inn'|'shop'|'house'|'hall'|'factory'|'tower'}
export interface Entrance extends Point{id:'inn'|'shop'|'neris';direction:number}
export interface Resident extends Point{id:'elara'|'inn'|'shop'|'lys'|'lys-pilings'|'merrin'|'lys-meridian'|'lys-capital'|'assize-lys';name:string;frame?:number}
export interface Passage extends Point{id:string;to:Zone;spawn:Point;direction:number;label:string;exitDirection?:number}
export interface RegionWorld{zone:Zone;map:string[];spawn:Point;direction:number;buildings:Building[];residents:Resident[];entrances:Entrance[];passages:Passage[];encounters:EncounterDef[];ceiling:number;outdoor:boolean}
const open=(w:number,h:number)=>Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x===0||y===0||x===w-1||y===h-1?'#':'.'));
const rect=(m:string[][],x:number,y:number,w:number,h:number,c='#')=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)m[j][i]=c;};
const village=open(21,17),road=Array.from({length:21},()=>Array(25).fill('#')),works=open(23,19);
const buildings:Building[]=[{x:3,y:5,w:3,d:3,h:4.7,roof:1.9,kind:'inn'},{x:15,y:8,w:3,d:3,h:4.6,roof:1.7,kind:'shop'},{x:3,y:11,w:3,d:3,h:4.5,roof:1.7,kind:'house'},{x:15,y:2,w:3,d:3,h:4.8,roof:1.8,kind:'house'},{x:8,y:2,w:5,d:3,h:5.1,roof:2.2,kind:'hall'},{x:13,y:2,w:1,d:2,h:6.5,roof:1.6,kind:'tower'}];
for(const b of buildings)rect(village,b.x,b.y,b.w,b.d);
export const VILLAGE_DETAILS=[[10,8],[8,8],[12,8],[7,9],[13,9]]as const;
village[8][20]='.';for(const[x,y]of VILLAGE_DETAILS)village[y][x]='#';
// A narrow woodland trail, with small clearings and connected steps at its bends.
let previous=10;for(let x=0;x<25;x++){const center=x<9?10:x<17?10-Math.floor((x-8)/2):6;for(let y=Math.min(previous,center);y<=Math.max(previous,center);y++)road[y][x]='.';if(x<4)for(let y=9;y<=11;y++)road[y][x]='.';previous=center;}
rect(road,10,8,3,3,'.');rect(road,18,5,3,3,'.');road[10][0]='.';road[6][24]='.';
// The spur reaches the tollgate before crossing the inlet and joining the quay road.
for(let y=5;y<8;y++)road[y][COASTAL_GATE.x]='.';
for(const {x,y} of COASTAL_BRIDGE_TILES)road[y][x]='.';
// Broad furnace and workshop halls, with a traversable opening between their columns.
rect(works,3,4,4,4);rect(works,16,4,4,4);rect(works,3,12,4,3);rect(works,17,12,3,3);
for(const [x,y]of [[9,5],[13,5],[9,12],[13,12]])works[y][x]='#';
works[17][11]='.';works[18][11]='.';works[0][19]='.';works[ANNEALING_DOOR.y][ANNEALING_DOOR.x]='.';works[SERVICE_DOOR.y][SERVICE_DOOR.x]='.';works[3][22]='.';
// Preserve quest landmarks and the old encounter IDs while opening genuinely large crypt rooms.
const crypt=OLD_MAP.map(r=>r.split(''));
rect(crypt,11,1,7,4,'.');rect(crypt,3,5,5,3,'.');rect(crypt,11,10,7,2,'.');
rect(crypt,11,10,7,3,'.');
for(let x=11;x<=16;x++){crypt[9][x]='#';crypt[13][x]='#';}for(let y=10;y<=13;y++)crypt[y][10]='#'; // The northern copper gate is the only entrance to the great hall.
const finish=(m:string[][])=>m.map(r=>r.join(''));
export const REGION_WORLDS:Record<Zone,RegionWorld>={
 village:{zone:'village',map:finish(village),spawn:{x:10,y:11},direction:3,buildings,residents:[{id:'elara',name:'Elder Elara',frame:0,x:9,y:6}],entrances:[{id:'inn',x:4,y:8,direction:3},{id:'shop',x:16,y:11,direction:3}],passages:[{id:'fountain-hatch',...FOUNTAIN_HATCH,to:'cistern',spawn:CISTERN_STAIR,direction:3,exitDirection:3,label:'Descend to the cistern'},{id:'home-harbour',...HOME_GATE,to:'harbour',spawn:LANDING,direction:3,exitDirection:1,label:'Return to the harbour'},{id:'greyhaven-archive',...GREYHAVEN_ARCHIVE,to:'rootarchive',spawn:{x:2,y:ARCHIVE_ENTRY.y},direction:0,exitDirection:3,label:'Descend to the Root Archive'},{id:'pine-gate',x:20,y:8,to:'road',spawn:{x:0,y:10},direction:0,label:'Old Pine Road'}],encounters:[],ceiling:0,outdoor:true},
 road:{zone:'road',map:finish(road),spawn:{x:1,y:10},direction:0,buildings:[],residents:[],entrances:[],passages:[{id:'village-return',x:0,y:10,to:'village',spawn:{x:20,y:8},direction:2,label:'Greyhaven'},{id:'glassworks-door',x:24,y:6,to:'glassworks',spawn:{x:11,y:16},direction:3,label:'Enter the glassworks'},{id:'coastal-crossing',...ROAD_TO_ESTUARY,to:'estuary',spawn:ESTUARY_LINK,direction:0,label:'Follow the causeway to Saltreach'}],encounters:[{id:'road-shards',x:6,y:10,kind:'scavenger'},{id:'road-hollow',x:13,y:8,kind:'scavenger'},{id:'road-lantern',x:20,y:6,kind:'wraith'},{id:'pine-root',x:9,y:10,kind:'hound'},{id:'pine-bend',x:17,y:6,kind:'scavenger'}],ceiling:0,outdoor:true},
 glassworks:{zone:'glassworks',map:finish(works),spawn:{x:11,y:16},direction:3,buildings:[],residents:[{id:'lys',name:'Lys',frame:3,x:18,y:3}],entrances:[],passages:[{id:'works-return',x:11,y:18,to:'road',spawn:{x:23,y:6},direction:2,label:'Old Pine Road'},{id:'annealing-door',...ANNEALING_DOOR,exitDirection:2,to:'annealing',spawn:ANNEALING_RETURN,direction:3,label:'Enter the annealing wing'},{id:'annealing-shortcut',...SERVICE_DOOR,exitDirection:2,to:'annealing',spawn:ANNEALING_SERVICE,direction:3,label:'Enter the annealing wing by the service passage'},{id:'crypt-stairs',x:19,y:0,to:'crypts',spawn:{x:1,y:1},direction:0,label:'Descend into the crypts'}],encounters:[{id:'furnace',kind:'wraith',x:11,y:7},{id:'kiln-crawler',kind:'scavenger',x:7,y:10},{id:'loading-bay',kind:'wraith',x:20,y:10}],ceiling:6.5,outdoor:false},
 crypts:{zone:'crypts',map:finish(crypt),spawn:{x:1,y:1},direction:0,buildings:[],residents:[],entrances:[],passages:[{id:'crypt-return',x:1,y:1,to:'glassworks',spawn:{x:19,y:1},direction:1,label:'Climb to the glassworks'},{id:'warden-stairs',x:17,y:13,to:'glassworks',spawn:{x:19,y:1},direction:1,label:'Climb to the glassworks'}],encounters:OLD_ENCOUNTERS.map(e=>({...e})),ceiling:4.3,outdoor:false},
 estuary:ESTUARY, lockworks:LOCKWORKS, annealing:ANNEALING, warehouse:WAREHOUSE, river:RIVER, pilings:PILINGS, wickglass:WICKGLASS, meridian:MERIDIAN,rootarchive:ROOT_ARCHIVE,capital:CAPITAL,mint:MINT,observatory:OBSERVATORY,westweir:WEST_WEIR,assize:ASSIZE,harbour:HARBOUR,cistern:CISTERN,
};
export function regionOf(g:Game){return REGION_WORLDS[g.campaign?.zone??'crypts'];}
export function regionWall(zone:Zone,x:number,y:number){return REGION_WORLDS[zone].map[y]?.[x]!=='.';}
export function regionObstacle(g:Game,point:Point):string|undefined {
  const zone=g.campaign?.zone;
  if(zone==='road'&&point.x===COASTAL_GATE.x&&point.y===COASTAL_GATE.y&&!coastalGateOpen(g))
    return 'The coastal bridge is locked. Speak to Elder Elara.';
  if(zone==='river'&&insideRiverArchive(point)&&g.campaign!.stage<RIVER_STAGE.gateOpen)return 'The archive grille is down. Follow the water channel to the hoist.';
  if(zone==='pilings'&&insidePilingsStation(point)&&!pilingsGateOpen(g))
    return 'The station grille needs both counterweights.';
  if(zone==='wickglass'&&wickglassEntryLocked(g.campaign!.expedition,point))
    return point.y===7?'The procession gate needs a seal from the night register.':'Water fills the service tunnel. Find the sluice release.';
  if(zone==='meridian'&&insideMeridian(point)&&g.campaign!.stage<MERIDIAN_STAGE.aligned)
    return 'The three resonators must sound in the order on the keeper’s inscription.';
  if(zone==='cistern'){
    const c=g.campaign!,p=c.expedition;
    if(inBasin(point)&&g.playTime-(p?.bridgeTurnAt??-1)<BRIDGE_SECONDS)return 'The bridge is turning.';
    if(overWater(point,p?.bridgeAcross))return 'Turn the bridge at its centre.';
    if(behindOrganGate(point)&&c.stage<CISTERN_STAGE.answered)return 'Find the living voice in the west gallery.';
  }
  if(zone==='harbour'&&beyondBoom(point)&&g.campaign!.stage<HARBOUR_STAGE.lit)return 'The harbour boom is down. Light both beacons.';
  if(zone==='assize'&&assizeGateLocked(g.campaign!.expedition?.westEnding,point))return 'The other route is open. Lys is waiting by the stair.';
  if(zone==='westweir'&&westFlooded(point)&&!g.campaign!.expedition?.westDrained)return 'The lower gallery is flooded. Find the pump valve north of the conduit.';
  if(zone==='observatory'&&point.x===SKY_DOME.x&&point.y===SKY_DOME.y&&!g.campaign!.expedition?.skyLens)
    return 'The dome is locked. Align the transit lens on the north terrace.';
  if(zone==='mint'&&mintGateLocked(g.campaign!.expedition?.capitalVerdict,point))return 'The other passage is open. Read Merrin’s note by the inlet.';
  if(zone==='capital'&&point.x===CAPITAL_COURT.x&&point.y===CAPITAL_COURT.y){
    const progress=g.campaign!.expedition;
    if(!progress?.capitalOrders||!progress.capitalWitness)return 'The court requires a signed order and a living witness.';
  }
  if(zone==='rootarchive'&&archiveSealLocked(g.campaign!.expedition,point))
    return 'The seal holds. Read the lintel at the other approach.';
  if(zone==='estuary'&&isFloatingWalkway(point)&&lowWater(g))return 'The floating walkway sits below the quay. Raise the water at the sluice.';
  if(zone==='lockworks'&&point.x===BELL_BARRIER.x&&point.y===BELL_BARRIER.y&&!keeperAccess(g))
    return 'The bell bridge is held by the relay. Read the freight register and trace the signal.';
}

export function regionSight(zone:Zone,a:Point,b:Point,gateOpen=true){const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)*12));for(let i=1;i<=n;i++){const x=Math.round(a.x+(b.x-a.x)*i/n),y=Math.round(a.y+(b.y-a.y)*i/n);if(regionWall(zone,x,y)&&!(zone==='cistern'&&inBasin({x,y}))||zone==='crypts'&&!gateOpen&&x===17&&y===9)return false;}return true;}
export function regionEncounter(id:string){for(const w of Object.values(REGION_WORLDS)){const e=w.encounters.find(e=>e.id===id);if(e)return e;}return undefined;}
const CELL_METRES=2.6;
export const INTERACTION_REACH=1.35;
export const RESIDENT_STOP_DISTANCE=1.15;
export function fixtureLocations(zone:Zone):readonly Point[]{
  switch(zone){
    case 'estuary':return [SLUICE_WHEEL,MOORING,TIDE_GATE];
    case 'cistern':return Object.values(CISTERN_FIXTURES);
    case 'harbour':return Object.values(HARBOUR_FIXTURES);
    case 'assize':return Object.values(ASSIZE_FIXTURES);
    case 'westweir':return Object.values(WEST_FIXTURES);
    case 'observatory':return Object.values(SKY_FIXTURES);
    case 'mint':return Object.values(MINT_FIXTURES);
    case 'capital':return Object.values(CAPITAL_FIXTURES);
    case 'rootarchive':return Object.values(ARCHIVE_FIXTURES);
    case 'meridian':return Object.values(MERIDIAN_FIXTURES);
    case 'wickglass':return Object.values(WICKGLASS_FIXTURES);
    case 'pilings':return Object.values(PILINGS_FIXTURES);
    case 'river':return Object.values(RIVER_FIXTURES);
    default:return Object.values(EXPEDITION_FIXTURES).filter(f=>f.zone===zone);
  }
}

/** Distances use the rendered viewpoint, not the next logical movement cell. */
function withinReach(g:Game,origin:Point,target:Point){return Math.hypot(target.x-origin.x,target.y-origin.y)*CELL_METRES<=INTERACTION_REACH+1e-8&&regionSight(g.campaign!.zone,origin,target,g.gateOpen);}
export function activeResidents(g:Game){return regionOf(g).residents.filter(n=>!(n.id==='lys'&&g.campaign?.recruited));}
export function nearbyResident(g:Game,origin:Point=g.position){if(!g.campaign||g.phase!=='explore')return;return activeResidents(g).find(n=>withinReach(g,origin,n));}
/** One final, short approach lets the player reach a person without occupying their cell. */
export function residentApproach(g:Game,relative=0):Point|undefined{if(!g.campaign||g.phase!=='explore')return;const[dx,dy]=DIRECTIONS[(g.direction+relative+4)%4],n=activeResidents(g).find(n=>n.x===g.position.x+dx&&n.y===g.position.y+dy);if(!n||!regionSight(g.campaign.zone,g.position,n,g.gateOpen))return;return{x:n.x-dx*RESIDENT_STOP_DISTANCE/CELL_METRES,y:n.y-dy*RESIDENT_STOP_DISTANCE/CELL_METRES};}
export function nearbyPassage(g:Game){if(!g.campaign||g.phase!=='explore')return undefined;return regionOf(g).passages.find(p=>(p.id!=='fountain-hatch'||g.campaign!.stage>=HARBOUR_STAGE.complete&&p.x===g.position.x&&p.y===g.position.y)&&(p.id!=='home-harbour'||g.campaign!.stage>=HARBOUR_STAGE.home)&&Math.abs(p.x-g.position.x)+Math.abs(p.y-g.position.y)<=1);}
export function passageLocked(g:Game,p:Passage){
  const c=g.campaign;
  if(!c)return false;
  if(p.id==='pine-gate')return c.stage<1||!c.villageGateOpen||c.gateOpenedAt!==undefined&&g.playTime-c.gateOpenedAt<.9;
  if(p.id==='glassworks-door')return c.stage<2;
  if(p.id==='crypt-stairs')return !cryptAccess(g);
  if(p.id==='annealing-service'||p.id==='annealing-shortcut')return !(c.expedition?.ledger&&burnersLit(g));
  if(p.id==='warehouse-walkway')return c.stage<ESTUARY_STAGE.sluice||lowWater(g);
  if(p.id==='warehouse-return')return lowWater(g);
  if(p.id==='warehouse-culvert')return !c.expedition?.culvert||!lowWater(g);
  if(p.id==='coastal-crossing')return !coastalGateOpen(g);
  if(p.id==='lock-stairs')return !lowWater(g);
  if(p.id==='bell-stairs')return c.stage<ESTUARY_STAGE.mooring;
  if(p.id==='fountain-hatch')return c.stage<HARBOUR_STAGE.complete;
  if(p.id==='court-quay')return c.stage<ASSIZE_STAGE.complete;
  if(p.id==='harbour-home')return c.stage<HARBOUR_STAGE.clear;
  if(p.id==='home-harbour')return c.stage<HARBOUR_STAGE.home;
  if(p.id==='west-assize')return c.stage<WEST_STAGE.complete;
  if(p.id==='sky-west')return c.stage<SKY_STAGE.complete;
  if(p.id==='mint-observatory')return c.stage<MINT_STAGE.complete;
  if(p.id==='capital-mint')return c.stage<CAPITAL_STAGE.complete;
  if(p.id==='archive-capital')return c.stage<ARCHIVE_STAGE.complete;
  if(p.id==='greyhaven-archive')return c.stage<ARCHIVE_STAGE.briefed;
  if(p.id==='meridian-trail')return c.stage<MERIDIAN_STAGE.complete;
  if(p.id==='meridian-lift')return c.stage<WICKGLASS_STAGE.complete;
  if(p.id==='wickglass-lock')return c.stage<PILINGS_STAGE.complete;
  if(p.id==='pilings-ferry')return c.stage<RIVER_STAGE.complete;
  if(p.id==='river-ferry')return c.stage<ESTUARY_STAGE.joined;
  if(p.id==='bell-shortcut')return !c.bellShortcut||!lowWater(g);
  return false;
}

function cShortcutMessage(g:Game){
  return g.campaign?.bellShortcut?'The lock is flooded. Lower the water at the sluice.':'The tower door opens from the other side.';
}
export function passageHint(g:Game,p:Passage){
  if(!passageLocked(g,p))return p.label;
  const stage=g.campaign!.stage;
  const locked:Record<string,string>={
    'pine-gate':stage<1?'Speak to Elder Elara before leaving Greyhaven.':g.campaign!.villageGateOpen?'The pine gate is opening…':'Open the pine gate',
    'glassworks-door':'Clear the three threats on the road first.',
    'crypt-stairs':g.campaign!.recruited?'Search the annealing wing for the ledger, or relight both burners.':'Find Lys before descending.',
    'annealing-service':'The service passage needs both draft and the courier’s release stamp.',
    'annealing-shortcut':'The service passage opens with both burners lit and the ledger recovered.',
    'warehouse-walkway':stage<ESTUARY_STAGE.sluice?'Ask the ferrymaster about the bonded warehouse.':'Raise the sluice to float the walkway.',
    'warehouse-return':'Use the culvert, or raise the walkway from Saltreach.',
    'warehouse-culvert':lowWater(g)?'The culvert bolts open from below.':'Lower the water before entering the culvert.',
    'coastal-crossing':'The coastal bridge is locked.',
    'lock-stairs':'Water covers the lower stairs.',
    'bell-stairs':'The Keeper is still guarding the tower stairs.',
    'bell-shortcut':cShortcutMessage(g),
    'fountain-hatch':'The hatch is sealed.',
    'court-quay':'Lift the emergency order at the east bench first.',
    'harbour-home':'Clear the south pier before sailing.',
    'home-harbour':'The south gate is closed.',
    'west-assize':'Open the final register before taking the court stair.',
    'sky-west':'Release the borrowed years to open the conduit hatch.',
    'mint-observatory':'Release the crucible clamp before opening the observatory door.',
    'capital-mint':'File the evidence in the public docket before entering the Mint.',
    'archive-capital':'Restore the living roll to release the passage latch.',
    'greyhaven-archive':'The old door is locked.',
    'meridian-trail':'Finish at the last mirror before following the mountain path.',
    'meridian-lift':'Return the stolen names before taking the lift.',
    'wickglass-lock':'Release the witness cylinder before taking the lockboat.',
    'pilings-ferry':'Read the register before following Lys upriver.',
    'river-ferry':'Neris can take you downriver once the tide gate is secure.',
  };
  return locked[p.id]??p.label;
}

export function nearbyFixture(g:Game,origin:Point=g.position){
  const c=g.campaign;
  if(!c||g.phase!=='explore')return;
  if(Math.hypot(origin.x-g.position.x,origin.y-g.position.y)*CELL_METRES>INTERACTION_REACH)return;
  return fixtureAt(g,g.position);
}

// The chart can inspect a discovered fixture without moving the player.
export function fixtureAt(g:Game,{x,y}:Point){
  const c=g.campaign;
  if(!c)return;
  const p=c.expedition;
  for(const [action,fixture] of Object.entries(EXPEDITION_FIXTURES)){
    const id=action as keyof typeof EXPEDITION_FIXTURES;
    if(fixture.zone===c.zone&&fixture.x===x&&fixture.y===y){
      // Records can still be read after the first discovery.
      if((id==='westBurner'||id==='eastBurner'||id==='lantern')&&p?.[id])return;
      return {id,label:fixture.label};
    }
  }
  if(c.zone==='cistern'){
    for(const [id,f] of Object.entries(CISTERN_FIXTURES)){
      if(x!==f.x||y!==f.y)continue;
      if(id==='cistern-recall'&&!p?.bridgeAcross||id==='cistern-iva'&&c.stage!==CISTERN_STAGE.quiet)return;
      if(id==='cistern-bridge')return {id,label:p?.bridgeAcross?'Turn north–south':'Turn east–west'};
      return {id,label:f.label};
    }
  }
  if(c.zone==='harbour'){
    for(const [id,fixture] of Object.entries(HARBOUR_FIXTURES)){
      if(fixture.x===x&&fixture.y===y)return {id,label:fixture.label};
    }
  }
  if(c.zone==='assize'){
    for(const [id,fixture] of Object.entries(ASSIZE_FIXTURES)){
      if(fixture.x!==x||fixture.y!==y)continue;
      if(id==='assize-order'&&c.stage<ASSIZE_STAGE.marshalDefeated)return;
      return {id,label:fixture.label};
    }
  }
  if(c.zone==='westweir'){
    for(const [id,fixture] of Object.entries(WEST_FIXTURES)){
      if(fixture.x!==x||fixture.y!==y)continue;
      if(id==='west-release'&&c.stage<WEST_STAGE.regentDefeated)return;
      return {id,label:fixture.label};
    }
  }
  if(c.zone==='observatory'){
    for(const [id,fixture] of Object.entries(SKY_FIXTURES)){
      if(fixture.x!==x||fixture.y!==y)continue;
      if(id==='sky-release'&&c.stage<SKY_STAGE.astronomerDefeated)return;
      return {id,label:fixture.label};
    }
  }
  if(c.zone==='mint'){
    for(const [id,fixture] of Object.entries(MINT_FIXTURES)){
      if(fixture.x!==x||fixture.y!==y)continue;
      if(id==='mint-crucible'&&c.stage<MINT_STAGE.assayerDefeated)return;
      return {id,label:fixture.label};
    }
  }
  if(c.zone==='capital'){
    for(const [id,fixture] of Object.entries(CAPITAL_FIXTURES)){
      if(fixture.x!==x||fixture.y!==y)continue;
      if(id==='capital-docket'&&c.stage<CAPITAL_STAGE.magistrateDefeated)return;
      return {id,label:fixture.label};
    }
  }
  if(c.zone==='rootarchive'){
    for(const id of Object.keys(ARCHIVE_FIXTURES) as (keyof typeof ARCHIVE_FIXTURES)[]){
      const fixture=ARCHIVE_FIXTURES[id];
      if(fixture.x!==x||fixture.y!==y)continue;
      if(id==='archive-roll'&&c.stage<ARCHIVE_STAGE.registrarDefeated)return;
      return {id,label:fixture.label};
    }
  }
  if(c.zone==='meridian'){
    for(const id of Object.keys(MERIDIAN_FIXTURES) as (keyof typeof MERIDIAN_FIXTURES)[]){
      const fixture=MERIDIAN_FIXTURES[id];
      if(fixture.x!==x||fixture.y!==y)continue;
      if(id==='meridian-memory'&&c.stage<MERIDIAN_STAGE.echoDefeated)return;
      if(MERIDIAN_ORDER.some(resonator=>resonator===id)&&c.stage>=MERIDIAN_STAGE.aligned)return;
      return {id,label:fixture.label};
    }
  }
  if(c.zone==='wickglass'){
    for(const id of Object.keys(WICKGLASS_FIXTURES) as (keyof typeof WICKGLASS_FIXTURES)[]){
      const fixture=WICKGLASS_FIXTURES[id];
      if(fixture.x!==x||fixture.y!==y)continue;
      if(id==='wickglass-ledger'&&(c.stage<WICKGLASS_STAGE.witness||p?.wickglassLedger))return;
      if(id==='wickglass-sluice'&&(c.stage<WICKGLASS_STAGE.witness||p?.wickglassSluice))return;
      if(id==='wickglass-names'&&c.stage<WICKGLASS_STAGE.wardenDefeated)return;
      return {id,label:fixture.label};
    }
  }
  if(c.zone==='pilings'){
    for(const id of Object.keys(PILINGS_FIXTURES) as (keyof typeof PILINGS_FIXTURES)[]){
      const fixture=PILINGS_FIXTURES[id];
      if(fixture.x!==x||fixture.y!==y)continue;
      if((id==='northRatchet'||id==='southRatchet')&&(c.stage<PILINGS_STAGE.reunited||p?.[id]))return;
      if(id==='pilings-memory'&&c.stage<PILINGS_STAGE.guardianDefeated||id==='pilings-stock'&&p?.pilingsStock)return;
      return {id,label:fixture.label};
    }
  }
  if(c.zone==='river'){
    for(const key of Object.keys(RIVER_FIXTURES) as (keyof typeof RIVER_FIXTURES)[]){
      const fixture=RIVER_FIXTURES[key];
      if(fixture.x!==x||fixture.y!==y)continue;
      if(key==='open-river-gate'&&c.stage>=RIVER_STAGE.gateOpen||key==='river-letters'&&p?.riverLetters||key==='river-register'&&c.stage<RIVER_STAGE.keeperDefeated)return;
      return {id:key,label:fixture.label};
    }
  }
  if(c.zone!=='estuary')return;
  if(x===SLUICE_WHEEL.x&&y===SLUICE_WHEEL.y)
    return lowWater(g)?{id:'raise-lock',label:'Raise the water'}:{id:'drain-lock',label:'Lower the water'};
  if(x===MOORING.x&&y===MOORING.y&&c.stage===ESTUARY_STAGE.mooring&&c.bellShortcut)return {id:'part-ways',label:'Speak to Lys at the mooring'};
  if(x===TIDE_GATE.x&&y===TIDE_GATE.y&&c.stage===ESTUARY_STAGE.alone)return {id:'secure-tide',label:'Close the tide gate'};
}

export function revealRegion(g:Game){
  const c=g.campaign;
  if(!c)return;
  const w=regionOf(g),seen=new Set(c.worldSeen?.[c.zone]??[]);
  for(let y=Math.max(0,g.position.y-10);y<=Math.min(w.map.length-1,g.position.y+10);y++){
    for(let x=Math.max(0,g.position.x-10);x<=Math.min(w.map[0].length-1,g.position.x+10);x++){
      // The gate itself can be seen. Only the cells beyond it stay hidden.
      const gate=c.zone==='crypts'&&same({x,y},GATE);
      if(regionSight(c.zone,g.position,{x,y},g.gateOpen||gate))seen.add(`${x},${y}`);
      else if(regionWall(c.zone,x,y)&&DIRECTIONS.some(([dx,dy])=>
        regionSight(c.zone,g.position,{x:x+dx*.6,y:y+dy*.6},g.gateOpen)))seen.add(`${x},${y}`);
    }
  }
  c.worldSeen??={};c.worldSeen[c.zone]=[...seen];
}

const ROAD_OFFSET={x:20,y:-2};
const ESTUARY_OFFSET={
  x:ROAD_OFFSET.x+ROAD_TO_ESTUARY.x-ESTUARY_LINK.x,
  y:ROAD_OFFSET.y+ROAD_TO_ESTUARY.y-ESTUARY_LINK.y,
};
export const COASTAL_OUTDOORS=['village','road','estuary'] as const;
export function isCoastalOutdoor(zone:Zone){
  return COASTAL_OUTDOORS.some(outdoor=>outdoor===zone);
}
export const GLASSWORKS_INTERIOR=['glassworks','annealing'] as const;
export function isGlassworksInterior(zone:Zone){
  return GLASSWORKS_INTERIOR.some(room=>room===zone);
}
export function coastalGateOpen(g:Game){return (g.campaign?.stage??0)>=ESTUARY_STAGE.trail;}

// The wing's south wall abuts the west wall of the glassworks.
const ANNEALING_OFFSET={
  x:ANNEALING_DOOR.x-1-ANNEALING_RETURN.y,
  y:ANNEALING_DOOR.y+ANNEALING_RETURN.x,
};
export function regionOffset(zone:Zone):Point{
  if(zone==='road')return ROAD_OFFSET;
  if(zone==='estuary')return ESTUARY_OFFSET;
  if(zone==='annealing')return ANNEALING_OFFSET;
  if(zone==='capital')return {x:ARCHIVE_EXIT.x+1-CAPITAL_ENTRY.x,y:ARCHIVE_EXIT.y-CAPITAL_ENTRY.y};
  if(zone==='harbour'){
    const court=regionOffset('assize');
    return {x:court.x+COURT_QUAY.x-HARBOUR_ENTRY.x,y:court.y+COURT_QUAY.y+1-HARBOUR_ENTRY.y};
  }
  if(zone==='assize'){
    const west=regionOffset('westweir');
    return {x:west.x+WEST_ASSIZE_DOOR.x+1-ASSIZE_ENTRY.x,y:west.y+WEST_ASSIZE_DOOR.y-ASSIZE_ENTRY.y};
  }
  if(zone==='westweir'){
    const sky=regionOffset('observatory');
    return {x:sky.x+SKY_WEIR_DOOR.x+1-WEST_ENTRY.x,y:sky.y+SKY_WEIR_DOOR.y-WEST_ENTRY.y};
  }
  if(zone==='observatory'){
    const mint=regionOffset('mint');
    return {x:mint.x+MINT_SKY_DOOR.x+1-SKY_ENTRY.x,y:mint.y+MINT_SKY_DOOR.y-SKY_ENTRY.y};
  }
  if(zone==='mint'){
    const ward=regionOffset('capital');
    return {x:ward.x+CAPITAL_MINT_DOOR.x+1-MINT_ENTRY.x,y:ward.y+CAPITAL_MINT_DOOR.y-MINT_ENTRY.y};
  }
  return {x:0,y:0};
}
export function regionRotation(zone:Zone){return zone==='annealing'?-1:0;}
function rotateRegionPoint(point:Point,quarterTurns:number):Point{
  if(quarterTurns<0)return {x:point.y,y:-point.x};
  if(quarterTurns>0)return {x:-point.y,y:point.x};
  return point;
}
export function regionScenePoint(zone:Zone,point:Point):Point{
  const rotated=rotateRegionPoint(point,regionRotation(zone)),offset=regionOffset(zone);
  return {x:rotated.x+offset.x,y:rotated.y+offset.y};
}
function regionLocalPoint(zone:Zone,point:Point):Point{
  const offset=regionOffset(zone);
  return rotateRegionPoint({x:point.x-offset.x,y:point.y-offset.y},-regionRotation(zone));
}
export function rebaseRegionView(from:Zone,to:Zone,view:Point&{yaw:number}){
  const position=regionLocalPoint(to,regionScenePoint(from,view));
  return {...position,yaw:view.yaw+(regionRotation(from)-regionRotation(to))*Math.PI/2};
}
export function sharedOutdoors(a:Zone,b:Zone){return isCoastalOutdoor(a)&&isCoastalOutdoor(b);}
export function sharedScene(a:Zone,b:Zone){
  return a==='assize'&&b==='harbour'||a==='harbour'&&b==='assize'
    ||sharedOutdoors(a,b)||isGlassworksInterior(a)&&isGlassworksInterior(b)
    ||(a==='rootarchive'&&b==='capital'||a==='capital'&&b==='rootarchive'||a==='mint'&&b==='capital'||a==='capital'&&b==='mint'||a==='mint'&&b==='observatory'||a==='observatory'&&b==='mint'||a==='westweir'&&b==='observatory'||a==='observatory'&&b==='westweir'||a==='westweir'&&b==='assize'||a==='assize'&&b==='westweir');
}
/** The visible door sits just inside the front edge of its doorstep cell. */
export function entrancePoint(p:Entrance):Point{const[dx,dy]=DIRECTIONS[p.direction];return{x:p.x+dx*.45,y:p.y+dy*.45};}
export function entranceAhead(g:Game,origin:Point=g.position){const door=nearbyEntrance(g,origin);return door?.direction===g.direction?door:undefined;}
export function nearbyEntrance(g:Game,origin:Point=g.position){if(!g.campaign||g.phase!=='explore')return;return regionOf(g).entrances.find(p=>{const target=entrancePoint(p),[dx,dy]=DIRECTIONS[p.direction];return (origin.x-target.x)*dx+(origin.y-target.y)*dy<=0&&withinReach(g,origin,target);});}
export function encounterPresent(g:Game,id:string){
  const stage=g.campaign?.stage??0;
  if(g.campaign?.zone==='rootarchive'&&!g.campaign.expedition?.archiveSeal){
    const encounter=ROOT_ARCHIVE.encounters.find(e=>e.id===id);
    if(encounter&&encounter.x>=11)return false;
  }
  if(g.campaign?.zone==='meridian'&&stage<MERIDIAN_STAGE.aligned){
    const encounter=MERIDIAN.encounters.find(e=>e.id===id);
    if(encounter&&insideMeridian(encounter))return false;
  }
  if(g.campaign?.zone==='river'&&stage<RIVER_STAGE.gateOpen){
    const encounter=RIVER.encounters.find(e=>e.id===id);
    if(encounter&&insideRiverArchive(encounter))return false;
  }
  if(g.campaign?.zone==='pilings'){
    const encounter=PILINGS.encounters.find(e=>e.id===id);
    if(encounter&&insidePilingsStation(encounter)&&!pilingsGateOpen(g))return false;
  }
  if((id==='cistern-choir'||id==='cistern-guard')&&stage<CISTERN_STAGE.answered)return false;
  if(id==='harbour-wyrm'&&stage<HARBOUR_STAGE.lit)return false;
  if(id==='tide-stray'&&stage<ESTUARY_STAGE.alone)return false;
  return !g.cleared.has(id)||g.roaming.has(id);
}
export function roadThreat(g:Game){if(g.campaign?.zone!=='road'||g.phase!=='explore')return;return regionOf(g).encounters.filter(e=>encounterPresent(g,e.id)&&Math.hypot(e.x-g.position.x,e.y-g.position.y)<=2.15&&regionSight('road',g.position,e)).sort((a,b)=>Math.hypot(a.x-g.position.x,a.y-g.position.y)-Math.hypot(b.x-g.position.x,b.y-g.position.y))[0];}
const trailSegments:{ax:number;ay:number;bx:number;by:number}[]=[];
for(let y=0;y<road.length;y++)for(let x=0;x<road[0].length;x++)if(road[y][x]==='.')for(const[dx,dy]of [[1,0],[0,1]])if(road[y+dy]?.[x+dx]==='.')trailSegments.push({ax:x,ay:y,bx:x+dx,by:y+dy});
/** Soft, uneven banks follow the connected path rather than the square tile perimeter. */
export function trailCoverage(x:number,y:number){let distance=Infinity;for(const s of trailSegments){const dx=s.bx-s.ax,dy=s.by-s.ay,t=Math.max(0,Math.min(1,((x-s.ax)*dx+(y-s.ay)*dy)/(dx*dx+dy*dy)));distance=Math.min(distance,Math.hypot(x-s.ax-t*dx,y-s.ay-t*dy));}const rough=.047*Math.sin(x*17+y*23)+.035*Math.sin(x*37-y*13)+.025*Math.sin(x*7+y*9),width=.48+.065*Math.sin(x*1.9+y*.8)+rough;return Math.max(0,Math.min(1,(width+.13-distance)/.22));}

// A directed chart: the return journey need not use the same passage.
export function concealedPassage(g:Game,p:Passage){
  return ['fountain-hatch','home-harbour','greyhaven-archive'].includes(p.id)&&passageLocked(g,p);
}
export function chartRoutes(g:Game,zone:Zone){
  const c=g.campaign!;
  const routes=new Map<Zone,Passage>();
  for(const p of REGION_WORLDS[zone].passages){
    const locked=passageLocked(g,p);
    if(locked&&!c.visited.includes(p.to)&&p.id!=='pine-gate'&&
        !c.worldSeen?.[zone]?.includes(`${p.x},${p.y}`))continue;
    if(concealedPassage(g,p))continue;
    const previous=routes.get(p.to);
    if(!previous||passageLocked(g,previous)&&!locked)routes.set(p.to,p);
  }
  return [...routes.values()];
}
