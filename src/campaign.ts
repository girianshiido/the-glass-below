import {starter,swap,releaseLys,stats,stow,items} from './equipment.ts';
import type {Gear,Slot,Owner} from './equipment.ts';
import {BRIDGE_SECONDS,CISTERN_STAGE,pipeSignal} from './cistern-world.ts';
import {HARBOUR_STAGE} from './harbour-world.ts';
import {ASSIZE_STAGE} from './assize-world.ts';
import {WEST_STAGE} from './west-weir.ts';
import {SKY_STAGE} from './observatory-world.ts';
import {MINT_STAGE} from './mint-world.ts';
import {CAPITAL_STAGE} from './capital-world.ts';
import {EXPEDITION_FIXTURES} from './expedition-world.ts';
import {cryptAccess,lowWater,pilingsGateOpen} from './expedition-state.ts';
import type {ExpeditionProgress} from './expedition-state.ts';
import {PILINGS_STAGE,PILINGS_LYS} from './pilings-world.ts';
import {ARCHIVE_STAGE} from './root-archive.ts';
import {MERIDIAN_STAGE,MERIDIAN_ORDER} from './meridian-world.ts';
import {WICKGLASS_STAGE,WICKGLASS_MERRIN} from './wickglass-world.ts';
import {RIVER_STAGE} from './river-world.ts';
import {ESTUARY_STAGE} from './estuary-world.ts';
export {ESTUARY_STAGE};
import {REGION_WORLDS,regionSight,regionWall,nearbyPassage,nearbyResident,passageLocked,sharedScene,regionRotation,nearbyFixture,encounterPresent} from './region-world.ts';
import type {Game} from './engine.ts';
import {isBoss} from './world.ts';
export type Zone='village'|'road'|'glassworks'|'crypts'|'estuary'|'lockworks'|'annealing'|'warehouse'|'river'|'pilings'|'wickglass'|'meridian'|'rootarchive'|'capital'|'mint'|'observatory'|'westweir'|'assize'|'harbour'|'cistern';
export interface Campaign {expedition?:ExpeditionProgress;bellShortcut?:boolean;sluiceLoweredAt?:number;worldVersion?:number;worldSeen?:Partial<Record<Zone,string[]>>;villageGateOpen?:boolean;gateOpenedAt?:number;zone:Zone;stage:number;recruited:boolean;level:number;xp:number;potions:number;gear:Gear;introRead:boolean;roadCleared:string[];roadAwayAt:Record<string,number>;visited:Zone[]}
export const ROAD_ENCOUNTERS=REGION_WORLDS.road.encounters.filter(e=>e.id.startsWith('road-'));
export const FURNACE=REGION_WORLDS.glassworks.encounters[0];
export const CAMPAIGN_ENCOUNTERS=Object.values(REGION_WORLDS).flatMap(world=>world.encounters);
export const PATROL_DELAY=20;
const REST_COST=5;
export function restCost(g:Game){
  return g.campaign?.zone==='village'&&companion(g)?2*REST_COST:REST_COST;
}
export const MAX_LEVEL=24;
export const LEVEL_UP_RECOVERY_PERCENT=5;
export const CAMPAIGN_PATROL_LIMIT=2;
export const CAMPAIGN_PATROLS=Object.values(REGION_WORLDS).map(world=>({
  zone:world.zone,
  sites:world.encounters.filter(e=>!isBoss(e.kind)&&e.id!=='furnace'&&e.id!=='tide-stray'),
})).filter(group=>group.sites.length>0);
export const CAMPAIGN_PATROL_IDS=new Set(CAMPAIGN_PATROLS.flatMap(group=>group.sites.map(e=>e.id)));

