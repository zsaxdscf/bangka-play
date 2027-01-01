'use strict';
// A separate light model for an exposed terrace and a city seen from above.
// The school pool also uses daylight, but never receives this material pass.
const RoofLight=`
uniform bool terrace;
vec3 roofHorizon(){
  vec3 air=mix(vec3(.882,.878,.765),vec3(.971,.707,.477),sunTint.y);
  return mix(air,vec3(.174,.237,.338),twilight*twilight);
}
vec3 roofSky(vec3 d){
  float e=max(.0,d.y);
  float h=smoothstep(.001,.394,e),s=sunTint.y;
  float blue=smoothstep(.0,.671,e);
  vec3 air=roofHorizon();
  vec3 midday=mix(vec3(.872,.895,.839),vec3(.262,.592,.776),sqrt(h));
  midday=mix(midday,vec3(.106,.363,.566),blue*.66);
  vec3 late=mix(vec3(1.,.735,.452),vec3(.754,.488,.413),smoothstep(.026,.195,e));
  late=mix(late,vec3(.197,.332,.485),smoothstep(.094,.411,e));
  vec3 night=mix(vec3(.202,.27,.392),vec3(.035,.063,.137),sqrt(h));
  vec3 sky=mix(midday,late,s);
  // Wind-driven banks of cumulus stretch towards a vanishing point.
  vec2 p=d.xz/(e+.148);
  vec2 uv=p*.125+vec2(time*.000563,.159);
  vec3 n=texture(atlas,vec3(uv,98.)).rgb;
  float v=n.r*.677+n.g*.269+n.b*.136;
  float billow=smoothstep(.493,.655,v)*smoothstep(.003,.096,e);
  float veil=smoothstep(.381,.698,texture(atlas,vec3(uv*vec2(.961,2.353)+.26,98.)).g);
  vec3 cloud=mix(vec3(.667,.776,.849),vec3(1.,.976,.874),smoothstep(.453,.711,v));
  cloud=mix(cloud,mix(vec3(.47,.376,.444),vec3(1.,.746,.558),smoothstep(.466,.702,v)),s);
  sky=mix(sky,cloud,.743*billow+.157*veil);
  sky=mix(sky,night+.077*billow,smoothstep(.295,1.,twilight));
  float u=abs(roomClock.x-.5);
  float elevation=clamp(.942-u*3.31,-.17,1.);
  vec3 source=normalize(vec3(roomClock.x>.5?.563:-.518,elevation,-1.));
  // Warm sky can be seen in both directions, but the setting sun itself
  // is visible only when looking back across the western river.
  bool setting=roomClock.x>.5;
  if(d.z>0.)source=normalize(vec3(.428,elevation,1.));
  float rad=distance(d,source);
  float shine=1.-smoothstep(.421,.964,twilight);
  sky+=vec3(1.,.661,.313)*(.213*exp(-rad*5.13)+.425*exp(-rad*26.))*shine;
  if(setting==(d.z>0.))sky=mix(sky,vec3(1.,.986,.831),shine*(1.-smoothstep(.022,.025,rad))*(1.-.37*billow));
  if(twilight>.56){
    vec2 dots=d.xy/(abs(d.z)+.242)*154.;
    float star=fract(sin(dot(floor(dots),vec2(41.13,92.737)))*3374.181);
    sky+=vec3(.651,.691,.812)*smoothstep(.56,1.,twilight)*step(.987,star)*(1.-smoothstep(.012,.129,length(fract(dots)-.5)))*sqrt(h);
    float m=distance(d,normalize(vec3(-.333,.211,-1.)));
    sky+=vec3(.827,.85,.718)*smoothstep(.72,1.,twilight)*((1.-smoothstep(.027,.029,m))+.192*exp(-m*14.));
  }
  return mix(air,sky,smoothstep(-.047,.081,d.y));
}
vec4 roofSurface(vec4 px,vec3 n,float occlusion){
  float dusk=sunTint.y,night=twilight;
  float glow=smoothstep(.12,.871,night+.146*dusk);
  float distanceToStore=length(vP.xz);
  vec3 air=roofHorizon();
  vec3 V=normalize(eye-vP);
  if(mode==68){
    float ridge=vTint.g;
    vec2 hUV=vec2(vP.x*.033+vP.z*.011,vP.y*.073+vP.x*.006);
    vec3 rough=texture(atlas,vec3(hUV+ridge*.187,98.)).rgb;
    float wood=.36*rough.g+.38*rough.b+.26*rough.r;
    float gully=smoothstep(.284,.719,wood);
    vec3 nearHill=mix(vec3(.174,.346,.347),vec3(.276,.296,.402),dusk);
    vec3 mountain=mix(nearHill,air,vTint.r+.239*(1.-vTint.b)+.064*(gully-.5));
    mountain=mix(mountain,mix(vec3(.112,.155,.232),vec3(.053,.094,.15),ridge),night*night);
    return vec4(mountain,.177*fStop);
  }
  if(mode==67)return vec4(mix(vec3(.067,.105,.109),air,.123),0.);
  if(mode==70||mode==76){
    vec2 uv=vec2(vP.x*.029,vP.z*.419);
    float water=texture(atlas,vec3(uv+time*.0136,98.)).g+.328*texture(atlas,vec3(uv*2.-time*.026,98.)).b;
    vec3 lake=mix(vec3(.14,.36,.431),air,.51+.31*water);
    float sunPath=exp(-abs(V.x+.392)*7.624);
    lake+=sunPath*vec3(.994,.68,.369)*smoothstep(.696,.938,water);
    vec3 deep=lake*vec3(.265,.38,.491);
    float reflection=smoothstep(.408,.934,water);
    deep+=vec3(.126,.153,.173)*reflection*(.313+.69*sunPath);
    float lamp=smoothstep(.58,.69,texture(atlas,vec3(vP.x*.034,.614,98.)).b);
    deep+=vec3(.398,.241,.079)*lamp*pow(max(.0,cos(vP.x*1.117+water*.846)),23.)*reflection;
    vec3 surface=mix(lake,deep,night);
    if(mode==76){
      vec2 hull=vUV-vec2(.5,.29);
      float ripple=sin(vP.z*21.3+vP.x*.478+time*1.624);
      float shift=.036*ripple+.159*(water-.61);
      float body=length((hull+vec2(shift*.217,0.))*vec2(2.44,5.34));
      float sail=1.-smoothstep(.037,.307,abs(hull.x+shift+.037));
      float mirror=sail*smoothstep(.0,.12,hull.y)*(1.-smoothstep(.12,.667,hull.y));
      surface=mix(surface,surface*vec3(.531,.457,.384),(.21+.327*water)*mirror);
      surface*=.43+.57*smoothstep(.38,1.,body);
      surface+=vec3(.227,.198,.136)*smoothstep(.783,.985,ripple)*(1.-smoothstep(.06,.231,abs(body-.769)))*(1.-night);
    }
    return vec4(surface,.113*fStop);
  }
  if(dot(n,V)<0.)n=-n;
  vec3 base=px.rgb*vTint;
  float plant=float(mode==1||mode==11);
  bool deck=distanceToStore<16.3&&vP.y>-.54;
  float weather=texture(atlas,vec3(vP.xz*.147+vP.y*.087,98.)).g;
  float dp=dot(n,solar),light=mix(lightCoverage(dp),.79,smoothstep(85.,116.,distanceToStore));
  float key=max(dp,0.)*light;
  float up=clamp(n.y,0.,1.);
  if(plant>.5)key=.137+.603*light;
  vec3 sky=mix(vec3(.544,.616,.718),vec3(.561,.519,.617),dusk);
  sky*=.814+.244*up+.108*n.x+.091*(1.-light);
  vec3 sun=mix(vec3(.736,.674,.529),vec3(1.031,.568,.235),dusk);
  vec3 b=base*(sky+sun*key)*(.917+.142*weather);
  if(!deck){
    float shade=1.-smoothstep(-10.467,-4.816,vP.y);
    b*=1.-.293*shade;
    if(texID==80)b*=vec3(.967,.934,.867);
  }
  if(mode==73){
    // Short veins fan out from the centre of the fern leaflets.
    float vein=cos(54.*vUV.y-vUV.x*8.331);
    b*=.896+.126*vUV.x+.067*vein;
    b+=.117*base*(.63+up+1.24*(1.-smoothstep(.02,.096,vUV.x)));
  }
  float rim=pow(1.-max(0.,dot(V,n)),3.);
  b+=sun*(.025+.123*plant)*rim*light;
  b+=base*vec3(.118,.077,.039)*(1.-up);
  vec3 hv=normalize(solar+V);
  float spec=max(0.,dot(n,hv));
  if(mode==66||mode==69||texID==94){
    float k=mode==66?1.:mode==69?.369:.114;
    b+=k*(pow(spec,31.)*light+.126*rim+.055*up)*vec3(1.,.859,.578);
  }
  if(deck){
    float ao=mix(.35+.65*occlusion,1.,smoothstep(-.041,.785,vP.y));
    float shade=1.-smoothstep(.0,2.471,abs(abs(vP.x)-9.25));
    b*=ao*(1.-.193*shade*(1.-smoothstep(.12,2.5,vP.y)));
    if(texID==91||texID==92||texID==93){
      float grit=texture(atlas,vec3(vP.xz*.131,98.)).b;
      b*=.899+.156*grit;
      b+=vec3(.091,.082,.061)*pow(spec,24.)*light;
    }
  }
  float dim=night*night;
  vec3 low=base*(vec3(.294,.367,.507)+vec3(.114,.132,.147)*(up+.4*light));
  if(!deck&&vP.y>-.82){
    // Reflected light along the drum and upper masonry of the civic roofs.
    low+=base*vec3(.251,.177,.106)*smoothstep(-.82,6.42,vP.y)*(.31+.69*up);
  }
  if(deck){
    vec2 off=vec2(abs(vP.x)-6.689,vP.z+3.811);
    float bulb=1./(1.+.277*dot(off,off)+.18*pow(abs(vP.y-1.824),2.));
    low+=base*vec3(.239,.196,.128)+vec3(.652,.327,.097)*bulb*(base+.121);
    low+=base*vec3(.54,.268,.136)*exp(-.263*distance(vec3(0.,.51,4.31),vP));
  }
  b=mix(b,low,dim);
  if(deck&&vP.x>9.&&vP.y<2.9){
    vec3 r=vP-vec3(11.13,1.745,-.722);
    float lamp=exp(-dot(r*r,vec3(.623,1.724,1.299)));
    b+=lamp*vec3(.93,.575,.239)*(base+.084)*(.307+.632*glow);
  }
  if(mode==18){
    float glass=smoothstep(.004,.112,px.b-px.r);
    vec3 reflected=mix(vec3(.341,.483,.569),vec3(.952,.667,.417),dusk);
    b=mix(b,reflected*(.48+px.g),(.137+.241*rim)*glass*(1.-dim));
    float cell=fract(dot(floor(vP.xz*.333+.18),vec2(.3175,.637))+.317*floor(vP.y*.64));
    float lightOn=deck?1.:mix(.116,1.,step(.369,cell));
    vec3 tungsten=mix(vec3(1.,.42,.114),vec3(1.,.853,.421),cell);
    b=mix(b,tungsten*(.762+.61*px.g),glass*glow*lightOn);
  }
  if(mode==19||mode==71)b=mix(b,base*(vec3(.926,.864,.743)+glow*vec3(.417,.288,.132)),.694);
  if(mode==65)b=mix(vec3(.866,.815,.674),vec3(1.14,.916,.585),.18+.82*glow)*vTint;
  float humid=.031*smoothstep(8.,27.,distanceToStore)+.121*smoothstep(16.,82.,distanceToStore)+.319*smoothstep(73.,109.,distanceToStore);
  humid+=.117*smoothstep(51.,109.,distanceToStore)*(1.-smoothstep(-5.,3.,vP.y));
  vec3 mist=mix(vec3(.604,.707,.736),vec3(.903,.649,.481),dusk);
  mist=mix(mist,vec3(.152,.209,.296),dim);
  float dust=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5;
  b=mix(b,mist,humid)+dust*.016;
  float radius=smoothstep(focus+8.,focus+61.,viewZ)*.177+.341*(1.-smoothstep(focus-6.,focus-2.7,viewZ));
  return vec4(b,fStop*radius);
}
`;
