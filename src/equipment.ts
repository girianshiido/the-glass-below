import type {Game} from './engine.ts';
import {ESTUARY_STAGE} from './estuary-world.ts';

export const slots=['Weapon','Head','Body','Hands','Accessory'] as const;
export type Slot=typeof slots[number];
export const names=['Kael','Lys','Neris'] as const;
export type Owner=typeof names[number];
type Loadout=Partial<Record<Slot,string>>;
export interface Gear {bag:Record<string,number>; worn:Record<Owner,Loadout>}
export const labels={attack:'ATK',guard:'DEF',speed:'SPD',hp:'HP',mp:'MP',frost:'Frost',heal:'Healing',drain:'% leech'};
type Bonuses=Partial<Record<keyof typeof labels,number>>;
export interface Item {name:string;slot:Slot;price:number;users:readonly Owner[];bonus:Bonuses;stage?:number}
const all=names,front:Owner[]=['Kael','Neris'];
export const items:Record<string,Item>={
 iron:{name:'Iron sword',slot:'Weapon',price:12,users:['Kael'],bonus:{attack:3}},
 staff:{name:'Willow staff',slot:'Weapon',price:12,users:['Lys'],bonus:{attack:3}},
 spear:{name:'Boarding spear',slot:'Weapon',price:12,users:['Neris'],bonus:{attack:3}},
 tempered:{name:'Tempered blade',slot:'Weapon',price:45,users:['Kael'],bonus:{attack:8},stage:0},
 heavy:{name:'Heavy iron sword',slot:'Weapon',price:60,users:['Kael'],bonus:{attack:13,speed:-15},stage:0},
 sabre:{name:'Duelist’s sabre',slot:'Weapon',price:65,users:front,bonus:{attack:6,speed:15},stage:0},
 rime:{name:'Rimewood staff',slot:'Weapon',price:55,users:['Lys'],bonus:{attack:8,frost:5},stage:4},
 pike:{name:'Tide pike',slot:'Weapon',price:75,users:['Neris'],bonus:{attack:8,guard:2},stage:12},
 blood:{name:'Bloodglass blade',slot:'Weapon',price:175,users:front,bonus:{attack:10,drain:5},stage:14},
 cap:{name:'Leather cap',slot:'Head',price:24,users:all,bonus:{guard:1},stage:0},
 helm:{name:'Iron helm',slot:'Head',price:50,users:front,bonus:{guard:3,speed:-6},stage:0},
 circlet:{name:'Glass circlet',slot:'Head',price:56,users:['Lys','Neris'],bonus:{mp:9},stage:4},
 travel:{name:'Travel coat',slot:'Body',price:8,users:all,bonus:{}},
 warden:{name:'Warden leather',slot:'Body',price:40,users:all,bonus:{hp:20,guard:3},stage:0},
 mail:{name:'Chainmail',slot:'Body',price:90,users:front,bonus:{guard:7,speed:-12},stage:5},
 robe:{name:'Scholar’s robe',slot:'Body',price:70,users:['Lys'],bonus:{mp:12,heal:10},stage:4},
 gloves:{name:'Leather gloves',slot:'Hands',price:28,users:all,bonus:{speed:5},stage:0},
 gauntlets:{name:'Forge gauntlets',slot:'Hands',price:85,users:front,bonus:{attack:4,speed:-4},stage:6},
 charm:{name:'Frostglass charm',slot:'Accessory',price:30,users:['Lys'],bonus:{frost:8},stage:0},
 silver:{name:'Silver ring',slot:'Accessory',price:42,users:all,bonus:{mp:6},stage:0},
 tide:{name:'Tideglass ring',slot:'Accessory',price:125,users:all,bonus:{speed:10},stage:11},
 seal:{name:'Courier’s gloves',slot:'Hands',price:70,users:all,bonus:{speed:7,mp:3}},
 pin:{name:'Postmaster’s pin',slot:'Accessory',price:95,users:all,bonus:{hp:24,speed:4}},
 crown:{name:'Crypt diadem',slot:'Head',price:100,users:all,bonus:{guard:2,mp:6}},
 bell:{name:'Bellkeeper’s cuff',slot:'Hands',price:130,users:all,bonus:{attack:3,speed:6}},
 anchor:{name:'Keelguard',slot:'Body',price:190,users:front,bonus:{guard:6,hp:36}},
 echo:{name:'Meridian sabre',slot:'Weapon',price:240,users:front,bonus:{attack:13,speed:8}},
};
export function starter():Gear{
  return {bag:{},worn:{Kael:{Weapon:'iron',Body:'travel'},Lys:{Weapon:'staff',Body:'travel'},Neris:{Weapon:'spear',Body:'travel'}}};
}
export function stow(gear:Gear,id:string){
  gear.bag[id]=(gear.bag[id]??0)+1;
}
function take(gear:Gear,id:string){
  if(--gear.bag[id]===0)delete gear.bag[id];
}
export function releaseLys(gear:Gear){
  for(const id of Object.values(gear.worn.Lys))stow(gear,id);
  gear.worn.Lys={};
}
export function readGear(c:{gear?:unknown;stage:number;weapon?:unknown;armor?:unknown;charm?:unknown}):Gear|null{
  const valid=(v:unknown)=>!!v&&typeof v==='object'&&!Array.isArray(v);
  if(c.gear!==undefined){
    const g=c.gear as Gear;
    if(!valid(g)||!valid(g.bag)||!valid(g.worn)||Object.keys(g.worn).length!==3)return null;
    if(Object.entries(g.bag).some(([id,n])=>!Object.hasOwn(items,id)||!Number.isSafeInteger(n)||n<1||n>1000000))return null;
    for(const name of names){
      const worn=g.worn[name];
      if(!valid(worn)||Object.entries(worn).some(([slot,id])=>typeof id!=='string'||!Object.hasOwn(items,id)||items[id].slot!==slot||!items[id].users.includes(name)))return null;
    }
    return g;
  }
  if((c.weapon!=='iron'&&c.weapon!=='tempered')||(c.armor!=='travel'&&c.armor!=='warden')||typeof c.charm!=='boolean')return null;
  const g=starter();
  // Preserve old party-wide purchases for each current wearer, including their old kit.
  const second=c.stage>=ESTUARY_STAGE.joined?'Neris':'Lys';
  const owners:Owner[]=['Kael'];
  if(c.stage>=5&&(c.stage<ESTUARY_STAGE.alone||second==='Neris'))owners.push(second);
  for(const owner of owners){
    const worn=g.worn[owner];
    if(c.weapon==='tempered'){
      stow(g,worn.Weapon!);
      worn.Weapon=owner==='Kael'?'tempered':owner==='Lys'?'rime':'pike';
    }
    if(c.armor==='warden'){stow(g,'travel');worn.Body='warden';}
  }
  if(c.charm){
    if(owners.includes('Lys'))g.worn.Lys.Accessory='charm';
    else stow(g,'charm');
  }
  if(c.stage>=ESTUARY_STAGE.alone)g.worn.Lys={};
  return g;
}
export function stats(name:Owner,level:number,worn:Loadout,courier=false){
  const n=level-1,k=name==='Kael',l=name==='Lys';
  const result={attack:(k?13:l?7:10)+3*n,guard:0,speed:(k?100:l?85:115)+Math.floor(n/4),
    hp:(k?180:l?140:165)+n*(k?18:14),mp:(k?32:l?44:38)+4*n+(courier?4:0),frost:0,heal:0,drain:0};
  for(const id of Object.values(worn)){
    const bonus=items[id].bonus;
    for(const key of Object.keys(bonus) as (keyof Bonuses)[])result[key]+=bonus[key]!;
  }
  return result;
}
export function buy(g:Game,id:string){
  const c=g.campaign;
  if(!c||g.phase!=='explore'||c.zone!=='village'||!Object.hasOwn(items,id))return false;
  const item=items[id];
  if(item.stage===undefined||item.stage>c.stage||g.gold<item.price)return false;
  g.gold-=item.price;stow(c.gear,id);return true;
}
export function sell(g:Game,id:string){
  const c=g.campaign;
  if(!c||g.phase!=='explore'||c.zone!=='village'||!Object.hasOwn(items,id)||!c.gear.bag[id])return false;
  take(c.gear,id);g.gold+=Math.floor(items[id].price/2);return true;
}
export function swap(gear:Gear,name:Owner,slot:Slot,id?:string){
  const worn=gear.worn[name],old=worn[slot];
  if(old===id||!slots.includes(slot))return false;
  if(id!==undefined){
    if(!Object.hasOwn(items,id)||!gear.bag[id]||items[id].slot!==slot||!items[id].users.includes(name))return false;
    take(gear,id);worn[slot]=id;
  }else delete worn[slot];
  if(old)stow(gear,old);
  return true;
}
