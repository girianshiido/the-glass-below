import {CELL,cylinder,quad} from './mesh.ts';
import type {Vec} from './mesh.ts';
import type {Material} from './region-geometry.ts';

export const BASIN={x:10*CELL,z:8*CELL,height:.49,landing:.745,jets:6};
const turn=2*Math.PI;
export function jetPosition(index:number,t:number):Vec{
  const a=turn*(index+.5)/BASIN.jets,r=.405+(BASIN.landing-.405)*t;
  return [BASIN.x+r*Math.cos(a),1.16+.63*t-(1.79-BASIN.height)*t*t,BASIN.z+r*Math.sin(a)];
}
export function reflectsBasin(x:number,z:number,yaw:number){
  const dx=BASIN.x-x,dz=BASIN.z-z;
  return dx*dx+dz*dz<14*14&&dx*Math.cos(yaw)+dz*Math.sin(yaw)>-1.2;
}

// Short ballistic droplets leave the six impact points. Only submitted when
// the pool is in view. Their paths stay inside the stone lip.
const impacts=Array.from({length:BASIN.jets},(_,i)=>jetPosition(i,1));
export function spray(time:number,yaw:number){
  const vertices:number[]=[],dx=-Math.sin(yaw),dz=Math.cos(yaw);
  impacts.forEach(([x,h,z],i)=>{
    for(let k=0;k<6;k++){
      const seed=i*6+k,phase=time*(3.92+.83*Math.sin(seed*4.3))+seed*.618;
      const t=phase-Math.floor(phase),angle=seed*2.4+Math.floor(phase)*1.78;
      const radius=.024+.109*t,px=x+radius*Math.cos(angle),pz=z+radius*Math.sin(angle);
      const y=h+(.18+.09*Math.sin(seed*3.1))*t*(1-t);
      const size=.0075*Math.sin(Math.PI*t),length=size*(1.12+Math.abs(2*t-1));
      quad(vertices,[px,y-length,pz],[px+dx*size,y,pz+dz*size],[px,y+length,pz],
        [px-dx*size,y,pz-dz*size],[0,1,0]);
    }
  });
  return vertices;
}

export function fountain(g:Record<Material,number[]>){
  const {x,z,height}=BASIN;
  const {cutstone,fieldstone,brass,basin,jet}=g;
  // Turn a stone profile around the axis. Increasing from the outside
  // towards the centre gives the upward-facing lip and the inner wall.
  function profile(out:number[],points:number[][],count=36){
    const p=(a:number,[r,h]:number[]):Vec=>[x+Math.cos(a)*r,h,z+Math.sin(a)*r];
    for(let i=0;i<count;i++){
      const a=i*turn/count,b=(i+1)*turn/count,m=(a+b)*.5;
      for(let j=1;j<points.length;j++){
        const u=points[j-1],v=points[j],dy=v[1]-u[1],dr=v[0]-u[0],length=Math.hypot(dr,dy);
        quad(out,p(a,u),p(b,u),p(b,v),p(a,v),[Math.cos(m)*dy/length,-dr/length,Math.sin(m)*dy/length],
          [i*6/count,0,(i+1)*6/count,length*3]);
      }
    }
  }
  profile(cutstone,[[1.23,.01],[1.23,.09],[1.18,.14],[1.1,.14],[1.1,.2],[1.04,.23]]);
  profile(fieldstone,[[1.04,.21],[1.04,.46]]);
  profile(cutstone,[[1.04,.45],[1.105,.48],[1.12,.52],[1.12,.553],[1.085,.59],[.955,.59],[.925,.55],[.925,.2]]);
  profile(brass,[[1.046,.224],[1.046,.247],[1.04,.251]]);
  profile(brass,[[1.115,.49],[1.125,.513]]);
  profile(basin,[[.924,height],[.19,height]],48);
  profile(cutstone,[[.33,.27],[.33,.55],[.29,.59],[.235,.6],[.185,.75],[.23,.87],[.31,.91],
    [.34,.95],[.5,1.025],[.54,1.07],[.54,1.13],[.52,1.16],[.475,1.16],[.475,1.08]]);
  profile(brass,[[.251,.606],[.231,.638]]);
  profile(brass,[[.55,1.09],[.55,1.115]]);
  profile(g.pool,[[.474,1.14],[.175,1.14]]);
  cylinder(cutstone,x,z,1.07,.2,.24,12);
  for(let i=0;i<18;i++){
    const a=turn*i/18;
    const point=(u:number,h:number,r:number):Vec=>[x+Math.cos(a+u)*r,h,z+Math.sin(a+u)*r];
    const n:Vec=[Math.cos(a),.12,Math.sin(a)];
    quad(brass,point(0,.271,1.05),point(.054,.35,1.05),point(0,.431,1.05),point(-.054,.35,1.05),n);
    quad(g.gem,point(0,.312,1.059),point(.022,.35,1.059),point(0,.39,1.059),point(-.022,.35,1.059),n);
  }
  // The flow coordinate is time of flight, not height. It accelerates on the way down.
  for(let i=0;i<BASIN.jets;i++){
    const a=turn*(i+.5)/BASIN.jets;
    const rim=(t:number,u:number):Vec=>{
      const [px,py,pz]=jetPosition(i,t);
      const slope=Math.atan2(.63-2*(1.79-height)*t,BASIN.landing-.405);
      const r=.024/Math.sqrt(Math.hypot(.72,Math.abs(.63-2*(1.79-height)*t)));
      const d=-Math.sin(slope)*Math.cos(u),q=Math.sin(u);
      return [px+r*(d*Math.cos(a)-q*Math.sin(a)),py+r*Math.cos(slope)*Math.cos(u),pz+r*(d*Math.sin(a)+q*Math.cos(a))];
    };
    for(let j=0;j<20;j++)for(let k=0;k<6;k++){
      const t=j/20,v=(j+1)/20,u=turn*k/6,b=turn*(k+1)/6;
      quad(jet,rim(t,u),rim(t,b),rim(v,b),rim(v,u),[Math.cos(a+u),.2,Math.sin(a+u)],[k/6,t,(k+1)/6,v]);
    }
  }
}

