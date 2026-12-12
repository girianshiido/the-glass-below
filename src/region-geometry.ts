import {KILNS,KILN_MOUTHS,WING_LAMPS,FREIGHT_LAMPS,LOCK_FRAMES} from './scene-lights.ts';
import {PIVOT,CISTERN_FIXTURES,FOUNTAIN_HATCH,inBasin} from './cistern-world.ts';
import {BEACON_OFFSET,HARBOUR,HARBOUR_FIXTURES,HOME_GATE} from './harbour-world.ts';
import {ASSIZE_ENTRY,ASSIZE_FIXTURES,assizeTerrace} from './assize-world.ts';
import {WEST_ENTRY,WEST_FIXTURES,WEST_FLOOD_GATE} from './west-weir.ts';
import {SKY_DOME,SKY_ENTRY,SKY_FIXTURES,observatoryTerrace} from './observatory-world.ts';
import {MINT_ENTRY,MINT_FIXTURES} from './mint-world.ts';
import {CAPITAL_COURT,CAPITAL_FIXTURES,capitalCovered} from './capital-world.ts';
import {EXPEDITION_FIXTURES,FLOATING_WALKWAY,BELL_BARRIER,ANNEALING_DOOR,SERVICE_DOOR} from './expedition-world.ts';
import {isFloatingWalkway} from './expedition-state.ts';
import {BELL_STEPS,LOCK_STAIRS,SLUICE_WHEEL,TIDE_GATE,COASTAL_GATE,COASTAL_SHORE_Y,COASTAL_BRIDGE_TILES,ROAD_TO_ESTUARY,ESTUARY_LINK} from './estuary-world.ts';
import {REGION_WORLDS,regionWall,VILLAGE_DETAILS,trailCoverage,regionOffset,regionRotation} from './region-world.ts';
import {insideRiverArchive,RIVER_GATE,RIVER_FERRY,SALTREACH_FERRY,RIVER_LEVER,RIVER_REGISTER,RIVER_LAMPS} from './river-world.ts';
import {ARCHIVE_LANDING,PILINGS_DOCK,PILINGS_GATE,PILINGS_FIXTURES,PILINGS_LAMPS,insidePilingsStation} from './pilings-world.ts';
import {PILINGS_LOCK,WICKGLASS_DOCK,WICKGLASS_ENTRIES,WICKGLASS_FIXTURES,WICKGLASS_LAMPS,WICKGLASS_MERRIN,insideWickglassFoundry} from './wickglass-world.ts';
import {MERIDIAN_FIXTURES,MERIDIAN_LAMPS,MERIDIAN_LIFT,MERIDIAN_THRESHOLD,WICKGLASS_LIFT,insideMeridian} from './meridian-world.ts';
import {ARCHIVE_EXIT,ARCHIVE_FIXTURES,ARCHIVE_LAMPS,GREYHAVEN_ARCHIVE,MERIDIAN_TRAIL} from './root-archive.ts';
import {DIRECTIONS} from './world.ts';
import type {Zone} from './campaign.ts';
export type Vec=[number,number,number];
export const CELL=2.6;
export type Material='stone'|'floor'|'cobble'|'wood'|'plaster'|'roof'|'grass'|'path'|'leaf'|'metal'|'glass'|'water'|'mountain'|'shadow'|'coolglass'|'ember'|'fieldstone'|'brick'|'cutstone'|'cliff'|'sea'|'mirror'|'crystal'|'awning'|'spruce'|'fern'|'kiln'|'heat';
export const COLORS:Record<Material,Vec>={kiln:[1,1,1],heat:[1,1,1],spruce:[.265,.445,.37],fern:[.44,.52,.25],crystal:[.49,.97,1],awning:[.57,.14,.085],mirror:[.49,.72,.76],sea:[.28,.54,.58],cliff:[.59,.66,.63],cutstone:[.87,.88,.8],fieldstone:[1,.97,.88],brick:[1.3,.78,.55],ember:[1,.55,.17],coolglass:[.2,.78,.81],shadow:[.03,.06,.05],cobble:[.86,.9,.84],stone:[.66,.72,.7],floor:[.73,.77,.72],wood:[.95,.9,.84],plaster:[1,1,1],roof:[.9,1,.98],grass:[.31,.48,.34],path:[1,1,1],leaf:[.18,.34,.28],metal:[.47,.35,.22],glass:[1,.94,.86],water:[.35,.63,.7],mountain:[.3,.42,.46]};
export function quad(out:number[],a:Vec,b:Vec,c:Vec,d:Vec,n:Vec,uv=[0,0,1,1]){const[u0,v0,u1,v1]=uv;for(const[p,u,v]of [[a,u0,v0],[b,u1,v0],[c,u1,v1],[a,u0,v0],[c,u1,v1],[d,u0,v1]]as [Vec,number,number][])out.push(...p,...n,u,v);}
export function box(out:number[],x:number,y:number,z:number,w:number,h:number,d:number){const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h;quad(out,[a,y,c],[b,y,c],[b,t,c],[a,t,c],[0,0,-1],[0,0,w/2.6,h/2.6]);quad(out,[b,y,e],[a,y,e],[a,t,e],[b,t,e],[0,0,1],[0,0,w/2.6,h/2.6]);quad(out,[a,y,e],[a,y,c],[a,t,c],[a,t,e],[-1,0,0],[0,0,d/2.6,h/2.6]);quad(out,[b,y,c],[b,y,e],[b,t,e],[b,t,c],[1,0,0],[0,0,d/2.6,h/2.6]);quad(out,[a,t,c],[b,t,c],[b,t,e],[a,t,e],[0,1,0]);}
export function cone(out:number[],x:number,z:number,y:number,r:number,h:number,sides=10){for(let k=0;k<sides;k++){const a=k*Math.PI*2/sides,b=(k+1)*Math.PI*2/sides;quad(out,[x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],[x,y+h,z],[x,y+h,z],[Math.cos((a+b)/2),r/h,Math.sin((a+b)/2)]);}}
export function cylinder(out:number[],x:number,z:number,y:number,r:number,h:number,sides=20){for(let k=0;k<sides;k++){const a=k*Math.PI*2/sides,b=(k+1)*Math.PI*2/sides,p:Vec=[x+Math.cos(a)*r,y,z+Math.sin(a)*r],q:Vec=[x+Math.cos(b)*r,y,z+Math.sin(b)*r];quad(out,p,q,[q[0],y+h,q[2]],[p[0],y+h,p[2]],[Math.cos((a+b)/2),0,Math.sin((a+b)/2)],[k/sides,0,(k+1)/sides,h]);quad(out,[x,y+h,z],[p[0],y+h,p[2]],[q[0],y+h,q[2]],[x,y+h,z],[0,1,0]);}}
function ring(out:number[],x:number,z:number,y:number,r:number,inside:number,h:number){for(let k=0;k<24;k++){const a=k*Math.PI/12,b=(k+1)*Math.PI/12,p=(angle:number,radius:number,top:number):Vec=>[x+Math.cos(angle)*radius,top,z+Math.sin(angle)*radius];quad(out,p(a,r,y),p(b,r,y),p(b,r,y+h),p(a,r,y+h),[Math.cos(a),0,Math.sin(a)]);quad(out,p(b,inside,y),p(a,inside,y),p(a,inside,y+h),p(b,inside,y+h),[-Math.cos(a),0,-Math.sin(a)]);quad(out,p(a,inside,y+h),p(a,r,y+h),p(b,r,y+h),p(b,inside,y+h),[0,1,0]);}}
function fountain(stone:number[],water:number[]){const x=10*CELL,z=8*CELL;cylinder(stone,x,z,.01,1.22,.12);cylinder(stone,x,z,.13,1.12,.08);ring(stone,x,z,.2,1.06,.85,.34);ring(stone,x,z,.52,1.13,.82,.12);cylinder(water,x,z,.42,.84,.012,32);cylinder(stone,x,z,.2,.23,.86);cylinder(stone,x,z,.88,.35,.12);cone(stone,x,z,1.03,.61,-.2,24);ring(stone,x,z,1.02,.62,.53,.13);cylinder(water,x,z,1.1,.53,.01,28);cylinder(stone,x,z,1.1,.1,.3);for(let j=0;j<6;j++){const angle=j*Math.PI/3;for(let k=0;k<16;k++){const t=k/16,u=(k+1)/16;const point=(v:number):Vec=>[x+Math.cos(angle)*(.14+v*.64),1.37+.56*Math.sin(v*Math.PI)-v*.94,z+Math.sin(angle)*(.14+v*.64)],a=point(t),b=point(u);quad(water,[a[0]-.018,a[1],a[2]],[a[0]+.018,a[1],a[2]],[b[0]+.018,b[1],b[2]],[b[0]-.018,b[1],b[2]],[0,1,0]);quad(water,[a[0],a[1],a[2]-.018],[a[0],a[1],a[2]+.018],[b[0],b[1],b[2]+.018],[b[0],b[1],b[2]-.018],[1,0,0]);}}}
function hangingEmblem(wood:number[],metal:number[],x:number,z:number,shop:boolean){box(metal,x,2.65,z-.25,.08,.08,.7);for(const side of [-1,1])box(metal,x+side*.24,2.19,z,.035,.45,.035);const points=[[-.45,.3],[.36,.35],[.49,.1],[.38,-.32],[.06,-.41],[-.4,-.28],[-.5,.07]];for(let k=0;k<points.length;k++){const a=points[k],b=points[(k+1)%points.length];quad(wood,[x,1.97,z],[x+a[0],1.97+a[1],z],[x+b[0],1.97+b[1],z],[x,1.97,z],[0,0,1]);}if(shop){box(metal,x,1.73,z+.03,.055,.48,.04);box(metal,x,1.86,z+.04,.3,.05,.045);cone(metal,x,z+.04,2.21,.07,.1,4);}else{box(metal,x-.04,1.77,z+.03,.26,.31,.035);for(const dy of [0,.2])box(metal,x+.17,1.8+dy,z+.04,.15,.04,.04);box(metal,x+.23,1.8,z+.04,.04,.24,.04);}}
function pine(leaves:number[],spruce:number[],trunk:number[],shadows:number[],x:number,z:number,h:number,seed:number){
  const radius=h*(.253+.043*Math.sin(seed*17));
  box(trunk,x,0,z,.24,h*.81,.27);
  for(let j=0;j<6;j++){
    const y=h*(.16+.135*j),r=radius*(1-.145*j);
    const start=seed+j*2.4;
    for(let k=0;k<6;k++){
      const a=start+k*Math.PI/3;
      const length=r*(.84+.16*Math.sin(seed+7*j+4*k));
      const p=(angle:number,d:number,v:number):Vec=>[x+Math.cos(angle)*d,v,z+Math.sin(angle)*d];
      const tip=p(a,length,y-.21+.19*Math.sin(5*a)),root=p(a,0,y+h*(j===5?.26:.205));
      for(const s of [-1,1]){
        const edge=p(a+s*.74,r*.62,y+.19),mid=p(a,length*.54,y+h*.103);
        quad((seed+j+k)%4===0?spruce:leaves,tip,edge,root,mid,[Math.cos(a+s*.32),.25+.13*Math.cos(a*4),Math.sin(a+s*.32)]);
      }
    }
  }
  for(let i=0;i<9;i++){
    const a=2*Math.PI*i/9,b=a+2*Math.PI/9;
    quad(shadows,[x,.012,z],[x+radius*Math.cos(a),.012,z+radius*Math.sin(a)],
      [x+radius*Math.cos(b),.012,z+radius*Math.sin(b)],[x,.012,z],[0,1,0]);
  }
}

