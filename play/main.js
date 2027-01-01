'use strict';
let gpu=null,sourceArt=null,district=null;
let lastTime=0,dirty=true,loopId=0,rough=0,tickCount=0,quality=1,checkAt=0,restored=0;
const readiness=byId('intro'),motionLimit=matchMedia('(prefers-reduced-motion: reduce)');
let remainder=0,birdsIn=4.32;
const stepSize=1/90;
function advanceActors(dt){
 sparrows.advanceBirds(dt);
 for(let a of allCast)a.time+=dt;
 for(const r of World.locals())if(r!==partner||!game.party&&!game.race?.date&&!Morning.escorting())Routines.motion(r,dt);
 for(const a of Morning.extras())WalkRig.update(a,0,0,dt);
 for(const r of Routines.guests())Routines.motion(r,dt);
 for(const w of World.walkers()){
   const a=w.who,p=w.route[w.next];
   if(a.offDuty)continue;
   const dx=p[0]-a.x,dz=p[1]-a.z,d=Math.hypot(dx,dz);
   if(w.loop&&d<.2){
     place(a,-26.45,a.z,'right');w.speed=0;w.idle=4.9;continue;
   }
   if(w.idle>0||d<.041){
     if(w.idle>0)w.idle-=dt;
     else{w.idle=1.42+Math.random()*2.36;w.next=(w.next+1)%w.route.length;}
     w.speed=0;WalkRig.update(a,0,0,dt);continue;
   }
   if(dist(a,hero)<(w.loop?1.42:.9)&&dx*(hero.x-a.x)+dz*(hero.z-a.z)>0){
     w.speed=0;WalkRig.update(a,0,0,dt);continue;
   }
   w.speed=Math.min((w.speed||0)+5*dt,w.loop?2.43:a.kind==='boxer'?1.16:.88,Math.sqrt(d*7));
   const travel=Math.min(d,dt*w.speed);
   const sx=travel*dx/d,sz=travel*dz/d;
   a.x+=sx;a.z+=sz;a.y=heightAt(a.x,a.z);
   if(a.pulling)streetAudio.wheel(a,a.x-sx);
   WalkRig.update(a,sx,sz,dt);
 }
 for(let i=windTrail.length-1;i>=0;i--){
   windTrail[i].life-=dt;if(windTrail[i].life<=0)windTrail.splice(i,1);
 }
 if(game.started&&game.evening<.6&&seconds>birdsIn){sound('bird');birdsIn=seconds+5+Math.random()*9;}
}
// Frame the three halls from the south road. Keep a steady centre while the
// fighters trade places, then follow them before they reach the touch controls.
function templeView(){
 // The opening includes the palms and both towers. Once moving, widen the
 // field of view from a closer position to keep the fighters easy to read.
 const opening=game.phase===0&&!game.started;
 const x=hero.x-clamp(hero.x,-4.4,2.9),z=hero.z-(opening?6.24:4.25);
 const distance=opening?24.34:16.5,pitch=opening?.106:.075,y=opening?3.3:3.06;
 // Fit the tips of the swallowtail ridge and both outer eaves. Use the
 // tighter bound so a wide phone leaves sky beneath the quest banner and
 // a tablet still shows both side halls.
 const frame=cameraBasis(x,z,0,pitch,distance,camera.aspect,1,y);
 const crown=frame.project([0,13.05,8.17]);
 const eave=frame.project([x>0?-23.55:23.55,6.1,15]);
 const zoom=Math.min(.77,.33/(.5-crown.v),.477/Math.abs(eave.u-.5));
 return {x,z,y,pitch,distance,zoom};
}
// A separate lens for the paused view. Neither the player's position nor
// the live follow camera needs to move, even when visiting from West Street.
function templePortrait(){
 const aspect=camera.aspect;
 const cam=cameraBasis(0,21.34,0,.135,29.331,aspect,Math.min(.612,.307*aspect),3.552);
 cam.framed=true;
 cam.sight=1;
 cam.focus=cam.project([0,0,17.04]).d;
 return cam;
}
// Widen separately in the courtyard. The outer gate lies behind the camera
// here, so the main roof, forecourt and moon terrace can share the frame.
function hallView(){
 const x=hero.x-clamp(hero.x,-2.86,2.86);
 const z=hero.z-4.42,y=hero.motion.level+5.17,distance=18.86,pitch=.112;
 const frame=cameraBasis(x,z,0,pitch,distance,camera.aspect,1,y);
 const crest=frame.project([0,13.49,-17.29]),foot=frame.project([hero.x,hero.y,hero.z]);
 const edge=frame.project([x>0?-12.22:12.22,8.65,-14.45]);
 const zoom=Math.min(.66,.295/(.5-crest.v),.358/(foot.v-.5),.47/Math.abs(edge.u-.5));
 return {x,z,y,pitch,distance,zoom};
}
// Frame the group, not just the nearest opponent. Downed fighters and an
// airborne throw stay in the shot. Shortening the view is deliberately slower
// than widening it when someone is knocked away.
function fightView(width){
 const cast=[hero];
 if(game.party&&partner.hp>0)cast.push(partner);
 for(const e of enemies)if(!e.gone&&!e.gripped&&(e.hp>0||game.finish>0))cast.push(e);
 for(const s of shots)cast.push(s);
 let left=hero.x,right=left,far=hero.z,near=far;
 for(const a of cast){
   left=Math.min(left,a.x);right=Math.max(right,a.x);
   far=Math.min(far,a.z);near=Math.max(near,a.z);
 }
 // A longer lens keeps a fighter on the far side of a broad group legible.
 // Move the action a little left and up, away from the touch buttons.
 const spread=smooth(4,9,right-left);
 const center=mix(hero.x,(left+right)*.5,.87+.13*spread)+.23*spread;
 const z=mix(hero.z,(far+near)*.5,.94)-.58+.52*spread;
 const y=hero.motion.level+.78-.236*spread;
 const pitch=(hero.z>36?.354:.302)-.034*spread,distance=16.28+8.72*spread;
 const frame=cameraBasis(center,z,0,pitch,distance,camera.aspect,1,y);
 let fit=1.91*width;
 const bounds=[];
 for(const a of cast){
   const foot=frame.project([a.x,hero.y,a.z]);
   const head=frame.project([a.x,hero.y+(a.h||2.2),a.z]);
   const span=2*foot.d/frame.lens[0];
   const pad=.409-.068*smooth(.53,.64,foot.v);
   const leftHUD=clamp(.5-(game.party?218:190)*layout.r/layout.w,.23,.365);
   const l=mix(pad,leftHUD,smooth(.064,.107,.5-head.v));
   const r=.384-.134*smooth(.516,.614,foot.v);
   bounds.push({x:a.x,l:l*span,r:r*span});
   fit=Math.min(fit,.328/(.019+Math.max(0,foot.v-.5)),.307/(.019+Math.max(0,.5-head.v)));
 }
 // Slide the centre into the shared safe area before reducing the zoom.
 // This also covers opponents on opposite corners of a narrow screen.
 for(const a of bounds)for(const b of bounds){
   if(a.x<b.x)fit=Math.min(fit,(a.l+b.r)/(b.x-a.x));
 }
 let lo=-Infinity,hi=Infinity;
 for(const a of bounds){
   lo=Math.max(lo,a.x-a.r/fit);hi=Math.min(hi,a.x+a.l/fit);
 }
 return {x:clamp(center,lo,hi),z,y,pitch,distance,zoom:fit};
}
// The conversation takes the upper part of the screen. Turn onto the
// nearest side of the line between speakers instead of stacking their sprites.
// No movement, route or time in the story advances during these close-ups.
function conversationView(){
 const guest=game.mode==='shop'?game.shop?.a:
   game.speakingTo||(game.phase===1?partner:game.phase===6?residents[3]:null);
 const nearby=a=>a&&a!==hero&&a.motion&&allCast.includes(a)&&dist(a,hero)<3.5;
 const other=nearby(guest)?guest:nearby(Interface.speaker())?Interface.speaker():
    game.party&&nearby(partner)?partner:null;
 const dx=other?other.x-hero.x:0,dz=other?other.z-hero.z:0;
 const d=Math.hypot(dx,dz);
 const bearing=d>.24?Math.atan2(-dz,dx):0;
 const side=absSide(bearing);
 const yaw=clamp(side*.79,-1.015,1.015);
 function absSide(v){return v>PI/2?v-PI:v<-PI/2?v+PI:v;}
 const lower=other?Math.min(hero.motion.level,other.motion.level):hero.motion.level;
 const dh=other?Math.abs(hero.motion.level-other.motion.level):0;
 const zoom=clamp(2.815-.17*Math.max(0,d-1.57)-.57*dh,2.22,2.815);
 return {other,x:hero.x+dx*.5,z:hero.z+dz*.5,y:lower-.064,yaw,zoom};
}
function settleConversation(view,dt){
 const who=view.other;
 if(!who||game.battle||dt<=0)return;
 const step=Math.min(.085,dt),face=Math.atan2(who.z-hero.z,who.x-hero.x);
 for(const a of [hero,who]){
   a.aim=face+(a===hero?0:PI);
   a.time+=step;
   WalkRig.update(a,0,0,step,false,a.aim);
 }
}
function updateLens(dt,immediate=false){
 const track=(v,w,k=7.8)=>immediate?w:mix(v,w,1-Math.exp(-dt*k));
 // Wait for the player's first input at the gate. Hold through the final
 // impact, then pull out as the coins fall. Waves form one encounter.
 const active=game.battle&&game.started&&(!game.finish||game.finish>.89||!hero.hp||game.phase===8);
 if(active!==camera.fighting){
   if(active)camera.beforeFight=camera.panorama;
   controls.setPanorama(active?false:camera.beforeFight);
   camera.fighting=active;
 }
 const actorZ=hero.z;
 const street=actorZ>24.37,atPark=actorZ>36;
 const close=game.mode==='talk'||game.mode==='shop';
 const width=clamp(camera.aspect/1.83,.741,1.042);
 const pair=close?conversationView():null;
 if(pair)settleConversation(pair,dt);
 const zoom=close?pair.zoom:street?.99:.964;
 const away=!!game.zone;
 const approach=away?0:smooth(19,25.6,actorZ)*(1-smooth(34.5,39,actorZ))*(1-smooth(7,14,Math.abs(hero.x)));
 const hall=smooth(-13,-8.15,actorZ)*(1-smooth(-1.38,3.38,actorZ))*(1-smooth(6.38,12.4,Math.abs(hero.x)));
 const manual=game.roam&&!close&&!game.race;
 const scale=manual?camera.scale:1;
 const spin=manual?smooth(.04,.85,1-cos(camera.look)):0;
 camera.atTemple=away||Math.max(hall,approach)>.4;
 const wide=camera.panorama&&!close?(away?1:Math.max(hall,approach))*(1-spin)*(1-smooth(1.02,1.57,scale)):0;
 const view=wide?(away?World.lens():hall?hallView():templeView()):null;
 const fight=!close&&(active||Guide.waiting()&&!camera.panorama)&&wide<1?fightView(width):null;

 const amplitude=game.reduced||motionLimit.matches?0:Math.min(.061,game.shake*.513);
 const dx=sin(seconds*272)*amplitude,dz=cos(seconds*216)*amplitude;
 const aim=(key,near,speed)=>{
   const focus=fight?fight[key]:near;
   return track(camera[key],wide?mix(focus,view[key],wide):focus,wide?5.4:fight?10.2:speed);
 };
 const yaw=pair?pair.yaw:manual?camera.look:0;
 camera.yaw=WalkRig.wrap(track(camera.yaw,camera.yaw+WalkRig.wrap(yaw-camera.yaw),pair?7.85:14.6));
 const gate=manual&&!away?smooth(1,5,actorZ)*(1-smooth(14.27,19.1,actorZ)):0;
 const off=(atPark?1.18:street?1.02:1.79)/scale;
 const chase=game.race&&!game.race.date?clamp((game.race.target.x-hero.x)*.41,.78,4.03):0;
 camera.x=aim('x',pair?pair.x:hero.x+hero.vx*.132+chase-sin(camera.yaw)*off,7.47);
 camera.z=aim('z',pair?pair.z:hero.z-cos(camera.yaw)*off+clamp(hero.vz*.113,-.3,.4),7.28);
 camera.y=aim('y',pair?pair.y:hero.motion.level+(street?.713:.485),8.4);
 camera.pitch=aim('pitch',close?.183:atPark?.358:street?(game.phase===0?.271:.325):.568+gate*.212+.061*spin,4.6);
 camera.distance=aim('distance',close?10.76:street?14.16:16.57,4.45);
 const target=scale*mix(fight?fight.zoom:zoom*width,view?.zoom||0,wide);
 const speed=fight&&target<camera.zoom?15:10.6;
 camera.optic=track(camera.optic??target,target,speed);
 camera.zoom=track(camera.zoom,camera.optic,speed);
 camera.sight=track(camera.sight,mix(street?.38:.1,1,wide));
 camera.focus=track(camera.focus,mix(close?.04:street?1.03:.45,hall?5.9:9.2,wide));
 camera.aperture=track(camera.aperture,mix(street?.854:1.013,.54,wide));
 camera.jx=dx;camera.jz=dz;
}
function advance(ms){
 if(Opening.active()){remainder=0;Opening.tick(ms);return;}
 if(game.mode==='city'){City.tick(ms);return;}
 if(game.mode==='interior'){remainder=0;Interiors.tick(ms);return;}
 const frozen=game.mode!=='play';
 if(frozen){remainder=0;if(CaneRooms.visible())CaneRooms.tick(ms);else updateLens(ms);return;}
 Almanac.tick(ms);
 remainder+=ms;
 while(remainder>=stepSize){
   remainder-=stepSize;
   if(game.mode!=='play'){remainder=0;break;}
   const dt=game.slow>0?stepSize*.48:stepSize;
   game.hitstop=Math.max(0,game.hitstop-stepSize);
   game.slow=Math.max(0,game.slow-stepSize);
   game.shake=Math.max(0,game.shake-stepSize);game.hurt=Math.max(0,game.hurt-stepSize);
   for(let i=flashes.length-1;i>=0;i--){
     const s=flashes[i];s.t+=game.hitstop>0?dt*.43:dt;if(s.t>s.time)flashes.splice(i,1);
   }
   if(game.hitstop>0){updateLens(dt);continue;}
   seconds+=dt;
   advanceActors(dt);
   if(game.started){
     if(game.phase!==7||Saga.active()&&Saga.step()!=='ended')game.elapsed+=stepSize;
     for(const t of ['bannerClock','toastClock','textTime'])game[t]=Math.max(0,game[t]-dt);
   }
   Brawl.update(dt);
   if(game.mode==='interior'){remainder=0;break;}
   Story.tick(dt);updateLens(dt);
 }
}
measure();
function resizeBuffers(ratio){
 const request=Math.max(1,Math.round(layout.w*ratio));
 const width=gpu.resize(request,Math.round(layout.h*ratio));
 layout.scale=ratio*width/request;
}
function resizeGame(){
 measure();
 controls.reset();
 if(game.mode==='interior')Interiors.release();
 updateLens(0,true);
 if(!gpu)return;
 const screenPixels=layout.w*layout.h;
 const maxPixels=layout.touch?1140000:2220000;
 const native=clamp(window.devicePixelRatio||1,1,2.4);
 const ratio=window.frameStepper?1:Math.min(native,Math.sqrt(maxPixels/screenPixels),2380/layout.w)*quality;
 resizeBuffers(ratio);
 dirty=true;
}
function render(){
 if(game.mode==='interior'){Interiors.render(gpu);return;}
 if(CaneRooms.visible()){CaneRooms.draw(gpu);return;}
 const cam=Opening.active()?Opening.lens():game.mode==='album'?Album.lens():game.mode==='vista'||game.mode==='welcome'?templePortrait():getLens();
 gpu.show(cam.riverView||(cam.framed&&!cam.ward?World.temple():district));
 cam.dusk=game.evening||0;
 const person=game.mode==='talk'||game.mode==='shop'?conversationView().other:Brawl.seek(hero,3.9)||game.party&&partner||null;
 const focus=person?1-smooth(1.86,3.87,dist(hero,person)):0;
 gpu.paint(cam,hero,seconds+(cam.cinema?Opening.elapsed():0),(...args)=>drawLife(cam,...args),cam.framed?.49:camera.aperture,person,focus);
 Ink.draw(cam);
 if(game.mode==='album')Album.imprint();
}
function refreshTime(){
 lastTime=0;tickCount=0;rough=0;checkAt=0;dirty=true;
}
function adjust(t,ms){
 const roof=layout.touch&&Interiors.surveying();
 if((!roof&&(game.mode!=='play'||seconds<1.15))||game.pause||document.hidden||!ms||ms>265)return;
 if(!checkAt)checkAt=t;
 tickCount++;if(ms>34.5)rough++;
 if(t-checkAt<2700)return;
 const slow=rough/tickCount,old=quality;
 if(slow>.36&&layout.w*layout.scale>840)quality=Math.max(.60,quality-.14);
 else if(slow<.024&&tickCount>137&&quality<1&&seconds-restored>12)quality=Math.min(1,quality+.07);
 if(old!==quality){
   restored=seconds;
   const factor=quality/old;
   resizeBuffers(layout.scale*factor);
 }
 checkAt=t;rough=tickCount=0;
}
function display(t){
 if(!gpu||game.pause||document.hidden){refreshTime();return;}
 if(lastTime&&t-lastTime<10)return;
 const ms=lastTime?Math.max(0,t-lastTime):0;
 lastTime=t;
 if(game.mode==='city'){
   City.tick(Math.min(.1,ms*.001));checkAt=t;tickCount=rough=0;return;
 }
 if(game.mode!=='play'&&!(game.mode==='interior'&&Interiors.moving())&&!dirty&&!Opening.moving()&&game.mode!=='talk'&&game.mode!=='shop'){checkAt=t;tickCount=rough=0;return;}
 try{adjust(t,ms);}catch(error){failure(error);return;}
 advance(Math.min(Opening.active()?.48:.115,ms*.001));
 Interface.update();
 render();
 dirty=false;
}
function loop(t){
 loopId=requestAnimationFrame(loop);
 display(t);
}
function startGraphics(){
 gpu=graphics(screen3,sourceArt,district.soil,district.parts,layout.touch&&!window.frameStepper);
 resizeGame();
 Interface.update();
 render();
 if(!window.frameStepper&&!loopId)loopId=requestAnimationFrame(loop);
 readiness.classList.add('fade');
 setTimeout(()=>{if(!game.pause)readiness.hidden=true;},630);
 refreshTime();
}
function showRecovery(){
 const current=Interiors.snapshot().room;
 const visit=current?({1:'tea',4:'museum',6:'school',7:'kiku'})[game.zone]:Story.walkVisit;
 const alternate=byId('movieFallback');
 if(current==='kRoof'||!current&&Story.roofTour){
   alternate.href='city-notes.html#roof';
   alternate.textContent='看菊元屋頂實景';
 }else if(visit){
   alternate.href='city-notes.html#'+({tea:'tea-shop',museum:'museum',school:'place6',kiku:'place7'})[visit];
   alternate.textContent='看'+({tea:'茶行內景',museum:'博物館內景',school:'北二中校史',kiku:'菊元舊影'})[visit];
 }else{
   alternate.href=alternate.dataset.film;
   alternate.textContent='實機示範';
 }
 byId('shortFilm').hidden=alternate.hidden=byId('retry').hidden=false;
}
byId('movieFallback').dataset.film=byId('movieFallback').getAttribute('href');
function failure(error){
 game.pause=true;Score.update();
 console.error(error);
 readiness.hidden=false;readiness.classList.remove('fade');
 byId('loadingText').textContent=error.message==='WebGL2'?
  '需要 WebGL 2 才能顯示場景。請用新版 Safari 或 Chrome 開啟，並啟用圖形加速。':
  '載入場景時中斷了，請重新整理，或改用 Safari、Chrome 開啟。';
 showRecovery();
}
byId('retry').onclick=()=>location.reload();
screen3.addEventListener('webglcontextlost',e=>{
 e.preventDefault();game.pause=true;gpu=null;controls.reset();Score.update();
 if(game.mode==='interior')Interiors.release();
 Story.savePosition();
 if(game.mode==='play'&&game.started&&hero.hp>0&&(game.battle||game.race))Interface.pause();
 byId('loadingText').textContent='正在恢復場景…';
 readiness.hidden=false;readiness.classList.remove('fade');
 setTimeout(()=>{if(game.pause)showRecovery();},3400);
});
screen3.addEventListener('webglcontextrestored',()=>{
 if(!district||!sourceArt)return;
 try{game.pause=false;byId('shortFilm').hidden=byId('movieFallback').hidden=byId('retry').hidden=true;startGraphics();Score.update();}
 catch(err){failure(err);}
});
function onResize(){
 if(!innerWidth||!innerHeight)return;
 try{resizeGame();}catch(error){failure(error);}
}
function onReturn(){
 refreshTime();
 if(!document.hidden&&(layout.w!==Math.max(innerWidth,innerHeight)||layout.h!==Math.min(innerWidth,innerHeight)||layout.turn!==(innerHeight>innerWidth)))onResize();
}
window.addEventListener('resize',onResize);
window.addEventListener('pageshow',onReturn);
document.addEventListener('visibilitychange',onReturn);
const materials=['art/fabric.webp','art/garden.webp',...['faces','tiles','crest','facades','market'].map(name=>'taisho/art/'+name+'.webp'),'art/faces.png','art/egret.png','taisho/archive/kangxi.jpg','art/showa.webp','art/kikumoto/windows.webp'];
let fetched=0;
if(Story.walkVisit){
 const site=({tea:1,museum:4,school:6,kiku:7})[Story.walkVisit];
 readiness.querySelector('.place').textContent='昭和十一年　臺北・'+Wards.places[site][1];
 byId('loadingText').textContent=Story.swimTour?'幸町　北二中水泳大會':Story.roofTour?'榮町　菊元百貨屋頂展望臺':site===1?'大稻埕　永樂茶行':site===4?'臺灣總督府博物館':Wards.places[site][2];
}
if(Story.fieldDay)byId('loadingText').textContent='阿泉的一天　／　北二中與廟口';
if(Story.direct)byId('loadingText').textContent='第二回　七點一刻的白鷺';
window.ready=Promise.all(materials.map(async url=>{
  // A missing extra sheet must not prevent an existing save from opening.
  const image=await imageFile(url).catch(err=>{if(url.endsWith('/windows.webp'))return null;throw err;});
  byId('loading').style.transform='scaleX('+(.12+.84*(++fetched)/materials.length)+')';
  return image;
})).then(images=>{
 byId('loading').style.transform='scaleX(1)';
 sourceArt=images;
 images[2].extra=images[7];
 images[2].egret=images[8];
 images[2].showa=images[10];
 district=buildDistrict();
 game.paths=createPaths();
 World.prepare(district,game.paths);
 controls.init();Interface.init();
 if(Story.fieldDay){
   FieldDay.start();
   startGraphics();
   return true;
 }
 if(Story.scene){
   const hall=Story.scene==='hall';
   Story.init(false,1,false,{
     phase:6,roam:true,party:false,x:hall?-1.64:24.51,z:hall?26.88:28.82,hp:89,friend:86,coins:62,special:85,zone:0,
     book:{preface:hall?'master':'visit',gift:'gui',eggs:hall?'return':'',people:['quan','gui','wang','tiger','hou','uncle',...(hall?['sao','thiam']:[])]}
   });
 }else Story.init();
 const atStorefront=Story.frontTour&&game.zone===7&&game.phase===0&&game.roam&&!location.hash;
 if(!Story.scene&&(!Story.walkVisit||location.hash||(!Interiors.resume(!Story.frontTour)&&!atStorefront)))Interface.welcome();
 if(Story.practice&&game.mode==='interior'&&game.zone===6){
   Classroom.practiceMenu(()=>location.replace('?walk=school'),Story.practice);
 }
 if(Story.swimTour&&!location.hash&&game.mode==='interior'&&game.zone===6){
   if(Interiors.snapshot().room!=='pool')Interiors.visit('pool');
   if(!Almanac.school()||Almanac.min()<810||Almanac.min()>=960)Visits.waitTo('pool',Almanac.next(810,true));
   Swimming.open(new URLSearchParams(location.search).get('event')==='race');
 }
 startGraphics();
 if((atStorefront&&game.mode==='play')||(Story.walkBridge&&game.zone===5&&game.phase===0&&game.roam&&!location.hash)){
   Album.open('local',new URLSearchParams(location.search).get('compare')==='1');
 }else if(game.mode!=='interior')Album.linked();
 if(Story.scene)Story.walkGoal();
 else if(game.mode==='play')Opening.offer();
 else if(game.mode==='welcome'&&new URLSearchParams(location.search).get('intro')==='1')Opening.play(Interface.welcome);
 if(['overture','welcome'].includes(game.mode)){
   const search=new URLSearchParams(location.search);
   if(search.get('fx')==='1')SoundDesk.open('fx');
   else if(search.get('music')==='1')SoundDesk.open();
 }
 window.addEventListener('hashchange',Album.linked);
 return true;
}).catch(err=>{failure(err);return false;});
