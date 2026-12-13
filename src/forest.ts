import {CELL,quad} from './mesh.ts';
import type {Vec} from './mesh.ts';
import type {Material} from './region-geometry.ts';
import {REGION_WORLDS,regionWall,trailCoverage} from './region-world.ts';
import {COASTAL_SHORE_Y} from './estuary-world.ts';

type Groups=Record<Material,number[]>;
type Tree={x:number;z:number;height:number;radius:number;seed:number;distance:number};
const tau=2*Math.PI;
function noise(n:number){const value=Math.sin(n*78.233+12.9898)*43758.5453;return value-Math.floor(value);}

export function forestTrees(){
  const trees:Tree[]=[],map=REGION_WORLDS.road.map;
  const tiles=map.flatMap((row,y)=>[...row].flatMap((c,x)=>c==='.'?[{x:x*CELL,z:y*CELL}]:[]));
  for(let y=5;y<map.length+2;y++)for(let x=1;x<map[0].length+3;x++){
    if(!regionWall('road',x,y))continue;
    const seed=x*31+y*7,tx=x*CELL+(noise(seed)-.5)*2.22,tz=y*CELL+(noise(seed+13)-.5)*2.22;
    const height=4.2+5.9*noise(seed+64),radius=height*(.212+.078*noise(seed+8));
    if(tz<COASTAL_SHORE_Y*CELL+radius+.26||tx<radius+.31)continue;
    if(tx+radius>26*CELL-4.4&&Math.abs(tz-6*CELL)<radius+8)continue;
    const distance=Math.min(...tiles.map(p=>Math.hypot(Math.max(0,Math.abs(tx-p.x)-CELL/2),Math.max(0,Math.abs(tz-p.z)-CELL/2))));
    if(distance<radius+.45||trees.some(t=>(t.x-tx)**2+(t.z-tz)**2<1.53**2))continue;
    trees.push({x:tx,z:tz,height,radius,seed,distance});
  }
  return trees;
}

// Leave a gutter so mipmaps don't pick up adjacent branches.
function uv(index:number){
  const u=(index%4)*.25,v=index<4?1:index<8?.5:.25;
  return [u+.004,v-(index<4?.5:.25)+.004,u+.246,v-.004];
}
function crossed(out:number[],x:number,y:number,z:number,r:number,h:number,index:number,a:number,count:number){
  for(let i=0;i<count;i++){
    const angle=a+i*Math.PI/count,s=Math.sin(angle),c=Math.cos(angle);
    const dx=c*r,dz=s*r;
    quad(out,[x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz],[-s,.58,c],uv(index));
  }
}
const herbs={fern:6,grass:7,shrub:8,flowers:9,reeds:10,heather:11};
export function plant(g:Groups,kind:keyof typeof herbs,x:number,y:number,z:number,r:number,h:number){
  crossed(g.fern,x,y-.02,z,r,h,herbs[kind],noise(x*5+z)*tau,kind==='grass'||kind==='reeds'?2:3);
}
export function islandPine(g:Groups,x:number,z:number,y:number,h:number,seed:number){
  crossed(g.spruce,x,y-h*.15,z,h*.32,h*1.41,seed%4,seed*2.4,2);
}

function pine(g:Groups,{x,z,height:h,radius:r,seed,distance}:Tree){
  const near=distance<8,mid=distance<15;
  const sides=near?9:mid?6:4,angle=seed*2.4,thickness=.021*h+.036;
  const base=h*(.105+noise(seed+21)*.17);
  const profile=near?[[0,1.81],[.32,1.08],[h*.29,.83],[h*.83,.066]]:[[0,1.2],[h*.79,.09]];
  for(let j=0;j<sides;j++){
    const a=angle+j*tau/sides,b=a+tau/sides;
    const point=(k:number,t:number):Vec=>{
      const [y,scale]=profile[k],q=thickness*scale*(1+.11*Math.cos(3*t));
      return [x+q*Math.cos(t),y,z+q*Math.sin(t)];
    };
    for(let k=1;k<profile.length;k++){
      const v=seed*.61;
      quad(g.bark,point(k-1,a),point(k-1,b),point(k,b),point(k,a),[Math.cos((a+b)*.5),0,Math.sin((a+b)*.5)],
        [j/sides,v+profile[k-1][0]*.63,(j+1)/sides,v+profile[k][0]*.63]);
    }
    if(near&&j%2===0){
      const m=(a+b)*.5,d=thickness*(2.5+noise(seed+j)*2.6);
      const apex:Vec=[x+Math.cos(m)*d,.004,z+Math.sin(m)*d];
      quad(g.bark,point(0,a),apex,point(0,b),point(1,m),[Math.cos(m),.65,Math.sin(m)],[0,0,.39,.39]);
    }
  }
  crossed(g.spruce,x,base,z,r*(near?.78:1),h-base,seed%4,angle,near?3:2);
  // Individual sprays spiral around the trunk near the path.
  if(near)for(let k=0;k<9;k++){
    const a=angle+k*2.4,dx=Math.cos(a),dz=Math.sin(a);
    const y=base+(h-base)*(.16+.075*k);
    const w=r*(.43-k*.026),d=w*.49;
    const edge=(q:number,v:number):Vec=>[x+dx*d-dz*q*w,y+v*w,z+dz*d+dx*q*w];
    quad(g.spruce,edge(-1,-.66),edge(1,-.93),edge(1,.52),edge(-1,.79),[dx,.2,dz],uv(4+seed%2));
  }
  if(near)for(let k=0;k<32;k++){
    const f=k/32,a=angle+k*2.39996,u=Math.cos(a),v=Math.sin(a);
    const l=r*(.71+.28*noise(seed+17*k))*(1-.84*f);
    const y=base+(h-base)*(.17+.71*f)+.19*noise(k+seed);
    const fall=l*(.08+.25*noise(seed+3*k)-.18*f);
    const pt=(t:number,d:number):Vec=>[x+u*l*t,y+l*d-fall*t,z+v*l*t];
    quad(g.spruce,pt(0,-.52),pt(1,-.52),pt(1,.21),pt(0,.21),[-v,.33,u],uv(4+seed%2));
    if(k%2===0){
      const edge=(t:number,q:number):Vec=>[x+l*(u*t-v*q),y-l*t*.18-fall*t,z+l*(v*t+u*q)];
      quad(g.spruce,edge(0,-.34),edge(.91,-.34),edge(.91,.18),edge(0,.18),[u,.83,v],uv(4+seed%2));
    }
  }
}