export function forestTrees(){const trees:{x:number;z:number;height:number;radius:number;seed:number}[]=[],map=REGION_WORLDS.road.map,tiles=map.flatMap((row,y)=>[...row].flatMap((c,x)=>c==='.'?[{x:x*CELL,z:y*CELL}]:[]));for(let y=-3;y<map.length+3;y++)for(let x=1;x<map[0].length+3;x++){if(!regionWall('road',x,y)||x>23&&Math.abs(y-6)<2)continue;const tx=x*CELL+Math.sin(x*73+y*19)*.65,tz=y*CELL+Math.sin(y*17+x)*.65,h=6.4+2*Math.sin(x*5+y*8),radius=h*.29*1.03;if(tz<COASTAL_SHORE_Y*CELL+radius+.26)continue;if(tiles.some(p=>Math.hypot(Math.max(0,Math.abs(tx-p.x)-CELL/2),Math.max(0,Math.abs(tz-p.z)-CELL/2))<radius+.45))continue;trees.push({x:tx,z:tz,height:h,radius,seed:x*31+y*7});}return trees;}
export function regionGeometry(zone:Zone){const w=REGION_WORLDS[zone],groups={}as Record<Material,number[]>;for(const k of Object.keys(COLORS)as Material[])groups[k]=[];const {stone,floor,cobble,wood,plaster,roof,grass,path,leaf,metal,glass,water,mountain,shadow,coolglass,ember,fieldstone,brick,cutstone}=groups;
 const width=w.map[0].length,height=w.map.length;
 if(zone==='village'){
  const edgeX=regionOffset('road').x*CELL;
  const edgeZ=(regionOffset('road').y+COASTAL_SHORE_Y)*CELL;
  quad(grass,[-90,-.07,-90],[edgeX,-.07,-90],[edgeX,-.07,150],[-90,-.07,150],[0,1,0],[0,0,15,30]);
  quad(groups.cliff,[edgeX,-1.8,-90],[edgeX,-1.8,edgeZ],[edgeX,-.07,edgeZ],[edgeX,-.07,-90],[1,0,0],[0,0,34,.7]);
  quad(grass,[edgeX,-.07,edgeZ],[150,-.07,edgeZ],[150,-.07,150],[edgeX,-.07,150],[0,1,0],[0,0,13,20]);for(let k=0;k<26;k++){const a=k*Math.PI*2/26,r=150+10*Math.sin(k*9);cone(mountain,20*CELL+Math.cos(a)*r,8*CELL+Math.sin(a)*r,-4,23+9*Math.sin(k*4),25+12*Math.sin(k*7),6);}}
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const l=(x-.5)*CELL,r=(x+.5)*CELL,t=(y-.5)*CELL,b=(y+.5)*CELL;
  const walkable=!regionWall(zone,x,y);
  if(zone==='cistern'&&inBasin({x,y})){
    quad(stone,[l,w.ceiling,b],[r,w.ceiling,b],[r,w.ceiling,t],[l,w.ceiling,t],[0,-1,0]);
    continue;
  }
  const riverBank=zone==='river'&&!insideRiverArchive({x,y});
  const pilingsBank=zone==='pilings'&&!insidePilingsStation({x,y});
  const wickglassBank=zone==='wickglass'&&!insideWickglassFoundry({x,y});
  const meridianTerrace=zone==='meridian'&&!insideMeridian({x,y});
  const capitalStreet=zone==='capital'&&!capitalCovered({x,y});
  const terrace=zone==='observatory'&&observatoryTerrace({x,y})||zone==='assize'&&assizeTerrace({x,y});
  const indoors=zone==='harbour'&&y<6||!w.outdoor||(zone==='observatory'||zone==='assize')&&!terrace||zone==='capital'&&!capitalStreet||zone==='river'&&!riverBank||zone==='pilings'&&!pilingsBank||zone==='wickglass'&&!wickglassBank||zone==='meridian'&&!meridianTerrace;
  const glassworksHall=zone==='glassworks'&&x>0&&x<width-1&&y>0&&y<height-1;
  // A blocked furnace or pillar tile still has a ceiling above it.
  if(indoors&&(walkable||glassworksHall))quad(stone,[l,w.ceiling,b],[r,w.ceiling,b],[r,w.ceiling,t],[l,w.ceiling,t],[0,-1,0]);
  if(!walkable&&!(zone==='village'&&VILLAGE_DETAILS.some(([px,py])=>px===x&&py===y)))continue;
  const ground=zone==='harbour'?(y<=9?cobble:wood):terrace?cutstone:capitalStreet?cobble:meridianTerrace?cutstone:pilingsBank||wickglassBank?(x<4?wood:cobble):riverBank?(y===RIVER_FERRY.y&&x<5?wood:cobble):zone==='road'?path:zone==='village'?cobble:zone==='estuary'?(x>=21&&y>=9?wood:cobble):floor;if(zone!=='road'&&!(zone==='village'&&x===20&&y===8)&&!(zone==='estuary'&&(x===ESTUARY_LINK.x&&y===ESTUARY_LINK.y||isFloatingWalkway({x,y}))))quad(ground,[l,0,t],[r,0,t],[r,0,b],[l,0,b],[0,1,0]);
  if(terrace){
    if(regionWall(zone,x-1,y))box(fieldstone,l,0,y*CELL,.25,.78,CELL);
    if(regionWall(zone,x+1,y))box(fieldstone,r,0,y*CELL,.25,.78,CELL);
    if(regionWall(zone,x,y-1))box(fieldstone,x*CELL,0,t,CELL,.78,.25);
    if(regionWall(zone,x,y+1))box(fieldstone,x*CELL,0,b,CELL,.78,.25);
  }
  if(indoors){for(const[dx,dy]of [[0,-1],[0,1],[-1,0],[1,0]]){
   if(!regionWall(zone,x+dx,y+dy))continue;
   const edgeDoor=w.passages.find(p=>{
     if(p.exitDirection===undefined||p.x!==x||p.y!==y)return false;
     const [outX,outY]=DIRECTIONS[p.exitDirection];
     return dx===outX&&dy===outY;
   });
   if(edgeDoor)continue; // The paired room begins on the other side of this edge.

   // Glassworks machinery is freestanding; only the exterior boundary has walls.
   if(zone==='glassworks'&&x+dx>0&&y+dy>0&&x+dx<width-1&&y+dy<height-1)continue;
   if(dx===-1)quad(stone,[l,0,b],[l,0,t],[l,w.ceiling,t],[l,w.ceiling,b],[1,0,0],[0,0,1,w.ceiling/2.6]);if(dx===1)quad(stone,[r,0,t],[r,0,b],[r,w.ceiling,b],[r,w.ceiling,t],[-1,0,0],[0,0,1,w.ceiling/2.6]);if(dy===-1)quad(stone,[l,0,t],[r,0,t],[r,w.ceiling,t],[l,w.ceiling,t],[0,0,1],[0,0,1,w.ceiling/2.6]);if(dy===1)quad(stone,[r,0,b],[l,0,b],[l,w.ceiling,b],[r,w.ceiling,b],[0,0,-1],[0,0,1,w.ceiling/2.6]);
  }}
 }
 if(zone==='village'||zone==='estuary'||zone==='wickglass'||zone==='capital'){
  for(const b of w.buildings){const x=(b.x+(b.w-1)/2)*CELL,z=(b.y+(b.d-1)/2)*CELL,bw=b.w*CELL,bd=b.d*CELL;box(fieldstone,x,0,z,bw,.45,bd);box(zone==='capital'?fieldstone:plaster,x,.45,z,bw,b.h-.45,bd);
   // Pitched roofs with timber ridges and triangular gables.
   const a=x-bw/2-.4,c=x+bw/2+.4,n=z-bd/2-.4,s=z+bd/2+.4,h=b.h,top=h+b.roof;
   quad(roof,[a,h,n],[c,h,n],[c,top,z],[a,top,z],[0,.7,-.7],[0,0,b.w,2]);quad(roof,[c,h,s],[a,h,s],[a,top,z],[c,top,z],[0,.7,.7],[0,0,b.w,2]);quad(plaster,[a,h,s],[a,h,n],[a,top,z],[a,top,z],[-1,0,0]);quad(plaster,[c,h,n],[c,h,s],[c,top,z],[c,top,z],[1,0,0]);box(wood,x,top-.08,z,bw+.9,.18,.2);
   for(const side of [-1,1]){const edge=z+side*(bd/2+.035);box(wood,x,.55,edge,bw,.16,.13);box(wood,x,b.h-.2,edge,bw,.2,.13);for(let j=0;j<=b.w;j++)box(wood,x-bw/2+j*CELL,.4,edge,.17,b.h-.3,.15);for(let j=0;j<b.w;j++){if(j===Math.floor(b.w/2))continue;const wx=x-bw/2+(j+.5)*CELL;box(wood,wx,1.4,edge+side*.06,1.12,1.35,.1);box(glass,wx,1.5,edge+side*.13,.88,1.1,.04);box(wood,wx,1.5,edge+side*.17,.055,1.1,.05);box(wood,wx,2.02,edge+side*.17,.9,.06,.05);for(const slope of [-1,1])for(let k=-2;k<=2;k++){const line=k*.3,v1=(-.43-line)/slope,v2=(.43-line)/slope,a=Math.max(-.52,Math.min(v1,v2)),b=Math.min(.52,Math.max(v1,v2));if(b<=a)continue;const x1=wx+slope*a+line,x2=wx+slope*b+line;if(Math.abs(x1-wx)>.46||Math.abs(x2-wx)>.46)continue;const zz=edge+side*.18;quad(metal,[x1-.009,2.05+a,zz],[x1+.009,2.05+a,zz],[x2+.009,2.05+b,zz],[x2-.009,2.05+b,zz],[0,0,side]);}}
    box(wood,x,.03,edge+side*.08,1.35,2.35,.12);box(metal,x+.44,1,edge+side*.16,.09,.15,.05);box(fieldstone,x,0,edge+side*.4,1.8,.16,.8);
   }for(const side of [-1,1]){const edge=x+side*(bw/2+.045);box(wood,edge,.5,z,.16,.15,bd);box(wood,edge,b.h-.2,z,.16,.18,bd);for(let j=0;j<=b.d;j++)box(wood,edge,.45,z-bd/2+j*CELL,.16,b.h-.45,.18);for(const sz of [-1,1]){box(wood,edge+side*.035,1.35,z+sz*bd*.24,.08,1.4,1.15);box(glass,edge+side*.09,1.5,z+sz*bd*.24,.035,1.1,.88);box(wood,edge+side*.13,1.5,z+sz*bd*.24,.04,1.1,.055);}}
   const chx=x+bw*.33,chz=z-bd*.24,ch=b.roof+1;for(const side of [-1,1]){box(brick,chx+side*.3,b.h,chz,.18,ch,.8);box(brick,chx,b.h,chz+side*.3,.45,ch,.18);box(brick,chx+side*.35,b.h+ch-.08,chz,.24,.18,1);box(brick,chx,b.h+ch-.08,chz+side*.35,.5,.18,.24);}box(wood,chx,b.h+ch-.25,chz,.42,.02,.42);quad(shadow,[x-bw/2,.012,z+bd/2],[x+bw/2,.012,z+bd/2],[x+bw/2+2,.012,z+bd/2+3],[x-bw/2+2,.012,z+bd/2+3],[0,1,0]);
  }
 }
 if(zone==='village'){
  // Continuous enclosure with coping and buttresses. The gate is the only interruption.
  const maxX=(width-1)*CELL,maxZ=(height-1)*CELL,gz=8*CELL;
  for(const z of [0,maxZ]){box(fieldstone,maxX/2,0,z,maxX+.65,2.05,.62);box(fieldstone,maxX/2,2.05,z,maxX+.85,.18,.86);}
  box(fieldstone,0,0,maxZ/2,.62,2.05,maxZ);box(fieldstone,0,2.05,maxZ/2,.86,.18,maxZ);
  for(const[a,b]of [[0,gz-CELL/2],[gz+CELL/2,maxZ]]){box(fieldstone,maxX,0,(a+b)/2,.62,2.05,b-a);box(fieldstone,maxX,2.05,(a+b)/2,.86,.18,b-a);}
  for(const x of [0,maxX])for(const z of [0,maxZ])cylinder(fieldstone,x,z,0,.54,2.35,10);
  for(const side of [-1,1]){const z=gz+side*(CELL/2+.2);box(fieldstone,maxX,0,z,1,3.35,.7);box(fieldstone,maxX,3.35,z,1.12,.18,.86);}box(wood,maxX,3.25,gz,.45,.3,3.8);
  fountain(cutstone,water);
  dressSquare(groups);
  const grate=FOUNTAIN_HATCH.x*CELL,lip=FOUNTAIN_HATCH.y*CELL-.64;
  box(wood,grate,.011,lip,1.52,.04,1.18);
  for(const s of [-1,1])box(metal,grate+s*.6,.051,lip,.085,.028,1.18);
  box(metal,grate,.051,lip+.37,.36,.065,.09);
  const carriageX=HOME_GATE.x*CELL;
  for(const side of [-1,1]){
    box(wood,carriageX+side*.56,0,maxZ-.35,1.1,2.38,.22);
    box(cutstone,carriageX+side*1.22,0,maxZ-.35,.25,2.68,.64);
    for(const y of [.35,1.84])box(metal,carriageX+side*.56,y,maxZ-.5,1.08,.1,.09);
  }
  box(cutstone,carriageX,2.39,maxZ-.35,2.95,.32,.78);
  box(ember,carriageX,2.54,maxZ-.78,.22,.34,.19);
  const ax=GREYHAVEN_ARCHIVE.x*CELL,az=(GREYHAVEN_ARCHIVE.y-.5)*CELL;
  for(const off of [-.79,.79])box(cutstone,ax+off,0,az+.18,.22,2.38,.36);
  box(cutstone,ax,2.27,az+.19,1.81,.28,.48);
  box(fieldstone,ax,.005,az+.53,1.72,.1,.76);
  for(const tx of [8,12]){const x=tx*CELL,z=8*CELL;ring(fieldstone,x,z,.02,.71,.56,.36);cylinder(grass,x,z,.06,.56,.12);for(let j=0;j<7;j++){const a=j*Math.PI*2/7,cx=x+Math.cos(a)*.31,cz=z+Math.sin(a)*.31;for(let k=0;k<10;k++){const u=k*Math.PI/5,v=(k+1)*Math.PI/5;quad(leaf,[cx+Math.cos(u)*.25,.25,cz+Math.sin(u)*.25],[cx+Math.cos(v)*.25,.25,cz+Math.sin(v)*.25],[cx+Math.cos(v)*.19,.68+j%3*.07,cz+Math.sin(v)*.19],[cx+Math.cos(u)*.19,.68+j%3*.07,cz+Math.sin(u)*.19],[Math.cos(u),.5,Math.sin(u)]);quad(leaf,[cx,.88,cz],[cx+Math.cos(u)*.19,.68+j%3*.07,cz+Math.sin(u)*.19],[cx+Math.cos(v)*.19,.68+j%3*.07,cz+Math.sin(v)*.19],[cx,.88,cz],[0,1,0]);}}}
  for(const tx of [7,13]){const x=tx*CELL,z=9*CELL;for(let j=0;j<3;j++)box(wood,x,.48,z+(j-1)*.18,1.9,.1,.15);box(wood,x,.85,z+.33,1.9,.35,.09);for(const side of [-1,1]){box(metal,x+side*.72,.02,z,.1,.5,.55);box(metal,x+side*.72,.48,z+.33,.08,.8,.08);}}

  for(const b of w.buildings){const cx=(b.x+(b.w-1)/2)*CELL,cz=(b.y+(b.d-1)/2)*CELL,bw=b.w*CELL,bd=b.d*CELL;
   if(b.kind!=='tower')for(const side of [-1,1]){const fz=cz+side*(bd*.5+.06);box(wood,cx,2.95,fz,bw,.2,.18);for(const edge of [-1,1]){const wx=cx+edge*CELL;box(wood,wx,3.25,fz+side*.04,1.18,1.15,.1);box(glass,wx,3.35,fz+side*.1,.92,.92,.045);box(wood,wx,3.22,fz+side*.12,1.35,.12,.34);}
    const fx=cx+side*(bw*.5+.06);box(wood,fx,2.95,cz,.18,.2,bd);for(const edge of [-1,1]){const wz=cz+edge*bd*.24;box(wood,fx+side*.04,3.25,wz,.1,1.15,1.18);box(glass,fx+side*.1,3.35,wz,.045,.92,.92);}}
   // Raised lintels, carved corbels, window sills and shutters cast real geometric shadows.
   const front=cz+bd/2+.08;for(const side of [-1,1]){box(fieldstone,cx+side*.78,0,front,.2,2.45,.32);box(fieldstone,cx+side*.78,2.2,front,.36,.2,.42);}box(fieldstone,cx,2.4,front,1.9,.23,.45);
   for(const side of [-1,1]){const wx=cx+side*CELL;box(wood,wx,1.34,front,1.4,.12,.45);for(const edge of [-1,1])box(wood,wx+edge*.65,1.4,front,.24,1.25,.16);}

   if(b.kind==='inn'||b.kind==='shop'){hangingEmblem(wood,metal,cx+1.85,front+.48,b.kind==='shop');box(metal,cx-1.1,2.45,front+.2,.06,.06,.5);box(ember,cx-1.1,1.99,front+.42,.21,.32,.21);for(const side of [-1,1]){box(metal,cx-1.1+side*.14,1.94,front+.42,.035,.44,.3);box(metal,cx-1.1,1.94,front+.42+side*.14,.3,.44,.035);}cone(metal,cx-1.1,front+.42,2.35,.24,.19,6);}
   cylinder(wood,cx-bw*.5+.4,cz+bd*.5+.26,0,.32,.67,12);for(const y of [.12,.53])ring(metal,cx-bw*.5+.4,cz+bd*.5+.26,y,.34,.3,.05);
  }
 }
 if(zone==='road'){
  const coastZ=COASTAL_SHORE_Y*CELL;
  quad(path,[-CELL/2,0,coastZ],[(width-.5)*CELL,0,coastZ],[(width-.5)*CELL,0,(height-.5)*CELL],[-CELL/2,0,(height-.5)*CELL],[0,1,0],[0,COASTAL_SHORE_Y+.5,width,height]);
  quad(groups.cliff,[0,-1.8,coastZ],[(width-.5)*CELL,-1.8,coastZ],[(width-.5)*CELL,0,coastZ],[0,0,coastZ],[0,0,-1],[0,0,width,.7]);
  for(const t of forestTrees())pine(leaf,groups.spruce,wood,shadow,t.x,t.z,t.height,t.seed);
  for(let y=COASTAL_SHORE_Y+.2;y<height;y+=.21)for(let x=0;x<width;x+=.23){const tx=x+.045*Math.sin(y*57+x*9),tz=y+.045*Math.sin(x*31),cover=trailCoverage(tx,tz);if(cover<.03||cover>.36)continue;const px=tx*CELL,pz=tz*CELL,h=.12+.14*(.5+.5*Math.sin(x*53+y*19));for(let k=0;k<7;k++){
    const a=k*2.4+x*19,s=Math.sin(a),c=Math.cos(a),r=h*(.67+.27*Math.cos(k*11+x));
    const top:Vec=[px+s*r,r,pz+c*r];
    quad(k%3?groups.fern:leaf,[px-.042*c,.01,pz+.042*s],[px+.042*c,.01,pz-.042*s],top,top,[s,.54,c]);
  }}
  coastalBridge(groups);
  coastalTollgate(groups);
  // The glassworks is visible at the end of the forest, well before the entrance.
  const ex=26*CELL,ez=6*CELL;box(stone,ex,0,ez,8,7.4,15);box(roof,ex,7.4,ez,8.8,.45,16);for(const z of [-5,5]){box(metal,ex+1,7.7,ez+z,1.5,8,1.5);for(let k=0;k<3;k++)box(metal,ex+1,9+k*2,ez+z,1.7,.16,1.7);}box(wood,24*CELL+.12,0,ez,.1,3.2,2.3);for(const z of [-4,4])box(glass,24.43*CELL,3.9,ez+z,.05,2.3,2.1);
 }
 if(zone==='glassworks'){
  for(const door of [ANNEALING_DOOR,SERVICE_DOOR]){
    const x=(door.x-.5)*CELL,z=door.y*CELL;
    const lintel=3.1;
    for(const side of [-1,1]){
      box(cutstone,x,0,z+side*1.18,.37,lintel,.24);
      box(fieldstone,x,.02,z+side*1.19,.47,.22,.3);
    }
    box(cutstone,x,lintel,z,.43,.24,CELL);
    box(stone,x,lintel+.24,z,.2,w.ceiling-lintel-.24,CELL);
    box(fieldstone,x,.005,z,.37,.025,CELL);
  }

  furnaceHall(groups);
  for(const x of [4,9,14,19]){box(metal,x*CELL,5.9,9*CELL,.22,.25,18*CELL);for(const z of [0,18]){box(wood,x*CELL,2.4,z*CELL+(z===0?.04:-.04),3,3.2,.08);box(coolglass,x*CELL,2.6,z*CELL+(z===0?.1:-.1),2.7,2.85,.04);box(metal,x*CELL,2.6,z*CELL+(z===0?.15:-.15),.13,2.85,.06);}}
 }
 if(zone==='crypts'){
  // Structural pillars frame the large chamber without partitioning it into corridors.
  for(const[x,y]of [[11,10],[15,10],[11,12],[15,12]]){box(stone,x*CELL-.9,0,y*CELL-.9,.48,w.ceiling,.48);box(metal,x*CELL-.9,3.8,y*CELL-.9,.7,.25,.7);}
 }
 if(zone==='estuary')estuaryArchitecture(groups);
 if(zone==='lockworks')lockworksArchitecture(groups);
 if(zone==='annealing')annealingArchitecture(groups);
 if(zone==='warehouse')warehouseArchitecture(groups);
 if(zone==='river')riverArchitecture(groups);
 if(zone==='pilings')pilingsArchitecture(groups);
 if(zone==='wickglass')wickglassArchitecture(groups);
 if(zone==='meridian')meridianArchitecture(groups);
 if(zone==='rootarchive')rootArchiveArchitecture(groups);
 if(zone==='capital')capitalArchitecture(groups);
 if(zone==='mint')mintArchitecture(groups);
 if(zone==='observatory')observatoryArchitecture(groups);
 if(zone==='westweir')westArchitecture(groups);
 if(zone==='assize')assizeArchitecture(groups);
 if(zone==='harbour')harbourArchitecture(groups);
 if(zone==='cistern')cisternArchitecture(groups);
 // Physical lintels and stair treads distinguish exits from blank walls.
 for(const p of w.passages){if(p.exitDirection!==undefined||p.id==='pine-gate'||p.id==='village-return'||p.id==='bell-shortcut'||p.id==='coastal-crossing'||p.id==='estuary-return')continue;const x=p.id==='crypt-return'?.28*CELL:p.x*CELL,z=p.y*CELL,stair=p.id.includes('stairs')||p.id==='crypt-return',alongX=p.id==='crypt-return'||p.id==='warehouse-walkway'||p.id==='lock-culvert'||p.id==='warehouse-culvert'||p.x===0||p.x===width-1;
  for(const side of [-1,1])box(stone,x+(alongX?0:side*1.15),0,z+(alongX?side*1.15:0),alongX?.35:.25,3.15,alongX?.25:.35);box(stone,x,3.05,z,alongX?.35:2.6,.23,alongX?2.6:.35);
  if(stair){for(let k=0;k<7;k++)box(stone,x+(alongX?(k-3)*.29:0),.025+k*.075,z+(alongX?0:(k-3)*.29),alongX?.31:1.85,.08,alongX?1.85:.31);
   // Open handrails, with separated posts rather than opaque bronze slabs.
   for(const side of [-1,1]){for(const step of [-1,1])box(metal,x+(alongX?step*.82:side*1.02),.05,z+(alongX?side*1.02:step*.82),.045,.74,.045);box(metal,x+(alongX?0:side*1.02),.76,z+(alongX?side*1.02:0),alongX?1.8:.05,.045,alongX?.05:1.8);}}
 }

 return groups;
}

