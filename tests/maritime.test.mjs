import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CELL,regionGeometry} from '../src/region-geometry.ts';
import {REGION_WORLDS,regionWall} from '../src/region-world.ts';
import {SEA_LEVEL,hull} from '../src/maritime.ts';
import {weatherPixels} from '../src/coast-art.ts';

test('Sea planes, foam and reflection heights agree in all five waterside areas',()=>{
  for(const [zone,h] of Object.entries(SEA_LEVEL)){
    const geometry=regionGeometry(zone);
    assert.equal(geometry.sea.length,48,zone+' must have a single water surface');
    assert.ok(geometry.foam.length>0);
    for(const [kind,vertices] of Object.entries(geometry)){
      assert.equal(vertices.length%24,0);
      assert.ok(vertices.every(Number.isFinite),zone+' '+kind);
    }
    for(let i=1;i<geometry.sea.length;i+=8)assert.equal(geometry.sea[i],h);
    for(let i=1;i<geometry.foam.length;i+=8)assert.equal(geometry.foam[i],h+.017);
  }
});

test('Static hulls and masts stay off the walkable deck',()=>{
  for(const zone of Object.keys(SEA_LEVEL)){
    const {tar,deck}=regionGeometry(zone);
    assert.ok(deck.length>0);
    assert.ok(tar.length>0);
    for(let i=0;i<tar.length;i+=8){
      if(tar[i+1]<-.1||tar[i+1]>2.2)continue; // keel and overhead beams
      const x=tar[i]/CELL,y=tar[i+2]/CELL;
      const col=Math.round(x),row=Math.round(y);
      if(Math.abs(x-col)>.4||Math.abs(y-row)>.4)continue; // rim and lanterns
      assert.ok(regionWall(zone,col,row),zone+' deck at '+col+','+row);
    }
  }
});

test('The two moving ships stay afloat throughout the swell without entering the pier',()=>{
  for(const h of [-.075,.075]){
    const wood=[],tar=[],trim=[];
    hull(wood,tar,trim,3.05,h,0,1.21,3.2);
    for(const batch of [wood,tar,trim]){
      assert.ok(batch.length>0);
      for(let i=0;i<batch.length;i+=8)assert.ok(batch[i]>CELL/2);
    }
    assert.ok(tar.some((value,i)=>i%8===1&&value<SEA_LEVEL.harbour));
    assert.ok(trim.every((value,i)=>i%8!==1||value>SEA_LEVEL.harbour));
  }
});

test('The mipmapped weather map is reproducible and has balanced wave slopes',()=>{
  const data=weatherPixels();
  assert.equal(data.length,256*256*4);
  assert.deepEqual(data,weatherPixels());
  for(const channel of [0,1]){
    let sum=0,energy=0;
    for(let i=channel;i<data.length;i+=4){
      const offset=data[i]-128;
      sum+=offset;
      energy+=offset*offset;
    }
    assert.ok(Math.abs(sum)/65536<1);
    assert.ok(energy/65536>100);
  }
});

test('The floating walkway has no extra stone doorway in front of the warehouse',()=>{
  const {stone}=regionGeometry('estuary');
  const landing=REGION_WORLDS.estuary.passages.find(p=>p.id==='warehouse-walkway');
  for(let i=0;i<stone.length;i+=8){
    if(Math.abs(stone[i]/CELL-landing.x)<.45&&Math.abs(stone[i+2]/CELL-landing.y)<.5)
      assert.ok(stone[i+1]<.2);
  }
});
