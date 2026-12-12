/** Sub-pixel cores on curved blade trails. Each tail catches up with its tip. */
export function drawThinImpact(c:CanvasRenderingContext2D,variant:number,progress:number,size:number,kind:'hit'|'hurt'|'break',motion=true,accent='#ffce87',hook=false){
  c.clearRect(0,0,size,size);
  if(progress>=1)return;
  const t=motion?progress:.35,x=size*.5,y=size*.5;
  const color=kind==='hurt'?'#ff8b74':kind==='break'?'#ffbf6a':accent;
  const fade=Math.min(1,progress*18)*Math.min(1,(1-progress)*2);
  c.save();c.lineCap='round';c.lineJoin='round';
  function trail(ax:number,ay:number,bx:number,by:number,bend:number,width:number,delay=0){
    const age=t-delay;
    if(age<=0)return;
    const start=Math.max(0,(age-.29)*1.5),end=Math.min(1,age*4.3);
    if(start>=end)return;
    const px=(v:number)=>x+size*(ax+(bx-ax)*v);
    const py=(v:number)=>y+size*(ay+(by-ay)*v+2*v*(1-v)*bend);
    for(let i=0;i<6;i++){
      const a=start+(end-start)*i/6,b=start+(end-start)*(i+1)/6;
      const weight=.25+.75*Math.sin((i+.5)*Math.PI/6);
      c.globalAlpha=fade*weight;
      c.beginPath();c.moveTo(px(a),py(a));
      c.quadraticCurveTo(px((a+b)*.5),py(a)+(b-a)*size*((by-ay)*.5+(1-2*a)*bend),px(b),py(b));
      c.shadowColor=color;c.shadowBlur=6;c.strokeStyle=color;c.lineWidth=width*weight;c.stroke();
      c.shadowBlur=0;c.strokeStyle='#fffbea';c.lineWidth=.9*weight;c.stroke();
    }
  }
  if(kind==='hurt'){
    for(let i=-1;i<=1;i++)trail(-.23+i*.067,-.23,.16+i*.067,.23,-.16,1.9,(i+1)*.04);
  }else if(hook){
    trail(.34,-.24,-.26,.04,.57,2.1);
    trail(-.26,.04,.04,-.09,-.13,1.4,.15);
  }else{
    if(variant===0)trail(-.4,.23,.4,-.23,-.09,2.3);
    if(variant===1)trail(.39,.26,-.39,-.26,-.08,2.35);
    if(variant===2)trail(-.41,.11,.41,-.016,-.14,2);
    if(variant===3)trail(-.28,-.29,.29,.28,.05,2);
    if(kind==='break'||variant===3)trail(.32,-.28,-.32,.24,.048,1.8,.115);
  }
  const burst=Math.max(0,(t-.09)/.91);
  if(burst>0){
    const count=kind==='break'?18:kind==='hurt'?7:10;
    for(let i=0;i<count;i++){
      const angle=i*2.399+variant*.83,spread=.14+.25*(.5+.5*Math.sin(i*37));
      const d=size*spread*(1-(1-burst)**3),length=size*(.018+.046*(i%3))*(1-burst);
      const dx=Math.cos(angle),dy=Math.sin(angle),fall=burst*burst*size*.117;
      c.globalAlpha=fade*(1-burst)*.95;c.strokeStyle=i%3?color:'#fffbed';c.lineWidth=i%3?.95:1.55;
      c.beginPath();c.moveTo(x+dx*d,y+dy*d+fall);c.lineTo(x+dx*(d+length),y+dy*(d+length)+fall);c.stroke();
    }
    c.globalAlpha=fade*(1-burst);c.lineWidth=1;c.strokeStyle=color;
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+.24+variant;
      c.beginPath();c.arc(x,y,size*(.045+burst*.19),a,a+.67);c.stroke();
    }
    c.fillStyle='#fff8ce';c.beginPath();c.arc(x,y,1.8,0,Math.PI*2);c.fill();
  }
  c.restore();
}
