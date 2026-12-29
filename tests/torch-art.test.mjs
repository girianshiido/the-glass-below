import {test} from 'node:test';
import assert from 'node:assert/strict';
import {flamePixels,flameUv,FIRE_FRAMES,torchMount,torchGeometry} from '../src/torch-art.ts';
import {CRYPT_TORCHES,TORCH_HEIGHT} from '../src/scene-lights.ts';
import {CISTERN_LIGHTS} from '../src/cistern-world.ts';
import {CELL} from '../src/mesh.ts';
import {REGION_WORLDS} from '../src/region-world.ts';
import {regionGeometry} from '../src/region-geometry.ts';

test('Torch flames flicker with distinct looped frames and transparent boundaries',()=>{
 const frames=Array.from({length:FIRE_FRAMES},(_,i)=>flamePixels(i));
 assert.equal(new Set(frames.map(f=>Buffer.from(f).toString('base64'))).size,FIRE_FRAMES);
 for(const frame of frames){
  for(let y=0;y<128;y++){assert.equal(frame[(y*80)*4+3],0);assert.equal(frame[(y*80+79)*4+3],0);}
  assert(frame.some((v,i)=>i%4===3&&v>220));
 }
 assert.deepEqual(flameUv(0),flameUv(FIRE_FRAMES/18));
 for(let i=0;i<FIRE_FRAMES;i++){const [u,v,U,V]=flameUv((i+.1)/18);assert(u>=0&&v>=0&&U<=1&&V<=1&&u<U&&v<V);}
});

test('Crypt fixtures attach to the closest wall; unsupported cistern lamps have grounded stands',()=>{
 const isWall=zone=>(x,z)=>REGION_WORLDS[zone].map[z]?.[x]!=='.';
 for(const {x,y:z} of CRYPT_TORCHES){
  const mount=torchMount(x*CELL,z*CELL,isWall('crypts'));
  assert(mount&&mount.distance<.4);
  const g=torchGeometry(x*CELL,TORCH_HEIGHT,z*CELL,mount);
  assert(Object.values(g).every(arr=>arr.length>0&&arr.length%8===0&&arr.every(Number.isFinite)));
 }
 for(const [x,z] of CISTERN_LIGHTS){
  const mount=torchMount(x*CELL,z*CELL,isWall('cistern'));
  if(!mount){
   const {iron}=torchGeometry(x*CELL,TORCH_HEIGHT,z*CELL);
   assert(iron.some((v,i)=>i%8===1&&v===0));
  }
 }
});

test('Greyhaven tower has no detached timber shutters in the neighbouring alleys',()=>{
 const b=REGION_WORLDS.village.buildings.find(b=>b.kind==='tower');
 assert.equal(b.w,1);
 const front=(b.y+b.d-.5)*CELL+.08,xc=b.x*CELL,wood=regionGeometry('village').wood;
 for(let i=0;i<wood.length;i+=8){
  const [x,y,z]=wood.slice(i,i+3);
  assert(!(Math.abs(Math.abs(x-xc)-CELL)<.80&&y>1.3&&y<2.66&&Math.abs(z-front)<.24), 'Detached tower window frame');
 }
});
