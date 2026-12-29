import {isBoss} from './world.ts';
import {insideMeridian} from './meridian-world.ts';
import {insideWickglassFoundry} from './wickglass-world.ts';
import {insidePilingsStation} from './pilings-world.ts';
import {insideRiverArchive} from './river-world.ts';
import type {Game,Phase} from './engine.ts';
export type MusicScene='level'|'combat'|'boss'|'title'|'village'|'road'|'estuary';
export type Sound='slash-1'|'slash-2'|'slash-3'|'slash-4'|'hit'|'frost'|'heal'|'fracture'|'step'|'step-stone-2'|'step-stone-3'|'step-earth-1'|'step-earth-2'|'step-earth-3'|'gate'|'monster-death'|'reward'|'meridian-bronze'|'meridian-glass'|'meridian-stone';
export interface SoundSettings {muted:boolean;music:number;effects:number}
export const DEFAULT_SOUND:SoundSettings={muted:false,music:.3,effects:.65};
export function parseSoundSettings(raw:string|null):SoundSettings{
  try{const s=JSON.parse(raw??'null');return s&&typeof s.muted==='boolean'&&Number.isFinite(s.music)&&Number.isFinite(s.effects)?{muted:s.muted,music:Math.max(0,Math.min(1,s.music)),effects:Math.max(0,Math.min(1,s.effects))}:{...DEFAULT_SOUND};}catch{return{...DEFAULT_SOUND};}
}
export function musicScene(g:Game,started:boolean):MusicScene|null{
  if(!started)return g.campaign?'title':null;
  if(g.phase==='explore'&&g.campaign?.zone==='meridian'&&!insideMeridian(g.position))return 'estuary';
  if(g.phase==='explore'&&g.campaign?.zone==='wickglass'&&!insideWickglassFoundry(g.position))return 'village';
  if(g.phase==='explore'&&(g.campaign?.zone==='harbour'||g.campaign?.zone==='estuary'||g.campaign?.zone==='river'&&!insideRiverArchive(g.position)||g.campaign?.zone==='pilings'&&!insidePilingsStation(g.position)))return 'estuary';
  if(g.phase==='explore')return g.campaign?.zone==='village'?'village':g.campaign?.zone==='road'?'road':'level';
  if(g.phase==='combat')return g.battle?.enemies.some(e=>isBoss(e.kind))?'boss':'combat';
  return null;
}
/** A defeated creature has its own sound; quest and item rewards keep their chime. */
export function battleOutcomeSound(previous:Phase,next:Phase):Sound|null{
  return previous==='combat'&&next==='victory'?'monster-death':null;
}
export const MUSIC_FILES:Record<MusicScene,[string,string]>={title:['./audio/title.ogg','./audio/title.m4a'],village:['./audio/village.ogg','./audio/village.m4a'],road:['./audio/road.ogg','./audio/road.m4a'],estuary:['./audio/estuary.ogg','./audio/estuary.m4a'],level:['./audio/level.ogg','./audio/level.m4a'],combat:['./audio/combat.ogg','./audio/combat.m4a'],boss:['./audio/boss.ogg','./audio/boss.m4a']};
export const MUSIC_LOOP_SECONDS:Record<MusicScene,number>={title:61.4,village:67.52,road:65.71,estuary:70.59,level:72.57,combat:54.43,boss:64.44};
export const SOUND_FILES:Record<Sound,[string,string]>={
  'monster-death':['./audio/monster-death.ogg','./audio/monster-death.m4a'],
  'meridian-bronze':['./audio/meridian-bronze.ogg','./audio/meridian-bronze.m4a'],
  'meridian-glass':['./audio/meridian-glass.ogg','./audio/meridian-glass.m4a'],
  'meridian-stone':['./audio/meridian-stone.ogg','./audio/meridian-stone.m4a'],
  'step-stone-2':['./audio/step-stone-2.ogg','./audio/step-stone-2.m4a'],
  'step-stone-3':['./audio/step-stone-3.ogg','./audio/step-stone-3.m4a'],
  'step-earth-1':['./audio/step-earth-1.ogg','./audio/step-earth-1.m4a'],
  'step-earth-2':['./audio/step-earth-2.ogg','./audio/step-earth-2.m4a'],
  'step-earth-3':['./audio/step-earth-3.ogg','./audio/step-earth-3.m4a'],

  'slash-1':['./audio/slash-1.ogg','./audio/slash-1.m4a'],
  'slash-2':['./audio/slash-2.ogg','./audio/slash-2.m4a'],
  'slash-3':['./audio/slash-3.ogg','./audio/slash-3.m4a'],
  'slash-4':['./audio/slash-4.ogg','./audio/slash-4.m4a'],
  hit:['./audio/hit.ogg','./audio/hit.m4a'],frost:['./audio/frost.ogg','./audio/frost.m4a'],heal:['./audio/heal.ogg','./audio/heal.m4a'],fracture:['./audio/fracture.ogg','./audio/fracture.m4a'],step:['./audio/step.ogg','./audio/step.m4a'],gate:['./audio/gate.ogg','./audio/gate.m4a'],reward:['./audio/reward.ogg','./audio/reward.m4a'],
};
