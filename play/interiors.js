'use strict';
// A visit pauses the street. Nothing in the gallery is a combat target,
// and the coordinates stored in the outdoor checkpoint remain on the pavement.
const Interiors=(()=>{
 const {rooms,wings,all}=Catalogue;
 const doors={4:{x:0,z:17.355,label:'進博物館',sign:3.171,room:'lobby'},
   6:{x:0,z:19.29,label:'進北二中',sign:3.716,room:'classroom'},
   7:{x:0,z:23.36,label:'逛菊元',sign:3.408,room:'k1'},
   1:{x:-.364,z:24.545,get label(){return waiting()?'進店拿茶':'進茶行';},sign:3.269,room:'tea'}};
 const root=byId('layer'),keys=new Set(),visited=new Set(),directions=/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/;
 const roomKey=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(rooms,id);
 const caption=id=>roomKey(id)?(Visits.has(id)?(rooms[id].zone===6?'北二中':'菊元'+rooms[id].level):id==='tea'?'大稻埕':'博物館')+'・'+rooms[id].name:'';
 const door=()=>game.roam&&!game.battle&&!game.race&&hero.hp>0?doors[game.zone]:null;
 let room='',page='',pending=null,work=0,elapsed=0,clock=0;
 // Older saves stop at work 2 with the tied package still on the counter.
 // Track delivery separately so it never replaces a story flag or a combat pickup.
 let parcel='';
 const waiting=()=>work===2&&!parcel;
 const teaDisplay=()=>parcel?1:work;
 let set=null,extra=null,walker=null,friend=null,folk=[],pins=[],route=[],target=null,follower=[],rethink=0;
 let cam=null,joystick=null,vx=0,vz=0,drag=null,scale=1,yaw=0,pitch=0,object='',examined=false;
 let viewX=0,viewZ=0,pauseSave=0,quiet=false,wasVisited=false;
 let pinch=null,panX=0,panY=0,chatTime=0;
 let speakers=[],roster='',timeRead=-1;
 const panning=()=>page==='viewer'&&scale>1.193;
 function hintGesture(){
   if(page!=='viewer')return;
   const el=root.querySelector('.turnHint');
   el.textContent=(panning()?'拖曳移動細節':'拖曳轉動')+'　／　'+(layout.touch?'雙指縮放':'滾輪縮放');
 }
 const total=Object.keys(all).length;
 const fresh=()=>game.mode==='interior';
 function snapshot(){
   const here=room&&indoorFloor.active&&walker?{room,x:walker.x,z:walker.z}:pending||{};
   return {seen:[...visited],work,...(parcel?{parcel}:{}),...here};
 }
 function clearRoom(){
   if(page==='swimming')Swimming.clear();
   release();
   set=extra=walker=friend=cam=target=null;
   folk=[];speakers=[];pins=[];route=[];follower=[];room=page=object='';indoorFloor.active=false;indoorFloor.level='';
 }
 function restore(data){
   clearRoom();visited.clear();
   if(Array.isArray(data?.seen))for(const id of data.seen)if(typeof id==='string'&&Object.hasOwn(all,id))visited.add(id);
   work=data?.work===2?2:data?.work===1?1:0;
   parcel=work===2&&['held','delivered'].includes(data?.parcel)?data.parcel:'';
   pending=roomKey(data?.room)?{room:data.room,x:data.x,z:data.z}:null;
 }
 function resume(fromLink=false){
   // Reopening a sightseeing link at its own threshold takes the player
   // through the door again, while other saved trips retain their location.
   const d=door();
   if(fromLink&&!pending&&d&&game.phase===0&&dist(hero,d)<1.93&&
     ({tea:1,museum:4,school:6,kiku:7})[Story.walkVisit]===game.zone)pending={room:Story.roofTour?'kRoof':d.room};
   if(!pending||!door()||Visits.district(pending.room)!==game.zone){pending=null;return false;}
   const saved=pending;pending=null;
   return enter(saved);
 }
 function approach(request=null){
   const d=door();
   if(!d||game.mode!=='play')return;
   if(dist(hero,d)<1.93)enter(null,request);
   else{Story.walk(d,'door');if(game.goal?.type==='door')game.goal.visit=request;}
 }
 function enter(saved=null,request=null){
   const d=door();
   if(!d||game.mode!=='play'||(!saved&&dist(hero,d)>2.11))return false;
   if(!saved&&game.zone>=6&&!Almanac.openAt(game.zone)){Story.stop();Daybook.closed(game.zone,request?.room,request?.person);return false;}
   Story.stop();
   if(hero.hold)Brawl.release(hero);
   game.started=true;game.quiet=false;game.glide=game.glideWait=hero.lift=hero.vx=hero.vz=0;
   game.textTime=game.toastClock=game.bannerClock=0;game.voice=null;
   hero.act=null;game.speakingTo=null;pending=null;
   indoorFloor.active=true;elapsed=0;quiet=false;
   const ink=inkCanvas.getContext('2d');ink.save();ink.resetTransform();ink.clearRect(0,0,inkCanvas.width,inkCanvas.height);ink.restore();
   const dest=request?.room&&roomKey(request.room)&&Visits.district(request.room)===game.zone?request.room:d.room;
   visit(saved?.room||dest,saved);
   if(request?.chain){Requests.arrive(request.chain);return true;}
   if(request?.person){
      const i=speakers.findIndex(s=>s.key===request.person);
      if(i>=0)approachVisitor(i);
   }
   return true;
 }
 function leave(){
   if(!fresh()||!room)return;
   const d=doors[game.zone],tea=room==='tea',delivery=tea&&parcel==='held';
   if(delivery)parcel='delivered';
   clearRoom();pending=null;Story.stop();Interface.close();
   place(hero,d.x,d.z+.264,'down');
   if(game.party)place(partner,d.x+.84,d.z+.641,'downLeft');
   Routines.sync(true);
   Guide.resetLens();updateLens(0,true);
   sound('latch');Story.save();
   if(delivery){
     announce('六兩茶已送到',1.77);
     notice('客人接過茶包。「趕得上車了！多謝啦！」',3.6);
     sound('win');
   }else if(tea&&waiting())notice('茶包留在秤旁，隨時可以回店拿。',3.15);
   else notice('回到'+(game.zone===4?'新公園':World.places[game.zone][1]),1.69);
 }
 function visit(id,saved=null){
   if(!roomKey(id)||Visits.district(id)!==game.zone||!indoorFloor.active)return;
   const prev=room,data=rooms[id];
   release();target=null;route=[];follower=[];rethink=0;object='';extra=null;
   set=InteriorSets.create(id,null,teaDisplay());
   let [x,z,face]=data.start||[0,2.772,'up'];
   if(!saved&&rooms[prev]?.hub===id){
     const t=Catalogue.pins(id).find(p=>p.id===prev);
     x=t.x*.912;z=.31;face=x>0?'downLeft':'downRight';
   }else if(prev==='landing'&&id==='lobby'){x=0;z=.725;face='down';}
   if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.z)&&set.paths.free(saved.x,saved.z)){
     x=saved.x;z=saved.z;
   }
   room=id;indoorFloor.level=id;
   walker=Object.assign(actor('hero',x,z,face,hero.h),{team:1,openingIndex:0});
   const pos=set.paths.position(set.paths.closest(x-.968,z+.36));
   friend=game.party?Object.assign(actor(partner.kind,pos.x,pos.z,'upRight',partner.h),{team:1,openingIndex:1}):null;
   walker.uniform=game.zone===6&&game.daily.uniform;
   if(Visits.has(room))Visits.arrive(room);
   populate();
   viewX=x;viewZ=z;
   showRoom();
   if(!reduced()&&!window.frameStepper&&prev&&root.animate)root.animate([{backgroundColor:'#0b1715eb'},{backgroundColor:'transparent'}],{duration:292,easing:'ease-out'});
   Story.save();sound(prev?'ui':'door');
 }
 function populate(){
   const custom=Visits.has(room),rows=custom?Visits.actors(room):rooms[room].folk;
   roster=custom?Visits.roster(room):'';timeRead=-1;
   folk=rows.map(([kind,a,b,f],i)=>Object.assign(actor(kind,a,b,f,kind==='murakami'?1.779:1.618),{openingIndex:i+2}));
   speakers=folk.map((a,index)=>({a,lines:custom?[rows[index][4],rows[index][5],rows[index][5]]:Catalogue.remarks[room][index],count:0,key:rows[index][6]}));
   // Only the named pupils leave the desks to chat in the aisles.
   if(room==='classroom'&&Almanac.classTime()){
     for(const [x,z,h] of [[-7.954,.504,1.684],[-2.49,.504,1.622],[5.276,.504,1.595],
       [-5.276,2.692,1.633],[2.49,2.692,1.68],[7.954,2.692,1.582]]){
       folk.push(Object.assign(actor('student',x,z,'up',h),{seated:true,openingIndex:folk.length+2}));
     }
   }
   folk.push(walker);if(friend)folk.push(friend);
 }
 function release(){
   if(page==='swimming')Swimming.release();
   keys.clear();drag=joystick=pinch=null;vx=vz=0;
   if(fresh()){
     const joy=byId('roomStick');
     if(joy){joy.removeAttribute('style');joy.firstElementChild.style.transform='';}
   }
 }
 function pause(){
   release();target=null;route=[];follower=[];
   if(walker)WalkRig.update(walker,0,0,1/60);
   pauseSave=0;
 }
 function aim(pin){
   if(!pin||page!=='walk')return;
   pause();
   if(dist(walker,pin)<(pin.kind==='parcel'?2.29:.71)){activate(pin);return;}
   route=set.paths.find(walker,pin)||[];
   if(route.length){target=pin;sound('ui');}
 }
 function nearest(){
   // The main action can fetch the parcel from anywhere, including the
   // doorway where a returning player stands. The exit stays tappable.
   if(room==='tea'&&waiting())return pins.find(p=>p.kind==='parcel');
   return pins.reduce((a,b)=>!a||dist(b,walker)<dist(a,walker)?b:a,null);
 }
 function activate(pin){
   if(!pin)return;
   pause();
   if(pin.kind==='exit')leave();
   else if(pin.kind==='parcel')takeTea();
   else if(pin.kind==='chat')talk(pin.id);
   else if(pin.kind==='showa')Visits.act(pin.id,room);
   else if(pin.kind==='room'){
     if(pin.id==='pool'&&!Almanac.school())Visits.time(room);
     else visit(pin.id);
   }
   else if(pin.kind==='case')study(pin.id);
   else task(pin.id);
 }
 function takeTea(){
   if(room!=='tea'||!waiting())return;
   parcel='held';
   set=InteriorSets.create('tea',null,teaDisplay());
   WalkRig.turn(walker,-walker.x,3.81-walker.z);
   showRoom();Story.save();sound('pick');
   message('阿泉','六兩茶拿好了。門口那位，等我一下！');
 }
 function message(name,words){
   const bubble=byId('roomTalk');
   bubble.querySelector('b').textContent=name;
   bubble.querySelector('span').textContent=words;
   bubble.hidden=false;chatTime=5.1;
   byId('roomHint').hidden=true;
 }
 function talk(index){
   const s=speakers[index];
   WalkRig.turn(walker,s.a.x-walker.x,s.a.z-walker.z);
   WalkRig.turn(s.a,walker.x-s.a.x,walker.z-s.a.z);
   if(s.key){Visits.talk(s.key,room);return;}
   if(room==='tea'&&index===1&&work===2){
     const words=waiting()?'六兩正好！拿起秤旁的茶，替我送給門口等車的客人。':
       parcel==='held'?'就是門口那位。棉線提穩了，別讓茶包散開。':'客人趕上車了。多虧你跑這一趟！';
     message(s.lines[0],words);
   }else message(s.lines[0],s.lines[1+s.count++%2]);
   sound('ui');
 }
 function approachVisitor(i){
   const {a}=speakers[i];
   if(dist(walker,a)<2.157){pause();talk(i);return;}
   let x=a.x-Math.sign(a.x)*1.017,z=a.z+.564;
   if(Visits.has(room)){
     const p=set.paths.position(set.paths.closest(x,z));
     x=p.x;z=p.z;
   }
   aim({id:i,x,z,kind:'chat'});
 }
 function walk(a,x,z,dt){
   const u=a.x,v=a.z;
   set.paths.move(a,x,z);
   a.y=heightAt(a.x,a.z);
   WalkRig.update(a,a.x-u,a.z-v,dt);
 }
 function follow(a,line,dt,speed){
   const p=line[0],d=dist(a,p),t=Math.min(speed*dt,d)/Math.max(d,1e-6);
   const x=a.x,z=a.z;
   walk(a,(p.x-x)*t,(p.z-z)*t,dt);
   if(dist(a,p)<.047)line.shift();
   else if(Math.hypot(a.x-x,a.z-z)<speed*dt*.04)line.length=0;
 }
 function move(dt){
   const x=+(keys.has('KeyD')||keys.has('ArrowRight'))-+(keys.has('KeyA')||keys.has('ArrowLeft'));
   const z=+(keys.has('KeyS')||keys.has('ArrowDown'))-+(keys.has('KeyW')||keys.has('ArrowUp'));
   const fromZ=walker.z;
   const a=x||z?x:vx,b=x||z?z:vz,k=3.921*dt/Math.max(1,Math.hypot(a,b));
   if(a||b){
     route=[];target=null;walk(walker,k*a,k*b,dt);pauseSave=.6;
   }else if(route.length){
     follow(walker,route,dt,4.369);
     if(!route.length){
       const p=target;target=null;
       if(p&&dist(p,walker)<.36){activate(p);return;}
       pauseSave=.3;
     }
   }else{
     walk(walker,0,0,dt);
     if(pauseSave>0&&(pauseSave-=dt)<=0)Story.savePosition();
   }
   // A v15 save may already be against the old invisible wall. Only leave
   // on an outward step, never on restore or while walking back to the scale.
   if(Visits.has(room)&&Math.abs(walker.x)<2.82&&walker.z>3.92&&(walker.z>fromZ||b>.12)){
     if(room==='pool')visit('classroom');else if(room==='classroom'||room==='k1')leave();else Emporium.lift(room);
     return;
   }
   if(room==='tea'&&Math.abs(walker.x)<3.12&&walker.z>3.82&&(walker.z>fromZ||b>.12)){
     leave();return;
   }
   if(room==='lobby'&&walker.z<-4.747||room==='landing'&&walker.z>5.282){
     visit(room==='lobby'?'landing':'lobby');
     return;
   }
   const ease=1-Math.exp(-dt*6.5);
   viewX=mix(viewX,walker.x,ease);viewZ=mix(viewZ,walker.z,ease);
   for(let f of folk){
     f.time+=dt;
     if(f!==walker&&f!==friend)WalkRig.update(f,0,0,dt);
   }
   if(friend){
     const d=dist(walker,friend);rethink-=dt;
     if(d>1.446&&rethink<0){rethink=.315;follower=set.paths.find(friend,walker)||[];}
     if(d<=1.241)follower=[];
     if(follower.length)follow(friend,follower,dt,clamp(2.44*(d-.782),1.68,4.736));
     else walk(friend,0,0,dt);
   }
 }
 function tick(t){
   if(page==='swimming'){Swimming.tick(t);return;}
   elapsed+=t;
   if(page==='walk'){
     if(!target&&chatTime<=0)Almanac.tick(t);
     if(Visits.has(room)&&timeRead!==Almanac.now()){
       if(!target&&roster!==Visits.roster(room)){populate();showRoom();}
       timeRead=Almanac.now();const watch=byId('indoorTime');
       if(watch)watch.textContent=Almanac.show(timeRead);
       if(byId('roomHint'))byId('roomHint').textContent=Visits.status(room);
     }
     if(chatTime>0&&(chatTime-=t)<=0){
       byId('roomTalk').hidden=true;byId('roomHint').hidden=false;
     }
     for(let n=0;n<t&&page==='walk';n+=1/60)move(Math.min(1/60,t-n));
   }
   if(page==='viewer'&&!drag&&!examined&&!reduced()&&clock<1.32)yaw+=.138*Math.min(t,1.32-clock);
   clock+=t;
 }
 function lens(){
   const aspect=camera.aspect;
   let frame;
   if(page==='skyline'){
     frame=Terrace.frame(aspect,panorama,yaw,pitch,scale);
     frame.indoor=6;frame.dusk=game.evening;frame.visitors=[];
   }else if(page==='dome'){
     const h=13.84;
     frame=cameraBasis(0,0,yaw,pitch,13,aspect,.887*scale,h);
     frame.focus=13;frame.indoor=5;
   }else if(page==='viewer'){
     const [a,b]=Specimens.measures[object],shift=layout.w<691?.28:.299;
     // Reserve the bottom of the viewport for the rotation controls.
     const depth=({map:.17,tiger:.17,cup:.94,basket:1.96,bird:.64,bear:1.32,spring:1.28,sulphur:1.28,hat:2.4})[object];
     const span=Math.max(2.159,1.533*b+.218,depth*sin(pitch)*1.548,(a+.222)/((shift*2-.076)*aspect))/scale;
     const h=b*.5-.031;
     const offset=((.5-shift)*aspect-panX)*span;
     const lift=span*(.029-panY);
     frame=cameraBasis(offset*cos(yaw)+lift*sin(yaw)*sin(pitch),-offset*sin(yaw)+lift*cos(yaw)*sin(pitch),yaw,pitch,9.571,aspect,12.5/span,h-lift*cos(pitch));
     frame.focus=9.571;frame.indoor=4;
   }else{
     const center=room==='lobby'||room==='landing',upper=room==='landing';
     const climbing=walker.motion.level;
     const height=(upper?2.093:center?2.143:1.758)+climbing*(upper?1.15:.329);
     const zoom=Math.min(center?1.109:1.216,aspect*(center?.626:.646));
     frame=cameraBasis(viewX*(center?.139:.198),-.338+.15*(viewZ-1.261),0,center?.273:.329,20.379,aspect,zoom,height);
     frame.focus=frame.project([0,1,0]).d;frame.indoor=center?1:room==='tea'?3:2;
     if(Visits.has(room)){
       if(room==='kRoof'){
         const photo=deckPhoto(),zoom=photo?scale:1,u=photo?panX:0,v=photo?panY:0;
         // Move the camera slightly as well as changing focal length, to
         // reveal the sides of a lamp, planter or cornice when viewed up close.
         frame=cameraBasis(viewX*.163+u,-.41+.068*(viewZ-1.3),-.014*u,.156,18.89-2.326*(zoom-1),aspect,deckLens()*zoom,3.104+v);
         frame.terrace=true;
         frame.focus=frame.project([0,1,-1]).d;frame.farView=true;
       }
       frame.indoor=room==='classroom'?7:room==='kRoof'||room==='pool'?6:8;
       frame.dusk=game.evening;
     }
     frame.visitors=folk;
   }
   // Enable the street's silhouette cutout when a foreground plant or rail could obscure a walker.
   frame.framed=page!=='walk'||deckPhoto()||Math.abs(walker.x)<3.024||walker.z<(room==='lobby'||room==='kRoof'?2.936:3.62)||indoorFloor.steps(walker.x,walker.z);
   frame.ward=true;frame.sight=1;
   return frame;
 }
 function render(g){
   if(page==='swimming'){Swimming.draw();return;}
   cam=lens();
   g.show(extra||set);
   g.paint(cam,walker,cam.terrace&&reduced()?0:elapsed,(people,under,mist,frame)=>{
     if(cam.terrace){
       RoofCity.motion(people,cam,reduced()?0:elapsed);
       if(game.evening>.09)RoofCity.lights(mist,cam,set.lamps);
     }
     if(extra||page==='skyline')return;
     drawLife(cam,people,under,mist,frame);
     if(cam.terrace){Terrace.lights(cam,mist);return;}
     for(const [x,y,z,s] of set.clocks||[]){
       for(const [period,size] of [[720,.43],[60,.7]]){
         const angle=Almanac.min()/period*TAU,sn=sin(angle),co=cos(angle),w=.035*s,len=size*s;
         const hand=(d,t)=>[x+d*sn+t*co,y+d*co-t*sn,z];
         people.quad(hand(-w,-w),hand(-w,w),hand(len,w),hand(len,-w),T.flat,[.105,.083,.061],0);
       }
     }
     for(const [x,y,z,r] of set.fans||[]){
       for(let j=0;j<4;j++){
         const a=(reduced()?.36:elapsed*6.186)+j*TAU/4;
         const blade=(d,t)=>[x+r*(cos(a)*d-sin(a)*t),y+r*(sin(a)*d+cos(a)*t),z];
         people.quad(blade(.1,-.049),blade(.872,-.265),blade(.891,.134),blade(.114,.097),T.flat,[.13,.281,.253],0);
       }
     }
     for(const [x,z,width,y,h] of set.glass){
       const a=x-width/2,b=x+width/2;
       mist.quad([a,y,z],[b,y,z],[b,h,z],[a,h,z],T.flat,white,64);
     }
     if(reduced())return;
     for(let i=0;i<57;i++){
       const [a,b,c,d]=leaves[i];
       const t=d*43+elapsed*.326;
       const p=[(a-.5)*19.79+.39*sin(t),.226+b*4.811+.22*cos(t*.799),(c-.53)*7];
       const s=.031+.021*d;
       const u=mul(cam.right,s),v=mul(cam.up,s);
       mist.quad(sub(p,u),add(p,u),add(add(p,u),v),add(sub(p,u),v),T.flat,[.588,.438,.206],F.glow);
     }
   },extra||page==='skyline'?0:room==='kRoof'?.487:.953);
   if(page==='walk'&&!quiet)layoutPins();
 }
 function layoutPins(){
   const onSteps=indoorFloor.steps(walker.x,walker.z);
   for(const pin of pins){
     const p=cam.project([pin.labelX??pin.x,pin.y,pin.bz]),el=pin.el;
     el.hidden=onSteps&&pin.x===0;
     el.style.left=(100*clamp(p.u,.112,.888)).toFixed(3)+'%';
     el.style.top=(100*clamp(p.v,.213,.796)).toFixed(3)+'%';
     el.classList.toggle('dest',pin===target||!target&&dist(walker,pin)<1.72);
   }
   for(const {a,el} of speakers){
     const p=cam.project([a.x,a.h*.563,a.z]);
     el.style.left=(p.u*100).toFixed(2)+'%';
     el.style.top=(p.v*100).toFixed(2)+'%';
     el.classList.toggle('speaking',dist(a,walker)<2.734);
   }
   const n=nearest(),next=byId('roomAct');
   const handing=room==='tea'&&parcel==='held';
   const label=target?'停下':n.kind==='case'?'看展':handing?'送茶':n.label;
   if(next.textContent!==label)next.textContent=label;
   next.hidden=!target&&!handing&&n.kind!=='parcel'&&dist(walker,n)>2.291;
 }
 function tapGround(v){
   const pin=pins.map(p=>{
     const x=p.labelX??p.x,a=cam.project([x,p.y*.172,p.bz]),b=cam.project([x,p.y,p.bz]);
     const u=clamp(v.u,Math.min(a.u,b.u),Math.max(a.u,b.u)),y=clamp(v.v,Math.min(a.v,b.v),Math.max(a.v,b.v));
     return [p,Math.hypot((v.u-u)*layout.w,(v.v-y)*layout.h)/layout.r];
   }).sort((a,b)=>a[1]-b[1])[0];
   if(pin[1]<42){aim(pin[0]);return;}
   const pt=cam.ground(v.u,v.v);
   if(!Number.isFinite(pt.x+pt.z)||Math.abs(pt.z)>40)return;
   if(room==='tea'&&Math.abs(pt.x)<3.12&&pt.z>3.82){aim(pins.find(p=>p.kind==='exit'));return;}
   target=null;route=set.paths.find(walker,pt)||[];
 }
 // Leaving clean view always restores the walking camera. In the wide
 // view the existing one-finger movement is retained. At close range a
 // drag reframes the photograph without walking the actor off the roof.
 const deckPhoto=()=>page==='walk'&&room==='kRoof'&&quiet;
 const deckLens=()=>Math.min(.969,camera.aspect*.496);
 function compose(x,y,z=scale){
   scale=clamp(z,1,2.54);
   const t=1-1/scale;
   panX=clamp(x,-14.71*t,14.71*t);
   panY=clamp(y,-4.031*t,5.38*t);dirty=true;
 }
 function magnify(factor,point){
   const z=clamp(scale*factor,1,2.54);
   const k=12.5*(1/scale-1/z)/deckLens();
   const x=point?point.x:layout.w/2,y=point?point.y:layout.h/2;
   compose(panX+(x-layout.w*.5)*k/layout.h,panY-(y-layout.h*.5)*k/layout.h,z);
 }
 function pointer(el){
   const walk=page==='walk';
   el.onpointerdown=e=>{
     if(e.button>0||!cam||pinch||drag&&walk&&!deckPhoto())return;
     e.preventDefault();el.setPointerCapture(e.pointerId);
     const p=controls.point(e);
     if(drag){
       if(drag.id===e.pointerId)return;
       pinch={id:e.pointerId,p,scale,span:Math.max(16,Math.hypot(drag.p.x-p.x,drag.p.y-p.y))};
       if(deckPhoto()){
         vx=vz=0;
         if(joystick){joystick.removeAttribute('style');joystick.firstElementChild.removeAttribute('style');joystick=null;}
       }
       drag.moved=true;return;
     }
     drag={...p,p,id:e.pointerId,yaw,pitch,panX,panY,moved:false};
     if(walk&&!(deckPhoto()&&scale>1))joystick=byId('roomStick');
     else clock=2;
   };
   el.onpointermove=e=>{
     if(!drag||drag.id!==e.pointerId&&pinch?.id!==e.pointerId)return;
     const p=controls.point(e);dirty=true;
     if(pinch){
       if(drag.id===e.pointerId)drag.p=p;else pinch.p=p;
       const factor=pinch.scale*Math.hypot(drag.p.x-pinch.p.x,drag.p.y-pinch.p.y)/(scale*pinch.span);
       if(deckPhoto())magnify(factor,{x:(drag.p.x+pinch.p.x)/2,y:(drag.p.y+pinch.p.y)/2});
       else zoom(factor);
       return;
     }
     drag.p=p;
     const x=(p.x-drag.x)/layout.r,z=(p.y-drag.y)/layout.r;
     const len=Math.hypot(x,z);
     if(!drag.moved&&len<5)return;
     drag.moved=true;
     if(deckPhoto()&&scale>1){
       const k=12.5/(layout.h*scale*deckLens());
       compose(drag.panX-(p.x-drag.x)*k,drag.panY+(p.y-drag.y)*k);
     }else if(walk&&joystick){
       vx=x/Math.max(35,len);vz=z/Math.max(35,len);
       joystick.style.left=drag.x+'px';joystick.style.top=drag.y+'px';
       joystick.style.opacity='1';
       joystick.firstElementChild.style.transform='translate('+vx*26+'em,'+vz*26+'em)';
     }else if(page==='skyline'){
       const u=(p.x-drag.x)/layout.w,v=(p.y-drag.y)/layout.h;
       setView(drag.yaw+2*u/cam.lens[0],drag.pitch-2*v/cam.lens[1],scale);
     }else if(panning()){
       const limit=(scale-1)*.526;
       panX=clamp(drag.panX+(p.x-drag.x)/layout.h,-limit,limit);
       panY=clamp(drag.panY+(p.y-drag.y)/layout.h,-limit,limit);
     }else{
       yaw=drag.yaw-x*.012;
       pitch=page==='dome'?clamp(drag.pitch+z*.002,-PI*.5,-1.12):clamp(drag.pitch+z*.008,-.033,1.39);
     }
   };
   const end=e=>{
     if(pinch&&(e.pointerId===drag?.id||e.pointerId===pinch.id)){
       pinch=drag=null;return;
     }
     if(drag?.id!==e.pointerId)return;
     const tap=!drag.moved;drag=null;vx=vz=0;
     if(joystick){
       joystick.removeAttribute('style');joystick.firstElementChild.style.transform='';joystick=null;
     }
     if(tap&&e.type==='pointerup'&&walk&&page==='walk'){
       if(quiet)toggleClean();else tapGround(controls.point(e));
     }
   };
   el.onlostpointercapture=el.onpointercancel=el.onpointerup=end;
   if(!walk||room==='kRoof')el.onwheel=e=>{
     if(walk&&!deckPhoto())return;
     e.preventDefault();
     const k=Math.exp(-.0017*e.deltaY);
     if(deckPhoto())magnify(k,controls.point(e));else zoom(k);
   };
 }
 const on=(id,fn)=>{const el=byId(id);if(el)el.onclick=fn;};
 const button=(id,text,cls='')=>'<button type="button" id="'+id+'" class="'+cls+'">'+text+'</button>';
 const link=(url,text)=>'<a rel="noopener noreferrer" target="_blank" href="'+url+'">'+text+' ↗</a>';
 const number=n=>String(n).padStart(2,'0');
 const head=(small,large)=>'<div class="roomHeading"><small>'+small+'</small><b>'+large+'</b></div>';
 function screen(html,id){
   if(page==='swimming')Swimming.clear();
   release();clock=0;page=id;quiet=false;
   Interface.state('interior','<section id="indoors" class="room-'+page+'">'+html+'</section>');
   if(!reduced()&&!window.frameStepper&&root.animate)byId('indoors').animate([{opacity:.27},{opacity:1}],{duration:221,easing:'ease-out'});
 }
 function toggleClean(){
   if(room==='kRoof'){
     release();compose(0,0,1);
   }
   quiet=!quiet;byId('indoors').classList.toggle('cleanView',quiet);dirty=true;
 }
 function back(){
   if(quiet){toggleClean();return;}
   if(page==='postcard'){guide();return;}
   if(page==='activity'){(byId('activityClose')||byId('lookAround'))?.click();return;}
   if(page!=='walk'){showRoom();return;}
   const data=rooms[room];
   if(room==='pool'){visit('classroom');return;}
   if(data.hub)visit(data.hub);
   else if(room==='landing')visit('lobby');
   else leave();
 }
 function act(){
   if(target){pause();return;}
   const n=nearest();
   if(dist(n,walker)<2.292&&n.kind!=='room'&&n.kind!=='exit')activate(n);else aim(n);
 }
 function showRoom(){
   object='';extra=null;examined=false;clock=0;cam=null;
   const data=rooms[room],tea=room==='tea',custom=Visits.has(room),top=!data.hub&&!tea&&!custom;
   const chain=Requests.local(room);
   const title=custom?(game.zone===6?'北二中':'菊元百貨店')+'　／　'+data.level:tea?'大稻埕 ・ 永樂町':'臺灣總督府博物館　'+data.level;
   const ret=custom?(room==='pool'?'回教室':'回街上'):data.hub?(data.hub==='landing'?'回迴廊':'回大廳'):room==='landing'?'下一樓':tea?'回街上':'出館';
   walker.teaParcel=tea&&parcel==='held';
   pins=Catalogue.pins(room,waiting()?'ready':parcel);
   const label=custom?Visits.status(room):!tea?'點'+(top?'入口':'展櫃')+'帶路　・　點人閒聊　・　拖曳走動':
     waiting()?'點「拿茶」提起秤旁的六兩茶':parcel==='held'?'已拿六兩茶　・　走到門口或點「送茶出門」':
     parcel==='delivered'?'茶已送到　・　還能再幫忙揀茶、過秤':work?'茶梗揀好了，去右邊過秤':'揀出茶梗，再到右邊過秤';
   screen('<div class="roomTouch" id="roomTouch"></div><div class="rHUD">'+
    '<header>'+head(title,data.name)+'<nav>'+button('roomClean','取景')+(chain?button('roomJobs','委託'):'')+(game.zone===7?button('shopAlbum','圖錄')+button('shopCabinet','收藏庫'):'')+
     (custom?button('indoorTime',Almanac.show(Almanac.now()))+button('facility',game.zone===6?'課表':'搭流籠','gilt'):'')+(top?button('lookUp','仰望穹頂'):'')+(custom?'':tea?link(Catalogue.teaPhoto,'看老照片'):button('roomGuide','手帖 <span>'+visited.size+' / '+total+'</span>','gilt'))+
     button('roomBack',ret)+'</nav></header>'+
     '<div id="roomPins">'+pins.map(t=>'<button type="button" data-pin="'+t.id+'" class="rPin '+(visited.has(t.id)?'marked':'')+'"><b>'+t.label+'</b><i></i></button>').join('')+'</div>'+
     '<div id="roomTalkers">'+speakers.map(({lines,key},i)=>'<button type="button" class="'+(key?'namedGuest':'')+'" data-speaker="'+i+'" aria-label="跟'+lines[0]+'說話"><i>'+(key?lines[0]:'•••')+'</i></button>').join('')+'</div>'+
     '<div id="roomStick"><i></i></div><footer><small id="roomHint">'+label+'</small></footer>'+
     '<button type="button" id="roomTalk" role="status" hidden><b></b><span></span></button>'+
     button('roomAct','看展','action')+'</div>'+button('roomRestore','顯示操作')+'','walk');
   chatTime=0;
   for(const [i,s] of speakers.entries()){
     s.el=root.querySelector('[data-speaker="'+i+'"]');
     s.el.onclick=()=>approachVisitor(i);
   }
   on('roomTalk',()=>{chatTime=.01;});
   for(let p of pins){
     p.el=root.querySelector('[data-pin="'+p.id+'"]');
     p.el.onclick=()=>aim(p);
   }
   on('roomJobs',()=>Requests.onsite(chain));
   on('indoorTime',()=>Visits.time(room));on('facility',()=>game.zone===6?School.timetable(room):Emporium.lift(room));
   on('shopAlbum',()=>Emporium.album(room));on('shopCabinet',()=>Emporium.collection(room));
   on('roomAct',act);
   on('roomGuide',guide);on('roomBack',back);on('lookUp',lookUp);
   on('roomClean',toggleClean);on('roomRestore',toggleClean);
   pointer(byId('roomTouch'));
   cam=lens();layoutPins();dirty=true;
 }
 function zoom(factor){
   if(page==='skyline'){setView(yaw,pitch,scale*factor);return;}
   scale=clamp(scale*factor,.725,page==='dome'?1.754:2.493);
   const limit=panning()?(scale-1)*.526:0;
   panX=clamp(panX,-limit,limit);panY=clamp(panY,-limit,limit);hintGesture();
   dirty=true;
 }
 function viewTools(){
   return '<nav class="turnTools">'+button('rotLess','↶')+button('rotMore','↷')+button('zoomLess','−')+button('zoomMore','＋')+button('resetStudy','回正')+'</nav>';
 }
 function wireStudy(reset){
   pointer(byId('turntable'));
   on('zoomLess',()=>zoom(.826));on('zoomMore',()=>zoom(1.21));on('resetStudy',()=>{reset();hintGesture();dirty=true;});hintGesture();
   on('rotLess',()=>{clock=2;yaw+=PI/6;dirty=true;});on('rotMore',()=>{clock=2;yaw-=PI/6;dirty=true;});
   for(const [id,name] of [['rotLess','向左轉'],['rotMore','向右轉'],['zoomLess','縮小'],['zoomMore','放大']])byId(id).setAttribute('aria-label',name);
   on('endView',back);cam=lens();dirty=true;
 }
 function lookUp(){
   pause();extra=InteriorSets.create('dome');
   const reset=()=>{yaw=.784;pitch=-PI*.5;scale=1;};reset();
   screen('<div id="turntable"></div><header>'+head('中央廣間　／　仰視','彩繪玻璃穹頂')+'<nav>'+button('endView','放下視線')+'</nav></header>'+
      '<footer><small>拖曳轉動　・　'+link(Catalogue.floorPlan,'建築研究')+'</small></footer>'+viewTools(),'dome');
   wireStudy(reset);sound('ui');
 }
 function study(id){
   pause();object=id;examined=false;extra=InteriorSets.create(room,id);
   const info=all[id],idx=Object.keys(all).indexOf(id)+1;
   const reset=()=>{[,,yaw,pitch]=Specimens.measures[id];scale=1;clock=2;panX=panY=0;};
   reset();
   wasVisited=visited.has(id);visited.add(id);Story.save();
   screen('<div id="turntable"></div><div class="turnHint">拖曳轉動　／　＋ 放大</div>'+
     '<aside class="labelPage"><div class="idRow"><span>臺博　'+number(idx)+'　／　'+number(total)+'</span><i>'+(wasVisited?'已閱':'新記')+'</i></div>'+
     '<small>'+info.type+'</small><h2>'+info.name+'</h2>'+
     '<div class="textPlace"><p id="observation">'+info.note+'</p></div>'+
     button('noticeDetail','細看　'+info.focus,'gilt')+
     '<div class="studyLinks">'+link(info.source,id==='sulphur'?'地質資料':'資料對照')+link(Catalogue.postcards,'館方明信片')+'</div>'+
     '<div class="studyDone">'+button('studyBook',visited.size===total?'領紀念卡':'參觀手帖')+button('endView','回展室','primary')+'</div></aside>'+
     viewTools(),'viewer');
   wireStudy(reset);
   on('noticeDetail',()=>{
     examined=!examined;panX=panY=0;dirty=true;
     if(examined){[yaw,pitch]=info.turn;scale=object==='map'?1.173:object==='hat'?1:1.045;clock=2;}
     else reset();
     hintGesture();
     byId('observation').textContent=examined?(friend?Catalogue.together[id]:info.detail):info.note;
     byId('noticeDetail').textContent=examined?'回看解說':'細看　'+info.focus;
     sound('ui');
   });
   on('studyBook',()=>visited.size===total?postcard():guide());
   sound(wasVisited?'page':'stamp');
 }
 function keyUp(e){if(page==='swimming')Swimming.key(e,true);keys.delete(e.code);}
 function key(e){
   if(page==='swimming'){Swimming.key(e);return;}
   const k=e.code;
   if(k==='Tab'||k==='Enter'&&['BUTTON','A'].includes(e.target?.tagName))return;
   if(!directions.test(k)&&!['KeyE','KeyJ','Escape','Space','Enter','KeyM','KeyH','Equal','Minus','Digit0'].includes(k))return;
   streetAudio.unlock();e.preventDefault();
   if(k==='Escape'){if(!e.repeat)back();return;}
   if(deckPhoto()){
     if(k==='Equal'||k==='Minus'){magnify(k==='Equal'?1.232:1/1.232);return;}
     if(k==='Digit0'){compose(0,0,1);return;}
     if(scale>1&&directions.test(k)){
       const dx=+(k==='ArrowRight'||k==='KeyD')-+(k==='ArrowLeft'||k==='KeyA');
       const dy=+(k==='ArrowUp'||k==='KeyW')-+(k==='ArrowDown'||k==='KeyS');
       compose(panX+dx*1.34/scale,panY+dy*1.34/scale);return;
     }
   }
   if(page==='skyline'){
     if(k==='Minus')zoom(1/1.23);
     if(k==='Equal')zoom(1.23);
     if(k==='Digit0')setView(0,0,1);
     if(directions.test(k)){
       const dx=+(k==='ArrowLeft'||k==='KeyA')-+(k==='ArrowRight'||k==='KeyD');
       const dy=+(k==='ArrowDown'||k==='KeyS')-+(k==='ArrowUp'||k==='KeyW');
       setView(yaw+dx*.069/scale,pitch+dy*.041/scale,scale);
     }
     return;
   }
   if((page==='dome'||page==='viewer')&&directions.test(k)){
     clock=2;dirty=true;
     if(/Left|KeyA/.test(k))yaw+=.104;
     else if(/Right|KeyD/.test(k))yaw-=.104;
     else{
       const h=pitch+(/Down|KeyS/.test(k)?1:-1)*.061;
       pitch=page==='dome'?clamp(h,-PI*.5,-1.12):clamp(h,-.033,1.39);
     }
     return;
   }
   if(e.repeat)return;
   if(k==='KeyM'&&Visits.has(room)){if(page==='activity')back();else byId('facility')?.click();return;}
   if(k==='KeyM'&&room!=='tea'){if(page==='guide')showRoom();else guide();return;}
   if(page==='walk'){
     if(directions.test(k))keys.add(k);
     if(k==='KeyH')toggleClean();
     if(['KeyJ','KeyE','Space','Enter'].includes(k))act();
   }else if(page==='dome'||page==='viewer'){
     if(k==='Minus')zoom(.826);
     if(k==='Equal')zoom(1.21);
     if(k==='Digit0')byId('resetStudy').click();
     if(k==='KeyE')byId('noticeDetail')?.click();
   }
 }
 let panorama=0;
 // Keep the landscape in view, including on a narrow tablet. Optical zoom
 // does not move the eye through the glass or into an adjacent city block.
 function setView(a,p,s){
   scale=clamp(s,1,2.42);
   const x=[.253,.217,.217,.317][panorama],y=panorama===3?.117:.166;
   yaw=clamp(a,-x,x);pitch=clamp(p,-.098,y);
   const label=byId('viewCenter');
   if(label){
     label.textContent=scale.toFixed(1)+'×';
     byId('viewOut').disabled=scale<1.001;
     byId('viewIn').disabled=scale>2.419;
   }
   dirty=true;
 }
 function skyline(view=0){
   if(!fresh()||room!=='kRoof'||!Number.isInteger(view)||view<0||view>3)return;
   panorama=view;
   const descriptions=['樹梢左邊是新公園，右邊是總督府。','檳榔樹後，露出博物館的列柱和圓頂。','沿著塔尖往下看，大道從總督府右邊穿過。','越過城西的屋瓦和淡水河，遠處是觀音山。'];
   const names=['城內全景','博物館','總督府','觀音山'];
   const records=[
     'https://tm.ncl.edu.tw/article?u=005_001_0000358962',
     'https://collections.culture.tw/Object?RNO=MjAwMS4wMDguMDE1MQ&amp;SYSUID=11',
     'https://dl.lib.ntu.edu.tw/s/postcard/item/41340',
     'https://dl.lib.ntu.edu.tw/s/postcard/item/41457'
   ];
   const sights=names.map((name,i)=>'<button type="button" data-view="'+i+'" aria-pressed="'+(i===view)+'" class="'+(view===i?'gilt':'')+'">'+name+'</button>').join('');
   const help='拖曳取景・'+(layout.touch?'雙指縮放':'滾輪縮放');
   const glass='<nav class="roofLens" aria-label="調整望遠鏡"><button type="button" id="viewOut" aria-label="縮小">−</button><button type="button" id="viewCenter" title="回正" aria-label="回正並重設倍率">1.0×</button><button type="button" id="viewIn" aria-label="放大">＋</button></nav>';
   screen('<div id="skyTouch" class="roomTouch" aria-label="'+help+'"></div><section class="roofView"><header><b>菊元屋上　／　'+Almanac.show(Almanac.now())+'</b>'+glass+
     '<nav>'+link(records[view],view===0?'鳥瞰舊照':'繪葉書')+button('viewSave','留影','gilt')+button('viewBack','回展望臺')+
     '</nav></header><small id="photoHint" hidden role="status"></small><footer><p>'+descriptions[view]+'<small>'+help+'・輕點倍率回正</small></p><nav aria-label="切換眺望方向">'+sights+'</nav></footer></section>','skyline');
   const reset=()=>setView(0,0,1);
   reset();cam=lens();pointer(byId('skyTouch'));
   on('viewIn',()=>zoom(1.23));on('viewOut',()=>zoom(1/1.23));on('viewCenter',reset);
   on('viewBack',showRoom);
   on('viewSave',()=>Album.saveView('菊元屋頂望'+names[view],'臺北榮町'));
   for(const button of document.querySelectorAll('[data-view]'))button.onclick=()=>skyline(+button.dataset.view);
   dirty=true;
 }
 function guide(){
   pause();extra=null;object='';
   const complete=visited.size===total;
   const plans=wings.map((key,i)=>{
     const data=rooms[key],seen=data.cases.filter(([id])=>visited.has(id)).length;
     return '<section><button type="button" data-wing="'+key+'"><small>'+data.level+'</small><b>'+data.name+'</b><span>'+seen+' / '+data.cases.length+'</span></button>'+
       '<div>'+data.cases.map(([id])=>'<button type="button" class="'+(visited.has(id)?'rubbed':'')+'" data-entry="'+id+'">'+all[id].name+'</button>').join('')+'</div></section>';
   }).join('');
   screen('<article class="visitBook"><header><h2>參觀手帖</h2><small>昭和十一年　新公園</small>'+button('closeBook','合上')+'</header>'+
     '<div class="fourRooms">'+plans+'</div><p>依一九二五年展室配置改編。展件、動線為遊戲重構。'+link('city-notes.html#museum','展室考據')+'</p>'+
     '<footer>'+button('toLobby','中央大廳')+button('toLanding','二樓迴廊')+
       (complete?button('souvenir','領紀念卡','primary'):'<small>看完九件展品領紀念卡　'+visited.size+' / '+total+'</small>')+
       button('leaveFromBook','出館')+'</footer></article>','guide');
   on('closeBook',showRoom);on('toLobby',()=>visit('lobby'));on('toLanding',()=>visit('landing'));on('leaveFromBook',leave);
   on('souvenir',postcard);
   for(let el of root.querySelectorAll('[data-wing]'))el.onclick=()=>visit(el.dataset.wing);
   for(let el of root.querySelectorAll('[data-entry]'))el.onclick=()=>{
     const id=el.dataset.entry,key=wings.find(k=>rooms[k].cases.some(c=>c[0]===id));
     if(room!==key)visit(key);else showRoom();
     aim(pins.find(p=>p.id===id));
   };
 }
 function postcard(){
   if(visited.size<total)return;
   pause();object='';
   extra=InteriorSets.create('dome');yaw=PI/4;pitch=-PI*.5;scale=.889;page='dome';
   render(gpu);
   const c=canvas2d(1360,840);
   c.fillStyle='#f1e3bf';c.fillRect(0,0,1360,840);
   const w=screen3.width,h=screen3.height;
   c.drawImage(screen3,(w-h)*.5,0,h,h,47,47,746,746);
   c.strokeStyle='#335146';c.lineWidth=4;c.strokeRect(25,25,1310,790);c.strokeRect(39,39,762,762);
   c.fillStyle='#20423c';c.font='bold 32px serif';c.fillText('艋舺拳路　／　臺北新公園',846,118);
   c.fillRect(846,154,430,3);c.fillRect(846,164,430,1);
   c.font='bold 65px serif';c.fillText('穹頂下的一日',847,282);
   c.font='34px serif';c.fillText(Almanac.date(Almanac.now(),true).split('（')[0],849,355);
   c.fillStyle='#403930';c.font='italic 34px serif';c.fillText('Taihoku, Formosa',850,439);
   c.font='29px serif';
   for(const [i,t] of ['把新公園的天光，','和那九件寶貝，','一起帶回艋舺。'].entries())c.fillText(t,851,528+i*52);
   c.translate(1196,683);c.rotate(-.158);
   c.strokeStyle=c.fillStyle='#9e3b29';c.lineWidth=5;c.strokeRect(-73,-73,146,146);
   c.lineWidth=2;c.strokeRect(-65,-65,130,130);c.textAlign='center';c.font='bold 51px serif';
   c.fillText('參觀',0,-10);c.fillText('記念',0,48);
   const url=c.canvas.toDataURL('image/jpeg',.964);
   extra=null;
   screen('<article class="souvenir"><img alt="臺北新公園，穹頂下的一日，參觀紀念卡" src="'+url+'">'+
    '<footer>'+button('souvenirBook','參觀手帖')+'<a download="艋舺拳路-穹頂下的一日.jpg" href="'+url+'">存下紀念卡</a>'+button('souvenirRoom','繼續逛')+'</footer></article>','postcard');
   on('souvenirBook',guide);on('souvenirRoom',showRoom);sound('win');
 }
 function task(which){
   pause();
   const picking=which==='sort',locked=!picking&&work===0;
   const title=picking?'揀出茶梗':locked?'還沒揀過茶':'茶行過秤';
   const info=picking?'幫忙把長梗挑乾淨，葉片留給掌櫃。':locked?'粗茶裡還摻著梗，先到左邊的竹篩幫忙吧。':'客人等著拿六兩茶。先舀進秤盤，再包起來。';
   const panel=locked?'<div class="teaGo">'+button('goSort','先到竹篩揀茶','primary')+'</div>':picking?'<div id="teaTray"></div>':
     '<div class="scaleBoard"><span id="balance"><i></i><b></b></span><strong id="grams"></strong><div>'+[-2,-1,1,2].map(n=>'<button data-weight="'+n+'">'+(n>0?'加':'減')+(Math.abs(n)===1?'一':'二')+'兩</button>').join('')+'</div></div>';
   screen('<article class="teaWork"><header><small>永樂茶行</small><h2>'+title+'</h2>'+button('workBack','回茶行')+'</header>'+
    '<p>'+info+'</p><div class="teaBoard">'+panel+'</div><footer>'+link(Catalogue.teaPhoto,'看當年的揀茶工')+
     '<strong id="teaWord" role="status"></strong>'+button('teaSubmit',picking?'去過秤':'包茶','primary')+'</footer></article>','work');
   const done=byId('teaSubmit'),word=byId('teaWord');
   on('workBack',showRoom);
   done.hidden=locked;done.disabled=true;
   if(locked){on('goSort',()=>{showRoom();aim(pins[0]);});return;}
   if(picking){
     const tray=byId('teaTray'),stems=new Set();
     while(stems.size<4)stems.add(Math.floor(Math.random()*12));
     let picked=0;
     for(let i=0;i<12;i++){
       const b=document.createElement('button'),twig=stems.has(i);
       b.type='button';b.className=twig?'twig':'leaflet';b.setAttribute('aria-label',twig?'茶梗':'茶葉');
       b.innerHTML='<i style="transform:rotate('+(-58+Math.random()*120)+'deg)"></i>';
       tray.append(b);
       b.onclick=()=>{
         if(twig){
           b.disabled=true;picked++;sound('tea');
           if(picked===4){
             if(work===0){work=1;set=InteriorSets.create('tea',null,work);Story.save();}word.textContent='乾淨了，送去過秤';done.disabled=false;
           }else word.textContent='已揀出 '+picked+' 根';
         }else if(picked<4){word.textContent='這是茶葉，留下來';sound('ui');}
       };
     }
     word.textContent='找出四根細長的茶梗';
     done.onclick=()=>{showRoom();aim(pins[1]);};
   }else{
     let weight=0;
     function balance(){
       byId('balance').style.transform='rotate('+(weight-6)*1.62+'deg)';
       byId('balance').style.setProperty('--leaves',weight*1.673+'em');
       byId('grams').textContent='砝碼　六兩　　　茶葉　'+weight+' 兩';
       word.textContent=weight===6?'兩邊一樣重了':weight<6?'還差 '+(6-weight)+' 兩':'多了 '+(weight-6)+' 兩';
       done.disabled=weight!==6;
     }
     balance();
     for(let b of root.querySelectorAll('[data-weight]'))b.onclick=()=>{
       weight=clamp(weight+Number(b.dataset.weight),0,12);sound('tea');balance();if(weight===6)sound('weight');
     };
     done.onclick=()=>{
       if(weight!==6)return;
       work=2;parcel='';set=InteriorSets.create('tea',null,work);Story.save();sound('wrap');showRoom();
       talk(1);
     };
   }
 }
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&fresh())release();
 });
 // Do not continuously redraw large geometry behind a static guide, caption or postcard.
 const surveying=()=>fresh()&&room==='kRoof'&&(page==='walk'||page==='skyline');
 const moving=()=>page==='swimming'?Swimming.moving():page==='walk'||page==='skyline'&&!reduced()||page==='viewer'&&!drag&&!examined&&!reduced()&&clock<1.32;
 return {active:()=>indoorFloor.active,snapshot,restore,resume,caption,door,doors,moving,surveying,enter,approach,render,tick,key,keyUp,release,visit,leave,showRoom,screen,message,pause,aim,skyline};
})();
