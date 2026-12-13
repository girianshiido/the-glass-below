import {box,CELL,cylinder,quad} from './mesh.ts';
import type {Vec} from './mesh.ts';
import type {Material} from './region-geometry.ts';
import {band} from './royal-art.ts';

type Groups=Record<Material,number[]>;
const tau=Math.PI*2;

// Turn a moulding profile around its vertical axis, preserving the hollow underside.
function lathe(out:number[],x:number,z:number,profile:number[][]){
  for(let i=1;i<profile.length;i++){
    const [y,r]=profile[i-1],[top,r2]=profile[i];
    const slope=Math.atan2(r-r2,top-y);
    const p=(a:number,h:number,s:number):Vec=>[x+s*Math.cos(a),h,z+s*Math.sin(a)];
    for(let j=0;j<20;j++){
      const a=j*tau/20,b=(j+1)*tau/20,t=(a+b)/2;
      quad(out,p(a,y,r),p(b,y,r),p(b,top,r2),p(a,top,r2),
        [Math.cos(t)*Math.cos(slope),Math.sin(slope),Math.sin(t)*Math.cos(slope)]);
    }
  }
}

export function foundry(g:Groups,front:number){
  const face=front-.81;
  // Glazed sawtooth lanterns above the dock, with deep cast-iron mullions.
  for(let i=0;i<5;i++){
    const z=(4+i*2.68)*CELL,end=z+2.68*CELL;
    quad(g.roof,[face,5.81,z],[front+6,5.81,z],[front+6,7.88,end],[face,7.88,end],[0,.96,-.29],[0,0,3,2]);
    quad(g.brick,[face,5.81,z],[face,5.81,end],[face,7.88,end],[face,5.81,z],[-1,0,0],[0,0,3,1]);
    box(g.coolglass,front+2.58,5.82,end,6.8,2.06,.06);
    for(let k=0;k<=6;k++)box(g.tar,face+1.13*k,5.79,end,.09,2.14,.11);
  }
  for(const offset of [-2,-1,0,1,2]){
    const z=11*CELL+offset*3.35;
    box(g.tar,face,1.02,z,.22,4.14,2.94);
    for(let i=-2;i<=2;i++){
      const h=3.62-.14*i*i;
      box(g.glass,face-.13,1.27,z+i*.53,.06,h,.48);
      box(g.ember,face-.14,1.13,z+i*.53,.06,.085,.48);
    }
    for(const h of [2.12,3,3.88])box(g.tar,face-.18,h,z,.09,.07,2.84);
    box(g.cutstone,face-.09,.87,z,.42,.18,3.09);
  }
  for(const side of [-1,1]){
    const z=11*CELL+side*8.51;
    cylinder(g.patina,face-.27,z,.02,.22,6.17,12);
    for(const y of [.15,1.1,3.35,5.22,6.08])cylinder(g.brass,face-.27,z,y,.268,.096,12);
  }
  box(g.patina,face-.27,5.25,11*CELL,.32,.32,17.05);
  // Twin casting lines recessed along the walls. The aisle stays open to the lift.
  for(const side of [-1,1]){
    const z=11*CELL+side*3.82;
    for(const bay of [21.75,24.25]){
      const x=bay*CELL;
      box(g.brick,x,0,z,3.96,2.98,.61);
      box(g.metal,x,.51,z-side*.33,3.38,1.99,.18);
      const f=z-side*.44;
      quad(g.kiln,[x-1.49,.74,f],[x+1.49,.74,f],[x+1.49,2.28,f],[x-1.49,2.28,f],[0,0,-side]);
      for(let j=-3;j<=3;j++)box(g.metal,x+.42*j,.65,f-side*.08,.09,1.77,.12);
      for(const h of [.46,2.48,2.92])box(g.patina,x,h,z,4.16,.14,1.22);
      lathe(g.patina,x,z,[[3,1.04],[3.63,.43],[5.98,.43]]);
      for(const h of [3.65,4.88])cylinder(g.brass,x,z,h,.5,.13,14);
    }
    for(const y of [4.1,4.58])box(g.patina,22.4*CELL,y,z-side*.81,15.1,.23,.24);
  }
}

function gear(g:Groups,x:number,y:number,z:number,r:number,teeth:number){
  const p=(a:number,t:number):Vec=>[x,y+r*t*Math.sin(a),z+r*t*Math.cos(a)];
  band(g.brass,x,y,z,r*.9,.14*r);
  band(g.metal,x,y,z,.29*r,.28*r);
  band(g.brass,x-.01,y,z,.17*r,.07*r);
  for(let i=0;i<teeth;i++){
    const a=tau*i/teeth,d=1.44/teeth;
    quad(g.brass,p(a-d,.89),p(a+d,.89),p(a+d*.76,1),p(a-d*.76,1),[-1,0,0]);
  }
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    quad(g.metal,p(a-.19,.28),p(a+.19,.28),p(a+.062,.78),p(a-.062,.78),[-1,0,0]);
  }
}

