import type {Point} from './world.ts';
/** Wall-mounted sources; positions are in map cells, height in metres. */
export const CRYPT_TORCHES:Point[]=[{x:2,y:.64},{x:.64,y:5},{x:8,y:4.64},{x:10,y:.64},{x:16,y:.64},{x:17.36,y:11},{x:5,y:4.64},{x:13,y:6.64},{x:3,y:12.64},{x:7,y:10.64}];
export const TORCH_HEIGHT=1.74;

// Horizontal coordinates are map cells, elevation is in metres. The renderer and
// the static meshes must share the same anchors, including the rotated wing.
export const KILNS=[
  [3,4,4,4],[16,4,4,4],[3,12,4,3],[17,12,3,3],
] as const;
export const KILN_MOUTHS=KILNS.flatMap(([x,y,w,d])=>
  [-1,1].map(side=>({x:x+(w-1)/2,y:y+(d-1)/2+side*d/2,side})));
export const WING_LAMPS=[
  [11,2.95,14],[4.4,2.75,11],[14,2.8,5],[18,2.75,8],[5,2.75,7],
] as const;
export const FREIGHT_LAMPS=[
  [3.2,2.55,11],[6.2,2.6,7],[7,2.5,3],[16.6,2.55,3],[16.35,2.58,8],[12,2.5,12],
] as const;
export const LOCK_FRAMES=[[2,9],[8,6],[12,5],[12,3],[16,8],[22,8],[23,13],[25,15]] as const;
