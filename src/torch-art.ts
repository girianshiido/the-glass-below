import {box,cylinder,quad,CELL,type Vec} from './mesh.ts';

const TAU=Math.PI*2;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export const FIRE_FRAMES=24;
const COLS=8,ROWS=3,W=80,H=128;

/** Warm, translucent flames with independent flickering tongues and an anchored base. */
export function flamePixels(frame:number,width=W,height=H){
  const pixels=new Uint8ClampedArray(width*height*4),t=TAU*frame/FIRE_FRAMES;
  for(let py=0;py<height;py++)for(let px=0;px<width;px++){
    const y=1-py/(height-1),x=2*px/(width-1)-1;
    const eddy=Math.sin(y*17-t*2)+.55*Math.sin(y*29+t*3)+.21*Math.sin(x*22+y*42-t*4);
    let heat=0;
    for(let k=0;k<3;k++){
      const side=k===0?0:k===1?-.22:.23;
      const length=(k===0?.97:k===1?.71:.79)+.07*Math.sin(t*(k===1?2:1)+k*2.7);
      const h=y/length;
      if(h>=1)continue;
      const swing=(.11*Math.sin(t+y*5+k)+.075*Math.sin(t*2-y*9+k*2))*y;
      const centre=side*(.8+.65*y)+swing+.045*eddy*y;
      const radius=(k===0?.46:.24)*Math.pow(1-h,.62)*(.65+.55*Math.sin(Math.PI*h));
      const d=Math.abs(x-centre)/(radius+.002);
      const body=(1-smooth(.20,1.12,d+.07*eddy))*smooth(0,.085,y)*(1-smooth(.83,1,h));
      heat=Math.max(heat,body*(k===0?1:.86));
    }
    const mottled=clamp(heat*(.91+.14*Math.sin(x*21+y*23-t*3)+.09*Math.sin(x*41-y*33+t)));
    const opacity=smooth(.018,.54,heat)*smooth(0,.035,y);
    const core=smooth(.35,.91,mottled)*(1-.24*y);
    const flame=smooth(.09,.63,mottled);
    const blue=smooth(.02,.05,y)*(1-smooth(.07,.16,y))*.25;
    const i=(py*width+px)*4;
    pixels[i]=mix(mix(201,255,flame),255,core)*(1-blue*.45);
    pixels[i+1]=mix(mix(34,150,flame),247,core);
    pixels[i+2]=mix(mix(8,28,flame),175,core)+blue*190;
    pixels[i+3]=opacity*255;
  }
  return pixels;
}

export function makeFlame(){
  const c=document.createElement('canvas');c.width=COLS*W;c.height=ROWS*H;
  const ctx=c.getContext('2d')!;
  for(let frame=0;frame<FIRE_FRAMES;frame++){
    const image=ctx.createImageData(W,H);image.data.set(flamePixels(frame));
    ctx.putImageData(image,frame%COLS*W,Math.floor(frame/COLS)*H);
  }
  return c;
}

export function flameUv(time:number,phase=0){
  const frame=((Math.floor(time*18+phase)%FIRE_FRAMES)+FIRE_FRAMES)%FIRE_FRAMES;
  const x=frame%COLS,y=Math.floor(frame/COLS);
  return [(x+1/W)/COLS,1-(y+1-1/H)/ROWS,(x+1-1/W)/COLS,1-(y+1/H)/ROWS];
}

export function makeTorchMetal(){
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d')!,image=ctx.createImageData(128,128);
  let seed=2178;
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const grain=(seed>>>24)/255-.5;
    const hammered=8*Math.sin(x*TAU/16+.6*Math.sin(y*TAU/32))*Math.cos(y*TAU/16)+7*Math.sin(x*TAU/64+y*TAU/32);
    const value=71+hammered+grain*21, i=(y*128+x)*4;
    image.data[i]=value+7;image.data[i+1]=value+2;image.data[i+2]=value;image.data[i+3]=255;
  }
  ctx.putImageData(image,0,0);return c;
}