export function carillon(g:Groups,gx:number,z:number){
  gear(g,gx-1.02,4.91,z,1.19,24);
  for(const s of [-1,1])gear(g,gx-1.04,4.58,z+1.68*s,.61,12);
  for(const bay of [17.02,21.08,29.03,31.76]){
    const x=bay*CELL;
    box(g.wood,x,5.56,z,.51,.42,7.11);
    for(const side of [-1,1]){
      const cz=z+side*1.82;
      box(g.tar,x,4.91,cz,.18,.79,.18);
      cylinder(g.metal,x,cz,2.93,.085,.88,10);
      cylinder(g.brass,x,cz,2.77,.17,.27,12);
      lathe(g.metal,x,cz,[[3.04,.91],[3.22,.81],[3.48,.63],[4.59,.48],[4.82,.38],[4.96,.14],[4.96,0]]);
      lathe(g.brass,x,cz,[[3,.76],[3,.94],[3.13,.94],[3.19,.84]]);
      for(const [h,r] of [[3.46,.65],[4.41,.532],[4.56,.515]])lathe(g.brass,x,cz,[[h,r],[h+.055,r]]);
      for(let j=0;j<8;j++){
        const a=tau*j/8;
        cylinder(g.patina,x+.547*Math.cos(a),cz+.547*Math.sin(a),3.76,.055,.4,6);
      }
    }
  }
  // The drive trains sit on the blind walls beside the two axial passages.
  for(const end of [22.5,32.5])for(const side of [-1,1]){
    const x=end*CELL-.09,cz=z+side*4.86;
    gear(g,x,3.52,cz,1.45,24);
    gear(g,x-.04,1.55,cz-side*.55,.76,12);
  }
}

// A single mipmapped atlas keeps the reading rooms affordable on mobile.
export function bookTexture(){
  const c=document.createElement('canvas');
  c.width=c.height=512;
  const ctx=c.getContext('2d')!;
  let seed=217;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const bindings=['#914638','#375758','#927650','#78402c','#523342','#415445','#593a2c'];
  ctx.fillStyle='#160f11';ctx.fillRect(0,0,512,512);
  for(let row=0;row<8;row++){
    const y=64*row;
    for(let x=0;x<506;){
      const w=8+Math.floor(random()*13),h=39+Math.floor(random()*23);
      const leather=ctx.createLinearGradient(x,0,x+w,0);
      leather.addColorStop(0,'#1c1111');leather.addColorStop(.24,bindings[Math.floor(random()*bindings.length)]);
      leather.addColorStop(.88,'#392420');leather.addColorStop(1,'#100d0b');
      ctx.fillStyle=leather;ctx.fillRect(x,y+64-h,w-1,h);
      ctx.fillStyle='#dfb76d';for(const dy of [4,7,h-6])ctx.fillRect(x+2,y+64-h+dy,w-4,1);
      if(random()<.54){ctx.fillStyle='#c9ac73';ctx.fillRect(x+3,y+76-h,w-6,7);}
      x+=w;
    }
  }
  return c;
}

export function library(g:Groups){
  // Wall coordinates are half-cells. Keep the centre of every walkable tile free.
  const ranges=[[5.5,5,9],[14.5,5,9],[7.5,15,19],[12.5,15,16],[12.5,18,19],
    [7.5,24,28],[12.5,24,28],[17.5,16,19]];
  function shelf(col:number,wall:number,s:number,across=false){
    const x=col*CELL,z=wall*CELL+s*.22,f=z+s*.11,u=col*.27;
    const point=(a:number,h:number):Vec=>across?[f,h,a]:[a,h,f];
    const plank=(out:number[],a:number,h:number,w:number,t:number,d:number)=>{
      if(across)box(out,z,h,a,d,t,w);
      else box(out,a,h,z,w,t,d);
    };
    quad(g.books,point(x-1.29,.21),point(x+1.29,.21),point(x+1.29,4.77),point(x-1.29,4.77),
      across?[s,0,0]:[0,0,s],[u,0,u+.55,1]);
    for(let j=0;j<=8;j++)plank(g.wood,x,.15+j*.57,CELL,.075,.46);
    for(const dx of [-1.23,1.23]){
      plank(g.wood,x+dx,0,.14,4.97,.56);
      for(const y of [.19,2.4,4.71])plank(g.brass,x+dx,y,.165,.053,.59);
    }
    plank(g.wood,x,4.82,CELL,.18,.69);
  }
  for(const [wall,first,last] of ranges){
    for(let col=first;col<=last;col++){
      if(col!==7)shelf(col,wall,wall<10?1:-1);
    }
  }
  for(const wall of [14.5,19.5,23.5,28.5]){
    for(const row of [9,11])shelf(row,wall,wall===14.5||wall===23.5?1:-1,true);
  }
  shelf(10,5.5,-1,true);
  for(const [x,y] of [[17,16],[27,10],[7,6],[7,14]]){
    const h=x===27?1.09:1.04,z=(y+(x===27?-.36:.34))*CELL;
    for(const dx of [-.47,-.32,.37,.53]){
      const px=x*CELL+dx;
      cylinder(g.sail,px,z,h,.071,.34+dx*.17,9);
      cylinder(g.awning,px,z,h+.15,.075,.053,9);
    }
  }
}
