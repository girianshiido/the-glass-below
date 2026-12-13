import {box,CELL,cylinder,quad} from './mesh.ts';
import type {Vec} from './mesh.ts';
import type {Material} from './region-geometry.ts';
import {band,banner} from './royal-art.ts';
import {WEST_FIXTURES} from './west-weir.ts';

type Masonry=Record<Material,number[]>;
const turn=2*Math.PI;

// Leaded rose mounted behind the judge. Mipmaps keep the tracery legible from the entrance.
export function scalesWindow(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d')!;
  c.translate(256,256);
  c.fillStyle='#192837';c.fillRect(-256,-256,512,512);
  for(let n=0;n<24;n++){
    c.rotate(turn/24);
    for(const [a,b,color] of [[129,194,n%2?'#278b9c':'#255779'],[195,227,n%2?'#933248':'#d18b50'],[228,250,'#50aab1']] as const){
      c.beginPath();c.arc(0,0,b,0,turn/24);c.arc(0,0,a,turn/24,0,true);c.closePath();
      c.fillStyle=color;c.fill();c.strokeStyle='#121923';c.lineWidth=5;c.stroke();
    }
    c.fillStyle='#f9cf81';c.fill(new Path2D('M140 18 L171 12 L187 25 L167 34Z'));
  }
  const glow=c.createRadialGradient(0,0,10,0,0,130);
  glow.addColorStop(0,'#ffd991');glow.addColorStop(1,'#aa4b35');
  c.beginPath();c.arc(0,0,128,0,turn);c.fillStyle=glow;c.fill();
  c.strokeStyle='#ffde90';c.lineWidth=5;
  for(const r of [122,132,192,229,248]){c.beginPath();c.arc(0,0,r,0,turn);c.stroke();}
  c.fillStyle='#281e2a';c.strokeStyle='#281e2a';c.lineWidth=6;
  c.fill(new Path2D('M0 -89 L12 -67 L5 -54 L7 57 L38 76 H-38 L-7 57 L-5 -54 L-12 -67Z'));
  c.stroke(new Path2D('M-80 -49 Q0 -25 80 -49'));
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    c.stroke(new Path2D('M33 15 L66 -47 L98 15'));
    c.fill(new Path2D('M26 13 H104 Q65 72 26 13'));c.restore();
  }
  return canvas;
}

function arch(g:Masonry,x:number,z:number,r:number,spring:number,rise:number){
  const pt=(a:number,t:number,d:number):Vec=>[x+d,spring+(rise+t)*Math.sin(a),z+(r+t)*Math.cos(a)];
  for(let j=0;j<20;j++){
    const a=j*Math.PI/20,b=(j+1)*Math.PI/20;
    for(const side of [-1,1]){
      const d=side*.16;
      quad(g.cutstone,pt(a,0,d),pt(a,.23,d),pt(b,.23,d),pt(b,0,d),[side,0,0]);
      quad(g.brass,pt(a,.06,d*1.04),pt(a,.09,d*1.04),pt(b,.09,d*1.04),pt(b,.06,d*1.04),[side,0,0]);
    }
    quad(g.fieldstone,pt(a,0,-.16),pt(a,0,.16),pt(b,0,.16),pt(b,0,-.16),[0,-Math.sin(a),-Math.cos(a)]);
  }
}

