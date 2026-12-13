import type {Owner} from './equipment.ts';
import {COASTAL_GATE} from './estuary-world.ts';
import {regionOf,regionWall,regionObstacle,regionSight,nearbyPassage,passageLocked,passageHint,regionEncounter,revealRegion,roadThreat,encounterPresent} from './region-world.ts';
import {activeHero,campaignVictory,updateCampaignPatrols,CAMPAIGN_ENCOUNTERS,crossPassage,companion,PATROL_DELAY} from './campaign.ts';
import type {Campaign} from './campaign.ts';
import {ENCOUNTERS,START,CHEST,GATE,SHRINE,EXIT,DIRECTIONS,wall,same,reveal,lineOfSight,isBoss} from './world.ts';
import type {Point,CreatureKind,EncounterDef} from './world.ts';
export type Phase='explore'|'combat'|'victory'|'defeat'|'complete';
export type Skill='fracture'|'frost'|'heal'|'breakwater'|'hook';
export interface Hero {name:Owner;speed:number;recovery:number;guard:number;frost:number;heal:number;drain:number;hp:number;maxHp:number;mp:number;maxMp:number;clock:number;attack:number}
export interface Enemy {id:number;kind:CreatureKind;name:string;hp:number;maxHp:number;clock:number;windup:number;hurtAt:number;strikeAt:number;deathAt:number;stunned:number;frozen:boolean;target:number;tactic?:EncounterDef['tactic'];shell:boolean;riposte:boolean;attackCount:number;strength:number;bellDampened?:boolean;choirDamped?:boolean;firstBeacon?:'west'|'east'}
export interface Battle {encounter:string;enemies:Enemy[];target:number;time:number;paused:boolean;speed:number;queue:Skill[];cooldowns:Record<Skill,number>;shield:number;exposed:boolean;globalCooldown:number}
export interface Feedback {id:number;kind:'hit'|'hurt'|'heal'|'ice'|'break'|'guard';text:string;enemy?:number;hero?:number;source?:number;skill?:Skill;guarded?:boolean;time:number}
export interface Game {campaign?:Campaign;phase:Phase;position:Point;direction:number;heroes:Hero[];battle:Battle|null;cleared:Set<string>;roaming:Set<string>;respawnAt:Record<string,number>;seen:Set<string>;key:boolean;gateOpen:boolean;chestOpen:boolean;shrineUsed:boolean;gold:number;message:string;feedback:Feedback[];eventId:number;playTime:number}
export const CREATURES:Record<CreatureKind,{name:string;hp:number;attack:number;period:number;windup:number;skill:string;tip:string}>={
  scavenger:{name:'Glass Scavenger',hp:115,attack:16,period:2.4,windup:1.6,skill:'Crystal Bite',tip:'Fracture breaks its crystalline shell.'},
  wraith:{name:'Lantern Watcher',hp:150,attack:26,period:3,windup:2.1,skill:'Devouring Light',tip:'Interrupt its spell with Frost Shard.'},
  sentinel:{name:'The Faceless Warden',hp:580,attack:36,period:4.1,windup:2.6,skill:'Warden’s Judgment',tip:'Its heavy strikes threaten the entire party. Save Frost Shard to interrupt them.'},
  hound:{name:'Cinder Hound',hp:98,attack:15,period:1.75,windup:1.25,skill:'Hamstring',tip:'The hound strikes quickly. Save Fracture for its heavier Pounce.'},
  newt:{name:'Sump Newt',hp:122,attack:19,period:2.55,windup:1.8,skill:'Split Bite',tip:'Interrupt Split Bite. Brace when the newt sweeps the party with its tail.'},
  moth:{name:'Marrow Moth',hp:132,attack:19,period:2.8,windup:1.9,skill:'Bone Dust',tip:'Interrupt Bone Dust before it closes off your skills. Breakwater wards off the effect.'},
  quill:{name:'Inkwell Scribe',hp:149,attack:23,period:2.95,windup:1.95,skill:'Ink Siphon',tip:'Interrupt Ink Siphon to keep your mana. Its second attack hits the whole party.'},
  bat:{name:'Rafter Fiend',hp:151,attack:30,period:1.75,windup:1.4,skill:'Screech',tip:'Interrupt Screech to keep your skills. A wing strike hits both heroes.'},
  snail:{name:'Jade Helix',hp:174,attack:29,period:2.55,windup:1.8,skill:'Crystal Spit',tip:'Break the spiral shell with Fracture. Block Crystal Spit to prevent regrowth.'},
  choir:{name:'The Stone Choir',hp:872,attack:43,period:3.74,windup:2.42,skill:'Full Organ',tip:'Brace for Full Organ. Interrupt Discord before the pipes silence both heroes.'},
  reef:{name:'Coral Mauler',hp:146,attack:30,period:1.9,windup:1.36,skill:'Raking Bite',tip:'Interrupt Raking Bite. Its spine volley hits both heroes.'},
  veil:{name:'Widow’s Veil',hp:159,attack:26,period:2.48,windup:1.82,skill:'Nettle Bloom',tip:'Breakwater halves the sting’s mana drain. Interrupt Nettle Bloom.'},
  wyrm:{name:'The Wreckwyrm',hp:810,attack:41,period:3.72,windup:2.46,skill:'Keelbreaker',tip:'Brace for Keelbreaker. Interrupt Salvage before the wyrm rebuilds its scales.'},
  kite:{name:'Leadwing Kite',hp:137,attack:26,period:2.1,windup:1.55,skill:'Glass Dive',tip:'Interrupt Glass Dive. Breakwater can soften a shower of shards.'},
  effigy:{name:'Wax Effigy',hp:151,attack:27,period:2.7,windup:1.85,skill:'Seal Press',tip:'Fracture cracks the wax coat. Breakwater protects your skills from Seal Press.'},
  marshal:{name:'The Bell Marshal',hp:765,attack:40,period:3.85,windup:2.55,skill:'Emergency Toll',tip:'Brace for the Toll. Interrupt Call to Order and let Appeal Denied pass.'},
  lamprey:{name:'Blind Chainmouth',hp:138,attack:26,period:2.05,windup:1.55,skill:'Latch',tip:'Interrupt Latch to protect your mana. Its thrash catches both heroes.'},
  shellback:{name:'Porcelain Shellback',hp:156,attack:25,period:2.85,windup:1.9,skill:'Claw Lock',tip:'Fracture splits the shell. Brace for the sweeping Breaker Claw.'},
  regent:{name:'The Flood Regent',hp:735,attack:39,period:3.85,windup:2.54,skill:'Surge',tip:'Brace for Surge. Interrupt Reclamation or block it with Breakwater to stop the Regent healing.'},
  crescent:{name:'Crescent Stalker',hp:116,attack:24,period:1.75,windup:1.25,skill:'Lunar Snap',tip:'The stalker is fast. Save Breakwater for Mooncleave.'},
  armillary:{name:'Armillary Eye',hp:156,attack:24,period:2.65,windup:1.9,skill:'Fixed Star',tip:'Break its focus before Fixed Star disables the party’s skills.'},
  astronomer:{name:'The Veiled Astronomer',hp:750,attack:38,period:3.85,windup:2.6,skill:'Falling Zenith',tip:'Brace for Falling Zenith. Interrupt Borrowed Time and wait out Parallax.'},
  scarab:{name:'Lockjaw Scarab',hp:138,attack:21,period:2.55,windup:1.75,skill:'Shear',tip:'Break the scarab’s shell with Fracture. Brace for its sweeping attack.'},
  scrip:{name:'Scrip Revenant',hp:142,attack:24,period:2.6,windup:1.85,skill:'Levy',tip:'Interrupt Levy to keep your mana. Its flurry targets the whole party.'},
  assayer:{name:'The Hollow Assayer',hp:640,attack:37,period:3.85,windup:2.55,skill:'Slag Hammer',tip:'Brace for Slag Hammer. Fracture breaks the armour it casts during Rekindle.'},
  magistrate:{name:'The Gilt Magistrate',hp:595,attack:36,period:3.85,windup:2.45,skill:'Writ of Seizure',tip:'Interrupt Writ of Seizure. Brace for Sentence. Its attacks quicken below half health.'},
};
export const SKILLS:Record<Skill,{name:string;cost:number;cooldown:number;hero:number;description:string}>={
  fracture:{name:'Fracture',cost:5,cooldown:5,hero:0,description:'Deals 38 damage and interrupts the target.'},
  frost:{name:'Frost Shard',cost:7,cooldown:7,hero:1,description:'Deals 30 damage. Interrupts and freezes the target for 2 seconds.'},
  breakwater:{name:'Breakwater',cost:7,cooldown:8,hero:1,description:'Halves the next enemy strike within 8 seconds.'},
  hook:{name:'Hook Feint',cost:6,cooldown:7,hero:1,description:'Deals damage and makes the next Fracture hit 50% harder.'},
  heal:{name:'Mending Seal',cost:9,cooldown:10,hero:1,description:'Restores 58 HP to the most wounded ally.'},
};
export function partySkills(g:Game):Skill[]{
  if(companion(g)==='lys')return ['fracture','frost','heal'];
  if(companion(g)==='neris')return ['fracture','breakwater','hook'];
  return ['fracture'];
}
export function createGame():Game{
  const g:Game={phase:'explore',position:{...START},direction:0,heroes:[
    {name:'Kael',hp:180,maxHp:180,mp:32,maxMp:32,clock:0,attack:12,speed:100,recovery:0,guard:0,frost:0,heal:0,drain:0},
    {name:'Lys',hp:140,maxHp:140,mp:44,maxMp:44,clock:0,attack:9,speed:85,recovery:0,guard:0,frost:0,heal:0,drain:0},
  ],battle:null,cleared:new Set(),roaming:new Set(),respawnAt:{},seen:new Set(),key:false,gateOpen:false,chestOpen:false,shrineUsed:false,gold:0,message:'',feedback:[],eventId:0,playTime:0};
  reveal(g.seen,g.position,false);return g;
}
function emit(g:Game,kind:Feedback['kind'],text:string,enemy?:number,hero?:number,visual:Pick<Feedback,'source'|'skill'|'guarded'>={}){g.feedback.push({...visual,id:++g.eventId,kind,text,enemy,hero,time:g.battle?.time??0});if(g.feedback.length>25)g.feedback.shift();}
export const PATROL_SITES=['first','pair','passage'] as const;
export const RESPAWN_DELAY=PATROL_DELAY;
export function encounterActive(g:Game,id:string){return encounterPresent(g,id);}
export function updateRespawns(g:Game){
 if(g.phase!=='explore')return;
 if(g.campaign){updateCampaignPatrols(g);return;}
 if(PATROL_SITES.some(id=>g.roaming.has(id)))return;
 for(const id of PATROL_SITES){
  if(!g.cleared.has(id))continue;
  const e=ENCOUNTERS.find(e=>e.id===id)!;
  if(Math.hypot(e.x-g.position.x,e.y-g.position.y)<3||lineOfSight(g.position,e,g.gateOpen)){g.respawnAt[id]=g.playTime+RESPAWN_DELAY;continue;}
  g.respawnAt[id]??=g.playTime+RESPAWN_DELAY;if(g.playTime<g.respawnAt[id])continue;
  g.roaming.add(id);g.message='Distant footsteps echo through the crypts.';break;
 }
}
export function beginBattle(g:Game,encounter:EncounterDef){
  if(g.phase!=='explore'||!encounterActive(g,encounter.id))return false;
  const d=CREATURES[encounter.kind],hp=Math.round(d.hp*(encounter.strength??1));
  g.battle={encounter:encounter.id,enemies:[{id:0,kind:encounter.kind,name:encounter.name??d.name,hp,maxHp:hp,clock:0,windup:0,hurtAt:-100,strikeAt:-100,deathAt:-100,stunned:0,frozen:false,target:0,tactic:encounter.tactic,shell:encounter.tactic==='shell',riposte:false,attackCount:0,strength:encounter.strength??1}],target:0,time:0,paused:false,speed:1,queue:[],cooldowns:{fracture:0,frost:0,heal:0,breakwater:0,hook:0},shield:0,exposed:false,globalCooldown:0};
  if(encounter.kind==='choir')g.battle.enemies[0].choirDamped=!!g.campaign?.expedition?.choirDamped;
  if(encounter.kind==='wyrm')g.battle.enemies[0].firstBeacon=g.campaign?.expedition?.firstBeacon;
  if(encounter.kind==='marshal')g.battle.enemies[0].bellDampened=!!g.campaign?.expedition?.assizeCord;
  g.heroes.forEach(h=>{h.clock=0;h.recovery=0;});g.feedback=[];g.phase='combat';
  g.message=encounter.kind==='snail'?d.tip:encounter.tactic==='shell'?'Fracture breaks the creature’s shell. Ordinary blows glance off.'
    :encounter.tactic==='riposte'?'The creature punishes interruptions during Riposte stance. Let its normal attack pattern guide you.'
    :encounter.tactic==='undertow'?'Interrupt the anchor blow. Use Breakwater to brace for Undertow.'
    :encounter.tactic==='recital'?'Interrupt Name Theft to keep your mana. Use Breakwater to survive Shattering Peal.'
    :encounter.tactic==='mirror'?'Interrupt Shardfall. When the echo mirrors your stance, use Breakwater and allow its reply to land.'
    :encounter.tactic==='redaction'?'Interrupt Redaction or protect the party with Breakwater. Do not interrupt a countersign.'
    :d.tip;return true;
}
export function encounterAhead(g:Game){
  const [dx,dy]=DIRECTIONS[g.direction];
  return (g.campaign?regionOf(g).encounters:ENCOUNTERS).find(e=>encounterActive(g,e.id)&&e.x===g.position.x+dx&&e.y===g.position.y+dy&&!regionObstacle(g,e)&&(g.campaign?regionSight(g.campaign.zone,g.position,e,g.gateOpen):lineOfSight(g.position,e,g.gateOpen)));
}
export function move(g:Game,relative:number){
  if(g.phase!=='explore')return false;
  const direction=(g.direction+relative+4)%4,[dx,dy]=DIRECTIONS[direction];
  const next={x:g.position.x+dx,y:g.position.y+dy};
  const threshold=g.campaign&&regionOf(g).passages.find(p=>p.exitDirection===direction&&same(p,g.position));
  if(threshold){
    if(passageLocked(g,threshold)){g.message=passageHint(g,threshold);return false;}
    return crossPassage(g,threshold);
  }
  if(g.campaign?regionWall(g.campaign.zone,next.x,next.y):wall(next.x,next.y)){g.message='The way is blocked.';return false;}
  const obstacle=regionObstacle(g,next);
  if(obstacle){g.message=obstacle;return false;}
  if(g.campaign){const p=regionOf(g).passages.find(p=>p.exitDirection===undefined&&same(p,next));if(p){if(passageLocked(g,p)){g.message=passageHint(g,p);return false;}if(crossPassage(g,p))return true;}if(regionOf(g).residents.some(n=>same(n,next)&&!(n.id==='lys'&&g.campaign!.recruited))){g.message='Move forward to approach, then interact to speak.';return false;}}
  if((!g.campaign||g.campaign.zone==='crypts')&&same(next,GATE)&&!g.gateOpen){g.message=g.key?'The gate is locked. Interact to use the key.':'A copper key is needed.';return false;}
  const encounter=(g.campaign?regionOf(g).encounters:ENCOUNTERS).find(e=>encounterActive(g,e.id)&&same(e,next));
  if(encounter){g.direction=direction;beginBattle(g,encounter);return false;}
  g.position=next;if(g.campaign)revealRegion(g);else reveal(g.seen,next,g.gateOpen);g.message=locationHint(g);
  if(!g.campaign&&same(next,EXIT)&&g.cleared.has('guardian')){g.phase=g.campaign?'explore':'complete';g.message='Silence returns to the Glass Crypts.';return true;}
  const ahead=roadThreat(g)??encounterAhead(g);if(ahead){faceThreat(g,ahead);beginBattle(g,ahead);}
  return true;
}
export function turn(g:Game,delta:number){if(g.phase!=='explore')return;g.direction=(g.direction+delta+4)%4;if(g.campaign)revealRegion(g);else reveal(g.seen,g.position,g.gateOpen);g.message=locationHint(g);const e=roadThreat(g)??encounterAhead(g);if(e){faceThreat(g,e);beginBattle(g,e);}}
export function locationHint(g:Game){
  if(g.campaign){
    const p=nearbyPassage(g);
    if(p)return passageHint(g,p);
    if(g.campaign.zone==='road'&&Math.abs(g.position.x-COASTAL_GATE.x)+Math.abs(g.position.y-COASTAL_GATE.y)===1)
      return regionObstacle(g,COASTAL_GATE)??'';
    if(g.campaign.zone!=='crypts')return '';
  }
  if(same(g.position,CHEST)&&!g.chestOpen)return'Interact to open the chest.';
  if(same(g.position,SHRINE)&&!g.shrineUsed)return'Interact to restore your party at the spring.';
  if(!g.gateOpen&&Math.abs(g.position.x-GATE.x)+Math.abs(g.position.y-GATE.y)===1)return g.key?'Interact to unlock the gate.':'The gate is locked.';
  return'';
}
export function interact(g:Game){
  if(g.phase!=='explore')return;
  if(g.campaign){const p=nearbyPassage(g);if(p){if(p.id==='pine-gate'&&g.campaign.stage>=1&&!g.campaign.villageGateOpen){g.campaign.villageGateOpen=true;g.campaign.gateOpenedAt=g.playTime;g.message='The pine gate opens. Walk through to leave Greyhaven.';return;}if(passageLocked(g,p)||p.exitDirection!==undefined&&!same(p,g.position)){g.message=passageHint(g,p);return;}crossPassage(g);return;}if(g.campaign.zone!=='crypts'){g.message=locationHint(g);return;}}
  if(same(g.position,CHEST)&&!g.chestOpen){g.chestOpen=true;g.key=true;g.gold+=30;g.message='Copper key found · +30 shards';return;}
  if(same(g.position,SHRINE)&&!g.shrineUsed){g.shrineUsed=true;for(const h of g.heroes){h.hp=h.maxHp;h.mp=h.maxMp;}g.message='The spring restores all HP and MP.';return;}
  if(!g.gateOpen&&Math.abs(g.position.x-GATE.x)+Math.abs(g.position.y-GATE.y)===1){if(g.key){g.gateOpen=true;if(g.campaign)revealRegion(g);else reveal(g.seen,g.position,true);g.message='The gate opens.';}else g.message='You need the copper key.';return;}
  g.message=locationHint(g);
}
/** Every encounter has one opponent. */
export function visibleEnemy(b:Battle){return b.enemies[0];}
export function livingTarget(g:Game){const b=g.battle;if(!b)return undefined;const e=visibleEnemy(b);return e?.hp>0?e:undefined;}
export function selectTarget(g:Game,id:number){const e=livingTarget(g);if(g.phase==='combat'&&e?.id===id)g.battle!.target=id;}
function damage(g:Game,e:Enemy,value:number,kind:Feedback['kind']='hit',source?:number,skill?:Skill){
  if(e.hp<=0)return;if(e.shell)value=Math.max(1,Math.round(value*.35));e.hp=Math.max(0,e.hp-value);e.hurtAt=g.battle!.time;emit(g,kind,`−${value}`,e.id,undefined,{source,skill});if(e.hp===0)e.deathAt=g.battle!.time;
}
export function skillPower(g:Game,skill:Skill){const level=g.campaign?.level??1;switch(skill){
  case 'fracture':return 38+(level-1)*6;
  case 'frost':return 30+(level-1)*5+g.heroes[1].frost;
  case 'heal':return 58+(level-1)*8+g.heroes[1].heal;
  case 'hook':return 22+(level-1)*4;
  case 'breakwater':return 8;
}}
export const SWING_RECOVERY=.45;
export function attackInterval(h:Hero){return 220/h.speed;}
export function canUse(g:Game,skill:Skill,checkGlobal=true){const b=g.battle,d=SKILLS[skill];return g.phase==='combat'&&!!b&&partySkills(g).includes(skill)&&g.heroes[d.hero].recovery<=0&&g.heroes[d.hero].hp>0&&g.heroes[d.hero].mp>=d.cost&&b.cooldowns[skill]<=0&&(!checkGlobal||b.globalCooldown<=0)&&!!livingTarget(g);}
export function enemyStrike(enemy:Enemy){
  const pattern=enemy.attackCount%2;
  switch(enemy.kind){
    case 'bat':return pattern===1
      ?{name:'Screech',party:false,multiplier:.88,interruptible:true,locksSkills:true}
      :{name:'Wing Strike',party:true,multiplier:.94,interruptible:false};
    case 'snail':return pattern===1
      ?{name:'Crystal Spit',party:false,multiplier:1.08,interruptible:true,regrowsShell:true}
      :{name:'Jade Splinters',party:true,multiplier:1.02,interruptible:false};
    case 'choir':switch(enemy.attackCount%3){
      case 1:return {name:enemy.choirDamped?'Muted Chord':'Full Organ',party:true,multiplier:enemy.choirDamped?.82:1.31,interruptible:false};
      case 2:return {name:'Discord',party:true,multiplier:1.06,interruptible:true,locksSkills:true};
      default:return {name:'Last Breath',party:false,multiplier:1.27,interruptible:true,manaDrain:22};
    }
    case 'reef':return pattern===1
      ?{name:'Raking Bite',party:false,multiplier:1.32,interruptible:true}
      :{name:'Spine Volley',party:true,multiplier:.88,interruptible:false};
    case 'veil':return pattern===1
      ?{name:'Salt Sting',party:true,multiplier:.72,interruptible:false,manaDrain:10}
      :{name:'Nettle Bloom',party:true,multiplier:.91,interruptible:true,locksSkills:true};
    case 'wyrm':switch(enemy.attackCount%3){
      case 1:return {name:'Keelbreaker',party:true,multiplier:enemy.firstBeacon==='west'?.75:1.28,interruptible:false};
      case 2:return {name:'Salvage',party:false,multiplier:1.1,interruptible:true,restoresHealth:.11};
      default:return {name:'Black Tide',party:true,multiplier:.92,interruptible:false,manaDrain:enemy.firstBeacon==='east'?0:19};
    }
    case 'kite':return pattern===0
      ?{name:'Glass Rain',party:true,multiplier:.88,interruptible:false}
      :{name:'Glass Dive',party:false,multiplier:1.26,interruptible:true};
    case 'effigy':return pattern===0
      ?{name:'Wax Hammer',party:false,multiplier:1.21,interruptible:true}
      :{name:'Seal Press',party:false,multiplier:.82,interruptible:true,locksSkills:true};
    case 'marshal':switch(enemy.attackCount%3){
      case 1:return enemy.bellDampened
        ?{name:'Muffled Toll',party:true,multiplier:.79,interruptible:true}
        :{name:'Emergency Toll',party:true,multiplier:1.24,interruptible:false};
      case 2:return {name:'Call to Order',party:true,multiplier:.82,interruptible:true,locksSkills:true};
      default:return {name:'Appeal Denied',party:false,multiplier:1.02,interruptible:true};
    }
    case 'lamprey':return pattern===0
      ?{name:'Shackle Thrash',party:true,multiplier:.88,interruptible:true}
      :{name:'Latch',party:false,multiplier:.89,interruptible:true,manaDrain:13};
    case 'shellback':return pattern===0
      ?{name:'Breaker Claw',party:true,multiplier:1,interruptible:false}
      :{name:'Claw Lock',party:false,multiplier:.93,interruptible:true,locksSkills:true};
    case 'regent':switch(enemy.attackCount%3){
      case 1:return {name:'Surge',party:true,multiplier:1.16,interruptible:false};
      case 2:return {name:'Reclamation',party:false,multiplier:.92,interruptible:true,restoresHealth:.12};
      default:return {name:'Broken Chain',party:true,multiplier:.93,interruptible:true,manaDrain:12};
    }
    case 'crescent':return pattern===0
      ?{name:'Mooncleave',party:true,multiplier:1.01,interruptible:false}
      :{name:'Lunar Snap',party:false,multiplier:.88,interruptible:true};
    case 'armillary':return pattern===0
      ?{name:'Crossing Orbit',party:true,multiplier:.87,interruptible:true}
      :{name:'Fixed Star',party:false,multiplier:.81,interruptible:true,locksSkills:true};
    case 'astronomer':switch(enemy.attackCount%3){
      case 1:return {name:'Falling Zenith',party:true,multiplier:1.18,interruptible:false};
      case 2:return {name:'Borrowed Time',party:true,multiplier:.69,interruptible:true,manaDrain:15};
      default:return {name:'Parallax',party:false,multiplier:1.00,interruptible:true};
    }
    case 'scarab':return pattern===0
      ?{name:'Claw Sweep',party:true,multiplier:.96,interruptible:false}
      :{name:'Shear',party:false,multiplier:1.1,interruptible:true};
    case 'scrip':return pattern===0
      ?{name:'Paper Flurry',party:true,multiplier:.94,interruptible:true}
      :{name:'Levy',party:false,multiplier:.72,interruptible:true,manaDrain:12};
    case 'assayer':switch(enemy.attackCount%3){
      case 1:return {name:'Slag Hammer',party:true,multiplier:1.18,interruptible:false};
      case 2:return {name:'Rekindle',party:false,multiplier:.85,interruptible:true};
      default:return {name:'Molten Due',party:true,multiplier:.82,interruptible:true,locksSkills:true};
    }
    case 'hound':return pattern===0
      ?{name:'Pounce',party:false,multiplier:1.4,interruptible:true}
      :{name:'Hamstring',party:false,multiplier:.88,interruptible:true};
    case 'newt':return pattern===0
      ?{name:'Tail Sweep',party:true,multiplier:.88,interruptible:false}
      :{name:'Split Bite',party:false,multiplier:1.16,interruptible:true};
    case 'moth':return pattern===0
      ?{name:'Wingbeat',party:true,multiplier:.91,interruptible:false}
      :{name:'Bone Dust',party:false,multiplier:.7,interruptible:true,locksSkills:true};
    case 'quill':return pattern===0
      ?{name:'Spilled Ink',party:true,multiplier:.89,interruptible:true}
      :{name:'Ink Siphon',party:false,multiplier:.72,interruptible:true,manaDrain:9};
    case 'magistrate':switch(enemy.attackCount%3){
      case 1:return {name:'Writ of Seizure',party:true,multiplier:.74,interruptible:true,locksSkills:true};
      case 2:return {name:'Sentence',party:true,multiplier:1.15,interruptible:false};
      default:return {name:'Forfeit',party:false,multiplier:1.22,interruptible:true,manaDrain:14};
    }
  }
  if(enemy.tactic==='redaction'){
    if(enemy.riposte)return {name:'Countersign',party:false,multiplier:1,interruptible:true};
    return {name:'Redaction',party:true,multiplier:.88,interruptible:true,locksSkills:true};
  }
  if(enemy.tactic==='mirror'){
    if(enemy.riposte)return {name:'Borrowed Strike',party:false,multiplier:1.04,interruptible:true};
    return {name:'Shardfall',party:true,multiplier:1.09,interruptible:true};
  }
  if(enemy.tactic==='recital'){
    if(enemy.attackCount%2!==0)return {name:'Name Theft',party:false,multiplier:.8,interruptible:true,manaDrain:12};
    return {name:'Shattering Peal',party:true,multiplier:1.21,interruptible:false,manaDrain:0};
  }
  if(enemy.tactic==='undertow'){
    if(enemy.attackCount%2===0)return {name:'Undertow',party:true,multiplier:1.28,interruptible:false};
    return {name:'Anchor Blow',party:false,multiplier:1,interruptible:true};
  }
  return {name:CREATURES[enemy.kind].skill,party:enemy.kind==='sentinel',multiplier:1,interruptible:true};
}
function strikeHero(g:Game,e:Enemy,index:number,multiplier=1){
  const hero=g.heroes[index],b=g.battle!;
  const armor=hero.guard;
  const hit=(CREATURES[e.kind].attack*e.strength*multiplier-armor)*(b.shield>0?.5:1);
  const amount=Math.max(1,Math.round(hit));
  hero.hp=Math.max(0,hero.hp-amount);
  emit(g,'hurt',`−${amount}`,undefined,index,{guarded:b.shield>0});
}
function execute(g:Game,skill:Skill){
  if(!canUse(g,skill))return false;const b=g.battle!,d=SKILLS[skill],hero=g.heroes[d.hero],enemy=livingTarget(g)!;
  hero.clock=0;hero.mp-=d.cost;b.cooldowns[skill]=d.cooldown;b.globalCooldown=.65;
  if(skill==='breakwater'){
    b.shield=skillPower(g,'breakwater');
    emit(g,'guard','Guarded',undefined,undefined,{source:d.hero,skill});
    g.message='Neris braces the party for the next strike.';
  }else if(skill==='hook'){
    b.exposed=true;
    damage(g,enemy,skillPower(g,'hook'),'hit',d.hero,skill);
    g.message='Neris opens the enemy’s guard.';
  }else if(skill==='heal'){
    const h=g.heroes.filter(h=>h.hp>0).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
    const amount=Math.min(skillPower(g,'heal'),h.maxHp-h.hp);h.hp+=amount;emit(g,'heal',`+${amount}`,undefined,g.heroes.indexOf(h),{source:d.hero,skill});
  }else{
    const braced=enemy.windup>0&&!enemyStrike(enemy).interruptible;
    const interrupted=enemy.windup>0&&!braced;
    const counter=interrupted&&enemy.riposte;
    const broken=skill==='fracture'&&enemy.shell;
    if(broken)enemy.shell=false;
    if(interrupted){
      enemy.windup=0;
      enemy.clock=0;
      enemy.riposte=false;
    }
    if(skill==='frost'){
      enemy.frozen=!counter&&!braced;
      if(enemy.frozen)enemy.stunned=2;
      damage(g,enemy,skillPower(g,'frost'),'ice',d.hero,skill);
    }else{
      enemy.frozen=false;
      if(interrupted&&!counter)enemy.stunned=Math.max(enemy.stunned,.6);
      damage(g,enemy,Math.round(skillPower(g,'fracture')*(b.exposed?1.5:1)),'break',d.hero,skill);
      b.exposed=false;
    }
    if(counter&&enemy.hp>0){
      enemy.strikeAt=b.time;
      strikeHero(g,enemy,d.hero,1.65);
      b.shield=0;
      g.message=`${enemy.name} ripostes against ${hero.name}!`;
    }else g.message=broken?'The shell shatters!':braced?'The surge keeps building. Brace with Breakwater.':interrupted?'Attack interrupted!':`${d.name} hits its target.`;
  }
  resolve(g);return true;
}
export function useSkill(g:Game,skill:Skill){
  const b=g.battle;if(!b||g.phase!=='combat')return false;
  if(b.paused){
    if(b.queue.includes(skill)){b.queue=b.queue.filter(s=>s!==skill);return true;}
    if(!canUse(g,skill,false))return false;
    const owner=SKILLS[skill].hero;
    b.queue=b.queue.filter(s=>SKILLS[s].hero!==owner);b.queue.push(skill);g.message='Action queued.';return true;
  }
  return execute(g,skill);
}
export function togglePause(g:Game){if(g.phase==='combat'&&g.battle){g.battle.paused=!g.battle.paused;g.message='';}}
function resolve(g:Game){
  const b=g.battle!;
  if(b.enemies.every(e=>e.hp<=0)){
    const returning=g.roaming.delete(b.encounter);
    if(PATROL_SITES.some(id=>id===b.encounter))g.respawnAt[b.encounter]=g.playTime+RESPAWN_DELAY;
    g.cleared.add(b.encounter);g.phase='victory';b.paused=false;b.queue=[];
    const warden=b.encounter==='guardian',keeper=b.encounter==='bell-keeper';
    const shards=isBoss(b.enemies[0].kind)?100:returning?10:20;
    g.gold+=shards;
    const advancement=campaignVictory(g,b.encounter,returning);
    const result=b.encounter==='cistern-choir'?'The Stone Choir falls silent.':b.encounter==='harbour-wyrm'?'The Wreckwyrm sinks beneath the pier.':b.encounter==='assize-marshal'?'The Bell Marshal falls.':b.encounter==='west-regent'?'The Flood Regent falls.':b.encounter==='sky-astronomer'?'The Veiled Astronomer falls.':b.encounter==='mint-assayer'?'The Hollow Assayer falls.':b.encounter==='capital-magistrate'?'The Gilt Magistrate falls.':b.encounter==='archive-registrar'?'The Red Registrar falls.':b.encounter==='meridian-double'?'Kael’s Echo breaks.':b.encounter==='wickglass-cantor'?'The Hollow Cantor falls.':b.encounter==='pilings-warden'?'The Undertow Warden falls.':b.encounter==='river-keeper'?'The Keeper of Names falls. The east chamber is clear.':keeper?'The Drowned Keeper falls. The bell goes still.':warden?(g.campaign?'The memory prism is yours. Greyhaven is waiting.':'The Warden has fallen. The exit lies ahead.'):returning?'Patrol defeated':'Passage cleared';
    g.message=`${result} · +${shards} shards`+(advancement?' · '+advancement:'');
  }else if(g.heroes.every((h,i)=>!activeHero(g,i)||h.hp<=0)){g.phase='defeat';b.paused=false;b.queue=[];g.message='Your expedition ends here. Return to the last saved checkpoint.';}
  else b.target=visibleEnemy(b).id;
}
export function tick(g:Game,dt:number){
  if(!Number.isFinite(dt)||dt<=0)return;
  if(g.phase==='explore'){g.playTime+=Math.min(dt,.1);updateRespawns(g);return;}
  const b=g.battle;if(g.phase!=='combat'||!b||b.paused)return;
  const elapsed=Math.min(dt,.1)*b.speed;
  // Fixed micro-steps prevent attack/interrupt races at accelerated speed.
  for(let remaining=elapsed;remaining>1e-8&&g.phase==='combat';){
    const step=Math.min(remaining,1/60);remaining-=step;b.time+=step;g.playTime+=step;
    b.globalCooldown=Math.max(0,b.globalCooldown-step);
    b.shield=Math.max(0,b.shield-step);
    for(const skill of Object.keys(SKILLS)as Skill[])b.cooldowns[skill]=Math.max(0,b.cooldowns[skill]-step);
    if(b.queue.length&&b.globalCooldown<=0){const skill=b.queue.shift()!;execute(g,skill);if(g.phase!=='combat')break;}
    for(const [index,h] of g.heroes.entries()){
      if(h.hp<=0||!activeHero(g,index))continue;
      h.recovery=h.recovery<=step+1e-9?0:h.recovery-step;
      const interval=attackInterval(h);
      h.clock+=step;
      // A paused command reserves this turn while the other hero's skill resolves.
      if(b.queue.some(skill=>SKILLS[skill].hero===index)){h.clock=Math.min(h.clock,interval);continue;}
      if(h.clock+1e-9<interval)continue;
      h.clock=Math.max(0,h.clock-interval);
      h.recovery=SWING_RECOVERY;
      const e=livingTarget(g);
      if(e){
        const before=e.hp;
        damage(g,e,h.attack,'hit',index);
        const drained=Math.min(h.maxHp-h.hp,Math.round((before-e.hp)*h.drain/100));
        if(drained>0){h.hp+=drained;emit(g,'heal','+'+drained,undefined,index);}
      }
      resolve(g);if(g.phase!=='combat')break;
    }
    if(g.phase!=='combat')break;
    for(const e of [visibleEnemy(b)]){
      if(e.hp<=0)continue;
      if(e.stunned>0){e.stunned=Math.max(0,e.stunned-step);continue;}
      const d=CREATURES[e.kind];
      if(e.windup>0){
        e.windup=Math.max(0,e.windup-step);
        if(e.windup===0){
          e.strikeAt=b.time;const living=g.heroes.map((h,i)=>({h,i})).filter(({h,i})=>h.hp>0&&activeHero(g,i));
          const strike=enemyStrike(e);
          const targets=strike.party?living:[living.find(({i})=>i===e.target)??living[0]];
          for(const {h,i} of targets){
            strikeHero(g,e,i,strike.multiplier);
            if(strike.manaDrain){
              const drained=Math.min(h.mp,b.shield>0?strike.manaDrain/2:strike.manaDrain);
              h.mp-=drained;
              if(drained>0)g.message=`${h.name} loses ${Math.ceil(drained)} MP to ${strike.name}.`;
            }
          }
          if(strike.regrowsShell&&b.shield<=0&&!e.shell){
            e.shell=true;
            g.message='The shell grows back. Use Fracture.';
          }
          if(strike.restoresHealth&&b.shield<=0){
            const restored=Math.min(e.maxHp-e.hp,Math.round(e.maxHp*strike.restoresHealth));
            e.hp+=restored;
            if(restored>0)g.message=`${e.name} reclaimed ${restored} HP.`;
          }
          if(strike.locksSkills&&b.shield<=0){
            for(const skill of Object.keys(b.cooldowns) as Skill[])b.cooldowns[skill]=Math.max(4,b.cooldowns[skill]);
            g.message=`${strike.name} locks the party’s skills for four seconds.`;
          }
          e.riposte=false;
          b.shield=0;e.target=activeHero(g,1)?(e.target+1)%2:0;e.clock=0;resolve(g);if(g.phase!=='combat')break;
        }
      }else{
        e.clock+=step;
        const hurried=(e.kind==='magistrate'||e.kind==='assayer'||e.kind==='astronomer'||e.kind==='regent'||e.kind==='marshal'||e.kind==='wyrm'||e.kind==='choir')&&e.hp<=e.maxHp/2;
        if(e.clock>=d.period*(hurried?.74:1)){
          e.windup=d.windup*(hurried?.87:1);
          e.clock=0;
          e.riposte=e.tactic==='riposte'&&e.attackCount%2===0||
            (e.tactic==='redaction'||e.tactic==='mirror'&&e.hp<=e.maxHp/2)&&e.attackCount%2===1;
          if(e.tactic==='mirror'&&e.attackCount%2===0&&e.hp<=e.maxHp/2&&!e.shell){
            e.shell=true;
            g.message='The echo forms a glass shell. Break it with Fracture.';
          }
          e.attackCount++;
          if((e.kind==='astronomer'||e.kind==='marshal')&&e.attackCount%3===0)e.riposte=true;
          if(e.kind==='assayer'&&e.attackCount%3===2){
            e.shell=true;
            g.message='Molten metal hardens over the Assayer. Break the shell with Fracture.';
          }
        }
      }
    }
  }
}
export function continueAfterBattle(g:Game){if(g.phase!=='victory')return;g.phase='explore';g.battle=null;g.feedback=[];g.message=locationHint(g);}
export function retreat(g:Game){if(g.phase!=='combat')return;g.phase='explore';g.battle=null;g.feedback=[];g.position=g.campaign?{...regionOf(g).spawn}:{...START};g.direction=g.campaign?regionOf(g).direction:0;g.message='Back at the entrance. Undefeated enemies have recovered.';}

export function encounterDefinition(id:string){return regionEncounter(id)??[...ENCOUNTERS,...CAMPAIGN_ENCOUNTERS].find(e=>e.id===id);}

function faceThreat(g:Game,e:EncounterDef){if(g.campaign?.zone!=='road')return;const dx=e.x-g.position.x,dy=e.y-g.position.y;g.direction=Math.abs(dx)>=Math.abs(dy)?dx>=0?0:2:dy>=0?1:3;}
