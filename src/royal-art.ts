import {box,CELL,cylinder,cone,quad} from './mesh.ts';
import type {Vec} from './mesh.ts';
import type {Material} from './region-geometry.ts';
import {CAPITAL_COURT} from './capital-world.ts';

type Stonework=Record<Material,number[]>;
const turn=2*Math.PI;
const gold='#ecc376';

// A single woven standard, shared by the audience hall and the street.
export function royalStandard(){
  const cloth=document.createElement('canvas');
  cloth.width=256;cloth.height=512;
  const c=cloth.getContext('2d')!;
  c.fillStyle='#871d33';c.fillRect(0,0,256,512);
  c.fillStyle='#48162a';c.fillRect(18,0,220,512);
  c.strokeStyle=gold;c.fillStyle=gold;
  for(const x of [9,20,236,247]){c.lineWidth=x===9||x===247?5:2;c.beginPath();c.moveTo(x,0);c.lineTo(x,512);c.stroke();}
  c.translate(128,194);
  for(const r of [78,84]){c.beginPath();c.arc(0,0,r,0,turn);c.stroke();}
  for(let i=0;i<32;i++){
    c.rotate(turn/32);c.beginPath();c.moveTo(-4,-87);c.lineTo(0,i%4?-96:-108);c.lineTo(4,-87);c.fill();
  }
  c.fill(new Path2D('M-60 -22L-29 -2L0 -47L29 -2L60 -22L42 25H-42ZM-40 31H40V39H-40Z'));
  c.fillStyle='#602035';c.fill(new Path2D('M0 -21L12 3L0 19L-12 3Z'));
  for(const s of [-1,1]){
    c.beginPath();c.moveTo(-37,120*s);c.lineTo(0,168*s);c.lineTo(37,120*s);c.stroke();
  }
  c.resetTransform();
  for(let x=0;x<256;x++){
    const f=.24*Math.sin(x*.091)+.15*Math.sin(x*.19+2)+.07*Math.cos(x*.52);
    c.fillStyle=f<0?'rgba(0,0,0,'+(-f)+')':'rgba(255,199,124,'+f*.42+')';c.fillRect(x,0,1,512);
  }
  return cloth;
}

export function banner(g:Stonework,x:number,z:number,top:number,w:number){
  box(g.brass,x,top,z,.09,.09,w+.32);
  for(let k=0;k<8;k++){
    const point=(u:number,v:number):Vec=>[x-.04-.035*Math.sin(u*19),top-v*w*(1.9+.35*(1-Math.abs(2*u-1))),z+(u-.5)*w];
    const a=k/8,b=(k+1)/8;
    quad(g.standard,point(a,1),point(b,1),point(b,0),point(a,0),[-1,0,0],[a,0,b,1]);
  }
}

// A band in the vertical plane facing the visitor. Radians start at the right spring.
export function band(out:number[],x:number,y:number,z:number,r:number,width:number,span=turn,tilt=0,steps=32){
  const pt=(a:number,q:number):Vec=>[x+Math.sin(tilt)*Math.cos(a)*q,y+Math.sin(a)*q,z+Math.cos(tilt)*Math.cos(a)*q];
  for(let i=0;i<steps;i++){
    const a=span*i/steps,b=span*(i+1)/steps;
    quad(out,pt(a,r-width),pt(b,r-width),pt(b,r),pt(a,r),[-Math.cos(tilt),0,Math.sin(tilt)]);
  }
}
function sun(out:number[],x:number,y:number,z:number,r:number,points:number){
  const p=(a:number,q:number):Vec=>[x,y+q*Math.sin(a),z+q*Math.cos(a)];
  for(let i=0;i<points;i++){
    const a=turn*i/points,b=turn*(i+1)/points;
    quad(out,[x,y,z],p(a,r*.31),p((a+b)*.5,r),p(b,r*.31),[-1,0,0]);
  }
}
function portal(g:Stonework,x:number,z:number){
  for(const side of [-1,1]){
    const edge=z+side*1.21;
    box(g.cutstone,x,.02,edge,.49,2.1,.33);
    for(const y of [.04,1.94])box(g.brass,x,y,edge,.55,.13,.42);
  }
  for(let i=0;i<16;i++){
    const edge=(t:number,top:boolean):Vec=>[x-.22,top?3.58:2.07+1.15*Math.sin(t),z+1.15*Math.cos(t)];
    const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
    quad(g.fieldstone,edge(a,false),edge(b,false),edge(b,true),edge(a,true),[-1,0,0],[i/16,0,(i+1)/16,.55]);
  }
  band(g.cutstone,x-.25,2.07,z,1.39,.35,Math.PI,0,16);
  band(g.brass,x-.26,2.07,z,1.09,.064,Math.PI,0,16);
  for(let i=0;i<13;i++){
    const a=(i+.5)*Math.PI/13;
    box(g.brass,x-.27,2.03+1.25*Math.sin(a),z+1.25*Math.cos(a),.045,.079,.079);
  }
}

