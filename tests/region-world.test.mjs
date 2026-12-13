import {CISTERN_STAGE,CISTERN_FIXTURES,CISTERN_STAIR,FOUNTAIN_HATCH,BRIDGE_SECONDS,PIVOT,pipeSignal} from '../src/cistern-world.ts';
import {HARBOUR_STAGE,HARBOUR_FIXTURES,HARBOUR_ENTRY,COURT_QUAY,HOME_GATE,LANDING,HARBOUR_BOOM} from '../src/harbour-world.ts';
import {ASSIZE_ENTRY,ASSIZE_FIXTURES,ASSIZE_GATES,ASSIZE_STAGE} from '../src/assize-world.ts';
import {WEST_ASSIZE_DOOR,WEST_ENTRY,WEST_FIXTURES,WEST_FLOOD_GATE,WEST_STAGE} from '../src/west-weir.ts';
import {SKY_DOME,SKY_ENTRY,SKY_FIXTURES,SKY_STAGE,SKY_WEIR_DOOR} from '../src/observatory-world.ts';
import {MINT_ENTRY,MINT_FIXTURES,MINT_GATES,MINT_SKY_DOOR,MINT_STAGE} from '../src/mint-world.ts';
import {CAPITAL_COURT,CAPITAL_ENTRY,CAPITAL_FIXTURES,CAPITAL_MINT_DOOR,CAPITAL_STAGE} from '../src/capital-world.ts';
import {EXPEDITION_FIXTURES,ANNEALING_DOOR,ANNEALING_RETURN,ANNEALING_SERVICE,SERVICE_DOOR,BELL_BARRIER} from '../src/expedition-world.ts';
import {cryptAccess,keeperAccess,lowWater} from '../src/expedition-state.ts';
import {MOORING,SLUICE_WHEEL,TIDE_GATE,ROAD_TO_ESTUARY,COASTAL_GATE,COASTAL_BRIDGE_TILES,ESTUARY_LINK} from '../src/estuary-world.ts';
import {RIVER_STAGE,RIVER_FERRY,SALTREACH_FERRY,RIVER_LEVER,RIVER_LETTERS,RIVER_REGISTER} from '../src/river-world.ts';
import {ARCHIVE_LANDING,PILINGS_DOCK,PILINGS_FIXTURES,PILINGS_GATE,PILINGS_LYS,PILINGS_STAGE} from '../src/pilings-world.ts';
import {PILINGS_LOCK,WICKGLASS_DOCK,WICKGLASS_ENTRIES,WICKGLASS_FIXTURES,WICKGLASS_MERRIN,WICKGLASS_STAGE} from '../src/wickglass-world.ts';
import {MERIDIAN_FIXTURES,MERIDIAN_LIFT,MERIDIAN_ORDER,MERIDIAN_STAGE,MERIDIAN_THRESHOLD,WICKGLASS_LIFT} from '../src/meridian-world.ts';
import {ARCHIVE_ENTRY,ARCHIVE_EXIT,ARCHIVE_FIXTURES,ARCHIVE_SEALS,ARCHIVE_STAGE,GREYHAVEN_ARCHIVE,MERIDIAN_TRAIL} from '../src/root-archive.ts';
import {CRYPT_TORCHES,KILN_MOUTHS,WING_LAMPS,FREIGHT_LAMPS,LOCK_FRAMES} from '../src/scene-lights.ts';
import {forestTrees,CELL,regionGeometry,appendInScene} from '../src/region-geometry.ts';
import {test} from 'node:test';import assert from 'node:assert/strict';
import {createGame,move,interact,turn,retreat,useSkill,continueAfterBattle,partySkills,beginBattle,tick} from '../src/engine.ts';
import {setupCampaign,campaignAction,ROAD_ENCOUNTERS,companion,travel,refreshStats} from '../src/campaign.ts';
import {chartRoutes,REGION_WORLDS,regionOf,regionWall,nearbyResident,regionSight,regionOffset,sharedOutdoors,entranceAhead,nearbyEntrance,entrancePoint,residentApproach,INTERACTION_REACH,RESIDENT_STOP_DISTANCE,trailCoverage,nearbyFixture,regionObstacle,regionScenePoint,regionRotation,rebaseRegionView,sharedScene} from '../src/region-world.ts';
import {DIRECTIONS,CHEST,GATE} from '../src/world.ts';
import {serialize,deserialize} from '../src/save.ts';
const same=(a,b)=>a.x===b.x&&a.y===b.y;
const point=({x,y})=>({x,y});
function route(zone,start,goal,blocked=()=>false){const q=[{...start,path:[]}],seen=new Set([`${start.x},${start.y}`]);for(const p of q){if(same(p,goal))return p.path;for(let d=0;d<4;d++){const[dx,dy]=DIRECTIONS[d],n={x:p.x+dx,y:p.y+dy},key=`${n.x},${n.y}`;if(seen.has(key)||regionWall(zone,n.x,n.y)||blocked(n))continue;seen.add(key);q.push({...n,path:[...p.path,d]});}}}
function win(g){g.battle.enemies[0].hp=1;g.heroes[0].mp=g.heroes[0].maxMp;g.battle.cooldowns.fracture=0;g.battle.globalCooldown=0;useSkill(g,'fracture');assert.equal(g.phase,'victory');continueAfterBattle(g);}
function go(g,goal){for(let i=0;i<300&&!same(g.position,goal);i++){if(g.phase==='combat')win(g);const r=regionOf(g),path=route(r.zone,g.position,goal,n=>r.residents.some(p=>same(p,n)&&!(p.id==='lys'&&g.campaign.recruited))||!g.gateOpen&&r.zone==='crypts'&&same(n,GATE)||!!regionObstacle(g,n)||r.passages.some(p=>p.exitDirection===undefined&&same(p,n)));assert(path?.length,`No route to ${JSON.stringify(goal)} in ${r.zone}`);while(g.direction!==path[0]&&g.phase==='explore')turn(g,1);if(g.phase==='combat'){win(g);continue;}move(g,0);if(g.phase==='combat')win(g);}assert.deepEqual(g.position,goal);}
test('Each region supports broad spaces, visible distant scenery and collision-safe passages',()=>{
 for(const w of Object.values(REGION_WORLDS)){assert(w.map.every(row=>row.length===w.map[0].length));assert(!regionWall(w.zone,w.spawn.x,w.spawn.y));for(const p of w.passages){assert(!regionWall(w.zone,p.x,p.y));assert(!regionWall(p.to,p.spawn.x,p.spawn.y));}}
 assert(regionSight('village',{x:10,y:12},{x:10,y:9}));assert(regionSight('glassworks',{x:11,y:16},{x:11,y:8}));
 assert(REGION_WORLDS.crypts.map.slice(10,13).every(row=>row.slice(11,18)==='.......'));
 assert.equal(route('crypts',{x:1,y:1},{x:17,y:12},p=>same(p,GATE)),undefined,'The large hall must not bypass the copper gate');
 for(const e of REGION_WORLDS.crypts.encounters)assert(route('crypts',{x:1,y:1},e));assert(route('crypts',{x:1,y:1},CHEST));
});
test('The entire village-road-glassworks-crypt route uses physical gates and staircases, with return paths',()=>{
 const g=setupCampaign(createGame());go(g,{x:9,y:7});g.direction=3;assert.equal(nearbyResident(g),undefined);assert.equal(nearbyResident(g,residentApproach(g)).id,'elara');campaignAction(g,'accept');
 go(g,{x:19,y:8});while(g.direction!==0)turn(g,1);move(g,0);assert.equal(g.campaign.zone,'village');interact(g);assert(g.campaign.villageGateOpen);assert.equal(g.campaign.zone,'village');interact(g);assert.equal(g.campaign.zone,'village','Wait for the visible opening animation');g.playTime+=1;interact(g);assert.equal(g.campaign.zone,'road');assert.deepEqual(g.position,{x:0,y:10});
 for(const e of ROAD_ENCOUNTERS){go(g,{x:e.x-1,y:e.y});while(g.direction!==0&&g.phase==='explore')turn(g,1);if(g.phase==='combat')win(g);}assert.equal(g.campaign.stage,2);
 go(g,{x:23,y:6});interact(g);assert.equal(g.campaign.zone,'glassworks');assert.deepEqual(g.position,{x:11,y:16});
 go(g,{x:11,y:8});while(g.direction!==3&&g.phase==='explore')turn(g,1);if(g.phase==='combat')win(g);assert.equal(g.campaign.stage,4);
 go(g,{x:18,y:2});g.direction=1;assert.equal(nearbyResident(g,residentApproach(g)).id,'lys');assert(campaignAction(g,'recruit'));go(g,{x:19,y:1});interact(g);assert.equal(g.campaign.zone,'glassworks');
 go(g,ANNEALING_DOOR);g.direction=2;assert(move(g,0));assert.equal(g.campaign.zone,'annealing');
 go(g,point(EXPEDITION_FIXTURES.ledger));assert.equal(nearbyFixture(g).id,'ledger');assert(campaignAction(g,'ledger'));assert(cryptAccess(g));
 go(g,ANNEALING_SERVICE);g.direction=1;assert(!move(g,0),'Ledger alone does not open the service shortcut');
 for(const key of ['westBurner','eastBurner']){go(g,point(EXPEDITION_FIXTURES[key]));assert(campaignAction(g,key));}
 go(g,ANNEALING_SERVICE);g.direction=1;assert(move(g,0));assert.equal(g.campaign.zone,'glassworks');
 go(g,{x:19,y:1});interact(g);assert.equal(g.campaign.zone,'crypts');
 go(g,{x:1,y:2});interact(g);assert.equal(g.campaign.zone,'glassworks');go(g,{x:11,y:17});interact(g);assert.equal(g.campaign.zone,'road');go(g,{x:1,y:10});interact(g);assert.equal(g.campaign.zone,'village');assert(deserialize(serialize(g)));
});
test('At both wing doors, crossing and immediately backing up keep the same world heading',()=>{
 for(const [door,wing] of [[ANNEALING_DOOR,ANNEALING_RETURN],[SERVICE_DOOR,ANNEALING_SERVICE]]){
   const g=setupCampaign(createGame());
   Object.assign(g.campaign,{stage:5,recruited:true,zone:'glassworks',expedition:{ledger:true,westBurner:true,eastBurner:true}});
   g.position={x:door.x+1,y:door.y};g.direction=2;
   interact(g);
   assert.equal(g.campaign.zone,'glassworks','A doorway does not jump from one tile away');
   assert(move(g,0));assert.deepEqual(g.position,door);
   assert(move(g,0));assert.equal(g.campaign.zone,'annealing');
   assert.deepEqual(g.position,wing);
   assert.equal(g.direction+regionRotation('annealing'),2);
   assert.deepEqual(regionScenePoint('annealing',wing),{x:door.x-1,y:door.y});
   assert(move(g,2));assert.equal(g.campaign.zone,'glassworks');
   assert.deepEqual(g.position,door);assert.equal(g.direction,2);
   assert(move(g,2));assert.deepEqual(g.position,{x:door.x+1,y:door.y});
   assert(deserialize(serialize(g)));
 }
 const view={x:.19,y:11.04,yaw:Math.PI-.031};
 const wingView=rebaseRegionView('glassworks','annealing',view);
 assert(sharedScene('glassworks','annealing'));
 const world=regionScenePoint('annealing',wingView);
 assert(Math.abs(world.x-view.x)<1e-10&&Math.abs(world.y-view.y)<1e-10);
 assert(Math.abs(wingView.yaw+regionRotation('annealing')*Math.PI/2-view.yaw)<1e-10);
});

