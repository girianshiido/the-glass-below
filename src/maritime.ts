import {box,CELL,cone,cylinder,quad} from './mesh.ts';
import type {Vec} from './mesh.ts';
import type {Material} from './region-geometry.ts';

type Groups=Record<Material,number[]>;
export const SEA_LEVEL={estuary:-.61,river:-.65,pilings:-.69,wickglass:-.76,harbour:-.8};
type Coast=keyof typeof SEA_LEVEL;

// A narrow spar or line with a real cross section, also visible end-on.
export function spar(out:number[],a:Vec,b:Vec,r:number){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const l=Math.hypot(dx,dz),len=Math.hypot(l,dy);
  const x=l?dz/l:1,z=l?-dx/l:0;
  const u:Vec=[x,0,z],v:Vec=[dy*z/len,l/len,-dy*x/len];
  const corners=[u,v,[-x,0,-z],[-v[0],-v[1],-v[2]]];
  const point=(p:Vec,n:number[]):Vec=>[p[0]+r*n[0],p[1]+r*n[1],p[2]+r*n[2]];
  for(let i=0;i<4;i++){
    const p=corners[i],q=corners[(i+1)%4];
    quad(out,point(a,p),point(a,q),point(b,q),point(b,p),[p[0]+q[0],p[1]+q[1],p[2]+q[2]]);
  }
}

// Crossed strips follow the curve without the cost of a tube at every step.
function line(out:number[],a:Vec,b:Vec,drop:number,r:number){
  const x=b[0]-a[0],z=b[2]-a[2],length=Math.hypot(x,z);
  const u=z/length,v=-x/length;
  const point=(t:number,s:number,dy:number):Vec=>[
    a[0]+x*t+s*u*r,a[1]+(b[1]-a[1])*t-4*t*(1-t)*drop+dy*r,a[2]+z*t+s*v*r
  ];
  for(let i=0;i<3;i++){
    const t=i/3,q=(i+1)/3;
    quad(out,point(t,1,0),point(t,-1,0),point(q,-1,0),point(q,1,0),[0,1,0]);
    quad(out,point(t,0,1),point(t,0,-1),point(q,0,-1),point(q,0,1),[u,0,v]);
  }
}

function collar(out:number[],x:number,z:number,y:number,r:number,h:number){
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,b=a+Math.PI/4;
    const edge=(t:number,d:number):Vec=>[x+Math.cos(t)*r,y+d,z+Math.sin(t)*r];
    quad(out,edge(a,0),edge(b,0),edge(b,h),edge(a,h),[Math.cos(a),0,Math.sin(a)]);
  }
}

function lantern({tar,ember,metal}:Groups,x:number,h:number,z:number){
  cylinder(tar,x,z,h,.153,.065,6);
  cylinder(ember,x,z,h+.06,.106,.27,6);
  for(const s of [-1,1])box(metal,x+s*.11,h,z,.024,.33,.024);
  cone(tar,x,z,h+.33,.185,.135,6);
  cylinder(metal,x,z,h+.45,.036,.053,6);
}

export function jettyEdge(groups:Groups,x:number,z:number,dx:number,dz:number,lit:boolean){
  const {wood,metal,rope}=groups;
  const h=lit?1.18:.82;
  cylinder(wood,x,z,-1.02,.124,h+1.02,8);
  collar(metal,x,z,h-.11,.137,.085);
  if(lit)lantern(groups,x,h,z);
  for(const s of [-1,1]){
    // The rope makes a continuous scallop between piles.
    const end:Vec=[x+s*dz*CELL/2,.435,z+s*dx*CELL/2];
    line(rope,[x,.73,z],end,.068,.036);
  }
  for(const y of [.64,.702])collar(rope,x,z,y,.144,.045);
}