export function wardArchitecture(g:Stonework){
  const x=(CAPITAL_COURT.x-.5)*CELL,z=CAPITAL_COURT.y*CELL;
  const {cutstone,fieldstone,roof,brass,metal,glass}=g;
  // Continue the perimeter around the blind corners of the square.
  for(const side of [-1,1]){
    box(fieldstone,x+.86,0,z+side*7.8,1.78,7.56,8);
    box(cutstone,x+.72,7.5,z+side*7.8,2.3,.32,8.4);
    box(fieldstone,x-2.7,0,z+side*4.25,5.6,4.42,.66);
    box(cutstone,x-2.7,4.4,z+side*4.25,5.7,.18,.84);
    const tower=z+side*5.08;
    cylinder(fieldstone,x,tower,.02,1.32,9.4,10);
    for(const h of [.05,4.67,8.7,9.35])cylinder(cutstone,x,tower,h,1.48,.21,10);
    cone(roof,x,tower,9.55,1.69,4.46,10);
    cone(brass,x,tower,13.3,.29,1.36,8);
    for(const h of [2.4,6.12]){
      box(metal,x-1.28,h,tower,.12,1.64,.63);
      box(glass,x-1.35,h+.1,tower,.05,1.44,.41);
      box(brass,x-1.39,h+.1,tower,.04,1.44,.05);
    }
    banner(g,x-.51,z+side*2.35,4.47,1.27);
    // Upper-storey bays and wall-mounted pennants along the main avenue.
    for(const [start,count] of [[4,3],[10,4]]){
      const edge=z+side*3.86;
      box(cutstone,(start+(count-1)/2)*CELL,3.54,edge,count*CELL,.25,.35);
      for(let j=0;j<count;j++){
        const wx=(start+j)*CELL;
        box(cutstone,wx,4.18,edge,1.28,1.98,.2);
        box(metal,wx,4.28,edge-side*.13,1.04,1.76,.11);
        box(glass,wx,4.36,edge-side*.2,.87,1.57,.065);
        box(brass,wx,4.36,edge-side*.25,.055,1.57,.05);
        box(brass,wx,5.33,edge-side*.25,.87,.06,.05);
      }
      banner(g,start*CELL-.55,z+side*3.23,4.35,1.04);
    }
    // The archway frames the approach from the archive.
    box(fieldstone,3.52*CELL,0,z+side*2.63,.32,4.8,2.7);
    box(fieldstone,3.52*CELL,0,z+side*1.9,.26,6.9,1.24);
    box(cutstone,3.52*CELL,4.71,z+side*2.63,.49,.21,2.8);
    box(brass,9.5*CELL,.022,z+side*1.45,12*CELL,.025,.085);
  }
  box(fieldstone,3.5*CELL,3.65,z,.56,3.26,3.2);
  box(cutstone,3.5*CELL,6.83,z,.72,.24,5.4);
  // Upper pediment and the twelve-ray seal of the Crown.
  box(fieldstone,x+.37,5.26,z,1.76,1.62,8.56);
  box(cutstone,x+.29,6.76,z,2.08,.24,8.94);
  quad(cutstone,[x-.6,7,z-4.47],[x-.6,7,z+4.47],[x-.6,9.45,z],[x-.6,9.45,z],[-1,0,0]);
  for(const s of [-1,1]){
    const end=z+s*4.62;
    quad(roof,[x-.93,6.98,end],[x+2.52,6.98,end],[x+2.52,9.56,z],[x-.93,9.56,z],[0,.87,s*.5]);
    quad(brass,[x-.93,6.78,end],[x-.93,6.98,end],[x-.93,9.56,z],[x-.93,9.36,z],[-1,0,0]);
  }
  band(g.tar,x-.82,6.34,z,1.32,1.32);
  band(brass,x-.86,6.34,z,1.37,.11);
  sun(brass,x-.91,6.34,z,1.18,12);
  band(g.crystal,x-.92,6.34,z,.22,.22);
  portal(g,x-.55,z);
  for(const side of [-1,1]){
    for(const xx of [18.8,21.1,23.5])banner(g,xx*CELL-.35,z+side*5.35,4.51,.91);
    box(brass,21.35*CELL,.014,z+side*1.39,6.3*CELL,.016,.076);
  }
  box(g.awning,21.35*CELL,.015,z,6.3*CELL,.012,2.69);
  for(const offset of [-2.25,2.25])banner(g,24.38*CELL,z+offset,4.62,1.22);
  band(brass,24.4*CELL,3.43,z,1.12,.06);
  sun(brass,24.38*CELL,3.43,z,.91,12);
}