export function tribunal(g:Masonry,z:number){
  const x=27.5*CELL-.16;
  const rim=(a:number)=>g.rose.push(x,2.95+1.89*Math.sin(a),z+1.89*Math.cos(a),-1,0,0,.5+.5*Math.cos(a),.5+.5*Math.sin(a));
  for(let k=0;k<48;k++){
    g.rose.push(x,2.95,z,-1,0,0,.5,.5);
    rim(k*turn/48);rim((k+1)*turn/48);
  }
  band(g.brass,x-.02,2.95,z,1.98,.11);
  for(const side of [-1,1]){
    for(const offset of [2.4,5.9,8.35]){
      const p=z+side*offset;
      box(g.wood,x-.08,0,p,.27,5.17,.37);
      for(const h of [.21,1.17,4.61])box(g.brass,x-.1,h,p,.33,.083,.46);
    }
    banner(g,x-.32,z+side*4.12,4.75,1.78);
    for(const offset of [1.01,1.1])box(g.brass,23*CELL,.013,z+side*offset,7.88*CELL,.007,.026);
    for(const col of [20.4,22.7,25.9]){
      const px=col*CELL,pz=z+side*2.99;
      for(const h of [.32,.56,3.01,3.21])cylinder(g.brass,px,pz,h,.285,.068,12);
      box(g.cutstone,px,3.29,pz,.74,.19,.75);
      banner(g,px-.33,z+side*3.71,4.54,.97);
      box(g.wood,px,4.5,z+side*3.65,.73,.11,1.82);
    }
  }
  box(g.velvet,23*CELL,.003,z,7.9*CELL,.008,2.34);
  for(const col of [20.4,22.7,25.9])arch(g,col*CELL,z,2.96,3.39,1.36);
  banner(g,5.5*CELL-.1,z,4.49,1.47);
  for(const col of [6.25,9,12]){
    const px=col*CELL,pz=.53*CELL;
    box(g.cutstone,px,.76,pz,.43,.21,.45);
    cylinder(g.metal,px,pz,.96,.08,.51,8);
    cylinder(g.ember,px,pz,1.47,.137,.29,8);
    cylinder(g.metal,px,pz,1.76,.18,.1,8);
  }
}

export function pumpGallery(g:Masonry,z:number){
  const pump=WEST_FIXTURES['west-drain'],x=pump.x*CELL,pz=pump.y*CELL-.94;
  for(const side of [-1,1]){
    const px=x+side*2.05;
    cylinder(g.fieldstone,px,pz,0,.68,.34,16);
    cylinder(g.patina,px,pz,.31,.52,3.27,16);
    cylinder(g.metal,px,pz,3.51,.21,1.68,12);
    for(const h of [.39,.67,2.91,3.4])cylinder(g.brass,px,pz,h,.565,.1,16);
    for(const dx of [-.36,.36])cylinder(g.metal,px+dx,pz+.4,.38,.051,3.2,8);
    box(g.metal,px,1.02,pz+.52,.26,1.64,.09);
    box(g.crystal,px,1.12,pz+.58,.11,1.43,.04);
    box(g.patina,x+side*1.25,3.07,pz,2.5,.31,.31);
    for(const col of [5.4,9.95,12.95,15.2,20.8]){
      const gx=col*CELL,gz=z+side*1.14;
      cylinder(g.patina,gx,gz,0,.176,4.14,10);
      for(const h of [.18,1.06,2.49,3.86])cylinder(g.brass,gx,gz,h,.204,.082,10);
    }
    for(const col of [3.05,4.76,6.42,8.43,10.06,12.1,14.4,16.75,18.42,20.6,22.41])
      box(g.brass,col*CELL,3.72,z+side*.83,.086,.4,.36);
  }
  band(g.brass,x,1.42,pz+.36,.49,.07,turn,Math.PI/2);
  for(const col of [5.4,9.95,12.95,15.2,20.8])arch(g,col*CELL,z,1.14,2.86,.75);
  for(const side of [-1,1]){
    const gx=11.5*CELL-.28,gz=z+side*1.16;
    box(g.metal,gx,.12,gz,.12,2.31,.23);
    for(let i=0;i<11;i++)box(g.brass,gx-.075,.22+i*.2,gz,.04,.027,i%5?.09:.21);
  }
  // Leave the opening to the Assize clear on the north side.
  for(const side of [-1,1]){
    const px=27.5*CELL-.22,cz=z+(side<0?-5.25:5.52),scale=side<0?.65:1;
    for(const [r,w] of [[1.82,.22],[1.35,.065],[.34,.33]])band(g.patina,px,2.31,cz,r*scale,w*scale);
    band(g.brass,px-.02,2.31,cz,1.75*scale,.07);
    for(let i=0;i<12;i++){
      const a=i*turn/12;
      const p=(r:number,t:number):Vec=>[px-.04,2.31+r*scale*Math.sin(a)+t*Math.cos(a),cz+r*scale*Math.cos(a)-t*Math.sin(a)];
      quad(g.metal,p(.22,-.09),p(.22,.09),p(1.63,.07),p(1.63,-.07),[-1,0,0]);
    }
  }
}