const COASTAL_OPENING={halfWidth:1.07,spring:1.94,outerRadius:1.47,depth:.78};

const coastalGateX=COASTAL_GATE.x*CELL,coastalGateZ=COASTAL_GATE.y*CELL;

export function appendInScene(zone:Zone,vertices:number[],output:number[]){
  const origin=regionOffset(zone),dx=origin.x*CELL,dz=origin.y*CELL;
  const rotated=regionRotation(zone)!==0;
  for(let i=0;i<vertices.length;i+=8){
    const [x,y,z,nx,ny,nz,u,v]=vertices.slice(i,i+8);
    if(rotated)output.push(z+dx,y,-x+dz,nz,ny,-nx,u,v);
    else output.push(x+dx,y,z+dz,nx,ny,nz,u,v);
  }
}

function coastalBridge({fieldstone,cutstone,cobble,metal,ember}:Record<Material,number[]>){
  const walkable=new Set(COASTAL_BRIDGE_TILES.map(({x,y})=>`${x},${y}`));
  walkable.add(`${COASTAL_GATE.x},${COASTAL_GATE.y+1}`); // landward ramp
  walkable.add(`${ROAD_TO_ESTUARY.x+1},${ROAD_TO_ESTUARY.y}`); // Saltreach causeway

  for(const {x,y} of COASTAL_BRIDGE_TILES){
    const wx=x*CELL,wz=y*CELL,half=CELL/2;
    box(fieldstone,wx,-.38,wz,CELL,.36,CELL);
    quad(cobble,[wx-half,0,wz-half],[wx+half,0,wz-half],[wx+half,0,wz+half],[wx-half,0,wz+half],[0,1,0]);
    for(const [dx,dz] of DIRECTIONS){
      if(walkable.has(`${x+dx},${y+dz}`))continue;
      const vx=wx+dx*(half-.1),vz=wz+dz*(half-.1);
      box(fieldstone,vx,0,vz,dx?.24:CELL,.65,dz?.24:CELL);
      box(cutstone,vx,.65,vz,dx?.34:CELL,.085,dz?.34:CELL);
    }
  }
  // A harbour lamp marks the turn onto the Saltreach causeway.
  const bendX=coastalGateX-1.04,bendZ=ROAD_TO_ESTUARY.y*CELL-.86;
  box(fieldstone,bendX,.68,bendZ,.31,.38,.31);
  box(metal,bendX,1.05,bendZ,.08,1.12,.08);
  box(metal,bendX,2.13,bendZ,.25,.08,.25);
  box(ember,bendX,2.21,bendZ,.16,.22,.16);
  cone(metal,bendX,bendZ,2.41,.19,.13,4);
  // The deck stands on piers in the inlet. The parapets carry the gate piers.
  for(const {x,y} of COASTAL_BRIDGE_TILES.filter((_,i)=>i%2===0)){
    box(fieldstone,x*CELL,-1.7,y*CELL,2.07,1.32,.58);
  }
}

function coastalTollgate({fieldstone,cutstone,wood,metal,ember}:Record<Material,number[]>){
  const x=coastalGateX,z=coastalGateZ;
  const {halfWidth,spring,outerRadius,depth}=COASTAL_OPENING;
  for(const side of [-1,1]){
    const pier=x+side*1.37;
    box(fieldstone,pier,-1.7,z,.58,4.02,1.16);
    box(cutstone,pier,2.24,z,.66,.15,1.25);
    box(wood,pier,1.79,z+.62,.23,.3,.14);
    box(ember,pier,1.84,z+.7,.13,.16,.07);
    box(metal,pier,2.02,z+.67,.24,.057,.15);
  }

  // The stones of the arch frame the narrower, curved iron leaves.
  const point=(angle:number,r:number,side:number):Vec=>[x+r*Math.cos(angle),spring+r*Math.sin(angle),z+side*depth/2];
  for(let i=0;i<11;i++){
    const a=i*Math.PI/11+.009,b=(i+1)*Math.PI/11-.009;
    const outside=outerRadius+(i===5?.115:.014*Math.sin(i*8));
    for(const side of [-1,1])quad(cutstone,point(a,halfWidth,side),point(b,halfWidth,side),point(b,outside,side),point(a,outside,side),[0,0,side]);
    const mid=(a+b)/2;
    quad(cutstone,point(a,halfWidth,-1),point(b,halfWidth,-1),point(b,halfWidth,1),point(a,halfWidth,1),[-Math.cos(mid),-Math.sin(mid),0]);
    quad(cutstone,point(a,outside,1),point(b,outside,1),point(b,outside,-1),point(a,outside,-1),[Math.cos(mid),Math.sin(mid),0]);
  }

  // Rounded paving marks the threshold. The waymarker stands at the forest fork.
  for(let row=0;row<4;row++)for(let col=0;col<6;col++){
    const stepX=x+(col-2.5)*.35,stepZ=z+.64-row*.42;
    box(fieldstone,stepX,.004,stepZ,.326,.034+.008*Math.sin(row*4+col),.378);
  }
  const markerX=x-1.65,markerZ=z+3.23*CELL;
  box(wood,markerX,.02,markerZ,.13,1.63,.15);
  box(wood,markerX+.14,1.25,markerZ,.83,.25,.095);
  quad(wood,[markerX+.55,1.2,markerZ+.05],[markerX+.81,1.375,markerZ+.05],[markerX+.55,1.55,markerZ+.05],[markerX+.55,1.55,markerZ+.05],[0,0,1]);
  for(const dx of [-.13,.27])box(metal,markerX+dx,1.33,markerZ+.065,.058,.058,.036);
}

export function coastalGateLeaves(dx:number,dz:number,open:boolean){
  const x=coastalGateX+dx,z=coastalGateZ+dz,mesh:number[]=[];
  const {halfWidth,spring}=COASTAL_OPENING;
  for(const side of [-1,1]){
    const hinge=x+side*(halfWidth-.037);
    const point=(along:number)=>open?[hinge,z-along]:[hinge-side*along,z];
    for(let bar=0;bar<=5;bar++){
      const along=bar*.197+.021,[px,pz]=point(along);
      const radial=halfWidth-.037-along;
      box(mesh,px,.045,pz,.051,spring+Math.sqrt(halfWidth**2-radial**2)-.105,.052);
    }
    const [px,pz]=point(.5);
    for(const height of [.48,1.2,1.91])box(mesh,px,height,pz,open?.077:1.02,.079,open?1.02:.077);
  }
  if(!open)box(mesh,x,1.16,z+.033,.19,.16,.095);
  return mesh;
}

function ferry(groups:Record<Material,number[]>,x:number,z:number){
  const {wood,roof,metal,ember}=groups;
  for(let i=-7;i<=7;i++){
    const halfWidth=.9*(1-(i/8)**2),cz=z+i*.36;
    for(const side of [-1,1])box(wood,x+side*halfWidth,-.57,cz,.15,.69,.39);
    box(roof,x,-.24,cz,halfWidth*2,.12,.39);
  }
  for(const dz of [-1.16,0,1.1])box(wood,x,-.04,z+dz,1.48,.13,.31);
  box(metal,x,0,z+1.72,.075,.88,.075);
  box(ember,x,.84,z+1.72,.17,.23,.17);
  box(metal,x,1.07,z+1.72,.22,.07,.22);
}

function riverArchitecture(groups:Record<Material,number[]>){
  const {sea,fieldstone,cutstone,wood,glass,cliff,leaf,metal,ember,roof,mountain}=groups;
  quad(sea,[-135,-.65,-125],[170,-.65,-125],[170,-.65,125],[-135,-.65,125],[0,1,0],[0,0,36,38]);
  for(let i=0;i<10;i++){
    const x=-22+i*14,z=-6+3*Math.sin(i*1.63);
    cylinder(leaf,x,z,-.71,3.2+1.2*Math.sin(i*3.31),.40,9);
    cone(mountain,x+5,-42-6*Math.cos(i),-2,12+4*Math.sin(i),9+4*Math.cos(i*4),7);
  }
  const map=REGION_WORLDS.river.map;
  for(let y=0;y<map.length;y++)for(let x=0;x<RIVER_GATE.x;x++){
    if(regionWall('river',x,y))continue;
    const wx=x*CELL,wz=y*CELL,deck=y===RIVER_FERRY.y&&x<5;
    box(deck?wood:fieldstone,wx,-.88,wz,CELL-.016,.86,CELL-.016);
    for(const [dx,dy] of DIRECTIONS){
      if(!regionWall('river',x+dx,y+dy))continue;
      const ex=wx+dx*(CELL*.5-.12),ez=wz+dy*(CELL*.5-.12);
      if(deck){
        cylinder(wood,ex,ez,-.78,.095,1.35,8);
        continue;
      }
      box(cutstone,ex,-.12,ez,dx?.24:CELL,.24,dy?.24:CELL);
      for(let i=0;i<3;i++){
        const shift=.33*Math.sin(7*x+4*y+i*13);
        const rx=ex+dx*.44+dy*(i*.67-.62+shift);
        const rz=ez+dy*.44+dx*(i*.67-.62+shift);
        cone(leaf,rx,rz,-.55,.11,.66+.27*Math.cos(rx*131+rz),4);
      }
    }
  }
  ferry(groups,(RIVER_FERRY.x-.83)*CELL,RIVER_FERRY.y*CELL);
  const dockX=ARCHIVE_LANDING.x*CELL,dockZ=ARCHIVE_LANDING.y*CELL;
  for(const dx of [-1.17,1.17])cylinder(wood,dockX+dx,dockZ-1.11,-.69,.125,1.6,10);
  ferry(groups,dockX+1.31,dockZ-3.51);
  const gx=(RIVER_GATE.x-.5)*CELL,gz=RIVER_GATE.y*CELL;
  for(const side of [-1,1]){
    box(fieldstone,gx+.16,-.75,gz+side*4.62,1.16,6,6.76);
    box(cutstone,gx-.25,0,gz+side*1.21,.78,3.43,.34);
    box(cliff,gx+.5,-.6,gz+side*7.85,1.8,6.25,1.4);
    box(cutstone,gx-.51,3.66,gz+side*2.43,.18,1.18,1.24);
    box(glass,gx-.63,3.76,gz+side*2.43,.07,.95,1.05);
  }
  box(cutstone,gx,3.21,gz,1.08,.26,2.75);
  box(fieldstone,gx+.25,3.46,gz,1.22,1.8,2.95);
  box(roof,gx+.28,5.2,gz,2.15,.32,16.45);

  const hx=RIVER_LEVER.x*CELL,hz=(RIVER_LEVER.y-.55)*CELL;
  box(fieldstone,hx,-.05,hz,1.7,.9,.75);
  box(cutstone,hx,.79,hz,1.85,.18,.9);
  for(const side of [-1,1])box(wood,hx+side*.7,.96,hz,.18,1.1,.23);
  box(wood,hx,1.76,hz,1.54,.18,.25);
  for(let i=0;i<12;i++){
    const angle=i*Math.PI/6;
    box(metal,hx+.36*Math.cos(angle),1.29+.36*Math.sin(angle),hz+.2,.16,.16,.11);
  }
  box(metal,hx,1.62,hz+.2,.07,.66,.14);
  box(ember,hx+.83,1.19,hz+.36,.16,.31,.16);

  for(const x of [24.5,27.45,30.85]){
    const y=x>30?7.2:2.24;
    box(wood,x*CELL,0,y*CELL,1.75,2.52,.67);
    for(let shelf=0;shelf<4;shelf++){
      const top=.28+shelf*.56;
      box(cutstone,x*CELL,top,(y+.10)*CELL,1.78,.07,.54);
      for(let book=0;book<5;book++){
        const h=.15+.17*Math.abs(Math.sin(x*book+shelf*8));
        box(book%2===0?metal:wood,x*CELL-.6+book*.29,top+.07,(y+.17)*CELL,.24,h,.2);
      }
    }
  }
  const rx=RIVER_REGISTER.x*CELL,rz=RIVER_REGISTER.y*CELL-.78;
  box(wood,rx,.01,rz,1.4,.93,.77);
  box(cutstone,rx,.93,rz,1.54,.085,.85);
  box(metal,rx,1.025,rz,.61,.075,.39);
  box(cutstone,rx,1.096,rz,.57,.055,.37);
  for(const lamp of RIVER_LAMPS){
    const x=lamp.x*CELL,z=lamp.y*CELL;
    box(metal,x,1.79,z,.31,.58,.29);
    box(ember,x,1.9,z,.26,.28,.32);
    box(metal,x,2.34,z,.40,.105,.39);
  }
}