test('The glassworks has a continuous stone ceiling over its hall and machinery',()=>{
 const {map,ceiling}=REGION_WORLDS.glassworks;
 const {stone}=regionGeometry('glassworks');
 const tiles=new Map();
 for(let i=0;i<stone.length;i+=24){
   if(![i,i+8,i+16].every(v=>stone[v+1]===ceiling&&stone[v+4]===-1))continue;
   const x=Math.round((stone[i]+stone[i+8]+stone[i+16])/(3*CELL));
   const y=Math.round((stone[i+2]+stone[i+10]+stone[i+18])/(3*CELL));
   const key=`${x},${y}`;
   tiles.set(key,(tiles.get(key)??0)+1);
 }
 for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++){
   const inside=x>0&&x<map[y].length-1&&y>0&&y<map.length-1;
   const expected=inside||!regionWall('glassworks',x,y)?2:0;
   assert.equal(tiles.get(`${x},${y}`)??0,expected,`Ceiling at ${x},${y}`);
 }
});

test('The joined workshop geometry leaves both door openings clear at eye level',()=>{
 const vertices=[];
 for(const zone of ['glassworks','annealing']){
   const geometry=regionGeometry(zone);
   for(const material of ['stone','cutstone','fieldstone'])appendInScene(zone,geometry[material],vertices);
 }
 for(const door of [ANNEALING_DOOR,SERVICE_DOOR]){
   const plane=(door.x-.5)*CELL,center=door.y*CELL;
   let openBelowLintel=true;
   for(let i=0;i<vertices.length;i+=24){
     const xs=[vertices[i],vertices[i+8],vertices[i+16]];
     if(!xs.every(x=>Math.abs(x-plane)<.25))continue;
     const hs=[vertices[i+1],vertices[i+9],vertices[i+17]],zs=[vertices[i+2],vertices[i+10],vertices[i+18]];
     if(Math.min(...hs)<1.6&&Math.max(...hs)>1.6&&Math.min(...zs)<center&&Math.max(...zs)>center)openBelowLintel=false;
   }
   assert(openBelowLintel,'No wall panel blocks the view of the other room through the opening');
 }
});
test('Version-one chapter saves retain progression, gear, health and story when moved into the 3D world',()=>{
 const g=setupCampaign(createGame());campaignAction(g,'accept');g.campaign.zone='road';delete g.campaign.gear;Object.assign(g.campaign,{weapon:'tempered',armor:'travel',charm:false});g.campaign.introRead=true;g.position={x:6,y:1};g.heroes[0].hp=73;g.campaign.worldVersion=undefined;g.campaign.worldSeen=undefined;
 const loaded=deserialize(serialize(g));assert(loaded);assert.deepEqual(loaded.position,REGION_WORLDS.road.spawn);assert.equal(loaded.heroes[0].hp,73);assert.equal(loaded.campaign.gear.worn.Kael.Weapon,'tempered');assert.equal(loaded.campaign.stage,1);assert.equal(loaded.campaign.worldVersion,3);assert(loaded.campaign.introRead);
 const bad=JSON.parse(serialize(loaded));bad.campaign.worldVersion=500;assert.equal(deserialize(JSON.stringify(bad)),null);
});
test('Buildings and residents occupy solid locations, while clearing paths can be approached in two dimensions',()=>{
 const g=setupCampaign(createGame());g.position={x:4,y:8};g.direction=3;assert(!move(g,0));assert.deepEqual(g.position,{x:4,y:8});g.position={x:9,y:7};g.direction=3;assert(!move(g,0));assert.deepEqual(g.position,{x:9,y:7});
 assert(route('road',{x:10,y:8},{x:12,y:10}));assert(route('glassworks',{x:8,y:4},{x:15,y:14}));
});

test('The village gate has continuous outdoor coordinates in both directions',()=>{const g=setupCampaign(createGame());campaignAction(g,'accept');g.campaign.villageGateOpen=true;g.position={x:19,y:8};g.direction=0;const before={...g.position};assert(move(g,0));assert.equal(g.campaign.zone,'road');const offset=regionOffset('road');assert.equal(g.position.x+offset.x-before.x,1);assert.equal(g.position.y+offset.y,before.y);assert(sharedOutdoors('village','road'));assert(!sharedOutdoors('road','glassworks'));g.position={x:1,y:10};g.direction=2;assert(move(g,0));assert.equal(g.campaign.zone,'village');assert.deepEqual(g.position,{x:20,y:8});assert.equal(g.direction,2);});
test('Each visible woodland threat covers its trail, including sideways approaches',()=>{for(const e of ROAD_ENCOUNTERS){assert.equal(route('road',{x:0,y:10},{x:23,y:6},p=>Math.hypot(p.x-e.x,p.y-e.y)<=2.15&&regionSight('road',p,e)),undefined,`Cannot bypass ${e.id} outside its visible reach`);}const g=setupCampaign(createGame());g.campaign.zone='road';g.position={x:12,y:10};g.direction=3;move(g,0);assert.equal(g.phase,'combat');assert.equal(g.battle.encounter,'road-hollow');});
test('Inn and merchant are reached through doors, and remain inside their buildings',()=>{const g=setupCampaign(createGame());const village=REGION_WORLDS.village;assert.deepEqual(village.residents.map(n=>n.id),['elara']);assert.equal(village.entrances.length,2);g.position={x:4,y:9};g.direction=3;assert.equal(entranceAhead(g),undefined);move(g,0);assert.equal(entranceAhead(g).id,'inn');g.direction=0;assert.equal(entranceAhead(g),undefined);g.position={x:16,y:12};g.direction=3;assert.equal(entranceAhead(g),undefined);move(g,0);assert.equal(entranceAhead(g).id,'shop');assert(village.map.length<21);assert(village.map[0].length<25);});
test('Version-two saves survive the smaller village and woodland trail without losing progress',()=>{const g=setupCampaign(createGame());g.campaign.worldVersion=2;g.position={x:23,y:10};g.heroes[0].hp=67;g.gold=81;let restored=deserialize(serialize(g));assert(restored);assert.deepEqual(restored.position,REGION_WORLDS.village.spawn);assert.equal(restored.heroes[0].hp,67);assert.equal(restored.gold,81);g.campaign.zone='road';g.position={x:12,y:12};restored=deserialize(serialize(g));assert(restored);assert(!regionWall('road',restored.position.x,restored.position.y));assert.equal(restored.campaign.worldVersion,3);});