// Plank strakes follow the same stations from keel to gunwale. The sheer
// rises at both ends, with a narrower bow towards negative Z.
export function hull(wood:number[],tar:number[],trim:number[],x:number,h:number,z:number,beam:number,length:number){
  const step=1/6;
  for(const s of [-1,1]){
    const point=(t:number,w:number,y:number):Vec=>[
      x+s*beam*w*(1-t*t*.84)*(.92+.08*t),h+y+.23*t*t,z+t*length
    ];
    for(let i=-6;i<6;i++){
      const a=i*step,b=(i+1)*step;
      const strip=(out:number[],lo:number,w:number,hi:number,v:number)=>{
        quad(out,point(a,w,lo),point(b,w,lo),point(b,v,hi),point(a,v,hi),
          [s,(w-v)*beam,(a+b)*.84*beam/length],[i*.22,0,(i+1)*.22,.21]);
      };
      strip(tar,-1.22,.39,-.44,.88);
      strip(wood,-.44,.88,.04,1);
      strip(trim,.04,1,.125,1.015);
      strip(tar,.125,1.015,.17,1.03);
      quad(wood,point(a,1.03,.17),point(b,1.03,.17),point(b,.90,.17),point(a,.90,.17),[0,1,0]);
      strip(wood,-.27,.77,.17,.90);
      quad(tar,point(a,.77,-.27),point(b,.77,-.27),point(b,0,-.27),point(a,0,-.27),[0,1,0]);
    }
    const tip=point(s,1,.17);
    box(tar,x,h-.79,tip[2],.34*beam,1.27,.102);
  }
}

export function ferry(groups:Groups,x:number,z:number){
  const {wood,tar,metal,rope}=groups;
  hull(wood,tar,rope,x,0,z,.97,2.52);
  for(const d of [-1.23,0,1.23])box(wood,x,-.036,z+d,d?1.43:1.75,.115,.33);
  for(const s of [-1,1]){
    const oar=x+s*.58;
    spar(wood,[oar,.115,z-1.42],[oar,.115,z+.94],.046);
    box(wood,oar,.089,z+1.25,.134,.057,.69);
    box(metal,oar,.082,z+.93,.091,.073,.085);
  }
  cylinder(tar,x,z+1.96,.02,.055,.88,7);
  lantern(groups,x,.9,z+1.96);
  for(const y of [.56,.62,.68])cylinder(rope,x,z+1.96,y,.079,.049,7);
}

// A small gaff sail and jib. A curved panel catches the light along the seam.
export function cutter(wood:number[],sail:number[],flag:number[],rig:number[],x:number,h:number,z:number,k:number){
  const p=(u:number,v:number,w:number):Vec=>[x+u*k,h+v*k,z+w*k];
  const pole=(a:Vec,b:Vec,r:number)=>spar(wood,a,b,k*r);
  pole(p(0,-.14,-.27),p(0,5.64,-.27),.083);
  pole(p(0,.72,-.27),p(1.34,.72,2.44),.055);
  pole(p(0,4.52,-.27),p(.93,5.03,1.56),.05);
  for(const side of [-1,1])spar(rig,p(0,5.34,-.27),p(.79*side,.15,0),k*.019);
  spar(rig,p(0,5.39,-.27),p(0,.36,-2.89),k*.019);
  for(let i=0;i<7;i++){
    const panel=(t:number,top:boolean)=>top?p(.06+.86*t,4.46+.5*t,-.19+1.73*t):
      p(.06+1.23*t-.3*Math.sin(Math.PI*t),.78,-.19+2.55*t);
    const a=i/7,b=(i+1)/7;
    quad(sail,panel(a,false),panel(b,false),panel(b,true),panel(a,true),[-1,.09,.43-.45*Math.cos(Math.PI*a)]);
  }
  quad(sail,p(0,.48,-2.76),p(-1.09,.85,-.54),p(0,4.96,-.36),p(0,4.96,-.36),[1,.12,.43]);
  quad(flag,p(0,5.12,-.27),p(-1.4,5.5,.04),p(0,5.61,-.27),p(0,5.61,-.27),[0,0,-1]);
}

