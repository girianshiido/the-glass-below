import {symbols} from './field-map.ts';
import type {Chart,Landmark,SymbolKind} from './field-map.ts';

const paths=new Map<SymbolKind,Path2D>();
export function drawMap(canvas:HTMLCanvasElement,chart:Chart,full=false,selection?:Landmark){
  const c=canvas.getContext('2d')!,w=canvas.clientWidth,h=canvas.clientHeight;
  const ratio=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  c.scale(ratio,ratio);
  const hits:{x:number;y:number;mark:Landmark}[]=[];
  if(w<2||h<2)return hits;
  const {tiles,marks,party,direction}=chart;
  let left=party.x,right=party.x,top=party.y,bottom=party.y;
  if(full)for(const p of tiles){
    left=Math.min(left,p.x);right=Math.max(right,p.x);
    top=Math.min(top,p.y);bottom=Math.max(bottom,p.y);
  }
  const pad=full?Math.min(24,w*.05,h*.06):0;
  const s=full?Math.min(34,(w-pad*2)/(right-left+1),(h-pad*2)/(bottom-top+1)):Math.min(w,h)/8;
  const ox=w/2-(left+right+1)*s/2,oy=h/2-(top+bottom+1)*s/2;
  const line=(x:number,y:number,a:number,b:number)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
  };
  if(full){
    c.strokeStyle='#9dc4bd15';c.lineWidth=1;
    const gap=s*4;
    for(let x=ox%gap;x<w;x+=gap)line(x,0,x,h);
    for(let y=oy%gap;y<h;y+=gap)line(0,y,w,y);
    c.strokeStyle='#ebcc8d80';
    for(const x of [6,w-6])for(const y of [6,h-6]){
      line(x,y,x+(x===6?12:-12),y);line(x,y,x,y+(y===6?12:-12));
    }
  }
  const floors=new Set<number>(),stride=Math.max(...tiles.map(p=>p.x))+2;
  for(const p of tiles){
    const x=ox+p.x*s,y=oy+p.y*s;
    if(x+s<0||y+s<0||x>w||y>h)continue;
    const wall=p.ground==='wall',water=p.ground==='water';
    if(!wall)floors.add(p.y*stride+p.x);
    c.fillStyle=wall?'#20363c':water?'#1e5369':full?'#40615f':'#34504f';
    c.fillRect(x,y,s+.35,s+.35);
    if(wall&&full){
      c.strokeStyle='#6d929737';c.lineWidth=1;
      line(x,y+s,x+s,y);line(x,y+s/2,x+s/2,y);line(x+s/2,y+s,x+s,y+s/2);
    }else if(water){
      c.strokeStyle='#79c4e6a8';c.lineWidth=1;
      line(x+s*.15,y+s*.42,x+s*.65,y+s*.42);line(x+s*.4,y+s*.66,x+s*.85,y+s*.66);
    }else if(!wall){
      c.strokeStyle='#0c282d61';c.lineWidth=.8;c.strokeRect(x,y,s,s);
    }
  }
  // Draw only the perimeter. The centre of a hall stays open and legible.
  for(const key of floors){
    const x=ox+key%stride*s,y=oy+Math.floor(key/stride)*s;
    c.lineWidth=full?1.5:1;c.strokeStyle='#b8c5a5';
    if(!floors.has(key-1))line(x,y,x,y+s);
    if(!floors.has(key+1))line(x+s,y,x+s,y+s);
    if(!floors.has(key-stride))line(x,y,x+s,y);
    if(!floors.has(key+stride))line(x,y+s,x+s,y+s);
  }
  function glyph(m:Landmark,selected:boolean){
    const x=ox+(m.x+.5)*s,y=oy+(m.y+.5)*s;
    const [,color,path]=symbols[m.kind],player=m.kind==='party';
    const radius=full?Math.max(6,Math.min(13,s*.5)):s*.49;
    if(!selected)hits.push({x,y,mark:m});
    c.save();c.translate(x,y);
    if(player)c.rotate(direction*Math.PI/2);
    const circle=(r:number)=>{c.beginPath();c.arc(0,0,r,0,Math.PI*2);};
    if(selected||player){
      circle(radius*(selected?1.54:1.28));c.fillStyle=color+'28';c.fill();
      c.strokeStyle=color;c.lineWidth=selected?2:1;c.stroke();
    }
    const r=radius*(selected?1.18:1);
    circle(r);c.fillStyle='#061419';c.fill();
    if(full){c.strokeStyle=color+'b0';c.lineWidth=1;c.stroke();}
    const unit=r/14;
    c.scale(unit,unit);c.translate(-12,-12);
    if(!paths.has(m.kind))paths.set(m.kind,new Path2D(path));
    c.fillStyle=color;c.fill(paths.get(m.kind)!,'evenodd');
    c.restore();
  }
  for(const m of marks)glyph(m,false);
  if(selection)glyph(selection,true);
  return hits;
}

export function markerAt(hits:ReturnType<typeof drawMap>,x:number,y:number,selected?:Landmark){
  const near=hits.map(p=>({mark:p.mark,d:Math.hypot(x-p.x,y-p.y)}))
    .filter(p=>p.d<=22).sort((a,b)=>a.d-b.d);
  const tied=near.filter(p=>p.d===near[0].d);
  if(!tied.length)return;
  return tied[(tied.findIndex(p=>p.mark===selected)+1)%tied.length].mark;
}