// Local map coordinates, except for height in metres. The lamp meshes and
// the point lights use the same positions across district transitions.
export const mintLamps:Vec[]=[
  [2.4,2.85,8],[4.72,2.93,8],[5,2.75,4],[5,2.75,12],[8,2.78,4],[8,2.78,12],
  [11,2.75,4],[11,2.75,12],[11.3,2.9,8],[14,2.8,8],[14,2.7,13.4],[17.2,2.78,8],
  [20.5,3.22,8],[23.5,3.05,8],
];
export const skyLamps:Vec[]=[
  [2.82,2.8,6],[17.27,2.77,6],
  ...[4.4,7,9.52,12.5,14.4].flatMap(x=>[-1,1].map((s):Vec=>[x,1.63,6+s*1.436])),
  [10,1.63,1.56],[12,1.63,1.56],[11,1.63,12.43],[14,1.63,12.43],
];
function lanterns(g:Stonework,points:Vec[],cool=false){
  for(const [u,h,v] of points){
    const x=u*CELL,z=v*CELL;
    if(h>2)box(g.metal,x,h+.24,z,.045,5.2-h-.24,.045);
    else cylinder(g.cutstone,x,z,.76,.14,h-.98,8);
    cylinder(g.metal,x,z,h-.28,.24,.085,8);
    cylinder(cool?g.crystal:g.ember,x,z,h-.2,.175,.42,8);
    for(const s of [-1,1])box(g.brass,x,h-.22,z+s*.18,.06,.47,.04);
    cone(g.brass,x,z,h+.22,.29,.26,8);
  }
}