test('Forest canopies stay clear of every traversable trail tile',()=>{const trees=forestTrees();assert(trees.length>100);for(const tree of trees)for(let y=0;y<21;y++)for(let x=0;x<25;x++)if(!regionWall('road',x,y)){const distance=Math.hypot(Math.max(0,Math.abs(tree.x-x*CELL)-CELL/2),Math.max(0,Math.abs(tree.z-y*CELL)-CELL/2));assert(distance>=tree.radius+.45-1e-8);}});
test('The bridge has no bypass, and the playable deck joins both shores at the same world coordinates',()=>{
 const g=setupCampaign(createGame());
 assert(campaignAction(g,'accept'));assert(travel(g,'road'));
 const fork={x:COASTAL_GATE.x,y:8};
 const beforeGate={x:COASTAL_GATE.x,y:COASTAL_GATE.y+1};
 g.position=fork;g.direction=3;
 for(let i=0;i<3;i++)assert(move(g,0));
 assert.deepEqual(g.position,beforeGate);
 assert(!move(g,0));assert.equal(g.campaign.zone,'road');
 assert.equal(route('road',fork,ROAD_TO_ESTUARY,p=>!!regionObstacle(g,p)),undefined);
 assert(route('road',fork,{x:23,y:6},p=>!!regionObstacle(g,p)),'The forest road to the glassworks remains open');
 const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
 g.campaign.stage=8;g.campaign.recruited=true;
 for(const [i,tile] of COASTAL_BRIDGE_TILES.entries()){
   const heading=DIRECTIONS.findIndex(([dx,dy])=>g.position.x+dx===tile.x&&g.position.y+dy===tile.y);
   assert(heading>=0);g.direction=heading;
   assert(move(g,0));
   if(i<COASTAL_BRIDGE_TILES.length-1){
     assert.equal(g.campaign.zone,'road');assert.deepEqual(g.position,tile);
   }
 }
 assert.equal(g.campaign.zone,'estuary');
 assert.deepEqual(g.position,ESTUARY_LINK);
 assert(sharedOutdoors('road','estuary'));
 const worldPosition=(zone,p)=>({x:p.x+regionOffset(zone).x,y:p.y+regionOffset(zone).y});
 assert.deepEqual(worldPosition('estuary',g.position),worldPosition('road',ROAD_TO_ESTUARY));
 assert(move(g,0));g.direction=2;assert(move(g,0));
 assert.equal(g.campaign.zone,'road');
 assert.deepEqual(g.position,ROAD_TO_ESTUARY);
 assert.equal(distance(worldPosition('estuary',ESTUARY_LINK),worldPosition('road',g.position)),0);
 assert(deserialize(serialize(g)));
});
test('The forest ground uses a feathered, irregular trail rather than clipped square edges',()=>{for(const e of ROAD_ENCOUNTERS)assert(trailCoverage(e.x,e.y)>.9);const edge=Array.from({length:30},(_,i)=>trailCoverage(4+i/15,10.5));assert(Math.max(...edge)-Math.min(...edge)>.2);assert(edge.some(v=>v>0&&v<1));assert.equal(trailCoverage(6,14),0);});

test('Crypt torches have visible wall-side positions without obstructing the walkable cells',()=>{assert.equal(CRYPT_TORCHES.length,10);for(const p of CRYPT_TORCHES){const x=Math.round(p.x),y=Math.round(p.y);assert(!regionWall('crypts',x,y));assert(DIRECTIONS.some(([dx,dy])=>regionWall('crypts',x+dx,y+dy)));}});

test('Shop and inn open at the same physical distance after front and side approaches',()=>{for(const door of REGION_WORLDS.village.entrances){const g=setupCampaign(createGame()),[dx,dy]=DIRECTIONS[door.direction];g.direction=door.direction;g.position={x:door.x-dx,y:door.y-dy};const far={...g.position};assert.equal(entranceAhead(g),undefined);assert.equal(nearbyEntrance(g),undefined);assert(move(g,0));assert.deepEqual(g.position,{x:door.x,y:door.y});assert.equal(nearbyEntrance(g,far),undefined,'Logical movement must not allow interacting before the viewpoint arrives');assert.equal(entranceAhead(g).id,door.id);const front={...g.position};g.position={x:door.x+dy,y:door.y-dx};g.direction=(door.direction+1)%4;assert.equal(nearbyEntrance(g),undefined);assert.equal(entranceAhead(g),undefined);assert(move(g,0));assert.deepEqual(g.position,front);assert.equal(nearbyEntrance(g).id,door.id);const point=entrancePoint(door);assert(Math.hypot(point.x-g.position.x,point.y-g.position.y)*CELL<=INTERACTION_REACH);}});
test('Talking requires a short physical approach from every accessible side, including Elara and Lys',()=>{for(const zone of ['village','glassworks']){const g=setupCampaign(createGame());g.campaign.zone=zone;for(const resident of REGION_WORLDS[zone].residents)for(let direction=0;direction<4;direction++){const[dx,dy]=DIRECTIONS[direction];g.position={x:resident.x-dx,y:resident.y-dy};g.direction=direction;if(regionWall(zone,g.position.x,g.position.y))continue;assert.equal(nearbyResident(g),undefined);const close=residentApproach(g);assert(close);assert(Math.abs(Math.hypot(close.x-resident.x,close.y-resident.y)*CELL-RESIDENT_STOP_DISTANCE)<1e-8);assert.equal(nearbyResident(g,close).id,resident.id);const halfway={x:(g.position.x+close.x)/2,y:(g.position.y+close.y)/2};assert.equal(nearbyResident(g,halfway),undefined);assert.deepEqual(g.position,{x:resident.x-dx,y:resident.y-dy},'The navigation checkpoint remains on a valid grid cell');}}});
test('Close interactions respect walls, building fronts, recruitment and combat state',()=>{const g=setupCampaign(createGame());const door=REGION_WORLDS.village.entrances[1];g.position={x:door.x,y:door.y-1};assert.equal(nearbyEntrance(g),undefined);g.campaign.zone='glassworks';g.campaign.recruited=true;g.position={x:18,y:2};g.direction=1;assert.equal(residentApproach(g),undefined);g.campaign.zone='village';g.phase='combat';g.position={x:4,y:8};assert.equal(nearbyEntrance(g),undefined);assert.equal(nearbyResident(g,{x:9,y:6.4}),undefined);assert.equal(residentApproach(g),undefined);});

test('Sideways and backward movement can make the same final approach as walking forward',()=>{const g=setupCampaign(createGame());g.position={x:9,y:7};g.direction=3;const forward=residentApproach(g);g.direction=0;assert.deepEqual(residentApproach(g,-1),forward);g.direction=2;assert.deepEqual(residentApproach(g,1),forward);g.direction=1;assert.deepEqual(residentApproach(g,2),forward);});