function pilingsArchitecture(groups:Record<Material,number[]>){
  const {sea,fieldstone,cutstone,wood,roof,leaf,metal,ember,mountain,coolglass,brick}=groups;
  quad(sea,[-120,-.69,-120],[180,-.69,-120],[180,-.69,145],[-120,-.69,145],[0,1,0],[0,0,42,38]);
  for(let i=0;i<20;i++){
    const angle=i*Math.PI*.1;
    const distance=108+12*Math.sin(i*4);
    cone(mountain,44+Math.cos(angle)*distance,28+Math.sin(angle)*distance,-2,15+6*Math.cos(i),12+8*Math.sin(i*5),7);
  }
  const map=REGION_WORLDS.pilings.map;
  for(let y=0;y<map.length;y++)for(let x=0;x<PILINGS_GATE.x;x++){
    if(regionWall('pilings',x,y))continue;
    const wx=x*CELL,wz=y*CELL;
    box(x<4?wood:fieldstone,wx,-.86,wz,CELL-.012,.85,CELL-.012);
    for(const [dx,dy] of DIRECTIONS){
      if(!regionWall('pilings',x+dx,y+dy))continue;
      const ex=wx+dx*1.21,ez=wz+dy*1.21;
      if(x<4||((x+y)%3===1)){
        const high=x<4?.55:.31;
        cylinder(x<4?wood:cutstone,ex,ez,-.86,.13,.86+high,9);
      }
      if(x>=4){
        box(fieldstone,ex,-.07,ez,dx?.28:CELL,.19,dy?.28:CELL);
        for(let i=0;i<3;i++){
          const offset=(i-1)*.65;
          const rx=ex+dx*.33+dy*offset,rz=ez+dy*.33+dx*offset;
          cone(leaf,rx,rz,-.54,.11,.62+.27*Math.sin(rx*19+rz*7),4);
        }
      }
    }
  }
  ferry(groups,(PILINGS_DOCK.x-.86)*CELL,PILINGS_DOCK.y*CELL);
  const lockX=PILINGS_LOCK.x*CELL,lockZ=PILINGS_LOCK.y*CELL;
  quad(sea,[lockX+1.3,-.67,lockZ-3],[lockX+7,-.67,lockZ-3],[lockX+7,-.67,lockZ+3],[lockX+1.3,-.67,lockZ+3],[0,1,0]);
  ferry(groups,lockX+2.35,lockZ);
  // Tall limewashed piles frame the two branches and the station across the cut.
  for(const [px,py] of [[4,7],[5,7.3],[9.8,8.2],[11,8.35],[5.3,14.4],[6.1,14.5],[10.9,14.1],[12,14.22],[12.9,8.6],[13.84,8.5]]){
    const x=px*CELL,z=py*CELL,h=2.45+.49*Math.sin(px*13+py);
    cylinder(fieldstone,x,z,-.75,.41,.61,9);
    cylinder(cutstone,x,z,-.19,.25,h,9);
    cone(cutstone,x,z,h-.19,.28,.24,9);
    for(const y of [.34,1.4])cylinder(metal,x,z,y,.265,.055,9);
  }
  const gx=(PILINGS_GATE.x-.5)*CELL,gz=PILINGS_GATE.y*CELL;
  for(const side of [-1,1]){
    box(fieldstone,gx+.4,-.79,gz+side*4.25,2.4,6.42,5.9);
    box(cutstone,gx-.8,0,gz+side*1.28,.6,3.8,.33);
    box(cutstone,gx-.87,2.8,gz+side*3.47,.18,1.44,.94);
    box(coolglass,gx-.98,2.94,gz+side*3.47,.06,1.17,.72);
    box(fieldstone,gx-.41,-.49,gz+side*6.66,1.19,4.55,.97);
    cone(roof,gx-.41,gz+side*6.66,4.02,.92,1.05,6);
  }
  box(cutstone,gx-.14,3.45,gz,2.35,.37,2.65);
  box(fieldstone,gx+.33,3.82,gz,2.44,1.81,2.75);
  box(roof,gx+.32,5.62,gz,2.91,.37,14.5);

  for(const [index,id] of (['northRatchet','southRatchet'] as const).entries()){
    const p=PILINGS_FIXTURES[id],x=p.x*CELL,z=p.y*CELL+(index?1:-1)*.8;
    box(fieldstone,x,0,z,2.2,.96,.78);
    box(cutstone,x,.94,z,2.32,.19,.91);
    for(const dx of [-.75,.75])box(wood,x+dx,1.12,z,.2,1.75,.26);
    box(wood,x,2.78,z,1.74,.22,.32);
    cylinder(metal,x,z,1.13,.37,1.04,12);
    for(const dx of [-.48,.48])box(metal,x+dx,1.44,z,.055,1.38,.05);
  }
  const camp=PILINGS_FIXTURES['pilings-camp'],cx=camp.x*CELL,cz=camp.y*CELL+.83;
  for(const dx of [-.79,.79]){
    box(wood,cx+dx,0,cz,.17,1.92,.17);
    box(wood,cx+dx*.71,.05,cz-.51,.4,.34,.49);
  }
  box(wood,cx,1.79,cz,1.8,.19,.24);
  cylinder(brick,cx,cz,.01,.35,.13,10);
  cone(ember,cx,cz,.13,.17,.35,7);

  // Turbine housings and pipes stand against the hall walls.
  for(const [px,py] of [[22.66,7.15],[22.66,15.08],[26.7,7.91],[26.7,14.35]]){
    const x=px*CELL,z=py*CELL;
    cylinder(fieldstone,x,z,0,.81,.45,13);
    cylinder(metal,x,z,.45,.65,2.97,13);
    cylinder(cutstone,x,z,3.31,.72,.24,13);
    box(metal,x,3.55,z,.38,1.9,.38);
  }
  for(const z of [8.64,13.42]){
    box(metal,24.5*CELL,4.45,z*CELL,12.4,.59,.65);
    box(wood,24.5*CELL,4.29,z*CELL,12.5,.13,.92);
  }
  const witness=PILINGS_FIXTURES['pilings-memory'],wx=witness.x*CELL,wz=witness.y*CELL-.81;
  box(fieldstone,wx,0,wz,1.53,.81,.76);
  box(wood,wx,.82,wz,1.73,.14,.87);
  cylinder(cutstone,wx,wz,.97,.36,.15,16);
  cylinder(coolglass,wx,wz,1.1,.22,.68,16);
  cylinder(metal,wx,wz,1.75,.25,.13,16);
  for(const {x,y} of PILINGS_LAMPS){
    box(metal,x*CELL,1.85,y*CELL,.24,.53,.27);
    box(ember,x*CELL,2,y*CELL,.28,.28,.29);
    box(metal,x*CELL,2.35,y*CELL,.36,.1,.36);
  }
}

function wickglassArchitecture(groups:Record<Material,number[]>){
  const {sea,fieldstone,cutstone,wood,roof,metal,ember,mountain,coolglass,brick}=groups;
  quad(sea,[-120,-.76,-120],[180,-.76,-120],[180,-.76,145],[-120,-.76,145],[0,1,0],[0,0,42,38]);
  for(let i=0;i<16;i++){
    const angle=i*Math.PI/8;
    cone(mountain,36+Math.cos(angle)*122,27+Math.sin(angle)*122,-2,15+4*Math.sin(i),14+6*Math.cos(i*3),8);
  }
  const bank=REGION_WORLDS.wickglass.map;
  for(let y=0;y<bank.length;y++)for(let x=0;x<WICKGLASS_ENTRIES.north.x;x++){
    if(regionWall('wickglass',x,y))continue;
    const px=x*CELL,pz=y*CELL;
    box(x<4?wood:fieldstone,px,-.92,pz,CELL-.012,.91,CELL-.012);
    for(const [dx,dy] of DIRECTIONS){
      if(!regionWall('wickglass',x+dx,y+dy))continue;
      const ex=px+dx*1.22,ez=pz+dy*1.22;
      if(x<4)cylinder(wood,ex,ez,-.91,.115,1.56,9);
      else box(cutstone,ex,-.07,ez,dx?.23:CELL,.24,dy?.23:CELL);
    }
  }
  ferry(groups,(WICKGLASS_DOCK.x-.86)*CELL,WICKGLASS_DOCK.y*CELL);
  for(const {x,y,w,d,h,roof:roofHeight} of REGION_WORLDS.wickglass.buildings){
    const bx=(x+(w-1)/2)*CELL,bz=(y+(d-1)/2)*CELL;
    box(fieldstone,bx,-.96,bz,w*CELL,1,d*CELL);
    box(brick,bx+w*.57,h,bz-.64,.76,roofHeight+1.04,.78);
    box(cutstone,bx+w*.57,h+roofHeight+.91,bz-.64,.93,.19,.95);
  }

  const front=(WICKGLASS_ENTRIES.north.x-.5)*CELL;
  for(const [a,b] of [[4,6.53],[7.47,14.53],[15.47,17.4]]){
    const z=(a+b)*CELL/2,depth=(b-a)*CELL;
    box(brick,front+.18,-.9,z,1.83,6.41,depth);
    box(cutstone,front-.01,5.46,z,2.1,.38,depth);
  }
  for(const {y} of Object.values(WICKGLASS_ENTRIES)){
    const z=y*CELL;
    for(const sign of [-1,1])box(cutstone,front-.57,0,z+sign*1.15,.84,3.18,.34);
    box(cutstone,front-.5,3.07,z,.91,.34,2.65);
    box(brick,front+.15,3.39,z,1.94,2.58,2.72);
  }
  for(const y of [5.5,16.9]){
    const z=y*CELL;
    cylinder(brick,front+1.32,z,4.7,.73,5.75,16);
    cylinder(cutstone,front+1.32,z,10.22,.84,.27,16);
  }
  for(const y of [9.4,11,12.6]){
    box(wood,front-.83,2.78,y*CELL,.18,1.64,1.14);
    box(coolglass,front-.95,2.9,y*CELL,.08,1.38,.88);
  }

  const {x:lx,y:ly}=WICKGLASS_FIXTURES['wickglass-ledger'];
  box(wood,lx*CELL,.02,(ly-.32)*CELL,1.48,.89,.76);
  box(metal,lx*CELL,.91,(ly-.32)*CELL,.53,.075,.41);
  box(cutstone,lx*CELL,.99,(ly-.32)*CELL,.45,.045,.36);
  const {x:sx,y:sy}=WICKGLASS_FIXTURES['wickglass-sluice'];
  const wheelX=sx*CELL,wheelZ=(sy+.33)*CELL;
  box(fieldstone,wheelX,0,wheelZ,1.63,.93,.48);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    box(metal,wheelX+.39*Math.cos(a),1.32+.39*Math.sin(a),wheelZ,.159,.159,.1);
  }
  box(metal,wheelX,1.27,wheelZ,.76,.10,.12);
  box(metal,wheelX,1.31,wheelZ,.10,.74,.12);

  const {x:rx,y:ry}=WICKGLASS_FIXTURES['wickglass-rest'];
  const shelterX=rx*CELL,shelterZ=(ry+.35)*CELL;
  for(const side of [-1,1]){
    box(wood,shelterX+side*.79,0,shelterZ,.16,2.27,.17);
    box(wood,shelterX+side*.79,.42,shelterZ,.37,.11,.73);
  }
  box(roof,shelterX,2.24,shelterZ,1.96,.14,1.24);
  cylinder(brick,shelterX,shelterZ,.01,.35,.15,9);
  cone(ember,shelterX,shelterZ,.15,.15,.32,7);

  // Merrin stands on a solid tile with a long coat, a hood, and a dock lantern.
  const mx=WICKGLASS_MERRIN.x*CELL,mz=WICKGLASS_MERRIN.y*CELL;
  for(const side of [-1,1])box(wood,mx+side*.14,.015,mz,.15,.57,.29);
  cone(roof,mx,mz,.42,.33,.94,8);
  cylinder(roof,mx,mz,.9,.28,.46,8);
  cylinder(fieldstone,mx,mz,1.35,.13,.25,10);
  cone(roof,mx,mz,1.47,.19,.27,8);
  box(metal,mx-.28,.67,mz+.15,.14,.31,.16);
  box(ember,mx-.28,.77,mz+.15,.15,.16,.17);

  for(const tx of [20.4,23.2,25.15]){
    for(const side of [-1,1]){
      const z=(11+side*1.25)*CELL;
      cylinder(cutstone,tx*CELL,z,0,.49,.21,12);
      cylinder(brick,tx*CELL,z,.2,.39,4.14,12);
      box(metal,tx*CELL,4.32,z,1.06,.4,.89);
    }
    box(metal,tx*CELL,4.99,11*CELL,.31,.34,7.21);
  }
  liftCage(groups,(WICKGLASS_LIFT.x+.54)*CELL,WICKGLASS_LIFT.y*CELL);
  const casting=WICKGLASS_FIXTURES['wickglass-names'],bx=casting.x*CELL,bz=(casting.y-.38)*CELL;
  box(fieldstone,bx,0,bz,2.1,.68,1.14);
  box(cutstone,bx,.67,bz,2.24,.15,1.29);
  cylinder(coolglass,bx,bz,.83,.26,.56,16);
  box(wood,bx,4.8,bz,6.9,.26,.57);
  cylinder(metal,bx,bz,2.95,.76,.24,18);
  cone(metal,bx,bz,3.15,.67,1.16,18);
  cylinder(metal,bx,bz,4.12,.13,.68,12);
  cylinder(ember,bx,bz,2.82,.14,.24,12);

  for(const {x,y} of WICKGLASS_LAMPS){
    box(metal,x*CELL,1.84,y*CELL,.24,.56,.27);
    box(ember,x*CELL,2,y*CELL,.29,.26,.29);
    box(metal,x*CELL,2.36,y*CELL,.34,.11,.35);
  }
}

function liftCage({wood,metal,ember}:Record<Material,number[]>,x:number,z:number){
  box(wood,x,-.15,z,2.1,.15,2.3);
  for(const dz of [-1.03,1.03]){
    for(const dx of [-.89,.89])box(metal,x+dx,0,z+dz,.13,3.8,.12);
    box(metal,x,1.03,z+dz,1.82,.11,.13);
    box(metal,x,3.15,z+dz,1.89,.18,.15);
  }
  box(metal,x,3.31,z,1.99,.23,2.29);
  box(metal,x,3.54,z,.15,2.6,.15);
  box(ember,x,.86,z-.98,.22,.33,.15);
}