function island(g:Groups,x:number,z:number,r:number,h:number,seed:number){
  const edge=(i:number,top:boolean):Vec=>{
    const a=i*Math.PI/12,scale=top?.67:1.1;
    const wave=1+.1*Math.sin(a*7+seed)+.07*Math.cos(a*4);
    return [x+r*scale*wave*Math.cos(a),top?h*(.76+.18*Math.cos(3*a)+.14*Math.sin(a*7+seed)):-1.35,z+.64*r*scale*wave*Math.sin(a)];
  };
  for(let j=0;j<24;j++){
    const a=j*Math.PI/12;
    quad(g.cliff,edge(j,false),edge(j+1,false),edge(j+1,true),edge(j,true),[Math.cos(a),.25,Math.sin(a)]);
    quad(g.leaf,edge(j,true),edge(j+1,true),[x,h,z],[x,h,z],[0,1,0]);
  }
  for(let i=0;i<18;i++){
    const t=Math.sin(i*37+seed),u=Math.cos(i*13+seed);
    const tx=x+.50*r*t,tz=z+.24*r*u,high=2.3+1.48*t*u+.7*Math.cos(i*32);
    for(let j=0;j<2;j++){
      cone(g.spruce,tx,tz,h*.79+j*high*.37,(.59+high*.19)*(1-.23*j),high*.84,6);
    }
  }
}

export function coastline(g:Groups,zone:Coast,map:string[]){
  const level=SEA_LEVEL[zone];
  // Thin, animated contact foam only along exposed banks. UVs run out to sea.
  map.forEach((row,j)=>[...row].forEach((tile,i)=>{
    if(tile!=='.'||(zone==='harbour'&&j<6)||(zone==='river'&&i>=17)||
      ((zone==='pilings'||zone==='wickglass')&&i>=15))return;
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
      if(map[j+b]?.[i+a]==='.')continue;
      const p=(t:number,d:number):Vec=>[CELL*(i+a*.5+b*t)+d*a,level+.017,CELL*(j+b*.5+a*t)+d*b];
      quad(g.foam,p(-.5,0),p(.5,0),p(.5,.76),p(-.5,.76),[0,1,0]);
    }
  }));
  if(zone!=='harbour'){
    // Two distant banks, with gaps of open water between them.
    const cx=35,cz=22;
    for(let j=0;j<2;j++){
      const ridge=(i:number,bottom:boolean):Vec=>{
        const a=i*Math.PI/64,r=83+27*j+6*Math.cos(9*a);
        const fall=zone==='estuary'?Math.max(0,1-Math.min(i+51,25-i)/9):0;
        const h=5+6*j+3.4*Math.cos(a*5+j)+1.9*Math.sin(a*15)+1.7*Math.cos(a*41+j)-fall*22;
        return [cx+Math.cos(a)*r,bottom?-3:h,cz+Math.sin(a)*r];
      };
      for(let i=zone==='estuary'?-51:0;i<(zone==='estuary'?25:128);i++){
        const a=i*Math.PI/64;
        quad(g.mountain,ridge(i,true),ridge(i+1,true),ridge(i+1,false),ridge(i,false),[-Math.cos(a),.16,-Math.sin(a)]);
      }
    }
  }
  const islands=zone==='estuary'?[[16,-16,17,3.8],[79,7,9,2.6],[83,48,13,3.2]]:
    zone==='harbour'?[[2,68,12,3.2],[65,75,14,4.35]]:
    zone==='river'?[[-19,15,12,2.3],[15,-12,16,2],[5,62,18,3.1]]:
    zone==='pilings'?[[-18,48,11,2.84],[4,-10,14,3.8],[-29,3,14,4.1]]:
    [[-16,9,10,3.5],[21,64,16,3.8],[-32,44,12,2.1]];
  islands.forEach(([x,z,r,h],i)=>island(g,x,z,r,h,i+4));
  if(zone==='estuary'||zone==='harbour'||zone==='wickglass'){
    const [x,z]=zone==='estuary'?[45,-8]:zone==='harbour'?[43,85]:[-25,27];
    hull(g.wood,g.tar,g.rope,x,0,z,1.44,4.36);
    cutter(g.wood,g.sail,g.awning,g.tar,x,0,z,1.48);
  }
}