test('An existing chapter-one save can reach Saltreach, drain the lock, meet the Keeper, depart and recruit',()=>{
 const saved=setupCampaign(createGame());
 Object.assign(saved.campaign,{stage:7,recruited:true,introRead:true,villageGateOpen:true,gear:undefined,weapon:'tempered',armor:'travel',charm:false,level:5});
 saved.cleared=new Set(['road-shards','road-hollow','road-lantern','furnace','guardian']);
 saved.gold=163;
 saved.heroes[0].hp=127;
 const resume=state=>{const restored=deserialize(serialize(state));assert(restored);return restored;};
 let g=resume(saved);
 assert.equal(g.campaign.gear.worn.Kael.Weapon,'tempered');
 assert.equal(g.heroes[0].hp,127);
 assert.equal(g.gold,163);
 assert.equal(companion(g),'lys');
 assert(!travel(g,'estuary'));
 assert(campaignAction(g,'follow-bell'));
 go(g,{x:19,y:8});g.direction=0;interact(g);
 assert.equal(g.campaign.zone,'road');
 go(g,{x:ROAD_TO_ESTUARY.x-1,y:ROAD_TO_ESTUARY.y});g.direction=0;assert(move(g,0));
 assert.equal(g.campaign.zone,'estuary');
 assert(!campaignAction(g,'drain-lock'));

 go(g,{x:11,y:10});g.direction=3;assert.equal(entranceAhead(g),undefined);
 assert(move(g,0));
 assert.equal(entranceAhead(g).id,'neris');
 assert(campaignAction(g,'meet-neris'));
 go(g,{x:28,y:9});g.direction=0;assert(move(g,0));assert.equal(g.campaign.zone,'warehouse');
 go(g,point(EXPEDITION_FIXTURES.freight));assert(campaignAction(g,'freight'));
 go(g,{x:3,y:14});g.direction=1;assert(move(g,0));assert.equal(g.campaign.zone,'estuary');
 go(g,{x:21,y:6});interact(g);
 assert.equal(g.campaign.zone,'estuary','Water prevents use of the stairhead');
 go(g,SLUICE_WHEEL);
 assert.equal(nearbyFixture(g).id,'drain-lock');
 assert(campaignAction(g,'drain-lock'));
 go(g,{x:21,y:6});interact(g);
 assert.equal(g.campaign.zone,'lockworks');
 assert.equal(companion(g),'lys');
 assert.deepEqual(partySkills(g),['fracture','frost','heal']);
 assert(!keeperAccess(g));
 go(g,{x:12,y:5});g.direction=3;
 assert(!move(g,0));assert(regionObstacle(g,BELL_BARRIER));
 go(g,point(EXPEDITION_FIXTURES.signal));assert(campaignAction(g,'signal'));assert(keeperAccess(g));
 go(g,point(EXPEDITION_FIXTURES.lantern));assert(campaignAction(g,'lantern'));
 go(g,{x:13,y:2});
 if(!g.cleared.has('bell-keeper')){g.direction=1;turn(g,1);if(g.phase==='combat')win(g);}
 assert(g.cleared.has('bell-keeper'));
 assert(!g.campaign.bellShortcut);
 go(g,{x:13,y:1});g.direction=0;assert(move(g,0));
 assert.equal(g.campaign.zone,'estuary');
 assert.equal(g.campaign.bellShortcut,true);
 assert.equal(companion(g),'lys');
 go(g,MOORING);
 assert.equal(nearbyFixture(g).id,'part-ways');
 g.heroes[0].hp=0;
 assert(!campaignAction(g,'part-ways'));
 const restShards=g.gold;
 assert(campaignAction(g,'rest'));
 assert.equal(g.heroes[0].hp,g.heroes[0].maxHp);
 assert.equal(g.gold,restShards-5);
 g.heroes[0].hp=112;
 g.heroes[0].mp=19;
 const staffCount=g.campaign.gear.bag.rime??0;
 assert(campaignAction(g,'part-ways'));
 g=resume(g);
 assert.deepEqual(g.campaign.gear.worn.Lys,{});
 assert.equal(g.campaign.gear.bag.rime,staffCount+1);
 assert.equal(companion(g),undefined);
 assert.equal(g.heroes[0].hp,112);
 assert.equal(g.heroes[0].mp,19);
 assert.deepEqual(partySkills(g),['fracture']);
 assert(!campaignAction(g,'sail-with-neris'));
 go(g,TIDE_GATE);
 assert(g.cleared.has('tide-stray'));
 assert(campaignAction(g,'secure-tide'));
 go(g,{x:11,y:9});
 const shards=g.gold;
 assert(campaignAction(g,'return-lantern'));
 assert.equal(g.gold,shards+30);
 assert(!campaignAction(g,'return-lantern'));
 assert(campaignAction(g,'sail-with-neris'));
 g=resume(g);
 assert.equal(companion(g),'neris');
 assert.equal(g.heroes[1].name,'Neris');
 assert.deepEqual(partySkills(g),['fracture','breakwater','hook']);
 assert.equal(g.campaign.gear.worn.Kael.Weapon,'tempered');
});

test('The low-water route can reach both clues and return, and the floating route reopens after raising the sluice',()=>{
 const g=setupCampaign(createGame());
 Object.assign(g.campaign,{stage:9,recruited:true,zone:'estuary'});
 g.position={...SLUICE_WHEEL};
 assert(campaignAction(g,'drain-lock'));
 assert(lowWater(g));
 go(g,{x:23,y:9});g.direction=0;
 assert(!move(g,0),'The floating walkway has dropped out of reach');
 go(g,{x:21,y:6});interact(g);
 assert.equal(g.campaign.zone,'lockworks');
 go(g,point(EXPEDITION_FIXTURES.signal));assert(campaignAction(g,'signal'));
 assert(!keeperAccess(g));
 go(g,{x:24,y:6});g.direction=0;assert(move(g,0));
 assert.equal(g.campaign.zone,'warehouse');
 assert(g.campaign.expedition.culvert);
 go(g,point(EXPEDITION_FIXTURES.freight));assert(campaignAction(g,'freight'));
 assert(!keeperAccess(g),'The relay still needs to be set in the lock');
 go(g,{x:3,y:14});g.direction=1;assert(!move(g,0));
 go(g,{x:16,y:8});g.direction=0;assert(move(g,0));
 assert.equal(g.campaign.zone,'lockworks');
 go(g,point(EXPEDITION_FIXTURES.signal));assert(campaignAction(g,'signal'));assert(keeperAccess(g));
 go(g,{x:2,y:11});g.direction=1;assert(move(g,0));
 go(g,SLUICE_WHEEL);assert(campaignAction(g,'raise-lock'));assert(!lowWater(g));
 const restored=deserialize(serialize(g));assert(restored);assert(!lowWater(restored));
 go(restored,{x:28,y:9});restored.direction=0;assert(move(restored,0));
 assert.equal(restored.campaign.zone,'warehouse');
});

test('A saved 2.2 expedition already below the Bell bridge or the kiln remains playable',()=>{
 const g=setupCampaign(createGame());
 for(const [zone,stage,position,canEnter] of [
  ['lockworks',10,{x:13,y:2},keeperAccess],
  ['crypts',5,{x:3,y:1},cryptAccess],
 ]){
   Object.assign(g.campaign,{zone,stage,recruited:true,expedition:undefined});
   g.position=position;g.gold=81;
   const restored=deserialize(serialize(g));
   assert(restored);
   assert.deepEqual(restored.position,position);assert.equal(restored.gold,81);
   assert(canEnter(restored));
 }
});


test('A Saltreach save can take the ferry, open the archive and finish chapter three with a return trip',()=>{
 const g=setupCampaign(createGame());
 Object.assign(g.campaign,{zone:'estuary',stage:13,recruited:true,bellShortcut:true});
 go(g,SALTREACH_FERRY);g.direction=0;
 assert(!move(g,0));
 assert(!travel(g,'river'));
 assert(campaignAction(g,'sail-with-neris'));
 g.heroes[0].hp=100;
 g.heroes[0].mp=14;
 const loaded=deserialize(serialize(g));
 assert(loaded);
 assert(move(loaded,0));
 assert.equal(loaded.campaign.zone,'river');
 assert.deepEqual(loaded.position,{x:2,y:12});
 assert.deepEqual([loaded.heroes[0].hp,loaded.heroes[0].mp],[100,14]);
 assert(route('river',loaded.position,RIVER_LEVER));
 assert(!route('river',loaded.position,RIVER_REGISTER,p=>!!regionObstacle(loaded,p)));
 assert(!campaignAction(loaded,'open-river-gate'));
 go(loaded,RIVER_LEVER);
 assert.equal(nearbyFixture(loaded).id,'open-river-gate');
 assert(campaignAction(loaded,'open-river-gate'));
 assert.equal(loaded.campaign.stage,RIVER_STAGE.gateOpen);
 go(loaded,RIVER_LETTERS);
 assert(campaignAction(loaded,'river-letters'));
 assert(!campaignAction(loaded,'river-letters'));
 go(loaded,RIVER_REGISTER);
 assert(loaded.cleared.has('river-keeper'));
 assert.equal(loaded.campaign.stage,RIVER_STAGE.keeperDefeated);
 const gold=loaded.gold;
 assert(campaignAction(loaded,'river-register'));
 assert(!campaignAction(loaded,'river-register'));
 assert.equal(loaded.gold,gold+45);
 assert.equal(loaded.campaign.stage,RIVER_STAGE.complete);
 const finished=deserialize(serialize(loaded));
 assert(finished);
 go(finished,RIVER_FERRY);finished.direction=2;
 assert(move(finished,0));
 assert.equal(finished.campaign.zone,'estuary');
 assert.deepEqual(finished.position,SALTREACH_FERRY);
 const returnedGold=finished.gold;
 assert(campaignAction(finished,'return-river-letters'));
 assert(!campaignAction(finished,'return-river-letters'));
 assert.equal(finished.gold,returnedGold+35);
 assert(deserialize(serialize(finished)).campaign.expedition.riverLettersReturned);
});