export function companion(g:Game):'lys'|'neris'|undefined {
  const c=g.campaign;
  if(!c)return 'lys';
  if(c.stage>=ESTUARY_STAGE.joined)return 'neris';
  if(c.stage>=ESTUARY_STAGE.alone)return;
  return c.recruited?'lys':undefined;
}
export function setupCampaign(g:Game){g.campaign={expedition:{},worldVersion:3,villageGateOpen:false,zone:'village',stage:0,recruited:false,level:1,xp:0,potions:3,gear:starter(),introRead:false,roadCleared:[],roadAwayAt:{},visited:['village']};g.position={...REGION_WORLDS.village.spawn};g.direction=3;g.gold=20;refreshStats(g);return g;}
export function activeHero(g:Game,index:number){return index===0||companion(g)!==undefined;}
export function partyNeedsRest(g:Game){return g.heroes.some((h,i)=>activeHero(g,i)&&(h.hp<h.maxHp||h.mp<h.maxMp));}
export function xpNeeded(level:number){return 50+(level-1)*35;}
export function refreshStats(g:Game){
 const c=g.campaign;if(!c)return;
 g.heroes[1].name=companion(g)==='neris'?'Neris':'Lys';
 for(const h of g.heroes){
   const {hp,mp,...attributes}=stats(h.name,c.level,c.gear.worn[h.name],c.expedition?.courierReported);
   Object.assign(h,attributes,{maxHp:hp,maxMp:mp,hp:Math.min(h.hp,hp),mp:Math.min(h.mp,mp)});
 }
}
export function equip(g:Game,name:Owner,slot:Slot,id?:string){
 const c=g.campaign;
 if(!c||g.phase!=='explore'||!g.heroes.some((h,i)=>activeHero(g,i)&&h.name===name))return false;
 if(!swap(c.gear,name,slot,id))return false;
 refreshStats(g);
 return true;
}
export function grantXp(g:Game,amount:number){
 const c=g.campaign;
 if(!c)return false;
 c.xp+=amount;
 let leveled=false;
 while(c.level<MAX_LEVEL&&c.xp>=xpNeeded(c.level)){
   c.xp-=xpNeeded(c.level);
   c.level++;
   leveled=true;
   refreshStats(g);
   g.heroes.forEach((hero,index)=>{
     if(!activeHero(g,index)||hero.hp<=0)return;
     hero.hp=Math.min(hero.maxHp,hero.hp+Math.floor(hero.maxHp*LEVEL_UP_RECOVERY_PERCENT/100));
     hero.mp=Math.min(hero.maxMp,hero.mp+Math.floor(hero.maxMp*LEVEL_UP_RECOVERY_PERCENT/100));
   });
 }
 return leveled;
}
export function campaignVictory(g:Game,id:string,returning:boolean){const c=g.campaign;if(!c)return'';
 const xp=returning?12:id==='cistern-choir'?750:id==='harbour-wyrm'?680:id==='assize-marshal'?615:id==='west-regent'?550:id==='sky-astronomer'?490:id==='mint-assayer'?445:id==='capital-magistrate'?390:id==='archive-registrar'?340:id==='meridian-double'?300:id==='wickglass-cantor'?260:id==='pilings-warden'?225:id==='river-keeper'?180:id==='bell-keeper'?145:id==='guardian'?120:id==='furnace'?80:55;
 let note=grantXp(g,xp)?`+${xp} XP · Level ${c.level} reached · Minor recovery`:`+${xp} XP`;
 if(id.startsWith('road-')){if(!c.roadCleared.includes(id))c.roadCleared.push(id);if(c.roadCleared.length===3&&c.stage===1){c.stage=2;note+=' · An empty courier’s satchel lies beside the lantern. Continue to the glassworks, or report to Elder Elara.';}}
 if(id==='furnace'&&(c.stage===2||c.stage===3)){c.stage=4;note+=' · The furnace falls silent. Speak to Lys.';}
 if(id==='guardian'&&c.stage===5){c.stage=6;note+=' · Return to Greyhaven with the memory prism.';}
 if(id==='bell-keeper'&&c.stage===ESTUARY_STAGE.drained){c.stage=ESTUARY_STAGE.mooring;note+=' · Climb the bell tower stairs, then meet Lys at the mooring.';}
 if(id==='river-keeper'&&c.stage===RIVER_STAGE.gateOpen){c.stage=RIVER_STAGE.keeperDefeated;note+=' · The register is beyond the iron desk.';}
 if(id==='pilings-warden'&&c.stage===PILINGS_STAGE.reunited){c.stage=PILINGS_STAGE.guardianDefeated;note+=' · The witness chamber is open.';}
 if(id==='wickglass-cantor'&&c.stage===WICKGLASS_STAGE.witness){c.stage=WICKGLASS_STAGE.wardenDefeated;note+=' · The names lie in the casting chamber beyond.';}
 if(id==='meridian-double'&&c.stage===MERIDIAN_STAGE.aligned){c.stage=MERIDIAN_STAGE.echoDefeated;note+=' · The last mirror lies beyond the bridge.';}
 if(id==='archive-registrar'&&c.stage===ARCHIVE_STAGE.briefed){c.stage=ARCHIVE_STAGE.registrarDefeated;note+=' · The living roll lies beyond the registrar’s desk.';}
 if(id==='capital-magistrate'&&c.stage===CAPITAL_STAGE.arrived){c.stage=CAPITAL_STAGE.magistrateDefeated;note+=' · The public docket waits behind the bench.';}
 if(id==='mint-assayer'&&c.stage===MINT_STAGE.arrived){c.stage=MINT_STAGE.assayerDefeated;note+=' · The crucible clamp is within reach.';}
 if(id==='sky-astronomer'&&c.stage===SKY_STAGE.arrived){c.stage=SKY_STAGE.astronomerDefeated;note+=' · The release wheel is below the telescope.';}
 if(id==='west-regent'&&c.stage===WEST_STAGE.arrived){c.stage=WEST_STAGE.regentDefeated;note+=' · The final register lies across the chamber.';}
 if(id==='cistern-choir'&&c.stage===CISTERN_STAGE.answered){
   c.stage=CISTERN_STAGE.quiet;
   note+=' · Open the air lock at the north wall.';
 }
 if(id==='harbour-wyrm'&&c.stage===HARBOUR_STAGE.lit){
   c.stage=HARBOUR_STAGE.clear;
   note+=' · Sail home from the end of the south pier.';
 }
 if(id==='assize-marshal'&&c.stage===ASSIZE_STAGE.arrived){c.stage=ASSIZE_STAGE.marshalDefeated;note+=' · The order can now be lifted at the east bench.';}
 const loot:Record<string,string>={guardian:'crown','bell-keeper':'bell','pilings-warden':'anchor','meridian-double':'echo'};
 if(!returning&&Object.hasOwn(loot,id)){
   stow(c.gear,loot[id]);
   note+=' · '+items[loot[id]].name+' added to inventory';
 }
 return note;
}
export function campaignObjective(g:Game){
  const c=g.campaign;
  if(!c)return '';
  const p=c.expedition;
  if(c.stage>=CISTERN_STAGE.complete)return 'Chapter XIV complete · Iva has taken her seat';
  if(c.stage===CISTERN_STAGE.rescued)return c.zone==='cistern'?'Bring Iva out by the south stair':'Bring Iva to Elder Elara in Greyhaven';
  if(c.stage>=HARBOUR_STAGE.complete){
    if(c.zone!=='cistern')return 'Open the hatch on the south side of Greyhaven’s fountain';
    if(c.stage===CISTERN_STAGE.quiet)return 'Open the air lock on the north wall of the organ chamber';
    if(c.stage===CISTERN_STAGE.answered)return p?.bridgeAcross?'Turn the bridge north–south at its centre':'Follow the north gallery to the Stone Choir';
    if(!p?.bridgeAcross)return 'Turn the bridge east–west at its centre';
    return p.pumpLog?'Use the pump log to find Iva’s voice at the west pipes':'Look for the pump log in the east gallery';
  }
  if(c.stage===HARBOUR_STAGE.home)return 'Speak to Elder Elara by the fountain in Greyhaven';
  if(c.stage>=ASSIZE_STAGE.complete){
    if(c.zone!=='harbour')return 'Take the south door of the hearing chamber in the Last Assize';
    if(c.stage===HARBOUR_STAGE.clear)return 'Sail to Greyhaven from the tip of the south pier';
    if(c.stage===HARBOUR_STAGE.lit)return 'Follow the central pier south and defeat the Wreckwyrm';
    if(p?.firstBeacon)return p.firstBeacon==='west'?'Light the east beacon across the outer span':'Light the west beacon across the outer span';
    return 'Light both beacons. West first weakens the wave. East first stops mana loss.';
  }
  if(c.stage>=ASSIZE_STAGE.arrived){
    if(c.zone!=='assize')return 'Return to the Last Assize through the court stair beyond the West Weir register';
    if(c.stage===ASSIZE_STAGE.marshalDefeated)return 'Lift the emergency order at the east bench';
    return p?.westEnding==='record'?'Take the north gallery to the hearing chamber':'Take the south service passage to the hearing chamber';
  }
  if(c.stage===WEST_STAGE.complete)return 'Take the court stair through the northeast door in the West Weir’s register chamber';
  if(c.stage>=WEST_STAGE.arrived){
    if(c.zone!=='westweir')return 'Return to the West Weir through the observatory conduit';
    if(c.stage===WEST_STAGE.regentDefeated)return 'Open the final register at the east end of the flood chamber';
    return p?.westDrained?'Follow the lower gallery east to the Regent':'Find the pump valve in the north alcove and drain the lower gallery';
  }
  if(c.stage===SKY_STAGE.complete)return 'Take the northeast hatch in the dome to reach the West Weir';
  if(c.stage>=SKY_STAGE.arrived){
    if(c.zone!=='observatory')return 'Return to the observatory through the smelting hall';
    if(c.stage===SKY_STAGE.astronomerDefeated)return 'Release the borrowed years below the telescope';
    return p?.skyLens?'Enter the dome and confront the Astronomer':'Set the transit lens on the north terrace. The keeper’s log gives its bearing.';
  }
  if(c.stage===MINT_STAGE.complete)return 'Take the door at the northeast corner of the smelting hall to reach the observatory';
  if(c.stage>=MINT_STAGE.arrived){
    if(c.zone!=='mint')return 'Return to the Crown Mint through the eastern court door';
    if(c.stage===MINT_STAGE.assayerDefeated)return 'Release the clamp at the far end of the smelting hall';
    return p?.capitalVerdict==='public'?'Use the north passage to reach the smelting hall':'Use the south service passage to reach the smelting hall';
  }
  if(c.stage===CAPITAL_STAGE.complete)return 'Take the door at the northeast corner of the court to reach the Crown Mint';
  if(c.stage>=CAPITAL_STAGE.arrived){
    if(c.zone!=='capital')return 'Return to the capital through the eastern door of the Root Archive';
    if(c.stage===CAPITAL_STAGE.magistrateDefeated)return 'Open the public docket behind the court bench';
    if(!p?.capitalOrders&&!p?.capitalWitness)return 'Find the orders in the north records yard and Lys in the south alley';
    if(!p.capitalOrders)return 'Find the orders in the north records yard';
    if(!p.capitalWitness)return 'Find Lys in the south alley';
    return 'Enter the court at the east end of the street';
  }
  if(c.stage===ARCHIVE_STAGE.complete)return 'Take the eastern passage behind the living roll to reach the capital';
  if(c.stage>=ARCHIVE_STAGE.briefed){
    if(c.zone!=='rootarchive')return 'Take the old door beside the council hall in Greyhaven';
    if(c.stage===ARCHIVE_STAGE.registrarDefeated)return 'Restore the living roll in the eastern chamber';
    if(p?.archiveSeal)return 'Find the Red Registrar in the eastern archive';
    return p?.meridianEnding==='keep'?'Find the listening door on the north branch':'Take the survivors’ testimony to the south counter';
  }
  if(c.stage===MERIDIAN_STAGE.complete)return c.zone==='meridian'
    ?'Take the mountain path by the watchfire back to Greyhaven'
    :'Talk to Elara in Greyhaven about the fourth bell';
  if(c.stage>=MERIDIAN_STAGE.arrived&&c.zone!=='meridian')return 'Take the service lift in the Wickglass casting chamber';
  if(c.stage===MERIDIAN_STAGE.echoDefeated)return 'Touch the last mirror beyond the bridge';
  if(c.stage===MERIDIAN_STAGE.aligned)return 'Cross the inner bridge and defeat the echo';
  if(c.stage===MERIDIAN_STAGE.arrived)return `Read the inscription and sound the resonators · ${p?.meridianNotes??0} / 3`;
  if(c.stage===WICKGLASS_STAGE.complete)return 'Take the service lift east of the Wickglass casting mould';
  if(c.stage===WICKGLASS_STAGE.wardenDefeated)return 'Return the names in the eastern casting chamber';
  if(c.stage===WICKGLASS_STAGE.witness){
    if(c.zone!=='wickglass')return 'Return to Wickglass by the lockboat';
    if(p?.wickglassLedger||p?.wickglassSluice)return 'Enter the bell foundry and face the Hollow Cantor';
    return 'Find the night register to the north or release the service sluice to the south';
  }
  if(c.stage===WICKGLASS_STAGE.arrived)return c.zone==='wickglass'?'Find Merrin by the watch shelter':'Take the lockboat back to Wickglass';
  if(c.stage===PILINGS_STAGE.complete)return 'Take the lockboat east of the witness cylinder in White Pilings';
  if(c.stage===PILINGS_STAGE.guardianDefeated)return 'Release the witness cylinder in the station’s east chamber';
  if(c.stage===PILINGS_STAGE.reunited){
    if(c.zone!=='pilings')return 'Return to the White Pilings by the canal skiff';
    if(pilingsGateOpen(g))return 'Enter the siphon station and face the Undertow Warden';
    const set=Number(!!p?.northRatchet)+Number(!!p?.southRatchet);
    return `Set the north and south counterweights · ${set} / 2`;
  }
  if(c.stage===PILINGS_STAGE.arrived)return c.zone==='pilings'?'Meet Lys beside the lantern camp on the causeway':'Return to the White Pilings and meet Lys';
  if(c.stage===RIVER_STAGE.complete)return 'Take the skiff from the north landing of the Weir Archive';
  if(c.stage===RIVER_STAGE.keeperDefeated)return 'Read the register in the east chamber of the Weir Archive';
  if(c.stage===RIVER_STAGE.gateOpen)return 'Enter the Weir Archive and face the Keeper of Names';
  if(c.stage===ESTUARY_STAGE.joined)return c.zone==='river'
    ?'Follow the channel north to the hoist and lift the archive grille'
    :'Go to the mooring east of the boathouse and take Neris’s ferry downriver';
  if(c.stage===5&&!cryptAccess(g))return 'Search the annealing wing for the courier’s ledger, or relight its two burners';
  if(c.stage===ESTUARY_STAGE.sluice&&!p?.freight&&!lowWater(g))return 'Cross the floating walkway and search the warehouse for the freight register';
  if(c.stage===ESTUARY_STAGE.drained){
    if(!p?.priorKeeperAccess){
      if(!p?.freight)return p?.culvert?'Find the freight register in the warehouse via the culvert':'Find the freight register. Use the floating walkway or unbolt the culvert below the quay';
      if(!p?.relayAligned)return lowWater(g)
        ?p?.signal?'Set the bell relay pins using the freight register':'Trace the bell signal beneath the quay'
        :'Lower the water, then return to the bell relay';
    }
    return lowWater(g)?'Cross the bell bridge and confront its Keeper':'Lower the water and cross the bell bridge';
  }
  return [
    'Speak to Elder Elara in Greyhaven','Clear the three threats on the Old Pine Road',
    'Continue through the glassworks entrance, or report to Elara','Investigate the abandoned glassworks',
    'Speak to Lys at the glassworks','Find the memory prism beneath the glassworks','Return to Elder Elara with the prism',
    'Speak to Elara about the bell beyond the pines','Cross the coastal bridge off Old Pine Road and find the ferrymaster',
    'Turn the sluice wheel above Saltreach','Descend under the quay and find the source of the bell',
    c.bellShortcut?'Meet Lys at the mooring by the cargo boat':'Climb the bell tower stairs and unbolt the door',
    'Follow the lower quay east and close the tide gate','Return to Neris at her boathouse',
  ][c.stage]??'';
}
export function travel(g:Game,zone:Zone){const c=g.campaign;if(!c||g.phase!=='explore')return false;if(zone==='road'&&c.stage<1||zone==='glassworks'&&c.stage<2||zone==='crypts'&&!cryptAccess(g))return false;
 if(zone==='cistern'&&c.stage<HARBOUR_STAGE.complete)return false;
 if(zone==='harbour'&&c.stage<ASSIZE_STAGE.complete)return false;
 if(zone==='assize'&&c.stage<WEST_STAGE.complete)return false;
 if(zone==='westweir'&&c.stage<SKY_STAGE.complete)return false;
 if(zone==='observatory'&&c.stage<MINT_STAGE.complete)return false;
 if(zone==='mint'&&c.stage<CAPITAL_STAGE.complete)return false;
 if(zone==='capital'&&c.stage<ARCHIVE_STAGE.complete)return false;
 if(zone==='rootarchive'&&c.stage<ARCHIVE_STAGE.briefed)return false;
 if(zone==='meridian'&&c.stage<WICKGLASS_STAGE.complete)return false;
 if(zone==='wickglass'&&c.stage<PILINGS_STAGE.complete)return false;
 if(zone==='pilings'&&c.stage<RIVER_STAGE.complete)return false;
 if(zone==='river'&&c.stage<ESTUARY_STAGE.joined)return false;
 if(zone==='annealing'&&c.stage<2||zone==='warehouse'&&c.stage<ESTUARY_STAGE.sluice)return false;
 if(zone==='estuary'&&c.stage<ESTUARY_STAGE.trail||zone==='lockworks'&&(c.stage<ESTUARY_STAGE.drained||!lowWater(g)))return false;
 const leaving=CAMPAIGN_PATROLS.find(group=>group.zone===c.zone&&group.zone!==zone);
 for(const site of leaving?.sites??[])if(g.cleared.has(site.id)&&!g.roaming.has(site.id))g.respawnAt[site.id]??=g.playTime+PATROL_DELAY;
 if(zone==='pilings'&&c.stage===RIVER_STAGE.complete)c.stage=PILINGS_STAGE.arrived;
 if(zone==='wickglass'&&c.stage===PILINGS_STAGE.complete)c.stage=WICKGLASS_STAGE.arrived;
 if(zone==='meridian'&&c.stage===WICKGLASS_STAGE.complete)c.stage=MERIDIAN_STAGE.arrived;
 if(zone==='capital'&&c.stage===ARCHIVE_STAGE.complete)c.stage=CAPITAL_STAGE.arrived;
 if(zone==='mint'&&c.stage===CAPITAL_STAGE.complete)c.stage=MINT_STAGE.arrived;
 if(zone==='observatory'&&c.stage===MINT_STAGE.complete)c.stage=SKY_STAGE.arrived;
 if(zone==='westweir'&&c.stage===SKY_STAGE.complete)c.stage=WEST_STAGE.arrived;
 if(zone==='cistern'&&c.stage===HARBOUR_STAGE.complete)c.stage=CISTERN_STAGE.arrived;
 if(zone==='harbour'&&c.stage===ASSIZE_STAGE.complete)c.stage=HARBOUR_STAGE.arrived;
 if(zone==='assize'&&c.stage===WEST_STAGE.complete)c.stage=ASSIZE_STAGE.arrived;
 c.zone=zone;if(!c.visited.includes(zone))c.visited.push(zone);g.position={...REGION_WORLDS[zone].spawn};g.direction=REGION_WORLDS[zone].direction;g.message='';return true;}
