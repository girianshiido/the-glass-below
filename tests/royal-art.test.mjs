import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CELL,regionGeometry} from '../src/region-geometry.ts';
import {BASIN,jetPosition,reflectsBasin,spray} from '../src/fountain.ts';
import {SKY_ENTRY,SKY_DOME,OBSERVATORY} from '../src/observatory-world.ts';
import {CAPITAL_COURT} from '../src/capital-world.ts';

test('Each jet clears the top lip and lands at a distinct ripple centre on the water',()=>{
  const {basin,pool}=regionGeometry('village');
  assert.ok(basin.length&&pool.length);
  for(let i=1;i<basin.length;i+=8)assert.equal(basin[i],BASIN.height);
  const hits=new Set();
  for(let j=0;j<BASIN.jets;j++){
    const [x,y,z]=jetPosition(j,1);
    assert.ok(Math.abs(y-BASIN.height)<1e-6);
    assert.ok(Math.abs(Math.hypot(x-BASIN.x,z-BASIN.z)-BASIN.landing)<1e-6);
    hits.add([x,z].join(','));
    assert.ok(jetPosition(j,.4)[1]>1.16);
    assert.ok(jetPosition(j,.9)[1]-y>jetPosition(j,.8)[1]-jetPosition(j,.9)[1]);
  }
  assert.equal(hits.size,6);
  for(const time of [0,.16,.51,1.9,201]){
    const drops=spray(time,Math.PI*.33);
    assert.ok(drops.length>0);
    for(let i=0;i<drops.length;i+=8){
      assert.ok(Math.hypot(drops[i]-BASIN.x,drops[i+2]-BASIN.z)<.925);
      assert.ok(drops[i+1]>=BASIN.height-1e-6&&drops[i+1]<.59);
    }
  }
});

test('The reflection pass is local to the fountain and stops behind the camera',()=>{
  const {x,z}=BASIN;
  assert.ok(reflectsBasin(x-CELL,z,0));
  assert.ok(reflectsBasin(x,z+CELL,-Math.PI/2));
  assert.ok(!reflectsBasin(x-CELL,z,Math.PI));
  assert.ok(!reflectsBasin(x-20,z,0));
});

test('Royal district meshes stay finite and entrance sightlines stay clear at eye height',()=>{
  for(const [zone,gate] of [['capital',CAPITAL_COURT],['observatory',SKY_DOME],['mint',{x:0,y:8}]]){
    const geometry=regionGeometry(zone);
    for(const [kind,v] of Object.entries(geometry)){
      assert.equal(v.length%24,0);
      assert.ok(v.every(Number.isFinite),zone+' '+kind);
      for(let i=0;i<v.length;i+=24){
        const crosses=(axis,centre,r)=>{
          const a=v[i+axis],b=v[i+axis+8],c=v[i+axis+16];
          return Math.max(a,b,c)>centre-r&&Math.min(a,b,c)<centre+r;
        };
        assert.ok(!(crosses(0,(gate.x-.5)*CELL,.9)&&crosses(1,1.32,.33)&&crosses(2,gate.y*CELL,.61)),zone+' '+kind);
      }
    }
  }
});

test('The observatory vault replaces the ceiling over the central star dial',()=>{
  const {stone,roof}=regionGeometry('observatory');
  const cx=22*CELL,cz=SKY_ENTRY.y*CELL;
  for(let i=0;i<stone.length;i+=8){
    if(stone[i+1]===OBSERVATORY.ceiling)assert.ok(Math.hypot(stone[i]-cx,stone[i+2]-cz)>5.9);
  }
  assert.ok(roof.some((v,i)=>i%8===1&&v>10.9&&Math.hypot(roof[i-1]-cx,roof[i+1]-cz)<.2));
});