test('The Keeper of Names can be defeated with Neris and a finite supply of mana',()=>{
 const g=setupCampaign(createGame());
 Object.assign(g.campaign,{zone:'river',stage:RIVER_STAGE.gateOpen,recruited:true,bellShortcut:true,level:8});g.campaign.gear.worn.Kael.Weapon='tempered';
 refreshStats(g);
 for(const hero of g.heroes){hero.hp=hero.maxHp;hero.mp=hero.maxMp;}
 const keeper=regionOf(g).encounters.find(e=>e.id==='river-keeper');
 assert(beginBattle(g,keeper));
 let blocks=0;
 let interruptions=0;
 for(let frame=0;frame<60*90&&g.phase==='combat';frame++){
   const e=g.battle.enemies[0];
   if(e.riposte&&e.windup>0&&useSkill(g,'breakwater'))blocks++;
   if(!e.riposte&&e.windup>0&&useSkill(g,'fracture'))interruptions++;
   if(e.windup===0)useSkill(g,'hook');
   tick(g,1/60);
 }
 assert.equal(g.phase,'victory');
 assert.equal(g.campaign.stage,RIVER_STAGE.keeperDefeated);
 assert(blocks>0&&interruptions>0);
 assert(g.heroes.some(h=>h.hp>0&&h.hp<h.maxHp));
 assert(g.heroes.every(h=>h.mp<h.maxMp));
});

test('Chapter four continues from an existing archive save and keeps both ratchets and the return route',()=>{
 const old=setupCampaign(createGame());
 Object.assign(old.campaign,{zone:'river',stage:RIVER_STAGE.complete,recruited:true,bellShortcut:true,visited:['village','estuary','river']});
 refreshStats(old);
 old.cleared.add('river-keeper');
 old.position={...RIVER_REGISTER};
 old.heroes[0].hp=93;old.heroes[0].mp=14;
 let g=deserialize(serialize(old));
 assert(g);
 go(g,ARCHIVE_LANDING);g.direction=3;
 assert(move(g,0));
 assert.equal(g.campaign.stage,PILINGS_STAGE.arrived);
 assert.equal(g.campaign.zone,'pilings');
 assert.deepEqual([g.heroes[0].hp,g.heroes[0].mp],[93,14]);
 assert(!campaignAction(g,'rest'));
 assert(!campaignAction(g,'lys-pilings'));

 go(g,{x:PILINGS_LYS.x,y:PILINGS_LYS.y+1});g.direction=3;
 assert.equal(nearbyResident(g,residentApproach(g))?.id,'lys-pilings');
 assert(campaignAction(g,'lys-pilings'));
 assert.equal(companion(g),'neris');
 assert(!route('pilings',g.position,PILINGS_FIXTURES['pilings-memory'],p=>!!regionObstacle(g,p)));
 go(g,point(PILINGS_FIXTURES.northRatchet));
 assert(campaignAction(g,'northRatchet'));
 assert(regionObstacle(g,PILINGS_GATE));
 assert(!campaignAction(g,'northRatchet'));

 g=deserialize(serialize(g));
 assert(g&&g.campaign.expedition.northRatchet);
 go(g,point(PILINGS_FIXTURES['pilings-camp']));
 const goldBeforeRest=g.gold;
 g.heroes[0].mp=4;
 assert(campaignAction(g,'rest'));
 assert.equal(g.gold,goldBeforeRest-5);
 assert.equal(g.heroes[0].mp,g.heroes[0].maxMp);
 go(g,point(PILINGS_FIXTURES.southRatchet));
 assert(campaignAction(g,'southRatchet'));
 assert(!regionObstacle(g,PILINGS_GATE));
 go(g,point(PILINGS_FIXTURES['pilings-stock']));
 const beforeStock=g.campaign.potions;
 assert(campaignAction(g,'pilings-stock'));
 assert(!campaignAction(g,'pilings-stock'));
 assert.equal(g.campaign.potions,beforeStock+2);
 go(g,point(PILINGS_FIXTURES['pilings-memory']));
 assert(g.cleared.has('pilings-warden'));
 assert.equal(g.campaign.stage,PILINGS_STAGE.guardianDefeated);
 const goldBeforeEnding=g.gold;
 assert(campaignAction(g,'pilings-memory'));
 assert(!campaignAction(g,'pilings-memory'));
 assert.equal(g.gold,goldBeforeEnding+70);
 g=deserialize(serialize(g));
 assert(g&&g.campaign.stage===PILINGS_STAGE.complete);
 go(g,PILINGS_DOCK);g.direction=2;
 assert(move(g,0));
 assert.equal(g.campaign.zone,'river');
 assert.deepEqual(g.position,{x:ARCHIVE_LANDING.x,y:ARCHIVE_LANDING.y+1});
 assert(deserialize(serialize(g)));
});

test('An existing White Pilings save can enter Wickglass, use either route and return after the chapter',()=>{
 const old=setupCampaign(createGame());
 Object.assign(old.campaign,{zone:'pilings',stage:PILINGS_STAGE.complete,recruited:true,bellShortcut:true,level:10,
   expedition:{northRatchet:true,southRatchet:true}});
 refreshStats(old);
 old.cleared.add('river-keeper');
 old.cleared.add('pilings-warden');
 old.position={x:PILINGS_LOCK.x-1,y:PILINGS_LOCK.y};
 old.heroes[0].hp=91;old.heroes[0].mp=18;
 for(const [action,entry,other] of [
   ['wickglass-ledger',WICKGLASS_ENTRIES.north,WICKGLASS_ENTRIES.south],
   ['wickglass-sluice',WICKGLASS_ENTRIES.south,WICKGLASS_ENTRIES.north],
 ]){
   let g=deserialize(serialize(old));
   assert(g);
   go(g,PILINGS_LOCK);
   g.direction=0;
   assert(move(g,0));
   assert.equal(g.campaign.stage,WICKGLASS_STAGE.arrived);
   assert.equal(g.campaign.zone,'wickglass');
   assert.deepEqual([g.heroes[0].hp,g.heroes[0].mp],[91,18]);
   assert(!route('wickglass',g.position,WICKGLASS_FIXTURES['wickglass-names'],p=>!!regionObstacle(g,p)));
   go(g,{x:WICKGLASS_MERRIN.x,y:WICKGLASS_MERRIN.y+1});g.direction=3;
   assert.equal(nearbyResident(g,residentApproach(g)).id,'merrin');
   assert(campaignAction(g,'merrin'));
   go(g,point(WICKGLASS_FIXTURES[action]));
   assert(campaignAction(g,action));
   assert(!campaignAction(g,action));
   assert(!regionObstacle(g,entry));
   assert(regionObstacle(g,other));
   g=deserialize(serialize(g));
   assert(g&&regionObstacle(g,other));
   go(g,point(WICKGLASS_FIXTURES['wickglass-names']));
   assert(g.cleared.has('wickglass-cantor'));
   assert.equal(g.campaign.stage,WICKGLASS_STAGE.wardenDefeated);
   assert(campaignAction(g,'wickglass-names'));
   assert(!campaignAction(g,'wickglass-names'));
   assert.equal(g.campaign.stage,WICKGLASS_STAGE.complete);
   go(g,WICKGLASS_DOCK);g.direction=2;
   assert(move(g,0));
   assert.equal(g.campaign.zone,'pilings');
   assert.deepEqual(g.position,PILINGS_LOCK);
   assert(deserialize(serialize(g)));
 }
});

test('A Wickglass save can solve the Bell Meridian, record either ending and use the lift back',()=>{
 const old=setupCampaign(createGame());
 Object.assign(old.campaign,{zone:'wickglass',stage:WICKGLASS_STAGE.complete,recruited:true,bellShortcut:true,level:12,
   expedition:{northRatchet:true,southRatchet:true,wickglassLedger:true}});
 refreshStats(old);
 for(const id of ['river-keeper','pilings-warden','wickglass-cantor'])old.cleared.add(id);
 old.position=point(WICKGLASS_FIXTURES['wickglass-names']);
 old.heroes[0].hp=98;old.heroes[0].mp=19;
 let g=deserialize(serialize(old));
 assert(g);
 go(g,WICKGLASS_LIFT);g.direction=0;
 assert(move(g,0));
 assert.equal(g.campaign.stage,MERIDIAN_STAGE.arrived);
 assert.equal(g.campaign.zone,'meridian');
 assert.deepEqual([g.heroes[0].hp,g.heroes[0].mp],[98,19]);
 assert(!route('meridian',g.position,MERIDIAN_FIXTURES['meridian-memory'],p=>!!regionObstacle(g,p)));
 const ring=id=>{go(g,point(MERIDIAN_FIXTURES[id]));assert(campaignAction(g,id));};
 ring(MERIDIAN_ORDER[0]);ring(MERIDIAN_ORDER[2]);
 assert.equal(g.campaign.expedition.meridianNotes,0);
 ring(MERIDIAN_ORDER[0]);
 g=deserialize(serialize(g));
 assert.equal(g.campaign.expedition.meridianNotes,1);
 ring(MERIDIAN_ORDER[1]);ring(MERIDIAN_ORDER[2]);
 assert.equal(g.campaign.stage,MERIDIAN_STAGE.aligned);
 assert(!regionObstacle(g,MERIDIAN_THRESHOLD));
 assert(!campaignAction(g,'meridian-return-memory'));
 go(g,point(MERIDIAN_FIXTURES['meridian-tablet']));
 assert(campaignAction(g,'meridian-tablet'));
 assert(!campaignAction(g,'meridian-tablet'));
 go(g,point(MERIDIAN_FIXTURES['meridian-memory']));
 assert(g.cleared.has('meridian-double'));
 const beforeChoice=serialize(g);
 for(const ending of ['keep','return']){
   const branch=deserialize(beforeChoice);
   assert(branch);
   const action=ending==='keep'?'meridian-keep':'meridian-return-memory';
   const gold=branch.gold;
   assert(campaignAction(branch,action));
   assert(!campaignAction(branch,action));
   assert.equal(branch.gold,gold+115);
   assert.equal(branch.campaign.stage,MERIDIAN_STAGE.complete);
   assert.equal(branch.campaign.expedition.meridianEnding,ending);
   go(branch,MERIDIAN_LIFT);branch.direction=2;
   assert(move(branch,0));
   assert.equal(branch.campaign.zone,'wickglass');
   assert.deepEqual(branch.position,WICKGLASS_LIFT);
   const restored=deserialize(serialize(branch));
   assert.equal(restored.campaign.expedition.meridianEnding,ending);
   assert(restored.campaign.expedition.meridianRoster);
 }
});

