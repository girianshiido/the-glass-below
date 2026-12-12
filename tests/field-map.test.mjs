import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,interact} from '../src/engine.ts';
import {setupCampaign} from '../src/campaign.ts';
import {REGION_WORLDS,revealRegion} from '../src/region-world.ts';
import {bearing,cycleMark,fieldMap,symbols} from '../src/field-map.ts';
import {markerAt} from '../src/map-art.ts';
import {GATE,SHRINE,CHEST,same} from '../src/world.ts';
import {CISTERN_STAGE} from '../src/cistern-world.ts';

function explore(zone,all=true){
  const g=setupCampaign(createGame()),w=REGION_WORLDS[zone];
  g.campaign.zone=zone;
  g.position={...w.spawn};
  g.campaign.worldSeen={[zone]:all?w.map.flatMap((row,y)=>[...row].map((_,x)=>x+','+y)):[]};
  return g;
}

test('All zones use only discovered cells and share a non-mutating map model',()=>{
  for(const zone of Object.keys(REGION_WORLDS)){
    const g=explore(zone,false);
    revealRegion(g);
    const before=structuredClone(g),chart=fieldMap(g);
    assert.deepEqual(g,before);
    assert.equal(chart.marks.filter(m=>m.kind==='party').length,1,zone);
    for(const m of chart.marks){
      assert.ok(g.campaign.worldSeen[zone].includes(m.x+','+m.y),zone);
      assert.ok(symbols[m.kind]);
    }
    assert.equal(fieldMap(explore(zone)).percent,100,zone);
  }
});

test('Greyhaven distinguishes services and hides secret routes until unlocked',()=>{
  const g=explore('village');
  const kinds=()=>fieldMap(g).marks.map(m=>m.kind).sort();
  assert.deepEqual(kinds(),['locked','party','person','rest','shop']);
  g.campaign.stage=1;g.campaign.villageGateOpen=true;
  assert.deepEqual(kinds(),['party','passage','person','rest','shop']);
  g.campaign.stage=CISTERN_STAGE.arrived;
  assert.equal(kinds().filter(k=>k==='passage').length,4);
  g.campaign.worldSeen.village=['10,11'];
  assert.deepEqual(kinds(),['party']);
});

test('The copper gate is visible before unlocking and screens the hall until opened',()=>{
  const g=explore('crypts',false);
  g.position={x:GATE.x,y:GATE.y-1};
  revealRegion(g);
  assert.ok(fieldMap(g).marks.some(m=>m.kind==='locked'&&same(m,GATE)));
  const hall={x:GATE.x,y:GATE.y+1};
  assert.ok(!fieldMap(g).tiles.some(t=>same(t,hall)));
  g.key=true;interact(g);
  assert.ok(g.gateOpen);
  assert.ok(!fieldMap(g).marks.some(m=>m.kind==='locked'));
  assert.ok(fieldMap(g).tiles.some(t=>same(t,hall)));
});

test('The spring, chest, companion and patrol markers reflect their current availability',()=>{
  const g=explore('crypts');
  assert.ok(fieldMap(g).marks.some(m=>same(m,SHRINE)&&m.kind==='spring'));
  assert.ok(fieldMap(g).marks.some(m=>same(m,CHEST)&&m.kind==='clue'));
  g.chestOpen=g.shrineUsed=true;
  assert.ok(!fieldMap(g).marks.some(m=>same(m,CHEST)||same(m,SHRINE)));
  const site=REGION_WORLDS.crypts.encounters[0];
  g.cleared.add(site.id);
  assert.ok(!fieldMap(g).marks.some(m=>same(m,site)));
  g.roaming.add(site.id);
  assert.ok(fieldMap(g).marks.some(m=>same(m,site)&&m.kind==='enemy'));
  const works=explore('glassworks');
  assert.ok(fieldMap(works).marks.some(m=>m.label==='Lys'));
  works.campaign.recruited=true;
  assert.ok(!fieldMap(works).marks.some(m=>m.label==='Lys'));
});

test('The flooded basin, rotating bridge and recall control agree',()=>{
  const g=explore('cistern');g.campaign.stage=CISTERN_STAGE.arrived;
  const surface=(x,y)=>fieldMap(g).tiles.find(t=>same(t,{x,y})).ground;
  const recall=()=>fieldMap(g).marks.some(m=>m.label==='Recall the bridge');
  assert.equal(surface(11,12),'water');assert.equal(surface(12,11),'floor');
  assert.equal(surface(11,11),'water');assert.equal(recall(),false);
  g.campaign.expedition.bridgeAcross=true;
  assert.equal(surface(11,12),'floor');assert.equal(surface(12,11),'water');
  assert.equal(recall(),true);
});

test('The legend cycles through exits and repeated taps distinguish overlapping symbols',()=>{
  const {marks,party}=fieldMap(explore('crypts'));
  const a=cycleMark(marks,'passage'),b=cycleMark(marks,'passage',a);
  assert.notEqual(a,b);assert.equal(cycleMark(marks,'passage',b),a);
  assert.equal(bearing(party,a),'Here');assert.equal(bearing(party,b),'SE');
  assert.equal(cycleMark(marks,'shop'),undefined);
  const hits=marks.filter(m=>same(m,party)).map(mark=>({x:10,y:15,mark}));
  assert.equal(markerAt(hits,12,17),a);
  assert.equal(markerAt(hits,12,17,a).kind,'party');
  assert.equal(markerAt(hits,90,90),undefined);
});
