import {test} from 'node:test';
import assert from 'node:assert/strict';
import {creatureMotion} from '../src/creature-motion.ts';
import {CREATURES,beginBattle,createGame,tick,togglePause,useSkill} from '../src/engine.ts';
import {effectFor,impactAnchor} from '../src/effects.ts';
import {ENCOUNTERS} from '../src/world.ts';

function encounter(){
  const g=createGame(),site=ENCOUNTERS[0];
  g.position={x:site.x-1,y:site.y};
  beginBattle(g,site);
  return g;
}

test('Every enemy can draw back, strike and recoil within the original framing',()=>{
  const enemy=encounter().battle.enemies[0];
  for(const kind of Object.keys(CREATURES)){
    const before=creatureMotion(kind,1,{...enemy,windup:.18});
    const contact=creatureMotion(kind,1,{...enemy,strikeAt:1});
    assert.equal(before.pose,2);
    assert.ok(before.warning>.8);
    assert.equal(contact.pose,3);
    assert.ok(contact.scale>before.scale);
    for(let i=0;i<240;i++){
      const t=i/60;
      const e={...enemy,windup:Math.max(0,1.4-t),strikeAt:1.4,hurtAt:1.58};
      for(const m of [creatureMotion(kind,t,e),creatureMotion(kind,t,undefined,false,-2)]){
        assert.ok(m.scale+2*Math.abs(m.side)<=1.00001,kind);
        assert.ok(m.lift>=0&&m.lift+m.scale<=1.00001,kind);
        assert.ok(m.pose>=0&&m.pose<=4);
      }
    }
  }
});

test('Flight, recovery times, frost, lethal blows and reduced motion stay distinct',()=>{
  const e=encounter().battle.enemies[0];
  assert.ok(creatureMotion('veil',.1,e).lift>0);
  assert.equal(creatureMotion('hound',.1,e).lift,0);
  const strike={...e,strikeAt:0};
  assert.equal(creatureMotion('choir',.42,strike).pose,3);
  assert.notEqual(creatureMotion('hound',.42,strike).pose,3);
  const frozen={...e,stunned:1,frozen:true};
  assert.deepEqual(creatureMotion('veil',0,frozen),creatureMotion('veil',.8,frozen));
  assert.deepEqual(creatureMotion('veil',0,e,true),creatureMotion('veil',.8,e,true));
  assert.equal(creatureMotion('veil',.05,{...strike,hp:0}).pose,4);
  assert.ok(creatureMotion('veil',.05,{...e,hurtAt:0}).flash>0);
});

test('Simultaneous hits stay synchronous in the engine and separate on screen',()=>{
  const g=encounter(),camera={...g.position,yaw:0};
  g.heroes[1].speed=g.heroes[0].speed;
  for(let i=0;i<45;i++)tick(g,.05);
  const hits=g.feedback.filter(f=>f.kind==='hit');
  assert.deepEqual(hits.map(f=>f.source),[0,1]);
  assert.equal(hits[0].time,hits[1].time);
  for(const [w,h] of [[375,406],[457,375],[1280,650]]){
    const [left,right]=hits.map(f=>impactAnchor(g,camera,w,h,f));
    assert.ok(left.x<50&&right.x>50);
    assert.equal(left.y,right.y);
  }
  togglePause(g);
  const time=g.battle.time;
  tick(g,.1);
  assert.equal(g.battle.time,time);
});

test('Frost identifies its caster and a blocked hit uses shield art before the ward expires',()=>{
  const g=encounter();
  useSkill(g,'frost');
  assert.equal(g.feedback[0].source,1);
  assert.equal(g.feedback[0].skill,'frost');
  const ward=encounter();
  ward.battle.shield=1;
  ward.battle.enemies[0].windup=.01;
  tick(ward,.05);
  assert.equal(ward.battle.shield,0);
  const hit=ward.feedback[0];
  assert.equal(hit.guarded,true);
  assert.equal(hit.hero,0);
  assert.equal(effectFor(hit).art,'spell');
  assert.equal(effectFor({...hit,guarded:false}).art,'stroke');
});

test('Damage, wards and healing target the recipient instead of a point in the world',async t=>{
  const {CombatEffects}=await import('../src/effects.ts');
  const g=encounter(),camera={...g.position,yaw:0};
  const node=()=>({style:{},children:[],closest:()=>null,getContext:()=>null,
    append(...nodes){for(const n of nodes){this.children.push(n);n.remove=()=>this.children.splice(this.children.indexOf(n),1);}}});
  globalThis.document={createElement:node};
  globalThis.devicePixelRatio=1;
  t.after(()=>{delete globalThis.document;delete globalThis.devicePixelRatio;});
  const world=node(),portraits=[node(),node()];
  const fx=new CombatEffects(world,{clientWidth:375,clientHeight:410},portraits);
  const strike=(hero,guarded=false)=>fx.spawn({id:1,kind:'hurt',hero,guarded,text:'−24',time:1},g,camera);
  strike(1);
  assert.equal(world.children.length,0);
  assert.equal(portraits[0].children.length,0);
  assert.match(portraits[1].children[0].className,/thin-impact/);
  assert.equal(portraits[1].children[1].textContent,'−24');
  strike(0,true);
  assert.match(portraits[0].children[0].className,/spell-canvas/);
  fx.tick(.13);
  fx.tick(0);
  assert.equal(portraits[1].children[0].style.opacity,'1');
  fx.tick(1);
  assert.ok(portraits.every(p=>!p.children.length));
  fx.spawn({id:3,kind:'guard',text:'Guarded',time:2,source:1},g,camera);
  assert.ok(portraits.every(p=>p.children.length===2));
  fx.clear();
  fx.spawn({id:4,kind:'heal',text:'+58',time:3,source:1,hero:0},g,camera);
  assert.equal(portraits[0].children[1].textContent,'+58');
  assert.equal(portraits[1].children.length,0);
  assert.equal(world.children.length,0);
  fx.spawn({id:5,kind:'hit',text:'−11',enemy:0,time:4},g,camera);
  assert.equal(world.children.length,2);
  fx.clear();
  assert.ok([world,...portraits].every(p=>!p.children.length));
});
