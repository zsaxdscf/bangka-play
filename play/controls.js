'use strict';
const screen3=byId('view'),inkCanvas=byId('effects');
const layout={w:1,h:1,r:1,turn:false,touch:false,scale:1,px:1};
function measure(){
 // A minimized webview can briefly report 0x0 during a turn or app switch.
 if(!innerWidth||!innerHeight)return;
 const w=innerWidth,h=innerHeight;
 layout.touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&!matchMedia('(pointer:fine)').matches;
 // Keep game, canvas input and menus together inside an upright desktop frame.
 // Phones retain the original turn; the archived day keeps its own presentation.
 const framed=!Story.fieldDay&&!layout.touch&&h>w*.625;
 const turn=h>w&&!framed,wide=framed?Math.max(680,w):turn?h:w,tall=framed?Math.round(wide*.625):turn?w:h;
 stage.classList.toggle('deskFrame',framed);
 if(framed)stage.style.setProperty('--deskScale',String(w/wide));
 layout.w=wide;layout.h=tall;layout.turn=turn;
 layout.r=clamp(Math.min(tall/404,wide/799),.61,2.54);
 layout.px=Math.min(devicePixelRatio||1,2,2280/wide);
 inkCanvas.width=Math.round(wide*layout.px);inkCanvas.height=Math.round(tall*layout.px);
 stage.style.width=wide+'px';stage.style.height=tall+'px';
 stage.style.setProperty('--u',layout.r+'px');
 stage.style.setProperty('--m',Math.min((wide-18)/710,(tall-14)/369,2.12)+'px');
 stage.classList.toggle('turned',turn);stage.classList.toggle('touch',layout.touch);
 stage.classList.toggle('small',wide<691);
 camera.aspect=wide/tall;
}
const controls=(()=>{
 const keys=new Set(),fingers=new Map(),moves=new Map(),joy=byId('joy'),stick=joy.querySelector('i');
 const codes={KeyJ:'fist',KeyK:'kick',KeyL:'guard',KeyE:'take',Space:'ult',KeyI:'ult',KeyQ:'art'};
 const buttons=[...document.querySelectorAll('#actions button')];
 let stickX=0,stickY=0,pinch=null;
 const held=k=>[...fingers.values()].includes(k)||Object.keys(codes).some(c=>codes[c]===k&&keys.has(c));
 function light(){
   for(const el of buttons)el.classList.toggle('pushed',held(el.id));
 }
 function point(e){
   const r=stage.getBoundingClientRect();
   const u=layout.turn?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width;
   const v=layout.turn?(r.right-e.clientX)/r.width:(e.clientY-r.top)/r.height;
   return {u,v,x:u*layout.w,y:v*layout.h};
 }
 function reset(){
   keys.clear();moves.clear();fingers.clear();stickX=stickY=0;pinch=null;
   stick.style.transform='';joy.classList.remove('active');joy.style.left=joy.style.top='';
   game.input=null;
   if(hero)hero.guard=0;
   light();
 }
 function vector(){
   const x=+(keys.has('KeyD')||keys.has('ArrowRight'))-+(keys.has('KeyA')||keys.has('ArrowLeft'));
   const z=+(keys.has('KeyS')||keys.has('ArrowDown'))-+(keys.has('KeyW')||keys.has('ArrowUp'));
   const a=x||z?x:stickX,b=x||z?z:stickY,len=Math.hypot(a,b)||1;
   const reach=clamp((Math.hypot(a,b)-.092)/.842,0,1);
   const strength=x||z?(keys.has('KeyC')?.45:1):reach>0?.17+.83*reach**1.28:0;
   const yaw=game.roam?camera.yaw:0;
   return {x:(a*cos(yaw)+b*sin(yaw))/len,z:(b*cos(yaw)-a*sin(yaw))/len,strength};
 }
 function tap(v){
   if(!game.paths||game.mode!=='play'||!hero.hp)return;
   const cam=getLens(),p=Crossing.active?Crossing.pick(cam,v.u,v.v):cam.ground(v.u,v.v,hero.y),unit=layout.r;
   const close=(a,h=.83)=>{
     const q=cam.project([a.x,(a.y||0)+h,a.z]);
     return Math.hypot((v.u-q.u)*layout.w,(v.v-q.v)*layout.h*.675)/unit;
   };
   if(!game.battle&&!game.race){
     const dest=Story.current().goal;
     const npc=Saga.locals().map(a=>[a,close(a)]).sort((a,b)=>a[1]-b[1])[0];
     if(npc&&npc[1]<32&&dist(hero,npc[0])<23){Saga.walkTo(npc[0]);return;}
     if(dest&&Saga.active()&&close(dest)<39){Story.walkGoal();return;}
     const door=Interiors.door();
     if(door&&Math.min(close(door,door.sign),close(door,door.sign*.45))<43){Interiors.approach();return;}
     if(game.roam&&!game.zone){
       const near=stations.map(s=>[s,Math.min(close(guides[s.npc]||s),close(s,.09))]).sort((a,b)=>a[1]-b[1])[0];
       if(near[1]<37&&dist(hero,near[0])<14){Guide.travel(near[0].id);return;}
     }else if(dest&&close(dest)<48){Story.walkGoal();return;}
     for(const p of Story.stalls())if(close(p.a)<44){Story.walk(p.a,'meet');return;}
   }
   if(game.gear&&!hero.hold){
     // Compare to the visible centres, not the first item in the array.
     let selected=-1,nearest=19;
     for(const [i,o] of items.entries()){
       if(o.gone)continue;
       const offset=close(o,o.kind==='crate'||o.kind==='bench'?.32:.09);
       if(offset<nearest){selected=i;nearest=offset;}
     }
     if(selected>=0){game.gear.choose(selected);return;}
     game.gear.choice=null;
   }
   const foe=enemies.filter(a=>!a.gone&&a.hp>0&&!a.gripped).sort((a,b)=>close(a)-close(b))[0];
   if(foe&&close(foe)<35){
      if(foe.down&&!hero.hold){Story.walk(foe,'take');return;}
      if(dist(foe,hero)>1.33&&!hero.hold)Story.walk(foe,'attack');
      else Brawl.press('fist');return;
   }
   if(!game.gear&&!game.roam&&!hero.hold)for(const a of items)if(!a.gone&&close(a,.31)<24){Story.walk(a,'take');return;}
   if(!Number.isFinite(p.x+p.z)||(!game.roam&&p.z>hero.z+8)||(!p.onBridge&&dist(p,hero)>27))return;
   Story.walk(p);
 }
 function down(e){
   if(game.mode!=='play'||!game.paths||moves.size>=(game.roam?2:1))return;
   e.preventDefault();streetAudio.unlock();
   const p=point(e),j=joy.getBoundingClientRect();
   if(moves.size&&game.roam){
     const first=moves.values().next().value;
     moves.set(e.pointerId,{x:p.x,y:p.y,latest:p,moved:true});
     first.moved=true;
     const t=first.latest;
     pinch={d:Math.max(24,Math.hypot(p.x-t.x,p.y-t.y)),x:(p.x+t.x)*.5,look:camera.look,scale:camera.scale};
     stickX=stickY=0;stick.style.transform='';joy.classList.remove('active');
     e.currentTarget.setPointerCapture(e.pointerId);return;
   }
   const center=point({clientX:j.left+j.width/2,clientY:j.top+j.height/2});
   const pinned=!game.quiet&&Math.hypot(center.x-p.x,center.y-p.y)<j.width*.62;
   const origin=pinned?center:p;
   moves.set(e.pointerId,{x:origin.x,y:origin.y,latest:p,pinned,moved:pinned});
   e.currentTarget.setPointerCapture(e.pointerId);
   if(pinned)drag(e);
 }
 function drag(e){
   const start=moves.get(e.pointerId);if(!start)return;
   const p=point(e),x=p.x-start.x,y=p.y-start.y,length=Math.hypot(x,y);
   start.latest=p;
   if(pinch){
     if(moves.size===2&&game.roam){
       const [a,b]=[...moves.values()].map(m=>m.latest);
       camera.look=pinch.look+((a.x+b.x)*.5-pinch.x)*5.06/layout.w;
       camera.scale=clamp(pinch.scale*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d,.61,1.71);
     }
     return;
   }
   if(!start.moved&&length<Math.max(6,layout.r*5))return;
   e.preventDefault();
   start.moved=true;game.started=true;game.route=[];game.goal=null;game.auto=false;
   const unit=layout.r,r=clamp(37*unit,27,79),len=Math.max(length,r);
   stickX=x/len;stickY=y/len;
   if(!start.pinned&&start.x<layout.w*.49){
      const w=joy.offsetWidth;
      joy.style.left=clamp(start.x-w*.5,0,layout.w-w)+'px';
      joy.style.top=clamp(start.y-w*.5,0,layout.h-w)+'px';
   }
   joy.classList.add('active');
   stick.style.transform='translate('+stickX*30*unit+'px,'+stickY*30*unit+'px)';
 }
 function up(e){
   if(fingers.delete(e.pointerId))light();
   const m=moves.get(e.pointerId);if(!m)return;
   moves.delete(e.pointerId);stickX=stickY=0;stick.style.transform='';
   if(!moves.size)pinch=null;
   joy.style.left=joy.style.top='';joy.classList.remove('active');
   if(!m.moved&&e.type==='pointerup')tap(point(e));
 }
 function setPanorama(wide){
   camera.panorama=wide;
   const button=byId('framing'),label=wide?'近景':'全景';
   button.querySelector('b').textContent=label;
   button.title='切換至'+label+'（V）';
   button.setAttribute('aria-label','切換至'+label);
   byId('closer').style.display=wide?'':'none';
 }
 function keydown(e){
   if(e.altKey||e.metaKey||e.ctrlKey||!game.paths)return;
   const k=e.code;
   if(Opening.active()){Opening.key(e);return;}
   if(game.mode==='mixer'){
     if(k==='Escape'||k==='KeyP'){e.preventDefault();if(!e.repeat)SoundDesk.back();}
     return;
   }
   if(game.mode==='introduction'){
     if(['KeyE','KeyJ','Space','Enter','Escape'].includes(k)){e.preventDefault();if(!e.repeat)byId('meetContinue')?.click();}
     return;
   }
   if(game.mode==='almanac'){
     if(['Escape','KeyN','KeyP'].includes(k)){e.preventDefault();if(!e.repeat)Daybook.back();}
     return;
   }
   if(game.mode==='play'&&k==='KeyN'){e.preventDefault();if(!e.repeat)Daybook.open();return;}
   if(game.mode==='interior'){Interiors.key(e);return;}
   if(game.mode==='album'){Album.key(e);return;}
   if(game.mode==='city'){City.key(e);return;}
   if(game.mode==='play'&&k==='KeyT'){e.preventDefault();if(!e.repeat)City.open();return;}
   if(game.race&&game.mode==='play'&&['KeyM','KeyG','KeyH','KeyZ','KeyX','KeyQ','KeyR'].includes(k)){e.preventDefault();return;}
   if(game.mode==='play'&&game.roam&&['Digit0','Minus','Equal','ShiftLeft','ShiftRight','Enter','KeyQ','KeyR'].includes(k)){
     e.preventDefault();
     if(k==='Digit0')Guide.resetLens();
     if(k==='Minus'||k==='Equal')camera.scale=clamp(camera.scale+(k==='Minus'?-.1:.1),.61,1.71);
     if(k.startsWith('Shift')&&!e.repeat)Guide.burst();
     if(k==='Enter'&&!e.repeat)Brawl.press('take');
     if(k==='KeyQ'||k==='KeyR')camera.look=clamp(camera.look+(k==='KeyQ'?-.165:.165),-PI,PI);
     return;
   }
   if(game.mode==='play'&&['KeyG','KeyM','KeyH','KeyR','KeyZ','KeyX','BracketLeft','BracketRight'].includes(k)){
     e.preventDefault();
     if(k==='KeyX'&&game.gear&&!e.repeat)game.gear.drop();
     if(k==='KeyM'&&!e.repeat)Book.open();
     if(k==='KeyG'&&!e.repeat)Album.open('press');
     if(k==='KeyR'&&!game.roam&&!e.repeat)Dojo.swap();
     if(game.roam){
       if(k==='KeyH'&&!e.repeat)game.quiet=!game.quiet;
       if(k==='KeyZ'||k==='KeyX')camera.look=clamp(camera.look+(k==='KeyZ'?-.202:.202),-PI,PI);
       if(k.startsWith('Bracket'))camera.scale=clamp(camera.scale+(k==='BracketLeft'?-.1:.1),.61,1.71);
     }
     return;
   }
   if(k==='Escape'||k==='KeyP'||k==='KeyM'){
     e.preventDefault();if(!e.repeat)Interface.toggle();return;
   }
   if(game.mode!=='play'){
     if(['Enter','Space','KeyJ','KeyE'].includes(k)&&game.mode==='talk'){
       e.preventDefault();
       if(!e.repeat){
         if((k==='Enter'||k==='Space')&&e.target===byId('askMore'))e.target.click();
         else Interface.next();
       }
     }else if((k==='Enter'||k==='Space')&&e.target.tagName!=='BUTTON'){
       e.preventDefault();if(!e.repeat)byId('layer').querySelector('[data-primary]')?.click();
     }
     return;
   }
   if(k==='KeyV'&&camera.atTemple){
     e.preventDefault();if(!e.repeat)setPanorama(!camera.panorama);return;
   }
   if(!codes[k]&&!/^(Key[WASDCF]|Arrow(Left|Right|Up|Down))$/.test(k))return;
   e.preventDefault();
   if(e.repeat)return;
   streetAudio.unlock();
   if(k==='KeyF'){fullscreen();return;}
   keys.add(k);
   if(codes[k]){Brawl.press(codes[k]);light();}
   else if(k!=='KeyC'){game.started=true;Story.stop();}
 }
 async function fullscreen(){
   try{
     if(document.fullscreenElement){await document.exitFullscreen();return;}
     if(document.webkitFullscreenElement){document.webkitExitFullscreen();return;}
     if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
     else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();
     else{notice('手機橫放可放大畫面');return;}
     if(screen.orientation?.lock)screen.orientation.lock('landscape').catch(()=>{});
   }catch{notice('瀏覽器無法切換全螢幕，請橫放手機');}
 }
 function init(){
   // Some touch browsers hit-test the final click again after an action
   // opens a new screen. Only the control that was pressed may receive it.
   // This identity survives reset() during a screen change. No delay needs
   // to be inserted between two real taps or between combat inputs.
   const pressTarget=e=>e.target.closest('button,a,input');
   let pressed=null;
   stage.addEventListener('pointerdown',e=>{
     if(e.isPrimary)pressed=pressTarget(e)||e.target;
   },true);
   stage.addEventListener('pointercancel',e=>{if(e.isPrimary)pressed=null;},true);
   stage.addEventListener('click',e=>{
     if(!e.detail)return; // Keyboard, accessibility activation or .click().
     const start=pressed,dest=pressTarget(e);pressed=null;
     if(start&&dest&&start!==dest&&!dest.contains(start)){
       e.preventDefault();e.stopImmediatePropagation();
     }
   },true);
   for(const el of [screen3,joy]){
     el.addEventListener('pointerdown',down);
     el.addEventListener('pointermove',drag);
     el.addEventListener('lostpointercapture',up);
   }
   for(const el of buttons){
     el.addEventListener('pointerdown',e=>{
       if(game.mode!=='play'||!game.paths)return;
       e.preventDefault();streetAudio.unlock();
       el.setPointerCapture(e.pointerId);fingers.set(e.pointerId,el.id);
       Brawl.press(el.id);light();
     });
     el.addEventListener('lostpointercapture',up);
     el.onclick=e=>{if(e.detail===0&&game.mode==='play'){streetAudio.unlock();Brawl.press(el.id);}};
   }
   for(const name of ['pointerup','pointercancel'])window.addEventListener(name,up);
   for(const event of ['pointerdown','pointerup','touchend','keydown','click']){
     document.addEventListener(event,e=>{if(e.isTrusted)streetAudio.unlock();},{capture:true,passive:true});
   }
   window.addEventListener('keydown',keydown);
   window.addEventListener('keyup',Interiors.keyUp);
   window.addEventListener('blur',Interiors.release);
   window.addEventListener('keyup',e=>{if(keys.delete(e.code))light();City.release(e.code);});
   window.addEventListener('blur',()=>{reset();City.release();});
   document.addEventListener('visibilitychange',()=>{
     if(!document.hidden)return;
     reset();City.release();if(game.mode==='play'&&(game.battle||game.race)&&game.started&&hero.hp>0)Interface.pause();
   });
   stage.oncontextmenu=e=>e.preventDefault();
   byId('quest').onclick=()=>{if(game.auto)Story.stop();else Story.walkGoal();};
   byId('waypoint').onclick=()=>{if(game.roam&&game.auto)Story.stop();else Story.walkGoal();};
   byId('journalOpen').onclick=()=>Book.open();
   byId('peopleOpen').onclick=()=>Book.open('people');
   byId('friend').onclick=()=>{if(game.mode==='play'&&!game.battle&&game.party&&!game.race)People.find('gui');};
   byId('cityOpen').onclick=()=>City.open();
   byId('dayClock').onclick=()=>Daybook.open();
   byId('swapSet').onclick=Dojo.swap;
   byId('cameraOpen').onclick=()=>Album.open('press');
   byId('hideHud').onclick=()=>{game.quiet=true;};
   byId('showHud').onclick=()=>{game.quiet=false;};
   byId('recenter').title='視角回正（0）';
   byId('recenter').onclick=()=>Guide.resetLens();
   screen3.addEventListener('wheel',e=>{
     if(game.mode==='play'&&game.roam){
       e.preventDefault();camera.scale=clamp(camera.scale*Math.exp(clamp(-e.deltaY*.0015,-.24,.24)),.61,1.71);
     }
   },{passive:false});
   setPanorama(true);
   byId('framing').onclick=()=>setPanorama(!camera.panorama);
   byId('full').onclick=fullscreen;
   byId('full').hidden=!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);
 }
 return {init,vector,held,reset,point,setPanorama};
})();
