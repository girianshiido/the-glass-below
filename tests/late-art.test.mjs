import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CELL,regionGeometry,bridgeDeck,COLORS} from '../src/region-geometry.ts';
import {tribunal,pumpGallery,organBasin} from '../src/late-art.ts';
import {PIVOT} from '../src/cistern-world.ts';

const empty=()=>Object.fromEntries(Object.keys(COLORS).map(k=>[k,[]]));
test('Each landmark reaches the renderer with a finite triangle mesh',()=>{
  for(const [zone,key] of [['westweir','patina'],['assize','rose'],['cistern','jet']]){
    const v=regionGeometry(zone)[key];
    assert.ok(v.length>0&&v.length%24===0&&v.every(Number.isFinite));
  }
});

test('The gallery and court leave the central aisle open at eye height',()=>{
  for(const [build,start,end] of [[pumpGallery,0,26],[tribunal,13,27]]){
    const g=empty();
    build(g,4*CELL);
    for(const [material,v] of Object.entries(g)){
      for(let i=0;i<v.length;i+=24){
        const overlaps=(axis,min,max)=>{
          const a=v[i+axis],b=v[i+8+axis],c=v[i+16+axis];
          return Math.min(a,b,c)<max&&Math.max(a,b,c)>min;
        };
        assert.ok(!(overlaps(0,start*CELL,end*CELL)&&overlaps(1,.75,2.1)&&overlaps(2,4*CELL-.77,4*CELL+.77)),material);
      }
    }
  }
});

test('No new solid in the basin enters the turning radius of the bridge',()=>{
  const x=PIVOT.x*CELL,z=PIVOT.y*CELL,g=empty();
  organBasin(g,x,z);
  const radius=(v,i)=>Math.hypot(v[i]-x,v[i+2]-z);
  let sweep=0;
  for(const angle of [0,Math.PI/4,Math.PI/2]){
    const deck=bridgeDeck(angle);
    for(let i=0;i<deck.length;i+=8)sweep=Math.max(sweep,radius(deck,i));
  }
  for(const [key,v] of Object.entries(g)){
    if(key==='jet')continue;
    for(let i=0;i<v.length;i+=8){
      if(v[i+1]<2.3)assert.ok(radius(v,i)>sweep,key);
    }
  }
});
