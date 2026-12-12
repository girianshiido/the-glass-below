/** Ink-thin seals, faceted frost and rising motes, drawn in local spell space. */
export function drawSpell(c:CanvasRenderingContext2D,kind:'ice'|'heal'|'guard',t:number,size:number,reduced=false){
  c.clearRect(0,0,size,size);
  if(t>=1)return;
  const p=reduced?.42:t,fade=Math.min(1,t*13,(1-t)*3.2);
  const r=size*.34,turn=Math.PI*2;
  const color=kind==='heal'?'#86ffbf':kind==='guard'?'#7cd6f7':'#9ae6ff';
  c.save();
  c.translate(size/2,size/2);
  c.lineCap='round';c.lineJoin='round';
  c.strokeStyle=color;c.fillStyle=color;c.globalAlpha=fade;
  const glow=c.createRadialGradient(0,0,0,0,0,r);
  glow.addColorStop(0,color+'59');glow.addColorStop(.52,color+'24');glow.addColorStop(1,color+'00');
  c.fillStyle=glow;c.fillRect(-r,-r,2*r,2*r);
  function spark(x:number,y:number,d:number){
    c.fillStyle='#f9ffff';
    c.beginPath();c.moveTo(x,y-d);c.lineTo(x+.18*d,y-.18*d);c.lineTo(x+d*.66,y);
    c.lineTo(x+.18*d,y+.18*d);c.lineTo(x,y+d);c.lineTo(x-.18*d,y+.18*d);
    c.lineTo(x-.66*d,y);c.lineTo(x-.18*d,y-.18*d);c.closePath();c.fill();
  }
  if(kind==='guard'){
    const swell=1-(1-Math.min(1,p*4))**3;
    c.scale(.64+.36*swell,.64+.36*swell);
    for(const scale of [1,.88]){
      c.save();c.scale(scale,scale);
      c.beginPath();c.moveTo(0,-r*.87);c.lineTo(.72*r,-r*.59);
      c.bezierCurveTo(.72*r,.21*r,.6*r,.56*r,0,.91*r);
      c.bezierCurveTo(-.6*r,.56*r,-.72*r,.21*r,-.72*r,-.59*r);c.closePath();
      if(scale===1){
        const pane=c.createLinearGradient(-r,0,r,0);
        pane.addColorStop(0,'#52d3ff88');pane.addColorStop(.5,'#4c91c342');pane.addColorStop(1,'#b3edf994');
        c.fillStyle=pane;c.fill();c.clip();
        c.fillStyle='#e7ffff38';c.fillRect(0,-r,r,2*r);
        c.rotate(.52);c.fillRect(r*(p*3-1.6),-1.4*r,.18*r,2.8*r);
      }
      c.restore();c.lineWidth=scale===1?2:1;c.strokeStyle=scale===1?color:'#e4ffff';c.stroke();
    }
    for(const sign of [-1,1]){
      c.beginPath();c.moveTo(0,.52*r);c.lineTo(.4*r*sign,-.05*r);c.lineTo(0,.12*r);c.stroke();
      spark(sign*.72*r,-.59*r,r*.12);
    }
    spark(0,-.2*r,r*.26);
  }else if(kind==='ice'){
    const burst=Math.max(0,(p-.23)/.77),gather=Math.max(0,1-p/.23);
    c.save();c.rotate(p*.8);c.lineWidth=1.2;
    for(let i=0;i<6;i++){
      c.rotate(turn/6);
      c.globalAlpha=fade*(1-burst);
      c.beginPath();c.arc(0,0,r*(.42+.5*gather+.67*burst),.04,.91);c.stroke();
      c.beginPath();c.moveTo(0,0);c.lineTo(0,-.66*r);
      for(const s of [-1,1]){c.moveTo(0,-.3*r);c.lineTo(.16*s*r,-.46*r);}
      c.stroke();
    }
    c.restore();
    for(let i=0;i<14;i++){
      const a=i*2.399+.17,span=r*(i%2?.62:1);
      const d=span*(.88*gather+.77*(1-(1-burst)**3));
      const l=r*(i%2?.23:.36)*(1-burst*.85);
      c.save();c.rotate(a);c.translate(d,0);c.rotate(.27+burst*(i%3-1));
      for(const s of [-1,1]){
        c.fillStyle=s===1?'#e1fbff':'#59bff5';
        c.beginPath();c.moveTo(-l*.5,0);c.lineTo(0,s*l*.22);c.lineTo(l,0);c.closePath();c.fill();
      }
      c.restore();
    }
    spark(0,0,r*.58*Math.max(0,1-Math.abs(p-.23)*3));
  }else{
    c.lineWidth=1.5;
    for(let i=0;i<3;i++){
      const u=(p+i/3)%1;
      c.globalAlpha=fade*Math.sin(Math.PI*u);
      c.beginPath();c.ellipse(0,r*(.64-1.25*u),r*(.58+.18*u),r*.17,-.16,p*5,p*5+5.73);c.stroke();
    }
    for(let i=0;i<16;i++){
      const u=(p+i/16)%1,a=i*2.399+p*1.3;
      c.globalAlpha=fade*Math.sin(Math.PI*u);
      spark(r*Math.cos(a)*(.38+.45*(i%4)/3),r*(.52-1.48*u+.12*Math.sin(a)),r*(.04+.063*(i%3)/2));
    }
    c.globalAlpha=fade;c.strokeStyle='#e5ffdd';c.lineWidth=2.2;
    c.beginPath();c.moveTo(0,-.38*r);c.lineTo(0,.25*r);c.moveTo(-.22*r,-.1*r);c.lineTo(.22*r,-.1*r);c.stroke();
  }
  c.restore();
}
