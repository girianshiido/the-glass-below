import {CARDINALS,CHEST,ENCOUNTERS,EXIT,GATE,MAP,SHRINE,same} from './world.ts';
import type {Point} from './world.ts';
import type {Zone} from './campaign.ts';
import {CREATURES,encounterActive} from './engine.ts';
import type {Game} from './engine.ts';
import {activeResidents,concealedPassage,fixtureAt,fixtureLocations,passageLocked,regionObstacle,regionOf} from './region-world.ts';
import {overWater,PIVOT} from './cistern-world.ts';
import {HARBOUR_BOOM} from './harbour-world.ts';
import {ASSIZE_GATES} from './assize-world.ts';
import {westFlooded} from './west-weir.ts';
import {SKY_DOME} from './observatory-world.ts';
import {MINT_GATES} from './mint-world.ts';
import {CAPITAL_COURT} from './capital-world.ts';
import {BELL_BARRIER} from './expedition-world.ts';
import {COASTAL_GATE} from './estuary-world.ts';
import {isFloatingWalkway,lowWater} from './expedition-state.ts';
import {RIVER_GATE} from './river-world.ts';
import {PILINGS_GATE} from './pilings-world.ts';
import {WICKGLASS_ENTRIES} from './wickglass-world.ts';
import {MERIDIAN_THRESHOLD} from './meridian-world.ts';
import {ARCHIVE_SEALS} from './root-archive.ts';

const gates:Partial<Record<Zone,Point[]>>={
  road:[COASTAL_GATE],lockworks:[BELL_BARRIER],river:[RIVER_GATE],pilings:[PILINGS_GATE],
  wickglass:Object.values(WICKGLASS_ENTRIES),meridian:[MERIDIAN_THRESHOLD],
  rootarchive:Object.values(ARCHIVE_SEALS),capital:[CAPITAL_COURT],mint:Object.values(MINT_GATES),
  observatory:[SKY_DOME],assize:Object.values(ASSIZE_GATES),harbour:[HARBOUR_BOOM],cistern:[{x:PIVOT.x,y:7}]
};

export const symbols={
  party:['Party','#ffe3a2','M22 12 3 3 7 12 3 21Z'],
  passage:['Passage','#77f2db','M3 22V10A9 9 0 0 1 21 10V22H16V10A4 4 0 0 0 8 10V22Z'],
  locked:['Locked','#ffab73','M4 10H6V7A6 6 0 0 1 18 7V10H20V22H4ZM9 10H15V7A3 3 0 0 0 9 7ZM11 14V19H13V14Z'],
  person:['Contact','#fcda91','M7 6A5 5 0 1 1 17 6A5 5 0 1 1 7 6M2 22Q2 13 12 13T22 22Z'],
  shop:['Shop','#efb3ff','M4 2H20L23 10H1ZM4 12H7V17H17V12H20V22H4Z'],
  rest:['Rest','#aceda2','M1 4H4V15H20V10H23V22H20V19H4V22H1ZM6 9H10V13H6ZM12 7H18V13H12Z'],
  spring:['Spring','#88ceff','M12 1C9 6 4 11 4 15A8 8 0 0 0 20 15C20 11 15 6 12 1Z'],
  clue:['Clue','#ffdc7f','M12 1 22 12 12 23 2 12ZM12 7 8 12 12 17 16 12Z'],
  enemy:['Enemy','#ff8876','M1 4 9 7 12 3 15 7 23 4 19 14 12 22 5 14ZM6 10 8 14 11 14 10 11ZM18 10 14 11 13 14 16 14Z']
} as const;
export type SymbolKind=keyof typeof symbols;
export interface Landmark extends Point {kind:SymbolKind;label:string}
export interface Tile extends Point {ground:'wall'|'water'|'floor'}
export function fieldMap(g:Game){
  const c=g.campaign,region=c?regionOf(g):undefined,zone=region?.zone;
  const seen=c?new Set(c.worldSeen?.[c.zone]??[]):new Set(g.seen);
  seen.add(g.position.x+','+g.position.y);
  const map=region?.map??MAP,tiles:Tile[]=[],marks:Landmark[]=[];
  let total=0,explored=0;
  for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++){
    const wall=map[y][x]==='#';
    if(!wall)total++;
    if(!seen.has(x+','+y))continue;
    if(!wall)explored++;
    const p={x,y};
    const basinWater=zone==='cistern'&&overWater(p,c?.expedition?.bridgeAcross);
    const water=basinWater||
      zone==='estuary'&&isFloatingWalkway(p)&&lowWater(g)||
      zone==='westweir'&&westFlooded(p)&&!c?.expedition?.westDrained;
    tiles.push({x,y,ground:wall&&!basinWater?'wall':water?'water':'floor'});
  }
  function mark({x,y}:Point,kind:SymbolKind,label:string){
    if(seen.has(x+','+y)&&map[y]?.[x]==='.')marks.push({x,y,kind,label});
  }
  if(region){
    for(const p of region.passages){
      if(concealedPassage(g,p))continue;
      mark(p,passageLocked(g,p)?'locked':'passage',p.label);
    }
    for(const door of region.entrances){
      if(door.id==='shop')mark(door,'shop','Tovin’s provisions');
      else mark(door,'rest',door.id==='inn'?'Mara’s inn':'Neris’s boathouse');
    }
    for(const n of activeResidents(g))mark(n,'person',n.name);
    for(const p of fixtureLocations(region.zone)){
      const f=fixtureAt(g,p);
      if(f)mark(p,f.id.endsWith('-rest')||f.id==='pilings-camp'?'rest':f.id==='part-ways'?'person':'clue',f.label);
    }
    for(const gate of gates[region.zone]??[]){
      if(regionObstacle(g,gate))mark(gate,'locked','Blocked passage');
    }
  }
  if(!zone||zone==='crypts'){
    if(!g.chestOpen)mark(CHEST,'clue','Chest');
    if(!g.shrineUsed)mark(SHRINE,'spring','Healing spring');
    if(!g.gateOpen)mark(GATE,'locked','Copper gate');
    if(!region)mark(EXIT,'passage','Exit');
  }
  for(const e of region?.encounters??ENCOUNTERS){
    if(encounterActive(g,e.id))mark(e,'enemy',e.name??CREATURES[e.kind].name);
  }
  mark(g.position,'party','Facing '+CARDINALS[g.direction]);
  return {tiles,marks,direction:g.direction,party:g.position,percent:Math.round(100*explored/total)};
}
export type Chart=ReturnType<typeof fieldMap>;
export function cycleMark(marks:Landmark[],kind:SymbolKind,current?:Landmark){
  const options=marks.filter(m=>m.kind===kind);
  if(!options.length)return;
  return options[current?(options.indexOf(current)+1)%options.length:0];
}
export function bearing(from:Point,to:Point){
  if(same(from,to))return 'Here';
  const angle=Math.atan2(to.y-from.y,to.x-from.x);
  return ['E','SE','S','SW','W','NW','N','NE'][(Math.round(angle*4/Math.PI)+8)%8];
}
