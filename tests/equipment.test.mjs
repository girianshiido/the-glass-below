import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,beginBattle,tick,useSkill,togglePause,attackInterval,skillPower} from '../src/engine.ts';
import {setupCampaign,equip,refreshStats,grantXp,campaignVictory} from '../src/campaign.ts';
import {buy,sell,items} from '../src/equipment.ts';
import {serialize,deserialize} from '../src/save.ts';
import {Wardrobe} from '../src/wardrobe.ts';

function pair(stage=5){
  const g=setupCampaign(createGame());
  Object.assign(g.campaign,{stage,recruited:true,bellShortcut:stage>=11});
  refreshStats(g);g.gold=500;
  return g;
}
function fight(g){assert(beginBattle(g,{kind:'sentinel',id:'test',x:1,y:1}));}
function frames(g,n){for(let i=0;i<n;i++)tick(g,1/60);}
test('A natural double strike is possible but starting clocks diverge',()=>{
  const g=pair();
  assert.deepEqual(g.heroes.map(h=>h.speed),[100,85]);
  assert.equal(attackInterval(g.heroes[0]),2.2);
  assert.equal(attackInterval(g.heroes[1]).toFixed(2),'2.59');
  fight(g);frames(g,132);
  assert.deepEqual(g.feedback.map(f=>f.source),[0]);
  frames(g,24);assert.deepEqual(g.feedback.map(f=>f.source),[0,1]);
  assert.equal(pair(14).heroes[1].speed,115);
});
test('Casting just before a swing consumes only the caster’s action',()=>{
  const g=pair();fight(g);frames(g,131);
  const partner=g.heroes[1].clock;
  assert(useSkill(g,'fracture'));
  assert.equal(g.heroes[0].clock,0);assert.equal(g.heroes[1].clock,partner);
  frames(g,26);
  assert.deepEqual(g.feedback.filter(f=>!f.skill).map(f=>f.source),[1]);
  assert(!equip(g,'Kael','Weapon'));assert(!buy(g,'heavy'));
});
test('A failed spell during physical recovery costs nothing and leaves the clock alone',()=>{
  const g=pair();fight(g);frames(g,140);
  const hero=structuredClone(g.heroes[0]);
  assert(!useSkill(g,'fracture'));assert.deepEqual(g.heroes[0],hero);
  assert(useSkill(g,'frost'));
  assert.equal(g.heroes[0].clock,hero.clock);
  frames(g,40);assert(useSkill(g,'fracture'));
});
test('Queued actions reserve the individual swing even at double speed',()=>{
  const g=pair();fight(g);g.battle.speed=2;
  frames(g,64);togglePause(g);assert(useSkill(g,'fracture'));assert(useSkill(g,'heal'));
  togglePause(g);frames(g,23);
  assert.equal(g.feedback.filter(f=>f.kind==='hit'&&!f.skill).length,0);
  assert.deepEqual(g.battle.queue,[]);assert(g.heroes[1].clock<.15);
});
test('Shared items must move through inventory and cannot be sold while worn',()=>{
  const g=pair(),[k,l]=g.heroes;
  assert(buy(g,'warden'));assert.equal(k.guard,0);
  assert(equip(g,'Lys','Body','warden'));
  assert.equal(l.guard,3);assert.equal(l.hp,140);assert.equal(l.maxHp,160);
  assert(!sell(g,'warden'));assert(!equip(g,'Kael','Body','warden'));
  assert(equip(g,'Lys','Body'));assert(equip(g,'Kael','Body','warden'));
  assert.equal(l.guard,0);assert.equal(k.guard,3);
  assert(equip(g,'Kael','Body'));assert(sell(g,'warden'));assert(!sell(g,'warden'));
  assert.equal(g.gold,480);assert.deepEqual(deserialize(serialize(g)).campaign.gear,g.campaign.gear);
});
test('Exclusive gear, level growth, unlocks and bloodglass drain are individual',()=>{
  const g=pair();
  assert(!buy(g,'blood'));assert(buy(g,'charm'));assert(!equip(g,'Kael','Accessory','charm'));
  assert(equip(g,'Lys','Accessory','charm'));assert.equal(skillPower(g,'frost'),38);
  assert(buy(g,'heavy'));assert(equip(g,'Kael','Weapon','heavy'));
  assert.equal(g.heroes[0].speed,85);grantXp(g,410);assert.equal(g.heroes[0].speed,86);
  const n=pair(14);assert(buy(n,'blood'));assert(equip(n,'Neris','Weapon','blood'));
  n.heroes[1].hp=50;fight(n);frames(n,116);assert.equal(n.heroes[1].hp,51);
});
test('Old gear migrates once and malformed inventories cannot enter a save',()=>{
  const s=JSON.parse(serialize(pair()));delete s.campaign.gear;
  Object.assign(s.campaign,{weapon:'tempered',armor:'warden',charm:true});
  s.heroes[1].hp=158;
  const g=deserialize(JSON.stringify(s));assert(g);
  assert.equal(g.heroes[1].hp,158);assert.equal(g.heroes[0].attack,21);
  assert.deepEqual(g.heroes.map(h=>h.guard),[3,3]);
  const next=deserialize(serialize(g));assert.deepEqual(next.campaign.gear,g.campaign.gear);
  for(const bad of [gear=>gear.bag.iron=-1,gear=>gear.bag.unknown=2,gear=>gear.worn.Lys.Body='iron',gear=>gear.worn.Lys.Weapon='heavy']){
    const raw=JSON.parse(serialize(g));bad(raw.campaign.gear);
    assert.equal(deserialize(JSON.stringify(raw)),null);
  }
});
test('Tovin separates buying from equipping and compares both gains and losses',()=>{
  const g=pair(),ui=new Wardrobe();ui.open(true);ui.handle(g,'kit:item:heavy');
  assert.match(ui.render(g),/class="gain"/);assert.match(ui.render(g),/class="loss"/);
  assert(ui.handle(g,'kit:buy'));assert.equal(g.heroes[0].speed,100);
  assert.match(ui.render(g),/Equip now/);assert.match(ui.render(g),/Keep in inventory/);
  assert(ui.handle(g,'kit:equip'));assert.equal(g.heroes[0].speed,85);
  assert.equal(g.campaign.gear.bag.iron,1);
  assert.equal(g.gold,500-items.heavy.price);
});
test('Patrol victories do not grant unique boss gear',()=>{
  const g=pair();campaignVictory(g,'guardian',false);campaignVictory(g,'guardian',true);
  assert.equal(g.campaign.gear.bag.crown,1);assert(!buy(g,'crown'));
});
