import {test} from 'node:test';
import assert from 'node:assert/strict';
import {forestTrees,trailPixels} from '../src/forest.ts';
import {CELL,regionGeometry} from '../src/region-geometry.ts';
import {REGION_WORLDS,trailCoverage} from '../src/region-world.ts';
import {COASTAL_SHORE_Y} from '../src/estuary-world.ts';

test('Branches, deadwood and ferns leave the trail and causeway open',()=>{
  const geometry=regionGeometry('road');
  let triangles=0;
  for(const name of ['spruce','bark','fern']){
    const v=geometry[name];
    assert.ok(v.length>0&&v.every(Number.isFinite));
    triangles+=v.length/24;
    for(let i=0;i<v.length;i+=8){
      assert.ok(v[i+2]>=CELL*COASTAL_SHORE_Y);
      if(v[i+1]>.32)assert.ok(trailCoverage(v[i]/CELL,v[i+2]/CELL)<.85,name);
      if(name!=='bark')for(const j of [6,7])assert.ok(v[i+j]>0&&v[i+j]<1);
    }
  }
  assert.ok(triangles<30000);
  assert.deepEqual(forestTrees(),forestTrees());
});

test('Soft contact shadows are painted under the same trunks as the geometry',()=>{
  const n=192,mask=trailPixels(n),map=REGION_WORLDS.road.map;
  const at=(x,z)=>4*(Math.floor((z+.5)*n/map.length)*n+Math.floor((x+.5)*n/map[0].length));
  const trees=forestTrees().filter(t=>t.distance<6);
  assert.ok(trees.length>20);
  for(const t of trees){
    const i=at(t.x/CELL,t.z/CELL);
    assert.ok(mask[i+2]>180);
    assert.equal(mask[i],0);
  }
  const i=at(6,10);
  assert.equal(mask[i],255);
  assert.equal(mask[i+2],0);
});