function die(g:Stonework,x:number,h:number,z:number,r:number){
  band(g.tar,x,h,z,r,r);
  band(g.brass,x-.02,h,z,r,.07*r);
  band(g.brass,x-.03,h,z,r*.8,.024*r);
  sun(g.brass,x-.045,h,z,r*.74,12);
  band(g.metal,x-.06,h,z,r*.19,r*.19);
  for(let i=0;i<24;i++){
    const a=turn*i/24;
    box(g.brass,x-.035,h+r*(.86*Math.sin(a)-.024),z+r*.86*Math.cos(a),.04,.048*r,.048*r);
  }
}
export function mintWorkshop(g:Stonework,z:number,crucible:number){
  lanterns(g,mintLamps);
  const {metal,brass,brick}=g;
  die(g,5.5*CELL-.06,1.93,z,1.08);
  die(g,crucible+.46,3.13,z,1.27);
  for(const u of [1.12,4.14,12.25,15.78]){
    const x=u*CELL;
    for(const s of [-1,1]){
      box(metal,x,0,z+s*1.22,.25,4.07,.23);
      box(brass,x,.24,z+s*1.21,.29,.09,.28);
      box(brass,x,2.1,z+s*1.21,.29,.13,.28);
    }
    band(metal,x-.13,2.17,z,1.34,.26,Math.PI,0,20);
    band(brass,x-.14,2.17,z,1.12,.04,Math.PI,0,20);
    box(metal,x,3.42,z,.3,.2,2.58);
  }
  for(const side of [-1,1]){
    const pipe=z+side*.88;
    for(let i=0;i<10;i++){
      const a=i*turn/10,b=(i+1)*turn/10;
      const p=(u:number,t:number):Vec=>[u*CELL,3.78+.14*Math.sin(t),pipe+.14*Math.cos(t)];
      quad(metal,p(11,a),p(22.5,a),p(22.5,b),p(11,b),[0,Math.sin(a),Math.cos(a)]);
    }
    for(let u=11;u<=22.5;u+=1.25)box(brass,u*CELL,3.61,pipe,.09,.34,.34);
    // Recesses in the end wall, clear of the stairway in the north corner.
    const x=crucible+.1,f=z+side*3.13;
    box(brick,x,0,f,.66,3.57,2.68);
    box(metal,x-.36,.52,f,.16,2.02,1.89);
    quad(g.kiln,[x-.46,.69,f-.77],[x-.46,.69,f+.77],[x-.46,2.33,f+.77],[x-.46,2.33,f-.77],[-1,0,0]);
    for(let k=-2;k<=2;k++)box(metal,x-.49,.63,f+k*.31,.11,1.79,.059);
    box(metal,x-.45,.47,f,.53,.19,2.1);
    band(brass,x-.46,2.52,f,1.01,.094,Math.PI);
    for(const u of [19.5,21.5]){
      const px=u*CELL,pz=z+side*5.96;
      box(brick,px,0,pz,2.38,.8,1.01);
      box(metal,px,.8,pz,2.52,.17,1.1);
      for(const s of [-1,1])cylinder(metal,px+s*.87,pz,.97,.15,2.76,8);
      box(metal,px,3.44,pz,2.49,.42,1.01);
      cylinder(brass,px,pz,1,.43,.09,12);
      cylinder(metal,px,pz,1.5,.49,.43,12);
      cylinder(metal,px,pz,1.93,.19,2.41,8);
      for(let j=0;j<7;j++)cylinder(brass,px,pz,2.04+j*.19,.237,.056,8);
      box(brass,px,4.26,pz,2.7,.12,.12);
    }
  }
}

const domeX=22,domeRadius=2.5;
export function beneathVault(x:number,y:number,axis:number){
  return Math.abs(x-domeX)<domeRadius&&Math.abs(y-axis)<domeRadius;
}

