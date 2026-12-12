import type {Enemy} from './engine.ts';
import {isBoss} from './world.ts';
import type {CreatureKind} from './world.ts';

const flying=new Set<CreatureKind>(['veil','wraith','bat','moth','kite','armillary','scrip']);
const swift=new Set<CreatureKind>(['hound','crescent','lamprey','bat','reef','kite']);
const smooth=(t:number)=>{
  const x=Math.min(1,Math.max(0,t));
  return x*x*(3-2*x);
};

// Offsets are fractions of the frame size. Reserve the full pose envelope
// for contact so the camera never has to chase an attacking creature.
export function creatureMotion(kind:CreatureKind,time:number,e?:Enemy,reduced=false,seed=0){
  const airborne=flying.has(kind),heavy=isBoss(kind),fast=swift.has(kind);
  const rate=fast?4.7:heavy?2.1:3.2;
  const phase=time*rate+seed;
  const frozen=!!e&&e.stunned>0&&e.frozen;
  const hurt=e?time-e.hurtAt:Infinity,attack=e?time-e.strikeAt:Infinity;
  const dead=!!e&&e.hp<=0;
  const charging=e&&e.windup>0&&e.stunned<=0&&!dead?e.windup:0;
  const strikeDuration=heavy?.53:fast?.30:.4;
  const striking=attack>=0&&attack<strikeDuration&&!dead&&!frozen;
  const recoil=hurt>=0&&hurt<.26;
  const pose=dead||frozen?4:striking&&attack<.13?3:recoil?4:striking?3:charging?2:
    reduced?0:Math.floor(phase*.55)&1;
  const flash=hurt>=0?(1-smooth(hurt/.165))*(reduced?.34:1):0;
  const warning=charging?smooth(1-charging/1.1):0;
  if(reduced||frozen||dead)return {pose,flash,warning,frozen,scale:.95,lift:airborne?.025:0,side:0};
  const pull=charging?smooth(1-charging/.82):0;
  const thrust=charging?smooth(1-charging/(fast?.1:.16)):
    striking?1-smooth((attack-.045)/(strikeDuration-.045)):0;
  const stagger=recoil?Math.sin(Math.PI*smooth(hurt/.26)):0;
  const idle=1-Math.max(pull,thrust,stagger);
  const lift=airborne?(.026+.017*Math.sin(phase))*(1-thrust):0;
  const drift=(airborne?.016*Math.sin(phase*.6)*idle:0)+
    (e&&e.attackCount%2===1?-1:1)*(.022*thrust-.025*stagger);
  const scale=(e?.94:airborne?.945:.97)+idle*.009*Math.cos(phase)-
    (heavy?.046:.077)*pull*(1-thrust)+.05*thrust-(heavy?.03:.064)*stagger;
  const margin=(1-scale)/2;
  const side=Math.max(-margin,Math.min(margin,drift));
  return {pose,flash,warning,frozen,side,lift,scale};
}
