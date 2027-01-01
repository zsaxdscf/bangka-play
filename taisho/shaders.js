'use strict';
const GLSL=(()=>{
 const attributes=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec4 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in vec3 paint;
layout(location=4) in vec2 tag;
uniform mat4 sunFromWorld;
`;
 // Fixed geometry, moving foliage and character cards use the same direct
 // transform. Never let a material branch overwrite a position component.
 const vertex=cpu=>attributes+(cpu?
 'layout(location=5) in vec4 projected;':'uniform mat4 clipFromWorld;')+`
out vec3 vP, vN, vTint;
out vec2 vUV;
out float viewZ;
flat out int texID, mode;
out vec3 inSun;
void main() {
 gl_Position=${cpu?'projected':'clipFromWorld * pos'};
 viewZ=gl_Position.w;
 vP=pos.xyz; vN=normal; vUV=uv; vTint=paint;
 texID=int(tag.x+.5); mode=int(tag.y+.5);
 vec3 bias=mode==0||mode==6||mode>=20?normal:vec3(0,1,0);
 inSun=.5+.5*(sunFromWorld*vec4(pos.xyz+.012*bias,1.)).xyz;
}
`;
 const shadowVert=attributes+`
out vec3 lookup;
void main(){
 gl_Position=sunFromWorld*pos;
 lookup=vec3(uv,tag.x);
}`;
 const shadowFrag=`#version 300 es
precision highp float;
uniform highp sampler2DArray atlas;
in vec3 lookup;
void main(){
 if(((lookup.z>11.5&&lookup.z<23.5)||(lookup.z>37.5&&lookup.z<43.5)||lookup.z>49.5)&&texture(atlas,lookup).a<.44)discard;
}`;
 const mainFrag=`#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2DArray atlas;
uniform highp sampler2DShadow shadowMap;
uniform sampler2D soil, figures;
uniform vec3 solar,eye,hero;
uniform bool reveal, walking, outskirts, riverFront, hallPlate, checkProjection;
uniform int interior;
uniform vec3 streetLights[4];
uniform float twilight;
uniform vec3 sunTint; // dawn, sunset, scheduled building open
uniform vec2 roomClock; // fraction of day, strength of night outside
uniform float time, focus, clearAt, texel, fStop, sight;
in vec3 vP, vN, vTint, inSun;
in vec2 vUV;
in float viewZ;
flat in int texID, mode;
out vec4 frag;
float lightCoverage(float dp){
 vec3 p=inSun;
 if(any(greaterThan(abs(p-.5),vec3(.499))))return .5;
 // bias for low grazing angles. Delicate wind on the shadow of the canopy
 p.z-=(.00018+.00039*(1.-abs(dp)));
 if(mode==6){
   p.xy+=.00034*vec2(sin(vP.x*1.84+vP.z*.64+time*1.44),cos(vP.z*1.74+time*1.32));
 }
 vec2 stepper=texel*vec2(.42,1.08);
 return .25*(texture(shadowMap,vec3(p.xy+stepper,p.z))
       +texture(shadowMap,vec3(p.xy-stepper,p.z))
       +texture(shadowMap,vec3(p.xy+vec2(-stepper.y,stepper.x),p.z))
       +texture(shadowMap,vec3(p.xy+vec2(stepper.y,-stepper.x),p.z)));
}
${RoofLight}
void main(){
 // Do the visibility cuts on fragments. When a gate or a truss is hidden,
 // none of its vertices are pulled to a different point in clip space.
 if(checkProjection){frag=vec4(vTint,1.);return;}
 if(hallPlate&&mode==20)discard;
 // Hide whole portal frames and wind braces by their shared centreline,
 // including when an orbiting camera looks across the deck from the side.
 if(walking&&(mode>=40||mode==36)){
   vec2 offset=eye.xz-hero.xz;
   bool sideView=abs(offset.x)>abs(offset.y)*.33;
   bool onSpan=abs(hero.x-${Crossing.x})<3.6&&hero.z<${Crossing.near+5.1}&&hero.z>(${Crossing.far-6.8});
   bool hideSide=sideView&&onSpan&&(vP.x-${Crossing.x})*offset.x>0.;
   float centre=${Crossing.near}-float(mode-40)*${Crossing.span/16};
   bool nearFrame=(centre-hero.z)*sign(offset.y)>-.26;
   if(mode==36?hideSide:(nearFrame||(sideView&&onSpan&&abs(centre-hero.z)<9.4)))
     discard;
 }
 vec3 n=normalize(vN);
 vec3 fogColor=mix(vec3(.70,.775,.80),vec3(.165,.217,.327),twilight);
 if(mode==64){
    // Vitrine window reflections, drawn after the visitors with depth
    // testing on, in the existing transparent pass.
    vec2 V=normalize(eye-vP).xy;
    float t=vUV.x+.214*vUV.y+V.x*.251;
    float band=1.-smoothstep(.004,.022,abs(t-.917));
    band+=.78*(1.-smoothstep(.002,.008,abs(t-.951)));
    vec3 glass=texture(atlas,vec3(vUV*vec2(1.95,.67)+vec2(.34+V.x*.4,.279),61.)).rgb;
    float edge=1.-smoothstep(.0,.068,min(vUV.x,1.-vUV.x));
    frag=vec4(glass*vec3(.744,.922,.987)+vec3(.11,.11,.13),
      .024+.041*edge+.052*(1.-vUV.y)+.317*band);return;
 }
 if(mode==4){
    vec2 s=vP.xz;
    float ripple=sin(s.y*11.91+s.x*1.48+time*1.21+sin(s.x*2.36-s.y*2.93-time*1.77)*1.83);
    float rift=sin(s.y*8.79-s.x*.941+sin(s.x*3.49+time)+time*.73);
    vec2 st=s*vec2(.045,.182)+vec2(ripple*.022-time*.018,.011*rift);
    float thin=texture(atlas,vec3(st,6.)).g;
    vec3 col=mix(vec3(.136,.294,.264),vec3(.467,.644,.644),thin*.806+.096*ripple);
    // Project the mirrored deck and the pier footings onto the rippling water.
    vec2 b=s+vec2(ripple,rift)*vec2(.17,.09);
    vec2 rel=(s-eye.xz)/max(.1,eye.y-vP.y);
    vec2 d=b+rel*${(Crossing.deck-Crossing.water).toFixed(2)};
    float dx=abs(d.x-${Crossing.x}),dz=abs(d.y-(${Crossing.middle.toFixed(2)}));
    float girder=(1.-smoothstep(2.41,3.27,dx))*(1.-smoothstep(${(Crossing.near-Crossing.middle-.43).toFixed(2)},${(Crossing.near-Crossing.middle+.46).toFixed(2)},dz));
    float post=length(vec2(abs(b.x-${Crossing.x})-2.3,mod(b.y-(${Crossing.middle.toFixed(2)})+${Crossing.span/2},${Crossing.span})-${Crossing.span/2}));
    float pier=(1.-smoothstep(.74,1.46,post));
    col=mix(col,vec3(.59,.714,.756),.47*pow(1.-clamp(normalize(eye-vP).y,0.,1.),2.));
    col*=1.-.391*max(girder,pier);
    col+=vec3(.643,.59,.417)*smoothstep(1.68,1.989,rift+ripple)*thin*(1.-girder);
    col*=.66+.413*lightCoverage(1.);
    col=mix(col,fogColor,.73*smoothstep(24.,96.,viewZ));
    col=mix(col,col*vec3(.332,.478,.692)+vec3(.024,.013,.028),twilight);
    col+=vec3(.42,.184,.051)*(sunTint.y+.46*sunTint.x)*thin;
    frag=vec4(col,.39*fStop);return;
 }
 if(mode==16){
    if(terrace){frag=vec4(roofSky(normalize(vP-eye)),.032*fStop);return;}
    // Light, humid morning over the basin. The glowing horizon is a continuous
    // dome at infinity, with two craggy layers reduced to indigo silhouettes.
    vec3 d=normalize(vP-eye);
    float y=d.y;
    float haz=pow(1.-clamp(y,0.,1.),4.);
    vec3 sky=mix(vec3(.268,.535,.739),vec3(.855,.881,.827),haz);
    float t=dot(d,solar);
    vec2 st=d.xz/max(.165,d.y+.22);
    vec2 q=vec2(st.x,st.y*.83)*.101+vec2(time*.00054,.334);
    float cl=texture(atlas,vec3(q,6.)).r*.74+.26*texture(atlas,vec3(q*1.93+.987,29.)).r;
    sky=mix(sky,vec3(.995,.977,.927),smoothstep(.48,.926,cl)*smoothstep(-.053,.285,y)*.492);
    sky+=vec3(.29,.177,.057)*pow(max(0.,t),7.);
    float m=dot(d.xz,vec2(.78,.922));
    float hill=.023+.021*sin(m*7.1)+.008*sin(m*29.)+.009*cos(m*13.)+.004*sin(m*61.);
    sky=mix(sky,vec3(.643,.733,.749),.67*(1.-smoothstep(hill-.005,hill+.004,y)));
    sky=mix(sky,vec3(.49,.601,.612),.53*(1.-smoothstep(hill*.55-.012,hill*.55+.005,y)));
    float line=smoothstep(.025,.364,y);
    float ember=sunTint.x*.82+sunTint.y;
    vec3 duskSky=mix(mix(vec3(1.,.574,.253),vec3(.981,.747,.64),sunTint.x),vec3(.252,.377,.596),line);
    duskSky+=vec3(.342,.175,.109)*smoothstep(.323,.88,cl)*smoothstep(.04,.22,y);
    sky=mix(sky,duskSky,ember*.91);
    if(twilight>.001){
      vec3 night=mix(vec3(.198,.263,.389),vec3(.044,.079,.171),line);
      night+=smoothstep(.458,.78,cl)*vec3(.063,.075,.091);
      vec2 stars=d.xy*vec2(147.,149.)+d.z*vec2(71.,31.);
      float star=fract(52.982*fract(dot(floor(stars),vec2(.06711,.00583))));
      night+=vec3(.611,.63,.782)*step(.986,star)*(1.-smoothstep(.012,.149,length(fract(stars)-.5)))*line;
      float radius=distance(d,normalize(vec3(-.433,.251,-1.)));
      night+=vec3(.828,.893,.817)*(1.-smoothstep(.036,.039,radius))+.186*vec3(.837,.82,.617)*exp(-12.*radius);
      night=mix(vec3(.107,.149,.211),night,smoothstep(hill-.008,hill+.012,y));
      sky=mix(sky,night,smoothstep(.05,1.,twilight)*(1.-ember*.63));
    }
    frag=vec4(sky,.42*fStop);return;
 }
 vec2 uv=vUV;
 if(mode==17){
   float aa=max(.25,fwidth(uv.y));
   float mix0=min(1.,.6/aa)*(1.-smoothstep(.135,.51+aa*.04,abs(uv.y-.5)));
   frag=vec4(mix(vec3(.704,.756,.76),vTint,.29+.71*mix0),.31*fStop);return;
 }
 if(mode==5||mode==10||mode==15){
    // Keep the pixel clusters crisp in close-up and integrate a small
    // footprint on narrow displays. Premultiplied edges prevent dark fringes.
    vec2 texels=vec2(textureSize(figures,0));
    vec2 size=max(vec2(.002),fwidth(uv)*texels);
    vec4 s;
    if(mode==5&&size.x>1.33){
      vec2 d=clamp(size-1.,vec2(0.),vec2(1.6))*.407/texels;
      vec2 e=vec2(-d.x,d.y);
      s=.25*(textureLod(figures,uv+d,0.)+textureLod(figures,uv-d,0.)
           +textureLod(figures,uv+e,0.)+textureLod(figures,uv-e,0.));
    }else{
      vec2 p=uv*texels;
      vec2 at=floor(p)+.5+clamp((fract(p)-.5)/clamp(size,vec2(.49),vec2(1.)),vec2(-.5),vec2(.5));
      s=textureLod(figures,mode==5?at/texels:uv,0.);
    }
    if(s.a<.30)discard;
    if(mode==10){ frag=vec4(.065,.065,.105,(interior>0?.28:(.54-.351*twilight)*lightCoverage(1.))*s.a*vTint.r);return; }
    if(mode==15){frag=vec4(.82,.95,.94,s.a*vTint.r);return;}
    float light=lightCoverage(1.);
    s.rgb/=max(.42,s.a);
    vec3 col=mix(s.rgb,vec3(dot(s.rgb,vec3(.3,.6,.1))),.037);
    col*=mix(vec3(.878,.911,.973),vec3(1.,1.,.985),light);
    if(vTint.r>1.02&&walking){
      // The student's dark uniform gets reflected skylight in covered halls.
      // A one-pixel rim follows the lit edge of the silhouette, never the card.
      float rim=1.-textureLod(figures,uv-vec2(.82,1.18)*max(vec2(1.),size)/texels,0.).a;
      col+=(1.-light)*(col*vec3(.124,.168,.202)+vec3(.025,.033,.042)+rim*vec3(.295,.223,.142));
    }
    col*=mix(vec3(1.),vec3(.899,.917,1.018),twilight);
    frag=vec4(col*vTint,0.);
    return;
 }
 vec2 delta=(uv-.5)*2.;
 float rr=dot(delta,delta);
 if(mode==74||mode==75){
    if(rr>1.)discard;
    float on=smoothstep(.09,.78,twilight);
    float pool=.289*(1.-rr)*(1.-rr);
    float halo=(.574/(1.+rr*12.)+.424*(1.-smoothstep(.0,.05,rr)))*(1.-rr);
    frag=vec4(vTint,on*(mode==75?pool:halo));return;
 }
 if(mode==7||mode==8||mode==9||mode==12||mode==13||mode==14){
    if(rr>1.)discard;
    float a=1.-rr;
    if(mode==7)frag=vec4(.96,.94,.9,a*a*vTint.r);
    if(mode==8)frag=vec4(vTint,smoothstep(0.,.52,a));
    if(mode==9)frag=vec4(.035,.028,.06,a*a*vTint.r);
    if(mode==12)frag=vec4(.96,.91,.67,(1.-smoothstep(.0,.22,abs(rr-.75)))*vTint.r);
    if(mode==13)frag=vec4(.99,.92,.57,clamp(.023/(.023+abs(delta.x*delta.y)),.0,1.)*a*vTint.r);
    if(mode==14)frag=vec4(vTint,a*a*(.14+.26*twilight));
    return;
 }
 // The second, tightly cropped pass sees behind roofs, leaves and lanterns.
 if(reveal && mode!=32 && viewZ<clearAt-.27 && vP.y>hero.y+.19 && dot(eye.xz-hero.xz,vP.xz-hero.xz)>2.1)discard;
 if(walking){
    // Use the camera direction, not geographical north, as the cutting plane.
    // While crossing a threshold, peel the entire roof from that hall. Keep
    // the plinth, pillars and far wall to preserve the plan and sense of scale.
    float ahead=dot(vP.xz-hero.xz,normalize(hero.xz-eye.xz));
    if(outskirts && mode!=32 && ahead<-.69 && viewZ<clearAt-.31 && vP.y>hero.y+.17){
       // Cut away the near side when looking back through tall street fronts.
       bool landward=!riverFront && eye.z<hero.z-2. && vP.z<26.1;
       bool roadside=abs(vP.x)>22.55 && abs(eye.x)>abs(hero.x)+1.8;
       if(landward||roadside||(vP.z>38.6&&eye.z>hero.z+1.6&&vP.y>1.43))discard;
    }
    if(mode>=20&&mode<=22){
       bool underGate=mode==20&&hero.z<(abs(hero.x)>11.?14.923:13.153)&&hero.z>1.04;
       bool underMain=mode==21&&abs(hero.z+25.81)<12.86&&abs(hero.x)<12.095;
       bool underRear=mode==22&&hero.z< -43.371;
       bool inHall=underGate||underMain||underRear;
       float high=mix(.816+hero.y*.5,3.297+hero.y*.85,smoothstep(-3.,1.1,ahead));
       if(!inHall)high+=36.*smoothstep(-.73,1.85,ahead);
       if(vP.y>high)discard;
    }
    // Hide a complete bank of foreground shops or a whole palm. Keeping
    // an intact silhouette prevents disconnected roof ends over the road.
    if((mode==33&&hero.z<36.32)||(mode==34&&hero.z<45.9))discard;
    if(mode==27&&hero.z<36.15&&eye.z>35.68)discard;
    if(mode==26&&hero.z>26.7&&eye.z<26.)discard;
    if(mode==28||mode==29||mode==30||mode==31||texID==50){
       bool farRow=abs(vP.x)>14.5;
       vec2 root=vec2(sign(vP.x)*(farRow?19.398:9.11),farRow?43.663:39.613);
       vec2 gaze=eye.xz-hero.xz;
       float a=clamp(dot(root-hero.xz,gaze)/max(.1,dot(gaze,gaze)),0.,1.);
       if(a>.083&&distance(mix(hero.xz,eye.xz,a),root)<(farRow?5.58:4.676))discard;
    }
    if( (mode==24||mode==25||mode==11||mode==1) && texID!=50 && ahead< -1.11 && viewZ<clearAt){
      float radius=abs((vP.x-hero.x)*(eye.z-hero.z)-(vP.z-hero.z)*(eye.x-hero.x))/max(.01,length(eye.xz-hero.xz));
      float distNear=clearAt-viewZ;
      if(mode==25 || mode==11 || mode==1){
         if(radius<5.57&&distNear>1.824&&vP.y>1.381)discard;
      }else if(vP.y>1.124&&radius<2.57)discard;
    }
 }
 vec2 landUV=(vP.xz+vec2(64.,69.))/128.;
 vec4 ground=texture(soil,landUV);
 vec4 pix=texture(atlas,vec3(uv,float(texID)));
 if(mode==38&&sunTint.z<.5)pix=texture(atlas,vec3(uv,85.));
 if(texID==80){
    vec2 ax=vP.xz*vec2(.056,.082);
    vec3 dust=texture(atlas,vec3(ax,6.)).rgb;
    float wheels=sin(vP.z*3.77+.0027*vP.x*vP.x+cos(vP.x*.24)*.264);
    pix.rgb*=.809+.245*dust+.092*ground.b-.066*smoothstep(.59,1.,wheels);
 }
 if(pix.a<.42)discard;
 if(terrace){frag=roofSurface(pix,n,ground.g);return;}
 if(mode==37){
   vec2 k=vP.xz;
   float ripple=sin(k.x*12.+sin(7.*k.y+time)*1.32+time*.92)+sin(k.y*14.5+sin(k.x*3.17-time*.56));
   float lace=smoothstep(1.32,1.98,ripple);
   float lane=smoothstep(.028,.057,abs(fract((k.y+.83)/1.58)-.5));
   float band=(.65+lane*.35)*(.659+.318*lightCoverage(1.));
   vec3 pool=mix(vec3(.073,.417,.457),vec3(.389,.795,.795),.34+ripple*.18);
   pool+=.285*lace+vec3(.037,.073,.113)*sin(k.x*1.8);
   frag=vec4(pool*band,0.);return;
 }
 if(interior>0&&interior!=6){
    // The hall is lit from the lantern above, the wings by tall windows.
    // Keep the indirect term even inside a deep display case.
    vec3 V=normalize(eye-vP);
    if(dot(n,V)<0.)n=-n;
    vec3 albedo=pix.rgb*vTint;
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5;
    bool study=interior==4;
    if(mode==63){
       // Seamless tabletop backdrop. No actual sky is visible in the viewer.
       vec3 ray=normalize(vP-eye);
       float haze=exp(-2.85*abs(ray.y+.08));
       float halo=exp(-.037*dot(vP.xz,vP.xz));
       vec3 patina=mix(vec3(.048,.088,.095),vec3(.165,.273,.255),haze);
       frag=vec4(patina+vec3(.113,.087,.046)*halo+grain*.017,0.);
       return;
    }
    vec3 L=study?normalize(vec3(-.535,.805,.535)):normalize(vec3(-.54,.91,-.37));
    float NdotL=max(0.,dot(n,L));
    float key=max(0.,dot(n,solar)),sun=lightCoverage(dot(n,solar));
    float soft=clamp(n.y*.5+.5,0.,1.);
    float ao=mix(.27,1.,ground.g);
    vec3 shade=mix(vec3(.395,.355,.35),vec3(.64,.685,.734),soft);
    vec3 gold=vec3(1.,.835,.577);
    float shine=pow(max(dot(n,normalize(L+V)),0.),22.);
    float rim=pow(max(0.,1.-dot(n,V)),3.);
    vec3 color;
    if(study){
       float bounce=clamp(.27-dot(n,L),0.,1.);
       color=albedo*(vec3(.481,.515,.594)+vec3(.701,.609,.48)*NdotL+sun*(.132+.192*key));
       color+=vec3(.088,.143,.169)*rim*bounce+shine*(.027+.082*albedo);
       color*=mix(ao,1.,smoothstep(.025,.29,vP.y));
    }else{
       bool wing=interior==2||interior==3||interior==7;
       float axis=vP.x-.525*vP.z+.275*vP.y;
       if(interior==7){
          // Casement light traverses the desks and floor before the bell.
          float afternoon=smoothstep(.28,.72,roomClock.x);
          axis=vP.x+mix(.58,-.71,afternoon)*vP.z+.275*vP.y-2.28*afternoon;
       }
       float band=abs(fract((axis+.41)/4.+.5)-.5);
       float pane=(1.-smoothstep(.271,.367,band))*smoothstep(.008,.066,band);
       float pool=wing?.77*pane+.24:1.-smoothstep(2.2,10.9,length(vP.xz*vec2(1.,.86)));
       float glow=smoothstep(.12,1.3,vP.y)*exp(-.24*abs(vP.z+3.8));
       float spot=interior==5?.73:pool*(.58+.42*sun);
       float lamp=wing?.041+glow*.185:.021+.145*spot;
       color=albedo*(shade+gold*((.21+.48*NdotL)*spot+lamp)+vec3(.268,.231,.197)*sun*key);
       color*=mix(ao,1.,smoothstep(.1,1.97,vP.y));
       float floorFace=smoothstep(.18,.86,n.y);
       float illume=wing?mix(.89,.74,floorFace):mix(.849,.655,floorFace);
       color*=illume;
       if(wing){
          // Sunlit bands on the floor and a cooler shadow behind each case.
          float edge=smoothstep(3.,9.8,abs(vP.x));
          color*=1.-edge*.218;
          color*=mix(vec3(.762,.847,.94),vec3(1.046,1.,.968),pane);
          color+=gold*.045*glow*glow;
       }
       if(interior==1){
          // A softly focused pattern of the leaded glass falls on the marble.
          vec2 paneUV=(vP.xz+vec2(.89,-.184)-.31*vP.y)*.098;
          float weight=(1.-smoothstep(.41,.51,length(paneUV)))*floorFace;
          vec3 transmitted=textureLod(atlas,vec3(.5+paneUV,62.),3.23).rgb;
          color*=mix(vec3(.919,.946,.972),vec3(.7)+.346*transmitted,weight);
       }
       if(interior==3)color*=vec3(1.036,.982,.932);
       if(interior==5){
          float radial=length(vP.xz);
          float lantern=(1.-smoothstep(4.34,7.41,radial))*(.48+.52*smoothstep(7.8,13.3,vP.y));
          color*=mix(vec3(.43,.405,.437),vec3(1.041,.982,.949),lantern);
          color+=gold*(.149*lantern*lantern);
       }
       if(texID==59||texID==60||texID==68||texID==70){
          // Scuffed stone, mahogany and inlaid wood have different polish.
          vec3 R=reflect(-V,n);
          float diffuse=abs(fract((vP.x+R.x*6.+.39)/4.+.5)-.5);
          float streak=(1.-smoothstep(.21,.41,diffuse))*smoothstep(.0,.07,diffuse);
          color+=vec3(.132,.169,.181)*streak*(.24+rim*1.6)*max(n.y,0.)*ao;
          color+=gold*(.049*shine+spot*.046)*(.32+albedo.r);
       }
       color+=gold*max(.0,1.-abs(axis)*.15)*(.045*glow+.028*max(0.,n.y));
       color=mix(color,vec3(.884,.756,.577),.17*smoothstep(focus+3.,focus+14.,viewZ));
    }
    if(mode==18||texID==78)color=mix(color,albedo*vec3(1.26,1.354,1.43)+vec3(.114,.14,.13),.71);
    if(mode==19)color=mix(color,albedo*1.16+gold*.043,.73);
    if(interior==8||interior==7){
      bool glass=mode==18||texID==78;
      float night=roomClock.y;
      if(glass)color=mix(color,vec3(.031,.049,.092)+albedo*vec3(.336,.48,.735),night*.92);
      else {
        vec3 warm=vec3(1.071,.978,.913)+sunTint.y*vec3(.173,-.095,-.214);
        if(interior==8){
          float lamps=sunTint.z*(.29+.71*night);
          color=color*mix(vec3(1.066,.997,.91),warm,night)+gold*(.028+.079*lamps);
          color*=mix(.64,1.,sunTint.z);
        }else color*=mix(vec3(1.),warm,sunTint.y+.51*night)*mix(1.,.58,night);
      }
    }
    if(mode==60)color+=gold*(shine*.63+.054+rim*.253+pow(max(0.,dot(n,normalize(V+solar))),22.)*.34);
    if(mode==61||texID==61||texID==62)color=albedo*(texID==62?.968:1.022)+vec3(.015,.02,.022);
    if(mode==62)color=mix(color,albedo,study?.18:.45);
    // Keep the veins, sashes and step nosings out of clipped white.
    if(!study)color=min(color,vec3(.805))+max(color-.805,vec3(0.))/(1.+4.94*max(color-.805,vec3(0.)));
    color+=grain*.013;
    float dz=viewZ-focus;
    float circle=dz>0.?smoothstep(4.15,14.5,dz)*.72:smoothstep(1.41,8.34,-dz);
    frag=vec4(color,study?0.:circle*fStop);
    return;
 }
 if(mode==6){
    vec3 grass=texture(atlas,vec3(vP.xz/3.74,2.)).rgb;
    vec2 spot=vP.xz/6.427;
    vec2 ordinary=abs(fract(spot*.5)*2.-1.);
    vec3 dirt=texture(atlas,vec3(ordinary*.969+.011,26.)).rgb;
    vec3 fleck=texture(atlas,vec3(abs(fract(mat2(.71,-.59,.59,.71)*spot*.72+.4)*2.-1.)*.96+.02,26.)).rgb;
    dirt=mix(dirt,fleck,.43);
    vec3 patina=texture(atlas,vec3(abs(fract(vP.xz*.0485)*2.-1.)*.982+.012,6.)).rgb;
    float lane=smoothstep(.35,.7,ground.r+.19*(grass.g-.4)+.17*(patina.g-.6));
    vec3 sand=dirt*vec3(.933,1.038,1.12);
    sand=mix(sand,patina*vec3(1.02,.942,.911),.31);
    vec3 leaf=grass*vec3(.85,.88,.81);
    vec3 earth=mix(leaf,sand,lane);
    pix.rgb=earth*(.66+.405*ground.b)*vTint;
 }
 float litN=dot(n,solar);
 float sun=lightCoverage(litN);
 float ao=mix(.38+.62*ground.g,1.,smoothstep(.01,1.45,vP.y));
 vec3 amb=mix(vec3(.371,.357,.37),vec3(.546,.604,.689),clamp(n.y*.61+.39,0.,1.));
 vec3 direct=vec3(.889,.733,.491)*max(0.,litN);
 vec3 sheen=vec3(0.);
 if(texID==4||texID==5||texID==6||texID==7||texID==28||texID==35||texID==36||texID==41){
    vec3 halfV=normalize(normalize(eye-vP)+solar);
    float spec=pow(clamp(dot(n,halfV),0.,1.),19.);
    sheen+=sun*vec3(1.,.93,.72)*spec*.22*pix.r;
 }
 if((texID>=12&&texID<=17)||texID==50||texID==51){
    // translucent leaves under a mix of skylight and dappled direct light
    float base=texID==13?.45:texID==12?.7:texID==14?.53:.685;
    amb=vec3(.88,.99,1.04)*base;
    direct=vec3(.71,.57,.38);
    if(texID==13)direct*=.79;
    else {
      pix.rgb*=vec3(.98,1.01,.98);
      ao=(.67+.33*ao)*(1.-.16*vUV.y);
      if(texID==16||texID==12)amb+=vec3(.059,.05,.026);
    }
 }
 if((texID>=18&&texID<=24)||(texID>=8&&texID<=11)){
   amb=max(amb,vec3(.64,.64,.65));direct=vec3(.53,.47,.31);
   if(texID==22||texID==9||texID==24)amb+=vec3(.22,.16,.08);
 }
 if(texID>=30 && texID!=37 && texID!=50 && texID!=51 && texID!=80){
   amb=max(amb,vec3(.655,.640,.63));direct=vec3(.585,.493,.326)*(.82+.18*max(0.,litN));
 }
 if(texID==27||texID==29){
   pix.rgb*=mix(vec3(.785,.802,.823),vec3(1.02,1.01,1.),ground.b);
   if(texID==27)pix.rgb*=.968+.065*texture(atlas,vec3(vP.xz/6.2,6.)).r;
 }
 // Diffuse skylight falls off inside each deep, roofed hall.
 vec2 W=abs(vP.xz-vec2(0.,8.58));
 vec2 Q=abs(vP.xz-vec2(0.,-25.7));
 float gate=(1.-smoothstep(4.5,6.48,vP.y))*(1.-smoothstep(2.4,5.9,W.y))*(1.-smoothstep(21.,23.45,W.x));
 float sanctuary=(1.-smoothstep(4.3,7.,vP.y))*(1.-smoothstep(7.56,10.9,max(Q.x,Q.y)));
 float rear=(1.-smoothstep(4.,6.,vP.y))*(1.-smoothstep(-47.,-44.,vP.z))*(1.-smoothstep(21.,23.45,W.x));
 float room=riverFront?0.:max(gate,max(rear,sanctuary));
 if(texID!=9)amb*=1.-.41*room;
 if(walking && !riverFront && hero.z<16.1 && hero.z>1.2){
   float entrance=(1.-smoothstep(4.62,7.43,W.y))*(1.-smoothstep(22.4,24.,W.x));
   float blendGate=smoothstep(1.2,4.,hero.z)*(1.-smoothstep(13.,16.1,hero.z));
   amb+=entrance*blendGate*vec3(.136,.125,.123)*(1.-smoothstep(2.,4.,vP.y));
 }
 vec3 color=pix.rgb*vTint*(amb+direct*sun)*ao+sheen;
 // Direct sunlight warms at the edges of the day. Amber street lamps and
 // light behind panes do not depend on the depth-of-field grade.
 float amber=sunTint.x*.67+sunTint.y;
 color*=mix(vec3(1.),vec3(1.174,.889,.734),amber*.849);
 color+=vec3(.092,.037,.012)*amber*sun;
 if(twilight>.001){
   // Warm lantern pools fade out on the ground and the carved timber.
   float pool=0.;
   for(int j=0;j<4;j++){
     vec3 d=streetLights[j]-vP;
     d.y*=.79;
     float energy=max(0.,1.-dot(d,d)/39.);
     pool+=energy*energy;
   }
   color*=mix(vec3(1.),vec3(.411,.497,.717),twilight*twilight);
   color+=twilight*(.204+color*.963)*vec3(1.48,.846,.294)*min(pool,1.41);
   float glow=smoothstep(.041,.84,twilight);
   if(mode==18||mode==38){
     float pane=smoothstep(.099,.357,dot(pix.rgb,vec3(.29,.58,.13)));
     float office=texID==78?mix(.048,.488,sunTint.z):mix(.068,1.,sunTint.z);
     if(texID==81||texID==82){
       float floorIndex=floor(vP.y/3.);
       float roomIndex=floor((abs(vP.x)+.77)/2.);
       float shade=fract(sin(floorIndex*13.361+roomIndex*2.84+sign(vP.x)*.267)*493.71);
       office*=mode==38?.567:mix(.347,.94,shade);
       pane*=mix(.41,1.,smoothstep(.021,.172,dot(pix.rgb,vec3(.29,.58,.13))));
     }
     if(texID>=86&&texID<=88){
       color+=pix.rgb*glow*office*vec3(.464,.357,.251);
       office*=.358;
     }
     color+=vec3(1.07,.681,.229)*glow*pane*office;
   }
   if(mode==19)color+=glow*(.101+sunTint.z*.851)*(pix.rgb*vec3(1.26,1.05,.64)+vec3(.084,.022,.006));
   if(texID==22||texID==24||texID==56||texID==57)color+=glow*pix.rgb*vec3(.875,.654,.245);
   if(texID==44||texID==45||texID==46||texID==10||texID==11||texID==47||texID==48){
     float cell=fract(uv.x*6.);
     float transom=step(.161,cell)*step(cell,.816)*step(.23,uv.y)*step(uv.y,.731);
     color+=glow*vec3(.363,.213,.059)*transom*smoothstep(.107,.42,pix.g);
   }
 }
 if(texID==4||texID==5||texID==28){
   vec2 cell=floor(uv*vec2(10.,11.));
   float age=fract(52.982*fract(dot(cell,vec2(.06711,.00583))));
   color*=.849+.138*ground.b+.086*age;
   if(texID==5)color*=vec3(.95,.926,.96);
 }
 float mist=smoothstep(focus+5.,focus+mix(37.,63.,sight),viewZ);
 color=mix(color,fogColor,mist*.438);
 // The focal plane follows the player. Near eaves blur more than distant shops.
 float d=(viewZ-focus)*mix(1.,.46,sight);
 float radius=d>0.?smoothstep(3.9,17.,d)*.73:smoothstep(1.89,10.05,-d);
 frag=vec4(color,min(1.,radius*fStop));
}`;
 const postVertex=`#version 300 es
precision highp float;
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
 const postFragment=`#version 300 es
precision highp float;
uniform sampler2D film, beneath;
uniform vec2 size;
uniform vec3 patchUV;
uniform vec4 clearLine;
uniform vec2 fadeRadii;
uniform float plate,dusk;
uniform bool terracePost;
in vec2 uv;
out vec4 outColor;
// Contrast-sensitive edge softening for sub-pixel railings and roof ridges.
vec3 terraceAA(vec3 center){
  vec2 k=.61/size;
  vec3 l=textureLod(film,uv-vec2(k.x,0.),0.).rgb;
  vec3 r=textureLod(film,uv+vec2(k.x,0.),0.).rgb;
  vec3 u=textureLod(film,uv+vec2(0.,k.y),0.).rgb;
  vec3 d=textureLod(film,uv-vec2(0.,k.y),0.).rgb;
  vec3 w=vec3(.263,.625,.112);
  float g=dot(w,center);
  float dx=abs(dot(w,l+r)-2.*g),dy=abs(dot(w,u+d)-2.*g);
  float rough=smoothstep(.106,.42,dx+dy);
  return mix(center,(l+r+u+d)*.25,rough*.447);
}
void main(){
 vec4 center=textureLod(film,uv,0.);
 vec4 soft=textureLod(film,uv,2.9);
 float radius=max(center.a,soft.a*.67);
 vec3 col=terracePost&&radius<.147?terraceAA(center.rgb):center.rgb;
 if(radius>.056){
    vec2 rad=vec2(.38,.94)*(radius*size.y*.006);
    vec2 a=rad/size,b=vec2(rad.y,-rad.x)/size;
    float lod=clamp(log2(max(.5,radius*size.y*.007)),0.,3.8);
    vec3 blur=textureLod(film,uv,lod).rgb*2.0;
    blur+=textureLod(film,uv+a,lod).rgb+textureLod(film,uv-a,lod).rgb;
    blur+=textureLod(film,uv+b,lod).rgb+textureLod(film,uv-b,lod).rgb;
    col=mix(col,blur/6.,smoothstep(.035,.26,radius));
 }
 vec2 puv=(gl_FragCoord.xy-patchUV.xy)/patchUV.z;
 vec2 q=gl_FragCoord.xy-clearLine.xy,ab=clearLine.zw;
 q-=ab*clamp(dot(q,ab)/max(1.,dot(ab,ab)),0.,1.);
 float fade=1.-smoothstep(fadeRadii.x,fadeRadii.y,length(q));
 if(fade>0.)col=mix(col,texture(beneath,puv).rgb,fade);
 vec3 glow=textureLod(film,uv,4.).rgb;
 float lum=dot(glow,vec3(.3,.59,.11));
 col+=vec3(1.,.87,.65)*smoothstep(.46,.84,lum)*.095;
 col=(col-.41)*1.083+.408;
 col+=vec3(.004,.009,.016)*(1.-lum);
 col=max(col,vec3(.024,.031,.046));
 vec2 v=(uv-.5)*vec2(1.23,1.5);
 col*=1.-smoothstep(.19,1.07,dot(v,v))*.56;
 if(dusk>.001){
    float light=smoothstep(.02,.74,lum);
    vec3 blue=vec3(.031,.046,.094)+col*vec3(.631,.69,.86);
    blue+=vec3(.188,.082,.017)*light*light;
    blue+=vec3(.294,.136,.027)*smoothstep(.067,.46,col.r-col.b)*col.r;
    col=mix(col,blue,dusk);
 }
 if(plate>.001){
   float grey=dot(col,vec3(.33,.54,.13));
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5;
   vec3 silver=vec3(.082,.073,.051)+vec3(.923,.875,.766)*grey+grain*.049;
   col=mix(col,silver,plate);
 }
 outColor=vec4(col,1.);
}`;
 return {vertex,shadowVert,shadowFrag,mainFrag,postVertex,postFragment};
})();