function meridianArchitecture(groups:Record<Material,number[]>){
  const {fieldstone,cutstone,stone,mountain,metal,wood,ember,coolglass,shadow}=groups;
  for(let i=0;i<24;i++){
    const angle=i*Math.PI/12,r=88+25*Math.sin(i*2.7);
    cone(mountain,28+Math.cos(angle)*r,26+Math.sin(angle)*r,-22,13+7*Math.cos(i),26+14*Math.sin(i*4.4),7);
  }
  for(const [x,z,r,h] of [[-13,12,16,19],[15,9,13,16],[22,49,16,17],[38,27,24,17]]){
    cone(groups.cliff,x,z,-18,r,h,8);
  }
  quad(shadow,[-100,-21,-100],[160,-21,-100],[160,-21,150],[-100,-21,150],[0,1,0]);
  const region=REGION_WORLDS.meridian;
  for(let y=0;y<region.map.length;y++)for(let x=0;x<MERIDIAN_THRESHOLD.x;x++){
    if(regionWall('meridian',x,y))continue;
    const px=x*CELL,pz=y*CELL;
    box(fieldstone,px,-2.5,pz,CELL-.01,2.485,CELL-.01);
    for(const [dx,dy] of DIRECTIONS){
      if(!regionWall('meridian',x+dx,y+dy)||x===MERIDIAN_TRAIL.x&&y===MERIDIAN_TRAIL.y&&dy===-1)continue;
      const ex=px+dx*1.22,ez=pz+dy*1.22;
      box(cutstone,ex,-.07,ez,dx?.27:CELL,.31,dy?.27:CELL);
      if((x+y)%2===0)cylinder(cutstone,ex,ez,.19,.15,.78,9);
    }
  }
  liftCage(groups,(MERIDIAN_LIFT.x-.45)*CELL,MERIDIAN_LIFT.y*CELL);
  const tx=MERIDIAN_TRAIL.x*CELL,tz=(MERIDIAN_TRAIL.y-.5)*CELL;
  for(let i=0;i<8;i++){
    const z=tz-.2-i*.47,x=tx-.019*i*i;
    box(fieldstone,x,-.18-(i+1)*.14,z,2.23,.32,.49);
    for(const side of [-1,1])box(cutstone,x+side*1.04,-.15-(i+1)*.14,z,.18,.39,.49);
  }
  for(const side of [-1,1])box(fieldstone,tx+side*1.04,-1.7,tz-1.42,.39,1.57,3.54);
  const trail:Vec[]=[[tx-.94,-1.3,tz-3.72],[tx-2.2,-1.69,tz-5.67],[tx-4.1,-2.14,tz-8.1],[tx-6.57,-2.83,tz-10.66]];
  for(let i=0;i<trail.length-1;i++){
    const [x,y,z]=trail[i],[xx,yy,zz]=trail[i+1];
    quad(cutstone,[x-1.18,y,z],[x+1.18,y,z],[xx+1.09,yy,zz],[xx-1.09,yy,zz],[0,1,0]);
    quad(fieldstone,[x+1.18,-10,z],[xx+1.09,-10,zz],[xx+1.09,yy,zz],[x+1.18,y,z],[1,0,0]);
    quad(fieldstone,[xx-1.09,-10,zz],[x-1.18,-10,z],[x-1.18,y,z],[xx-1.09,yy,zz],[-1,0,0]);
  }
  cone(groups.cliff,tx-9.16,tz-12.18,-14,5.25,12.41,8);
  cone(groups.cliff,tx-6.47,tz-11.04,-14,3.72,10.06,9);
  for(const [x,y,w,d] of [[12,10,4,1],[16,8,7,5],[23,9,2,3],[25,10,3,1],[28,8,5,5]]){
    const px=(x+(w-1)/2)*CELL,pz=(y+(d-1)/2)*CELL;
    box(fieldstone,px,-2.7,pz,w*CELL-.03,2.69,d*CELL-.03);
    for(const offset of w<5?[0]:[-.31,.31]){
      const buttress=px+w*CELL*offset;
      box(fieldstone,buttress,-21,pz,Math.min(w*CELL*.54,4.7),19,Math.min(d*CELL,4.9));
      box(cutstone,buttress,-3.28,pz,Math.min(w*CELL*.61,5.17),.64,Math.min(d*CELL,5.4));
    }
  }
  const gx=(MERIDIAN_THRESHOLD.x-.5)*CELL,gz=MERIDIAN_THRESHOLD.y*CELL;
  for(const sign of [-1,1]){
    box(fieldstone,gx+.37,-2.3,gz+sign*3.2,2.4,8.52,4);
    box(cutstone,gx-.8,0,gz+sign*1.23,.99,3.41,.4);
    box(coolglass,gx-.88,2.7,gz+sign*2.82,.065,1.74,1.1);
    cylinder(cutstone,gx+.26,gz+sign*4.5,6.12,.66,1.6,10);
    cone(cutstone,gx+.26,gz+sign*4.5,7.72,.73,.7,10);
  }
  box(cutstone,gx-.32,3.27,gz,2.25,.4,2.76);
  box(fieldstone,gx+.32,3.67,gz,2.6,2.55,2.83);
  box(cutstone,gx+.53,6.13,gz,3.13,.37,11.06);

  for(const [key,material] of [['meridian-bronze',metal],['meridian-glass',coolglass],['meridian-stone',stone]] as const){
    const fixture=MERIDIAN_FIXTURES[key],x=fixture.x*CELL,z=(fixture.y-.27)*CELL;
    box(fieldstone,x,0,z,1.73,.63,.94);
    box(cutstone,x,.61,z,1.83,.16,1.06);
    for(const sign of [-1,1])box(wood,x+sign*.68,.74,z,.14,1.66,.25);
    box(wood,x,2.34,z,1.6,.18,.29);
    if(key==='meridian-bronze'){
      cylinder(material,x,z,1.39,.49,.18,18);
      cone(material,x,z,1.54,.48,.71,18);
      cylinder(material,x,z,2.16,.11,.28,10);
    }else if(key==='meridian-glass'){
      for(let i=-2;i<=2;i++)box(material,x+i*.23,1.13+Math.abs(i)*.15,z,.14,1.23-Math.abs(i)*.15,.18);
    }else{
      cylinder(material,x,z,.78,.54,.6,12);
      cylinder(cutstone,x,z,1.32,.56,.14,12);
    }
  }
  for(const key of ['meridian-inscription','meridian-tablet'] as const){
    const {x,y}=MERIDIAN_FIXTURES[key];
    box(cutstone,x*CELL,0,(y+.35)*CELL,1.5,1.09,.4);
    for(let line=0;line<3;line++)box(stone,x*CELL,.6+line*.11,(y+.35)*CELL-.208,1.12-line*.13,.035,.025);
  }
  const fire=MERIDIAN_FIXTURES['meridian-rest'];
  cylinder(stone,fire.x*CELL,(fire.y+.37)*CELL,0,.38,.16,11);
  cone(ember,fire.x*CELL,(fire.y+.37)*CELL,.14,.18,.37,8);
  for(const x of [17.02,21.08,29.03,31.76])for(const offset of [-1.18,1.18]){
    cylinder(cutstone,x*CELL,(10+offset)*CELL,0,.43,.22,12);
    cylinder(stone,x*CELL,(10+offset)*CELL,.2,.3,5.6,12);
    box(cutstone,x*CELL,5.71,(10+offset)*CELL,.94,.33,.97);
  }
  const mirror=MERIDIAN_FIXTURES['meridian-memory'],mx=(mirror.x+.38)*CELL,mz=mirror.y*CELL;
  box(stone,mx,0,mz,.91,.35,1.89);
  box(cutstone,mx,.35,mz,.39,3.48,1.69);
  const face=mx-.24;
  quad(groups.mirror,[face,.51,mz+.68],[face,.51,mz-.68],[face,3.65,mz-.68],[face,3.65,mz+.68],[-1,0,0]);
  for(const {x,y} of MERIDIAN_LAMPS){
    box(metal,x*CELL,1.88,y*CELL,.24,.56,.27);
    box(ember,x*CELL,2,y*CELL,.29,.26,.29);
    box(cutstone,x*CELL,2.37,y*CELL,.34,.11,.35);
  }
}

function rootOnWall(out:number[],points:readonly Vec[],width:number){
  for(let i=0;i<points.length-1;i++){
    const [x,y,z]=points[i], [nx,ny,nz]=points[i+1];
    const a=width*(1-.83*i/(points.length-1)),b=width*(1-.83*(i+1)/(points.length-1));
    quad(out,[x-a,y,z],[x+a,y,z],[nx+b,ny,nz],[nx-b,ny,nz],[0,0,1],[0,0,1,1.2]);
    quad(out,[x,y,z+a],[x,y,z-a],[nx,ny,nz-b],[nx,ny,nz+b],[1,0,0],[0,0,1,1.2]);
  }
}

function rootArchiveArchitecture(groups:Record<Material,number[]>){
  const {wood,metal,cutstone,fieldstone,stone,ember,coolglass}=groups;
  for(const [x,y] of [[3,10],[13,10],[20,10],[23.3,10],[25.7,10]]){
    const wx=x*CELL,z=y*CELL;
    for(const side of [-1,1]){
      const wz=z+side*1.12;
      box(fieldstone,wx,0,wz,.68,.38,.32);
      box(cutstone,wx,.38,wz,.52,3.62,.26);
      box(cutstone,wx,3.97,wz,.66,.29,.34);
    }
    box(fieldstone,wx,4.2,z,.79,.51,2.63);
  }
  for(const [px,pz] of [[15.8,7.53],[18.8,7.53],[25.1,7.53],[27.5,12.45]]){
    const x=px*CELL,z=pz*CELL,side=pz>10?-1:1;
    rootOnWall(wood,[[x-.3,5.17,z],[x+.09,4.23,z+side*.16],[x-.2,3.43,z+side*.25],[x+.36,2.54,z+side*.39],[x+.7,1.33,z+side*.54],[x+1.1,.12,z+side*.92]],.28);
    rootOnWall(wood,[[x-.12,4.39,z+side*.19],[x-.74,3.58,z+side*.35],[x-.94,2.66,z+side*.42],[x-1.45,1.83,z+side*.67]],.14);
  }
  for(const key of ['archive-echo','archive-affidavit','archive-shelf'] as const){
    const {x,y}=ARCHIVE_FIXTURES[key],px=x*CELL,pz=(y+.34)*CELL;
    box(fieldstone,px,0,pz,1.18,.92,.57);
    box(cutstone,px,.9,pz,1.37,.14,.67);
    box(key==='archive-echo'?coolglass:metal,px,1.04,pz,.49,.11,.32);
    for(const side of [-1,1])box(wood,px+side*.71,0,pz-.04,.075,1.17,.08);
  }
  for(const [x,y,length] of [[16.1,15.95,1.7],[19.1,16.3,1.7],[15.9,8.03,1.89],[17.71,11.94,1.96],[18.54,8.06,2.1],[24.6,8.29,1.55],[27.7,8.29,1.75]]){
    const px=x*CELL,pz=y*CELL;
    for(const off of [-.5,.5])box(wood,px+off*length,.02,pz,.14,2.82,.35);
    for(let i=0;i<4;i++){
      const height=.15+i*.62;
      box(wood,px,height,pz,length+.1,.08,.51);
      for(let book=0;book<5;book++){
        const h=.2+.22*Math.abs(Math.sin(x*11+book*4+i));
        box(book%3===0?metal:wood,px+length*(book-2)*.17,height+.07,pz,.21,h,.28);
      }
    }
  }
  const exitX=(ARCHIVE_EXIT.x+.5)*CELL,exitZ=ARCHIVE_EXIT.y*CELL;
  for(const off of [-1.17,1.17])box(cutstone,exitX,0,exitZ+off,.46,3.15,.24);
  box(cutstone,exitX,3.09,exitZ,.58,.2,CELL);
  box(stone,exitX,3.28,exitZ,.32,1.92,CELL);
  const {x,y}=ARCHIVE_FIXTURES['archive-roll'],rx=x*CELL,rz=(y-.36)*CELL;
  box(stone,rx,0,rz,1.71,.89,.84);
  box(cutstone,rx,.88,rz,1.86,.13,.96);
  box(metal,rx,1.01,rz,.96,.08,.6);
  for(const side of [-1,1])cylinder(cutstone,rx+side*.47,rz,1.07,.08,.35,10);
  box(coolglass,rx,1.11,rz,.74,.07,.38);
  for(const {x,y} of ARCHIVE_LAMPS){
    box(metal,x*CELL,1.8,y*CELL,.25,.58,.29);
    box(ember,x*CELL,1.97,y*CELL,.29,.27,.32);
    box(cutstone,x*CELL,2.37,y*CELL,.39,.12,.39);
  }
}

function capitalArchitecture(groups:Record<Material,number[]>){
  const {stone,cutstone,fieldstone,metal,wood,roof,coolglass,ember,grass}=groups;
  const entrance=(CAPITAL_COURT.x-.5)*CELL,z=CAPITAL_COURT.y*CELL;
  for(const x of [1.2,3.8]){
    box(metal,x*CELL,1.9,z-1.03,.22,.46,.24);
    box(ember,x*CELL,2.06,z-1.03,.27,.25,.27);
  }
  // The colonnade anchors the court in the street and frames a single entrance.
  box(fieldstone,entrance+.65,0,z-2.95,1.7,5.25,3.3);
  box(fieldstone,entrance+.65,0,z+2.95,1.7,5.25,3.3);
  box(stone,entrance+.48,3.3,z,.9,1.95,CELL);
  box(cutstone,entrance+.35,4.96,z,1.5,.36,9.3);
  for(const side of [-1,1]){
    for(const offset of [1.32,3.32]){
      const pillar=z+side*offset;
      box(cutstone,entrance-.32,0,pillar,.71,.24,.68);
      cylinder(cutstone,entrance-.32,pillar,.24,.28,4.61,12);
      box(cutstone,entrance-.32,4.72,pillar,.77,.24,.76);
    }
    const panel=z+side*2.35;
    box(metal,entrance-.28,3.61,panel,.09,.08,1.28);
    box(roof,entrance-.29,2.4,panel,.045,1.19,1.05);
    box(metal,entrance-.33,2.86,panel,.045,.36,.065);
    box(metal,entrance-.33,3.03,panel,.045,.065,.36);
  }
  for(const x of [18.8,21.1,23.5]){
    for(const side of [-1,1]){
      const edge=z+side*5.96;
      box(cutstone,x*CELL,0,edge,.57,4.66,.52);
      box(cutstone,x*CELL,4.62,edge,.75,.22,.71);
      box(metal,x*CELL,1.9,edge-side*.32,.23,.46,.24);
      box(ember,x*CELL,2.07,edge-side*.32,.27,.25,.27);
    }
    box(cutstone,x*CELL,4.86,z,.45,.25,3*CELL+4.4);
  }
  const docket=CAPITAL_FIXTURES['capital-docket'],east=docket.x*CELL+.73;
  box(wood,east,.02,z,1.01,1.14,3.18);
  box(cutstone,east,1.13,z,1.11,.15,3.3);
  box(metal,east-.17,1.27,z,.51,.08,.72);
  box(coolglass,east-.17,1.34,z,.38,.032,.64);
  const orders=CAPITAL_FIXTURES['capital-orders'];
  archiveTable(groups,orders.x*CELL,orders.y*CELL-.69);
  const rest=CAPITAL_FIXTURES['capital-rest'];
  box(wood,rest.x*CELL,.03,rest.y*CELL+.77,1.44,.58,.6);
  box(ember,rest.x*CELL,.63,rest.y*CELL+.77,.17,.27,.16);
  // Raised foundations and roofs give the ward a skyline across the alleys.
  for(const side of [-1,1]){
    for(const [x,y,h] of [[5,2,9],[10,1,13],[15,3,11],[19,4,14],[23,1,12]]){
      const zz=(10+side*(10-y*.43))*CELL;
      box(fieldstone,x*CELL,0,zz,2.65,h,2.8);
      box(cutstone,x*CELL,h-.31,zz,3.03,.22,3.1);
      cone(roof,x*CELL,zz,h,2.3,h*.37,4);
    }
  }
  for(const [x,y] of [[8,3.2],[11.8,3.25],[7.2,15.4],[9.2,16.3]]){
    const px=x*CELL,pz=y*CELL;
    ring(fieldstone,px,pz,.015,.43,.33,.32);
    cylinder(grass,px,pz,.2,.34,.11);
    for(let i=0;i<5;i++)cone(groups.leaf,px+Math.cos(i*1.6)*.16,pz+Math.sin(i*1.6)*.17,.25,.16,.29+(i%3)*.07,5);
  }
}

