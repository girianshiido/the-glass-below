import test from 'node:test';
import assert from 'node:assert/strict';
import {masonry,reliefMap} from '../src/stone-art.ts';

test('masonry is reproducible and has distinct stone, paving and fired clay profiles',()=>{
  const signatures=new Set();
  for(const kind of ['stone','floor','brick','cutstone','cobble','fieldstone']){
    const pixels=masonry(kind,128);
    assert.deepEqual(pixels,masonry(kind,128));
    const {color,relief}=pixels;
    let low=255,high=0,slopes=0;
    for(let i=0;i<color.length;i+=4){
      assert.equal(color[i+3],255);
      assert.equal(relief[i+3],255);
      low=Math.min(low,color[i]);high=Math.max(high,color[i]);
      if(Math.abs(relief[i]-128)>10)slopes++;
    }
    assert.ok(high-low>48 && slopes>128);
    signatures.add(color.slice(0,128).join(','));
  }
  assert.equal(signatures.size,6);
});

test('relief wraps on both axes with the vertical sign of a flipped canvas',()=>{
  const field=new Float32Array(16);
  field[3]=field[12]=1;
  assert.deepEqual([...reliefMap(field,4).slice(0,4)],[192,64,222,255]);
  assert.deepEqual([...reliefMap(new Float32Array(4),2).slice(0,4)],[128,128,255,255]);
});
