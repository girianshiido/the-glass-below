const recipes = {
  stone: [5, 3, 83, 94, 94, 1],
  floor: [3, 3, 83, 91, 87, .65],
  fieldstone: [7, 5, 135, 137, 122, 1.45],
  cobble: [10, 8, 151, 148, 129, 1.12],
  brick: [9, 5, 100, 89, 80, .55],
  cutstone: [0, 0, 163, 162, 146, 0]
} as const;
export type Masonry = keyof typeof recipes;
const unit = (v:number) => Math.min(1,Math.max(0,v));
const ease = (v:number) => v*v*(3-2*v);

// Periodic value noise. Precompute the lattice so no trigonometry is needed per texel.
function octave(period:number, random:()=>number){
  const grid=Float32Array.from({length:period*period},()=>random()-.5);
  return (u:number,v:number)=>{
    const x=u*period,y=v*period,a=Math.floor(x),b=Math.floor(y);
    const i=b*period,j=((b+1)%period)*period,k=(a+1)%period;
    const s=ease(x-a),t=ease(y-b);
    return (grid[i+a]*(1-s)+grid[i+k]*s)*(1-t)+(grid[j+a]*(1-s)+grid[j+k]*s)*t;
  };
}

// RG holds signed tangent slopes, B holds crevice visibility. Canvas Y is flipped on upload.
export function reliefMap(height:Float32Array,size:number){
  const data=new Uint8ClampedArray(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=y*size+x,left=height[y*size+(x+size-1)%size],right=height[y*size+(x+1)%size];
    const up=height[(i+height.length-size)%height.length],down=height[(i+size)%height.length];
    data[i*4]=128+64*(left-right);
    data[i*4+1]=128+64*(down-up);
    data[i*4+2]=255-65*Math.max(0,(left+right+up+down)*.25-height[i]);
    data[i*4+3]=255;
  }
  return data;
}

export function masonry(kind:Masonry,size=512){
  const [rows,cols,r,g,b,wear]=recipes[kind];
  let seed=217+rows*173;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const [cloud,warp,vein,chip,grit]=[5,11,27,64,151].map(p=>octave(p,random));
  const stone=Array.from({length:rows*cols},()=>({tone:random()-.5,rust:random()-.5,offset:random()-.5}));
  const color=new Uint8ClampedArray(size*size*4),height=new Float32Array(size*size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=y*size+x,u=x/size,v=y/size;
    const a=cloud(u,v),w=warp(u,v),m=vein(u,v),c=chip(u,v),s=grit(u,v),grain=random()-.5;
    let edge=1,tone=0,rust=0;
    if(rows){
      const py=(v+1+(w*5+c*2+s)*wear/512)*rows,row=Math.floor(py);
      const px=(u+1+(a*7+m*3+s)*wear/512)*cols+(row%rows%2)*.49;
      let col=Math.floor(px);
      const block=(k:number)=>stone[(row%rows)*cols+k%cols];
      const joint=(k:number)=>k+block(k).offset*.29;
      if(px<joint(col))col--;else if(px>=joint(col+1))col++;
      const piece=block(col);
      tone=piece.tone;rust=piece.rust;
      const dx=Math.min(px-joint(col),joint(col+1)-px)*512/cols;
      const dy=Math.min(py-row,1+row-py)*512/rows;
      const dist=Math.min(dx,dy,(dx+dy-6*wear)*.71)+wear*(c*3+grain*1.3);
      edge=ease(unit((dist-.7)/(3.3+wear*2)));
    }
    const mineral=24*a+20*w+17*m+14*c+15*s+18*grain;
    const shade=mineral+tone*34, warm=rust*15+14*a;
    const face=.44+.56*edge;
    color[i*4]=(r+shade+warm)*face;
    color[i*4+1]=(g+shade)*face;
    color[i*4+2]=(b+shade-warm*.85)*face;
    color[i*4+3]=255;
    height[i]=edge*(3.8+tone)+1.4*w+1.1*m+.76*c+.47*s+.18*grain;
  }
  return {color,relief:reliefMap(height,size)};
}

export function makeFlame(){
 const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d')!;
 const g=x.createLinearGradient(0,245,0,15);g.addColorStop(0,'#ff5420');g.addColorStop(.4,'#ffa62e');g.addColorStop(.8,'#ffdf83');g.addColorStop(1,'#fff4d7');x.fillStyle=g;
 x.beginPath();x.moveTo(64,12);x.bezierCurveTo(104,83,42,83,98,159);x.bezierCurveTo(139,233,59,270,36,226);x.bezierCurveTo(3,167,74,133,64,12);x.fill();
 x.fillStyle='#fff4bd';x.beginPath();x.moveTo(62,126);x.bezierCurveTo(88,184,87,239,58,241);x.bezierCurveTo(28,235,60,186,62,126);x.fill();return c;
}