function mintArchitecture(groups:Record<Material,number[]>){
  const {stone,cutstone,brick,metal,wood,ember}=groups;
  const entryZ=MINT_ENTRY.y*CELL;
  for(const z of [entryZ-1.11,entryZ+1.11]){
    box(metal,-CELL*.5,0,z,.46,3.38,.26);
  }
  box(metal,-CELL*.5,3.34,entryZ,.52,.24,CELL);
  box(stone,-CELL*.5,3.58,entryZ,.3,1.62,CELL);
  // Low rails run through the feed gallery and into the smelting hall.
  for(const offset of [-.61,.61]){
    box(metal,16.3*CELL,.011,entryZ+offset,10.6*CELL,.032,.075);
  }
  for(let x=11.2;x<=21.5;x+=.38)box(wood,x*CELL,.004,entryZ,.16,.017,1.65);
  for(const x of [18.5,20.5,22.5]){
    for(const side of [-1,1]){
      const z=entryZ+side*5.96;
      box(brick,x*CELL,0,z,1.12,3.12,.93);
      box(metal,x*CELL,2.38,z-side*.48,.6,.54,.11);
      box(ember,x*CELL,2.48,z-side*.57,.38,.32,.045);
      box(metal,x*CELL,3.15,z,.36,2.05,.43);
    }
    box(metal,x*CELL,4.76,entryZ,.28,.31,12*1.03);
  }
  const crucible=MINT_FIXTURES['mint-crucible'],x=crucible.x*CELL+.72;
  box(brick,x,0,entryZ,.95,1.06,2.7);
  box(cutstone,x,1.03,entryZ,1.03,.22,2.82);
  box(metal,x+.12,1.24,entryZ,.58,.21,1.8);
  for(const z of [entryZ-.8,entryZ+.8])cylinder(metal,x,z,1.45,.14,.62,8);
  for(const key of ['mint-ledger','mint-merrin'] as const){
    const fixture=MINT_FIXTURES[key];
    archiveTable(groups,fixture.x*CELL,fixture.y*CELL+(key==='mint-ledger'?-.72:-.81));
  }
  const rest=MINT_FIXTURES['mint-rest'];
  box(wood,rest.x*CELL-.62,.025,rest.y*CELL+.42,1.12,.48,.7);
  box(ember,rest.x*CELL-.62,.54,rest.y*CELL+.42,.18,.22,.18);
}

function observatoryArchitecture(groups:Record<Material,number[]>){
  const {stone,cutstone,fieldstone,metal,wood,roof,mirror,ember}=groups;
  const z=SKY_ENTRY.y*CELL,door=(SKY_DOME.x-.5)*CELL;
  for(const x of [-CELL*.5,door]){
    for(const edge of [-1.17,1.17])box(cutstone,x,0,z+edge,.42,3.35,.24);
    box(cutstone,x,3.25,z,.58,.29,CELL);
    box(stone,x,3.54,z,.32,1.66,CELL);
  }
  const dome=22*CELL;
  cylinder(stone,dome,z,5.17,8.35,.7,24);
  for(let h=0;h<8;h++){
    const a=h/8*Math.PI/2,b=(h+1)/8*Math.PI/2;
    for(let k=0;k<28;k++){
      const u=k/28*2*Math.PI,v=(k+1)/28*2*Math.PI;
      const point=(angle:number,latitude:number):Vec=>[dome+Math.cos(angle)*8.35*Math.cos(latitude),5.87+5.25*Math.sin(latitude),z+Math.sin(angle)*8.35*Math.cos(latitude)];
      quad(k%7===0?metal:roof,point(u,a),point(v,a),point(v,b),point(u,b),[Math.cos(u),.5,Math.sin(u)]);
    }
  }
  const lens=SKY_FIXTURES['sky-lens'],lx=lens.x*CELL,lz=lens.y*CELL-.62;
  cylinder(fieldstone,lx,lz,.02,.4,.91,12);
  ring(metal,lx,lz,.9,.51,.39,.18);
  cylinder(mirror,lx,lz,1.01,.36,.065,16);
  for(const key of ['sky-log','sky-contract'] as const){
    const fixture=SKY_FIXTURES[key];
    archiveTable(groups,fixture.x*CELL,fixture.y*CELL+(key==='sky-log'?.72:.69));
  }
  const rest=SKY_FIXTURES['sky-rest'];
  box(wood,rest.x*CELL-.62,.025,rest.y*CELL-.42,1.12,.48,.7);
  box(ember,rest.x*CELL-.62,.54,rest.y*CELL-.42,.18,.22,.18);
  for(const x of [18.5,21.5,24.5]){
    for(const side of [-1,1]){
      const zz=z+side*5.87;
      box(cutstone,x*CELL,0,zz,.42,4.87,.55);
      box(metal,x*CELL,2.01,zz-side*.34,.29,.51,.32);
      box(ember,x*CELL,2.21,zz-side*.34,.22,.21,.23);
    }
  }
  const rx=SKY_FIXTURES['sky-release'].x*CELL+.69;
  cylinder(cutstone,rx,z,0,.62,.86,12);
  ring(metal,rx,z,.86,.54,.33,.13);
  cylinder(mirror,rx,z,.94,.33,.045,12);
  const tubeStart=23.2*CELL,tubeEnd=26*CELL;
  for(let i=0;i<16;i++){
    const a=i/16*2*Math.PI,b=(i+1)/16*2*Math.PI;
    const edge=(x:number,y:number,r:number,t:number):Vec=>[x,y+Math.cos(t)*r,z+Math.sin(t)*r];
    quad(metal,edge(tubeStart,3.82,.38,a),edge(tubeStart,3.82,.38,b),
      edge(tubeEnd,4.52,.62,b),edge(tubeEnd,4.52,.62,a),[0,Math.cos(a),Math.sin(a)]);
    quad(mirror,[tubeStart,3.82,z],edge(tubeStart,3.82,.38,a),edge(tubeStart,3.82,.38,b),[tubeStart,3.82,z],[-1,0,0]);
  }
}

function westArchitecture(groups:Record<Material,number[]>){
  const {stone,cutstone,fieldstone,metal,wood,ember}=groups;
  const z=WEST_ENTRY.y*CELL;
  for(const x of [-.5,WEST_FLOOD_GATE.x-.5,20.5]){
    for(const side of [-1,1])box(cutstone,x*CELL,0,z+side*1.17,.48,3.54,.24);
    box(cutstone,x*CELL,3.34,z,.65,.27,CELL);
    box(stone,x*CELL,3.61,z,.35,1.59,CELL);
  }
  for(const x of [3.4,7.8,11.1,14.4,18.3,21.6,24.7,26.4]){
    const lampZ=z-(x>22?2.45:.39)*CELL;
    box(metal,x*CELL,1.78,lampZ,.23,.55,.26);
    box(ember,x*CELL,2.01,lampZ,.21,.23,.21);
  }
  const pump=WEST_FIXTURES['west-drain'],px=pump.x*CELL,pz=pump.y*CELL-.94;
  box(fieldstone,px,0,pz,1.55,1.12,.53);
  box(metal,px,1.05,pz,.23,.34,.58);
  for(let i=0;i<20;i++){
    const a=i/20*2*Math.PI,b=(i+1)/20*2*Math.PI;
    const edge=(t:number,r:number):Vec=>[px+Math.cos(t)*r,1.42+Math.sin(t)*r,pz+.31];
    quad(metal,edge(a,.46),edge(b,.46),edge(b,.37),edge(a,.37),[0,0,1]);
  }
  box(metal,px,1,pz+.32,.065,.84,.065);
  box(metal,px,1.39,pz+.32,.84,.065,.065);
  for(const side of [-1,1]){
    box(metal,16.75*CELL,3.79,z+side*.83,12.5*CELL,.25,.24);
    box(cutstone,23.1*CELL,.03,z+side*2.9,.7,4.76,.7);
    box(cutstone,26.5*CELL,.03,z+side*2.9,.7,4.76,.7);
    box(wood,24.9*CELL,.025,z+side*4.85,7.8,.22,.71);
  }
  for(const key of ['west-merrin','west-covenant','west-release'] as const){
    const fixture=WEST_FIXTURES[key];
    archiveTable(groups,fixture.x*CELL,fixture.y*CELL+(key==='west-merrin'?-.72:.76));
  }
  const rest=WEST_FIXTURES['west-rest'];
  box(wood,rest.x*CELL,.02,rest.y*CELL+.78,1.2,.51,.61);
  box(ember,rest.x*CELL,.55,rest.y*CELL+.78,.16,.22,.14);
}

function assizeArchitecture(groups:Record<Material,number[]>){
  const {stone,cutstone,fieldstone,metal,wood,roof,ember,mirror}=groups;
  const z=ASSIZE_ENTRY.y*CELL;
  for(const x of [-.5,19.5]){
    for(const side of [-1,1])box(cutstone,x*CELL,0,z+side*1.17,.48,3.54,.24);
    box(cutstone,x*CELL,3.34,z,.65,.27,CELL);
    box(stone,x*CELL,3.61,z,.35,1.59,CELL);
  }
  for(const [x,y,h] of [[5,-5,2.4],[8,-6,3.8],[11,-4,2.1],[14,-7,4.2],[17,-5,1.9]]){
    box(fieldstone,x*CELL,-4,y*CELL,2.15,h+4,2.2);
    cone(roof,x*CELL,y*CELL,h,1.57,2.2,4);
  }
  for(const x of [20.4,22.7,25.9]){
    for(const side of [-1,1]){
      const zz=z+side*2.99;
      box(cutstone,x*CELL,0,zz,.73,.28,.7);
      cylinder(cutstone,x*CELL,zz,.28,.24,4.25,12);
      box(cutstone,x*CELL,4.53,zz,.71,.24,.68);
      box(wood,x*CELL,3.77,z+side*7.58,.084,.085,1.18);
      box(roof,x*CELL,2.16,z+side*7.6,1.02,1.62,.043);
      box(metal,x*CELL,2.94,z+side*7.53,.39,.066,.044);
    }
    box(cutstone,x*CELL,4.79,z,.48,.24,7.15);
  }
  for(const [x,y] of [[3.5,3.61],[8.2,9.42],[13.2,6.42],[15.4,9.39],[18.2,3.62],[23.25,1.51],[25.5,6.46]]){
    box(metal,x*CELL,1.8,y*CELL,.25,.53,.26);
    box(ember,x*CELL,2.02,y*CELL,.24,.24,.24);
  }
  const cord=ASSIZE_FIXTURES['assize-cord'];
  const bellX=cord.x*CELL,bellZ=cord.y*CELL+.9;
  for(const side of [-1,1])box(wood,bellX+side*.61,0,bellZ,.15,3.31,.26);
  box(wood,bellX,3.14,bellZ,1.48,.2,.29);
  for(const [r,y,h] of [[.62,2.06,.12],[.52,2.18,.34],[.39,2.52,.23],[.25,2.75,.16]]){
    cylinder(metal,bellX,bellZ,y,r,h,18);
  }
  cylinder(metal,bellX,bellZ,1.83,.12,.43,10);
  const bench=ASSIZE_FIXTURES['assize-order'];
  const px=bench.x*CELL+.72;
  box(wood,px,0,z,1.05,1.18,3.23);
  box(cutstone,px,1.15,z,1.13,.14,3.41);
  box(mirror,px-.18,1.29,z,.36,.045,.53);
  const rest=ASSIZE_FIXTURES['assize-rest'];
  box(wood,rest.x*CELL,.015,rest.y*CELL+.78,1.13,.49,.61);
  box(ember,rest.x*CELL,.53,rest.y*CELL+.78,.16,.22,.14);
}

function estuaryArchitecture(groups:Record<Material,number[]>){
  const {sea,fieldstone,wood,roof,mountain,metal,brick,ember,cutstone}=groups;
  // The stone causeway and quay stand above the open estuary.
  quad(sea,[-180,-.61,-145],[155,-.61,-145],[155,-.61,155],[-180,-.61,155],[0,1,0],[0,0,42,42]);
  // Low islands on the far side of the estuary, clear of the merged forest.
  for(let i=0;i<10;i++){
    cone(mountain,-65+i*22,-64-10*Math.cos(i*1.5),-4,16+5*Math.sin(i*4),13+7*Math.cos(i*3)**2,7);
  }
  const terrain=REGION_WORLDS.estuary.map;
  for(let y=0;y<terrain.length;y++)for(let x=0;x<terrain[y].length;x++){
    if(terrain[y][x]!=='.'||x===ESTUARY_LINK.x&&y===ESTUARY_LINK.y||isFloatingWalkway({x,y}))continue;
    if(x<=8||x>=21||y<=5){
      box(x>=21&&y>=9?wood:fieldstone,x*CELL,-1,y*CELL,CELL,.99,CELL);
      if((x<=8&&y===12||x===21&&y>=8||x===19&&y<=5)&&(x+y)%2!==0){
        const edge=x<=8?1.17:y<=5?-1.17:1.17;
        const px=x*CELL+(x>8?edge:0),pz=y*CELL+(x<=8?edge:0);
        cylinder(wood,px,pz,-.85,.135,1.65,9);
        cylinder(metal,px,pz,.58,.145,.08,9);
      }
    }
  }
  box(fieldstone,15.2*CELL,-.68,10*CELL,14*CELL,.62,9.9*CELL);
  for(const x of [8.5,10.5,12.5,14.5,16.5]){
    box(fieldstone,x*CELL,0,14.43*CELL,1.72,.43,.32);
    box(cutstone,x*CELL,.43,14.43*CELL,1.86,.1,.41);
  }
  for(const [x,z] of [[12.7,9],[17.9,10.8],[19.7,7.3],[21.4,11.3],[21.8,9.7]]){
    cylinder(wood,x*CELL,z*CELL,0,.32,.69,12);
    for(const ringY of [.11,.51])ring(metal,x*CELL,z*CELL,ringY,.34,.32,.08);
  }
  // The bonded warehouse is visible across the basin from the quay.
  const warehouseX=(FLOATING_WALKWAY.end+1.45)*CELL,warehouseZ=FLOATING_WALKWAY.y*CELL;
  box(fieldstone,warehouseX,-.95,warehouseZ,5.4,1,9.4);
  box(wood,warehouseX,0,warehouseZ,5.2,4.5,8.8);
  box(roof,warehouseX,4.48,warehouseZ,5.6,.3,9.3);
  box(cutstone,warehouseX-2.64,0,warehouseZ,1.2,2.64,2.3);
  box(wood,warehouseX-3.31,.14,warehouseZ,.14,2.2,1.74);
  for(const side of [-1,1]){
    box(metal,warehouseX-2.69,2.2,warehouseZ+side*2.7,.11,1.03,1.25);
    box(ember,warehouseX-2.75,2.33,warehouseZ+side*2.7,.1,.41,.48);
  }
  const jettyX=SALTREACH_FERRY.x*CELL,jettyZ=SALTREACH_FERRY.y*CELL;
  for(const d of [-.96,.96])cylinder(wood,jettyX+1.08,jettyZ+d,-.75,.115,1.42,10);
  ferry(groups,jettyX+2.18,jettyZ);
  // Bell tower with a visible bronze bell recessed below its roof.
  const tx=BELL_STEPS.x*CELL,tz=(BELL_STEPS.y-1.19)*CELL;
  box(fieldstone,tx,0,tz,3.45,5.15,3.50);
  box(cutstone,tx,4.95,tz,3.82,.32,3.83);
  for(const dx of [-1.45,1.45])for(const dz of [-1.43,1.43])
    box(fieldstone,tx+dx,5.24,tz+dz,.43,2.2,.43);
  cylinder(metal,tx,tz,5.69,.49,.99,18);
  cylinder(brick,tx,tz,5.62,.65,.19,18);
  cylinder(metal,tx,tz,5.52,.12,.22,10);
  box(wood,tx,6.66,tz,2.98,.16,.25);
  box(cutstone,tx,7.36,tz,3.92,.25,3.92);
  cone(roof,tx,tz,7.58,2.8,1.93,4);
  for(const dx of [-.83,.83])box(cutstone,tx+dx,0,tz+1.82,.22,2.27,.29);
  box(cutstone,tx,2.16,tz+1.82,1.9,.27,.39);
  for(const [x,y] of [[SLUICE_WHEEL.x,SLUICE_WHEEL.y],[TIDE_GATE.x,TIDE_GATE.y]]){
    const z=y*CELL-.92;
    box(fieldstone,x*CELL,0,z,1.14,.83,.45);
    box(cutstone,x*CELL,.78,z,1.22,.13,.58);
  }
  // Heavy lock walls frame the steps, leaving the walkway clear.
  for(const side of [-1,1]){
    const x=(LOCK_STAIRS.x+side*.56)*CELL;
    box(fieldstone,x,0,(LOCK_STAIRS.y-.3)*CELL,.47,1.42,2.95);
    box(cutstone,x,1.41,(LOCK_STAIRS.y-.3)*CELL,.58,.15,3.11);
  }
  {
    const bx=24.1*CELL,bz=4.8*CELL;
    for(let i=-6;i<=6;i++){
      const width=1.01*(1-(i/7)**2);
      box(wood,bx,-.62,bz+i*.39,width,.55,.4);
      box(roof,bx,-.12,bz+i*.39,width*.88,.10,.4);
    }
    box(wood,bx,-.15,bz,.09,2.96,.09);
    box(wood,bx,1.92,bz,.08,.09,1.6);
    box(ember,bx,.52,bz+.85,.14,.21,.14);
  }
}

