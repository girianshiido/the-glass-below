import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CELL,regionGeometry} from '../src/region-geometry.ts';
import {regionWall} from '../src/region-world.ts';

test('Factory, bell towers and archive keep their walking lanes clear',()=>{
  for(const [zone,materials] of [
    ['wickglass',['kiln','patina']],
    ['meridian',['brass','patina']],
    ['rootarchive',['books','bark','brass']],
  ]){
    const meshes=regionGeometry(zone);
    for(const key of materials){
      const data=meshes[key];
      assert.ok(data.length>0&&data.length%48===0&&data.every(Number.isFinite));
      for(let i=0;i<data.length;i+=8){
        if(data[i+1]>2.1)continue;
        const x=data[i]/CELL,y=data[i+2]/CELL;
        const col=Math.round(x),row=Math.round(y);
        if(!regionWall(zone,col,row))assert.ok(Math.max(Math.abs(x-col),Math.abs(y-row))>.16,
          zone+' '+key+' obstructs '+col+','+row);
      }
    }
  }
});