test('A chapter-six save reaches Greyhaven and uses only the archive route its choice unlocked',()=>{
 for(const ending of ['keep','return']){
   const old=setupCampaign(createGame());
   Object.assign(old.campaign,{zone:'meridian',stage:MERIDIAN_STAGE.complete,recruited:true,bellShortcut:true,level:13,
     expedition:{northRatchet:true,southRatchet:true,wickglassLedger:true,meridianNotes:3,meridianEnding:ending}});
   refreshStats(old);
   for(const id of ['river-keeper','pilings-warden','wickglass-cantor','meridian-double'])old.cleared.add(id);
   old.position=point(MERIDIAN_FIXTURES['meridian-rest']);
   old.heroes[0].hp=129;old.heroes[0].mp=24;
   let g=deserialize(serialize(old));
   assert(g);
   go(g,MERIDIAN_TRAIL);g.direction=3;
   assert(move(g,0));
   assert.equal(g.campaign.zone,'village');
   assert.deepEqual([g.heroes[0].hp,g.heroes[0].mp],[129,24]);
   go(g,GREYHAVEN_ARCHIVE);g.direction=3;
   assert(!move(g,0));
   assert(campaignAction(g,'elara-archive'));
   assert(!campaignAction(g,'elara-archive'));
   assert(move(g,0));
   assert.equal(g.campaign.zone,'rootarchive');
   assert(!route('rootarchive',g.position,ARCHIVE_FIXTURES['archive-roll'],p=>!!regionObstacle(g,p)));
   const action=ending==='keep'?'archive-echo':'archive-affidavit';
   const otherAction=ending==='keep'?'archive-affidavit':'archive-echo';
   go(g,point(ARCHIVE_FIXTURES[otherAction]));
   assert(!campaignAction(g,otherAction));
   go(g,point(ARCHIVE_FIXTURES[action]));
   assert(campaignAction(g,action));
   assert(!regionObstacle(g,ARCHIVE_SEALS[ending]));
   assert(regionObstacle(g,ARCHIVE_SEALS[ending==='keep'?'return':'keep']));
   g=deserialize(serialize(g));
   assert(g?.campaign.expedition.archiveSeal);
   go(g,point(ARCHIVE_FIXTURES['archive-shelf']));
   assert(campaignAction(g,'archive-shelf'));
   assert(!campaignAction(g,'archive-shelf'));
   go(g,point(ARCHIVE_FIXTURES['archive-roll']));
   assert(g.cleared.has('archive-registrar'));
   assert(campaignAction(g,'archive-roll'));
   assert(!campaignAction(g,'archive-roll'));
   assert.equal(g.campaign.stage,ARCHIVE_STAGE.complete);
   go(g,ARCHIVE_ENTRY);g.direction=2;
   assert(move(g,0));
   assert.equal(g.campaign.zone,'village');
   assert.deepEqual(g.position,GREYHAVEN_ARCHIVE);
   const reloaded=deserialize(serialize(g));
   assert.equal(reloaded.campaign.expedition.meridianEnding,ending);
   assert(reloaded.campaign.expedition.archiveTransferList);
 }
});

test('A chapter-seven save crosses continuously into the Crown Ward and can file either verdict',()=>{
 const old=setupCampaign(createGame());
 Object.assign(old.campaign,{zone:'rootarchive',stage:ARCHIVE_STAGE.complete,recruited:true,bellShortcut:true,level:15,
   expedition:{northRatchet:true,southRatchet:true,wickglassLedger:true,meridianNotes:3,meridianEnding:'return',archiveSeal:true}});
 refreshStats(old);
 for(const id of ['river-keeper','pilings-warden','wickglass-cantor','meridian-double','archive-registrar'])old.cleared.add(id);
 old.position={...ARCHIVE_EXIT};
 old.direction=0;
 old.heroes[0].hp=83;old.heroes[0].mp=29;

 let g=deserialize(serialize(old));
 assert(g);
 assert(move(g,0));
 assert.equal(g.campaign.stage,CAPITAL_STAGE.arrived);
 assert.equal(g.campaign.zone,'capital');
 assert.deepEqual(g.position,CAPITAL_ENTRY);
 assert.deepEqual([g.heroes[0].hp,g.heroes[0].mp],[83,29]);
 assert.deepEqual(regionScenePoint('capital',CAPITAL_ENTRY),{x:ARCHIVE_EXIT.x+1,y:ARCHIVE_EXIT.y});
 assert(move(g,2));
 assert.deepEqual(g.position,ARCHIVE_EXIT);
 assert.equal(g.direction,0);
 assert(move(g,0));
 assert(regionObstacle(g,CAPITAL_COURT));
 assert(!campaignAction(g,'capital-public'));

 go(g,point(CAPITAL_FIXTURES['capital-orders']));
 assert(campaignAction(g,'capital-orders'));
 assert(regionObstacle(g,CAPITAL_COURT));
 assert(!campaignAction(g,'lys-capital',g.position));
 go(g,{x:8,y:14});
 g.direction=1;
 assert(campaignAction(g,'lys-capital',residentApproach(g)));
 assert(!regionObstacle(g,CAPITAL_COURT));
 g=deserialize(serialize(g));
 assert(g);
 go(g,point(CAPITAL_FIXTURES['capital-docket']));
 assert(g.cleared.has('capital-magistrate'));
 const cleared=serialize(g);
 for(const verdict of ['public','sealed']){
   const branch=deserialize(cleared);
   assert(campaignAction(branch,'capital-'+verdict));
   assert(!campaignAction(branch,'capital-'+verdict));
   const finished=deserialize(serialize(branch));
   assert.equal(finished.campaign.stage,CAPITAL_STAGE.complete);
   assert.equal(finished.campaign.expedition.capitalVerdict,verdict);
 }
});

test('Both chapter-eight verdicts open their own physical Mint route and lead to the crucible',()=>{
 for(const verdict of ['public','sealed']){
   const old=setupCampaign(createGame());
   Object.assign(old.campaign,{zone:'capital',stage:CAPITAL_STAGE.complete,recruited:true,bellShortcut:true,level:15,
     expedition:{northRatchet:true,southRatchet:true,wickglassLedger:true,meridianNotes:3,meridianEnding:'keep',
       archiveSeal:true,capitalOrders:true,capitalWitness:true,capitalVerdict:verdict}});
   refreshStats(old);
   for(const id of ['river-keeper','pilings-warden','wickglass-cantor','meridian-double','archive-registrar','capital-magistrate'])old.cleared.add(id);
   old.position={...CAPITAL_MINT_DOOR};
   old.direction=0;
   let g=deserialize(serialize(old));
   assert(g);
   assert(move(g,0));
   assert.equal(g.campaign.stage,MINT_STAGE.arrived);
   assert.deepEqual(g.position,MINT_ENTRY);
   assert.equal(regionScenePoint('mint',MINT_ENTRY).x,regionScenePoint('capital',CAPITAL_MINT_DOOR).x+1);
   assert(move(g,2));
   assert.equal(g.direction,0);
   assert(move(g,0));
   assert(!regionObstacle(g,MINT_GATES[verdict]));
   assert(regionObstacle(g,MINT_GATES[verdict==='public'?'sealed':'public']));
   assert(!campaignAction(g,'mint-crucible'));
   go(g,point(MINT_FIXTURES['mint-ledger']));
   assert(g.cleared.has(verdict==='public'?'mint-north':'mint-south'));
   assert(campaignAction(g,'mint-ledger'));
   assert(!campaignAction(g,'mint-ledger'));
   g=deserialize(serialize(g));
   assert(g?.campaign.expedition.mintLedger);
   go(g,point(MINT_FIXTURES['mint-crucible']));
   assert(g.cleared.has('mint-assayer'));
   assert(campaignAction(g,'mint-crucible'));
   assert(!campaignAction(g,'mint-crucible'));
   assert.equal(deserialize(serialize(g))?.campaign.stage,MINT_STAGE.complete);
 }
});