function lockworksArchitecture({metal,cutstone,wood,crystal,water}:Record<Material,number[]>){
  for(const [x,z] of LOCK_FRAMES){
    for(const side of [-1,1]){
      box(cutstone,(x+side*.43)*CELL,0,z*CELL,.19,3.6,.29);
      box(metal,(x+side*.4)*CELL,1.25,z*CELL,.1,.24,.22);
      box(crystal,(x+side*.38)*CELL,1.49,z*CELL,.15,.22,.15);
    }
    box(cutstone,x*CELL,3.27,z*CELL,CELL,.22,.35);
    for(const s of [-1,1]){
      const u=(x+s*.43)*CELL;
      box(metal,u,.18,z*CELL,.26,.64,.38);
      for(let j=0;j<7;j++)box(crystal,u-s*.13,.43+j*.12,z*CELL,.035,.027,j%3===0?.28:.12);
    }
  }
  for(const s of [-1,1]){
    const x=2*CELL+s*.91;
    box(metal,x,2.74,10*CELL,.22,.22,4*CELL);
    for(let i=0;i<6;i++)box(cutstone,x,2.68,8*CELL+.02+i*1.27,.32,.34,.15);
  }
  const gateX=BELL_BARRIER.x*CELL,gateZ=BELL_BARRIER.y*CELL+.95;
  for(const side of [-1,1])box(cutstone,gateX+side*1.15,0,gateZ,.34,3.31,.41);
  box(cutstone,gateX,3.13,gateZ,2.65,.25,.46);
  const relay=EXPEDITION_FIXTURES.signal;
  box(cutstone,relay.x*CELL,0,relay.y*CELL-.84,1.16,.9,.56);
  box(metal,relay.x*CELL,.9,relay.y*CELL-.84,.96,.4,.51);
  for(let i=-1;i<=1;i++)box(metal,relay.x*CELL+i*.23,1.22,relay.y*CELL-.68,.08,.22,.12);
  // Shallow brine along the walls gives the sump a visible waterline.
  for(const [x,y] of [[15,11],[18,13],[24,9],[24,11],[21,15],[25,16]]){
    const wx=x*CELL,wz=y*CELL;
    quad(water,[wx-1.1,.025,wz-1.15],[wx+1.1,.025,wz-1.15],[wx+1.1,.025,wz+1.15],[wx-1.1,.025,wz+1.15],[0,1,0]);
  }
  for(const z of [1.54,3.68]){
    box(wood,13.9*CELL,0,z*CELL,1.1,.54,.64);
    for(const dx of [-.43,.43])box(metal,13.9*CELL+dx,.04,z*CELL,.11,.54,.66);
  }
}


function archiveTable(groups:Record<Material,number[]>,x:number,z:number){
  const {wood,cutstone,metal}=groups;
  box(wood,x,.72,z,1.18,.12,.56);
  for(const side of [-1,1])box(wood,x+side*.49,0,z,.13,.74,.47);
  box(cutstone,x,.84,z,.53,.043,.36);
  for(const side of [-1,1])box(metal,x+side*.16,.88,z+.1,.028,.015,.16);
}

function annealingArchitecture(groups:Record<Material,number[]>){
  lehrTracks(groups);
  const {brick,metal,wood,cutstone,coolglass}=groups;
  for(const burner of [EXPEDITION_FIXTURES.westBurner,EXPEDITION_FIXTURES.eastBurner]){
    const x=burner.x*CELL,z=burner.y*CELL-.84;
    box(brick,x,0,z,1.52,1.22,.58);
    box(cutstone,x,1.2,z,1.64,.18,.71);
    box(metal,x,1.39,z,.28,3.31,.34);
    box(metal,x,.41,z+.31,1.12,.58,.08);
    for(const side of [-1,1])box(brick,x+side*.56,.23,z+.39,.23,.88,.47);
  }
  const ledger=EXPEDITION_FIXTURES.ledger;
  archiveTable(groups,ledger.x*CELL,ledger.y*CELL-.82);
  for(const [x,y] of [[3,12],[3,13],[7,11],[10,4],[12,4],[18,4],[15,12]]){
    const wx=x*CELL-.94,wz=y*CELL;
    box(wood,wx,0,wz,.55,1.38,1.18);
    for(const h of [.45,.94,1.36])box(coolglass,wx+.29,h,wz,.16,.28,.78);
  }
  for(let x=7;x<=16;x++){
    box(metal,x*CELL,3.55,5*CELL,CELL,.28,.32);
    box(brick,x*CELL,3.87,5*CELL,.26,.8,.3);
  }
}

function warehouseArchitecture(groups:Record<Material,number[]>){
  hangingLamps(groups,FREIGHT_LAMPS,REGION_WORLDS.warehouse.ceiling);
  const {wood,metal,fieldstone}=groups;
  const freight=EXPEDITION_FIXTURES.freight;
  archiveTable(groups,freight.x*CELL,freight.y*CELL-.8);
  for(const [x,y] of [[2,10],[8,11],[4,14],[3,2],[7,4],[14,3],[17,5],[16,13],[12,11],[14,7]]){
    const wx=x*CELL-.87,wz=y*CELL;
    box(wood,wx,0,wz,.84,.84,1.16);
    box(wood,wx,.85,wz-.12,.71,.65,.65);
    for(const side of [-1,1])box(metal,wx+.43,.09,wz+side*.43,.06,.62,.11);
  }
  for(const [x,y] of [[3,3],[7,3],[3,11],[7,11],[14,3],[17,3],[12,12],[15,12]]){
    box(wood,x*CELL-.9,0,y*CELL+.88,.21,5.5,.21);
    box(fieldstone,x*CELL-.9,0,y*CELL+.88,.41,.42,.41);
    box(wood,x*CELL,4.87,y*CELL+.88,CELL,.18,.3);
  }
}

function harbourArchitecture(groups:Record<Material,number[]>){
  const {wood,metal,sea,fieldstone,cutstone,mountain,ember,roof,brick,glass}=groups;
  const centre=12*CELL;
  quad(sea,[-140,-.8,15],[195,-.8,15],[195,-.8,184],[-140,-.8,184],[0,1,0],[0,0,66,34]);
  // Layer two irregular ridgelines beyond the shipping channel.
  for(const band of [0,1]){
    const ridge=(i:number,base:boolean):Vec=>{
      const a=i*Math.PI/96,r=79+band*32+5*Math.sin(i*2.7);
      const h=4+band*6+4*Math.sin(a*7+band)+2*Math.cos(i*.63)+1.2*Math.sin(i*4.8);
      return [centre+r*Math.cos(a),base?-4:h,25+r*Math.sin(a)];
    };
    for(let i=0;i<96;i++){
      quad(mountain,ridge(i,true),ridge(i+1,true),ridge(i+1,false),ridge(i,false),[-Math.cos(i*.033),.17,-Math.sin(i*.033)]);
    }
  }
  // Arched entrance and the sea-facing retaining wall under the court.
  for(const edge of [-.5,5.5]){
    for(const s of [-1,1])box(cutstone,centre+s*1.19,0,edge*CELL,.25,3.2,.46);
    box(cutstone,centre,3.08,edge*CELL,CELL,.28,.48);
    box(fieldstone,centre,3.36,edge*CELL,CELL,1.84,.29);
  }
  for(const s of [-1,1]){
    box(fieldstone,centre+s*(29+CELL/2),-1.6,5.33*CELL,58,7,.81);
    for(let i=0;i<9;i++){
      const x=centre+s*(2.15+i*5.9),z=5.56*CELL;
      box(cutstone,x,-1.3,z,.7,7,.63);
      box(cutstone,x,5.47,z,.95,.25,.96);
      box(glass,x+s*2.85,2.65,z-.16,1.23,1.76,.08);
      box(wood,x+s*2.85,2.62,z-.08,.09,1.82,.12);
    }
    for(const dx of [6,14]){
      const x=centre+s*dx*CELL;
      cylinder(brick,x,11,-.8,3.16,9,12);
      ring(cutstone,x,11,7.88,3.42,3.07,.42);
      cone(roof,x,11,8.3,3.65,4.7,12);
    }
  }
  for(const y of [1,4]){
    box(metal,centre+1.14,1.7,y*CELL,.22,.71,.22);
    box(ember,centre+1.10,2.1,y*CELL,.21,.23,.25);
  }
  // Keep the seaward view open and outline each walkable edge with piles.
  HARBOUR.map.forEach((row,y)=>[...row].forEach((tile,x)=>{
    if(tile!=='.'||y<6)return;
    const px=x*CELL,pz=y*CELL;
    box(y<=9?fieldstone:wood,px,y<=9?-1.25:-.23,pz,CELL,y<=9?1.24:.22,CELL);
    for(const [dx,dy] of DIRECTIONS){
      if(!regionWall('harbour',x+dx,y+dy)||x===12&&y===22&&dy===1)continue;
      const ex=px+dx*1.24,ez=pz+dy*1.24;
      box(wood,ex,.47,ez,dx?.1:CELL,.1,dy?.1:CELL);
      box(wood,ex,-1.4,ez,.2,2.15,.2);
      box(metal,ex,.61,ez,.22,.081,.22);
    }
  }));
  for(const side of ['west','east'] as const){
    const beacon=HARBOUR_FIXTURES[`harbour-${side}`];
    const x=beacon.x*CELL,z=(beacon.y+BEACON_OFFSET)*CELL;
    for(let tier=0;tier<4;tier++){
      cylinder(tier===2?brick:cutstone,x,z,-1.4+1.45*tier,1.86-tier*.08,1.46,14);
    }
    const front=z-1.82;
    box(wood,x,.02,front,.97,2.13,.14);
    box(metal,x,1.74,front-.1,1.04,.08,.08);
    box(metal,x+.32,.94,front-.1,.12,.15,.12);
    for(const s of [-1,1])box(fieldstone,x+s*.59,0,front,.23,2.26,.33);
    box(cutstone,x,2.14,front,1.55,.29,.45);
    box(glass,x,2.89,z-1.7,.64,.74,.09);
    box(wood,x,2.89,z-1.78,.055,.74,.06);
    for(const y of [.43,3.87,4.34])ring(cutstone,x,z,y,2.02,1.7,.19);
    cylinder(metal,x,z,4.51,1.46,.21,12);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      cylinder(metal,x+1.22*Math.cos(a),z+1.22*Math.sin(a),4.6,.068,1.94,6);
    }
    cone(roof,x,z,6.51,1.88,1.74,8);
    cylinder(metal,x,z,8.13,.052,.83,6);
    // Brass striker in reach on the platform.
    const bx=x+(side==='west'?-.36:.36),bz=beacon.y*CELL+1.02;
    cylinder(metal,bx,bz,.01,.23,.89,8);
    cylinder(cutstone,bx,bz,.9,.36,.15,8);
    cylinder(ember,bx,bz,1.06,.13,.23,8);
    ring(metal,bx,bz,1.27,.28,.2,.08);
    for(const s of [-1,1])box(metal,bx+s*.2,1.03,bz,.04,.27,.04);
  }
  const hut=HARBOUR_FIXTURES['harbour-rest'],hx=hut.x*CELL,hz=hut.y*CELL;
  for(const dx of [-1,1])for(const dz of [-1,1])box(wood,hx+dx,0,hz+dz,.14,2.48,.14);
  cone(roof,hx,hz,2.46,2.13,1.06,4);
  box(wood,hx-.86,0,hz,.35,.46,1.7);
  box(ember,hx-.86,.46,hz,.19,.3,.19);
  const wreck=HARBOUR_FIXTURES['harbour-wreck'];
  for(let i=-5;i<=5;i++){
    const x=wreck.x*CELL+i*.42;
    box(wood,x,-1.2,wreck.y*CELL+2.35,.4,1.65+.38*Math.cos(i*4),1.3-i*i*.04);
  }
  box(wood,wreck.x*CELL,.02,wreck.y*CELL+.72,.77,.44,.47);
  box(metal,wreck.x*CELL,.46,wreck.y*CELL+.72,.8,.08,.51);
  for(const s of [-1,1]){
    box(wood,centre+s*1.15,-1,15.5*CELL,.22,4.12,.28);
    box(ember,centre+s*1.15,3.12,15.5*CELL,.18,.27,.18);
  }
}

