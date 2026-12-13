import {drawSpell} from './spell-art.ts';
import {encounterDefinition} from './engine.ts';
import type {Feedback,Game} from './engine.ts';
import type {Camera} from './renderer.ts';
import type {Sound} from './audio-state.ts';
import {creatureMotion} from './creature-motion.ts';
import {creatureFrame,creatureLayout,VERTICAL_FOV,DEFAULT_INSETS,battlePosition} from './combat-view.ts';
import type {CombatInsets} from './combat-view.ts';
import {drawThinImpact} from './impact-art.ts';
export interface EffectSpec {cell:number;duration:number;sound:Sound;rotation:number;art:'stroke'|'spell'}
export function effectFor(f:Feedback):EffectSpec{
  if(f.kind==='ice')return{cell:4,duration:.95,sound:'frost',rotation:0,art:'spell'};
  if(f.guarded)return{cell:7,duration:.42,sound:'hit',rotation:0,art:'spell'};
  if(f.kind==='guard')return{cell:5,duration:.75,sound:'heal',rotation:0,art:'spell'};
  if(f.kind==='heal')return{cell:5,duration:1.1,sound:'heal',rotation:0,art:'spell'};
  if(f.kind==='break')return{cell:6,duration:.4,sound:'fracture',rotation:0,art:'stroke'};
  if(f.kind==='hurt')return{cell:7,duration:.32,sound:'hit',rotation:(f.id%3-1)*13,art:'stroke'};
  const variant=f.id%4;return{cell:variant,duration:.32+variant*.02,sound:`slash-${variant+1}`as Sound,rotation:(f.id%5-2)*8,art:'stroke'};
}
/** Project impacts onto the creature, independent of viewport aspect ratio. */
export function impactAnchor(g:Game,camera:Camera,width:number,height:number,f:Feedback,insets:CombatInsets=DEFAULT_INSETS,reduced=false){
  if(f.hero!==undefined||f.kind==='guard')return null;
  const battle=g.battle,encounter=battle?encounterDefinition(battle.encounter):undefined;
  if(!battle||!encounter)return{x:50,y:52};
  const place=g.campaign?battlePosition(g.position,encounter,battle.time):encounter;
  const c=Math.cos(camera.yaw),s=Math.sin(camera.yaw),dx=(place.x-camera.x)*2.6,dz=(place.y-camera.y)*2.6;
  const depth=Math.max(.7,c*dx+s*dz),right=-s*dx+c*dz;
  const motion=creatureMotion(encounter.kind,battle.time,battle.enemies[0],reduced);
  const layout=creatureLayout(encounter.kind,width,height,depth,insets);
  const pose=creatureFrame(encounter.kind,motion.pose);
  const factor=height/(2*Math.tan(VERTICAL_FOV/2)*depth);
  const w=pose.width*layout.scale*factor,h=pose.height*layout.scale*factor;
  const offset=f.source===undefined||f.skill?0:f.source===0?-.11:.11;
  return {x:50+100*(right*factor+(motion.side+offset)*w)/width,
    y:100*(layout.bottom-h*(motion.scale*.51+motion.lift))/height};
}
interface LiveEffect {local:boolean;element:HTMLCanvasElement;number:HTMLSpanElement;spec:EffectSpec;kind:Feedback['kind'];age:number;life:number;drift:number;accent:string;hook:boolean;context?:CanvasRenderingContext2D;size:number;variant:number}
export class CombatEffects {
  private active:LiveEffect[]=[];
  private layer:HTMLElement;private viewport:HTMLElement;
  private combatInsets:CombatInsets={...DEFAULT_INSETS};
  setCombatInsets(insets:CombatInsets){this.combatInsets=insets;}
  private portraits:HTMLElement[];
  constructor(layer:HTMLElement,viewport:HTMLElement,portraits:HTMLElement[]){
    this.layer=layer;this.viewport=viewport;this.portraits=portraits;
  }
  spawn(f:Feedback,g:Game,camera:Camera,reduced=false){
    const spec=effectFor(f);
    const anchor=impactAnchor(g,camera,this.viewport.clientWidth,this.viewport.clientHeight,f,this.combatInsets,reduced);
    if(anchor)this.attach(f,g,spec,this.layer,anchor,reduced);
    else this.portraits.forEach((portrait,i)=>{
      if(f.hero===i||(f.kind==='guard'&&g.heroes[i].hp>0&&!portrait.closest('[hidden]')))
        this.attach(f,g,spec,portrait,null,reduced);
    });
    return spec.sound;
  }
  private attach(f:Feedback,g:Game,spec:EffectSpec,parent:HTMLElement,anchor:{x:number;y:number}|null,reduced:boolean){
    while(this.active.length>=18)this.remove(this.active.shift()!);
    const element=document.createElement('canvas'),number=document.createElement('span');
    element.className=`combat-vfx vfx-${f.kind}${spec.art==='stroke'?' thin-impact':' spell-canvas'}`;
    const companion=f.source===1&&f.kind==='hit';
    number.className='floater '+f.kind+(companion?' companion':'')+(f.guarded?' blocked':'');
    number.textContent=f.text;
    const lane=!anchor||f.skill?0:f.source===0?-1:companion?1:0;
    let size=84;
    if(anchor){
      const width=this.viewport.clientWidth,height=this.viewport.clientHeight;
      const available=Math.max(85,height-this.combatInsets.top-this.combatInsets.bottom);
      size=Math.round(Math.min(width*.92,available*1.14,spec.art==='spell'?345:308));
      element.style.width=size+'px';
      element.style.left=anchor.x+'%';element.style.top=anchor.y+'%';
      const dx=lane*Math.min(42,width*.095);
      number.style.left=Math.max(34,Math.min(width-34,width*anchor.x/100+dx))+'px';
      number.style.top=Math.max(26,Math.min(height-this.combatInsets.bottom-10,height*anchor.y/100-10))+'px';
    }
    parent.append(element,number);
    const dpr=Math.min(devicePixelRatio||1,2);
    element.width=element.height=Math.round(size*dpr);
    const context=element.getContext('2d')??undefined;
    context?.setTransform(dpr,0,0,dpr,0,0);
    const paired=companion&&!f.skill&&g.feedback.some(a=>a.source===0&&a.kind==='hit'&&a.time===f.time);
    this.active.push({local:!anchor,element,number,spec,kind:f.kind,age:paired&&!reduced?-.085:0,life:Math.max(spec.duration,.76),
      context,size,variant:f.id%4,drift:lane*12,hook:f.skill==='hook',accent:companion?'#8cdffd':'#ffce87'});
  }
  tick(dt:number,reduced=false){
    for(let i=this.active.length-1;i>=0;i--){
      const fx=this.active[i];
      fx.age+=Math.max(0,dt);
      if(fx.age>=fx.life){this.remove(fx);this.active.splice(i,1);continue;}
      const t=fx.age/fx.spec.duration,p=Math.max(0,fx.age/fx.life);
      fx.number.style.opacity=String(Math.min(1,p*9)*Math.min(1,(1-p)*3));
      fx.number.style.transform=fx.local
        ?`translate(-50%,calc(-50% - ${reduced?0:p*10}px))`
        :`translate(calc(-50% + ${reduced?0:fx.drift*p}px),${reduced?-18:-12-Math.min(55,this.viewport.clientHeight*.115)*(1-(1-p)**2)}px)`;
      if(t<0||t>=1){fx.element.style.opacity='0';continue;}
      if(fx.context&&fx.spec.art==='spell')drawSpell(fx.context,fx.kind==='heal'?'heal':fx.kind==='ice'?'ice':'guard',t,fx.size,reduced);
      if(fx.context&&fx.spec.art==='stroke')drawThinImpact(fx.context,fx.variant,t,fx.size,fx.kind==='break'?'break':fx.kind==='hurt'?'hurt':'hit',!reduced,fx.accent,fx.hook);
      fx.element.style.opacity='1';
      fx.element.style.transform=`translate(-50%,-50%) rotate(${fx.spec.rotation}deg)`;
    }
  }
  clear(){for(const fx of this.active)this.remove(fx);this.active=[];}
  private remove(fx:LiveEffect){fx.element.remove();fx.number.remove();}
}
