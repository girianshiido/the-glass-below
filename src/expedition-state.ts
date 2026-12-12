import {ARCHIVE_SEALS} from './root-archive.ts';
import {WICKGLASS_ENTRIES} from './wickglass-world.ts';
import type {Game} from './engine.ts';
import type {Point} from './world.ts';
import {FLOATING_WALKWAY} from './expedition-world.ts';

export const EXPEDITION_FLAGS=[
  'ledger','westBurner','eastBurner','courierReported','freight','signal','relayAligned','culvert','lantern','lanternReturned',
  'priorCryptAccess','priorKeeperAccess','riverLetters','riverLettersReturned',
  'northRatchet','southRatchet','pilingsStock','wickglassLedger','wickglassSluice','meridianRoster','archiveSeal','archiveTransferList','capitalOrders','capitalWitness','mintLedger','skyLens','skyContract','westDrained','westCovenant','assizeCord','harbourWreck','bridgeAcross','pumpLog','choirDamped',
] as const;

export type ExpeditionProgress=Partial<Record<typeof EXPEDITION_FLAGS[number],boolean>> & {
  bridgeTurnAt?:number;
  firstBeacon?:import('./harbour-world.ts').Beacon;
  westDrainAt?:number;
  westEnding?:'record'|'private';
  capitalVerdict?:'public'|'sealed';
  meridianNotes?:number;
  meridianEnding?:'keep'|'return';
  waterLow?:boolean;
  tideChangedAt?:number;
};

export function burnersLit(g:Game){
  const p=g.campaign?.expedition;
  return !!(p?.westBurner&&p.eastBurner);
}

export function cryptAccess(g:Game){
  const c=g.campaign;
  return !!(c?.recruited&&(c.stage>=6||c.expedition?.priorCryptAccess||c.expedition?.ledger||burnersLit(g)));
}

export function keeperAccess(g:Game){
  const c=g.campaign;
  return !!(c&&(c.stage>=11||c.expedition?.priorKeeperAccess||c.expedition?.relayAligned));
}

export function lowWater(g:Game){
  const c=g.campaign;
  return c?.expedition?.waterLow??((c?.stage??0)>=10);
}

export function pilingsGateOpen(g:Game){
  const progress=g.campaign?.expedition;
  return !!(progress?.northRatchet&&progress.southRatchet);
}

export function wickglassEntryLocked(progress:ExpeditionProgress|undefined,{x,y}:Point){
  if(x===WICKGLASS_ENTRIES.north.x&&y===WICKGLASS_ENTRIES.north.y)return !progress?.wickglassLedger;
  if(x===WICKGLASS_ENTRIES.south.x&&y===WICKGLASS_ENTRIES.south.y)return !progress?.wickglassSluice;
  return false;
}

export function archiveSealLocked(progress:ExpeditionProgress|undefined,{x,y}:Point){
  for(const [ending,seal] of Object.entries(ARCHIVE_SEALS))
    if(x===seal.x&&y===seal.y)return ending!==progress?.meridianEnding||!progress.archiveSeal;
  return false;
}

export function isFloatingWalkway({x,y}:Point){
  return y===FLOATING_WALKWAY.y&&x>=FLOATING_WALKWAY.start&&x<=FLOATING_WALKWAY.end;
}
