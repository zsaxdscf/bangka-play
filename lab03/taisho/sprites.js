'use strict';
// A pose is shaded into a small sprite cell. Local axes are forward, up, and
// the character's right. Joint depth, rather than facing left/right, sets draw order.
const Costume=(()=>{
 const W=224,H=212,U=128,O=112,BASE=163;
 const shift=(a,x,y)=>[a[0]+x,a[1]+y];
 const mid=(p,q,t=.5)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)];
 const ramp=s=>s.split(' ').map(x=>'#'+x);
 const ink='#241b22',sepia='#3c2420',linen='#f9e2af',darkGold='#89502b',gold='#de9a42',spark='#ffe8a0';
 const skin=ramp('4f2d2b 97503a d98858 f8b776 ffd8a1');
 const darkSkin=ramp('3c2623 76412f b06947 e09a5f f6c485');
 const wax=ramp('251719 59301d 865336 c08854 f4c87f');
 const indigo=ramp('161727 24293a 344159 475c76 758999 a6b3b9');
 const boots=ramp('201b22 412b2b 684334 996444 d39256 f5bc75');
 const ribbon=ramp('49141b 801b1a b72822 e43d28 ff6944 ffc07a');
 const jade=ramp('1c302b 1f5148 388379 72c598 cff1bb');
 const peacock=ramp('102531 105157 117f7e 2db7aa 93edd5 e2ffda');
 const straw=ramp('36211b 704326 b17534 de9d45 f6cd75 fff1b1');
 const silver=ramp('302b36 584854 817072 b5a495 e4d5b6 fff4d3');
 const formal=ramp('111220 1b1e2b 282d40 39415b 525c72 8793a0');
 const twill=ramp('181a20 202333 30303c 3e4151 5f6072 8c8b93');
 const catalog={
   student:{row:0,cloth:'3f2d24 82623d a27e51 bf9c63 dbbc80 f9dfa1',facings:'372818 604529 875e36 bc945a f2ca84',pants:ramp('332920 61482d 87643d a98c5c c5aa70 f2d690')},
   wenhuo:{row:0,showa:0,cloth:'3e2a1f 714b2a 946738 b1874e cca263 ebc07e',facings:'492d20 684220 a56e36 dca550 fce087',pants:ramp('30261d 5a412a 7f5b34 97723f bf9153 eabd7d')},
   naoya:{row:0,showa:1,cloth:'46322b 815e3d a48452 c5a572 e2c48c ffe1a8',facings:'38281f 604424 916636 c89750 ffd675',pants:ramp('322922 6b5135 926d43 b79865 d7b77c fbdc95')},
   murakami:{row:6,showa:2,cloth:'2e2527 53443e 836f5e a79886 caba9e ecdec6',facings:'302c28 574235 897361 e6dbb9 f5f3d8',pants:ramp('27232a 4a4141 655656 85756a ac9c85 d1c1a8')},
   chiyo:{row:7,showa:3,cloth:'30101d 591f30 7d1d38 9c2c43 c65360 e78786',facings:'331220 541c28 8e353a c58a45 f9db87',pants:ramp('24121f 431825 5a1329 7e2134 952742 c74056'),female:true},
   sumie:{row:2,showa:4,cloth:'112429 133b3c 175559 267270 469591 8aceba',facings:'351c17 6b3720 a85822 d18b2f f1ce79',pants:formal,female:true},
   haruko:{row:7,showa:5,cloth:'152131 233853 405b75 6287a0 86aec1 c6e2e6',facings:'18202a 222a3c 38566a bcd9df eef6e6',pants:indigo,female:true},
   hand:{row:6,cloth:'41291e 6a3922 945326 b57233 d5984a f8c773',facings:'281e18 493325 704629 bd7f3d edba68',pants:formal},
   wang:{row:3,egret:0,cloth:'141b29 203145 324968 506887 6d89a1 a2b7c3',facings:'382720 8a532c bf8445 e7b773 f5dfab',pants:indigo},
   silk:{row:1,egret:1,cloth:'371528 582538 79334c a84456 ca6867 f6b789',facings:'161d2c 252d48 404c67 c39552 fce9b2',pants:formal,female:true},
   pen:{row:6,egret:2,cloth:'3a2d2a 69503c 9e784e c09e71 d6bd94 f5e2bb',facings:'182436 2b384e 414b62 a86636 f0c184',pants:twill},
   master:{row:6,egret:3,cloth:'101726 212337 343249 484259 76637b ad94a0',facings:'331f1d 824429 b37640 e4a858 ffe2a6',pants:formal},
   swift:{row:6,cloth:'10242b 123739 0c5c60 128f87 46c3a7 a4f2c8',facings:'382622 a56626 cb8b31 f5be5e fff6bc',pants:ramp('151823 1d2434 25384a 304a54 507478 739b9c')},
   pole:{row:3,cloth:'162035 23304b 2e4c6a 366185 6082a1 99b4c0',facings:'2e1f19 6c3b1e a46421 dc9d38 f8cc82',pants:ramp('101522 1d2940 243753 385169 526d7a 86a2b1')},
   lion:{row:6,portrait:4,cloth:'0c131c 11242a 163734 214d46 39675a 86b097',facings:'3b1d16 784021 b27530 e6aa41 ffdd70',pants:ramp('11161c 1a2129 242f30 3b4745 637065 8d977d')},
   mei:{row:7,newFace:0,cloth:'092928 104640 106c63 229983 65c6a4 b4e4b6',facings:'362628 883c27 c87b33 faba61 f8e2aa',pants:ramp('111822 182630 23404b 37545b 527977 81a294'),female:true},
   hou:{row:6,newFace:1,cloth:'42171a 802022 b42a1f de4328 f36632 ffbe78',facings:'4b2112 a86124 d5943a f3be59 ffea9a',pants:twill},
   thiam:{row:6,cloth:'21251f 384030 5e6740 858457 b2a777 d2cc9e',facings:'413127 815b39 b68d54 eab674 fce2ac',pants:twill},
   sao:{row:1,cloth:'161b30 233251 354e75 4c6b96 7d97b6 c0d4de',facings:'2e2622 6b4425 a06a34 d7944a f9c77a',pants:indigo,female:true},
   red:{row:6,newFace:1,cloth:'3a1720 692522 992f29 c4462a f07641 ffb369',facings:'251825 3b252b 6a3c32 e79b60 fdd28c',pants:ramp('1d1423 2b2232 423238 574144 815b4a b78d66')},
   big:{row:3,newFace:2,cloth:'361c18 754324 b96421 d28b31 f1b857 ffeeaa',facings:'291a22 311b24 542631 913a2d f27238',pants:ramp('241823 452935 643235 814537 ae6749 d89a61')},
   tiger:{row:6,newFace:3,cloth:'1f1420 351831 552645 7e3153 a95456 de9166',facings:'361f29 76381e c16c24 e5a34d fff3a2',pants:ramp('170f1e 282135 362941 49374a 714b5b a96265')},
   hero:{row:0,cloth:'111320 171c2b 232940 303955 4d5a76 8595ae',facings:'121523 1d293a 334565 596984 c1d5dd',pants:formal},
   clothier:{row:1,cloth:'522830 873b3d b45150 dc7666 ee9b83 ffcb98',facings:'271e30 382038 692d3e d2925e fce6ae',pants:twill,female:true},
   dealer:{row:2,cloth:'1c2533 2b3f52 40566e 5d768b 86a1ad bfd5d5',facings:'182536 2b3446 567185 839c9f bcd3cc',pants:indigo},
   porter:{row:3,cloth:'493321 866643 b89669 dac194 f0d5ac fff3d7',facings:'132639 203345 354e5a 506b74 95a893',pants:indigo},
   monk:{row:4,cloth:'372524 61442b 89603b b0854c d3a765 fed890',facings:'492722 7f3c25 9e4924 cd7842 f8be68',pants:ramp('382725 513a30 775030 8e653b b78759 d0ac73')},
   elder:{row:5,cloth:'1c2530 193439 254b50 376a71 5c8d8b 99bdb0',facings:'181d25 29252d 424f52 887557 b79670',pants:twill,female:true},
   boxer:{row:6,cloth:'392d29 695347 97816e c8b494 e0ceb2 fff4d9',facings:'1e2837 343d55 4f5d78 907054 c3af83',pants:formal},
   teacher:{row:7,cloth:'1b2930 2b4851 366b76 5197a1 8ac5bf d2edcf',facings:'181b2d 1d263d 253451 4b6281 a8c7b8',pants:formal,female:true}
 };
 // Chin position, height and aspect were measured separately at the five views.
 const portraits=[
  [42.91,3.21,38.87,40.08,41.53,41.02,38.76],
  [39.25,2.53,41.36,39.81,40.46,40.13,40.11],
  [40.51,3.32,43.43,42.24,42.97,42.3,43.17],
  [37.72,2.43,31.81,33.31,34.31,36.11,34.12],
  [37.33,2.36,31.42,32.32,33.25,33.45,31.62],
  [39.21,3.21,35.55,35.94,36.36,37.41,36.28],
  [39.72,3.28,34.05,35.22,36.05,36.26,34.54],
  [41.99,4.31,37.64,34.58,36.94,36.37,38.86]
 ];
 for(const set of Object.values(catalog)){
   set.cloth=ramp(set.cloth);set.facings=ramp(set.facings);
 }
 const shadeCache=new Map();
 function dim(c,value=.74){
   const key=c+value;
   if(shadeCache.has(key))return shadeCache.get(key);
   const n=parseInt(c.slice(1),16);
   const col='rgb('+[n>>16,n>>8&255,n&255].map((k,i)=>Math.round(k*value+(i===2?14:5))).join(',')+')';
   shadeCache.set(key,col);return col;
 }
 for(const set of Object.values(catalog)){
   set.shade=set.cloth.map(x=>dim(x));set.deep=set.pants.map(x=>dim(x,.69));
 }
 // A tapered local coordinate system along a limb, usable even under foreshortening.
 function span(a,b,amount=1){
   const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
   const nx=l>.01?dy/l:1,ny=l>.01?-dx/l:0;
   return (t,r=0)=>[a[0]+dx*t+nx*r*amount,a[1]+dy*t+ny*r*amount];
 }
 // Anticipation, extension and recovery are driven by the simulation clock.
 function actionPose(a){
   const A=a.act,key=A?.key||'',p=A?A.t/A.total:0,t=A?.t||0,h=A?.hit||.1;
   const limb=A?.hand||1;
   const launch=smooth(Math.max(0,h-.105),h+.016,t);
   const relax=A?1-smooth(h+.036,A.total-.022,t):0;
   const extension=key==='special'?smooth(.039,.161,t)*(1-smooth(.49,.65,t))*(.78+.22*cos((t-.18)*PI*15)):launch*relax,wind=(1-launch)*smooth(0,Math.max(.043,h-.11),t);
   const stance=(a.stance||0)*(1-.89*a.motion.power),hold=a.hold&&!a.thrown;
   const hurt=clamp((a.daze||0)*6,0,1)*(1-(a.flat||0));
   const jump=key==='fly'||key==='special';
   const kick=key==='kick'||key==='heel'||jump||key==='sweep';
   const heavy=key==='hook'||key==='palm'||key==='ram'||key==='smash'||key==='staff';
   const guard=Math.max(a.guard||0,a.block||0);
   const duck=key==='pick'||key==='dodge'||key==='sweep';
   const punch=!kick&&!duck&&key!=='throw'&&key!=='guard'&&!!key;
   const spin=key==='special'?TAU*smooth(.128,.488,t):0;
   const weight=(kick||punch)?extension:0;
   const reach=kick?extension:0;
   const bend=sin(p*PI);
   const strike=punch?extension:0;
   const form={stance,extension,wind,limb,kick,heavy,hurt,hold,guard,jump,reach,strike,spin,duck,key,bend,p,weight,
      lean:(punch?(heavy?18:13)*strike:0)-wind*(heavy?9:4)-reach*12-hurt*12+guard*6+(duck?17:0)*bend+(key==='throw'?17*extension:0),
      lower:3.1*stance+4.6*wind+3.72*hurt+5*guard+(duck?19:0)*bend+reach*2+(heavy?4:0)*strike};
   // Independent curves for compression, impact and return. The hands in the
   // chain palm alternate at the actual damage events, even during hit-stop.
   const setLoad=(power,lead,drop)=>{
     form.strike=0;
     form.weight=Math.max(power,wind);
     form.lean=lead;
     form.lower=3*stance+drop;
   };
   if(key==='benchPush'||key==='benchSlam'){
     const slam=key==='benchSlam';
     setLoad(extension,(slam?24:14)*extension-9*wind,wind*7+extension*(slam?18:5));
   }else if(key==='caneCut'||key==='fanThrust'||key==='boxSmash'){
     const slam=key==='boxSmash',quick=key==='caneCut';
     const force=key==='fanThrust'?Math.max(extension,smooth(.33,.49,t)*(1-smooth(.56,.88,t))):extension;
     setLoad(force,(slam?26:quick?12:17)*force-(slam?14:7)*wind,wind*(slam?11:4)+force*(slam?23:4));
     form.twist=quick?15*sin(PI*(p*2-.22)):slam?3*wind:7*force;
   }else if(key==='twin'){
     // Retract the first leg before switching the kicking hip in mid-air.
     const high=t>=h+.09,at=h+(high?.18:0);
     const kick=smooth(at-.088,at,t)*(1-smooth(at+.012,at+(high?.184:.09),t));
     form.jump=form.kick=true;form.limb=high?-1:1;form.reach=kick;
     form.wind=(1-kick)*bend;form.air=smooth(.018,.12,t)*(1-smooth(.417,.562,t));
     form.high=high;form.twist=form.limb*9*kick;
     setLoad(kick,-6*bend-13*kick,6*form.wind);
   }else if(key==='scythe'){
     form.key='sweep';form.kick=form.duck=true;form.reach=extension;
     form.spin=-.94*wind+1.26*smooth(h,h+.174,t)*bend;
     form.twist=13*extension;
     setLoad(extension,19*bend-14*extension,24*bend);
   }else if(key==='storm'){
     // Four alternating open-hand blows. The strokes coincide with the
     // four independent collision windows, including pauses on impact.
     const i=clamp(Math.round((t-h)/.155),0,3),at=h+i*.155;
     const q=smooth(at-.077,at,t)*(1-smooth(at+.015,at+(i===3?.22:.078),t));
     form.key='flurry';form.limb=1;
     form.frontPalm=i%2?0:q;form.rearPalm=i%2?q:0;
     form.twist=(i%2?-1:1)*10*q;form.finish=i===2?q:0;
     setLoad(q,8*bend+10*q,7*wind+5*bend-5*q);
   }else if(key==='quake'){
     const gather=smooth(0,h-.123,t)*(1-smooth(h-.117,h,t));
     const slam=smooth(h-.118,h,t)*(1-smooth(h+.13,A.total,t));
     form.gather=gather;form.slam=slam;
     setLoad(slam,23*slam-11*gather,-1*gather+21*slam);
   }else if(key==='crush'||key==='breaker'){
     const both=key==='breaker';
     form.heavy=true;form.twist=limb*(wind-extension)*(both?12:8);
     form.lean=extension*(both?22:16)-wind*10;
     form.lower=3*stance+wind*11+extension*(both?10:7);
   }else if(key==='sting'||key==='whip'||key==='peck'||key==='flashPalm'){
     form.twist=-limb*8*extension;
     form.lean=5*wind+(key==='flashPalm'?16:9)*extension;
     if(key==='flashPalm'){form.key='riposte';form.lower+=6*wind;}
   }else if(key==='flurry'){
     const pulse=start=>smooth(start-.078,start,t)*(1-smooth(start+.021,start+.103,t));
     const a=pulse(h),b=pulse(h+.13),c=smooth(h+.181,h+.26,t)*(1-smooth(h+.297,A.total-.01,t));
     form.frontPalm=a+c;form.rearPalm=b;form.finish=c;
     form.twist=limb*(b-a-c)*8;
     setLoad(Math.max(a,b,c),-3*wind+4*bend+7*(a+b)+12*c,5*bend+2*a+3*b-2*c);
   }else if(key==='counter'){
     form.wait=smooth(0,.071,t)*(1-smooth(A.total-.10,A.total,t));
     form.wind=0;
     setLoad(form.wait,-7*form.wait,9*form.wait);
   }else if(key==='riposte'){
     setLoad(extension,18*extension-6*wind,8*wind+4*extension);
     form.twist=-limb*7*extension;
   }else if(key==='rush'){
     const drive=smooth(Math.max(0,h-.15),h,t)*(1-smooth(h+.072,A.total,t));
     form.drive=drive;form.twist=-limb*11*drive;
     setLoad(drive,26*drive-5*wind,9*drive+12*wind);
   }else if(key==='wheel'){
     // Pivot on the supporting ankle and pass the forward line at contact.
     const start=h*.41,stop=Math.min(A.total-.052,h+.304);
     const atHit=smooth(start,stop,h);
     form.spin=limb*TAU*(smooth(start,stop,t)-atHit*smooth(0,start,t))/(1-atHit);
     form.reach=smooth(h-.128,h,t)*(1-smooth(h+.198,A.total-.018,t));
     form.kick=true;
     setLoad(form.reach,12*bend-23*form.reach,18*bend+3*wind);
   }else if(key==='pounce'){
     // The back foot stays planted during the first warning, and folds only
     // when the body actually leaves the ground in the movement controller.
     form.jump=form.kick=true;
     const land=1-smooth(h+.058,h+.23,t);
     form.air=smooth(h-.31,h-.16,t)*land;
     form.reach=extension*land;
     setLoad(form.reach,9*wind-15*form.reach,12*wind*(1-.6*form.air)+2*form.reach);
   }else if(key==='roar'){
     setLoad(extension,19*extension-9*wind,11*wind+5*extension);
   }else if(key==='thrust'||key==='staffSweep'){
     setLoad(extension,13*extension-6*wind,8*wind+6*extension);
     if(key==='staffSweep'){
       form.sweep=smooth(Math.max(.04,h-.21),h+.18,t);
       form.cut=smooth(h-.21,h+.012,t)*(1-smooth(h+.17,A.total-.03,t));
       form.twist=(.5-form.sweep)*13*bend;
     }
   }
   if(a.kind==='swift'){form.lean+=4*stance;form.lower+=5*stance;}
   if(a.kind==='lion')form.lower+=3*stance;
   if(a.kind==='hero'&&!key){
     if(a.style===1){form.lean+=4*stance;form.lower+=3*stance;}
     if(a.style===2){form.lean-=3*stance;form.lower+=6*stance;}
   }
   return form;
 }
 function pose(a,cam){
   const battle=actionPose(a);
   const m=a.motion,angle=m.heading+cam.yaw+battle.spin,co=cos(angle),si=sin(angle);
   const pivot=cam.project([a.x,m.level,a.z]);
   // The projected walking plane is steeper at the steps and near the bottom edge.
   const k=a.h/U;
   const ds=(1-2*pivot.v)/cam.lens[1],lateral=(2*pivot.u-1)/cam.lens[0];
   const depth=sin(cam.pitch)-ds*cos(cam.pitch);
   const widthSkew=cos(cam.pitch)*lateral;
   const ca=cos(cam.yaw),sa=sin(cam.yaw);
   function pt(f,h,s){
     const x=f*co-s*si,z=f*si+s*co;
     return [x+z*widthSkew,-h+z*depth*(1-.56*smooth(44,77,h)),z,f,h,s];
   }
   const phase=m.cycle,angle0=TAU*phase,energy=m.power,run=m.run,jump=m.dash,t=m.age;
   const stroke=mix(cos(angle0-.08)*energy,m.lead,jump),weight=sin(angle0+.08)*energy*(1-jump);
   const breathe=sin(t*2.46)*(.76-.6*energy);
   const bounce=mix(-1.1-1.32*cos(2*angle0-.21),-2.67-3.23*cos(2*angle0-1.78),run)*energy;
   const load=m.glide>0?sin(PI*clamp(m.glide/.206,0,1)):0;
   const hips=a.seated?43:a.bent?38:52.3+bounce*(1-jump)-5.6*sin(m.land*PI)-5.2*load-2.1*jump-battle.lower;
   const drift=weight*(1.52-.67*run)+m.bank*1.6;
   const torque=(stroke*3.4+weight*.8)*(1+.28*run)+(battle.twist??battle.limb*(5*battle.wind-8.6*battle.strike));
   const rear=si<-.275,sideView=Math.abs(co),frontView=Math.abs(si);
   const C=catalog[a.uniform?'student':a.kind],hero=a.kind==='hero',woman=!!C.female,old=C.row===4||C.row===5;
   const fwd=a.bent?14+sin(t*3.6):a.seated?8.2+1.3*sin(t*1.78+a.x):(hero?1.26:old?3.12:.82)+energy*(1.71+3.84*run)*(1-jump)+19.2*m.push+4*load+battle.lean;
   const rise=32.76+breathe+energy*(-.2-run*.8)-6.34*m.push-Math.abs(battle.lean)*.191;
   const body=(y,l=0,d=0)=>{
     const u=clamp(y/33,0,1.48);
     const yaw=torque*(.18-.43*u);
     return pt(fwd*u+d+l*yaw*.073,hips+y+(rise-32.76)*u-l*(weight*.047+m.bank*.046),l+drift*(.56+u*.39));
   };
   const drive=battle.drive||0;
   const hip=body(0),collar=body(32.8),neck=body(34.4,0,.8),head=body(33.5-3*drive,0,1.59+.87*m.push-6*drive),belt=body(5.65);
   const feet=m.feet.map(ft=>{
     const side=ft.side;
     const hipJoint=pt(side*stroke*1.62,hips+side*weight*.83,drift*.56+side*5.64);
     const dx=(ft.x-a.x)/k,dz=(ft.z-a.z)/k;
     const active=side===battle.limb;
     const air=battle.air??1;
     const shoot=active?battle.reach:0,coil=active&&battle.kick?battle.wind*air:0;
     let f=dx*cos(m.heading)+dz*sin(m.heading),l=dz*cos(m.heading)-dx*sin(m.heading);
     const plant=clamp(Math.max(battle.stance,battle.wind,battle.weight,battle.guard),0,1);
     f=mix(f,-side*(a.kind==='lion'?17:a.kind==='swift'?16:13.5),plant);
     l=mix(l,side*9.5,plant);
     if(battle.key==='rush')f=mix(f,-side*22+1,battle.drive);
     if(a.kind==='hero'&&a.style===2&&!battle.key)l+=side*4*battle.stance;
     if(battle.key==='counter')l+=side*5*battle.wait;
     if(!active&&battle.key==='wheel'){
       f=mix(f,0,battle.bend);l=mix(l,side*1.4,battle.bend);
     }
     f=mix(mix(f,19,coil),battle.key==='sweep'?40:battle.key==='wheel'?50.5:battle.jump?44:42.6,shoot);
     if(!active&&battle.jump)f=mix(f,-24,battle.bend*air);
     if(battle.hurt)f+=side*7*battle.hurt;
     f=mix(f,side*8,a.flat||0);
     if(a.seated){f=23.8+side*2.08;l=8.29*side;}
     const yaw=ft.angle-m.heading,cf=cos(yaw),sf=sin(yaw);
     const tilt=mix(ft.tilt,battle.key==='sweep'?.28:battle.key==='wheel'?.52:.98,shoot);
     const ct=cos(tilt),st=sin(tilt);
     const goal=battle.key==='twin'?(battle.high?56:31):battle.key==='wheel'?18:battle.key==='pounce'?55:battle.key==='sweep'?7.3:battle.key==='heel'?65:battle.jump?50:56.8;
     const base=mix(mix((ft.y-m.level)/k*cos(cam.pitch)+ft.lift,22,coil),goal,shoot)
       +(!active&&battle.jump?(17*battle.bend+(battle.key==='pounce'?9:0))*air:0);
     const heel=base+Math.max(st*6.74,-st*10.34);
     function shoe(x,h,s=0){
       const u=x*ct-h*st;
       return pt(f+cf*u-sf*s,heel+x*st+h*ct,l+sf*u+cf*s);
     }
     const foot=shoe(0,0),ankle=shoe(-1.9,6.6);
     // Sagittal two-link inverse kinematics. Resolve a forward knee under the
     // pelvis rather than translating the whole leg during the swing.
     const df=ankle[3]-hipJoint[3],dh=hipJoint[4]-ankle[4],dl=ankle[5]-hipJoint[5];
     const len=Math.max(.01,Math.hypot(df,dh,dl));
     // Give the knee a soft limit at full extension. A hard clamp would pop
     // the lower leg by several pixels at toe-off and on the temple steps.
     const room=23.62*23.62-.25*len*len;
     const bend=Math.sqrt(3.4+.5*(room+Math.hypot(room,22)));
     const chain=Math.max(1,Math.hypot(df,dh));
     const knee=pt((ankle[3]+hipJoint[3])*.5+dh*bend/chain,
       (hipJoint[4]+ankle[4])*.5+df*bend/chain,(hipJoint[5]+ankle[5])*.5+side*1.11);
     const z=co*side*10+si*(ankle[3]*.171+hipJoint[3]*.32);
     return {side,z,hip:hipJoint,knee,ankle,foot,shoe,tipDir:angle+yaw,tilt:ft.tilt};
   });
   // The ferrules, two grips and bamboo joints share one rigid axis. Slide
   // both hands with the pole and let the elbows flex below the grip line.
   let bamboo=null;
   if(a.kind==='pole'&&!a.gripped){
     const sweep=battle.key==='staffSweep',drive=battle.key==='thrust'||sweep;
     const grip=drive?battle.extension:0,load=drive?battle.wind:0;
     // A broad waist-high arc reads differently from a straight chest jab.
     const cut=battle.cut||0;
     const turn=sweep?(battle.sweep*2-1)*1.23*battle.bend:0;
     const tilt=.57+.053*stroke-.659*grip+.22*load-.16*battle.hurt-.195*cut;
     const across=-.49+.32*grip+turn;
     const f=12-6*load+(sweep?9:15)*grip,high=hips+16.5+5*grip+5*load-4*energy-5*battle.hurt-8*cut;
     const axis=step=>pt(f+step*cos(tilt)*cos(across),high+step*sin(tilt),drift+step*cos(tilt)*sin(across));
     const middle=axis(0);
     const end=step=>{
       const p=axis(step);
       // Leave a gutter on the actor atlas even at the edge of a wide lens.
       const room=Math.min(1,(104-Math.abs(middle[0]))/(Math.abs(p[0]-middle[0])||1));
       return room<1?axis(step*room):p;
     };
     bamboo={low:end(-70),high:end(72),middle,axis};
   }
   const arms=[-1,1].map(side=>{
     const near=co*side;
     const swing=-side*cos(angle0-.081)*energy;
     const width=woman?11.65:a.kind==='lion'?14.96:a.kind==='swift'?10.92:12.26;
     const shoulder=side===battle.limb?drive:0;
     const root=body(28.36+3*shoulder,width*side,-side*torque*.75+3*shoulder);
     const relaxed=(hero?-.185:-.152);
     let upper=relaxed+mix(.52,.78,run)*swing-.225*run*energy;
     let fore=.22+mix(.56,.72,run)*swing+.75*energy*run;
     if(hero){
       // The left hand holds the strap when stopped, releasing it for the run.
       if(side<0){
         const rest=(1-energy)*(1-jump);
         upper=mix(upper,.25,rest);fore=mix(fore,2.48,rest);
       }
       fore+=.292*run*Math.max(0,swing)*frontView;
     }else{upper*=.83;fore*=.79;}
     if(a.kind==='monk')upper=.36,fore=2.31;
     if(a.seated){upper=.793;fore=1.679+side*.073*sin(t*4.52+a.x);}
     if(a.kind==='thiam'){upper=.138;fore=.673;}
     if(a.kind==='sao'){upper=.137;fore=1.05;}
     if(a.bent){upper=.125;fore=.912;}
     if((a.kind==='clothier'||a.kind==='elder')&&energy<.03)upper=.12,fore=1.51;
     if(a.kind==='porter'&&side===-1)upper=.07,fore=2.16;
     if(a.kind==='dealer'&&energy<.03)upper=.106,fore=1.29;
     const back=side===m.lead,reach=smooth(.16,.66,m.glide);
     upper=mix(upper,back?-1.19-.46*reach:.4+.54*reach,jump);
     fore=mix(fore,back?-.22-.79*reach:2.36-.62*reach,jump);
     // Open the trailing shoulder and bring the opposite hand in across
     // the chest. The silhouette still changes when running away from us.
     const spread=jump*(back?6.7:3.3);
     let el=pt(root[3]+sin(upper)*15.72,root[4]-cos(upper)*15.72,side*(width+2.9+1.31*energy+spread)+drift);
     let hand=pt(el[3]+sin(fore)*15.1,el[4]-cos(fore)*15.1,
        side*(width+2.01+jump*(back?11.4:-6.2)-(3.8+3.75*frontView)*run*Math.max(0,swing)*(1-jump))+drift);
     if(hero&&side<0&&energy<.99&&jump<1){
       const to=body(20.4,-5.46,9.11),t=mix(smooth(.01,.99,energy),1,jump);
       hand=hand.map((v,i)=>mix(to[i],v,t));
     }
     if(a.kind==='monk')hand=body(20.22,side*1.93,11.98);
     if((a.kind==='clothier'||a.kind==='elder')&&energy<.03)hand=body(7.4,side*6.8,10.35);
     if(a.kind==='sao')hand=body(4.55,side*3.74,11.21);
     if(a.kind==='thiam')hand=body(1.21,side*6.61,17.2);
     if(a.kind==='porter'&&side===-1)hand=body(21.64,-9.75,9.28);
     if(a.kind==='dealer'&&energy<.03)hand=body(11.04,side*2.57,11.89);
     const jab=side===battle.limb;
     const blendArm=(q,r,u)=>q.map((v,i)=>mix(v,r[i],u));
     let front=near>.27||Math.abs(co)<=.27&&!rear;
     function pick(e,h,k) {
       if(!(k>0))return;
       const at=(v)=>pt(root[3]+v[0],root[4]+v[1],v[2]*side);
       el=blendArm(el,at(e),k);hand=blendArm(hand,at(h),k);
     }
     const braced=Math.max(battle.stance,battle.weight,battle.wind,battle.guard);
     pick([8,-13,15],[side<0?24:16,side<0?-3:1,11],braced);
     if(a.kind==='swift'){
       if(side<0)pick([11,-10,13],[26,-6,7],braced);
       else pick([-6,-10,17],[1,1,13],braced);
     }else if(a.kind==='lion'){
       if(side<0)pick([10,-9,16],[23,1,14],braced);
       else pick([-3,-13,19],[12,-9,10],braced);
     }
     if(jab){
       pick([-12,-8,20],[0,-7,18],battle.wind);
       if(battle.key==='smash')pick([-7,12,14],[2,27,6],battle.wind);
       pick([15,battle.heavy?2:-.4,12],[32,battle.heavy?5:3,6],battle.strike);
       if(battle.strike>.26&&!rear)front=true;
     }else{
       pick([10,-10,18],[15,6,8],battle.wind);
       pick([-12,-12,15],[-3,-20,18],battle.strike);
       if(battle.key==='smash')pick([-8,11,15],[1,27,5],battle.wind);
       if(battle.key==='smash'||battle.key==='palm')pick([16,-1,12],[30,-5,5],battle.strike);
     }
     if(battle.kick){
       if(jab)pick([-14,-5,16],[-29,-10,14],battle.reach);
       else pick([12,-9,15],[16,5,9],battle.reach);
     }
     let palm=0;
     if(a.kind==='hero'&&!battle.key&&a.style===1){
       pick(side<0?[13,-7,14]:[-4,-7,16],side<0?[29,0,8]:[8,5,13],braced);
     }else if(a.kind==='hero'&&!battle.key&&a.style===2){
       pick([1,-12,17],[14,side*3,14],braced);
     }else if(battle.key==='quake'){
       pick([-7,10,14],[3,26,8],battle.gather);
       pick([10,-11,13],[20,-23,7],battle.slam);
       if(!rear)front=true;
       palm=battle.slam;
     }else if(battle.key==='breaker'){
       pick([-10,-9,14],[3,-16,9],battle.wind);
       pick([14,-1,13],[30,side*5,5],battle.extension);
       if(!rear)front=true;
     }else if(battle.key==='peck'&&jab){
       pick([13,-9,16],[29,-12,6],battle.extension);
     }else if(battle.key==='flurry'){
       const q=jab?battle.frontPalm:battle.rearPalm,upper=jab?battle.finish:0;
       pick([-2,-11,17],[12,-9,14],battle.bend);
       pick([16,jab?-3+upper*8:-7,12],[32,jab?1+upper*11:-8,jab?8:4.5],q);
       if(q>.25&&!rear)front=true;
       palm=q;
     }else if(battle.key==='rush'){
       if(jab){
         pick([7,-13,16],[15,-3,13],battle.wind);
         pick([8,-11,20],[-6,-17,12],battle.drive);
         if(battle.drive>.34&&!rear)front=true;
       }else pick([-13,-7,14],[-27,-11,16],battle.drive);
     }else if(battle.key==='counter'){
       if(jab)pick([11,-13,14],[30,-9,7],battle.wait);
       else pick([5,-10,14],[19,5,11],battle.wait);
       if(!rear)front=true;
       palm=battle.wait;
     }else if(battle.key==='riposte'){
       if(jab){
         pick([15,-2,14],[32,5,6],battle.extension);
         if(!rear)front=true;
       }else pick([-14,-8,18],[-5,-20,16],battle.extension);
       palm=jab?battle.extension:0;
     }else if(battle.key==='wheel'){
       pick(jab?[7,-10,21]:[-14,1,17],jab?[14,-16,31]:[-28,3,21],battle.reach);
     }else if(battle.key==='pounce'){
       if(jab)pick([-12,-3,20],[-20,11,21],battle.reach);
       else pick([13,4,16],[26,8,12],battle.reach);
     }else if(battle.key==='roar'){
       pick([-13,-7,27],[-20,7,29],battle.wind);
       pick([15,side*3,16],[30+side*2,side*9,11],battle.extension);
       palm=Math.max(battle.wind,battle.extension);
       if(!rear)front=true;
     }
     pick([-14,4,18],[-22,17,24],battle.hurt);
     pick([10,-10,14],[12,8,7],battle.guard);
     if(a.pulling){
       hand=pt(3.4,59.4,side*21.8);
       el=pt(root[3]-9,root[4]-14,side*18.8);
     }
     if(bamboo){
       hand=bamboo.axis(-side*14.5);
       const df=hand[3]-root[3],dh=hand[4]-root[4],dl=hand[5]-root[5];
       const fold=Math.sqrt(Math.max(1,15.94**2-(df*df+dh*dh+dl*dl)*.25));
       const inv=1/Math.max(1,Math.hypot(df,dh));
       el=pt(root[3]+df*.5+dh*inv*fold*.87,
         root[4]+dh*.5-Math.abs(df)*inv*fold*.87,
         root[5]+dl*.5+side*fold*.49);
       front=front||el[2]>0;
     }
     if(battle.key==='pick')pick([14,-9,14],[22,-25,9],battle.bend);
     if(battle.key==='benchPush'){
       const f=battle.extension;
       pick([mix(12,18,f),mix(9,-7,f),16],[mix(19,37,f),mix(35,6,f),14],1);
       if(!rear)front=true;
     }else if(battle.key==='benchSlam'){
       const f=battle.extension,stay=a.hold?1:1-smooth(.28,.7,battle.p);
       pick([mix(6,15,f),mix(15,-14,f),15],[mix(14,28,f),mix(39,-24,f),14],stay);
       if(!rear)front=true;
     }else if(battle.hold&&a.hold.kind!=='cane'||battle.key==='throw'){
       const k=battle.key==='throw'?battle.extension:0;
       pick([mix(15,15,k),mix(12,2,k),21],[mix(21,29,k),mix(40,1,k),16],battle.key==='throw'?1-smooth(.62,1,battle.p):1);
     }else if(battle.hold&&jab&&!battle.strike)pick([11,-9,15],[25,-5,12],1);
     const heldPose=a.gearGrip?.(a);
     if(heldPose){
       // Use the same local anchor for the 3D mesh and both wrists.
       const v=heldPose.hand(side);
       hand=pt(v[0]/k,v[1]/k,v[2]/k);
       const df=hand[3]-root[3],dh=hand[4]-root[4],dl=hand[5]-root[5];
       const bend=Math.sqrt(Math.max(1,16*16-(df*df+dh*dh+dl*dl)*.25));
       const len=Math.max(1,Math.hypot(df,dh));
       el=pt(root[3]+df*.5+dh*bend/len,root[4]+dh*.5-df*bend/len,side*15);
       front=near>0||!rear&&battle.extension>.42;
     }
     // A light paper parcel swings below the left hand. The right arm
     // still follows the stride and neither arm uses the combat carry pose.
     if(a.teaParcel&&side<0)pick([5,-14,15],[18+swing*2.3,-18,15],1);
     if(a.flat)pick([1,-13,15],[17,-16,18],a.flat);
     return {side,z:near,el,root,hand,front,palm};
   });
   return {a,m,C,battle,hero,woman,old,t,phase,co,si,fwd,angle,pt,body,rear,sideView,frontView,feet,arms,
      hip,collar,neck,head,belt,energy,run,stroke,weight,torque,breathe,hips,drift,bamboo};
 }
 function artist(ctx,heads){
   const c=ctx;
   function line(col,w,...v){
     c.beginPath();c.moveTo(v[0][0],v[0][1]);
     for(let i=1;i<v.length;i++)c.lineTo(v[i][0],v[i][1]);
     c.strokeStyle=col;c.lineWidth=w;c.stroke();
   }
   function poly(fill,edge,w,...v){
     c.beginPath();c.moveTo(v[0][0],v[0][1]);
     for(let i=1;i<v.length;i++)c.lineTo(v[i][0],v[i][1]);
     c.closePath();c.fillStyle=fill;c.fill();
     if(edge&&w){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}
   }
   function patch(col,...v){poly(col,null,0,...v);}
   function oval(p,rx,ry,col,edge,w=1){
     c.beginPath();c.ellipse(p[0],p[1],Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);
     c.fillStyle=col;c.fill();
     if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}
   }
   function dot(p,w,col){c.fillStyle=col;c.fillRect(Math.round(p[0]-w/2),Math.round(p[1]-w/2),Math.ceil(w),Math.ceil(w));}
   function bead(at,r,hue=jade){
     oval(at,r,r,hue[2],ink,1.23);
     oval(shift(at,.12*r,-.33*r),r*.73,r*.56,hue[3]);
     dot(shift(at,.33*r,-.58*r),1.06,hue[4]);
   }
   function shaft(p,q,w,col,shine,edge=ink){
     const b=span(p,q);
     if(edge)line(edge,w+2,p,q);
     line(col,w,p,q);if(shine)line(shine,Math.min(w*.29,1.24),b(.026,.24*w),b(.97,.24*w));
   }
   function boot(L,far){
     const s=L.shoe;
     const color=far?['#19161d','#27232b','#352d2f','#473634','#685042','#836745']:['#191820','#2b2329','#392e2e','#54443b','#8c7361','#c0a27b'];
     // Two projected soles, a rounded toe box, a stepped heel, then the upper.
     const edge=Math.cos(L.tipDir)>=0?1:-1;
     const shape=(h,w)=>[s(-6.7,h,-w*.6),s(-5.3,h,-w),s(7.1,h,-w*.96),
       s(10.6,h,-w*.63),s(11.1,h+.6,0),s(10.4,h,w*.72),s(7.62,h,w),s(-5.27,h,w),s(-6.66,h,w*.48)];
     poly(ink,ink,1.41,...shape(.31,4.23));
     poly(color[3],ink,1.05,...shape(1.77,4.09));
     const v=edge;
     poly(color[1],ink,1.19,s(-6.24,1.96,4*v),s(-6.42,8.46,3.77*v),
           s(1.77,8.53,3.7*v),s(5.26,5.3,4*v),s(9.7,4.21,3.4*v),s(10.5,2.47,2.8*v),s(6.68,1.77,4*v));
     poly(color[2],color[0],1.05,s(-6.42,8.1,-3.27*v),s(1.55,9.8,-3.12*v),s(4.82,5.26,-3.91*v),
         s(8.82,4.81,-3.5*v),s(10.33,4.22,-2.51*v),s(10.66,3.77,1.96*v),s(7.51,3.49,3.96*v),
         s(3.1,5.5,3.93*v),s(1.77,8.4,3.7*v),s(-6.42,8.43,3.77*v));
     patch(color[3],s(4.1,6,3*v),s(6.6,5.1,-3*v),s(9.21,5,-1*v),s(10,4.1,2*v),s(7.4,4.7,3*v));
     line(color[4],1.1,s(6.2,5.2,-1*v),s(9.11,5,-.2*v));
     line(color[0],1.6,s(.57,8,-3.35*v),s(2.42,6.64,3.69*v),s(2.1,3.47,4.29*v));
     line(color[3],1,s(-.4,8.42,-3*v),s(.6,7.71,3.7*v),s(.1,3.49,4.25*v));
     line(color[3],1,s(-5.7,3.46,4*v),s(-3.63,4.4,4.3*v),s(-5.1,7.9,4*v));
     line(color[4],.95,s(6.6,1.59,4*v),s(9.5,1.76,3.23*v));
   }
   function leg(S,L,far){
     const T=far?S.C.deep:S.C.pants,porter=S.a.kind==='porter';
     const A=L.hip,B=L.knee,C=L.ankle;
     const t=span(A,B),s=span(B,C);
     boot(L,far);
     const bandage=S.a.kind==='thiam'&&!far;
     const wrapped=bandage||S.a.kind==='swift'||S.a.kind==='pole';
     const w=S.woman?8.54:S.hero?6.596:S.a.kind==='lion'?8.81:7.469,hem=porter?.513:wrapped?.479:S.woman?.969:.933;
     // Western straight trousers, women's full black trousers, and a bare
     // lower leg under the rolled working trousers of the puller.
     if(porter){
       line(ink,9.56,s(.23),C);line(far?darkSkin[1]:darkSkin[2],8,s(.21),C);
       line(far?darkSkin[2]:darkSkin[3],3.22,s(.4,2.01),s(.98,.972));
       line(ink,2.12,s(.983,-3),s(.989,3));
     }
     if(wrapped){
       const weave=bandage?silver:S.a.kind==='swift'?peacock:straw;
       const shade=far?1:2,dir=L.side;
       line(ink,10.56,s(.262),C);
       line(weave[shade],8.46,s(.29),C);
       line(weave[shade+1],2.62,s(.41,1.74),s(.971,1.96));
       for(let i=0;i<3;i++){
         const u=.425+.161*i;
         line(weave[0],1.83,s(u,-4*dir),s(u+.145,4*dir));
         line(weave[shade+2],1.34,s(u+.044,-3.62*dir),s(u+.19,3.62*dir));
       }
       line(weave[0],2.34,s(.962,-3.91),s(.98,4.52));
       line(weave[shade+1],1.45,s(.916,-3.76),s(.932,3.89));
     }
     line(ink,2*w-.4,A,B,s(hem-.23));
     poly(T[2],ink,1.53,t(-.08,-w*.899),t(.334,-w*1.115),t(.784,-w),t(.97,-w*1.07),
       s(.177,-w+.44),s(hem-.233,-w+.411),s(hem,-w+.65),s(hem+.066,0),s(hem,w-.66),
       s(hem-.117,w-.25),s(.235,w-.998),s(.011,w),t(.847,w-.33),t(.474,w+.43),t(.155,w+.949),t(-.08,.767*w));
     patch(T[1],t(.16,-w*.84),t(.16,-w*.18),t(.68,-w*.59),t(.95,-w*.24),
       s(.039,-w*.54),s(.412,-w*.282),s(hem-.06,-w*.641),s(hem,-w*.772),s(.24,-w+.89));
     patch(T[3],t(.109,2.01),t(.254,w-.334),t(.721,w-1.017),s(.03,w-.764),s(.174,w-.956),
         s(hem-.174,w-1.56),s(hem-.064,1.623),s(.202,2.024),s(.01,-.464),t(.776,2.257));
     line(T[4],1.321,t(.35,w-1.038),t(.757,w-1.47),t(.95,w-1.119));
     line(T[1],1.51,t(.856,-w+1.536),s(.006,.57),s(.127,4.45));
     line(T[4],1.021,t(.857,.499),s(.037,3.816));
     line(T[0],1.26,s(hem-.13,-w+.7),s(hem-.036,.03),s(hem-.091,w-.84));
     if(porter||S.woman||wrapped)line(T[4],1.339,s(hem-.073,-w+.82),s(hem-.038,.43),s(hem-.039,w-.88));
     if(S.hero){
       line(T[3],1.35,s(.252,1.87),s(.73,2.4));
       line(T[4],1.09,s(.698,-3.34),s(.775,2.32));
     }
   }
   function coat(S){
     const {C,hero,collar,hip,co,si,body,woman,old,rear,sideView:profile,frontView:flat}=S;
     const merchant=C.row===2,monk=C.row===4,worker=C.row===3,teacher=C.row===7;
     const l=C.cloth,d=C.facings;
     const axis=span(hip,collar),r=rear?-1:1;
     const point=(h,x)=>axis(h/32.8,x*r);
     const broad=S.a.kind==='big'?4.6:S.a.kind==='tiger'?2.7:S.a.kind==='lion'?4.21:S.a.kind==='swift'?-1:0;
     const sw=11.72-2.04*profile+(woman?-.51:0)+broad,across=13.344-3.944*profile+broad;
     const ap=(x,y)=>point(y,x*sw);
     const long=monk||merchant;
     const bottom=monk?42.951:merchant?41.238:teacher?13.36:woman?12.253:S.a.kind==='lion'?13.67:6.328;
     const skirt=teacher?C.pants:l;
     const flutter=(1.295+bottom*.015)*S.stroke+.798*S.weight;
     if(long){
       const n=teacher?1.748:1.297;
       const turn=profile*(S.feet[0].knee[0]-S.hip[0])*.026;
       const tail=(u,v=0)=>ap(n*u+turn,-bottom+u*flutter+v);
       poly(skirt[2],ink,1.641,ap(-.903,9),ap(.917,9),ap(1.149,-4),tail(1,3),tail(.92),tail(.11,-1.27),tail(-.9),tail(-1,2),ap(-1.136,-5));
       for(let j=-2;j<=2;j++){
         const u=j*.368;
         patch(skirt[j===-2?1:3],ap(u*.829,4.21),tail(u+.121,.528),tail(u-.157,.695),tail(u-.139,5.21));
         if(j>0)line(skirt[4],1.03,ap(u*.784,-4),tail(u+.085,2.793));
       }
       line(skirt[1],1.381,tail(-.884,2.462),tail(0,1.095),tail(.951,2.462));
     }
     const btm=long?(teacher?-7.42:-10.06):-bottom;
     poly(l[2],ink,1.76,ap(-1.148,btm+.68*flutter),ap(-1.025,6.83),ap(-1.06,15.583),point(23.421,-across),
         point(29.962,-across+.46),ap(-.538,33.54),ap(.504,33.79),point(30.01,across-.731),point(23.13,across),
         ap(1.036,13.522),ap(.958,6.528),ap(1.129,btm-.58*flutter),ap(.03,btm-.894));
     patch(l[3],ap(-.86,23.63),ap(-.541,29.68),ap(-.031,32.021),ap(.719,30.189),
        ap(.969,24.567),ap(.881,13.19),ap(.951,btm+1.86),ap(.243,btm+.344),ap(-.429,btm+.813),
        ap(-.528,8.463),ap(-.26,13.449),ap(-.521,18.912));
     patch(l[4],ap(.058,29.636),ap(.638,28.91),ap(.736,24.494),ap(.531,21.434),ap(.788,13.354),
        ap(.236,9.922),ap(.186,16.558),ap(-.421,24.088),ap(-.062,24.915));
     patch(l[4],ap(-.96,25.712),ap(-.89,29.11),ap(-.479,30.86),ap(-.768,21.658));
     patch(l[1],ap(-.908,20.141),ap(-.73,12.312),ap(-.372,10.268),ap(-.763,7.61),ap(-.559,btm+.28),ap(-1.037,btm+.917));
     line(l[2],1.158,ap(-.577,17.846),ap(.232,14.31),ap(.462,15.169));
     line(l[4],1.55,ap(.168,9.966),ap(.721,11.331));line(l[1],1.016,ap(-.596,9.459),ap(-.017,6.18));
     if(long){
       patch(l[2],ap(-1.058,-4.02),ap(1.061,-3.552),ap(1.11,-16.633),ap(-1.126,-16.512));
       patch(l[3],ap(-.519,-3.266),ap(.922,-3.921),ap(1.035,-17.751),ap(.781,-30.31),ap(.248,-14.682),ap(-.336,-19.432));
       line(l[1],1.979,ap(-.839,-1.481),ap(-.978,-16.478),ap(-1.071,-32.476));
       line(l[4],1.422,ap(.62,5.192),ap(.867,-12.796),ap(.598,-29.759));
       if(merchant&&!rear)line(d[1],1.748,ap(-.772,6.469),ap(-.94,-30.81),ap(-1.23,-39.471));
     }
     if(!monk&&!merchant)line(d[1],1.471,ap(-1.062,btm+1.338+.631*flutter),ap(.042,btm+.325),ap(1.034,btm+1.303-.567*flutter));
     // The upright collar closes at the front, three-quarter and back views.
     const a=ap(-.671,32.38),b=ap(.669,32.38);
     poly(d[1],ink,1.43,a,ap(-.635,36.681),ap(.501,36.786),b,ap(-.011,29.915));
     line(l[5],1.076,a,ap(-.008,30.717),b);
     const edge=(h,x=0)=>point(h,x*(.391+.711*flat)-9.084*co);
     if(!rear){
       if(hero||C.row===0){
         line(l[0],1.735,edge(30.87),edge(2.19),edge(btm+.31,-.364));
         for(let i=0;i<5;i++){
           let p=edge(28.879-i*6.621,.674);
           oval(p,1.9,1.731,'#ce893a',ink,.836);
           dot(shift(p,-.29,-.361),1.498,'#ffdf84');
         }
         if(profile<.91){
           for(const s of [-1,1]){
             let q=edge(20.61,6.32*s);
             line(l[1],2.321,shift(q,-3.462,.18),shift(q,3.46,-.299));
             line(l[4],.919,shift(q,-3.171,-.964),shift(q,3.282,-1.293));
           }
         }
         if(C.showa===0){
           line(boots[0],5.4,edge(30,-8),edge(0,8));line(boots[3],3.4,edge(30,-8),edge(0,8));
           dot(edge(10,2.2),1.71,straw[4]);
         }
       }else if(C.showa===2||C.showa===3||C.showa===5){
         poly(linen,l[1],1,edge(31,-8),edge(31,8),edge(12));
         const tie=C.showa===2?jade:C.showa===3?indigo:ribbon;
         poly(tie[2],tie[0],.8,edge(31,-3.1),edge(31,3.1),edge(25,1),edge(17,2.6),edge(14),edge(17,-2.6),edge(25,-1));
         for(let j=0;j<3;j++)for(let k of [-1,1])dot(edge(11-j*6,k*3.2),1.46,C.showa===3?straw[4]:l[1]);
       }else if(C.showa===4){
         line(linen,3.38,edge(30,8),edge(19),edge(30,-8));line(linen,2.3,edge(19),edge(11,8));
         for(let i=0;i<7;i++)dot(edge(6-i*6.4,7*sin(i*2.4)),1.33,linen);
       }else if(monk){
         const L=edge(31.345,-7.19),R=edge(19.131,5.721);
         line(l[0],5.494,L,R,edge(11.343,9.238));line(l[5],2.541,L,R,edge(11.343,9.238));
         line(d[0],4.241,edge(31.742,6.786),edge(16.244,-5.532));
       }else if(worker||C.row===6){
         const collar=edge(27.43);
         line(l[1],1.795,collar,edge(1.17));
         for(let k=0;k<4;k++){
           line(d[1],1.673,edge(24-5.276*k,-2.879),edge(24-5.276*k,2.83));
           dot(edge(24-5.276*k,1.995),1.513,d[3]);
         }
         if(worker)for(let s of [-1,1]){
           poly(d[2],d[0],1.34,edge(30,8.55*s),edge(26.36,12.813*s),edge(9.17,10.133*s),edge(2.131,10.622*s),
              edge(-2.771,4.57*s),edge(16.34,5.737*s));
           line(d[4],1.13,edge(27.61,7.846*s),edge(17.003,5.721*s),edge(.411,5.404*s));
         }
       }else{
         // Curved right-overlap dajin closure. Contrasting piping and frog buttons.
         const edgeList=[edge(31),edge(27.86),edge(24.73,-2.1),edge(22.316,-6.429),edge(17.599,-9.871),edge(btm+1.4,-9.94)];
         line(d[0],2.636,...edgeList);line(d[3],1.048,...edgeList);
         for(let n of [1,2,3,4]){
           const p=edgeList[n];line(d[1],1.842,shift(p,-1.664,-.7),shift(p,1.611,1.08));dot(shift(p,1.184,.77),1.254,d[4]);
         }
         if(woman)for(let j=0;j<4;j++){
           const p=edge(17.54-j*3.122,5.62+1.81*sin(j*1.774));dot(p,1.619,l[5]);dot(shift(p,1.28,.84),1.078,d[3]);
         }
       }
     }else{
       line(l[1],1.32,ap(.011,29.71),ap(.093,21.431),ap(.028,btm+1.412));
       line(l[4],1.21,ap(-.784,24.674),ap(0,22.41),ap(.72,24.666));
       if(worker){poly(d[2],ink,1.58,ap(-1.048,26.401),ap(-.59,32.221),ap(.599,32.17),ap(1.077,25.542),ap(.844,4.41),ap(-.858,4.169));}
     }
     if(monk){
       const A=ap(.926,30.633),B=ap(-.954,11.36);
       line(d[0],12.372,A,B);line(d[2],10.726,A,B);line(d[3],2.64,shift(A,.5,-2.151),shift(B,.5,-2.451));
       line(d[4],1.41,shift(A,.366,-4.297),shift(B,.643,-4.183));
       line(d[0],5.077,ap(-1.029,7.592),ap(0,6.114),ap(1.006,7.92));
       if(!rear)for(let j=0;j<12;j++){
         const a=j/11;oval(edge(28.927-16.53*sin(a*PI),7.34*cos(a*PI)),1.18,1.23,boots[3],ink,.578);
       }
     }
     if(S.a.kind==='sao'){
       line(straw[2],4.1,ap(-1.04,6),ap(.04,5.27),ap(1.06,6));
       line(straw[4],1.22,ap(-1.04,6.8),ap(.04,6.07),ap(1.06,6.8));
       const v=co*.48;
       if(!rear){
         poly(straw[2],boots[0],1.1,ap(-.85-v,5.61),ap(.84-v,5.33),ap(.9-v,-13.46),ap(.41-v,-14.13),ap(-.99-v,-13.41));
         patch(straw[3],ap(-.68-v,4.9),ap(.68-v,4.92),ap(.61-v,-12.18),ap(.14-v,-12.94),ap(-.8-v,-11.54));
         line(straw[4],1.22,ap(-.92-v,-10.621),ap(.41-v,-11.626),ap(.85-v,-10.62));
         line(straw[1],1.23,ap(.35-v,2.851),ap(.31-v,-6.337));
       }else {dot(ap(.29,5.13),3.61,straw[3]);dot(ap(-.29,5.13),3.61,straw[3]);}
     }
     if(S.a.kind==='thiam'){
       const v=co<0?.717:-.717;
       line(wax[0],7.13,ap(v,32.22),ap(v*.866,25.1),ap(v,12.64));
       line(silver[4],5.12,ap(v,32.22),ap(v*.866,25.1),ap(v,12.64));
       line(silver[5],2.11,ap(v,32.27),ap(v,15.34));
       line(jade[1],1.29,ap(v-.24,15.84),ap(v+.24,15.84));
     }
     if(C.showa===4){
       poly(straw[3],ink,1.1,ap(-1.01,12),ap(1.05,11),ap(1.09,-1),ap(-1.1,-1));
       line(ribbon[1],2.27,ap(-1.01,6.9),ap(.14,5.78),ap(1,6.61));
       if(rear)poly(straw[4],boots[0],1.5,ap(-.82,13.72),ap(.89,14.66),ap(.8,.92),ap(-.78,-1.18));
     }
     const swift=S.a.kind==='swift',pole=S.a.kind==='pole',lion=S.a.kind==='lion';
     if(swift){
       // Layered neck cloth, short jacket and the two bars of the bee sash.
       poly(peacock[1],ink,1.3,ap(-1.19,31.46),ap(-.7,37.03),ap(.61,36.62),ap(1.19,31.17),ap(.17,22.8));
       line(peacock[3],3.4,ap(-1,32.22),ap(-.08,27.81),ap(.98,32.974));
       line(peacock[4],1.05,ap(-.87,33.617),ap(-.2,29.98),ap(.53,31.977));
       line(straw[4],1.49,ap(-1.03,29.63),ap(.21,24.51),ap(1.03,30.43));
       line(straw[3],2,ap(-1.081,9.65),ap(-.03,8.01),ap(1.034,9.17));
       line(peacock[4],1.93,ap(-1.054,btm+3.3),ap(.01,btm+2.5),ap(1.036,btm+3.4));
     }
     if(pole){
       // Ferry workers wind a rope bandolier around the short cotton waistcoat.
       const A=ap(-.91,30.3),B=ap(.923,4.72),rope=span(A,B);
       shaft(A,B,4.2,straw[2],straw[4]);
       for(let i=1;i<8;i++)line(straw[1],1.07,rope(.12*i,-1.91),rope(.12*i+.065,1.927));
       poly(straw[1],ink,1.12,ap(-.96,30),ap(-.64,34.32),ap(.77,34.47),ap(.94,30.11),ap(-.24,26.1));
       line(straw[4],3.1,ap(-.98,31.36),ap(-.19,28.16),ap(1.04,31.7));
     }
     if(lion){
       // A gold-edged training jacket with a small lion mask on the back.
       for(const dir of [-1,1]){
         line(straw[1],5.08,ap(.24*dir,32.2),ap(.93*dir,30),ap(1.03*dir,24.7));
         line(straw[4],2.58,ap(.23*dir,33),ap(.91*dir,30.52),ap(.98*dir,25.6));
         line(straw[3],1.87,ap(.96*dir,19.6),ap(.93*dir,8.8));
       }
       line(straw[4],2.06,ap(-1.04,btm+3.55),ap(0,btm+2.66),ap(1.03,btm+3.27));
       if(rear&&flat>.47){
         const mask=ap(0,19.7),M=(x,y)=>shift(mask,x*flat,y);
         oval(mask,9.29*flat,9.4,straw[1],straw[4],1.26);
         for(const dir of [-1,1]){
           poly(straw[3],straw[0],.89,M(0,-2.74),M(dir*6,-8),M(dir*7,-4),M(dir*5,4.4),M(dir,3.1));
           oval(M(dir*3.55,-1.26),2.87*flat,2.67,straw[5],ink,.95);
           dot(M(dir*2.82,-1.04),1.92,ink);
         }
         oval(M(0,4.8),4.468*flat,2.066,straw[4],straw[0],.8);
         bead(M(0,-4.21),1.879,ribbon);
       }else if(!rear){
         line(straw[3],2,edge(29.38),edge(6.89));
         for(let j=0;j<4;j++){
           line(straw[4],2.18,edge(25.26-j*5.32,-4.39),edge(25.26-j*5.32,4.39));
           dot(edge(25.26-j*5.32,3.3),1.82,straw[5]);
         }
       }
     }
     if(C.newFace!==undefined||swift||pole||lion){
       const sash=S.a.kind==='mei'?jade:S.a.kind==='hou'?straw:S.a.kind==='tiger'?wax:(swift||lion&&!S.a.rage)?straw:ribbon;
       line(ink,7.3,ap(-1.05,3.4),ap(0,2.4),ap(1.06,3.9));
       line(sash[2],5.3,ap(-1.03,3.4),ap(0,2.4),ap(1.06,3.9));
       line(sash[4],1.25,ap(-1.02,4.9),ap(0,3.6),ap(1,5.3));
       if(S.a.kind==='tiger'||S.a.kind==='hou'){
         line(gold,1.65,ap(-.98,31),ap(0,28),ap(.96,31));
         for(const i of [-1,1])line(gold,1.35,ap(.98*i,30.4),ap(.948*i,18.72),ap(.93*i,6.9));
       }
       if(S.a.kind==='red'||S.a.kind==='mei'||S.a.kind==='hou'){
         const d=ap(.69,2.8),f=S.stroke*3.4+sin(S.t*6)*1.69;
         poly(sash[2],sash[0],1,d,shift(d,3,-1),shift(d,6-f,16),shift(d,1-f,13));
         dot(d,4.35,sash[4]);
       }
       if(swift||lion||pole){
         const b=ap(co>0?.643:-.624,2.93),travel=S.energy*.71+S.battle.weight*.41;
         const flow=(x,y)=>shift(b,x-co*travel*y+sin(y*.28+S.t*5)*1.42,y*(1-.205*travel));
         poly(sash[2],sash[0],1.2,flow(-2,1),flow(2,-2),flow(7,15),flow(4,14),flow(3,17));
         line(sash[4],1.48,flow(0,2),flow(4,12.9));
         bead(b,lion?4.1:3.4,lion?ribbon:sash);
       }
     }
     if(hero){
       const A=body(31.07,-9.04,rear?-4.41:4.41);
       const B=body(3.576,12.27,rear?-3.002:3.002);
       const V=body(16.03,1.682,rear?-8.36:9.17);
       line(ink,4.724,A,V,B);line(boots[2],3.217,A,V,B);
       line(boots[4],.859,shift(A,r,-.947),shift(V,r,-.947),shift(B,r,-.947));
       if(!rear){const h=mid(A,V,.267);oval(h,2.084,1.719,gold,sepia,.882);dot(h,1.666,boots[2]);}
     }
   }
   function satchel(S){
     const {body,co,si}=S;
     const trail=S.m.dash*smooth(.08,.55,S.m.glide);
     const a=body(.253+3.4*trail,14.568,-5.17+S.stroke*2.39-4.6*trail);
     const w=6.379+5.964*Math.abs(co),sign=co>=0?1:-1;
     const g=(u,v)=>shift(a,(u*w-2.1*trail*v/9)*sign-.89,.54*u+v+u*(S.weight*2.31+2.8*trail));
     poly(wax[1],ink,1.94,g(-1,-5.619),g(.89,-6.11),g(1,6.714),g(.64,9.21),g(-.835,9.052),g(-1.084,6.45));
     patch(wax[2],g(-.95,-4.421),g(.76,-5.067),g(.873,6.829),g(-.798,7.798));
     poly(boots[3],sepia,1.212,g(-1.077,-5.449),g(.852,-6.023),g(.868,.024),g(.71,1.766),g(-.87,2.429));
     line(wax[4],1.158,g(-.926,-4.798),g(.723,-5.279));
     for(let s of [-.612,.429]){
       line(wax[0],2.261,g(s,-3.723),g(s,5.711));dot(g(s,2.097),2.101,spark);
     }
     dot(g(.812,6.592),1.668,wax[3]);
   }
   function arm(S,A){
     const {root,el,hand,side}=A,far=!A.front;
     const f=S.C.facings,l=S.a.kind==='hou'?twill:far?S.C.shade:S.C.cloth,C=S.a.kind==='chiyo'?silver:S.old||S.a.kind==='porter'||S.a.kind==='pole'?darkSkin:skin;
     const up=span(root,el),down=span(el,hand),large=S.woman?1.04:S.a.kind==='lion'?1.37:S.a.kind==='swift'?.88:1;
     const w=(S.hero?5.31:S.a.kind==='monk'||S.a.kind==='big'?7.134:5.864)*large;
     // Full linen shoulder, pinched folds at the elbow.
     line(ink,w*2.19,root,el);
     line(l[1],w*1.91,root,el);
     poly(l[2],ink,1.66,up(-.179,-w*.78),up(-.309,.06),up(-.209,w*.67),up(.077,w),
        up(.376,w*.87),up(.69,1.21*w),up(.821,w*.91),up(.968,w*1.1),up(1.19,.36*w),up(1.11,-.94*w),
        up(.91,-1.12*w),up(.737,-.86*w),up(.61,-w),up(.18,-.92*w));
     patch(l[3],up(-.171,-w*.71),up(-.26,1),up(-.088,w*.72),up(.59,w*.89),
         up(.48,.47*w),up(.83,w*.8),up(1.099,w*.23),up(.88,-w*.27),up(.59,-w*.69),up(.27,-.46*w));
     patch(l[4],up(-.097,-w*.49),up(-.17,.13*w),up(-.05,.65*w),up(.37,.69*w),up(.63,.18*w),
         up(.34,.23*w),up(.46,-.29*w),up(.134,-.21*w));
     line(l[5],1.28,up(-.14,-.03),up(-.07,.53*w),up(.18,.64*w));
     line(l[1],1.11,up(.4,-.72*w),up(.52,-.45*w),up(.66,-.32*w));
     patch(l[4],up(.88,-w*.27),up(.65,w*.42),up(.67,-.18*w));
     line(l[1],1.21,up(.94,.93*w),up(.86,.23*w),up(.74,.02));
     line(ink,10.13,el,hand);line(l[2],8.42,el,hand);
     patch(l[3],down(-.016,-3.56),down(-.19,1.94),down(.12,4.49),down(.82,2.8),down(.78,-1.31),down(.16,-1.71));
     line(l[4],1.51,down(-.12,.41),down(.27,2.62),down(.53,2.72));
     const rolled=S.a.kind==='thiam'||S.a.kind==='hou'||S.a.kind==='porter'||S.a.kind==='pole'||S.a.kind==='swift',end=rolled?.317:.894;
     if(rolled){
       line(ink,8.78,down(.18),hand);line(darkSkin[2],6.95,down(.199),hand);
       line(darkSkin[3],2.22,down(.41,1.82),down(.937,2.07));
     }
     const cu=S.hero?l:rolled?l:f;
     const a=end-.16;
     poly(cu[2],ink,1.111,down(a,-4.633),down(a,4.751),down(end+.042,4.24),down(end+.018,-4.102));
     line(cu[4],1.669,down(a+.07,-3.366),down(a+.089,3.747));
     if(S.a.kind==='hou'){
       line(ink,9.32,down(.571),down(.942));line(linen,7.77,down(.564),down(.962));
       for(let i=0;i<3;i++)line(wax[2],1.21,down(.514+.116*i,-3.52),down(.694+.116*i,3.5));
       line(straw[3],2.13,up(-.062,-4.23),up(.224,-6.14),up(.361,-5.21));
     }
     if(S.hero){line(linen,1.598,down(.94,-2.91),down(.955,3.442));dot(down(.824,2.051),1.262,gold);}
     if(S.a.kind==='lion'){
       if(S.a.rage)line(ribbon[2],9.4,down(.32),down(.87));
       line(straw[2],4.18,up(.66,-w*.76),up(.69,w*.76));
       line(straw[4],1.54,up(.61,-w*.8),up(.64,w*.81));
       for(const t of [.43,.58,.74]){
         line(ink,3.72,down(t,-5.11),down(t,5.31));
         line(straw[3],2.18,down(t,-4.73),down(t,5.06));
         dot(down(t,2.99),1.76,straw[5]);
       }
     }
     if(S.a.kind==='swift'){
       line(straw[4],1.83,up(.64,-4.71),up(.68,4.88));
       line(ink,10.02,down(.48),down(.899));
       line(peacock[2],8.282,down(.46),down(.886));
       for(const t of [.357,.508,.67])line(peacock[4],1.395,down(t,3.623),down(t+.168,-3.873));
     }
     if(S.bamboo&&!S.a.flat&&!S.a.rotation){
       line(linen,3.24,down(.78,-3.86),down(.78,3.88));
       return;
     }
     if(A.palm>.24){
       const dir=S.co>=0?1:-1;
       const finger=(x,y)=>shift(hand,x*dir,y);
       poly(C[3],ink,1.58,finger(-3,3),finger(-5,-3),finger(-2,-6),finger(-2,-10),finger(1,-11),
          finger(3,-9),finger(5,-6),finger(5,1),finger(2,5));
       line(C[1],1.36,finger(-3,-6),finger(.9,-2),finger(1,1));
       line(C[4],1.34,finger(0,-9),finger(1,-5));
       line(C[2],1.11,finger(2,-8),finger(3,-5));
       dot(finger(-2,1),2.42,C[2]);
       return;
     }
     if(S.a.teaParcel&&side<0){
       const sway=1.8*S.energy*sin(S.phase*TAU),p=(x,y)=>shift(hand,x+sway,y);
       const cord='#922f1c';
       line(ink,2.8,p(-6,8),hand,p(6,8));
       line('#d45228',1.48,p(-6,8),hand,p(6,8));
       poly('#e9b474',ink,1.85,p(-11,9),p(-4,5),p(11,8),p(11,23),p(5,27),p(-11,24));
       patch('#a56537',p(5,12),p(11,8),p(11,23),p(5,27));
       patch('#ffdb91',p(-11,9),p(-4,5),p(11,8),p(5,12));
       line(cord,2.12,p(-3,25),p(-3,11),p(3,6));
       line(cord,1.62,p(-10,15),p(5,17),p(10,14));
       line('#ffe0a6',1.87,p(-9,21),p(-6,21));
     }
     // A relaxed closed hand with the thumb following the forearm rotation.
     const d=span(el,hand);
     poly(C[1],sepia,1.44,d(.97,-2.88),d(.94,2.91),d(1.16,3.53),d(1.34,1.41),d(1.36,-2.03),d(1.17,-3.31));
     patch(C[3],d(.97,-.74),d(.978,2.19),d(1.14,2.53),d(1.26,1.46),d(1.28,-.69),d(1.11,-1.41));
     line(C[2],1.2,d(1.22,-1.83),d(1.17,.52));line(C[4],1.2,d(1.03,.86),d(1.16,1.96));
     dot(d(1.28,-1),.87,C[0]);
     if(S.a.stance>.18||S.a.act||S.a.hold){
       const grip=d(1.075,.1);
       oval(grip,5.86,5.23,C[2],ink,1.44);
       oval(shift(grip,.4,-1.03),4.73,3.68,C[3]);
       line(C[1],1.42,shift(grip,-2,1.32),shift(grip,2.89,.34));
       line(C[4],1.57,shift(grip,-2.8,-2.46),shift(grip,2,-2.51));
       if(!S.hero)line(linen,3.24,d(.78,-3.86),d(.78,3.88));
     }
   }

   function bambooPole(low,high){
     const q=span(low,high);
     shaft(low,high,4.1,straw[2],straw[4],ink);
     line(straw[1],1.22,q(.01,-1.33),q(.99,-1.33));
     for(let i=1;i<=9;i++){
       const t=i/10;
       line(straw[1],1.74,q(t,-2.12),q(t,2.24));
       line(straw[4],1.24,q(t+.012,-.61),q(t+.012,1.67));
     }
     for(const t of [0,.956]){
       const a=q(t),b=q(t+.044);
       shaft(a,b,4.52,formal[2],indigo[4]);
       line(straw[3],1.66,q(t+.026,-1.91),q(t+.026,1.91));
     }
     // Short red binding identifies the striking end through foreshortening.
     shaft(q(.844),q(.923),4.78,ribbon[2],ribbon[4]);
     line(straw[4],1.2,q(.861,2.48),q(.861,-2.48));
     line(ribbon[0],1.28,q(.89,2.48),q(.88,-2.48));
     for(const t of [.342,.553]){
       shaft(q(t),q(t+.106),4.4,wax[1],wax[3]);
       for(let j=0;j<4;j++)line(wax[2],1.2,q(t+.025*j,-1.6),q(t+.025*j+.012,1.55));
     }
   }
   function wrapHands(hands){
     for(const {hand:p} of hands){
       oval(p,5.32,5.12,skin[1],ink,1.41);
       oval(shift(p,.6,-.9),4.05,3.76,skin[3]);
       line(skin[1],1.2,shift(p,-2,1.2),shift(p,2.64,.45));
       line(skin[4],1.34,shift(p,-1.4,-2.89),shift(p,2.34,-2.95));
     }
   }
   // Reuse the combed strands from the cast sheet, with a cool silver wash.
   // Only the hair is cut out. Keep the original elder's face and ears.
   const locks=[];
   function silverHair(o){
     if(!heads.extra)return;
     if(!locks[o]){
       const canvas=document.createElement('canvas');canvas.width=canvas.height=144;
       const h=canvas.getContext('2d',{willReadFrequently:true});
       h.drawImage(heads.extra,o*128,384,128,128,0,0,144,144);
       h.globalCompositeOperation='source-atop';
       h.fillStyle='rgba(204,214,214,.417)';h.fillRect(0,0,144,144);
       locks[o]=h.canvas;
     }
     c.save();
     const hairline=[
       [[-23,-8],[-15,-12],[-12,-21],[-9,-25],[-5,-27],[0,-25],[8,-27],[12,-24],[14,-15],[23,-12]],
       [[-23,-4],[-13,-9],[-13,-16],[-8,-17],[-5,-13],[-4,-21],[2,-27],[12,-26],[16,-22],[23,-21]],
       [[-23,0],[-9,-4],[-10,-13],[-6,-17],[-2,-15],[1,-21],[6,-26],[15,-29],[23,-23]],
       [[-23,3],[5,3],[11,-8],[9,-16],[16,-19],[23,-19]],
       [[-23,1],[23,1]]
     ][o];
     c.beginPath();c.moveTo(-25,-42);
     for(const p of hairline)c.lineTo(p[0],p[1]);
     c.lineTo(25,-42);c.closePath();c.clip();
     c.drawImage(heads.extra,o*128,384,128,128,-23.6,-41.41,47.2,45.42);
     c.drawImage(locks[o],-22.35,-40.15,44.7,43.8);
     c.restore();
   }
   function trim(kind,o,t=0,flow=0){
     if(kind==='hou'){
       const knot=[-14,-15,-14,-8,0][o],wave=sin(t*5)*1.72+flow*5;
       const at=(x,y)=>[knot+x,y-18];
       poly(ribbon[2],ink,1,at(0,0),at(-4,-1),at(-13-flow*6,2-wave),at(-18-flow*9,8-wave),at(-9,4-wave),at(-1,3));
       poly(ribbon[3],ribbon[0],1,at(-1,0),at(-5,8-wave*.4),at(-11,15-wave),at(-12,10-wave),at(-5,0));
       dot(at(-1,0),3.65,ribbon[4]);dot(at(-2,-1),2.04,gold);
     }
     if(kind==='swift'){
       // Cotton headband. The knot moves round the skull towards the nape.
       const x=[-15,-15,-16,-10,0][o],y=o<3?-23:-21;
       const jiggle=sin(5*t)*1.3+2.4*flow*sin(11*t),trail=flow*10;
       const k=(u,v)=>[x+u,y+v];
       const rear=o>2;
       const w=o===2?16:15.5;
       poly(peacock[2],ink,1.43,[-w,-25],[-6,-27],[5,-27],[w,-25],[w,-20],[6,-21],
          [0,rear?-18:-22],[-w,-19]);
       line(peacock[4],1.52,[-w+1,-24],[-5,-25.5],[5,-25.5],[w-1,-24]);
       line(peacock[1],1.38,[-w+1,-20.5],[1,rear?-19.5:-23],[w-1,-21]);
       if(o<3){
         const a=[0,6,13][o];
         patch(straw[4],[a-2.2,-24],[a,-26],[a+2.1,-24],[a,-21.7]);
       }
       poly(peacock[1],ink,1.26,k(1,0),k(-8,7),k(-13-trail,14+jiggle),k(-9-trail,16+jiggle),
          k(-6-trail,14+jiggle),k(2,3));
       poly(peacock[2],ink,1.42,k(1,-2),k(-8,-2),k(-16-trail,-6+jiggle),k(-21-trail,-5+jiggle),
          k(-18-trail,-2+jiggle),k(-19-trail,1+jiggle),k(-12-trail,-.52+jiggle),k(-6,2),k(1,2));
       line(peacock[3],1.75,k(-2,-.2),k(-7,-1),k(-16-trail,-4+jiggle));
       line(peacock[3],1.3,k(0,1),k(-8-trail,12+jiggle));
       bead(k(0,0),3.45,peacock);
       dot(k(1,1),1.67,straw[4]);
     }else if(kind==='pole'){
       // Palm-leaf rain hat with a split bamboo rim and visible radial ribs.
       const w=27.8,y=-26.4+(o===4?1:0);
       oval([0,y],w,5.34,straw[0],ink,1.9);
       oval([0,y-1],w-2,4.82,straw[1]);
       poly(straw[3],ink,1.67,[-w,y],[-14,y-8.63],[-3,y-16],[3,y-16],[14,y-8.63],[w,y],
          [16,y+2.3],[2,y+3.11],[-12,y+2.69]);
       patch(straw[2],[-w+1,y],[-3,y-15],[0,y+3],[-14,y+2.2]);
       patch(straw[4],[2,y-15],[14,y-8],[w-3,y-.5],[14,y+.78],[6,y+1]);
       for(let j=-4;j<=4;j++){
         const u=j/5;
         line(j<0?straw[1]:straw[2],1.12,[u*3,y-14.8],[w*u,y+2.84-u*u*3.35]);
         if(j>-4&&j<4)line(j<0?straw[4]:straw[5],.84,[u*3+1,y-13.9],[w*u+1,y+1.42-u*u*3.3]);
       }
       line(straw[2],1.36,[-17,y-6.46],[-7,y-4.84],[7,y-4.84],[17,y-6.46]);
       line(straw[3],.83,[-21,y-3.35],[-10,y-1.48],[6,y-1.1],[21,y-3.35]);
       line(straw[4],1.41,[-w+1,y],[-14,y+2.67],[0,y+3.34],[14,y+2.67],[w-1,y]);
       shaft([-3.4,y-15.3],[3.4,y-15.3],2.82,straw[1],straw[4]);
     }else if(kind==='lion'){
       // Swept silver hair, a low comb and a forked beard. The features sit
       // on the measured brows and jaw of each of the five source angles.
       silverHair(o);
       if(o>=3){
         const cx=o===4?0:-10;
         oval([cx,-17],6.1,5.96,silver[1],ink,1.1);
         line(silver[3],1.45,[cx-4,-16],[cx-3,-19],[cx-.5,-21],[cx+3,-19]);
         line(silver[2],1.32,[cx+1,-13],[cx+4,-14.1],[cx+4,-16.5]);
         shaft([cx-5.5,-17],[cx+6,-19],1.42,gold,spark);
         return;
       }
       const lock=(a,b,c0,d)=>{
         line(silver[2],1.83,a,b,c0,d);
         line(silver[4],1.24,b,c0,mid(c0,d,.56));
       };
       if(o===0){
         lock([-14,-21],[-11,-26],[-5,-30],[1,-30]);
         lock([14,-21],[12,-26],[8,-29],[3,-29]);
       }else{
         lock([-13,-19],[-9,-24],[-3,-26],[3,-30]);
         lock([-5,-18],[-2,-24],[1,-25],[5,-30]);
       }
       line(silver[4],1.23,[-9,-33],[-5,-35],[2,-36],[6,-35]);
       const [x,w]=o===0?[0,11]:o===1?[8,10]:[14,8];
       const p=(u,v)=>[x+u,v];
       for(const s of (o===2?[-1]:[-1,1])){
         const width=o===1&&s===1?6:w;
         const pt=(u,v)=>p(u*s*width,v);
         line(silver[0],2.49,pt(.18,-19.38),pt(.7,-22.38),pt(1.11,-22.63));
         line(silver[4],1.65,pt(.18,-20.31),pt(.78,-22.9),pt(1.04,-23.39));
       }
       const base=o===2?4:o===1?-5:-10;
       const far=o===0?10:14;
       poly(silver[2],ink,1.06,[base,-8],[base+4,-6],p(0,-5.1),[far,-7],
          [far,0],p(3,7),p(.54,5.87),p(-1.7,9),[base+2,2],[base,-2.86]);
       patch(silver[4],p(-5,-4),p(1,-5.14),p(3,1),p(1.2,5),p(-.45,2.42),p(-2,6));
       line(silver[3],1.18,p(-6.6,-2.67),p(-4,1),p(-3.5,4.29));
       line(silver[5],1.02,p(-2,-2),p(-1.12,2.56));
       line(silver[1],1.03,p(2,-2.4),p(3.68,1.94));
       line(silver[3],1.28,[base+1,-5.3],[base+1.9,-2.21],p(-3,2.18));
       line(silver[3],1.35,p(1.13,-2.27),p(.32,2.45),p(-1.2,5.73));
       line(silver[2],1.05,p(-3.96,-3.67),p(-1,-1.58),p(0,2.07));
       const moustache=(dir,len)=>{
         const b=(u,v)=>p(dir*len*u,v);
         poly(silver[3],silver[0],.91,b(0,-9.34),b(.64,-8.48),b(1.09,-5),b(1.48,-6.74),b(1.21,-2.8),
           b(.78,-2.1),b(.51,-4.3),b(0,-5.8));
         line(silver[5],1.08,b(.1,-8.1),b(.61,-7),b(.89,-4.46));
         line(silver[4],1.04,b(.19,-6.77),b(.6,-5.25),b(.85,-3.16));
       };
       moustache(-1,o===0?8:9);
       moustache(1,o===0?8:o===1?5:3.1);
     }
   }
   const views=new WeakMap();
   function face(S,cam){
     const {C,hero,a,m,head,t}=S;
     const angle=m.look+cam.yaw+S.battle.spin;
     // Leave a little overlap between the eight drawings. Small thumb tremors
     // near a diagonal should never swap portraits on consecutive frames.
     const last=views.get(m);
     const oct=last!==undefined&&Math.abs(WalkRig.wrap(PI/2-angle-last*PI/4))<.482?
          last:(Math.round((PI/2-angle)*4/PI)+8)%8;
     views.set(m,oct);
     const mirror=oct>4,orient=mirror?8-oct:oct;
     const blink=orient===0&&hero&&t%4.63>4.487;
     const tile=orient;
     const id=C.portrait??C.row,profile=portraits[id];
     const height=profile[0],y=profile[1],width=profile[2+orient];
     const x=hero?[0,.46,1.18,.94,-.6][orient]:0;
     c.save();
     c.translate(Math.round(head[0]),Math.round(head[1]));
     if(mirror)c.scale(-1,1);
     if(m.push>.12)c.rotate(.134*m.push);
     if(a.daze>0)c.rotate(-.17);
     if(C.showa!==undefined){
       const d=C.showa===2?47:49;
       c.drawImage(heads.showa,tile*128,C.showa*128,128,128,Math.round(-d/2),5-d,d,d);
     }else if(C.egret!==undefined){
       const d=[48,49,48,47][C.egret];
       c.drawImage(heads.egret,tile*128,C.egret*128,128,128,Math.round(-d/2),5-d,d,d);
     }else if(C.newFace!==undefined){
       const d=C.newFace===0?50:C.newFace===1?47:C.newFace===2?49:48;
       c.drawImage(heads.extra,tile*128,C.newFace*128,128,128,Math.round(-d/2),5-d,d,d);
     }else c.drawImage(heads,tile*128+2,id*96+2,124,92,Math.round(-width/2+x),Math.round(-height+y),Math.round(width),Math.round(height));
     trim(a.kind,orient,t,Math.min(1,S.energy+S.battle.weight));
     if(blink){
       for(let s of [-1,1]){
         const p=[s*5.492,-12.464];oval(p,3.773,1.923,skin[3]);
         line(sepia,1.177,shift(p,-2.56,-.095),shift(p,0,.556),shift(p,2.43,-.244));
       }
     }
     c.restore();
   }
   function paint(a,cam){
     // Keep the lion-school timing and AI, with the same young face and
     // ochre tunic that this sparring partner wears outside the match.
     if(a.name==='石頭師兄')a={...a,kind:'hand'};
     const S=pose(a,cam),{hero,C,co,si,rear,frontView:front,energy}=S;
     c.setTransform(1,0,0,1,0,0);
     c.clearRect(0,0,W,H);
     c.lineCap='round';c.lineJoin='round';c.translate(O,BASE);
     const staff=S.bamboo,loose=staff&&(a.flat>0||a.rotation);
     if(loose){
       const fall=smooth(0,.62,a.flat||0),dir=staff.high[0]<staff.low[0]?-1:1;
       bambooPole(mid(staff.low,[-66*dir,-1],fall),mid(staff.high,[69*dir,-5],fall));
     }
     if(a.flat>0||a.rotation){
       // The grounded pivot leaves 60 pixels below the centre. Lift it
       // through the throw arc so the inverted hat and toes stay in the cell.
       const arc=a.gripped&&a.rotation?26*sin(clamp(a.rotation/1.96,0,PI)):0;
       c.translate(0,-60+49*(a.flat||0)-arc);c.rotate((a.fallSign||1)*PI*.48*(a.flat||0)+(a.rotation||0));c.translate(0,60);
     }
     const nearBag=hero&&(co>-.226||rear);
     const hands=S.arms.slice().sort((a,b)=>a.z-b.z);
     const legs=S.feet.slice().sort((a,b)=>a.z-b.z);
     const behind=staff&&staff.middle[2]<-3;
     if(staff&&!loose&&behind){bambooPole(staff.low,staff.high);wrapHands(hands);}
     if(hero&&!nearBag)satchel(S);
     for(const arm0 of hands)if(!arm0.front)arm(S,arm0);
     leg(S,legs[0],true);leg(S,legs[1],false);
     coat(S);
     if(nearBag)satchel(S);
     if(a.purse){
       const top=shift(S.hip,co>0?-10:10,-3),swing=S.stroke*2+S.battle.lean*.086;
       const q=(x,y)=>shift(top,x+swing*y*.085,y);
       poly(ribbon[1],ink,1.24,q(-3,-.7),q(2.51,-1),q(7.24,5.37),q(6.14,11.62),q(-2,13.36),q(-7.14,10.86),q(-7.52,6.25));
       line(straw[4],2.64,q(-3.43,.11),q(3.43,-.2));
       line(jade[3],2.47,q(-3.76,10.31),q(3.61,4.1));line(jade[4],1.26,q(.4,4.56),q(3.62,4.13),q(3.9,7.4));
     }
     const up=!!(a.hold&&a.hold.kind!=='cane')||a.act?.key==='smash'||a.act?.key==='throw';
     if(!up)for(const arm0 of hands)if(arm0.front)arm(S,arm0);
     if(!rear&&(a.kind==='clothier'||a.kind==='elder')&&energy<.03){
       const at=S.body(6.962,0,12.223);
       const p=(x,y)=>shift(at,x,y);
       const color=a.kind==='clothier'?jade:wax;
       poly(color[2],ink,1.441,p(-9.139,-3.87),p(8.933,-4.589),p(9.649,3.868),p(-8.713,4.641));
       line(color[4],1.344,p(-8.018,-2.811),p(7.774,-3.363));
       line(boots[0],1.586,p(1.13,-4.157),p(1.6,3.14));dot(p(1.229,.328),2.184,spark);
     }
     if(staff&&!loose&&!behind){bambooPole(staff.low,staff.high);wrapHands(hands);}
     face(S,cam);
     if(up)for(const arm0 of hands)if(arm0.front)arm(S,arm0);
     c.setTransform(1,0,0,1,0,0);
     return S;
   }
   paint.trim=trim;
   return paint;
 }
 function badge(ctx,heads,kind){
   const C=catalog[kind],row=C.portrait??C.row,profile=portraits[row];
   if(C.showa!==undefined){
     ctx.drawImage(heads.showa,128,C.showa*128,128,128,0,0,ctx.canvas.width,ctx.canvas.height);return;
   }
   if(C.egret!==undefined){
     ctx.drawImage(heads.egret,128,C.egret*128,128,128,0,0,ctx.canvas.width,ctx.canvas.height);return;
   }
   if(C.newFace!==undefined){
     ctx.drawImage(heads.extra,128,C.newFace*128,128,128,0,0,ctx.canvas.width,ctx.canvas.height);return;
   }
   const width=profile[3],height=profile[0],k=ctx.canvas.width*.9/Math.max(width,height);
   if(kind==='swift'||kind==='pole'||kind==='lion'){
     const size=Math.min(ctx.canvas.width,ctx.canvas.height);
     const scale=size/(kind==='pole'?58:kind==='swift'?54:51);
     ctx.save();
     ctx.lineCap='round';ctx.lineJoin='round';ctx.imageSmoothingQuality='high';
     ctx.translate(ctx.canvas.width*(kind==='swift'?.653:.5),ctx.canvas.height*(kind==='lion'?.786:.827));
     ctx.scale(scale,scale);
     ctx.drawImage(heads,130,row*96+2,124,92,-width/2,profile[1]-height,width,height);
     artist(ctx,heads).trim(kind,1);
     ctx.restore();return;
   }
   const w=Math.round(width*k),h=Math.round(height*k);
   ctx.imageSmoothingQuality='high';
   ctx.drawImage(heads,130,row*96+2,124,92,Math.round((ctx.canvas.width-w)/2),Math.round((ctx.canvas.height-h)/2),w,h);
 }
 return {W,H,U,O,BASE,pose,artist,badge};
})();
