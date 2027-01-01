'use strict';
// Pixel actors share the sun with the environment. Ground contact and silhouette
// shadows are reprojected from the same animation cell as the actor.
function actor(kind,x,z,face='right',h=1.53){
 return WalkRig.make({kind,x,z,face,h,y:heightAt(x,z),action:'idle',walk:0,time:0,phase:0,lift:0});
}
const START={x:-1.85,z:29.75};
const hero=actor('hero',START.x,START.z,'right',1.736);
const partner=actor('mei',11.2,26.74,'downLeft',1.681);
const vendor=actor('elder',-8.84,26.49,'downRight',1.577);
const teacher=actor('boxer',5.61,39.48,'left',1.708);
const residents=[partner,vendor,teacher,actor('porter',15.4,26.86,'downLeft',1.61),
 actor('monk',-2.21,-7.963,'downRight',1.635),actor('clothier',4.633,-40.897,'downLeft',1.594)];
// The older walking route meets four neighbours away from the combat lane.
const guides=[actor('teacher',3.28,39.91,'upRight',1.58),vendor,
 actor('porter',9.43,26.02,'downRight',1.674),actor('dealer',16.15,17.041,'downRight',1.717),
 residents[4],residents[5],actor('boxer',-16.03,16.675,'downLeft',1.637)];
residents.push(guides[0],guides[2],guides[3],guides[6]);
const walkers=[
 {who:actor('dealer',-3.89,20.67,'right',1.64),route:[[-3.89,20.67],[14.93,19.218],[14.977,21.673],[-13.57,21.729]],next:1,idle:.1},
 {who:actor('teacher',7.542,18.674,'left',1.55),route:[[7.542,18.674],[-12.88,18.294],[-11.506,19.746],[12.46,19.621]],next:1,idle:.45},
 {who:actor('porter',17.072,9.519,'down',1.605),route:[[17.072,9.519],[17.556,18.991],[17.456,21.938],[2.667,22.386],[17.686,21.949],[17.551,17.26]],next:1,idle:.379},
 {who:actor('elder',6.014,-3.427,'left',1.494),route:[[6.014,-3.427],[-13.248,-3.537],[-13.877,-40.539],[12.831,-41.497],[13.329,-5.741]],next:1,idle:.574},
 {who:actor('teacher',13.081,-25.68,'down',1.592),route:[[13.081,-25.68],[13.467,-1.289],[-12.36,-1.221],[-12.988,-39.836],[13.207,-39.242]],next:1,idle:.897},
 {who:actor('dealer',-7.097,-6.578,'down',1.698),route:[[-7.097,-6.578],[-7.236,3.724],[-7.04,-4.939],[8.913,-6.845],[10.93,-3.376],[-6.261,-3.652]],next:1,idle:1.7}
];
const citizens=walkers.map(v=>v.who);
const allCast=[...residents,...citizens,hero];
const extras=allCast.slice();
const enemies=[],windTrail=[],items=[],shots=[],flashes=[],drops=[];
const game={
 phase:0,mode:'play',started:false,pause:false,muted:false,reduced:false,paths:null,dash:0,
 party:false,coins:0,damage:0,maxBonus:0,rank:0,route:[],goal:null,special:0,round:1,
 combo:0,best:0,countdown:0,hurt:0,hitstop:0,shake:0,slow:0,finish:0,
 toast:'',toastClock:0,banner:'',bannerClock:0,elapsed:0,falls:0,wins:0,
 voice:null,textTime:0,battle:false,shop:null,hold:0,input:null,target:null,
 hpLoss:0,thrown:0,parries:0,auto:false
};
const byId=id=>document.getElementById(id),stage=byId('stage');
const sound=(...args)=>streetAudio.play(...args);
const reduced=()=>game.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
function notice(s,time=2.25){game.toast=s;game.toastClock=time;}
function announce(s,time=1.45){game.banner=s;game.bannerClock=time;}
function say(a,line,t=2.5){game.voice={a,line};game.textTime=t;}
function place(a,x,z,face){
 a.x=x;a.z=z;a.y=heightAt(x,z);a.lift=0;
 if(face)a.face=face;WalkRig.make(a);
}
function equip(a,name,team,hp){
 Object.assign(a,{name,team,hp,max:hp,act:null,daze:0,down:0,gone:false,blink:0,iTime:0,
 vx:0,vz:0,pushX:0,pushZ:0,guard:0,rest:0,delay:0,chain:0,comboAt:-5,hold:null,
 tumble:0,fallSign:1,knocked:false,flat:0,stun:0,ready:0,combat:0,hot:0,block:0,rotation:0,gripped:false,charge:0,
 respawn:0,aim:0,rage:false,modeAge:0,evade:0,think:0,turnWait:0,travel:[],seeking:0,stance:0});
 return a;
}
equip(hero,'阿泉',1,100);equip(partner,'阿桂',1,86);
vendor.name='阿春婆';teacher.name='瑞松師兄';