function vault(g:Stonework,z:number,ceiling:number){
  // The square spandrels seal the junction with the surrounding tiled ceiling.
  const x=domeX*CELL,r=domeRadius*CELL;
  const edge=(a:number,q:number):Vec=>[x+Math.cos(a)*q,ceiling,z+Math.sin(a)*q];
  const corner=(a:number)=>edge(a,r/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))));
  const dome=(a:number,t:number,offset=0):Vec=>[x+(r-.3+offset)*Math.cos(a)*Math.cos(t),
    ceiling+(5.8+offset)*Math.sin(t),z+(r-.3+offset)*Math.sin(a)*Math.cos(t)];
  for(let k=0;k<32;k++){
    const a=turn*k/32,b=turn*(k+1)/32;
    quad(g.cutstone,corner(a),corner(b),edge(b,r-.3),edge(a,r-.3),[0,-1,0]);
    for(let i=0;i<8;i++){
      const lo=turn*i/32,hi=turn*(i+1)/32;
      const n:Vec=[Math.cos(a)*Math.cos(lo),Math.sin(lo),Math.sin(a)*Math.cos(lo)];
      quad(g.roof,dome(a,lo),dome(b,lo),dome(b,hi),dome(a,hi),n);
      if(k%2===0)for(const d of [-.025,.025])
        quad(g.brass,dome(a,lo,d),dome(a+.025,lo,d),dome(a+.025,hi,d),dome(a,hi,d),n);
      if(i<6&&(i+k)%3===0){
        const [u,h,v]=dome(a+.09,lo+.09,-.07);
        box(g.crystal,u,h,v,.062,.063,.062);
      }
    }
  }
  cylinder(g.brass,x,z,ceiling+5.73,.79,.27,12);
  cylinder(g.crystal,x,z,ceiling+6,.45,1.14,12);
  cone(g.brass,x,z,ceiling+7.13,.77,1.72,12);
}
function dial(g:Stonework,x:number,z:number,r:number){
  const pt=(a:number,q:number):Vec=>[x+Math.cos(a)*r*q,.024,z+Math.sin(a)*r*q];
  for(let i=0;i<64;i++){
    const a=turn*i/64,b=turn*(i+1)/64;
    for(const q of [.81,1])quad(g.brass,pt(a,q),pt(b,q),pt(b,q-.014),pt(a,q-.014),[0,1,0]);
    quad(i%8?g.brass:g.crystal,pt(a,.96),pt(a+.017,.96),pt(a+.017,i%8?.9:.83),pt(a,i%8?.9:.83),[0,1,0]);
    if(i%4===0){
      const end=pt(a,i%8?.49:.78);
      quad(g.brass,pt(a,0),pt(a-.19,.21),end,pt(a+.19,.21),[0,1,0]);
    }
  }
}
function armillary(g:Stonework,x:number,z:number,r:number){
  const h=1.05+r;
  for(const [tilt,q] of [[0,1],[-.83,.91],[1.24,.79],[.46,.63]])
    band(g.brass,x,h,z,r*q,.05*r,turn,tilt);
  cylinder(g.brass,x,z,.98,.024,2*r+.13,8);
  sun(g.crystal,x-.018,h,z,r*.52,8);
  for(const s of [-1,1])cylinder(g.crystal,x,z+s*.974*r,h-.068,.066,.136,8);
}
export function stargallery(g:Stonework,z:number,door:number,ceiling:number,lx:number,lz:number,rx:number){
  vault(g,z,ceiling);
  lanterns(g,skyLamps,true);
  armillary(g,lx,lz,.49);
  armillary(g,rx,z,.89);
  dial(g,9.5*CELL,z,2.25);
  dial(g,22*CELL,z,4.27);
  portal(g,door-.22,z);
  for(const side of [-1,1]){
    const tower=z+side*3.13;
    box(g.fieldstone,door+.72,0,tower,1.54,5.17,3.69);
    box(g.cutstone,door+.62,5.13,tower,1.87,.29,3.86);
    cylinder(g.cutstone,door,tower,0,.98,6.12,12);
    for(const h of [.72,3.55,5.93])cylinder(g.brass,door,tower,h,1.033,.132,12);
    box(g.tar,door-.96,1.64,tower,.08,1.64,.42);
    box(g.crystal,door-1.014,1.74,tower,.04,1.44,.19);
    cone(g.roof,door,tower,6.08,1.17,2.52,12);
    cone(g.brass,door,tower,8.17,.23,1.22,8);
    box(g.brass,9.6*CELL,.011,z+side*1.04,11.8*CELL,.006,.05);
    box(g.brass,9.6*CELL,.011,z+side*1.13,11.8*CELL,.006,.021);
  }
  band(g.tar,door-.31,4.3,z,.9,.9);
  band(g.brass,door-.35,4.3,z,.89,.06);
  sun(g.crystal,door-.37,4.3,z,.69,8);
  band(g.brass,23.2*CELL-.01,3.82,z,.44,.085);
  band(g.brass,26*CELL,4.52,z,.68,.083);
}
