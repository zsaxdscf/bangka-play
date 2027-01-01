'use strict';
// A pose is shaded into a small sprite cell. Local axes are forward, up, and
// the character's right. Joint depth, rather than facing left/right, sets draw order.
const Costume=(()=>{
 const W=208,H=194,U=128,O=104,BASE=155;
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
 const formal=ramp('111220 1b1e2b 282d40 39415b 525c72 8793a0');
 const twill=ramp('181a20 202333 30303c 3e4151 5f6072 8c8b93');
 const catalog={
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
 function pose(a,cam){
   const m=a.motion,angle=m.heading+cam.yaw,co=cos(angle),si=sin(angle);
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
   const stroke=cos(angle0-.08)*energy,weight=sin(angle0+.08)*energy;
   const breathe=sin(t*2.46)*(.76-.6*energy);
   const bounce=mix(-1.1-1.32*cos(2*angle0-.21),-2.67-3.23*cos(2*angle0-1.78),run)*energy;
   const hips=52.3+bounce-3.84*sin(m.land*PI)-2.1*jump;
   const drift=weight*(1.52-.67*run)+m.bank*1.6;
   const torque=(stroke*3.4+weight*.8)*(1+.28*run);
   const rear=si<-.275,sideView=Math.abs(co),frontView=Math.abs(si);
   const C=catalog[a.kind],hero=a.kind==='hero',woman=!!C.female,old=C.row===4||C.row===5;
   const fwd=(hero?1.26:old?3.12:.82)+energy*(1.71+3.84*run)+17.1*m.push;
   const rise=32.76+breathe+energy*(-.2-run*.8)-5.16*m.push;
   const body=(y,l=0,d=0)=>{
     const u=clamp(y/33,0,1.48);
     const yaw=torque*(.18-.43*u);
     return pt(fwd*u+d+l*yaw*.073,hips+y+(rise-32.76)*u-l*(weight*.047+m.bank*.046),l+drift*(.56+u*.39));
   };
   const hip=body(0),collar=body(32.8),neck=body(34.4,0,.8),head=body(33.5,0,1.59+.87*m.push),belt=body(5.65);
   const feet=m.feet.map(ft=>{
     const side=ft.side;
     const hipJoint=pt(side*stroke*1.62,hips+side*weight*.83,drift*.56+side*5.64);
     const dx=(ft.x-a.x)/k,dz=(ft.z-a.z)/k;
     const f=dx*cos(m.heading)+dz*sin(m.heading),l=dz*cos(m.heading)-dx*sin(m.heading);
     const yaw=ft.angle-m.heading,cf=cos(yaw),sf=sin(yaw);
     const ct=cos(ft.tilt),st=sin(ft.tilt);
     const base=(ft.y-m.level)/k*cos(cam.pitch)+ft.lift;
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
   const arms=[-1,1].map(side=>{
     const near=co*side;
     const swing=-side*cos(angle0-.081)*energy;
     const width=woman?11.65:12.26;
     const root=body(28.36,width*side,-side*torque*.75);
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
     if((a.kind==='clothier'||a.kind==='elder')&&energy<.03)upper=.12,fore=1.51;
     if(a.kind==='porter'&&side===-1)upper=.07,fore=2.16;
     if(a.kind==='dealer'&&energy<.03)upper=.106,fore=1.29;
     upper=mix(upper,side===1?-1.39:.62,jump);
     fore=mix(fore,side===1?-.86:1.74,jump);
     const el=pt(root[3]+sin(upper)*15.72,root[4]-cos(upper)*15.72,side*(width+2.9+1.31*energy)+drift);
     let hand=pt(el[3]+sin(fore)*15.1,el[4]-cos(fore)*15.1,
        side*(width+2.01-(3.8+3.75*frontView)*run*Math.max(0,swing))+drift);
     if(hero&&side<0&&energy<.99&&jump<.1){
       const to=body(20.4,-5.46,9.11),t=smooth(.01,.99,energy);
       hand=hand.map((v,i)=>mix(to[i],v,t));
     }
     if(a.kind==='monk')hand=body(20.22,side*1.93,11.98);
     if((a.kind==='clothier'||a.kind==='elder')&&energy<.03)hand=body(7.4,side*6.8,10.35);
     if(a.kind==='porter'&&side===-1)hand=body(21.64,-9.75,9.28);
     if(a.kind==='dealer'&&energy<.03)hand=body(11.04,side*2.57,11.89);
     return {side,z:near,el,root,hand,front:near>.27||Math.abs(co)<=.27&&!rear};
   });
   return {a,m,C,hero,woman,old,t,phase,co,si,fwd,angle,pt,body,rear,sideView,frontView,feet,arms,
      hip,collar,neck,head,belt,energy,run,stroke,weight,torque,breathe,hips,drift};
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
     const w=S.woman?8.54:S.hero?6.596:7.469,hem=porter?.513:S.woman?.969:.933;
     // Western straight trousers, women's full black trousers, and a bare
     // lower leg under the rolled working trousers of the puller.
     if(porter){
       line(ink,9.56,s(.23),C);line(far?darkSkin[1]:darkSkin[2],8,s(.21),C);
       line(far?darkSkin[2]:darkSkin[3],3.22,s(.4,2.01),s(.98,.972));
       line(ink,2.12,s(.983,-3),s(.989,3));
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
     if(porter||S.woman)line(T[4],1.339,s(hem-.073,-w+.82),s(hem-.038,.43),s(hem-.039,w-.88));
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
     const sw=11.72-2.04*profile+(woman?-.51:0),across=13.344-3.944*profile;
     const ap=(x,y)=>point(y,x*sw);
     const long=monk||merchant;
     const bottom=monk?42.951:merchant?41.238:teacher?13.36:woman?12.253:6.328;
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
       if(hero){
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
     const a=body(.253,14.568,-5.17+S.stroke*2.39);
     const w=6.379+5.964*Math.abs(co),sign=co>=0?1:-1;
     const g=(u,v)=>shift(a,u*w*sign-.89,.54*u+v+u*S.weight*2.31);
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
     const f=S.C.facings,l=far?S.C.shade:S.C.cloth,C=S.old||S.a.kind==='porter'?darkSkin:skin;
     const up=span(root,el),down=span(el,hand),large=S.woman?1.04:1;
     const w=(S.hero?5.31:S.a.kind==='monk'?7.134:5.864)*large;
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
     const rolled=S.a.kind==='porter',end=rolled?.317:.894;
     if(rolled){
       line(ink,8.78,down(.18),hand);line(darkSkin[2],6.95,down(.199),hand);
       line(darkSkin[3],2.22,down(.41,1.82),down(.937,2.07));
     }
     const cu=S.hero?l:rolled?l:f;
     const a=end-.16;
     poly(cu[2],ink,1.111,down(a,-4.633),down(a,4.751),down(end+.042,4.24),down(end+.018,-4.102));
     line(cu[4],1.669,down(a+.07,-3.366),down(a+.089,3.747));
     if(S.hero){line(linen,1.598,down(.94,-2.91),down(.955,3.442));dot(down(.824,2.051),1.262,gold);}
     // A relaxed closed hand with the thumb following the forearm rotation.
     const d=span(el,hand);
     poly(C[1],sepia,1.44,d(.97,-2.88),d(.94,2.91),d(1.16,3.53),d(1.34,1.41),d(1.36,-2.03),d(1.17,-3.31));
     patch(C[3],d(.97,-.74),d(.978,2.19),d(1.14,2.53),d(1.26,1.46),d(1.28,-.69),d(1.11,-1.41));
     line(C[2],1.2,d(1.22,-1.83),d(1.17,.52));line(C[4],1.2,d(1.03,.86),d(1.16,1.96));
     dot(d(1.28,-1),.87,C[0]);
   }

   const views=new WeakMap();
   function face(S,cam){
     const {C,hero,a,m,head,t}=S;
     const angle=m.look+cam.yaw;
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
     c.drawImage(heads,tile*128+2,id*96+2,124,92,Math.round(-width/2+x),Math.round(-height+y),Math.round(width),Math.round(height));
     if(blink){
       for(let s of [-1,1]){
         const p=[s*5.492,-12.464];oval(p,3.773,1.923,skin[3]);
         line(sepia,1.177,shift(p,-2.56,-.095),shift(p,0,.556),shift(p,2.43,-.244));
       }
     }
     c.restore();
   }
   function paint(a,cam){
     const S=pose(a,cam),{hero,C,co,si,rear,frontView:front,energy}=S;
     c.setTransform(1,0,0,1,0,0);
     c.clearRect(0,0,W,H);
     c.lineCap='round';c.lineJoin='round';c.translate(O,BASE);
     const nearBag=hero&&(co>-.226||rear);
     const hands=S.arms.slice().sort((a,b)=>a.z-b.z);
     const legs=S.feet.slice().sort((a,b)=>a.z-b.z);
     if(hero&&!nearBag)satchel(S);
     for(const arm0 of hands)if(!arm0.front)arm(S,arm0);
     leg(S,legs[0],true);leg(S,legs[1],false);
     coat(S);
     if(nearBag)satchel(S);
     for(const arm0 of hands)if(arm0.front)arm(S,arm0);
     if(!rear&&(a.kind==='clothier'||a.kind==='elder')&&energy<.03){
       const at=S.body(6.962,0,12.223);
       const p=(x,y)=>shift(at,x,y);
       const color=a.kind==='clothier'?jade:wax;
       poly(color[2],ink,1.441,p(-9.139,-3.87),p(8.933,-4.589),p(9.649,3.868),p(-8.713,4.641));
       line(color[4],1.344,p(-8.018,-2.811),p(7.774,-3.363));
       line(boots[0],1.586,p(1.13,-4.157),p(1.6,3.14));dot(p(1.229,.328),2.184,spark);
     }
     face(S,cam);
     c.setTransform(1,0,0,1,0,0);
     return S;
   }
   return paint;
 }
 function badge(ctx,heads,kind){
   const C=catalog[kind],row=C.portrait??C.row,profile=portraits[row];
   const width=profile[3],height=profile[0],k=ctx.canvas.width*.9/Math.max(width,height);
   const w=Math.round(width*k),h=Math.round(height*k);
   ctx.imageSmoothingQuality='high';
   ctx.drawImage(heads,130,row*96+2,124,92,Math.round((ctx.canvas.width-w)/2),Math.round((ctx.canvas.height-h)/2),w,h);
 }
 return {W,H,U,O,BASE,pose,artist,badge};
})();