let seconds=0;
const camera={x:0,z:21.25,y:3.599,pitch:.15,yaw:0,distance:29.4,zoom:.57,aspect:16/9,aperture:1,sight:1,focus:0};
function getLens(){

 const cam=cameraBasis(camera.x+(camera.jx||0),camera.z+(camera.jz||0),camera.yaw,camera.pitch,camera.distance,camera.aspect,camera.zoom,camera.y);
 cam.sight=camera.sight;cam.focus=cam.project([hero.x,hero.y,hero.z]).d+camera.focus;
 return cam;
}
const seeds=rng(7622);
const leaves=Array.from({length:138},()=>[seeds(),seeds(),seeds(),seeds()]);
function drawLife(cam,people,under,mist,uvFor){
 const groundAt=cam.framed&&!cam.ward?Stairs.at:heightAt;
 function card(m,at,w,h,C,what,uv=standardUV,rotation=0){
    const hor=add(mul(cam.right,cos(rotation)*w),mul(cam.up,sin(rotation)*w));
    const ver=add(mul(cam.up,cos(rotation)*h),mul(cam.right,-sin(rotation)*h));
    const a=sub(at,mul(hor,.5)),b=add(at,mul(hor,.5));
    m.quad(a,b,add(b,ver),add(a,ver),T.flat,C,what,uv);
 }
 function disc(at,w,d,k,type=F.shadow){
  const u=[w*.5,0,0],v=[0,0,d*.5];
  const a=add(sub(at,u),v),b=add(add(at,u),v);
  under.quad(a,b,sub(b,mul(v,2)),sub(a,mul(v,2)),T.flat,[k,0,0],type);
 }

 function draw(a,isEcho=false){
   if(a.gone)return;
   const m=a.motion,h=a.h,x=a.x,z=a.z;
   const anchor=[x,m.level+.008,z],p=cam.project(anchor);
   if(cam.framed&&(p.v>.986||p.u<.018||p.u>.982||p.v<h*cam.lens[1]*.52/p.d+.011))return;
   if(p.u<-.19||p.u>1.18||p.v>1.46||p.v<-.18||p.d<2.6)return;
   const uv=uvFor(a,cam);
   const {W,H,U,O,BASE}=Costume;
   // Project the sprite about its ground pivot. Keep its near toe visible below
   // the root by moving the card along its view ray at constant projected size.
   const push=a.seated?.046:cam.framed?.176:.524,scale=(p.d-push)/p.d;
   const pose=blend(cam.eye,anchor,scale),up=cam.up;
   const bottom=(H-BASE)*h/U,top=BASE*h/U;
   const base=add(pose,mul(up,scale*(a.lift-bottom)));
   if(isEcho){
     card(mist,base,W*h/U*scale,H*h/U*scale,[a.life*2.37,0,0],F.trail,uv);
     return;
   }
   card(people,base,W*h/U*scale,H*h/U*scale,a.blink>0?[1.85,1.56,1.33]:a===hero?[1.11,1.08,1.06]:a.team?[1.056,1.025,1]:[.942,.918,.878],F.person,uv);
   if(a.gripped)return;
   const ground=groundAt(x,z)+.024;
   const stretch=cam.indoor?[.38,0,.23]:cam.castDirection||[-.764,0,-.792],s=[x,ground,z],width=mul(cam.right,h*O/U);
   const begin=add(s,mul(stretch,a.lift-bottom)),end=add(s,mul(stretch,a.lift+top));
   under.quad(sub(begin,width),add(begin,width),add(end,width),sub(end,width),T.flat,[.93,0,0],F.cast,uv);
   disc(s,a.flat>0?1.67:1.02,.58,Math.max(.055,.4-a.lift*.22));
   if(a.flat>.25)return;
   for(const sole of m.feet){
     const pos=[sole.x,groundAt(sole.x,sole.z)+.018,sole.z];
     const spread=Math.abs(cos(sole.angle));
     const contact=sole.weight*Math.max(0,1-a.lift*5);
     disc(pos,.226+spread*.22,.35-spread*.12,.2*(1-m.dash)+contact*.63);
   }
 }
 if(cam.indoor){
   for(const a of cam.visitors||[])draw(a);
   return;
 }
 if(cam.riverView)return;
 const temple=cam.framed?!cam.ward:!game.zone;
 if(temple&&(cam.cinema||game.evening<.63))sparrows.drawBirds(people,disc,cam);
 if(cam.riverView||!temple&&game.zone===5){
   for(const [x,z,length,sail] of Crossing.boats){
     const pos=[x,Crossing.water+.032,z];
     if(dot(sub(pos,cam.eye),cam.f)<-length*.5)continue;
     disc(pos,length*1.37,4.12,.79);
     disc(pos,length*1.24,3.077,.49);
     disc(pos,length*1.162,2.86,.155,F.wake);
     if(sail){
       // The visible part of a sail's reflection stretches toward the eye.
       const offset=mul(sub(cam.eye,pos),2.2/(cam.eye[1]-pos[1]+2.2));
       for(let k=1;k<=4;k++){
         const u=k*.283;
         disc([x+offset[0]*u+.47,pos[1],z+offset[2]*u],length*.714,2.42,.098);
       }
     }
   }
 }
 for(const a of cam.cinema?Opening.actors():cam.ward?World.locals():cam.framed&&game.zone?[...residents,...citizens]:allCast){
   if(a.offDuty&&!cam.cinema&&(!cam.framed||cam.ward))continue;
   if(game.battle&&a.spectator)continue;
   if(game.battle&&!cam.framed&&(a===guides[0]||a===guides[2]))continue;
   if(!cam.framed||!a.team)draw(a);
   if(cam.cinema&&a.pulling)StreetProps.cart(people,disc,a);
 }
 if(!cam.framed){
   if(!cam.cinema)StreetProps.draw(people,disc,cam);
   if(game.race&&!game.race.date)StreetProps.cart(people,disc);
   else if(game.zone&&!game.battle)for(const w of World.walkers()){
     if(w.who.offDuty||!w.loop||w.idle>0)continue;
     const at=cam.project([w.who.x-1.4,.95,w.who.z]);
     if(at.d>2.1&&at.u>-.23&&at.u<1.24)StreetProps.cart(people,disc,w.who);
   }
   for(const a of windTrail)draw(a,true);
 }
 for(const p of temple?Village.lightSpots:(cam.riverView||district).lamps){
    if(p.business&&!Almanac.shop())continue;
    const loc=[p.x,p.y,p.z+.23];if(dot(sub(loc,cam.eye),cam.f)<0)continue;
    const halo=cam.framed?0:(cam.dusk||0);
    card(mist,add(loc,[0,-.59-.51*halo,0]),1.22+1.07*halo,1.19+1.02*halo,[1,.42,.07],F.glow);
 }
 // Incense curls rise from the burner and drift with the southern breeze.
 if(temple)for(let i=0;i<34;i++){
   const t=(seconds*.254+i/34)%1,w=.117+.45*t;
   const x=t*.29+sin(t*9+seconds*1.67)*(.034+t*.11);
   card(mist,[x,3.339+t*1.98,-12.66-w*.2],w,w*1.4,[.16*(1-t),0,0],F.mist);
 }
 // Occasional floating petals and small highlights in the sun.
 if(game.zone===2&&(!cam.framed||cam.ward))for(let i=0;i<23;i++){
   const t=(seconds*.212+i/23)%1,w=.084+t*.337;
   const x=t*.538+sin(t*7+seconds*1.8)*(.04+t*.17);
   card(mist,[x,2.269+t*1.72,22.54-t*.19],w,w*1.61,[.211*(1-t),0,0],F.mist);
 }
 for(const [a,b,s,c] of leaves){
   const t=seconds*(.17+c*.088)+s*15;
   const x=cam.x+((a*35+seconds*(.12+c*.22)-cam.x+1050)%35)-17.5;
   const z=cam.z+((b*25-cam.z+750)%25)-12.5;
   const y=.12+3.72*(1-(t%1));
   const size=.016+.036*s;
   if(!cam.cinema&&cam.dusk>.6){
     if(c<.7||game.zone===7||game.zone===3)continue;
     const wink=Math.max(0,sin(t*4.35+c*5)),fire=.057+.059*wink;
     card(mist,[x+sin(t*3)*.66,.61+1.07*c+.33*sin(t*5),z],fire,fire,[.51*wink,.87*wink,.34*wink],F.pollen);
   }else if(c>.82){
     card(mist,[x+sin(t*9)*.49,y,z],size*1.65,size*.7,[1,.88,.56],F.pollen,standardUV,t*4.5);
   }else if(sin(t*7)>-.66){
     card(mist,[x+.21*sin(t*6),y,z],size,size,[.71+.27*s,.68+.24*s,.34+.26*s],F.pollen);
   }
 }
 if(typeof drawHighlight==='function')drawHighlight(card,disc,mist,cam);
}