// All six impacts are the same distance from the pedestal. Reflect the
// small pool on its own plane, independently of the harbour waterline.
export const FOUNTAIN_SHADER=`
vec3 springWater(vec3 eye,float blend){
  vec2 p=vWorld.xz-vec2(${BASIN.x.toFixed(2)},${BASIN.z.toFixed(2)});
  vec2 slope=.12*swell(p*8.).xy;
  float foam=0.,ridges=0.;
  for(int k=0;k<${BASIN.jets};k++){
    float a=(float(k)+.5)*${(turn/BASIN.jets).toFixed(9)};
    vec2 delta=p-${BASIN.landing}*vec2(cos(a),sin(a));
    float d=length(delta);
    float phase=63.*d-8.6*uTime+float(k)*1.7;
    float wave=sin(phase)*exp(-4.7*d);
    slope+=.19*wave*delta/max(d,.01);
    ridges+=wave;
    foam+=1.-smoothstep(.032,.132,d);
  }
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  vec3 ray=reflect(-eye,n);
  float grazing=pow(1.-clamp(dot(n,eye),0.,1.),2.);
  vec2 uv=gl_FragCoord.xy/uScreen;
  vec3 reflected=texture2D(uReflection,vec2(uv.x,1.-uv.y)+slope*vec2(.115,.28)).rgb;
  float light=sin(dot(p,vec2(32.,-21.))+slope.y*15.+uTime*1.6);
  float flecks=texture2D(uWeather,p*1.36+slope*.39+.07*uTime).b;
  vec3 deep=mix(vec3(.016,.145,.18),vec3(.092,.58,.6),.26+flecks*.37+ridges*.32+.09*light);
  vec3 result=mix(deep,reflected,blend*(.39+.42*grazing));
  result+=vec3(.81,1.,1.)*pow(max(0.,dot(ray,normalize(vec3(-.2,.53,-.7)))),55.);
  result+=vec3(.57,.84,.83)*foam*smoothstep(.15,.83,flecks+.21*light);
  result+=vec3(.27,.75,.81)*smoothstep(.38,.76,ridges);
  return result;
}
vec3 springJet(){
  float t=vUv.y;
  float bands=6.283185*(vUv.x*2.+t*.42)+.45*sin(53.*t-11.*uTime);
  float streak=.5+.5*cos(bands);
  float bead=pow(.5+.5*sin(71.*t-15.*uTime+vWorld.x*7.),7.);
  return mix(vec3(.115,.39,.45),vec3(.81,.985,1.),.13+.66*streak+.26*bead);
}
vec3 springCrystal(vec3 eye){
  vec3 n=normalize(vNormal);
  vec3 ray=reflect(-eye,n);
  float h=clamp((vWorld.y-1.18)*.95,0.,1.);
  float facet=.5+.5*dot(n,normalize(vec3(.34,.58,-.54)));
  float glint=pow(.5+.5*cos(ray.x*8.+ray.z*5.+vWorld.y*2.),9.);
  float seam=pow(max(0.,1.-abs(dot(n,eye))),4.);
  vec3 glass=mix(vec3(.02,.18,.23),vec3(.06,.68,.67),facet*.67+h*.36);
  return glass+vec3(.58,.93,1.)*(.23*glint+.57*seam+.39*h*h)+vec3(.04,.19,.15)*sin(3.*vWorld.y+n.x*4.);
}
`;
