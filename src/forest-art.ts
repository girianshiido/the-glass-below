function randomSeries(seed:number){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function surface(size:number){
  const c=document.createElement('canvas');
  c.width=c.height=size;
  return c.getContext('2d')!;
}

export function woodlandAtlas(){
  const c=surface(1024),rand=randomSeries(745);
  const stroke=(x:number,y:number,u:number,v:number,w:number,color:string)=>{
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  };
  const leaf=(x:number,y:number,u:number,v:number,w:number,color:string)=>{
    const dx=u-x,dy=v-y,l=Math.hypot(dx,dy)||1,m=x+dx*.53,n=y+dy*.53;
    c.fillStyle=color;c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(m+w*dy/l,n-w*dx/l,u,v);
    c.quadraticCurveTo(m-w*dy/l,n+w*dx/l,x,y);c.fill();
  };
  const tile=(index:number,paint:()=>void)=>{
    c.save();c.translate((index%4)*256,512+256*Math.floor(index/4));
    c.beginPath();c.rect(5,5,246,246);c.clip();paint();c.restore();
  };
  const palettes=[
    ['#122927','#173c33','#295443','#426e50','#719264','#a4b779'],
    ['#10242a','#18383a','#245052','#406762','#638c76','#94af8e'],
  ];
  for(let type=0;type<2;type++)tile(type,()=>{
    const colors=palettes[type];
    const yAt=(t:number)=>68+70*t+30*Math.sin(t*3.1)+4*Math.sin(t*17);
    for(let i=0;i<32;i++)stroke(5+239*i/32,yAt(i/32),5+239*(i+1)/32,yAt((i+1)/32),8-i*.22,'#4e3827');
    for(let layer=0;layer<3;layer++)for(let i=0;i<45;i++){
      const p=.05+i*.02,x=6+222*p,y=yAt(p);
      const length=(.56+.44*Math.sin(p*3.8))*(.53+rand()*.47);
      const dx=(44+55*rand())*length,dy=(i%3?-1:1)*(47+65*rand())*length+14;
      const shade=layer===0?0:dy>0?1:2;
      for(let j=0;j<20;j++){
        const f=j/20,g=(j+1)/20;
        const u=x+dx*f,v=y+dy*f+18*Math.sin(f*3.14)*length;
        stroke(u,v,x+dx*g,y+dy*g+18*Math.sin(g*3.14)*length,3.8-f*3,colors[shade]);
        const l=(1-f*.63)*(11+rand()*19)*length;
        for(const s of [-1,1]){
          const a=Math.atan2(dy+40*(1-f*2),dx)+s*(.35+rand()*.91);
          const light=shade+(layer===2&&s===-1?1:0)+(rand()>.72?1:0);
          stroke(u,v,u+Math.cos(a)*l,v+Math.sin(a)*l,1+rand()*2.2,colors[light]);
          if(layer===2&&rand()<.4)stroke(u,v,u+Math.cos(a-.25)*l*1.12,v+Math.sin(a-.25)*l*1.12,.93,colors[light+1]);
        }
      }
    }
  });
  // Four independent silhouettes, each with a bare leading shoot.
  const source=surface(512);
  source.drawImage(c.canvas,0,512,512,256,0,0,512,256);
  for(let i=0;i<4;i++){
    c.save();c.translate(128+256*i,0);c.beginPath();c.rect(-122,6,244,500);c.clip();
    stroke(0,14,0,463,3,'#392c21');
    for(let j=0;j<46;j++){
      const t=1-j/46,y=16+409*t,side=j%2?1:-1;
      const width=(i===2?121:111)*Math.pow(t,.63)*(.62+.37*rand())+5;
      for(const s of [side,-side]){
        c.save();c.translate(0,y+rand()*10);c.scale(s,1);
        c.rotate((i===3?.12:-.14)-.55*(1-t)+.37*(rand()-.5));
        const w=s===side?width:width*(.32+.41*rand());
        c.drawImage(source.canvas,(i%2)*256,0,256,256,-2,-w*.24,w,w*(.73+.26*rand()));
        c.restore();
      }
    }
    c.restore();
  }
  tile(2,()=>{
    for(let j=0;j<11;j++){
      const a=(j-5)*.212,dx=120*Math.sin(a),h=(141+rand()*86)*Math.cos(a);
      const pt=(t:number)=>[128+dx*t,250-h*t-64*t*(1-t)*Math.abs(a)];
      for(let k=0;k<23;k++){
        const t=k/23,[x,y]=pt(t),[u,v]=pt((k+1)/23);
        stroke(x,y,u,v,3-t*2,'#86944c');
        if(k<4)continue;
        for(const s of [-1,1]){
          const q=a+s*(1.11-.4*t),l=(1-t)*30+4;
          leaf(x,y,x+Math.sin(q)*l,y-Math.cos(q)*l,6-3*t,['#33503a','#557135','#87a34a','#b5bc61'][Math.floor(rand()*2+t*2)]);
        }
      }
    }
  });
  for(const id of [3,6])tile(id,()=>{
    for(let k=0;k<96;k++){
      const x=75+rand()*106,dx=(rand()-.5)*140,h=(55+rand()*167)*(1-Math.abs(dx)/149);
      const color=['#283a29','#475a33','#677839','#95a050','#b69a54'][Math.floor(rand()*4.1)];
      c.fillStyle=color;c.beginPath();c.moveTo(x,254);c.quadraticCurveTo(x,254-h*.77,x+dx,254-h);
      c.quadraticCurveTo(x+10,254-h*.63,x+5+rand()*4,254);c.fill();
    }
    for(let j=0;j<9;j++){
      const x=62+rand()*135,y=41+rand()*100;
      stroke(128,251,x,y,2,'#8e9250');
      leaf(x,y,x+(x-128)*.18,y-32,id===6?10:4,id===6?'#945931':'#e0c378');
    }
  });
  for(const id of [4,5,7])tile(id,()=>{
    for(let i=0;i<26;i++){
      const x=30+rand()*196,y=36+Math.abs(x-128)*.66+rand()*87;
      stroke(128,253,x,y,3,'#4a4931');
      for(let j=0;j<16;j++){
        const t=rand(),u=128+t*(x-128),v=249+t*(y-249);
        const q=(rand()-.5)*3.95,l=13+rand()*24;
        leaf(u,v,u+l*Math.sin(q),v-l*Math.cos(q),8+rand()*10,
          ['#173a2d','#2a5033','#497442','#759149','#aab460'][Math.floor(1.9*t+rand()*3)]);
      }
      if(id===5){
        for(let j=0;j<6;j++)leaf(x,y,x+13*Math.cos(j*1.047),y+13*Math.sin(j*1.047),8,i%3?'#da755b':'#f1d89c');
        leaf(x-4,y,x+4,y,7,'#ffc554');
      }
    }
    if(id===7)for(let k=0;k<6;k++){
      const x=72+rand()*116,y=12+rand()*62;
      stroke(128,225,x,y,2.4,'#596837');
      for(let i=0;i<13;i++){
        const u=x+(128-x)*i*.027;
        leaf(u,y+5*i,u+(i%2?1:-1)*(4+i*.62),y+5*i+8,8,i<4?'#d5afce':i%3?'#8f68a0':'#b484a6');
      }
    }
  });
  return c.canvas;
}

// Seamless multi-scale colour fields, anisotropic for the bark fissures.
export function forestSurface(bark:boolean){
  const size=bark?256:512,c=surface(size),rand=randomSeries(bark?777:356);
  const img=c.createImageData(size,size),data=img.data,noise=new Float32Array(size*size);
  for(let n=4;n<=size;n*=2){
    const rows=bark?n/4:n,grid=Float32Array.from({length:rows*n},()=>rand()-.5);
    for(let y=0;y<size;y++){
      const z=y*rows/size,j=Math.floor(z),v=z-j,r=j*n,s=(j+1)%rows*n;
      for(let x=0;x<size;x++){
        const p=x*n/size,i=Math.floor(p),u=p-i,k=(i+1)%n;
        noise[y*size+x]+=((1-v)*((1-u)*grid[r+i]+u*grid[r+k])+v*((1-u)*grid[s+i]+u*grid[s+k]))*Math.pow(4/n,.24);
      }
    }
  }
  for(let i=0;i<noise.length;i++){
    const a=noise[i],q=rand()*32-16;
    const t=bark?Math.min(1,Math.abs(a)*1.58):Math.min(1,Math.max(0,.5+a*.77));
    const shade=q+(bark?14*a:19*a);
    data[4*i]=(bark?37+78*t:79+29*t)+shade;
    data[4*i+1]=(bark?30+64*t:57+55*t)+shade;
    data[4*i+2]=(bark?27+47*t:38+17*t)+shade;
    data[4*i+3]=255;
  }
  c.putImageData(img,0,0);
  for(let i=0;i<(bark?1850:11500);i++){
    const x=rand()*size,y=rand()*size,l=rand()*(bark?22:8)+1,a=bark?1.5+rand()*.14:rand()*6.28;
    c.strokeStyle=i%3?'#131f1970':bark?'#cdaf8655':'#e6bb744d';
    c.lineWidth=.5+rand()*1.3;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke();
  }
  return c.canvas;
}