test('A completed Mint save reaches the observatory, opens the dome and releases the years once',()=>{
 const old=setupCampaign(createGame());
 Object.assign(old.campaign,{zone:'mint',stage:MINT_STAGE.complete,recruited:true,bellShortcut:true,level:17,
   expedition:{northRatchet:true,southRatchet:true,wickglassLedger:true,meridianNotes:3,meridianEnding:'keep',
     archiveSeal:true,capitalOrders:true,capitalWitness:true,capitalVerdict:'sealed'}});
 refreshStats(old);
 for(const id of ['river-keeper','pilings-warden','wickglass-cantor','meridian-double','archive-registrar','capital-magistrate','mint-assayer'])old.cleared.add(id);
 old.position={...MINT_SKY_DOOR};
 const g=deserialize(serialize(old));
 assert(g);
 g.direction=0;
 assert(move(g,0));
 assert.deepEqual(g.position,SKY_ENTRY);
 assert.equal(g.campaign.stage,SKY_STAGE.arrived);
 assert(move(g,2));
 assert.equal(g.direction,0);
 assert(move(g,0));
 assert(regionObstacle(g,SKY_DOME));
 assert(!campaignAction(g,'sky-aim-harbour'));
 go(g,point(SKY_FIXTURES['sky-lens']));
 assert(g.cleared.has('sky-hound'));
 assert(!campaignAction(g,'sky-aim-needle'));
 assert(regionObstacle(g,SKY_DOME));
 assert(campaignAction(g,'sky-aim-harbour'));
 assert(!regionObstacle(g,SKY_DOME));
 go(g,point(SKY_FIXTURES['sky-contract']));
 assert(campaignAction(g,'sky-contract'));
 go(g,point(SKY_FIXTURES['sky-release']));
 assert(g.cleared.has('sky-astronomer'));
 assert(campaignAction(g,'sky-release'));
 assert(!campaignAction(g,'sky-release'));
 const restored=deserialize(serialize(g));
 assert.equal(restored?.campaign.stage,SKY_STAGE.complete);
 assert(restored.campaign.expedition.skyContract);
});

test('An observatory save reaches the West Weir, drains the gallery and retains either ending',()=>{
 const old=setupCampaign(createGame());
 Object.assign(old.campaign,{zone:'observatory',stage:SKY_STAGE.complete,recruited:true,bellShortcut:true,level:18,
   expedition:{northRatchet:true,southRatchet:true,wickglassLedger:true,meridianNotes:3,meridianEnding:'keep',
     archiveSeal:true,capitalOrders:true,capitalWitness:true,capitalVerdict:'sealed',skyLens:true}});
 refreshStats(old);
 for(const id of ['river-keeper','pilings-warden','wickglass-cantor','meridian-double','archive-registrar','capital-magistrate','mint-assayer','sky-astronomer'])old.cleared.add(id);
 old.position={...SKY_WEIR_DOOR};
 const g=deserialize(serialize(old));
 assert(g);
 g.direction=0;
 assert(move(g,0));
 assert.deepEqual(g.position,WEST_ENTRY);
 assert.equal(g.campaign.stage,WEST_STAGE.arrived);
 assert(move(g,2));
 assert.deepEqual(g.position,SKY_WEIR_DOOR);
 assert.equal(g.direction,0);
 assert(move(g,0));
 assert(regionObstacle(g,WEST_FLOOD_GATE));
 assert(!campaignAction(g,'west-drain'));
 go(g,point(WEST_FIXTURES['west-drain']));
 assert(g.cleared.has('west-pump-guard'));
 assert(campaignAction(g,'west-drain'));
 assert(!campaignAction(g,'west-drain'));
 assert(!regionObstacle(g,WEST_FLOOD_GATE));
 go(g,point(WEST_FIXTURES['west-covenant']));
 assert(campaignAction(g,'west-covenant'));
 go(g,point(WEST_FIXTURES['west-release']));
 assert(g.cleared.has('west-regent'));
 for(const [action,ending] of [['west-copy','record'],['west-close','private']]){
   const branch=deserialize(serialize(g));
   assert(campaignAction(branch,action));
   assert(!campaignAction(branch,action));
   const finished=deserialize(serialize(branch));
   assert.equal(finished.campaign.stage,WEST_STAGE.complete);
   assert.equal(finished.campaign.expedition.westEnding,ending);
   assert(finished.campaign.expedition.westCovenant);
 }
});

test('Either West Weir ending selects the route to the Assize and the bell cord is optional',()=>{
 for(const ending of ['record','private']){
   const old=setupCampaign(createGame());
   Object.assign(old.campaign,{zone:'westweir',stage:WEST_STAGE.complete,recruited:true,bellShortcut:true,level:19,
     expedition:{northRatchet:true,southRatchet:true,wickglassLedger:true,meridianNotes:3,meridianEnding:'keep',
       archiveSeal:true,capitalOrders:true,capitalWitness:true,capitalVerdict:'sealed',skyLens:true,
       westDrained:true,westEnding:ending}});
   refreshStats(old);
   for(const id of ['river-keeper','pilings-warden','wickglass-cantor','meridian-double','archive-registrar','capital-magistrate','mint-assayer','sky-astronomer','west-regent'])old.cleared.add(id);
   old.position={...WEST_ASSIZE_DOOR};
   const g=deserialize(serialize(old));
   assert(g);
   g.direction=0;
   assert(move(g,0));
   assert.deepEqual(g.position,ASSIZE_ENTRY);
   assert.equal(g.campaign.stage,ASSIZE_STAGE.arrived);
   assert(move(g,2));
   assert.deepEqual(g.position,WEST_ASSIZE_DOOR);
   assert.equal(g.direction,0);
   assert(move(g,0));
   assert(regionObstacle(g,ASSIZE_GATES[ending==='record'?'private':'record']));
   assert(!regionObstacle(g,ASSIZE_GATES[ending]));
   assert(!campaignAction(g,'assize-order'));
   if(ending==='private'){
     go(g,point(ASSIZE_FIXTURES['assize-cord']));
     assert(campaignAction(g,'assize-cord'));
     assert(!campaignAction(g,'assize-cord'));
   }
   go(g,point(ASSIZE_FIXTURES['assize-order']));
   assert(g.cleared.has(ending==='record'?'assize-balcony':'assize-service'));
   assert(g.cleared.has('assize-marshal'));
   assert(campaignAction(g,'assize-order'));
   assert(!campaignAction(g,'assize-order'));
   const finished=deserialize(serialize(g));
   assert.equal(finished.campaign.stage,ASSIZE_STAGE.complete);
   assert.equal(finished.campaign.expedition.westEnding,ending);
   assert.equal(!!finished.campaign.expedition.assizeCord,ending==='private');
 }
});