function cisternArchitecture(groups:Record<Material,number[]>){
  const {stone,fieldstone,cutstone,metal,wood,water,ember,coolglass,shadow}=groups;
  const cx=PIVOT.x*CELL,cz=PIVOT.y*CELL,r=3.5*CELL;
  quad(water,[cx-r,-1.03,cz-r],[cx+r,-1.03,cz-r],[cx+r,-1.03,cz+r],[cx-r,-1.03,cz+r],[0,1,0],[0,0,5,5]);
  box(stone,cx,-2.62,cz,r*2,.24,r*2);
  cylinder(fieldstone,cx,cz,-2.5,1.1,2.48,24);
  cylinder(cutstone,cx,cz,-.09,1.3,.1,24);
  ring(metal,cx,cz,.012,1.22,1.13,.018);
  // Four arched openings face each end of the moving deck.
  for(const [dx,dy] of DIRECTIONS){
    const x=cx+dx*r,z=cz+dy*r;
    const beam=(offset:number,y:number,width:number,h:number,depth:number,group=stone)=>{
      box(group,x+dy*offset,y,z+dx*offset,dx?depth:width,h,dy?depth:width);
    };
    for(const s of [-1,1]){
      beam(s*2*CELL,-2.5,CELL*3,8.3,.24);
      beam(s*1.41,0,.27,3.4,.53,cutstone);
      for(const offset of [2.4,6.65]){
        const px=x+dy*s*offset-dx*.81,pz=z+dx*s*offset-dy*.81;
        cylinder(fieldstone,px,pz,-2.4,.43,7.68,12);
        for(const y of [-.8,4.82,5.17])cylinder(cutstone,px,pz,y,.62,.27,12);
      }
      for(let j=0;j<4;j++)beam(s*(1.17-.15*j),2.57+j*.18,.34+.3*j,.21,.56,cutstone);
    }
    beam(0,3.28,CELL,2.52,.24);
    beam(0,3.28,2.86,.19,.5,cutstone);
    beam(0,-2.45,CELL,2.44,.15,fieldstone);
    beam(0,5.42,2*r,.32,1.88,cutstone);
    for(let i=-5;i<=5;i++){
      const h=2.3+1.23*Math.cos(i*.94);
      const px=x+dy*i*.34-dx*1.72,pz=z+dx*i*.34-dy*1.72;
      cylinder(metal,px,pz,5.8-h*.53,.13,h*.53,10);
      cylinder(coolglass,px,pz,5.8-h*.53-.08,.12,.078,10);
    }
  }
  // The brass stop below the south arch recalls a stranded deck after a retreat.
  box(metal,cx+.87,0,16*CELL,.27,1.02,.27);
  box(ember,cx+.87,1.02,16*CELL,.2,.13,.2);
  const book=CISTERN_FIXTURES['cistern-book'];
  box(wood,book.x*CELL,.01,book.y*CELL-.78,1.46,.86,.54);
  box(ember,book.x*CELL,.88,book.y*CELL-.78,.52,.06,.37);
  const felt=CISTERN_FIXTURES['cistern-felt'];
  box(wood,felt.x*CELL,0,felt.y*CELL+.84,1.64,.8,.42);
  box(shadow,felt.x*CELL,.82,felt.y*CELL+.84,1.34,.31,.3);
  for(const [x,y,count] of [[2,7,3],[3,18,5],[10.6,1,4],[13.4,1,4]]){
    for(let i=0;i<count;i++){
      const px=x*CELL+(i-(count-1)/2)*.48,pz=y*CELL+(y===18?.9:-.85);
      const h=2.32+i*.59;
      cylinder(i%2?cutstone:metal,px,pz,0,.2,h,12);
      ring(metal,px,pz,h,.25,.16,.12);
      box(ember,px,1.18,pz+(y===18?-.2:.2),.22,.11,.06);
    }
  }
  for(const s of [-1,1])box(cutstone,cx+s*.91,0,.62*CELL,.25,2.62,.45);
  box(cutstone,cx,2.37,.62*CELL,2.17,.29,.45);
  box(shadow,cx,.01,.51*CELL,1.61,2.39,.025);
  // The stair landing faces the way back to the fountain.
  for(let i=0;i<5;i++)box(fieldstone,cx,0,23*CELL+.33+i*.2,1.77,.12*(i+1),.2);
  box(wood,cx,.6,23.47*CELL,1.66,2.45,.12);
}

export function bridgeDeck(angle:number){
  const deck:number[]=[];
  for(const sign of [-1,1]){
    box(deck,0,-.24,sign*2*CELL,2.18,.24,3*CELL);
    for(const edge of [-1,1]){
      for(let j=0;j<6;j++)box(deck,edge*.99,-.11,sign*(1.58+j*1.41),.11,.86,.11);
      box(deck,edge*.99,.69,sign*2*CELL,.115,.09,3*CELL-.29);
    }
  }
  const sin=Math.sin(angle),cos=Math.cos(angle);
  for(let i=0;i<deck.length;i+=8){
    const x=deck[i],z=deck[i+2],nx=deck[i+3],nz=deck[i+5];
    deck[i]=PIVOT.x*CELL+x*cos+z*sin;
    deck[i+2]=PIVOT.y*CELL+z*cos-x*sin;
    deck[i+3]=nx*cos+nz*sin;
    deck[i+5]=nz*cos-nx*sin;
  }
  return deck;
}

function dressSquare({wood,metal,cutstone,fieldstone,roof,ember,shadow,glass,coolglass,crystal,awning,leaf}:Record<Material,number[]>){
  const cx=10*CELL,cz=8*CELL;
  cylinder(shadow,cx,cz,.005,1.31,.009,32);
  for(let i=0;i<7;i++){
    const a=i*Math.PI/3,r=i?.24:0,h=i?.56+.17*(i%3):1.23;
    const point=(k:number,t:number,width:number):Vec=>[
      cx+Math.cos(a)*r*(1+1.5*t)+width*Math.cos(k*Math.PI/3),
      1.24+t*h,cz+Math.sin(a)*r*(1+1.5*t)+width*Math.sin(k*Math.PI/3)];
    for(let k=0;k<6;k++){
      const n:Vec=[Math.cos(k*Math.PI/3),.18,Math.sin(k*Math.PI/3)];
      const l=point(k,.72,.127),b=point(k+1,.72,.127),tip=point(k,1,0);
      quad(k%3===0?crystal:coolglass,point(k,0,.068),point(k+1,0,.068),b,l,n);
      quad(k%2?crystal:coolglass,l,b,tip,tip,n);
    }
  }
  // Existing tower footprint, on the east side of the hall.
  const x=13*CELL,z=2.5*CELL;
  box(fieldstone,x,6.45,z,2.7,1.84,3.8);
  for(const y of [6.5,8.2,10.6])box(cutstone,x,y,z,3.04,.23,4.04);
  for(const s of [-1,1])for(const q of [-1,1]){
    box(fieldstone,x+s*1.14,8.4,z+q*1.59,.48,2.24,.6);
    box(cutstone,x+s*1.14,10.1,z+q*1.59,.66,.5,.75);
  }
  cylinder(wood,x,z,9.98,.09,.75);
  cylinder(metal,x,z,9.25,.47,.86);
  cone(metal,x,z,8.88,.8,.92,16);
  cylinder(ember,x,z,8.86,.79,.07);
  cylinder(metal,x,z,8.63,.13,.24);
  for(const s of [-1,1]){
    box(wood,x,10.43,z+s*1.6,2.8,.22,.33);
    box(wood,x+s*1.15,10.43,z,.33,.22,3.8);
  }
  for(let j=0;j<4;j++){
    const p=(k:number):Vec=>[x+(k===0||k===3?-1.79:1.79),10.82,z+(k<2?-2.29:2.29)];
    const peak:Vec=[x,14.7,z];
    quad(roof,p(j),p((j+1)%4),peak,peak,[Math.sin(j*Math.PI/2),.5,-Math.cos(j*Math.PI/2)],[0,0,2,2]);
  }
  cylinder(metal,x,z,14.5,.052,1.05,8);
  cone(ember,x,z,15.38,.14,.29,6);
  for(const b of REGION_WORLDS.village.buildings){
    const u=(b.x+(b.w-1)/2)*CELL,v=(b.y+(b.d-1)/2)*CELL,w=b.w*CELL/2,d=b.d*CELL/2,f=v+d;
    const l=w+.32,m=d+.34;
    quad(shadow,[u-l,.017,v-m],[u+l,.017,v-m],[u+l,.017,v+m],[u-l,.017,v+m],[0,1,0]);
    if(b.kind==='tower')continue;
    for(const s of [-1,1]){
      box(wood,u,b.h-.08,v+s*(d+.31),2*w+.79,.22,.24);
      for(let j=0;j<b.w;j++){
        const wx=u-w+(j+.5)*CELL;
        if(j===Math.floor(b.w/2))continue;
        for(const q of [-1,1]){
          box(wood,wx+q*.75,1.45,v+s*(d+.19),.29,1.08,.1);
          for(const y of [1.58,2.28])box(metal,wx+q*.75,y,v+s*(d+.25),.29,.046,.03);
        }
      }
    }
    if(b.kind==='hall'){
      for(const s of [-1,1]){
        box(cutstone,u+s*1.22,0,f+.82,.4,2.77,.4);
        box(fieldstone,u+s*1.22,0,f+.82,.63,.54,.63);
        quad(roof,[u+s*1.7,2.72,f],[u+s*1.7,2.72,f+1.14],[u,3.99,f+1.14],[u,3.99,f],[s,.9,0]);
        box(awning,u+s*4,1.32,f+.2,.77,3.36,.06);
        for(const y of [1.48,4.38])box(ember,u+s*4,y,f+.24,.77,.045,.02);
      }
      box(wood,u,2.55,f+.88,3.32,.22,.23);
      quad(wood,[u-1.6,2.74,f+1],[u+1.6,2.74,f+1],[u,3.96,f+1],[u,3.96,f+1],[0,0,1]);
      box(crystal,u,2.91,f+1.02,.16,.53,.04);
    }
    if(b.kind==='inn'||b.kind==='shop'){
      const inn=b.kind==='inn';
      for(let j=0;j<13;j++){
        const a=u-3.25+j*.5,cloth=j%2?(inn?awning:leaf):cutstone;
        quad(cloth,[a,3.26,f],[a+.5,3.26,f],[a+.5,2.81,f+1.13],[a,2.81,f+1.13],[0,1,.4]);
        box(cloth,a+.25,2.64,f+1.12,.5,.18,.04);
      }
      for(const s of [-1,1]){
        box(wood,u+s*3.1,0,f+.94,.12,2.86,.12);
        if(inn){
          box(metal,u+s*2.7,2.27,f+.95,.055,.56,.05);
          cylinder(ember,u+s*2.7,f+.95,1.91,.15,.4,6);
          cone(metal,u+s*2.7,f+.95,2.3,.24,.18,6);
        }else{
          box(wood,u+s*2.25,1.12,f+.42,1.33,.12,.62);
          for(let j=-2;j<=2;j++){
            const t=u+s*2.25+j*.24,m=[glass,crystal,coolglass,ember,glass][j+2],h=.2+.08*(j%2+1);
            cylinder(m,t,f+.53,1.24,.088,h,7);
            cylinder(m,t,f+.53,1.24+h,.037,.13,7);
          }
        }
      }
    }
  }
}


function hangingLamps({metal,ember}:Record<Material,number[]>,lamps:readonly (readonly [number,number,number])[],ceiling:number){
  for(const [x,h,y] of lamps){
    const u=x*CELL,v=y*CELL;
    cylinder(metal,u,v,h+.25,.023,ceiling-h-.25,6);
    cylinder(metal,u,v,ceiling-.12,.17,.12,8);
    cylinder(ember,u,v,h-.2,.14,.4,8);
    for(const k of [-1,1]){
      cylinder(metal,u,v,h+k*.21-.035,.195,.07,8);
      for(const j of [-1,1])box(metal,u+k*.11,h-.22,v+j*.11,.028,.44,.028);
    }
    cone(metal,u,v,h+.24,.26,.17,8);
  }
}

function furnaceHall({stone,metal,brick,kiln,heat,cutstone}:Record<Material,number[]>){
  for(const [x,y,w,d] of KILNS){
    const u=(x+(w-1)/2)*CELL,v=(y+(d-1)/2)*CELL;
    box(stone,u,0,v,w*CELL,1.1,d*CELL);
    box(brick,u,1.1,v,w*CELL-.6,2.8,d*CELL-.6);
    cone(stone,u,v,3.9,w*CELL*.5,1.5,12);
    cylinder(metal,u,v,4.3,.74,2.2,12);
    for(const h of [1.08,3.66])box(metal,u,h,v,w*CELL-.44,.17,d*CELL-.44);
    for(const s of [-1,1])for(const t of [-1,1]){
      box(cutstone,u+s*(w*CELL/2-.56),1.1,v+t*(d*CELL/2-.56),.66,2.77,.66);
    }
  }
  for(const {x,y,side} of KILN_MOUTHS){
    const u=x*CELL,v=y*CELL;
    box(stone,u,.23,v-side*.12,3.6,2.95,.58);
    for(const k of [-1,1])box(brick,u+1.48*k,.27,v+side*.22,.48,2.24,.5);
    box(cutstone,u,.34,v+side*.26,3.63,.24,.68);
    box(metal,u,2.37,v+side*.22,3.54,.21,.56);
    const front=v+side*.24;
    quad(kiln,[u-1.23,.58,front],[u+1.23,.58,front],[u+1.23,2.37,front],[u-1.23,2.37,front],[0,0,side]);
    for(let k=-2;k<=2;k++)box(metal,u+k*.45,.55,v+side*.36,.085,1.91,.094);
    // Fading pool with shadows from the fire bars. Kept below the floor rails.
    const far=v+side*5.8;
    quad(heat,[u-2.85,.012,v],[u+2.85,.012,v],[u+2.85,.012,far],[u-2.85,.012,far],[0,1,0]);
  }
  for(const z of [5,12]){
    for(const x of [9,13]){
      box(stone,x*CELL,0,z*CELL,1.8,.4,1.8);
      cylinder(metal,x*CELL,z*CELL,.4,.39,6.1,10);
      for(const h of [.46,1.03,4.65,5.88])cylinder(cutstone,x*CELL,z*CELL,h,.56,.19,10);
    }
    box(metal,11*CELL,5.8,z*CELL,11.9,.45,.54);
    for(let j=0;j<13;j++){
      const a=j*Math.PI/13,b=(j+1)*Math.PI/13;
      const p=(angle:number,r:number,d:number):Vec=>[11*CELL+4.83*r*Math.cos(angle),3.16+2.68*r*Math.sin(angle),z*CELL+d];
      for(const d of [-.24,.24])quad(brick,p(a,1,d),p(b,1,d),p(b,.88,d),p(a,.88,d),[0,0,Math.sign(d)]);
      quad(metal,p(a,.88,-.24),p(b,.88,-.24),p(b,.88,.24),p(a,.88,.24),[0,-1,0]);
    }
  }
}

function lehrTracks(groups:Record<Material,number[]>){
  const {metal,wood,brick,coolglass}=groups;
  hangingLamps(groups,WING_LAMPS,REGION_WORLDS.annealing.ceiling);
  // A low trolley track splits at the delivery bay, leaving both thresholds clear.
  for(const [x,y,end,vertical] of [[11,13,17,1],[4,13,10.76,0],[11.24,13,18,0],[6,5,15,0]]){
    const start=vertical?y:x,mid=(start+end)*CELL/2,length=(end-start)*CELL;
    for(const s of [-1,1]){
      if(vertical)box(metal,x*CELL+s*.56,.037,mid,.096,.052,length);
      else box(metal,mid,.037,y*CELL+s*.56,length,.052,.096);
    }
    for(let k=start*CELL;k<end*CELL;k+=.84){
      if(vertical)box(wood,x*CELL,.01,k,1.58,.034,.17);
      else box(wood,k,.01,y*CELL,.17,.034,1.58);
    }
  }
  for(const y of [15.2,16.9]){
    const x=11*CELL,z=y*CELL;
    for(const s of [-1,1]){
      box(brick,x+s*1.17,0,z,.23,3.07,.42);
      box(metal,x+s*1.09,2.71,z,.37,.31,.55);
    }
    box(brick,x,3,z,CELL,.42,.49);
    box(metal,x,2.94,z,CELL,.08,.54);
  }
  for(const s of [-1,1]){
    const x=11*CELL+s*1.04;
    box(metal,x,3.56,16*CELL,.16,.17,3*CELL);
    for(let i=0;i<8;i++){
      const z=15*CELL+i*.68;
      cylinder(metal,x,z,2.57,.016,.99,5);
      cylinder(coolglass,x,z,2.3,.075,.29,6);
    }
  }
}