// The four outlets lie in the corners, clear of the moving deck.
export function organBasin(g:Masonry,cx:number,cz:number){
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const px=cx+sx*7.24,pz=cz+sz*7.24;
    cylinder(g.patina,px,pz,-1.7,.58,4.55,14);
    for(const y of [.05,2.1,2.72])cylinder(g.brass,px,pz,y,.64,.105,14);
    box(g.fieldstone,px,2.85,pz-sz*.54,1.04,.28,2.23);
    for(const side of [-1,1])box(g.cutstone,px+side*.44,3.11,pz-sz*.54,.16,.22,2.23);
    const lip=pz-sz*1.63;
    // Parameterise by time so the highlights accelerate on the way down.
    const edge=(t:number,d:number):Vec=>[px+d*(.36-.18*t),3.16-4.25*t*t,lip-sz*1.09*t];
    for(let i=0;i<12;i++){
      const a=i/12,b=(i+1)/12;
      quad(g.jet,edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),[0,.12,-sz],[0,a,1,b]);
    }
    const landing=lip-sz*1.09;
    for(let j=0;j<20;j++){
      const p=(a:number,r:number):Vec=>[px+r*Math.cos(a),-1.012,landing+r*Math.sin(a)];
      const a=j*turn/20,b=(j+1)*turn/20;
      quad(g.jet,p(a,.13),p(b,.13),p(b,.51),p(a,.51),[0,1,0],[j/20,0,(j+1)/20,.21]);
    }
  }
  for(const side of [-1,1]){
    const z=.65*CELL;
    box(g.wood,cx+side*3.71,.04,z,4.92,1.04,.6);
    for(let i=0;i<11;i++){
      const x=cx+side*(1.55+i*.43),h=2.12+2.42*Math.sin((i+1)*Math.PI/12);
      cylinder(g.patina,x,z,1.07,.18,h,12);
      for(const y of [1.16,1.84,h+.89])cylinder(g.brass,x,z,y,.195,.076,12);
      box(g.tar,x,1.48,z+.172,.185,.21,.046);
      box(g.crystal,x,1.47,z+.2,.159,.036,.03);
    }
    for(const col of [18.3,20.2,22.1]){
      const x=cx+side*1.11;
      cylinder(g.patina,x,col*CELL,0,.115,5.75,8);
      for(const h of [.3,2.24,4.2])cylinder(g.brass,x,col*CELL,h,.143,.092,8);
    }
  }
  for(const r of [1.82,2.22,2.65]){
    const h=5.24-(2.65-r)*.91;
    for(let i=0;i<40;i++){
      const p=(a:number,d:number):Vec=>[cx+d*Math.cos(a),h,cz+d*Math.sin(a)];
      const a=i*turn/40,b=(i+1)*turn/40;
      quad(g.brass,p(a,r),p(b,r),p(b,r+.1),p(a,r+.1),[0,-1,0]);
    }
    for(let i=0;i<12;i++){
      const a=turn*i/12,x=cx+(r+.05)*Math.cos(a),z=cz+(r+.05)*Math.sin(a);
      box(g.metal,x,h,z,.042,5.8-h,.042);
      box(g.crystal,x,h-.18,z,.079,.185,.079);
    }
  }
}
