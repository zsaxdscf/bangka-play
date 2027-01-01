'use strict';
// X follows the channel. The deck, its walkable strip, the two abutments
// and tap picking all share the same local banks on Z (Taipei is +Z).
const Crossing=(()=>{
 const x=11.16,near=21.6,span=15.4,count=4,far=near-count*span;
 const half=2.55,ramp=4.36,deck=.88,water=-2.53,middle=(near+far)*.5;
 const boats=[
   [-18.32,12.45,9.58,true],[20.17,7.75,8.683,true],[3.21,16.188,6.329,false],
   [-4.023,17.253,7.28,false],[-22.51,16.39,8.04,false],
   [-8.7,-30.23,8.33,true],[27.28,-19.11,7.92,true],[-.8,-9.661,6.28,false],
   [1.47,-34.243,8.4,false],[20.644,-35.623,7.89,false]
 ];
 function height(px,z){
   if(Math.abs(px-x)>half+.26)return 0;
   return deck*clamp(1-Math.max(z-near,far-z,0)/ramp,0,1);
 }
 function pick(cam,u,v){
   const {eye,f,right,up,lens}=cam;
   const dir=add(f,add(mul(right,(u*2-1)/lens[0]),mul(up,(1-v*2)/lens[1])));
   let best=Infinity,target=null;
   function hit(z0,slope,y0,lo,hi,land=false){
     const t=(y0-eye[1]+slope*(eye[2]-z0))/(dir[1]-slope*dir[2]);
     if(!(t>0&&t<best))return;
     const px=eye[0]+t*dir[0],z=eye[2]+t*dir[2];
     if(!land&&(z<lo||z>hi||Math.abs(px-x)>half+.26))return;
     if(land&&z<near&&z>far)return;
     best=t;target={x:px,z,onBridge:!land};
   }
   hit(near,0,deck,far,near);
   hit(near,-deck/ramp,deck,near,near+ramp);
   hit(far,deck/ramp,deck,far-ramp,far);
   hit(0,0,0,0,0,true);
   return target||{x:NaN,z:NaN};
 }
 function plaque(){
   const ctx=canvas2d(512,512);
   ctx.fillStyle='#494232';ctx.fillRect(0,0,512,512);
   ctx.fillStyle='#9e8c5c';ctx.fillRect(8,4,496,504);
   ctx.fillStyle='#28302d';ctx.fillRect(21,9,470,494);
   ctx.fillStyle='#f5daa0';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.scale(3,1);ctx.font='bold 137px "Noto Serif TC","Songti TC","PMingLiU",serif';
   [...'臺北橋'].forEach((c,i)=>ctx.fillText(c,85,106+i*152));
   return ctx.canvas;
 }
 function build(world,roof,poleLight,booth,basket){
   const {group,block:B,panel:P,floor,ring,pole,quad,way,pathMark,fenceOut,tree,shade,bush,bamboo,rnd:r}=world;
   const steel=0x374f51,dark=0x243537,edge=0x687b75,patina=0x485e5b,stone=[.834,.826,.755];
   const beam=(a,b,w,col=steel,n=5)=>ring(a,b,w,w,T.flat,col,n);
   // Rolled vertical-web girders with a projecting cap along each edge.
   function girder(a,b,t,h,web=steel){
     const dir=unit(sub(b,a)),side=unit(cross(dir,Y)),top=cross(side,dir);
     const at=(p,w,d)=>add(p,add(mul(side,w),mul(top,d)));
     for(const s of [-1,1]){
       const k=t*s;
       quad(at(a,k,-h),at(a,k,h),at(b,k,h),at(b,k,-h),T.flat,web,0,standardUV,mul(side,s));
       const l=h*s;
       quad(at(a,-t*1.37,l),at(b,-t*1.37,l),at(b,t*1.37,l),at(a,t*1.37,l),T.flat,s>0?edge:dark,0,standardUV,mul(top,s));
     }
   }
   group('stream');
   floor(0,water,middle,221,near-far+1.64,T.flat,white,standardUV,F.water);
   group('road');
   floor(0,-.009,far-36,179,72,T.clayCourt,[.965,.983,.892],standardUV,F.land);
   group('三重埔');
   B(0,water-.32,far-.675,179,.24-water,1.35,T.ashlar,stone,2.38);
   B(0,water-.16,far-.29,179,.523,.88,T.stone,[.53,.605,.573],1.97);
   // The willow line and a sloping bank break up the long stone revetment.
   for(let j=-15;j<=14;j++){
     const a=j*5.67;
     if(Math.abs(a-x)<5.98)continue;
     const z=far+r(.18,1.063);
     for(let i=-2;i<=2;i++){
       const b=a+i*1.12;
       const rock=r(.46,1.048);
       B(b,water-.115,z,1.158,rock,1.05,T.stone,[.651,.709,.628]);
       if(i%2===0)bush(b,far+.077,r(.688,1.261),r(-.467,.019));
     }
     B(a,-.43,far-.11,5.674,.276,.441,T.stone,[.875,.846,.773],2.46);
   }
   for(const s of [-1,1]){
     for(let j=0;j<13;j++){
       const k=74+j*2.58,reach=1+j*j*.143;
       B(s*k,water-.122,far+reach*.5-1.26,3.14,.13-water,reach+2.13,T.stone,[.729,.772,.661],2.31);
       bush(s*k,far+reach-1,r(3.12,5.761),-.43);
       if(j%3===0)tree(s*k,far+reach-2.56,r(4.92,8.31),0);
     }
   }
   // The promenade turns at a landing with low shop houses and a bamboo grove.
   way(x-12.6,x+12.6,far-12.7,far-ramp-.14,false);
   pathMark(x-13.42,x+13.47,far-11.76,far-5.04);
   pathMark(x-2.88,x+2.88,far-22,far,.3,true);
   for(let i=-14;i<=11;i++){
     const a=x+i*5.8;
     if(i)tree(a+r(-1.74,1.81),far-r(19,26),r(4.77,11.2),0);
     else{
       B(a,.01,far-26.63,7.81,3.11,4.2,T.brick,[.929,.819,.763],1.88);
       P(a,.05,far-24.49,7.18,2.94,T.boards,[.935,.816,.737]);
       roof(a,far-26.63,8.14,5.68,3.065,1.215,{rank:0,sweep:.11});
       bush(a-2.21,far-22.09,2.371);bamboo(a+2.14,far-22.83,5.31);
     }
     if(Math.abs(i)>2){
       if(i%3)tree(a,far-r(3.41,10.7),r(4.12,8.04),0);
       else{
         B(a,-.014,far-6.31,7.83,3.61,5.14,T.brick,[.945,.836,.736],1.96);
         P(a,.073,far-3.727,7.21,3.27,T.doors);
         roof(a,far-6.25,8.36,6.02,3.5,1.62,{rank:0,sweep:.173});
       }
       bush(a,far-r(1,2.2),r(2.36,4.63));
     }
   }
   for(const s of [-1,1]){
     for(let j=0;j<3;j++){
       const a=x+s*(5.93+j*6.54),z=far-16.62-j*.19,h=r(3.16,4.11);
       B(a,-.09,z,6.28,h+.09,5.72,T.brick,[.92,.812,.724],1.763);
       P(a,.07,z+2.88,5.68,h-.3,j===1?T.boards:T.doors,[1.16,1.04,.92]);
       B(a,0,z+2.94,6.27,.18,.79,T.ashlar,stone,1.6);
       for(const k of [-1,1])pole(a+k*2.76,0,z+3.71,h-.16,.093,T.wood,[.742,.618,.551]);
       roof(a,z+.28,6.49,7.93,h-.12,1.413,{rank:0,sweep:.12});
       shade(a,z+3,5.82,2.61);
     }
     for(let j=0;j<3;j++){
       const a=x+s*(4.61+j*4.45);
       if(j===2)tree(a,far-2.56,r(4.55,6.37),0);
       if(j)bamboo(a+s*1.96,far-2.79,4.28);
       for(let k=0;k<4;k++)bush(a+s*(k-.66),far-r(1.6,3.53),r(.85,1.69),0,k===2?T.flowers:T.fern);
     }
     poleLight(x+s*10.56,far-4.07,true);
     poleLight(x+s*3.1,far-12.956,true);
   }
   booth(x-5.97,far-12.97,[.659,.337,.257],6,T.wares);
   for(let i=0;i<6;i++)basket(x+4.22+i*.753,far-13.34,.39+.14*(i%2));
   for(const s of [-1,1]){
     const a=x+s*2.61;
     bamboo(a,far-16.84,4.38);bush(a,far-15.62,1.23);
     for(let j=0;j<4;j++){
       B(a+s*.22,0,far-17.64-1.38*j,.133,1.75,.123,T.wood,[.993,.927,.721]);
       for(const y of [.41,.77,1.46])beam([a+s*.22,y,far-17.64-1.38*j],[a+s*.22,y,far-19.04-1.38*j],.051,0x755533);
     }
   }
   // Approach grades clear the quay's continuous east-west fighting lane.
   way(x-half,x+half,far-6.3,near+6.3,false);
   group('橋臺');
   for(const side of [-1,1]){
     const z0=side>0?near:far,z1=z0+side*ramp;
     const raised=(a,b,y,id,col,rep=1)=>{
       const p=[x+a,deck+y,z0],q=[x+b,deck+y,z0],u=[x+a,.008+y,z1],v=[x+b,.008+y,z1];
       quad(...(side>0?[u,v,q,p]:[p,q,v,u]),id,col,0,uvBox(0,0,(b-a)/rep,ramp/rep));
     };
     raised(-2.8,2.8,0,T.clayCourt,[.877,.908,.954],3.92);
     B(x,water-.1,z0+side*.36,6.08,deck-.12-water,.83,T.ashlar,stone,1.635);
     B(x,deck-.33,z0-side*.014,6.34,.28,.41,T.stone,white,1.71);
     for(const s of [-1,1]){
       const a=x+s*2.78;
       fenceOut(a-.265,a+.265,Math.min(z0,z1)+.071,Math.max(z0,z1)-.071);
       quad([a,-.04,z1],[a,-.04,z0],[a,deck,z0],[a,.008,z1],T.ashlar,stone,0,uvBox(0,0,2,.57));
       raised(Math.min(s*1.78,s*2.78),Math.max(s*1.78,s*2.78),.014,T.wood,[.925,.874,.821],1.12);
       for(let j=0;j<6;j++){
         const t=j/5,y=mix(deck,0,t);
         B(a,y,mix(z0,z1,t),.213,.877,.173,T.flat,steel);
       }
       for(const h of [.13,.54,.89])beam([a,deck+h,z0],[a,h,z1],h>.6?.071:.048,patina);
       const p=z0+side*.31;
       B(a,deck-.42,p,.883,.665,.886,T.ashlar,stone);
       B(a,deck+.22,p,.729,1.49,.731,T.stone,white);
       B(a,deck+1.7,p,.867,.15,.83,T.ashlar,white);
       B(a,deck+1.85,p,.737,.11,.718,T.flat,patina);
       P(a,deck+.34,p+side*.375,.363,1.25,58,white,0,standardUV,side>0?0:PI);
       pole(a,deck+1.96,p,.24,.146,T.flat,dark);
       ring([a,deck+2.19,p],[a,deck+2.48,p],.149,.284,T.flat,0xf8e9bd,10);
       ring([a,deck+2.48,p],[a,deck+2.69,p],.284,.12,T.flat,0xf8e9bd,10,true);
       pole(a,deck+2.69,p,.065,.15,T.flat,steel);
       world.lightSpots.push({x:a,y:deck+2.44,z:p});
     }
   }
   // Individual cutwaters at the joints. Two masonry drums sit on a shared footing.
   for(let i=1;i<count;i++){
     const z=near-i*span;
     B(x,water-.13,z,6.461,.47,1.478,T.ashlar,[.62,.647,.584],1.854);
     for(const s of [-1,1]){
       const a=x+s*2.3;
       pole(a,water-.08,z,.526,1.084,T.stone,[.643,.688,.618],12);
       ring([a,water+.34,z],[a,deck-.991,z],.931,.752,T.ashlar,stone,12,false,3);
       pole(a,deck-1.083,z,.344,.955,T.stone,white,12);
       B(a,deck-.761,z,1.479,.333,1.343,T.flat,dark);
     }
     B(x,deck-1.094,z,4.673,.347,1.664,T.stone,white,1.39);
   }
   B(x,deck-.36,middle,5.66,.328,span*count,T.flat,dark);
   floor(x,deck,middle,3.59,span*count,T.clayCourt,[.865,.886,.941],uvBox(0,0,.924,14.42));
   for(const s of [-1,1]){
     B(x+s*2.271,deck-.061,middle,.999,.075,span*count,T.wood,[.934,.885,.823],1.12);
     B(x+s*.796,deck-.042,middle,.126,.047,span*count,T.clayCourt,[.665,.697,.731],2.3);
     B(x+s*1.788,deck-.044,middle,.085,.078,span*count,T.flat,patina);
     B(x+s*2.734,deck-.49,middle,.306,.643,span*count,T.flat,steel);
     for(const h of [-.478,.075,.973])B(x+s*2.734,deck+h,middle,h<.5?.411:.153,.087,span*count,T.flat,h<0?dark:edge);
     for(const h of [.254,.88])B(x+s*2.673,deck+h,middle,.063,.041,span*count,T.flat,patina);
   }
   // Keep the low handrail continuous even when looking through the steelwork.
   for(let j=0;j<count*8;j++){
     const z=near-j*span/8;
     for(const s of [-1,1]){
       const a=x+s*2.733;
       B(a,deck+.077,z,.142,.994,.154,T.flat,steel);
       for(let k=1;k<5;k++)B(a,deck+.27,z-span*k/40,.036,.627,.034,T.flat,patina);
     }
   }
   // Polygonal upper chords: deeper over midspan, paired inclined end posts.
   const rise=[.106,3.23,3.84,4.185,4.3,4.185,3.84,3.23,.106];
   for(let i=0;i<count;i++){
     const Z=j=>near-(i+j/8)*span;
     const top=(s,j)=>[x+s*2.733,deck+rise[j],Z(j)];
     group('桁架');
     for(let j=0;j<8;j++){
       const z=Z(j);
       B(x,deck-.442,z,5.69,.217,.148,T.flat,steel);
       if(j===0&&i>0)B(x,deck-.02,z,5.46,.044,.103,T.flat,patina);
       for(const s of [-1,1]){
         const a=x+s*2.733;
         girder(top(s,j),top(s,j+1),.122,.148);
         if(!j)continue;
         const h=rise[j];
         B(a,deck+.08,z,.149,h-.09,.146,T.flat,steel);
         for(const k of [-1,1])B(a+k*.077,deck+.136,z,.026,h-.191,.207,T.flat,k===s?patina:edge);
         B(a,deck+.078,z,.296,.398,.424,T.flat,steel);
         B(a,deck+h-.259,z,.298,.337,.443,T.flat,patina);
         for(const k of [-1,1]){
           B(a-s*.157,deck+.31,z+.114*k,.034,.051,.051,T.flat,edge);
           B(a+s*.157,deck+h-.194,z+.138*k,.034,.053,.053,T.flat,edge);
         }
         if(j<7){
           const k=j<4?j:j+1;
           for(const d of [-1,1]){
             const u=a+d*.069;
             beam([u,deck+.133,Z(j<4?j+1:j)],[u,deck+rise[k],Z(k)],.043,steel,4);
           }
         }
       }
     }
     for(let j=1;j<=7;j++){
       group('橋頂').panelIndex=(i*8+j)*2;
       const y=deck+rise[j],z=Z(j),portal=j===7||j===1;
       girder(top(-1,j),top(1,j),.094,portal?.146:.079);
       if(portal)B(x,y-.301,z,5.25,.056,.132,T.flat,patina);
       for(const s of [-1,1]){
         beam([x+s*2.732,y-(portal?.84:.617),z],[x+s*1.926,y-.076,z],.067,steel);
       }
       if(j<7){
         group('橋頂').panelIndex=(i*8+j)*2+1;
         for(const s of [-1,1])beam(top(s,j),top(-s,j+1),.055,patina,4);
       }
     }
   }
 }
 return {x,near,far,middle,half,ramp,deck,water,span,boats,active:false,height,pick,build,plaque};
})();
