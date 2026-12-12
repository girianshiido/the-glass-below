// Seamless texture of wave gradients (RG) and cloud cover (B).
export function weatherPixels(size=256){
  const pixels=new Uint8ClampedArray(size*size*4),height=new Float32Array(size*size);
  let seed=812;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const smooth=(t:number)=>t*t*(3-2*t);
  for(let n=4;n<=128;n*=2){
    const grid=Float32Array.from({length:n*n},()=>rand()-.5);
    const amplitude=Math.pow(4/n,.78);
    for(let y=0;y<size;y++){
      const v=y*n/size,j=Math.floor(v),t=smooth(v-j),row=j*n,next=((j+1)%n)*n;
      for(let x=0;x<size;x++){
        const u=x*n/size,i=Math.floor(u),s=smooth(u-i),k=(i+1)%n;
        height[y*size+x]+=((1-t)*((1-s)*grid[row+i]+s*grid[row+k])+
          t*((1-s)*grid[next+i]+s*grid[next+k]))*amplitude;
      }
    }
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=y*size+x;
    pixels[4*i]=128+990*(height[y*size+(x+1)%size]-height[y*size+(x+size-1)%size]);
    pixels[4*i+1]=128+990*(height[((y+1)%size)*size+x]-height[((y+size-1)%size)*size+x]);
    pixels[4*i+2]=128+198*height[i];
    pixels[4*i+3]=255;
  }
  return pixels;
}

export function weatherMap(){
  const c=document.createElement('canvas');
  c.width=c.height=256;
  c.getContext('2d')!.putImageData(new ImageData(weatherPixels(),256,256),0,0);
  return c;
}

export function planking(){
  const c=document.createElement('canvas'),s=512;
  c.width=c.height=s;
  const ctx=c.getContext('2d')!;
  let seed=391;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  ctx.fillStyle='#192627';ctx.fillRect(0,0,s,s);
  for(let i=0;i<16;i++){
    const y=i*32,n=Math.floor(rand()*20);
    ctx.fillStyle='rgb('+(91+n)+','+(77+n)+','+(62+n)+')';
    ctx.fillRect(0,y+1,s,30);
    ctx.fillStyle='#f0daa36b';ctx.fillRect(0,y+1,s,1.8);
    ctx.fillStyle='#291e1a61';ctx.fillRect(0,y+28,s,3);
    for(let j=0;j<82;j++){
      ctx.strokeStyle=rand()<.52?'#23150f49':'#fae2b61f';
      const x=rand()*600-90,v=y+rand()*26+3;
      ctx.beginPath();ctx.moveTo(x,v);ctx.quadraticCurveTo(x+50,v+rand()*6-3,x+rand()*138,v);ctx.stroke();
    }
    for(const x of [18,494])for(const off of [9,23]){
      ctx.fillStyle='#332923';ctx.beginPath();ctx.arc(x,y+off,2.7,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#af9c86';ctx.fillRect(x-1,y+off-2,2,1.4);
    }
  }
  return c;
}

export const COAST_SHADER=`
uniform sampler2D uWeather;
uniform sampler2D uReflection;
uniform vec2 uScreen;
uniform vec3 uSun;
uniform float uCoast;
uniform float uMirroring;
uniform float uSeaLevel;

vec3 coastalSky(vec3 dir){
  float h=max(0.,dir.y);
  float nearSun=max(dot(dir,uSun),0.);
  vec2 uv=dir.xz/(.15+h)*.126;
  vec2 drift=vec2(uTime*.0013,0.);
  float veil=texture2D(uWeather,uv+drift).b*.67+
             texture2D(uWeather,uv*2.7+drift*1.6).b*.33;
  float cloud=smoothstep(.33,.72,veil)*smoothstep(.0,.13,h);
  vec3 horizon=mix(vec3(.69,.75,.73),vec3(.99,.69,.43),pow(nearSun,6.));
  vec3 blue=mix(horizon,vec3(.12,.27,.39),smoothstep(.015,.6,h));
  vec3 haze=mix(vec3(.18,.28,.35),vec3(.49,.54,.56),1.-veil);
  vec3 sky=mix(blue,haze,cloud*.89);
  sky+=vec3(.46,.29,.12)*pow(nearSun,32.)*(1.-cloud*.71);
  sky+=vec3(1.,.82,.52)*smoothstep(.99951,.99968,nearSun)*(1.-cloud*.91);
  return sky;
}

vec3 swell(vec2 p){
  vec3 a=texture2D(uWeather,p*vec2(.047,.126)+vec2(.009,-.028)*uTime).rgb;
  vec3 b=texture2D(uWeather,p.yx*vec2(.23,.092)+vec2(.034,.012)*uTime).grb;
  return (a-.5)*.63+(b-.5)*.37;
}

vec3 seawater(vec3 eye,float d){
  vec3 ripple=swell(vWorld.xz);
  vec2 slope=ripple.xy+vec2(.08,.14)*sin(dot(vWorld.xz,vec2(.68,2.3))-1.15*uTime+2.5*ripple.z);
  float damp=1.-.84*smoothstep(12.,69.,d);
  vec3 n=normalize(vec3(slope.x*.38*damp,1.,slope.y*.43*damp));
  float fresnel=pow(1.-clamp(dot(eye,n),0.,1.),3.);
  vec2 uv=gl_FragCoord.xy/uScreen;
  vec2 warp=vec2(.035,.112)*slope*damp;
  vec3 reflected=texture2D(uReflection,vec2(uv.x,1.-uv.y)+warp).rgb;
  vec3 ray=reflect(-eye,n);
  float sun=pow(max(0.,dot(ray,uSun)),440.);
  vec3 deep=mix(vec3(.032,.15,.19),vec3(.086,.34,.36),.45+ripple.z*.75);
  vec3 water=mix(deep,reflected,.28+.56*fresnel);
  water+=vec3(1.,.72,.38)*sun*.85;
  return water;
}
`;