function courtSave(){
 const g=setupCampaign(createGame());
 Object.assign(g.campaign,{zone:'assize',stage:ASSIZE_STAGE.complete,introRead:true,recruited:true,bellShortcut:true,level:20,
   expedition:{northRatchet:true,southRatchet:true,wickglassLedger:true,meridianNotes:3,meridianEnding:'keep',
     archiveSeal:true,capitalOrders:true,capitalWitness:true,capitalVerdict:'sealed',skyLens:true,
     westDrained:true,westEnding:'record'}});
 refreshStats(g);
 for(const id of ['river-keeper','pilings-warden','wickglass-cantor','meridian-double','archive-registrar','capital-magistrate','mint-assayer','sky-astronomer','west-regent','assize-marshal'])g.cleared.add(id);
 g.position={...COURT_QUAY};
 g.direction=1;
 return deserialize(serialize(g));
}
test('Both beacon orders lead from the court to Greyhaven and preserve the return voyage',()=>{
 for(const first of ['east','west']){
   let g=courtSave();
   const before=g.heroes.map(h=>[h.hp,h.mp]);
   assert(sharedScene('assize','harbour'));
   assert(move(g,0));
   assert.deepEqual(g.position,HARBOUR_ENTRY);
   assert(move(g,2));
   assert.deepEqual(g.position,COURT_QUAY);
   assert.equal(g.direction,1);
   assert(move(g,0));
   assert.deepEqual(g.heroes.map(h=>[h.hp,h.mp]),before);
   assert(regionObstacle(g,HARBOUR_BOOM));
   assert(!beginBattle(g,regionOf(g).encounters.at(-1)));
   if(first==='east'){
     go(g,point(HARBOUR_FIXTURES['harbour-wreck']));
     assert(campaignAction(g,'harbour-wreck'));
     assert(!campaignAction(g,'harbour-wreck'));
   }
   for(const side of [first,first==='east'?'west':'east']){
     const id='harbour-'+side;
     go(g,point(HARBOUR_FIXTURES[id]));
     assert(campaignAction(g,id));
     assert(!campaignAction(g,id));
     g=deserialize(serialize(g));
     assert.equal(g.campaign.expedition.firstBeacon,first);
     assert.equal(!!regionObstacle(g,HARBOUR_BOOM),side===first);
   }
   go(g,LANDING);
   assert.equal(g.campaign.stage,HARBOUR_STAGE.clear);
   assert(g.cleared.has('harbour-wyrm'));
   g.direction=1;
   assert(move(g,0));
   assert.equal(g.campaign.zone,'village');
   assert.deepEqual(g.position,HOME_GATE);
   assert(!campaignAction(g,'elara',g.position));
   go(g,{x:9,y:7});
   g.direction=3;
   assert(campaignAction(g,'elara',residentApproach(g)));
   assert(!campaignAction(g,'elara',residentApproach(g)));
   g=deserialize(serialize(g));
   assert.equal(g.campaign.stage,HARBOUR_STAGE.complete);
   assert.equal(!!g.campaign.expedition.harbourWreck,first==='east');
   go(g,HOME_GATE);
   g.direction=1;
   assert(move(g,0));
   assert.deepEqual(g.position,LANDING);
   assert(deserialize(serialize(g)));
 }
});
test('A save cannot bypass the harbour boom, invent a first crew or skip the Wreckwyrm',()=>{
 const g=courtSave();
 assert(move(g,0));
 const s=JSON.parse(serialize(g));
 assert.equal(deserialize(JSON.stringify({...s,position:LANDING})),null);
 s.campaign.stage=HARBOUR_STAGE.lit;
 assert.equal(deserialize(JSON.stringify(s)),null);
 s.campaign.expedition.firstBeacon='north';
 assert.equal(deserialize(JSON.stringify(s)),null);
 s.campaign.expedition.firstBeacon='west';
 assert(deserialize(JSON.stringify(s)));
 s.campaign.stage=HARBOUR_STAGE.clear;
 assert.equal(deserialize(JSON.stringify(s)),null);
});

function supperSave(firstBeacon='west'){
 const g=courtSave();
 g.cleared.add('harbour-wyrm');
 Object.assign(g.campaign,{zone:'village',stage:HARBOUR_STAGE.complete});
 g.campaign.expedition.firstBeacon=firstBeacon;
 g.position={...FOUNTAIN_HATCH};
 g.direction=3;
 return deserialize(serialize(g));
}
test('Both pump calls lead to the air lock, a return past the pivot and a single homecoming',()=>{
 for(const first of ['east','west']){
   let g=supperSave(first);
   assert(move(g,0));
   assert.deepEqual(g.position,CISTERN_STAIR);
   assert.equal(g.campaign.stage,CISTERN_STAGE.arrived);
   assert(move(g,2));
   assert.deepEqual(g.position,FOUNTAIN_HATCH);
   g.direction=3;
   assert(move(g,0));
   go(g,PIVOT);
   assert(regionObstacle(g,{x:11,y:12}));
   assert(regionObstacle(g,{x:12,y:7}));
   assert(!beginBattle(g,regionOf(g).encounters.at(-1)));
   assert(campaignAction(g,'cistern-bridge'));
   assert(!campaignAction(g,'cistern-bridge'));
   assert(!move(g,1));
   g=deserialize(serialize(g));
   g.playTime+=BRIDGE_SECONDS+.01;
   assert(regionObstacle(g,{x:12,y:11}));
   assert(!regionObstacle(g,{x:11,y:12}));
   go(g,point(CISTERN_FIXTURES['cistern-book']));
   assert(campaignAction(g,'cistern-book'));
   assert(!campaignAction(g,'cistern-book'));
   if(first==='west'){
     go(g,point(CISTERN_FIXTURES['cistern-felt']));
     assert(campaignAction(g,'cistern-felt'));
     assert(!campaignAction(g,'cistern-felt'));
   }
   go(g,point(CISTERN_FIXTURES['cistern-pipes']));
   const {call,replies}=pipeSignal(first);
   for(const n of replies.filter(n=>call+n!==7))assert(!campaignAction(g,'pipe-'+n));
   assert(campaignAction(g,'pipe-'+(7-call)));
   assert(!campaignAction(g,'pipe-'+(7-call)));
   g=deserialize(serialize(g));
   assert.equal(g.campaign.stage,CISTERN_STAGE.answered);
   assert.equal(!!g.campaign.expedition.choirDamped,first==='west');
   go(g,PIVOT);
   assert(campaignAction(g,'cistern-bridge'));
   g.playTime+=BRIDGE_SECONDS+.01;
   go(g,point(CISTERN_FIXTURES['cistern-iva']));
   assert(g.cleared.has('cistern-choir'));
   assert(campaignAction(g,'cistern-iva'));
   assert(!campaignAction(g,'cistern-iva'));
   go(g,CISTERN_STAIR);
   g.direction=1;
   assert(move(g,0));
   g=deserialize(serialize(g));
   assert.equal(g.campaign.stage,CISTERN_STAGE.rescued);
   go(g,{x:9,y:7});
   g.direction=3;
   assert(campaignAction(g,'elara',residentApproach(g)));
   assert(!campaignAction(g,'elara',residentApproach(g)));
   assert.equal(deserialize(serialize(g)).campaign.stage,CISTERN_STAGE.complete);
 }
});
test('Retreat cannot strand the party and invalid water or gate saves are rejected',()=>{
 const g=supperSave();
 assert(move(g,0));
 go(g,PIVOT);
 assert(campaignAction(g,'cistern-bridge'));
 g.playTime+=1;
 assert(beginBattle(g,regionOf(g).encounters[1]));
 retreat(g);
 assert.deepEqual(g.position,CISTERN_STAIR);
 go(g,{x:12,y:16});
 assert(campaignAction(g,'cistern-recall'));
 g.playTime+=1;
 go(g,PIVOT);
 for(const position of [{x:13,y:12},{x:12,y:6}]){
   assert.equal(deserialize(JSON.stringify({...JSON.parse(serialize(g)),position})),null);
 }
 const save=JSON.parse(serialize(g));
 save.campaign.stage=CISTERN_STAGE.answered;
 assert.equal(deserialize(JSON.stringify(save)),null);
});
test('Banked XP from the former level cap raises stats without healing when a save is loaded',()=>{
 const g=supperSave();
 g.campaign.xp=1500;
 const loaded=deserialize(serialize(g));
 assert.equal(loaded.campaign.level,22);
 assert.equal(loaded.campaign.xp,35);
 assert.deepEqual(loaded.heroes.map(h=>[h.hp,h.mp]),g.heroes.map(h=>[h.hp,h.mp]));
 assert.equal(deserialize(serialize(loaded)).campaign.level,22);
});

test('Atlas shows known connections and keeps future Greyhaven exits hidden',()=>{
 const g=setupCampaign(createGame());
 assert.deepEqual(chartRoutes(g,'village').map(p=>p.to),['road']);
 const c=g.campaign;
 c.stage=HARBOUR_STAGE.complete;
 c.visited=Object.keys(REGION_WORLDS);
 for(const zone of c.visited){
   const routes=chartRoutes(g,zone);
   assert(routes.length>0,zone);
   assert.equal(new Set(routes.map(p=>p.to)).size,routes.length);
 }
 assert(chartRoutes(g,'village').some(p=>p.to==='cistern'));
 assert.equal(chartRoutes(g,'cistern')[0].to,'village');
});

test('Each kiln mouth faces open floor and casts its own pool of light',()=>{
  const {kiln,heat}=regionGeometry('glassworks');
  assert.equal(KILN_MOUTHS.length,8);
  const stride=6*8;
  assert.equal(kiln.length,8*stride);
  assert.equal(heat.length,8*stride);
  KILN_MOUTHS.forEach(({x,y,side},i)=>{
    const start=i*stride;
    assert.equal(regionWall('glassworks',Math.round(x),Math.round(y+side*.6)),false);
    assert.ok(Math.abs((kiln[start]+kiln[start+8])/2-x*CELL)<1e-5);
    assert.ok(Math.abs(kiln[start+2]-y*CELL-side*.24)<1e-5);
    assert.ok((heat[start+18]-kiln[start+2])*side>0);
  });
});

test('Suspended lamps and lock frames occupy open cells',()=>{
  for(const [zone,lamps] of [['warehouse',FREIGHT_LAMPS],['annealing',WING_LAMPS]]){
    for(const [x,h,y] of lamps){
      assert.ok(h>2);
      assert.ok(!regionWall(zone,Math.round(x),Math.round(y)),zone+' '+x+','+y);
    }
  }
  for(const [x,y] of LOCK_FRAMES)assert.ok(!regionWall('lockworks',x,y),x+','+y);
});
