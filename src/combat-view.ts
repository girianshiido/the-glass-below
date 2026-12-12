import type {CreatureKind} from './world.ts';
import {ATLAS_SIZE,CREATURE_FRAMES,EXPANDED_ATLAS_SIZE,EXPANDED_CREATURE_FRAMES,MINT_ATLAS_SIZE,MINT_CREATURE_FRAMES,SKY_ATLAS_SIZE,SKY_CREATURE_FRAMES,WEST_ATLAS_SIZE,WEST_CREATURE_FRAMES} from './creature-frames.ts';
export const VERTICAL_FOV=67*Math.PI/180;
export const CAMERA_HEIGHT=1.22;
export interface CombatInsets {top:number;bottom:number}
export interface CreatureLayout {scale:number;shiftY:number;bottom:number;top:number;maxHeight:number;maxWidth:number}
export const DEFAULT_INSETS:CombatInsets={top:72,bottom:100};
const HEIGHTS:Record<CreatureKind,number>={scavenger:1.55,wraith:2.05,sentinel:2.45,
  hound:1.38,newt:1.47,moth:2.04,quill:2.15,magistrate:2.64,scarab:1.55,scrip:2.15,assayer:2.7,crescent:1.55,armillary:2.08,astronomer:2.71,lamprey:1.75,shellback:1.67,regent:2.84};
const FRAMES={...CREATURE_FRAMES,...EXPANDED_CREATURE_FRAMES,...MINT_CREATURE_FRAMES,...SKY_CREATURE_FRAMES,...WEST_CREATURE_FRAMES};
export function creatureFrame(kind:CreatureKind,pose:number){
  const rect=FRAMES[kind][Math.max(0,Math.min(4,pose))],reference=FRAMES[kind][0];
  const unit=HEIGHTS[kind]/(reference[3]-reference[1]);
  const [left,top,right,bottom]=rect;
  const atlas=Object.hasOwn(WEST_CREATURE_FRAMES,kind)?4:Object.hasOwn(SKY_CREATURE_FRAMES,kind)?3:Object.hasOwn(MINT_CREATURE_FRAMES,kind)?2:Object.hasOwn(EXPANDED_CREATURE_FRAMES,kind)?1:0;
  const size=[ATLAS_SIZE,EXPANDED_ATLAS_SIZE,MINT_ATLAS_SIZE,SKY_ATLAS_SIZE,WEST_ATLAS_SIZE][atlas];
  return{atlas,width:(right-left)*unit,height:(bottom-top)*unit,uv:[(left+.5)/size[0],1-(bottom-.5)/size[1],(right-.5)/size[0],1-(top+.5)/size[1]]};
}
/** Keep every pose inside the visible scene and inside the corridor, at its normal size. */
export function creatureLayout(kind:CreatureKind,width:number,height:number,depth:number,insets:CombatInsets=DEFAULT_INSETS):CreatureLayout{
  const frames=FRAMES[kind].map((_,pose)=>creatureFrame(kind,pose));
  const maxHeight=Math.max(...frames.map(f=>f.height)),maxWidth=Math.max(...frames.map(f=>f.width));
  const focal=height/(2*Math.tan(VERTICAL_FOV/2)),distance=Math.max(.7,depth);
  const top=Math.min(insets.top,height*.35),bottom=Math.max(top+30,height-insets.bottom);
  const availableHeight=bottom-top,availableWidth=Math.max(40,width-32);
  const scale=Math.min(1,availableHeight*distance/(maxHeight*focal),availableWidth*distance/(maxWidth*focal),2.28/maxWidth);
  const projectedBottom=height*.5+CAMERA_HEIGHT/distance*focal;
  return{scale,shiftY:2*(bottom-projectedBottom)/Math.max(1,height),bottom,top,maxHeight,maxWidth};
}
export function projectCreatureCenter(kind:CreatureKind,width:number,height:number,depth:number,right=0,insets:CombatInsets=DEFAULT_INSETS){
  const layout=creatureLayout(kind,width,height,depth,insets),frame=creatureFrame(kind,0),focal=height/(2*Math.tan(VERTICAL_FOV/2));
  return{x:50+right/Math.max(.7,depth)*focal/Math.max(1,width)*100,y:(layout.bottom-frame.height*layout.scale*.5/Math.max(.7,depth)*focal)/Math.max(1,height)*100};
}
/** A detected creature closes to melee range, with no change to the exploration checkpoint. */
export function battlePosition(player:{x:number;y:number},site:{x:number;y:number},time:number){const dx=site.x-player.x,dy=site.y-player.y,distance=Math.hypot(dx,dy);if(distance<1e-6)return{...site};const near=Math.min(distance,1.95/2.6),t=Math.max(0,Math.min(1,time/.55)),ease=t*t*(3-2*t),ratio=1+(near/distance-1)*ease;return{x:player.x+dx*ratio,y:player.y+dy*ratio};}