export type TorchMount={dx:number;dz:number;distance:number};
/** Find a real wall immediately behind a fixture; freestanding lamps have a foot. */
export function torchMount(x:number,z:number,isWall:(x:number,z:number)=>boolean):TorchMount|undefined{
  const ix=Math.round(x/CELL),iz=Math.round(z/CELL);
  let nearest:TorchMount|undefined;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if(!isWall(ix+dx,iz+dz))continue;
    const distance=(ix*CELL+dx*CELL*.5-x)*dx+(iz*CELL+dz*CELL*.5-z)*dz;
    if(distance>.03&&distance<.72&&(!nearest||distance<nearest.distance))nearest={dx,dz,distance};
  }
  return nearest;
}

function rod(out:number[],a:Vec,b:Vec,r:number,sides=8){
  const d:Vec=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],len=Math.hypot(...d);
  if(len<.0001)return;
  const n=d.map(v=>v/len) as Vec;
  const u:Vec=Math.abs(n[1])>.98?[1,0,0]:[n[2],0,-n[0]];
  const ul=Math.hypot(...u);for(let i=0;i<3;i++)u[i]/=ul;
  const v:Vec=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
  const offset=(angle:number):Vec=>u.map((e,i)=>(e*Math.cos(angle)+v[i]*Math.sin(angle))*r) as Vec;
  const p=(end:Vec,angle:number):Vec=>offset(angle).map((value,i)=>value+end[i]) as Vec;
  for(let i=0;i<sides;i++){
    const lo=i*TAU/sides,hi=(i+1)*TAU/sides,norm=offset((lo+hi)/2).map(v=>v/r) as Vec;
    quad(out,p(a,lo),p(a,hi),p(b,hi),p(b,lo),norm);
  }
}

function band(out:number[],x:number,z:number,base:number,lower:number,upper:number,height:number){
  for(let i=0;i<12;i++){
    const a=TAU*i/12,b=TAU*(i+1)/12,p=(t:number,r:number,y:number):Vec=>[x+Math.cos(t)*r,y,z+Math.sin(t)*r],mid=(a+b)/2;
    quad(out,p(a,lower,base),p(b,lower,base),p(b,upper,base+height),p(a,upper,base+height),[Math.cos(mid),.2,Math.sin(mid)]);
  }
}

/** Wrought-iron cup, ribs, mounting plate and glowing embers, in metres. */
export function torchGeometry(x:number,y:number,z:number,mount?:TorchMount){
  const iron:number[]=[],rim:number[]=[],fuel:number[]=[],embers:number[]=[];
  if(mount){
    const {dx,dz,distance}=mount,wx=x+dx*(distance-.028),wz=z+dz*(distance-.028);
    box(iron,wx,y-.66,wz,dx?.065:.23,.49,dz?.065:.23);
    for(const h of [-.61,-.22])for(const side of [-1,1]){
      const bx=wx-dx*.044-dz*side*.075,bz=wz-dz*.044+dx*side*.075;
      rod(rim,[bx,y+h,bz],[bx-dx*.025,y+h,bz-dz*.025],.023,8);
    }
    rod(iron,[wx,y-.51,wz],[x,y-.31,z],.038);
    rod(iron,[wx,y-.29,wz],[x,y-.31,z],.046);
  }else{
    cylinder(iron,x,z,0,.20,.06,12);cylinder(iron,x,z,.06,.12,.07,12);
    cylinder(iron,x,z,.13,.048,y-.45,10);
    for(const h of [.30,y-.53])cylinder(rim,x,z,h,.079,.055,12);
  }
  cylinder(iron,x,z,y-.36,.064,.13,10);
  band(iron,x,z,y-.23,.065,.132,.125);
  band(rim,x,z,y-.12,.128,.145,.045);
  cylinder(fuel,x,z,y-.105,.115,.052,12);
  for(let i=0;i<6;i++){
    const a=i*TAU/6;
    rod(iron,[x+.065*Math.cos(a),y-.23,z+.065*Math.sin(a)],[x+.142*Math.cos(a),y-.075,z+.142*Math.sin(a)],.016,6);
    const cx=x+.055*Math.cos(a),cz=z+.055*Math.sin(a);
    box(embers,cx,y-.052,cz,.04,.019+.009*(i%3),.038);
  }
  return {iron,rim,fuel,embers};
}