export function updateCampaignPatrols(g:Game){
  const c=g.campaign;
  if(!c)return;
  for(const {zone,sites} of CAMPAIGN_PATROLS){
    let slots=CAMPAIGN_PATROL_LIMIT-sites.filter(site=>g.roaming.has(site.id)).length;
    for(const site of sites){
      if(!g.cleared.has(site.id)||g.roaming.has(site.id))continue;
      const near=c.zone===zone&&(Math.hypot(site.x-g.position.x,site.y-g.position.y)<=3||
        regionSight(zone,g.position,site,g.gateOpen));
      if(near){delete g.respawnAt[site.id];continue;}
      g.respawnAt[site.id]??=g.playTime+PATROL_DELAY;
      if(slots>0&&g.playTime>=g.respawnAt[site.id]){
        g.roaming.add(site.id);
        delete g.respawnAt[site.id];
        slots--;
      }
    }
  }
}
export function campaignAction(g:Game,action:string,interactionOrigin?:Game['position']){const c=g.campaign;if(!c||g.phase!=='explore'&&!(action==='potion'&&g.phase==='combat'))return false;
 if(action==='accept'&&c.stage===0){c.stage=1;return true;}
 if(action==='report'&&c.stage===2){c.stage=3;g.gold+=35;grantXp(g,30);g.message='Road commission complete · +35 shards · +30 XP';return true;}
 if(action==='recruit'&&c.stage===4){c.recruited=true;c.stage=5;refreshStats(g);g.heroes[1].hp=g.heroes[1].maxHp;g.heroes[1].mp=g.heroes[1].maxMp;return true;}
 if(action==='ending'&&c.stage===6){c.stage=7;g.gold+=100;grantXp(g,100);return true;}
 if(action==='follow-bell'&&c.zone==='village'&&c.stage===ESTUARY_STAGE.rumor){c.stage=ESTUARY_STAGE.trail;return true;}
 if(action==='meet-neris'&&c.zone==='estuary'&&c.stage===ESTUARY_STAGE.trail){c.stage=ESTUARY_STAGE.sluice;return true;}
 const p=c.expedition??={};
 if(action==='elara'&&c.stage===CISTERN_STAGE.rescued&&c.zone==='village'&&interactionOrigin&&nearbyResident(g,interactionOrigin)?.id==='elara'){
   c.stage=CISTERN_STAGE.complete;
   g.gold+=280;
   grantXp(g,390);
   return true;
 }
 if(action==='elara'&&c.stage===HARBOUR_STAGE.home&&c.zone==='village'&&interactionOrigin&&nearbyResident(g,interactionOrigin)?.id==='elara'){
   c.stage=HARBOUR_STAGE.complete;
   g.gold+=260;
   grantXp(g,360);
   return true;
 }
 if(action==='lys-capital'&&c.stage===CAPITAL_STAGE.arrived&&!p.capitalWitness&&interactionOrigin&&nearbyResident(g,interactionOrigin)?.id===action){
   p.capitalWitness=true;
   return true;
 }
 const fixture=nearbyFixture(g);
 if((action==='capital-public'||action==='capital-sealed')&&fixture?.id==='capital-docket'&&c.stage===CAPITAL_STAGE.magistrateDefeated){
   p.capitalVerdict=action==='capital-public'?'public':'sealed';
   c.stage=CAPITAL_STAGE.complete;
   g.gold+=150;
   grantXp(g,200);
   return true;
 }
 if(fixture?.id==='sky-lens'&&action==='sky-aim-harbour'&&!p.skyLens){
   p.skyLens=true;
   return true;
 }
 if(fixture?.id==='west-release'&&c.stage===WEST_STAGE.regentDefeated&&(action==='west-copy'||action==='west-close')){
   p.westEnding=action==='west-copy'?'record':'private';
   c.stage=WEST_STAGE.complete;
   g.gold+=230;
   grantXp(g,320);
   return true;
 }
 if(fixture?.id==='cistern-pipes'&&action.startsWith('pipe-')&&p.pumpLog&&c.stage===CISTERN_STAGE.arrived){
   const {call,replies}=pipeSignal(p.firstBeacon);
   if(!replies.some(n=>action==='pipe-'+n&&n+call===7))return false;
   c.stage=CISTERN_STAGE.answered;
   grantXp(g,160);
   return true;
 }
 if(action===fixture?.id){
   if(action==='cistern-bridge'||action==='cistern-recall'){
     if(g.playTime-(p.bridgeTurnAt??-1)<BRIDGE_SECONDS)return false;
     p.bridgeAcross=!p.bridgeAcross;
     p.bridgeTurnAt=g.playTime;
     return true;
   }
   if(action==='cistern-book'&&!p.pumpLog){
     p.pumpLog=true;
     grantXp(g,120);
     return true;
   }
   if(action==='cistern-felt'&&!p.choirDamped){
     p.choirDamped=true;
     grantXp(g,175);
     return true;
   }
   if(action==='cistern-iva'&&c.stage===CISTERN_STAGE.quiet){
     c.stage=CISTERN_STAGE.rescued;
     return true;
   }
   if((action==='harbour-west'||action==='harbour-east')&&c.stage===HARBOUR_STAGE.arrived){
     const side=action==='harbour-west'?'west':'east';
     if(p.firstBeacon===side)return false;
     if(!p.firstBeacon)p.firstBeacon=side;
     else c.stage=HARBOUR_STAGE.lit;
     return true;
   }
   if(action==='harbour-wreck'&&!p.harbourWreck){
     p.harbourWreck=true;
     grantXp(g,155);
     g.gold+=35;
     return true;
   }
   if(action==='assize-cord'&&!p.assizeCord){
     p.assizeCord=true;
     grantXp(g,145);
     return true;
   }
   if(action==='assize-order'&&c.stage===ASSIZE_STAGE.marshalDefeated){
     c.stage=ASSIZE_STAGE.complete;
     g.gold+=250;
     grantXp(g,350);
     return true;
   }
   if(action==='west-drain'&&!p.westDrained){
     p.westDrained=true;
     p.westDrainAt=g.playTime;
     return true;
   }
   if(action==='west-covenant'&&!p.westCovenant){
     p.westCovenant=true;
     grantXp(g,135);
     return true;
   }
   if(action==='sky-contract'&&!p.skyContract){
     p.skyContract=true;
     grantXp(g,125);
     return true;
   }
   if(action==='sky-release'&&c.stage===SKY_STAGE.astronomerDefeated){
     c.stage=SKY_STAGE.complete;
     g.gold+=200;
     grantXp(g,285);
     return true;
   }
   if(action==='mint-ledger'&&!p.mintLedger){
     p.mintLedger=true;
     grantXp(g,100);
     return true;
   }
   if(action==='mint-crucible'&&c.stage===MINT_STAGE.assayerDefeated){
     c.stage=MINT_STAGE.complete;
     g.gold+=170;
     grantXp(g,240);
     return true;
   }
   if(action==='capital-orders'&&!p.capitalOrders){
     p.capitalOrders=true;
     return true;
   }
   if(action in EXPEDITION_FIXTURES){
     const id=action as keyof typeof EXPEDITION_FIXTURES;
     p[id]=true;
     if(id==='signal'&&p.freight)p.relayAligned=true;
     return true;
   }
   if(action==='drain-lock'||action==='raise-lock'){
     if(c.stage<ESTUARY_STAGE.sluice)return false;
     p.waterLow=action==='drain-lock';
     p.tideChangedAt=g.playTime;
     if(c.stage===ESTUARY_STAGE.sluice)c.stage=ESTUARY_STAGE.drained;
     if(p.waterLow)c.sluiceLoweredAt=g.playTime;
     return true;
   }
   if(action==='open-river-gate'){c.stage=RIVER_STAGE.gateOpen;return true;}
   if(action==='river-letters'&&!p.riverLetters){stow(c.gear,'pin');p.riverLetters=true;return true;}
   if(action==='river-register'){
     if(c.stage!==RIVER_STAGE.keeperDefeated)return false;
     c.stage=RIVER_STAGE.complete;
     g.gold+=45;
     grantXp(g,75);
     return true;
   }
   if(action==='northRatchet'||action==='southRatchet'){
     p[action]=true;
     g.message=pilingsGateOpen(g)?'Both counterweights are set. The station grille rises.':'The counterweight locks into place.';
     return true;
   }
   if(action==='pilings-stock'){
     p.pilingsStock=true;
     c.potions=Math.min(9,c.potions+2);
     return true;
   }
   if(action==='pilings-memory'&&c.stage===PILINGS_STAGE.guardianDefeated){
     c.stage=PILINGS_STAGE.complete;
     g.gold+=70;
     grantXp(g,95);
     return true;
   }
   if(action==='wickglass-ledger'||action==='wickglass-sluice'){
     if(action==='wickglass-ledger'){
       p.wickglassLedger=true;
       g.message='The night register bears a seal. The north procession gate is open.';
     }else{
       p.wickglassSluice=true;
       g.message='The culvert drains. The south service tunnel is clear.';
     }
     return true;
   }
   if(action==='wickglass-names'&&c.stage===WICKGLASS_STAGE.wardenDefeated){
     c.stage=WICKGLASS_STAGE.complete;
     g.gold+=95;
     grantXp(g,125);
     return true;
   }
   if(MERIDIAN_ORDER.some(id=>id===action)){
     const step=p.meridianNotes??0;
     if(action!==MERIDIAN_ORDER[step]){
       p.meridianNotes=0;
       g.message='The notes fall silent. Begin the sequence again.';
     }else{
       p.meridianNotes=step+1;
       if(p.meridianNotes===MERIDIAN_ORDER.length)c.stage=MERIDIAN_STAGE.aligned;
       g.message=c.stage===MERIDIAN_STAGE.aligned?'The three notes hold. The bridge gate opens.':`The note holds · ${p.meridianNotes} / 3`;
     }
     return true;
   }
   if(action==='meridian-tablet'&&!p.meridianRoster){
     p.meridianRoster=true;
     grantXp(g,85);
     return true;
   }
   if(action==='archive-echo'||action==='archive-affidavit'){
     const expectsOath=p.meridianEnding==='keep';
     if(p.archiveSeal||expectsOath!==(action==='archive-echo'))return false;
     p.archiveSeal=true;
     return true;
   }
   if(action==='archive-shelf'&&!p.archiveTransferList){
     p.archiveTransferList=true;
     grantXp(g,95);
     return true;
   }
   if(action==='archive-roll'&&c.stage===ARCHIVE_STAGE.registrarDefeated){
     c.stage=ARCHIVE_STAGE.complete;
     g.gold+=130;
     grantXp(g,175);
     return true;
   }
   if(action==='part-ways'){
     if(g.heroes[0].hp<=0)return false;
     releaseLys(c.gear);
     c.stage=ESTUARY_STAGE.alone;
     refreshStats(g);
     return true;
   }
   if(action==='secure-tide'){
     if(!g.cleared.has('tide-stray'))return false;
     c.stage=ESTUARY_STAGE.ferrymaster;
     return true;
   }
 }
 if(action==='report-courier'&&c.zone==='village'&&p.ledger&&!p.courierReported){
   p.courierReported=true;stow(c.gear,'seal');
   refreshStats(g);
   return true;
 }
 if(action==='return-lantern'&&c.zone==='estuary'&&p.lantern&&!p.lanternReturned){
   p.lanternReturned=true;
   g.gold+=30;
   c.potions=Math.min(9,c.potions+2);
   return true;
 }
 if(action==='return-river-letters'&&c.zone==='estuary'&&p.riverLetters&&!p.riverLettersReturned){
   p.riverLettersReturned=true;
   g.gold+=35;
   c.potions=Math.min(9,c.potions+2);
   return true;
 }
 if(action==='sail-with-neris'&&c.zone==='estuary'&&c.stage===ESTUARY_STAGE.ferrymaster){
   c.stage=ESTUARY_STAGE.joined;
   refreshStats(g);
   g.heroes[1].hp=g.heroes[1].maxHp;
   g.heroes[1].mp=g.heroes[1].maxMp;
   return true;
 }
 if(action==='lys-pilings'&&c.zone==='pilings'&&c.stage===PILINGS_STAGE.arrived&&Math.abs(g.position.x-PILINGS_LYS.x)+Math.abs(g.position.y-PILINGS_LYS.y)<=1){
   c.stage=PILINGS_STAGE.reunited;
   return true;
 }
 if(action==='merrin'&&c.zone==='wickglass'&&c.stage===WICKGLASS_STAGE.arrived&&Math.abs(g.position.x-WICKGLASS_MERRIN.x)+Math.abs(g.position.y-WICKGLASS_MERRIN.y)===1){
   c.stage=WICKGLASS_STAGE.witness;
   return true;
 }
 if(action==='elara-archive'&&c.zone==='village'&&c.stage===MERIDIAN_STAGE.complete){
   c.stage=ARCHIVE_STAGE.briefed;
   return true;
 }
 if((action==='meridian-keep'||action==='meridian-return-memory')&&fixture?.id==='meridian-memory'&&c.stage===MERIDIAN_STAGE.echoDefeated){
   p.meridianEnding=action==='meridian-keep'?'keep':'return';
   c.stage=MERIDIAN_STAGE.complete;
   g.gold+=115;
   grantXp(g,150);
   return true;
 }
 if(action==='rest'&&(c.zone==='village'||c.zone==='estuary'||fixture?.id==='pilings-camp'||fixture?.id==='wickglass-rest'||fixture?.id==='meridian-rest'||fixture?.id==='capital-rest'||fixture?.id==='mint-rest'||fixture?.id==='sky-rest'||fixture?.id==='west-rest'||fixture?.id==='assize-rest'||fixture?.id==='harbour-rest')&&partyNeedsRest(g)){
   const price=restCost(g);
   if(g.gold<price)return false;
   g.gold-=price;
   g.heroes.forEach((h,i)=>{if(activeHero(g,i)){h.hp=h.maxHp;h.mp=h.maxMp;}});
   return true;
 }
 if(action==='potion'&&c.potions>0){const hero=g.heroes.filter((_,i)=>activeHero(g,i)).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];if(hero.hp>=hero.maxHp)return false;c.potions--;hero.hp=Math.min(hero.maxHp,hero.hp+80);return true;}
 if(action==='buy-potion'&&c.zone==='village'&&g.gold>=12&&c.potions<9){g.gold-=12;c.potions++;return true;}
 return false;
}
export function roadMove(g:Game,relative:number){const c=g.campaign;if(!c||c.zone!=='road'||g.phase!=='explore')return null;const d=(g.direction+relative+4)%4,dirs=[[1,0],[0,1],[-1,0],[0,-1]],next={x:g.position.x+dirs[d][0],y:g.position.y+dirs[d][1]};if(regionWall('road',next.x,next.y))return false;return REGION_WORLDS.road.encounters.find(e=>e.x===next.x&&e.y===next.y&&encounterPresent(g,e.id))??next;}
export function crossPassage(g:Game,p=nearbyPassage(g)){
  if(!p||passageLocked(g,p))return false;
  const from=g.campaign!.zone,direction=g.direction;
  if(!travel(g,p.to))return false;
  if(p.id==='harbour-home'&&g.campaign!.stage===HARBOUR_STAGE.clear)g.campaign!.stage=HARBOUR_STAGE.home;
  if(p.id==='bell-stairs')g.campaign!.bellShortcut=true;
  if(p.id==='lock-culvert')(g.campaign!.expedition??={}).culvert=true;
  g.position={...p.spawn};
  g.direction=sharedScene(from,p.to)?(direction+regionRotation(from)-regionRotation(p.to)+4)%4:p.direction;
  return true;
}