// The village, forest and estuary share the same world coordinates. Continue
// the hills behind the inlet and break up the straight western edge of the bay.
export function headland(g:Groups,edgeX:number,edgeZ:number){
  const crest=(i:number,base:boolean):Vec=>{
    const a=i*Math.PI/112,r=149+9*Math.sin(a*7)+4*Math.cos(a*17);
    const h=14+6*Math.cos(8*a)+3.3*Math.sin(19*a)+2.4*Math.cos(a*33)+1.4*Math.cos(a*77);
    return [edgeX+r*Math.cos(a),base?-4:h,8*CELL+r*Math.sin(a)];
  };
  for(let i=0;i<224;i++){
    const a=i*Math.PI/112;
    quad(g.mountain,crest(i,true),crest(i+1,true),crest(i+1,false),crest(i,false),[-Math.cos(a),.12,-Math.sin(a)]);
  }
  for(let i=0;i<7;i++){
    island(g,edgeX-4+2.2*Math.sin(i*12),edgeZ-12-13*i,9+1.6*Math.cos(i*8),1.85+1.32*Math.sin(i*4.2),i+13);
  }
}

export function warehouseFront(g:Groups,x:number,z:number){
  const {wood,roof,tar,metal,ember,fieldstone,cutstone}=g;
  const front=x-2.6;
  box(fieldstone,x,-.95,z,5.4,1,9.4);
  box(cutstone,front-.36,-.87,z,.76,.93,2.52);
  box(wood,x,0,z,5.2,4.5,8.8);
  for(const s of [-1,1]){
    const end=z+s*4.78;
    quad(roof,[x-3.1,4.33,end],[x+3.1,4.33,end],[x+3.1,6.37,z],[x-3.1,6.37,z],[0,.91,s*.42],[0,0,2.4,2]);
    const gable=x+2.6*s;
    quad(wood,[gable,4.49,z-4.4],[gable,4.49,z+4.4],[gable,6.35,z],[gable,6.35,z],[s,0,0],[0,0,3.3,.8]);
    spar(tar,[front-.51,4.33,end],[front-.51,6.37,z],.132);
    box(tar,front-.09,0,z+s*4.23,.26,4.53,.26);
    box(tar,front-.09,0,z+s*1.24,.26,4.52,.23);
    spar(tar,[front-.14,3.15,z+s*4.22],[front-.14,4.42,z+s*3.1],.12);
    spar(tar,[front-.14,4.49,z+s*2.48],[front-.14,6.07,z],.113);
    const pane=z+s*2.7;
    box(tar,front-.08,1.53,pane,.18,1.43,1.31);
    box(ember,front-.18,1.69,pane,.06,1.13,1.06);
    for(const offset of [-.19,.19])box(metal,front-.22,1.69,pane+offset,.056,1.15,.048);
    box(metal,front-.22,2.24,pane,.056,.055,1.06);
    box(cutstone,front-.13,1.44,pane,.4,.14,1.54);
    box(wood,front-.52,.075,z+s*.48,.18,2.4,.93);
    for(const h of [.46,1.94])box(tar,front-.63,h,z+s*.71,.063,.1,.54);
    box(metal,front-.65,1.04,z+s*.13,.09,.18,.09);
  }
  box(tar,front-.14,4.39,z,.36,.19,9.26);
  box(tar,front-.08,4.47,z,.26,1.82,.22);
  box(tar,front-.47,2.52,z,1.31,.2,2.83);
  for(const s of [-1,1])box(cutstone,front-.33,0,z+s*1.08,.67,2.57,.23);
  // A projecting hoist with a double block under the gable.
  box(wood,front-.82,4.84,z,2.08,.19,.2);
  spar(tar,[front-.17,4.17,z],[front-1.42,4.84,z],.094);
  for(const s of [-1,1])cylinder(g.rope,front-1.65,z+s*.055,3.46,.022,1.42,5);
  cylinder(metal,front-1.65,z,3.41,.138,.26,8);
  lantern(g,front-.76,2.72,z);
}
