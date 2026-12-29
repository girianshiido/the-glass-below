import {scalesWindow} from './late-art.ts';
import {forestSurface,woodlandAtlas} from './forest-art.ts';
import {trailPixels} from './forest.ts';
import {bookTexture} from './industrial-art.ts';
import {royalStandard,mintLamps,skyLamps} from './royal-art.ts';
import {BASIN,FOUNTAIN_SHADER,reflectsBasin,spray} from './fountain.ts';
import {creatureMotion} from './creature-motion.ts';
import {COAST_SHADER,weatherMap,planking} from './coast-art.ts';
import {SEA_LEVEL,hull,cutter} from './maritime.ts';
import {CISTERN_STAGE,CISTERN_LIGHTS,PIVOT,BRIDGE_SECONDS} from './cistern-world.ts';
import {BEACON_OFFSET,HARBOUR_FIXTURES,HARBOUR_STAGE,COURT_QUAY,beaconLit} from './harbour-world.ts';
import {CREATURE_ATLASES} from './creature-frames.ts';
import {ASSIZE_FIXTURES,ASSIZE_GATES,ASSIZE_STAGE,assizeGateLocked} from './assize-world.ts';
import {WEST_FIXTURES,WEST_FLOOD_GATE,WEST_STAGE,WEST_ASSIZE_DOOR} from './west-weir.ts';
import {SKY_DOME,SKY_FIXTURES,SKY_STAGE,SKY_WEIR_DOOR} from './observatory-world.ts';
import {MINT_FIXTURES,MINT_GATES,MINT_SKY_DOOR,MINT_STAGE,mintGateLocked} from './mint-world.ts';
import {CAPITAL_COURT,CAPITAL_MINT_DOOR,CAPITAL_STAGE} from './capital-world.ts';
import {EXPEDITION_FIXTURES,FLOATING_WALKWAY,BELL_BARRIER,SERVICE_DOOR} from './expedition-world.ts';
import {keeperAccess,lowWater,burnersLit,pilingsGateOpen,wickglassEntryLocked,archiveSealLocked} from './expedition-state.ts';
import {ESTUARY_STAGE,BELL_STEPS,LOCK_STAIRS,SLUICE_WHEEL,TIDE_GATE} from './estuary-world.ts';
import {RIVER_GATE,RIVER_LAMPS,RIVER_LETTERS,RIVER_STAGE} from './river-world.ts';
import {PILINGS_FIXTURES,PILINGS_GATE,PILINGS_LAMPS} from './pilings-world.ts';
import {WICKGLASS_STAGE,WICKGLASS_ENTRIES,WICKGLASS_FIXTURES,WICKGLASS_LAMPS} from './wickglass-world.ts';
import {MERIDIAN_FIXTURES,MERIDIAN_LAMPS,MERIDIAN_ORDER,MERIDIAN_STAGE,MERIDIAN_THRESHOLD,WICKGLASS_LIFT} from './meridian-world.ts';
import {ARCHIVE_EXIT,ARCHIVE_LAMPS,ARCHIVE_SEALS,ARCHIVE_STAGE} from './root-archive.ts';
import {CRYPT_TORCHES,TORCH_HEIGHT,KILN_MOUTHS,WING_LAMPS,FREIGHT_LAMPS,LOCK_FRAMES} from './scene-lights.ts';
import {regionGeometry,appendInScene,bridgeDeck,coastalGateLeaves,COLORS,box as regionBox,quad as regionQuad} from './region-geometry.ts';
import type {Material} from './region-geometry.ts';
import {regionOf,REGION_WORLDS,regionOffset,isCoastalOutdoor,COASTAL_OUTDOORS,coastalGateOpen,GLASSWORKS_INTERIOR,isGlassworksInterior,regionScenePoint,regionRotation} from './region-world.ts';
import type {Zone} from './campaign.ts';
import {masonry,reliefMap,type Masonry} from './stone-art.ts';
import {makeFlame,flameUv,makeTorchMetal,torchGeometry,torchMount} from './torch-art.ts';
import {WIDTH,HEIGHT,wall,ENCOUNTERS,CHEST,SHRINE,GATE,EXIT} from './world.ts';
import {CREATURES,visibleEnemy,encounterActive,encounterDefinition} from './engine.ts';
import type {Game,Enemy} from './engine.ts';
import {creatureFrame,creatureLayout,battlePosition,VERTICAL_FOV,CAMERA_HEIGHT,DEFAULT_INSETS} from './combat-view.ts';
import type {CombatInsets} from './combat-view.ts';
export interface Camera {x:number;y:number;yaw:number}
const CELL=2.6,TOP=3.05;
const COURT_DISTRICT=['rootarchive','capital','mint','observatory','westweir','assize','harbour'] as const;
type Vec=[number,number,number];
const VERTEX=`attribute vec3 aPosition;attribute vec3 aNormal;attribute vec2 aUv;uniform mat4 uProjection;uniform mat4 uView;varying vec3 vWorld;varying vec3 vNormal;varying vec2 vUv;uniform vec2 uBreeze;
void main(){
  vWorld=aPosition;vNormal=aNormal;vUv=aUv;
  if(uBreeze.y>0.){
    float wave=sin(uBreeze.x*1.68+dot(aPosition.xz,vec2(.51,.28)))+.36*sin(uBreeze.x*3.1+aPosition.z*.83);
    float flex=uBreeze.y<1.5?min(.042,max(0.,aPosition.y)*.005):.028*fract(aUv.y*4.);
    vWorld.xz+=wave*flex*vec2(.86,.43);
  }
  gl_Position=uProjection*uView*vec4(vWorld,1.);
}`;
const FRAGMENT=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vWorld;varying vec3 vNormal;varying vec2 vUv;
uniform sampler2D uRelief;uniform float uDepth;uniform vec3 uReaction;uniform sampler2D uTexture;uniform sampler2D uTrailMask;uniform sampler2D uGrass;uniform vec3 uEye;uniform vec3 uTint;uniform float uMode;uniform float uAlpha;uniform vec3 uTorches[10];uniform float uTorchCount;uniform vec3 uLampTint;uniform vec3 uAmbient;uniform float uHeadlamp;uniform float uTime;uniform float uOutside;uniform vec3 uFogColor;uniform float uFogDensity;
${COAST_SHADER}
${FOUNTAIN_SHADER}
void main(){
if(uMirroring>.5&&vWorld.y<uSeaLevel&&abs(uMode-1.75)>.01)discard;
vec4 tex=texture2D(uTexture,vUv);
if(uMode>4.5){
  vec2 maskUv=vec2((vWorld.x/2.6-20.+.5)/25.,1.-(vWorld.z/2.6+2.+.5)/21.);
  vec3 bank=texture2D(uTrailMask,maskUv).rgb;
  float cloud=texture2D(uWeather,vWorld.xz*.052).b;
  float detail=texture2D(uWeather,vWorld.xz*.42).b;
  vec3 moss=texture2D(uGrass,vWorld.xz*.29).rgb;
  moss*=mix(vec3(.59,.51,.47),vec3(.87,1.09,.92),cloud);
  tex.rgb=mix(moss,tex.rgb*(.82+.33*detail),smoothstep(.0,1.,bank.r+(detail-.5)*.51));
  tex.rgb*=1.-bank.g*(.53-.26*detail)-.43*bank.b;
}
bool foliage=uMode>.29&&uMode<.4;
if(foliage){
  if(tex.a<.29)discard;
  tex.a=smoothstep(.23,.48,tex.a);
}
if(tex.a<.12)discard;float d=distance(vWorld,uEye);vec3 light=uAmbient;vec3 sheen=vec3(0.);
if(uMode<.5||uMode>4.5){
 vec3 face=normalize(vNormal),n=face;
 vec3 eye=normalize(uEye-vWorld);
 float occlusion=1.;
 float metal=abs(uMode-.12)<.01?1.:0.;
 float polish=metal*.22;
 if(uDepth>0.){
   vec3 relief=texture2D(uRelief,vUv).rgb;
   vec2 slope=(relief.rg*255.-128.)/128.;
   vec3 tangent=abs(face.y)>.9?vec3(1.,0.,0.):normalize(vec3(face.z,0.,-face.x));
   vec3 bitangent=cross(face,tangent);
   if(abs(face.y)>.9)bitangent=-bitangent;
   n=normalize(face+uDepth*(slope.x*tangent+slope.y*bitangent));
   occlusion=relief.b;
   vec2 p=vWorld.xz+vWorld.y*vec2(.43,.86);
   float stain=texture2D(uWeather,p*.094).b;
   float damp=(1.-smoothstep(.0,.92,vWorld.y))*(1.-stain);
   tex.rgb*=mix(vec3(.76,.81,.82),vec3(1.16,1.12,1.04),stain);
   tex.rgb*=1.-vec3(.29,.18,.16)*damp;
   polish=.032*max(face.y,0.)*(.25+damp);
 }
 vec3 sun=normalize(vec3(-.68,.74,.46));
 float incidence=max(0.,dot(n,sun));
 light*=.82+.14*n.y;
 light+=mix(vec3(.085,.102,.127),vec3(.52,.408,.265),uOutside)*incidence;
 sheen+=vec3(1.,.84,.61)*polish*pow(max(0.,dot(n,normalize(sun+eye))),24.)*uOutside;
 for(int i=0;i<10;i++){
   if(float(i)>=uTorchCount)break;
   vec3 delta=uTorches[i]-vWorld;
   vec3 l=normalize(delta);
   float phase=dot(uTorches[i].xz,vec2(.73,.41));
   float flicker=.95+.05*sin(uTime*7.+phase)*sin(uTime*11.3+phase);
   float power=4.3*flicker*(1.-uOutside)/(1.+dot(delta,delta)*.76);
   float diffuse=max(0.,dot(n,l));
   light+=uLampTint*power*(.22+.78*diffuse);
   float spec=pow(max(0.,dot(n,normalize(l+eye))),28.);
   sheen+=uLampTint*spec*power*polish*diffuse;
 }
 if(uHeadlamp>.5){
   vec3 delta=vWorld-uEye+vec3(0.,.4,0.);
   light+=vec3(.55,.64,.61)*2.3/(1.+dot(delta,delta)*.55);
 }
 if(abs(face.y)<.5)occlusion*=.54+.46*smoothstep(.0,.44,vWorld.y);
 light*=occlusion;
 sheen*=occlusion;
}else if(uMode<1.5){light=vec3(.82,.86,.83);}else{light=vec3(1.);}
if(foliage){
  float canopyLight=texture2D(uWeather,vWorld.xz*.076).b;
  float tip=fract(vUv.y*4.);
  float shade=uMode<.34?.76+.26*smoothstep(.7,6.,vWorld.y):.56+.61*tip;
  light*=shade*mix(vec3(.71,.81,.9),vec3(1.24,1.14,.91),canopyLight);
}
vec3 color=tex.rgb*light*uTint+sheen;
if(uMode<.5||uMode>4.5){
  vec3 excess=max(color-.76,vec3(0.));
  color=min(color,vec3(.76))+excess/(1.+4.2*excess);
}
if(abs(uMode-1.2)<.01){
  // The cutout remains intact until the last blow. Crystal fragments
  // then vanish along a narrow luminous edge within the original sprite.
  color+=vec3(.39,.27,.15)*uReaction.x;
  color+=vec3(.17,.048,.009)*uReaction.y;
  if(uReaction.z>0.){
    float grain=texture2D(uWeather,vUv*8.).b;
    float edge=grain*.68+.21+sin(dot(vUv,vec2(267.,431.)))*.07-uReaction.z;
    if(edge<0.)discard;
    color+=vec3(.62,.85,.98)*(1.-smoothstep(.0,.105,edge));
  }
}
if(abs(uMode-1.75)<.01){
  gl_FragColor=vec4(mix(color,coastalSky(normalize(vWorld-uEye)),uCoast),1.);
  return;
}
if(uMode>3.5&&uMode<3.96){
  if(uMode<3.67)color=springWater(normalize(uEye-vWorld),uMode<3.6?1.:0.);
  else if(uMode<3.78)color=springJet();
  else color=springCrystal(normalize(uEye-vWorld));
}else if(uMode>3.32&&uMode<3.5){
  if(uMode<3.42){
    color=seawater(normalize(uEye-vWorld),d);
  }else{
    vec3 waves=swell(vWorld.xz);
    float band=vUv.y+.17*waves.x+.09*sin(uTime*1.7+vWorld.x+vWorld.z);
    float froth=1.-smoothstep(.0,.56,abs(band));
    tex.a*=froth*clamp(.24+waves.z+waves.y*.7,0.,.66);
    color=vec3(.69,.86,.81);
  }
}else if(uMode>2.5&&uMode<2.9){
 // Disturb the reflected torchlight with crossing wave fronts.
 vec2 p=vWorld.xz;
 float a=sin(dot(p,vec2(2.4,3.8))+uTime*1.17);
 float b=sin(dot(p,vec2(-4.2,1.3))-uTime*.92);
 vec2 slope=.12*vec2(a,b)+.065*sin(p.yx*12.+vec2(b,a)*2.+uTime);
 vec3 normal=normalize(vec3(slope.x,1.,slope.y));
 vec3 ray=reflect(normalize(vWorld-uEye),normal);
 color=vec3(.039,.145,.16)+vec3(.08,.15,.17)*(.5+.25*(a+b));
 for(int i=0;i<10;i++){
   if(float(i)>=uTorchCount)break;
   vec3 delta=uTorches[i]-vWorld;
   float spec=pow(max(0.,dot(ray,normalize(delta))),46.);
   color+=vec3(.94,.56,.25)*spec/(1.+.014*dot(delta,delta));
 }
}else if(uMode>2.5&&uMode<3.5){float ripple=sin(length(vWorld.xz-vec2(26.,20.8))*27.-uTime*4.)*.5+.5;float glint=pow(max(0.,sin(vWorld.x*31.+vWorld.z*24.-uTime*2.)),20.);
if(uMode>3.1){float wave=vWorld.z*2.6+vWorld.x*.72-uTime*1.14;ripple=.52+.28*sin(wave)+.13*sin(vWorld.z*5.8-vWorld.x*1.33+uTime*.76);glint=pow(max(0.,sin(wave+sin(vWorld.x*.83+uTime*.19))),16.)*.25;}
color+=vec3(.1,.17,.19)*ripple+vec3(.45,.56,.6)*glint;}if(uMode>3.96&&uMode<4.5){float fresnel=pow(1.-abs(dot(normalize(vNormal),normalize(uEye-vWorld))),3.);color+=vec3(.22,.3,.35)*fresnel;}if(uMode>2.05&&uMode<2.45){
  float x=vUv.x*2.-1.,y=vUv.y;
  float pulse=.93+.07*sin(5.1*uTime+vWorld.x*1.4+vWorld.z*.6);
  if(uMode<2.25){
    float plumes=.13*sin(x*12.+sin(y*6.-uTime*4.))+.07*sin(23.*x+y*4.-uTime*3.);
    float core=clamp(1.13-y*.98-.52*x*x+plumes,0.,1.);
    color=mix(vec3(.48,.054,.013),vec3(1.,.51,.07),smoothstep(.0,.68,core));
    color+=vec3(.09,.4,.45)*smoothstep(.63,1.,core);
    color*=pulse;
  }else{
    float edge=1.-smoothstep(.21,.56+.42*y,abs(x));
    float bars=1.-.61*(1.-smoothstep(.04,.19,abs(sin(19.9*x/(1.+y*.85)))))*(1.-y);
    tex.a*=.49*pulse*edge*bars*(1.-y)*(1.-y);
    color=vec3(1.,.36,.055);
  }
}
float fog=1.-exp(-d*d*uFogDensity);
if(foliage||abs(uMode-.24)<.01)fog+=.34*(1.-exp(-d*d*.0013))*(1.-fog);
float drift=.8+.2*sin(vWorld.x*.16+uTime*.08)*sin(vWorld.z*.13-uTime*.05);fog+=uOutside*.15*(1.-exp(-d*.035))*exp(-max(0.,vWorld.y)*1.35)*drift;color=mix(color,uFogColor,min(.99,fog));gl_FragColor=vec4(color,tex.a*uAlpha);}`;
function projection(aspect:number,shiftY=0){const f=1/Math.tan(VERTICAL_FOV/2),n=.06,far=220;return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,shiftY,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]);}
function view(eye:Vec,yaw:number){const c=Math.cos(yaw),s=Math.sin(yaw);return new Float32Array([-s,0,-c,0,0,1,0,0,c,0,-s,0,s*eye[0]-c*eye[2],-eye[1],c*eye[0]+s*eye[2],1]);}
function quad(out:number[],a:Vec,b:Vec,c:Vec,d:Vec,n:Vec,uv=[0,0,1,1]){
  const[u0,v0,u1,v1]=uv;
  for(const[p,u,v]of [[a,u0,v0],[b,u1,v0],[c,u1,v1],[a,u0,v0],[c,u1,v1],[d,u0,v1]]as [Vec,number,number][])out.push(...p,...n,u,v);
}
function box(out:number[],x:number,y:number,z:number,w:number,h:number,d:number){
 const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h;
 quad(out,[a,y,c],[b,y,c],[b,t,c],[a,t,c],[0,0,-1]);quad(out,[b,y,e],[a,y,e],[a,t,e],[b,t,e],[0,0,1]);
 quad(out,[a,y,e],[a,y,c],[a,t,c],[a,t,e],[-1,0,0]);quad(out,[b,y,c],[b,y,e],[b,t,e],[b,t,c],[1,0,0]);quad(out,[a,t,c],[b,t,c],[b,t,e],[a,t,e],[0,1,0]);
}
interface Mesh {buffer:WebGLBuffer;count:number}
export class DungeonRenderer {
  private gl:WebGLRenderingContext;
  private program:WebGLProgram;
  private positions:number;private normals:number;private uvs:number;
  private uniforms:Record<string,WebGLUniformLocation|null>={};
  private walls:Mesh;private floor:Mesh;private ceiling:Mesh;
  private dynamic:Mesh;private ornament:Mesh;
  private wallTexture:WebGLTexture;private floorTexture:WebGLTexture;private white:WebGLTexture;private glow:WebGLTexture;private flame:WebGLTexture;private torchHalo:WebGLTexture;private torchMetal:WebGLTexture;
  private creatureAtlases:WebGLTexture[]=[];
  private residents:WebGLTexture|null=null;
  private reflection:WebGLTexture;
  private mirrorBuffer:WebGLFramebuffer;
  private mirrorDepth:WebGLRenderbuffer;
  private mirrorSize=[0,0];
  private reflectionKey='';
  private reflectionAt=-Infinity;
  private sky:WebGLTexture;private nightSky:WebGLTexture;private forestFloor:WebGLTexture;
  private trailMask:WebGLTexture;
  private regions=new Map<Zone,{material:Material;mesh:Mesh}[]>();
  private bridgeStops:[Mesh,Mesh];
  private coastalGates:{open:Mesh;closed:Mesh};
  private courtMeshes:{material:Material;mesh:Mesh}[]=[];
  private workshopMeshes:{material:Material;mesh:Mesh}[]=[];
  private outdoorMeshes:{material:Material;mesh:Mesh}[]=[];
  private materials=new Map<Material,WebGLTexture>();
  private torchMeshes=new Map<string,{iron:Mesh;rim:Mesh;fuel:Mesh;embers:Mesh}>();
  private cryptTorches:Vec[]=CRYPT_TORCHES.map(p=>[p.x*CELL,TORCH_HEIGHT,p.y*CELL]);
  private cisternTorches:Vec[]=CISTERN_LIGHTS.map(([x,z])=>[x*CELL,TORCH_HEIGHT,z*CELL]);
  private torches:Vec[]=[[2,1.72,.76],[.76,1.72,5],[8,1.72,4.76],[10,1.72,.76],[16,1.72,4.76],[17.24,1.72,11]].map(([x,y,z])=>[x*CELL,y,z*CELL]);
  public ready:Promise<void>;
  public error='';
  private fading?:Enemy;
  private fadeStart=0;
  private fade=0;
  private reduced=false;
  private combatInsets:CombatInsets={...DEFAULT_INSETS};
  setCombatInsets(insets:CombatInsets){this.combatInsets=insets;}
  constructor(public canvas:HTMLCanvasElement){
    const gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'low-power'});
    if(!gl)throw new Error('WebGL is required. Enable hardware acceleration in your browser.');this.gl=gl;
    const shader=(type:number,source:string)=>{const s=gl.createShader(type)!;gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s)??'Shader');return s;};
    this.program=gl.createProgram()!;gl.attachShader(this.program,shader(gl.VERTEX_SHADER,VERTEX));gl.attachShader(this.program,shader(gl.FRAGMENT_SHADER,FRAGMENT));gl.linkProgram(this.program);if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(this.program)??'WebGL');gl.useProgram(this.program);
    this.positions=gl.getAttribLocation(this.program,'aPosition');this.normals=gl.getAttribLocation(this.program,'aNormal');this.uvs=gl.getAttribLocation(this.program,'aUv');
    for(const name of ['uRelief','uDepth','uBreeze','uReaction','uWeather','uReflection','uScreen','uSun','uCoast','uMirroring','uSeaLevel','uProjection','uView','uEye','uTint','uMode','uAlpha','uTorches[0]','uTime','uOutside','uFogColor','uFogDensity','uTrailMask','uGrass','uTorchCount','uLampTint','uAmbient','uHeadlamp'])this.uniforms[name]=gl.getUniformLocation(this.program,name);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(.025,.065,.075,1);
    const sky=document.createElement('canvas');sky.width=512;sky.height=256;const sc=sky.getContext('2d')!,sg=sc.createLinearGradient(0,0,0,256);sg.addColorStop(0,'#183044');sg.addColorStop(.46,'#4d6878');sg.addColorStop(.8,'#a7ada0');sg.addColorStop(1,'#9eaa94');sc.fillStyle=sg;sc.fillRect(0,0,512,256);for(let k=0;k<34;k++){sc.fillStyle='#d7c6a50b';sc.beginPath();sc.ellipse((k*107)%512,80+(k*31)%65,42+(k*29)%80,1+k%4,0,0,Math.PI*2);sc.fill();}this.sky=this.texture(sky);
    const night=document.createElement('canvas');night.width=512;night.height=256;
    const nc=night.getContext('2d')!,ng=nc.createLinearGradient(0,0,0,256);
    ng.addColorStop(0,'#080e20');ng.addColorStop(.7,'#162942');ng.addColorStop(1,'#243b4a');
    nc.fillStyle=ng;nc.fillRect(0,0,512,256);
    for(let i=0;i<165;i++){
      const x=(i*127.63)%512,y=16+(i*83.719)%189;
      nc.fillStyle=i%13===0?'#dce4f9':'#99b6d2a0';
      nc.fillRect(x,y,i%13===0?1.6:.8,i%13===0?1.6:.8);
    }
    this.nightSky=this.texture(night);
    this.wallTexture=this.stone('stone');this.floorTexture=this.stone('floor');
    const white=document.createElement('canvas');white.width=white.height=2;white.getContext('2d')!.fillStyle='#ffffff';white.getContext('2d')!.fillRect(0,0,2,2);this.white=this.texture(white);
    const glow=document.createElement('canvas');glow.width=glow.height=128;const ctx=glow.getContext('2d')!,gr=ctx.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#fff6cf');gr.addColorStop(.13,'#ffc980');gr.addColorStop(.4,'#f58f4144');gr.addColorStop(1,'#f58f4100');ctx.fillStyle=gr;ctx.fillRect(0,0,128,128);this.glow=this.texture(glow);this.flame=this.texture(makeFlame());
    const halo=document.createElement('canvas');halo.width=halo.height=128;
    const hc=halo.getContext('2d')!,hg=hc.createRadialGradient(64,64,0,64,64,64);
    hg.addColorStop(0,'rgba(255,178,66,.66)');hg.addColorStop(.24,'rgba(255,132,34,.26)');hg.addColorStop(.65,'rgba(214,79,14,.07)');hg.addColorStop(1,'rgba(200,59,12,0)');
    hc.fillStyle=hg;hc.fillRect(0,0,128,128);this.torchHalo=this.texture(halo);this.torchMetal=this.texture(makeTorchMetal(),true);
    this.prepareTorches('legacy',this.torches,wall);
    this.prepareTorches('crypts',this.cryptTorches,(x,z)=>REGION_WORLDS.crypts.map[z]?.[x]!=='.');
    this.prepareTorches('cistern',this.cisternTorches,(x,z)=>REGION_WORLDS.cistern.map[z]?.[x]!=='.');
    const walls:number[]=[],floor:number[]=[],ceiling:number[]=[],ornament:number[]=[];
    for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
      if(wall(x,y))continue;const l=(x-.5)*CELL,r=(x+.5)*CELL,t=(y-.5)*CELL,b=(y+.5)*CELL;
      quad(floor,[l,0,t],[r,0,t],[r,0,b],[l,0,b],[0,1,0]);quad(ceiling,[l,TOP,b],[r,TOP,b],[r,TOP,t],[l,TOP,t],[0,-1,0]);
      if(wall(x,y-1))quad(walls,[l,0,t],[r,0,t],[r,TOP,t],[l,TOP,t],[0,0,1]);
      if(wall(x,y+1))quad(walls,[r,0,b],[l,0,b],[l,TOP,b],[r,TOP,b],[0,0,-1]);
      if(wall(x-1,y))quad(walls,[l,0,b],[l,0,t],[l,TOP,t],[l,TOP,b],[1,0,0]);
      if(wall(x+1,y))quad(walls,[r,0,t],[r,0,b],[r,TOP,b],[r,TOP,t],[-1,0,0]);
      // Projecting plinths, cornices and layered piers make the masonry read in real depth.
      for(const side of [-1,1]){
       if(wall(x+side,y)){
        const edge=side<0?l+.07:r-.07;
        box(walls,edge,0,y*CELL,.23,.22,CELL);box(walls,edge,2.67,y*CELL,.24,.14,CELL);
        box(walls,edge,0,t+.15,.32,2.75,.34);box(walls,edge,2.47,t+.15,.46,.24,.48);
        box(ornament,edge-side*.13,.25,t+.15,.025,2.15,.09);
       }
       if(wall(x,y+side)){
        const edge=side<0?t+.07:b-.07;
        box(walls,x*CELL,0,edge,CELL,.22,.23);box(walls,x*CELL,2.67,edge,CELL,.14,.24);
        box(walls,l+.15,0,edge,.34,2.75,.32);box(walls,l+.15,2.47,edge,.48,.24,.46);
        box(ornament,l+.15,.25,edge-side*.13,.09,2.15,.025);
       }
      }
      // Repeated stone vault ribs span the two corridor orientations, leaving the route clear.
      const east=!wall(x-1,y)||!wall(x+1,y),south=!wall(x,y-1)||!wall(x,y+1);
      if((x+y)%2===0)for(const alongX of [true,false]){
       if(alongX&&!east||!alongX&&!south)continue;
       for(let k=0;k<8;k++){
        const a=-CELL/2+k*CELL/8,b=a+CELL/8+.015;
        const ya=2.55+.45*Math.sin((a/CELL+.5)*Math.PI),yb=2.55+.45*Math.sin((b/CELL+.5)*Math.PI);
        if(alongX)quad(walls,[x*CELL-.11,ya,y*CELL+a],[x*CELL+.11,ya,y*CELL+a],[x*CELL+.11,yb,y*CELL+b],[x*CELL-.11,yb,y*CELL+b],[0,-1,0]);
        else quad(walls,[x*CELL+a,ya,y*CELL-.11],[x*CELL+b,yb,y*CELL-.11],[x*CELL+b,yb,y*CELL+.11],[x*CELL+a,ya,y*CELL+.11],[0,-1,0]);
       }
      }
    }
    this.ornament=this.mesh(ornament);this.walls=this.mesh(walls);this.floor=this.mesh(floor);this.ceiling=this.mesh(ceiling);this.dynamic=this.mesh([]);
    const emptyGroups=()=>{
      const groups={} as Record<Material,number[]>;
      for(const material of Object.keys(COLORS) as Material[])groups[material]=[];
      return groups;
    };
    const outdoorGroups=emptyGroups(),workshopGroups=emptyGroups(),courtGroups=emptyGroups();
    const meshOrder=(m:string)=>m==='spruce'||m==='fern'?4:m==='foam'?3:m==='water'||m==='sea'?2:m==='shadow'||m==='heat'?1:0;
    const meshes=(groups:Record<Material,number[]>)=>Object.entries(groups)
      .filter(([,vertices])=>vertices.length)
      .sort(([a],[b])=>meshOrder(a)-meshOrder(b))
      .map(([material,vertices])=>({material:material as Material,mesh:this.mesh(vertices)}));
    for(const zone of Object.keys(REGION_WORLDS) as Zone[]){
      const groups=regionGeometry(zone);
      const shared=isCoastalOutdoor(zone)?outdoorGroups:isGlassworksInterior(zone)?workshopGroups:COURT_DISTRICT.some(part=>part===zone)?courtGroups:undefined;
      if(shared){
        for(const material of Object.keys(groups) as Material[])appendInScene(zone,groups[material],shared[material]);
      }else this.regions.set(zone,meshes(groups));
    }
    this.outdoorMeshes=meshes(outdoorGroups);
    this.workshopMeshes=meshes(workshopGroups);
    this.courtMeshes=meshes(courtGroups);
    const roadOrigin=regionOffset('road');
    const gateMesh=(open:boolean)=>this.mesh(coastalGateLeaves(roadOrigin.x*CELL,roadOrigin.y*CELL,open));
    this.bridgeStops=[this.mesh(bridgeDeck(0)),this.mesh(bridgeDeck(Math.PI/2))];
    this.coastalGates={open:gateMesh(true),closed:gateMesh(false)};
    for(const material of ['wood','roof','plaster','grass','path','leaf']as Material[]){const c=document.createElement('canvas');c.width=c.height=256;const cx=c.getContext('2d')!;cx.fillStyle='#d2cbb9';cx.fillRect(0,0,256,256);let seed=713;for(let i=0;i<3500;i++){seed=(seed*1664525+1013904223)>>>0;const x=seed%256;seed=(seed*1664525+1013904223)>>>0;const y=seed%256;cx.fillStyle=i%2?'#20281b19':'#ffffff23';cx.fillRect(x,y,material==='wood'?1:3,material==='wood'?22:material==='grass'?8:2);}if(material==='roof'||material==='wood'){cx.strokeStyle='#182b2e55';cx.lineWidth=2;for(let y=0;y<256;y+=32){cx.beginPath();cx.moveTo(0,y);cx.lineTo(256,y);cx.stroke();if(material==='roof')for(let x=0;x<256;x+=48){cx.beginPath();cx.moveTo(x+(y%64?24:0),y);cx.lineTo(x+(y%64?24:0),y+32);cx.stroke();}}}if(material==='grass'){const pixels=cx.createImageData(256,256);for(let k=0;k<pixels.data.length;k+=4){seed=(seed*1664525+1013904223)>>>0;const shade=seed%23-11;pixels.data[k]=148+shade;pixels.data[k+1]=160+shade;pixels.data[k+2]=137+shade;pixels.data[k+3]=255;}cx.putImageData(pixels,0,0);cx.strokeStyle='#52684b35';cx.lineWidth=.6;for(let k=0;k<500;k++){seed=(seed*1664525+1013904223)>>>0;const x=seed%256;seed=(seed*1664525+1013904223)>>>0;const y=seed%256;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x+1,y-3);cx.stroke();}}this.materials.set(material,this.texture(c,true));}
    const mask=document.createElement('canvas');mask.width=mask.height=512;
    mask.getContext('2d')!.putImageData(new ImageData(trailPixels(512),512,512),0,0);
    this.trailMask=this.texture(mask);
    this.materials.set('bark',this.texture(forestSurface(true),true));
    this.materials.set('spruce',this.texture(woodlandAtlas(),true));
    this.forestFloor=this.texture(forestSurface(false),true);
    for(const kind of ['cobble','fieldstone','brick','cutstone'] as const)this.materials.set(kind,this.stone(kind));
    this.materials.set('cliff',this.materials.get('cutstone')!);
    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_2D,this.white);
    gl.uniform1i(this.uniforms.uRelief,5);
    gl.activeTexture(gl.TEXTURE0);
    this.materials.set('rose',this.texture(scalesWindow(),true));
    this.materials.set('books',this.texture(bookTexture(),true));
    this.materials.set('standard',this.texture(royalStandard(),true));
    this.materials.set('deck',this.texture(planking(),true));
    this.reflection=this.texture(white);
    this.mirrorBuffer=gl.createFramebuffer()!;
    this.mirrorDepth=gl.createRenderbuffer()!;
    const weather=this.texture(weatherMap(),true);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D,weather);
    gl.uniform1i(this.uniforms.uWeather,4);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D,this.reflection);
    gl.uniform1i(this.uniforms.uReflection,3);
    gl.activeTexture(gl.TEXTURE0);
    const pane=document.createElement('canvas');pane.width=pane.height=256;const pc=pane.getContext('2d')!,pg=pc.createLinearGradient(0,0,210,256);pg.addColorStop(0,'#26434d');pg.addColorStop(.28,'#7f9694');pg.addColorStop(.46,'#adac8a');pg.addColorStop(.53,'#304e59');pg.addColorStop(.64,'#b7955b');pg.addColorStop(1,'#e3b46e');pc.fillStyle=pg;pc.fillRect(0,0,256,256);pc.fillStyle='#0e222553';pc.fillRect(0,0,23,256);pc.fillRect(232,0,24,256);pc.strokeStyle='#d5ece64a';pc.lineWidth=8;for(const x of [-90,50,190,330]){pc.beginPath();pc.moveTo(x,0);pc.lineTo(x-110,256);pc.stroke();}for(let y=0;y<256;y+=12){pc.strokeStyle='#cae5e91c';pc.lineWidth=1;pc.beginPath();pc.moveTo(0,y);pc.bezierCurveTo(64,y+7,128,y-9,256,y+3);pc.stroke();}pc.strokeStyle='#172c30cc';pc.lineWidth=3;for(const slope of [-1,1])for(let i=-4;i<6;i++){pc.beginPath();pc.moveTo(i*75,0);pc.lineTo(i*75+slope*256,256);pc.stroke();}this.materials.set('glass',this.texture(pane));this.materials.set('coolglass',this.texture(pane));
    const mirror=document.createElement('canvas');
    mirror.width=mirror.height=192;
    const mcx=mirror.getContext('2d')!,mercury=mcx.createLinearGradient(0,0,158,192);
    mercury.addColorStop(0,'#1a2636');mercury.addColorStop(.38,'#718f97');mercury.addColorStop(.46,'#bbcbc5');
    mercury.addColorStop(.53,'#39545c');mercury.addColorStop(.86,'#718185');mercury.addColorStop(1,'#243742');
    mcx.fillStyle=mercury;mcx.fillRect(0,0,192,192);
    for(let i=0;i<420;i++){
      const x=(i*83)%193,y=(i*67)%191;
      mcx.fillStyle=i%3?'#3b505b25':'#dae4d235';
      mcx.fillRect(x,y,1+i%3,1+i%2);
    }
    this.materials.set('mirror',this.texture(mirror));
    const bestiary=Promise.all(CREATURE_ATLASES.map(({file})=>this.loadAtlas(file)));
    this.ready=Promise.all([bestiary,this.loadResidents(),this.loadSurfaces()])
      .then(([atlases])=>{this.creatureAtlases=atlases;})
      .catch(error=>{this.error=String(error);throw error;});
    canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();this.error='The graphics context was lost. Reload to resume your saved expedition.';});
  }
  private relief=new Map<WebGLTexture,WebGLTexture>();
  private pixels(data:Uint8ClampedArray,size:number){
    const c=document.createElement('canvas');
    c.width=c.height=size;
    const ctx=c.getContext('2d')!,image=ctx.createImageData(size,size);
    image.data.set(data);
    ctx.putImageData(image,0,0);
    return this.texture(c,true);
  }
  private stone(kind:Masonry){
    const size=kind==='cutstone'||kind==='brick'?256:512;
    const {color,relief}=masonry(kind,size);
    const texture=this.pixels(color,size);
    this.relief.set(texture,this.pixels(relief,size));
    return texture;
  }
  private async loadSurfaces(){const img=new Image();img.src='./art/surfaces.webp';await img.decode();for(const[material,col,row]of [['path',0,0],['wood',1,0],['plaster',0,1],['roof',1,1]]as [Material,number,number][]){const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d')!.drawImage(img,col*img.width/2,row*img.height/2,img.width/2,img.height/2,0,0,512,512);
    const texture=this.texture(c,true);
    this.materials.set(material,texture);
    if(material==='path')continue;
    const data=c.getContext('2d')!.getImageData(0,0,512,512).data;
    const height=new Float32Array(512*512);
    for(let i=0;i<height.length;i++)height[i]=data[i*4+1]/135;
    this.relief.set(texture,this.pixels(reliefMap(height,512),512));
  }}
  private async loadResidents(){const img=new Image();img.src='./art/residents.webp';await img.decode();this.residents=this.texture(img);}
  private async loadAtlas(path:string){const img=new Image();img.src=path;await img.decode();return this.texture(img);}
  private texture(image:TexImageSource,repeat=false){const gl=this.gl,t=gl.createTexture()!;gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,repeat?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(repeat)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);return t;}
  private mesh(vertices:number[]):Mesh{const buffer=this.gl.createBuffer()!;this.gl.bindBuffer(this.gl.ARRAY_BUFFER,buffer);this.gl.bufferData(this.gl.ARRAY_BUFFER,new Float32Array(vertices),this.gl.STATIC_DRAW);return{buffer,count:vertices.length/8};}
  private draw(mesh:Mesh,texture:WebGLTexture,tint:Vec=[1,1,1],mode=0,alpha=1){
    const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);
    for(const[attribute,size,offset]of [[this.positions,3,0],[this.normals,3,12],[this.uvs,2,24]]){gl.enableVertexAttribArray(attribute);gl.vertexAttribPointer(attribute,size,gl.FLOAT,false,32,offset);}
    const relief=this.relief.get(texture);
    gl.uniform1f(this.uniforms.uDepth,relief?1:0);
    if(relief){
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D,relief);
      gl.activeTexture(gl.TEXTURE0);
    }
    gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform3fv(this.uniforms.uTint,tint);gl.uniform1f(this.uniforms.uMode,mode);gl.uniform1f(this.uniforms.uAlpha,alpha);gl.drawArrays(gl.TRIANGLES,0,mesh.count);
  }
  private transient(vertices:number[],texture:WebGLTexture,tint:Vec,mode=0,alpha=1){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.dynamic.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.DYNAMIC_DRAW);this.dynamic.count=vertices.length/8;this.draw(this.dynamic,texture,tint,mode,alpha);}
  private billboard(x:number,z:number,w:number,h:number,yaw:number,uv:number[],ground=0){const s=Math.sin(yaw)*w/2,c=Math.cos(yaw)*w/2,a:Vec=[x+s,ground,z-c],b:Vec=[x-s,ground,z+c],out:number[]=[];quad(out,a,b,[b[0],h+ground,b[2]],[a[0],h+ground,a[2]],[0,0,1],uv);return out;}
  private prepareTorches(key:string,points:Vec[],isWall:(x:number,z:number)=>boolean){
    const geometry={iron:[] as number[],rim:[] as number[],fuel:[] as number[],embers:[] as number[]};
    for(const [x,y,z] of points){
      const shape=torchGeometry(x,y,z,torchMount(x,z,isWall));
      for(const material of ['iron','rim','fuel','embers'] as const)geometry[material].push(...shape[material]);
    }
    this.torchMeshes.set(key,{iron:this.mesh(geometry.iron),rim:this.mesh(geometry.rim),fuel:this.mesh(geometry.fuel),embers:this.mesh(geometry.embers)});
  }
  private drawTorches(key:string,points:Vec[],time:number,yaw:number,eye:Vec){
    const model=this.torchMeshes.get(key)!;
    this.draw(model.iron,this.torchMetal,[.52,.62,.65],.12);
    this.draw(model.rim,this.torchMetal,[.93,.85,.77],.12);
    this.draw(model.fuel,this.white,[.13,.09,.062]);
    this.draw(model.embers,this.white,[.93,.29,.035],2);
    const halos:number[]=[],flames:number[]=[],sparks:number[]=[];
    for(const [x,y,z] of points){
      const distance=Math.hypot(x-eye[0],z-eye[2]);
      if(distance>38)continue;
      const phase=x*.73+z*.41,clock=this.reduced?0:time,pulse=1+.09*Math.sin(clock*8.6+phase)+.055*Math.sin(clock*13.4+phase*1.7);
      halos.push(...this.billboard(x,z,.85,1.08,yaw,[0,0,1,1],y-.28));
      flames.push(...this.billboard(x,z,.44,.69*pulse,yaw,flameUv(clock,phase*9),y-.07));
      if(!this.reduced&&distance<17){
        for(let i=0;i<2;i++){
          const life=(clock*(.42+.09*i)+phase+i*.49)%1;
          const offset=.055*Math.sin(life*7+phase+i)+.07*life*Math.sin(i+phase);
          const size=.013*(1-life*.65);
          sparks.push(...this.billboard(x+Math.sin(yaw)*offset,z-Math.cos(yaw)*offset,size,size*1.8,yaw,[0,0,1,1],y+.35+life*.59));
        }
      }
    }
    this.gl.depthMask(false);
    this.transient(halos,this.torchHalo,[1,1,1],2,.56);
    this.transient(flames,this.flame,[1,1,1],2);
    this.transient(sparks,this.glow,[1,.51,.14],2,.72);
    this.gl.depthMask(true);
  }
  private contact(x:number,z:number,r:number,alpha:number){
    const patch:number[]=[],d=r*.53;
    quad(patch,[x-r,.018,z-d],[x+r,.018,z-d],[x+r,.018,z+d],[x-r,.018,z+d],[0,1,0]);
    this.gl.depthMask(false);
    this.transient(patch,this.glow,[0,0,0],2,alpha);
    this.gl.depthMask(true);
  }

  private drawCreature(kind:keyof typeof CREATURES,x:number,z:number,yaw:number,clock:number,scale:number,e?:Enemy){
    const fade=e&&e.hp<=0?this.fade:0;
    if(fade>=1)return;
    const motion=creatureMotion(kind,clock,e,this.reduced,e?0:x*.73+z*.37);
    const frame=creatureFrame(kind,motion.pose),atlas=this.creatureAtlases[frame.atlas];
    if(!atlas)return;
    const w=frame.width*scale,h=frame.height*scale;
    const side=motion.side*w;
    x-=Math.sin(yaw)*side;
    z+=Math.cos(yaw)*side;
    this.contact(x,z,Math.min(1.09,w*.62),(.72-motion.lift*5)*(1-fade));
    const tint:Vec=motion.frozen?[.55,1.04,1.24]:[1,1,1];
    this.gl.uniform3f(this.uniforms.uReaction,motion.flash,motion.warning,this.reduced?0:fade);
    this.transient(this.billboard(x,z,w*motion.scale,h*motion.scale,yaw,frame.uv,h*motion.lift),atlas,tint,1.2,1-fade*fade);
  }

  render(g:Game,camera:Camera,time:number,reduced=false){
    this.reduced=reduced;
    const defeated=g.phase==='victory'&&g.battle?visibleEnemy(g.battle):undefined;
    if(defeated!==this.fading){this.fading=defeated;this.fadeStart=time;}
    this.fade=defeated?Math.min(1,(time-this.fadeStart)/.43):0;
    if(g.campaign){this.renderRegion(g,camera,time);return;}
    const gl=this.gl,dpr=Math.min(devicePixelRatio||1,1.6),w=Math.round(this.canvas.clientWidth*dpr),h=Math.round(this.canvas.clientHeight*dpr);
    if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}if(w===0||h===0)return;
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);
    const battle=g.battle,clock=battle?battle.time:time;
    let recent;for(let i=g.feedback.length-1;i>=0;i--){const f=g.feedback[i];if(f.kind==='hurt'&&battle&&battle.time-f.time<.32){recent=f;break;}}
    const shake=recent&&!reduced&&!battle?.paused?Math.sin((battle!.time-recent.time)*80)*.025:0;
    const eye:Vec=[camera.x*CELL,CAMERA_HEIGHT+shake,camera.y*CELL];
    const battleEncounter=battle?encounterDefinition(battle.encounter):undefined;
    const depth=battleEncounter?Math.max(.7,(battleEncounter.x*CELL-eye[0])*Math.cos(camera.yaw)+(battleEncounter.y*CELL-eye[2])*Math.sin(camera.yaw)):0;
    const framing=battleEncounter&&battle?creatureLayout(battleEncounter.kind,this.canvas.clientWidth,this.canvas.clientHeight,depth,this.combatInsets):undefined;
    gl.uniformMatrix4fv(this.uniforms.uProjection,false,projection(w/h,framing?.shiftY??0));gl.uniformMatrix4fv(this.uniforms.uView,false,view(eye,camera.yaw+shake*.3));gl.uniform3fv(this.uniforms.uEye,eye);gl.uniform3fv(this.uniforms['uTorches[0]'],this.torches.flat());gl.uniform1f(this.uniforms.uTime,clock);gl.uniform1f(this.uniforms.uTorchCount,this.torches.length);gl.uniform3f(this.uniforms.uLampTint,1,.56,.23);gl.uniform3fv(this.uniforms.uAmbient,[.2,.29,.33]);gl.uniform1f(this.uniforms.uHeadlamp,1);gl.uniform1f(this.uniforms.uOutside,0);gl.uniform3fv(this.uniforms.uFogColor,[.018,.043,.055]);gl.uniform1f(this.uniforms.uFogDensity,.0037);
    gl.depthMask(true);this.draw(this.floor,this.floorTexture,[.8,.9,.88]);this.draw(this.ceiling,this.wallTexture,[.52,.62,.67]);this.draw(this.walls,this.wallTexture);this.draw(this.ornament,this.white,[.24,.39,.37]);
    const props:number[]=[];
    // Closed iron gate physically occludes the far corridor and its monsters.
    if(!g.gateOpen){const x=GATE.x*CELL,z=GATE.y*CELL;for(let n=-4;n<=4;n++)box(props,x+n*.27,0,z,.065,TOP,.09);box(props,x,1,z,CELL,.07,.1);box(props,x,2,z,CELL,.07,.1);}
    if(!g.chestOpen){box(props,CHEST.x*CELL,.02,CHEST.y*CELL,.8,.48,.55);box(props,CHEST.x*CELL,.49,CHEST.y*CELL,.84,.12,.6);}

    this.transient(props,this.white,[.38,.29,.15]);
    const fittings:number[]=[];
    if(!g.chestOpen){for(const side of [-1,1])box(fittings,CHEST.x*CELL+side*.27,.03,CHEST.y*CELL,.065,.59,.62);box(fittings,CHEST.x*CELL,.28,CHEST.y*CELL-.3,.15,.19,.035);}
    for(const side of [-1,1]){box(fittings,EXIT.x*CELL+side*.95,0,EXIT.y*CELL,.22,2.3,.25);box(fittings,EXIT.x*CELL+side*.95,2.3,EXIT.y*CELL,.31,.18,.34);}
    this.transient(fittings,this.white,[.49,.42,.24]);
    const source:number[]=[];box(source,SHRINE.x*CELL,.02,SHRINE.y*CELL,.65,.2,.65);this.transient(source,this.white,g.shrineUsed?[.19,.3,.3]:[.38,.8,.76],1);
    const portal:number[]=[];box(portal,EXIT.x*CELL,.02,EXIT.y*CELL,.95,.05,.95);this.transient(portal,this.white,[.44,.8,.79],2);
    this.drawTorches('legacy',this.torches,time,camera.yaw,eye);
    gl.depthMask(false);
    if(!g.shrineUsed)this.transient(this.billboard(SHRINE.x*CELL,SHRINE.y*CELL,1.1,1.6,camera.yaw,[0,0,1,1],.08),this.glow,[.3,1,1],2,.7);
    const sprites:{x:number;y:number;kind:keyof typeof CREATURES;enemy?:Enemy;distance:number;scale:number}[]=[];
    for(const encounter of ENCOUNTERS){
      const active=battle?.encounter===encounter.id&&(g.phase==='combat'||g.phase==='victory');if(!encounterActive(g,encounter.id)&&!active)continue;
      const layout=active&&framing?framing:creatureLayout(encounter.kind,this.canvas.clientWidth,this.canvas.clientHeight,Math.hypot(encounter.x-camera.x,encounter.y-camera.y)*CELL,{top:0,bottom:0});
      const enemy=active?visibleEnemy(battle!):undefined;if(enemy&&enemy.hp<=0&&battle!.time-enemy.deathAt>.65&&g.phase!=='victory')continue;

      sprites.push({x:encounter.x,y:encounter.y,kind:encounter.kind,enemy,distance:Math.hypot(encounter.x-camera.x,encounter.y-camera.y),scale:layout.scale});
    }
    sprites.sort((a,b)=>b.distance-a.distance);
    for(const s of sprites)this.drawCreature(s.kind,s.x*CELL,s.y*CELL,camera.yaw,clock,s.scale,s.enemy);
    gl.depthMask(true);
  }
  private renderRegion(g:Game,camera:Camera,time:number){
    const gl=this.gl,w=Math.round(this.canvas.clientWidth*Math.min(devicePixelRatio||1,1.6)),h=Math.round(this.canvas.clientHeight*Math.min(devicePixelRatio||1,1.6));if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}if(!w||!h)return;
    const region=regionOf(g),battle=g.battle,clock=battle?battle.time:time;
    const position=regionScenePoint(region.zone,camera);
    const eye:Vec=[position.x*CELL,CAMERA_HEIGHT,position.y*CELL];
    const yaw=camera.yaw+regionRotation(region.zone)*Math.PI/2;
    const courtDistrict=COURT_DISTRICT.some(zone=>zone===region.zone);
    const outdoor=region.outdoor||courtDistrict,coastalExterior=isCoastalOutdoor(region.zone),workshop=isGlassworksInterior(region.zone);
    const river=region.zone==='river';
    const pilings=region.zone==='pilings';
    const wickglass=region.zone==='wickglass';
    const meridian=region.zone==='meridian';
    const indoorEdge=meridian?MERIDIAN_THRESHOLD.x:river?RIVER_GATE.x:pilings?PILINGS_GATE.x:wickglass?WICKGLASS_ENTRIES.north.x:undefined;
    const wardX=position.x-regionOffset('capital').x;
    const skyX=position.x-regionOffset('observatory').x;
    const night=region.zone==='observatory';
    const nightLight=night?Math.max(0,Math.min(1,(skyX-2.5)/2,(16.7-skyX)/2)):0;
    const balconyLight=region.zone==='assize'?Math.max(0,Math.min(1,(camera.x-4)/2,(14-camera.x)/1.5,(3.25-camera.y)/1.5)):0;
    const harbourY=position.y-regionOffset('harbour').y;
    const daylight=region.zone==='harbour'?Math.max(0,Math.min(.68,(harbourY-3)*.18)):night?nightLight*.38:region.zone==='assize'?balconyLight:courtDistrict?Math.max(0,Math.min(1,(wardX-2.5)/2,(16.7-wardX)/2)):outdoor?(indoorEdge===undefined?1:Math.max(0,Math.min(1,(indoorEdge+.5-camera.x)/2))):0;
    const fog:Vec=night?[.025+.079*nightLight,.065+.095*nightLight,.08+.14*nightLight]:courtDistrict?[.025+.355*daylight,.065+.425*daylight,.08+.46*daylight]:outdoor?[.16+.22*daylight,.23+.26*daylight,.26+.28*daylight]:workshop?[.15,.095,.075]:[.025,.065,.08];
    gl.clearColor(...fog,1);gl.viewport(0,0,w,h);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);
    const districtLights=()=>[
      ...[[12.42,1],[12.42,4],[10.67,8],[11.56,15.5],[12.44,15.5]].map(([x,y]):Vec=>{
        const lamp=regionScenePoint('harbour',{x,y});
        return [lamp.x*CELL,y===8?.72:y>10?3.2:2.2,lamp.y*CELL];
      }),
      ...ARCHIVE_LAMPS.map((p):Vec=>[p.x*CELL,2.08,p.y*CELL]),
      ...[[1.2,9.604],[3.8,9.604],...[18.8,21.1,23.5].flatMap(x=>[[x,7.83],[x,12.17]])].map(([x,y])=>{
        const lamp=regionScenePoint('capital',{x,y});
        return [lamp.x*CELL,2.18,lamp.y*CELL] as Vec;
      }),
      ...mintLamps.map(([x,h,y]):Vec=>{
        const lamp=regionScenePoint('mint',{x,y});
        return [lamp.x*CELL,h,lamp.y*CELL];
      }),
      ...skyLamps.map(([x,h,y]):Vec=>{
        const lamp=regionScenePoint('observatory',{x,y});
        return [lamp.x*CELL,h,lamp.y*CELL];
      }),
      ...[18.5,20.5,22.5].flatMap(x=>[5.93,10.07].map(y=>{
        const lamp=regionScenePoint('mint',{x,y});
        return [lamp.x*CELL,2.64,lamp.y*CELL] as Vec;
      })),
      ...[18.5,21.5,24.5].flatMap(x=>[3.87,8.13].map(y=>{
        const lamp=regionScenePoint('observatory',{x,y});
        return [lamp.x*CELL,2.32,lamp.y*CELL] as Vec;
      })),
      ...[3.4,7.8,11.1,14.4,18.3,21.6,24.7,26.4].map(x=>{
        const lamp=regionScenePoint('westweir',{x,y:4-(x>22?2.45:.39)});
        return [lamp.x*CELL,2.11,lamp.y*CELL] as Vec;
      }),
      ...[[3.5,3.61],[8.2,9.42],[13.2,6.42],[15.4,9.39],[18.2,3.62],[23.25,1.51],[25.5,6.46]].map(([x,y])=>{
        const lamp=regionScenePoint('assize',{x,y});
        return [lamp.x*CELL,2.13,lamp.y*CELL] as Vec;
      }),
    ].sort((a,b)=>Math.hypot(a[0]-eye[0],a[2]-eye[2])-Math.hypot(b[0]-eye[0],b[2]-eye[2])).slice(0,10);
    const lights:Vec[]=region.zone==='crypts'?this.cryptTorches
      :region.zone==='cistern'?[...this.cisternTorches]
        .sort((a,b)=>Math.hypot(a[0]-eye[0],a[2]-eye[2])-Math.hypot(b[0]-eye[0],b[2]-eye[2])).slice(0,10)
      :courtDistrict?districtLights()
      :workshop?this.workshopLights(g,eye):region.zone==='lockworks'?LOCK_FRAMES.map(([x,y]):Vec=>[x*CELL,1.6,y*CELL])
      :river||pilings||wickglass||meridian?(meridian?MERIDIAN_LAMPS:wickglass?WICKGLASS_LAMPS:pilings?PILINGS_LAMPS:RIVER_LAMPS).map((p):Vec=>[p.x*CELL,2.05,p.y*CELL]):region.zone==='warehouse'?FREIGHT_LAMPS.map(([x,h,y]):Vec=>[x*CELL,h,y*CELL]):[];
    const sluice=region.zone==='lockworks';
    gl.uniform3fv(this.uniforms.uLampTint,night?[.44,.81,1.4]:region.zone==='mint'?[1.38,.68,.28]:sluice?[.19,.88,1.05]:workshop?[1.52,.62,.19]:[1,.56,.23]);
    const encounter=battle?encounterDefinition(battle.encounter):undefined;
    const target=encounter&&battle?regionScenePoint(region.zone,battlePosition(g.position,encounter,battle.time)):undefined;
    const depth=target?Math.max(.7,(target.x*CELL-eye[0])*Math.cos(yaw)+(target.y*CELL-eye[2])*Math.sin(yaw)):0;
    const framing=encounter&&battle?creatureLayout(encounter.kind,this.canvas.clientWidth,this.canvas.clientHeight,depth,this.combatInsets):undefined;
    gl.uniformMatrix4fv(this.uniforms.uProjection,false,projection(w/h,framing?.shiftY??0));gl.uniformMatrix4fv(this.uniforms.uView,false,view(eye,yaw));gl.uniform3fv(this.uniforms.uEye,eye);gl.uniform3fv(this.uniforms['uTorches[0]'],lights.length?lights.flat():[0,0,0]);gl.uniform1f(this.uniforms.uTorchCount,lights.length);gl.uniform3fv(this.uniforms.uAmbient,outdoor?[.28+.52*daylight,.35+.51*daylight,.39+.51*daylight]:region.zone==='crypts'?[.13,.18,.2]:sluice?[.17,.29,.34]:workshop?[.37,.32,.28]:[.3,.36,.38]);gl.uniform1f(this.uniforms.uHeadlamp,0);gl.uniform1f(this.uniforms.uTime,clock);gl.uniform1f(this.uniforms.uOutside,daylight);gl.uniform3fv(this.uniforms.uFogColor,fog);gl.uniform1f(this.uniforms.uFogDensity,.00024-.000175*daylight);
    if(outdoor){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.trailMask);gl.uniform1i(this.uniforms.uTrailMask,1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.forestFloor);gl.uniform1i(this.uniforms.uGrass,2);gl.activeTexture(gl.TEXTURE0);}
    const coast=coastalExterior?Math.min(1,Math.max(0,(position.x-23)/9),Math.max(0,(11-position.y)/8)):
      region.zone==='harbour'?Math.min(1,daylight*1.6):river||pilings||wickglass?daylight:0;
    const basinView=region.zone==='village'&&reflectsBasin(eye[0],eye[2],yaw);
    const level=basinView?BASIN.height:coastalExterior?SEA_LEVEL.estuary:SEA_LEVEL[region.zone as keyof typeof SEA_LEVEL];
    const reflect=level!==undefined&&(basinView||coast>0);
    const sun:Vec=coastalExterior?[.28,.235,-1]:region.zone==='harbour'?[-.28,.19,1]:[-1,.214,-.28];
    gl.uniform3fv(this.uniforms.uSun,sun.map(v=>v/Math.hypot(...sun)));
    gl.uniform1f(this.uniforms.uCoast,coast);
    gl.uniform2f(this.uniforms.uScreen,w,h);
    gl.uniform1f(this.uniforms.uSeaLevel,level??-1);
    const landscape=(mirrored:boolean)=>{
      if(outdoor){const skybox:number[]=[],cx=(courtDistrict?position.x:20)*CELL,cz=(courtDistrict?position.y:8)*CELL,r=145;regionQuad(skybox,[cx-r,-30,cz-r],[cx+r,-30,cz-r],[cx+r,100,cz-r],[cx-r,100,cz-r],[0,0,1]);regionQuad(skybox,[cx+r,-30,cz+r],[cx-r,-30,cz+r],[cx-r,100,cz+r],[cx+r,100,cz+r],[0,0,-1]);regionQuad(skybox,[cx-r,-30,cz+r],[cx-r,-30,cz-r],[cx-r,100,cz-r],[cx-r,100,cz+r],[1,0,0]);regionQuad(skybox,[cx+r,-30,cz-r],[cx+r,-30,cz+r],[cx+r,100,cz+r],[cx+r,100,cz-r],[-1,0,0]);regionQuad(skybox,[cx-r,100,cz-r],[cx+r,100,cz-r],[cx+r,100,cz+r],[cx-r,100,cz+r],[0,-1,0],[0,1,1,1]);gl.depthMask(false);gl.uniform1f(this.uniforms.uFogDensity,0);this.transient(skybox,night?this.nightSky:this.sky,[1,1,1],coast>0?1.75:2);gl.uniform1f(this.uniforms.uFogDensity,.00024-.000175*daylight);gl.depthMask(true);}
      for(const {material,mesh} of (coastalExterior?this.outdoorMeshes:workshop?this.workshopMeshes:courtDistrict?this.courtMeshes:this.regions.get(region.zone)!)){
        // Clipping is performed at the waterline in the reflected view.
        if(mirrored&&(material==='basin'||material==='pool'||material==='sea'||material==='foam'||material==='water'||material==='shadow'||material==='path'||material==='fern'||material==='leaf'&&coastalExterior))continue;
        const tex=this.materials.get(material==='fern'?'spruce':material)??(material==='stone'?this.wallTexture:material==='floor'?this.floorTexture:this.white);
        const water=material==='water';
        if(material==='shadow'||material==='heat'||material==='foam'||water)gl.depthMask(false);
        const mode=['brass','patina','metal'].includes(material)?.12:material==='bark'?.24:material==='spruce'?.31:material==='fern'?.36:material==='basin'?(basinView?3.55:3.64):material==='pool'?3.64:material==='jet'?3.72:material==='gem'?3.86:
          material==='kiln'?2.15:material==='heat'?2.35:material==='path'?5:material==='foam'?3.47:material==='sea'?(reflect?3.38:3.25):water?(region.zone==='cistern'?2.75:3):['glass','coolglass','mirror'].includes(material)?4:['ember','shadow','crystal','rose'].includes(material)?2:0;
        const tint:Vec=coastalExterior&&material==='cobble'?[.59,.65,.68]:
          coastalExterior&&material==='plaster'?[.79,.74,.68]:
          coastalExterior&&material==='roof'?[.68,.54,.52]:
          coastalExterior&&material==='glass'?[1.55,1.16,.72]:COLORS[material];
        const sways=!this.reduced&&(material==='spruce'||material==='fern');
        if(sways)gl.uniform2f(this.uniforms.uBreeze,time,material==='spruce'?1:2);
        this.draw(mesh,tex,tint,mode,material==='shadow'?.25:water?.82:1);
        if(sways)gl.uniform2f(this.uniforms.uBreeze,0,0);
        gl.depthMask(true);
      }
    };
    if(reflect){
      // Render from just below the water, with the opposite vertical shift in
      // combat. Only the ripples need full-rate animation at a fixed viewpoint.
      const shift=framing?.shiftY??0;
      const key=[region.zone,w,h,eye[0],eye[2],yaw,shift,g.campaign!.stage,g.campaign!.expedition?.firstBeacon].join(',');
      const interval=basinView?Infinity:region.zone==='harbour'?.25:coastalExterior?.5:1.5;
      if(key!==this.reflectionKey||time-this.reflectionAt>interval||time<this.reflectionAt){
        this.reflectionKey=key;
        this.reflectionAt=time;
        const scale=Math.min(1,400/Math.max(w,h)),rw=Math.max(1,Math.round(w*scale)),rh=Math.max(1,Math.round(h*scale));
        const reflected:Vec=[eye[0],2*level-eye[1],eye[2]];
        // Keep the reflection sampler off the active colour attachment.
        gl.activeTexture(gl.TEXTURE3);
        gl.bindFramebuffer(gl.FRAMEBUFFER,this.mirrorBuffer);
        if(this.mirrorSize[0]!==rw||this.mirrorSize[1]!==rh){
          gl.bindTexture(gl.TEXTURE_2D,this.reflection);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,rw,rh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
          gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.reflection,0);
          gl.bindRenderbuffer(gl.RENDERBUFFER,this.mirrorDepth);
          gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,rw,rh);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.mirrorDepth);
          gl.bindRenderbuffer(gl.RENDERBUFFER,null);
          this.mirrorSize=[rw,rh];
        }
        gl.bindTexture(gl.TEXTURE_2D,this.white);
        gl.activeTexture(gl.TEXTURE0);
        gl.viewport(0,0,rw,rh);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform1f(this.uniforms.uMirroring,1);
        gl.uniform3fv(this.uniforms.uEye,reflected);
        gl.uniformMatrix4fv(this.uniforms.uView,false,view(reflected,yaw));
        gl.uniformMatrix4fv(this.uniforms.uProjection,false,projection(w/h,-shift));
        landscape(true);
        if(region.zone==='harbour')this.drawHarbour(g,clock,yaw);
        if(coastalExterior){
          const offset=regionOffset('estuary');
          this.drawEstuaryControls(g,offset.x*CELL,offset.y*CELL);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D,this.reflection);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1f(this.uniforms.uMirroring,0);
        gl.viewport(0,0,w,h);
        gl.uniform3fv(this.uniforms.uEye,eye);
        gl.uniformMatrix4fv(this.uniforms.uView,false,view(eye,yaw));
        gl.uniformMatrix4fv(this.uniforms.uProjection,false,projection(w/h,shift));
      }
    }
    landscape(false);
    if(basinView)this.transient(spray(clock,yaw),this.white,[.76,.97,1],2,.83);
    const props:number[]=[];
    if(coastalExterior){
      const amount=g.campaign!.villageGateOpen?Math.min(1,Math.max(0,(g.playTime-(g.campaign!.gateOpenedAt??-2))/.9)):0;
      for(const side of [-1,1]){const hinge=8*CELL+side*CELL/2,angle=amount*Math.PI*.48;for(let bar=0;bar<=6;bar++){const d=bar*CELL/12;regionBox(props,20*CELL-Math.sin(angle)*d,0,hinge-side*Math.cos(angle)*d,.07,2.7,.07);}for(const y of [.5,1.5,2.6]){const d=CELL/4,x=20*CELL-Math.sin(angle)*d,z=hinge-side*Math.cos(angle)*d;const a:Vec=[x+Math.sin(angle)*CELL/4,y,z+side*Math.cos(angle)*CELL/4],b:Vec=[x-Math.sin(angle)*CELL/4,y,z-side*Math.cos(angle)*CELL/4];regionQuad(props,a,b,[b[0],y+.08,b[2]],[a[0],y+.08,a[2]],[1,0,0]);}}
      this.transient(props,this.white,[.24,.23,.17]);
      const open=coastalGateOpen(g);
      this.draw(open?this.coastalGates.open:this.coastalGates.closed,this.white,[.31,.30,.26]);
    }
    if(region.zone==='crypts'){
      if(!g.gateOpen){for(let k=-4;k<=4;k++)regionBox(props,17*CELL+k*.27,0,9*CELL,.075,4.2,.12);regionBox(props,17*CELL,2,9*CELL,2.6,.1,.14);}
      if(!g.chestOpen){regionBox(props,5*CELL,.02,3*CELL,.8,.5,.6);regionBox(props,5*CELL,.52,3*CELL,.85,.1,.65);}this.transient(props,this.white,[.53,.39,.21]);
      const spring:number[]=[];regionBox(spring,1*CELL,.02,7*CELL,.7,.22,.7);this.transient(spring,this.white,g.shrineUsed?[.2,.4,.4]:[.3,.9,.9],2);
    }
    if(region.zone==='cistern'){
      const p=g.campaign!.expedition;
      const t=Math.max(0,Math.min(1,(g.playTime-(p?.bridgeTurnAt??-1))/BRIDGE_SECONDS));
      const smooth=t*t*(3-2*t);
      const angle=Math.PI/2*(p?.bridgeAcross?smooth:1-smooth);
      const boards=this.materials.get('wood')!,tint:Vec=[1.16,.94,.71];
      if(t===1)this.draw(this.bridgeStops[p?.bridgeAcross?1:0],boards,tint);
      else this.transient(bridgeDeck(angle),boards,tint);
      const gate:number[]=[],sparks:number[]=[];
      if(g.campaign!.stage<CISTERN_STAGE.answered){
        for(let i=-4;i<=4;i++)regionBox(gate,PIVOT.x*CELL+i*.27,0,7.5*CELL,.086,3.54,.12);
        regionBox(gate,PIVOT.x*CELL,1.06,7.5*CELL,2.52,.12,.17);
      }
      if(g.campaign!.stage<CISTERN_STAGE.rescued)regionBox(gate,PIVOT.x*CELL,0,.61*CELL,1.51,2.4,.15);
      if(gate.length)this.transient(gate,this.materials.get('wood')!,[.74,.65,.53]);
      for(const sign of [-1,1]){
        regionBox(sparks,PIVOT.x*CELL+sign*Math.sin(angle)*1.14,.033,PIVOT.y*CELL+sign*Math.cos(angle)*1.14,.19,.026,.19);
      }
      // Pairs of rail lights follow the same rotation as the deck.
      for(const side of [-1,1])for(const sign of [-1,1])for(const distance of [1.58,4.4,8.63]){
        const x=side*.99,z=sign*distance;
        regionBox(sparks,PIVOT.x*CELL+x*Math.cos(angle)+z*Math.sin(angle),.78,
          PIVOT.y*CELL+z*Math.cos(angle)-x*Math.sin(angle),.115,.048,.115);
      }
      this.transient(sparks,this.white,[.35,.91,.93],2);
    }
    if(region.zone==='crypts'||region.zone==='cistern'){
      this.drawTorches(region.zone,region.zone==='crypts'?this.cryptTorches:this.cisternTorches,time,yaw,eye);
    }
    if(coastalExterior){
      const estuary=regionOffset('estuary');
      this.drawEstuaryControls(g,estuary.x*CELL,estuary.y*CELL);
      const c=g.campaign!;
      if(this.residents&&c.stage===ESTUARY_STAGE.mooring&&c.bellShortcut)
        this.transient(this.billboard((estuary.x+22.4)*CELL,(estuary.y+11.4)*CELL,.82,1.9,yaw,[.75,0,1,1],-.13),this.residents,[1,1,1],1);
    }
    if(region.zone==='harbour'||region.zone==='assize')this.drawHarbour(g,clock,yaw);
    this.drawExpeditionFixtures(g);
    // Opaque world geometry writes depth first; alpha cutout characters then occlude correctly.
    const sprites:{x:number;y:number;kind?:keyof typeof CREATURES;enemy?:Enemy;frame?:number;scale:number}[]=[];
    const visibleZones:readonly Zone[]=coastalExterior?COASTAL_OUTDOORS:workshop?GLASSWORKS_INTERIOR:courtDistrict?COURT_DISTRICT:[region.zone];
    for(const zone of visibleZones){
      const visible=REGION_WORLDS[zone];
      for(const e of visible.encounters){
        const active=battle?.encounter===e.id;
        if(!active&&!encounterActive(g,e.id))continue;
        const place=active&&battle?battlePosition(g.position,e,battle.time):e;
        sprites.push({...e,...regionScenePoint(zone,place),enemy:active?visibleEnemy(battle!):undefined,scale:active?framing?.scale??1:1});
      }
      for(const n of visible.residents){
        if(n.frame===undefined||n.id==='lys'&&g.campaign!.recruited)continue;
        sprites.push({...n,...regionScenePoint(zone,n),scale:1});
      }
    }
    const distance=(s:{x:number;y:number})=>Math.hypot(s.x-position.x,s.y-position.y);
    sprites.sort((a,b)=>distance(b)-distance(a));
    for(const s of sprites){
      if(s.frame!==undefined){
        if(this.residents){
          this.contact(s.x*CELL,s.y*CELL,.59,.65);
          this.transient(this.billboard(s.x*CELL,s.y*CELL,.82,1.9,yaw,[s.frame/4,0,(s.frame+1)/4,1]),this.residents,[1,1,1],1);
        }
      }else if(s.kind)this.drawCreature(s.kind,s.x*CELL,s.y*CELL,yaw,clock,s.scale,s.enemy);
    }
    gl.depthMask(true);
  }

  private drawHarbour(g:Game,time:number,yaw:number){
    const c=g.campaign!,origin=regionOffset('harbour');
    const wood:number[]=[],canvas:number[]=[],copper:number[]=[],panes:number[]=[],pitch:number[]=[];
    const centre=(origin.x+12)*CELL;
    if(c.stage<HARBOUR_STAGE.lit){
      for(const h of [.46,.85,1.24])regionBox(wood,centre,h,(origin.y+15.5)*CELL,2.38,.16,.17);
    }
    for(const side of ['west','east'] as const){
      const west=side==='west',lit=beaconLit(side,c.expedition?.firstBeacon,c.stage);
      if(lit){
        const beacon=HARBOUR_FIXTURES[west?'harbour-west':'harbour-east'];
        const x=(origin.x+beacon.x)*CELL,z=(origin.y+beacon.y+BEACON_OFFSET)*CELL;
        this.transient(this.billboard(x,z,1.51,1.94,yaw,flameUv(this.reduced?0:time,x*.8),4.63),this.flame,[1,1,1],2);
        const lampX=x+(west?-.36:.36),lampZ=z-BEACON_OFFSET*CELL+1.02;
        this.transient(this.billboard(lampX,lampZ,.31,.52,yaw,flameUv(this.reduced?0:time,x*1.1),1.29),this.flame,[1,1,1],2);
        this.gl.depthMask(false);
        this.transient(this.billboard(x,z,5.4,5.4,yaw,[0,0,1,1],2.94),this.glow,[1,.56,.18],2,.65);
        this.gl.depthMask(true);
      }
      const x=centre+(west?-1:1)*(lit?3.05:19);
      const z=(origin.y+(lit?21.35:26.3))*CELL;
      const h=.075*Math.sin(time*1.65+x);
      hull(wood,pitch,copper,x,h,z,1.21,3.2);
      if(west){
        regionBox(copper,x,h,z,1.7,1.57,2.14);
        regionBox(wood,x,h+1.57,z,2,.19,2.43);
        regionBox(wood,x,h,z+1.68,.47,2.74,.47);
        for(const y of [2.28,2.64])regionBox(copper,x,h+y,z+1.68,.51,.1,.51);
        for(const dx of [-.51,0,.51])regionBox(panes,x+dx,h+.81,z-1.086,.4,.52,.06);
        for(const dx of [-.92,.92]){
          regionBox(wood,x+dx,h+.21,z-.12,.06,.08,4.14);
          for(const dz of [-2,-1,0,1,2])regionBox(wood,x+dx,h,z+dz,.06,.27,.06);
        }
        for(const s of [-1,1])regionBox(canvas,x+s*.86,h+.86,z,.04,.48,1.83);
      }else{
        cutter(wood,canvas,copper,pitch,x,h,z,1);
      }
    }
    this.transient(wood,this.materials.get('wood')!,[.93,.78,.61]);
    this.transient(pitch,this.white,COLORS.tar);
    this.transient(canvas,this.white,[.99,.84,.59]);
    this.transient(copper,this.materials.get('wood')!,[1.23,.41,.26]);
    this.transient(panes,this.materials.get('glass')!,[1,.9,.72],4);
  }

  private workshopLights(g:Game,eye:Vec):Vec[]{
    const hall=KILN_MOUTHS.map(({x,y,side}):Vec=>[x*CELL,1.42,y*CELL+side*.82]);
    const wing:Vec[]=WING_LAMPS.map(([x,h,y])=>[x,h,y]);
    for(const key of ['westBurner','eastBurner'] as const){
      if(!g.campaign?.expedition?.[key])continue;
      const {x,y}=EXPEDITION_FIXTURES[key];
      wing.push([x,.88,y]);
    }
    const distance=([x,,z]:Vec)=>(x-eye[0])**2+(z-eye[2])**2;
    return hall.concat(wing.map(([x,h,y]):Vec=>{
      const point=regionScenePoint('annealing',{x,y});
      return [point.x*CELL,h,point.y*CELL];
    })).sort((a,b)=>distance(a)-distance(b)).slice(0,10);
  }

  private drawEstuaryControls(g:Game,originX:number,originZ:number){
    const c=g.campaign!,props:number[]=[],low=lowWater(g);
    for(const [point,operated] of [[SLUICE_WHEEL,low],[TIDE_GATE,c.stage>=ESTUARY_STAGE.ferrymaster]] as const){
      const x=originX+point.x*CELL,z=originZ+point.y*CELL-.67,angle=operated?.55:0;
      for(let i=0;i<20;i++){
        const a=i*Math.PI/10+angle;
        regionBox(props,x+.42*Math.cos(a),1.24+.42*Math.sin(a),z,.15,.15,.10);
      }
      for(let i=0;i<5;i++){
        const a=i*Math.PI*2/5+angle;
        for(let r=.04;r<.43;r+=.06)regionBox(props,x+r*Math.cos(a),1.24+r*Math.sin(a),z,.095,.095,.10);
      }
    }
    const x=originX+BELL_STEPS.x*CELL,z=originZ+(BELL_STEPS.y-.47)*CELL;
    if(!c.bellShortcut)regionBox(props,x,.03,z,1.46,2.16,.13);
    else regionBox(props,x+.77,.03,z+.72,.13,2.16,1.46);
    const closed=c.stage>=ESTUARY_STAGE.ferrymaster;
    const gateX=originX+(TIDE_GATE.x+.55)*CELL,gateZ=originZ+TIDE_GATE.y*CELL;
    for(const edge of [-1.3,1.3])regionBox(props,gateX,-.72,gateZ+edge,.29,3.05,.23);
    regionBox(props,gateX,closed?-.59:1.05,gateZ,.23,1.22,CELL);
    this.transient(props,this.white,[.48,.35,.19]);

    if(c.stage<ESTUARY_STAGE.alone){
      const tether:number[]=[],timber:number[]=[],pitch:number[]=[];
      const bx=originX+22.87*CELL,bz=originZ+12.54*CELL;
      hull(timber,pitch,tether,bx,0,bz,.94,2.38);
      regionBox(timber,bx,-.15,bz,.09,2.7,.09);
      this.transient(timber,this.materials.get('wood')??this.white,[.84,.68,.51]);
      this.transient(tether,this.white,COLORS.rope);
      this.transient(pitch,this.white,COLORS.tar);
    }

    const blend=Math.min(1,Math.max(0,(g.playTime-(c.expedition?.tideChangedAt??c.sluiceLoweredAt??-3))/1.8));
    const fill=low?1-blend:blend;
    const deck:number[]=[],zWalk=originZ+FLOATING_WALKWAY.y*CELL,height=-1.08*(1-fill);
    const start=originX+(FLOATING_WALKWAY.start-.5)*CELL,end=originX+(FLOATING_WALKWAY.end+.5)*CELL;
    for(let x=start+.16;x<end;x+=.32)regionBox(deck,x,height-.14,zWalk,.301,.14,2.46);
    for(const side of [-1,1]){
      regionBox(deck,(start+end)/2,height-.51,zWalk+side*.86,end-start,.43,.34);
      for(let x=start+.16;x<end;x+=1.3)regionBox(deck,x,height,zWalk+side*1.15,.13,.75,.13);
      regionBox(deck,(start+end)/2,height+.66,zWalk+side*1.15,end-start,.105,.12);
    }
    this.transient(deck,this.materials.get('wood')??this.white,[.82,.77,.69]);
    if(fill>0){
      const water:number[]=[],wx=originX+LOCK_STAIRS.x*CELL,wz=originZ+LOCK_STAIRS.y*CELL,h=.17+fill*.69;
      regionQuad(water,[wx-1.10,h,wz-1.23],[wx+1.10,h,wz-1.23],[wx+1.10,h,wz+1.19],[wx-1.10,h,wz+1.19],[0,1,0]);
      this.transient(water,this.white,[.17,.39,.43],3.25,.91);
    }
  }

  private drawExpeditionFixtures(g:Game){
    const c=g.campaign!,p=c.expedition;
    const iron:number[]=[],glow:number[]=[];
    const barred=(x:number,z:number,alongX:boolean)=>{
      for(let bar=-4;bar<=4;bar++){
        const offset=bar*.25;
        regionBox(iron,x+(alongX?0:offset),0,z+(alongX?offset:0),.095,3.04,.13);
      }
      regionBox(iron,x,1.22,z,alongX?.17:2.3,.11,alongX?2.3:.17);
    };
    if(c.zone==='lockworks'){
      if(!keeperAccess(g)){
        const x=BELL_BARRIER.x*CELL,z=BELL_BARRIER.y*CELL+.95;
        barred(x,z,false);
      }
      const relay=EXPEDITION_FIXTURES.signal;
      regionBox(glow,relay.x*CELL,1.29,relay.y*CELL-.57,.48,.12,.08);
      if(!p?.lantern){
        const tag=EXPEDITION_FIXTURES.lantern,x=tag.x*CELL,z=tag.y*CELL-.57;
        regionBox(iron,x,0,z,.35,.13,.29);
        regionBox(glow,x,.13,z,.23,.26,.22);
      }
    }
    if(COURT_DISTRICT.some(zone=>zone===c.zone)){
      if(c.stage<ARCHIVE_STAGE.complete)barred((ARCHIVE_EXIT.x+.46)*CELL,ARCHIVE_EXIT.y*CELL,true);
      if(!p?.capitalOrders||!p.capitalWitness){
        const door=regionScenePoint('capital',{x:CAPITAL_COURT.x-.5,y:CAPITAL_COURT.y});
        barred(door.x*CELL,door.y*CELL,true);
      }
    }
    if(c.zone==='capital'&&c.stage<CAPITAL_STAGE.complete){
      const door=regionScenePoint('capital',{x:CAPITAL_MINT_DOOR.x+.46,y:CAPITAL_MINT_DOOR.y});
      barred(door.x*CELL,door.y*CELL,true);
    }
    if(c.zone==='mint'){
      for(const gate of Object.values(MINT_GATES)){
        if(!mintGateLocked(p?.capitalVerdict,gate))continue;
        const door=regionScenePoint('mint',gate);
        barred(door.x*CELL,door.y*CELL,true);
      }
    }
    if(COURT_DISTRICT.some(zone=>zone===c.zone)&&c.stage<MINT_STAGE.complete){
      const clamp=regionScenePoint('mint',MINT_FIXTURES['mint-crucible']);
      regionBox(glow,clamp.x*CELL+.65,1.44,clamp.y*CELL,.26,.1,1.02);
    }
    if(c.zone==='mint'&&c.stage<MINT_STAGE.complete){
      const door=regionScenePoint('mint',{x:MINT_SKY_DOOR.x+.46,y:MINT_SKY_DOOR.y});
      barred(door.x*CELL,door.y*CELL,true);
    }
    if(c.zone==='observatory'){
      if(!p?.skyLens){
        const door=regionScenePoint('observatory',{x:SKY_DOME.x-.5,y:SKY_DOME.y});
        barred(door.x*CELL,door.y*CELL,true);
      }
      if(c.stage<SKY_STAGE.complete){
        const wheel=regionScenePoint('observatory',SKY_FIXTURES['sky-release']);
        regionBox(glow,wheel.x*CELL+.69,.99,wheel.y*CELL,.34,.06,.34);
      }
    }
    if(c.zone==='observatory'&&c.stage<SKY_STAGE.complete){
      const door=regionScenePoint('observatory',{x:SKY_WEIR_DOOR.x+.46,y:SKY_WEIR_DOOR.y});
      barred(door.x*CELL,door.y*CELL,true);
    }
    if(c.zone==='westweir'){
      const gate=regionScenePoint('westweir',{x:WEST_FLOOD_GATE.x-.46,y:WEST_FLOOD_GATE.y});
      const drainAge=p?.westDrained?g.playTime-(p.westDrainAt??-5):0;
      const fill=Math.max(0,Math.min(1,1-drainAge/1.6));
      const pump=regionScenePoint('westweir',WEST_FIXTURES['west-drain']);
      const indicators:number[]=[];
      for(const side of [-1,1]){
        regionBox(indicators,pump.x*CELL+side*2.05,1.13+fill*1.32,pump.y*CELL-.31,.26,.064,.04);
        regionBox(indicators,gate.x*CELL-.52,.22+fill*2,gate.y*CELL+side*1.16,.06,.085,.234);
      }
      this.transient(indicators,this.white,[1,.68,.26],2);
      if(fill>0){
        const level=1.04*fill,water:number[]=[];
        const width=1.27,left=gate.x*CELL,right=left+4.7*CELL,z=gate.y*CELL;
        regionQuad(water,[left,level,z-width],[right,level,z-width],[right,level,z+width],[left,level,z+width],[0,1,0]);
        this.gl.depthMask(false);
        this.transient(water,this.white,[.14,.36,.41],3.25,.78);
        this.gl.depthMask(true);
      }
      if(!p?.westDrained)barred(gate.x*CELL,gate.y*CELL,true);
      if(c.stage<WEST_STAGE.complete){
        const register=regionScenePoint('westweir',WEST_FIXTURES['west-release']);
        regionBox(glow,register.x*CELL,.89,register.y*CELL+.76,.42,.045,.24);
      }
    }
    if(c.zone==='westweir'&&c.stage<WEST_STAGE.complete){
      const door=regionScenePoint('westweir',{x:WEST_ASSIZE_DOOR.x+.46,y:WEST_ASSIZE_DOOR.y});
      barred(door.x*CELL,door.y*CELL,true);
    }
    if(c.zone==='assize'&&c.stage<ASSIZE_STAGE.complete){
      const door=regionScenePoint('assize',COURT_QUAY);
      barred(door.x*CELL,(door.y+.43)*CELL,false);
    }
    if(c.zone==='assize'){
      for(const gate of Object.values(ASSIZE_GATES)){
        if(!assizeGateLocked(p?.westEnding,gate))continue;
        const door=regionScenePoint('assize',{x:gate.x-.44,y:gate.y});
        barred(door.x*CELL,door.y*CELL,true);
      }
      const cord=regionScenePoint('assize',ASSIZE_FIXTURES['assize-cord']);
      const ropeHeight=p?.assizeCord?2.45:.66;
      regionBox(iron,cord.x*CELL+.24,ropeHeight,cord.y*CELL+.63,.055,3.11-ropeHeight,.055);
      if(c.stage<ASSIZE_STAGE.complete){
        const paper=regionScenePoint('assize',ASSIZE_FIXTURES['assize-order']);
        regionBox(glow,paper.x*CELL+.54,1.34,paper.y*CELL,.31,.05,.22);
      }
    }
    if(c.zone==='rootarchive'){
      for(const seal of Object.values(ARCHIVE_SEALS)){
        const x=seal.x*CELL,z=seal.y*CELL;
        if(archiveSealLocked(p,seal))barred(x,z,true);
        else{
          for(let bar=-4;bar<=4;bar++)regionBox(iron,x,3.08,z+bar*.25,.095,.8,.13);
          regionBox(glow,x,3.08,z,.15,.13,.43);
        }
      }
    }
    if(c.zone==='meridian'){
      const x=(MERIDIAN_THRESHOLD.x-.5)*CELL,z=MERIDIAN_THRESHOLD.y*CELL;
      if(c.stage<MERIDIAN_STAGE.aligned)barred(x,z,true);
      else{
        for(let i=-4;i<=4;i++)regionBox(iron,x,3.36,z+i*.25,.095,.64,.13);
        regionBox(iron,x,3.36,z,.14,.11,2.1);
      }
      for(const id of MERIDIAN_ORDER.slice(0,p?.meridianNotes??0)){
        const fixture=MERIDIAN_FIXTURES[id];
        regionBox(glow,fixture.x*CELL,.64,(fixture.y-.055)*CELL,.22,.14,.063);
      }
    }
    if(c.zone==='wickglass'){
      if(c.stage<WICKGLASS_STAGE.complete)barred((WICKGLASS_LIFT.x+.47)*CELL,WICKGLASS_LIFT.y*CELL,true);
      for(const entry of Object.values(WICKGLASS_ENTRIES)){
        const x=(entry.x-.5)*CELL,z=entry.y*CELL;
        if(wickglassEntryLocked(p,entry))barred(x,z,true);
        else{
          for(let bar=-4;bar<=4;bar++)regionBox(iron,x,3.16,z+bar*.25,.095,.64,.13);
          regionBox(iron,x,3.16,z,.14,.11,2.1);
        }
      }
      const sluice=WICKGLASS_FIXTURES['wickglass-sluice'];
      if(p?.wickglassSluice)regionBox(glow,sluice.x*CELL,.72,(sluice.y+.23)*CELL,.28,.14,.09);
    }
    if(c.zone==='pilings'){
      const x=(PILINGS_GATE.x-.5)*CELL,z=PILINGS_GATE.y*CELL;
      if(!pilingsGateOpen(g))barred(x,z,true);
      else{
        for(let bar=-4;bar<=4;bar++)regionBox(iron,x,3.47,z+bar*.25,.095,.8,.13);
        regionBox(iron,x,3.47,z,.14,.11,2.1);
      }
      for(const [index,id] of (['northRatchet','southRatchet'] as const).entries()){
        const fixture=PILINGS_FIXTURES[id];
        const cx=fixture.x*CELL,cz=fixture.y*CELL+(index?1:-1)*.8;
        regionBox(p?.[id]?glow:iron,cx,.77,cz+(index?-.44:.44),.27,.13,.11);
      }
      if(!p?.pilingsStock){
        const {x,y}=PILINGS_FIXTURES['pilings-stock'];
        regionBox(iron,x*CELL,0,(y-.36)*CELL,1.03,.54,.67);
        regionBox(glow,x*CELL,.31,(y-.36)*CELL+.35,.14,.11,.065);
      }
    }
    if(c.zone==='river'){
      const x=(RIVER_GATE.x-.5)*CELL,z=RIVER_GATE.y*CELL;
      if(c.stage<RIVER_STAGE.gateOpen)barred(x,z,true);
      else{
        for(let bar=-4;bar<=4;bar++)regionBox(iron,x,3.27,z+bar*.25,.095,.7,.13);
        regionBox(iron,x,3.27,z,.14,.11,2.1);
      }
      if(!p?.riverLetters){
        const x=RIVER_LETTERS.x*CELL,z=(RIVER_LETTERS.y+.55)*CELL;
        regionBox(iron,x,0,z,1,.47,.57);
        regionBox(iron,x,.46,z,.4,.07,.6);
        regionBox(glow,x,.31,z-.3,.14,.13,.06);
      }
    }
    if(c.zone==='warehouse'&&!p?.culvert)barred(17*CELL,8*CELL,true);
    const workshop=isGlassworksInterior(c.zone);
    if(workshop){
      if(!(p?.ledger&&burnersLit(g)))barred((SERVICE_DOOR.x-.5)*CELL,SERVICE_DOOR.y*CELL,true);
      const burnerIron:number[]=[],burnerGlow:number[]=[];
      for(const key of ['westBurner','eastBurner'] as const){
        const burner=EXPEDITION_FIXTURES[key],x=burner.x*CELL,z=burner.y*CELL;
        if(p?.[key])regionBox(burnerGlow,x,.51,z-.477,1,.41,.055);
        else regionBox(burnerIron,x,.7,z-.45,.15,.19,.16);
      }
      appendInScene('annealing',burnerIron,iron);
      appendInScene('annealing',burnerGlow,glow);
    }
    if(iron.length)this.transient(iron,this.white,[.28,.26,.22]);
    if(glow.length)this.transient(glow,this.white,workshop?[1,.51,.14]:[.31,.72,.63],2);
  }

}