function deadwood(g:Groups,{x,z,seed,radius}:Tree){
  const a=seed*1.651,dx=Math.cos(a),dz=Math.sin(a),l=radius*.81,r=.09+noise(seed)*.096;
  const point=(u:number,t:number,q:number):Vec=>{
    const d=q*r*Math.cos(t)+radius*.44,s=(u+.06*noise(seed+t))*l;
    return [x+dx*s-dz*d,r*.79+q*r*Math.sin(t),z+dz*s+dx*d];
  };
  for(let k=0;k<8;k++){
    const t=k*tau/8,b=(k+1)*tau/8;
    quad(g.bark,point(-1,t,1),point(1,t,1),point(1,b,1),point(-1,b,1),
      [-dz*Math.cos(t),Math.sin(t),dx*Math.cos(t)],[0,k/8,l,(k+1)/8]);
    for(const s of [-1,1]){
      const mid=point(s,0,0);
      quad(g.wood,point(s,t,.93),point(s,b,.93),mid,mid,[dx*s,.1,dz*s]);
    }
  }
}
export function woodland(g:Groups){
  for(const tree of forestTrees()){
    pine(g,tree);
    const {x,z,seed,distance}=tree;
    if(distance>12)continue;
    if(seed%4===0)deadwood(g,tree);
    for(let i=0;i<5;i++){
      const t=seed+i*17,a=t*2.4,d=.46+noise(t)*.95,r=.36+noise(t+4)*.58;
      if(d+r>distance-.06||z-d-r<COASTAL_SHORE_Y*CELL+.04)continue;
      plant(g,i===0?'shrub':i%2?'fern':'grass',x+d*Math.cos(a),0,z+d*Math.sin(a),r,r*(.58+.51*noise(t+6)));
    }
  }
  for(let j=0;j<3200;j++){
    const x=noise(j+3261)*23.6,z=COASTAL_SHORE_Y+.25+noise(j+15)*8.55;
    const cover=trailCoverage(x,z),density=.52+.19*Math.sin(x*11+z*2)+.22*Math.cos(z*17-x*6);
    if(cover>.38||noise(j+241)>density||z>11.85)continue;
    const edge=cover>.01,t=noise(j+683),r=(edge?.18:.29)+noise(j+230)*(edge?.16:.38);
    const kind=edge||t<.53?'grass':t<.79?'fern':t<.95?'shrub':'heather';
    if((z-COASTAL_SHORE_Y)*CELL<r+.04)continue;
    if(!edge&&[[-1,0],[1,0],[0,-1],[0,1]].some(([u,v])=>trailCoverage(x+u*r/CELL,z+v*r/CELL)>.54))continue;
    plant(g,kind,x*CELL,0,z*CELL,r,r*(kind==='heather'?1.32:.49+.4*noise(j+123)));
  }
}

// Pack the trail and soft cast shadows into the same texture.
export function trailPixels(size:number){
  const data=new Uint8ClampedArray(size*size*4),map=REGION_WORLDS.road.map;
  const sx=map[0].length/size,sz=map.length/size;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=4*(y*size+x);
    data[i]=255*trailCoverage((x+.5)*sx-.5,(y+.5)*sz-.5);
    data[i+3]=255;
  }
  for(const t of forestTrees()){
    const rx=t.radius*1.63;
    const cx=(t.x/CELL+.5)/sx,cy=(t.z/CELL+.5)/sz;
    const w=Math.ceil(rx/(sx*CELL)),h=Math.ceil(rx/(sz*CELL));
    for(let j=Math.max(0,Math.floor(cy)-h);j<Math.min(size,cy+h);j++)for(let i=Math.max(0,Math.floor(cx)-w);i<Math.min(size,cx+w);i++){
      const dx=(i+.5-cx)*sx*CELL,dz=(j+.5-cy)*sz*CELL,k=4*(j*size+i);
      const shade=Math.max(0,1-((dx+.34)**2+(dz+.43)**2)/(rx*rx));
      data[k+1]=Math.max(data[k+1],255*shade**2);
      data[k+2]=Math.max(data[k+2],255*Math.exp(-2.2*(dx*dx+dz*dz)));
    }
  }
  return data;
}
