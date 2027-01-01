'use strict';
// The episode is fictional. References to the district concern its geography.
const Story=(()=>{
 // Shared starting points use their own saves. A trip across the bridge
 // never reads, replaces or backs up the player's main episode.
 const search=new URLSearchParams(location.search);
 const fieldDay=search.get('day')==='2'&&!['chapter','scene','walk','practice'].some(k=>search.has(k));
 const direct=search.get('chapter')==='2',walkBridge=!direct&&search.get('walk')==='bridge';
 const roofTour=!direct&&search.get('walk')==='roof';
 const frontTour=!direct&&search.get('walk')==='kiku-front';
 const swimTour=!direct&&search.get('walk')==='swim';
 const walkVisit=swimTour?'school':roofTour||frontTour?'kiku':!direct&&['museum','tea','school','kiku'].includes(search.get('walk'))?search.get('walk'):'';
 const scene=!direct&&!search.has('walk')&&!location.hash&&['home','hall'].includes(search.get('scene'))?search.get('scene'):'';
 // Standalone exercises open a disposable classroom. Attending school in
 // the story or via ?walk=school continues to use the corresponding save.
 const practice=!direct&&!location.hash&&search.get('walk')==='school'&&search.get('practice')||'';
 const slot=fieldDay?'bangka.fieldday.disposable':practice?'bangka.exercise.preview':scene?'bangka.review.'+scene+'.v1':walkVisit?'bangka.quanlu.walk.'+(swimTour?'swim':frontTour?'kiku-front':roofTour?'roof':walkVisit)+'.v1':walkBridge?'bangka.quanlu.walk.bridge.v1':direct?'bangka.quanlu.case.egret.v1':'bangka.quanlu.episode1.v1';
 const camp={x:.18,z:39.86},alley={x:-21.47,z:31.92};
 const caneStand=residents[3];caneStand.name='阿水伯';
 const areas=[
   {area:'龍山寺廟埕',seal:'壹',task:'趕走赤巾仔',goal:null},
   {area:'甘蔗攤',seal:'壹',task:'問阿桂人往哪跑了',goal:partner},
   {area:'寺前公園',seal:'貳',task:'穿過公園追赤猴仔',goal:camp},
   {area:'寺前公園',seal:'貳',task:'衝過赤巾仔的包圍',goal:null},
   {area:'西街亭仔腳',seal:'參',task:'到西街截住赤猴仔',goal:alley},
   {area:'西街亭仔腳',seal:'參',task:'打敗赤猴仔一夥',goal:null},
   {area:'甘蔗攤',seal:'終',task:'把錢袋還給阿水伯',goal:caneStand},
   {area:'故事續篇',seal:'貳',task:'白鷺案與車輪戰',goal:null},
   {area:'廟埕車輪戰',seal:'擂',task:'第一陣',goal:null},
   {area:'拳館試煉',seal:'武',task:'切磋',goal:null}
 ];
 const stock={
   cane:[['甘蔗汁','回復 35 點體力',4,'health',35],['梅粉芭樂','兩人各回復 65 點體力',9,'both',65],['黑糖粿','氣力全滿',8,'qi',100]],
   tea:[['杏仁茶','兩人各回復 50 點體力',6,'both',50],['油飯','體力上限增加 20，回復體力',15,'life',20],['鐵砂掌抄本','拳腳傷害提高 20％',16,'damage',20]],
   school:[['練纏手','受到的傷害減少 11％',12,'guard',1],['練馬步','體力上限增加 20，回復體力',15,'life',20],['練發勁','拳腳傷害提高 20％',16,'damage',20]]
 };
 const names={hou:'赤猴仔',red:'赤巾仔',big:'鐵肩',tiger:'虎鬚陳',swift:'青蜂',pole:'長篙手',lion:'金獅師',master:'梁師父'};
 const plus={hou:226,red:51,big:92,tiger:246,swift:64,pole:82,lion:326,master:405};
 const size={hou:1.804,red:1.698,big:1.943,tiger:1.934,swift:1.69,pole:1.863,lion:1.958,master:1.837};
 let trialHome=null;
 const seeds=[
    ['bench',-.15,31.098,-.22],['cane',-3.245,29.46,.34],['crate',4.308,31.19,.19],
    ['cane',9.87,27.841,-.13],['bench',-8.41,28.56,.078],
    ['cane',1.784,38.737,.27],['bench',-2.104,40.97,.18],['crate',3.377,42.077,-.32],
    ['crate',-23.71,30.089,-.32],['cane',-22.098,33.24,.32],['bench',-28.13,33.35,-.14],
    ['crate',-13.172,31.701,-.24],['cane',-18.862,30.496,.28]
 ];
 const itemDef={bench:['長凳',39],crate:['木箱',34],cane:['甘蔗',30]};
 const saveKeys=['phase','coins','damage','maxBonus','rank','party','special','round','elapsed','falls','best','hpLoss','wins','thrown','parries'];
 let lastStored;
 function load(bind=false){
   if(fieldDay)return null;
   if(practice)return null;
   try{
     const raw=localStorage.getItem(slot);
     if(bind)lastStored=raw;
     return JSON.parse(raw||'null');
   }catch{return null;}
 }
 function checkpoint(data){
   return !!data&&([1,2,4,6,7].includes(data.phase)||data.phase===0&&data.roam===true);
 }
 // Older versions could save only the book during a fight. Keep those
 // loadouts and photo stamps even if the first checkpoint hasn't been won.
 function runs(){
   const {previous,...current}=load()||{};
   const has=d=>checkpoint(d)||!!d?.book;
   return {current:has(current)?current:null,previous:has(previous)?previous:null};
 }
 function chapter(d){
   if(d?.visits?.room&&checkpoint(d))return Interiors.caption(d.visits.room)||'室內參觀中';
   if(Morning.caption(d))return Morning.caption(d);
   if(checkpoint(d)&&d.phase===7&&Saga.caption(d.road))return Saga.caption(d.road);
   if(checkpoint(d)&&d.zone&&Wards.places[d.zone])return Wards.places[d.zone][0]+'・探索中';
   if(checkpoint(d)&&d.roam)return d.phase===7?'已通關・自由遊覽':'遊覽中・'+areas[d.phase].area;
   if(!checkpoint(d)||!d.phase)return '廟口第一戰';
   if(d.phase===7)return '已通關・自由逛街';
   return areas[d.phase].task;
 }
 function snapshot(){
   const record={hp:hero.hp,friend:partner.hp,x:hero.x,z:hero.z,roam:game.roam,book:game.book,
      zone:game.zone,daily:Almanac.snapshot(),road:Saga.snapshot(),visits:Interiors.snapshot()};
   for(const k of saveKeys)record[k]=game[k];
   return record;
 }
 // Keep two independent runs in the existing key. Replacing it with a
 // single setItem makes a failed write leave the original save intact.
 function store(current,previous){
   if(fieldDay)return true;
   if(practice)return true;
   try{
     const raw=JSON.stringify(previous?{...current,previous}:current);
     localStorage.setItem(slot,raw);
     lastStored=raw;
     return true;
   }catch{return false;}
 }
 function write(record){store(record,load()?.previous);}
 function enter(choice){
   const {current,previous}=runs();
   if(choice==='fresh'){
     const keep=current||previous;
     if(keep&&!store({},keep))return false;
   }else if(choice==='previous'){
     if(!previous||!store(previous,current))return false;
   }else if(choice!=='current'||!current)return false;
   trialHome=null;
   Interface.close();
   init(false,1,false,choice==='fresh'?{}:null);
   if(choice==='fresh')Opening.offer();
   else if(Interiors.resume())return true;
   else if((choice==='previous'?previous:current)?.party&&!game.party)notice('阿桂先回攤子了。打開人物簿，看看你們的約定。',5);
   return true;
 }
 function save(){
   if(game.phase>=8||game.battle||game.race||!hero.hp||game.mode==='defeat')return;
   write(snapshot());
 }
 // Page dismissal can happen between stops on the street or before the
 // room's delayed save. Patch only the last safe position of this run.
 function savePosition(){
   if(fieldDay)return;
   const indoor=game.mode==='interior';
   if(lastStored===undefined||!game.started||!hero.hp||game.phase>=8||game.battle||game.race)return;
   if(!indoor&&(!game.roam||!['play','pause','book','city','album','almanac'].includes(game.mode)))return;
   try{
     if(localStorage.getItem(slot)!==lastStored)return; // Another tab has moved on.
     if(lastStored===null){
       if(!indoor&&(direct||walkBridge||frontTour)&&game.paths.free(hero.x,hero.z))save();
       return;
     }
     const data=JSON.parse(lastStored);
     if(!checkpoint(data)||data.zone!==game.zone||data.phase!==game.phase)return;
     const point=indoor?Interiors.snapshot():hero;
     const dest=indoor?data.visits:data;
     if(indoor?(!point.room||point.room!==dest?.room):(!data.roam||data.visits?.room||!game.paths.free(point.x,point.z)))return;
     if(!Number.isFinite(point.x)||!Number.isFinite(point.z)||dest.x===point.x&&dest.z===point.z&&Math.floor(data.daily?.time)===Almanac.now())return;
     data.daily=Almanac.snapshot();
     dest.x=point.x;dest.z=point.z;
     store(data);
   }catch{} // A disabled or full store must not block leaving the page.
 }
 window.addEventListener('pagehide',savePosition);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)savePosition();});
 function remember(){
   if(trialHome)trialHome.book=game.book;
   // A photo or skill can be recorded mid-battle without overwriting the
   // safe checkpoint with combat HP, drops, or a temporary trial position.
   if(!game.battle&&!game.race&&game.phase<8&&game.mode!=='defeat'){save();return;}
   write({...load(),book:game.book});
 }
 function removeTeam(){
   if(game.gear)StreetGear.leave();
   if(hero.hold?.who)Brawl.release(hero);
   World.cast();
   enemies.length=0;shots.length=0;windTrail.length=0;
   game.battle=false;game.fence=null;game.target=null;game.finish=0;
 }
 function newFight(phase,bout=null){
   removeTeam();stop();game.phase=phase;game.battle=true;World.cast();
   game.roam=game.quiet=false;game.glide=hero.lift=0;
   camera.look=0;camera.scale=1;
   if(game.book.wins.includes(2))game.special=Math.min(100,game.special+20);
   const dark=game.round===2;
   const boost=phase===8?Math.min(1.77,.93+.084*(game.wave-1)):dark?1.42:1;
   function foe(kind,x,z,delay=0){
      const a=equip(actor(kind,x,z,x>hero.x?'left':'right',size[kind]),names[kind],-1,Math.round(plus[kind]*boost));
      a.delay=delay;a.aim=Math.atan2(hero.z-z,hero.x-x);a.stance=1;
      a.motion.heading=a.motion.look=a.motion.want=a.aim;
      enemies.push(a);allCast.push(a);
      return a;
   }
   if(phase===0){
     game.fence=[-6.91,5.56,25.72,34.498];
     const bull=foe('red',1.476,29.71,.33);foe('red',3.572,28.04,1.69);
     say(bull,'攔住他！讓赤猴仔先走！',2.63);hero.stance=1;
   }
   if(phase===3){
     game.fence=[-5.86,5.16,36.44,45.53];
     const x=hero.x>0?-1:1;
     foe('swift',x*3.68,41.97,.59);foe('red',-x*4.13,42.88,1.37);
     const big=foe('big',x*1.61,43.69,.92);
     big.name='赤巾大漢';say(big,'赤猴仔，走西街！這裡我擋。',2.15);
     announce('貳　公園截路');sound('warn');
   }
   if(phase===5){
     game.fence=[-31.21,-19.69,28.471,35.13];
     const boss=foe('hou',-26.57,31.65,.871);boss.purse=true;
     foe('pole',-29.64,29.83,1.371);foe('red',-24.972,33.172,.56);
     say(boss,'想拿回去？來搶啊！',2.33);
     announce('參　西街決勝');sound('bell');
   }
   if(phase===7&&bout){
     game.fence=bout.fence;
     for(const [kind,x,z,delay,hp,nickname] of bout.foes){
       const a=foe(kind,x,z,delay);
       if(hp)a.hp=a.max=hp;
       if(nickname)a.name=nickname;
     }
     say(enemies[0],bout.line,3.08);announce(bout.name,1.12);sound('bell');
   }
   if(phase===8){
     const w=game.wave;
     game.fence=[-6.91,5.56,25.72,34.498];
     areas[8].task='第 '+w+' 陣';
     const left=hero.x<0?1:-1;
     if(w%3===0){
       foe('tiger',left*4.24,29.74,.98);
       foe(w>=6?'pole':'swift',left*3.56,27.99,1.325);
       if(w>3)foe('big',left*2.26,32.481,1.64);
     }else{
       foe(w%3===2?'big':'red',left*2.44,28.79,.76);
       foe(w===1?'red':w%2===0?'swift':'pole',left*3.77,31.66,1.16);
       if(w>=2)foe(w%3===1?'big':'red',left*4.93,27.38,1.76);
     }
     if(w>=7&&w%2===0)foe('red',left*3.679,33.41,2.101);
     if(fieldDay)for(const o of items){
       if(o.x>-5&&o.x<5&&o.z>26&&o.z<34&&o.gone&&o!==hero.hold){
         o.durability=3;o.gone=false;
       }
     }
     announce('車輪戰　第 '+w+' 陣',1.26);sound('bell');
   }
   if(phase===9){
     const n=game.trial,t=Guide.trials[n];
     areas[9].area=t.place;areas[9].task=t.name;
     game.fence=[-6.88,6.812,27.078,35.778];
     if(n===0)foe('swift',2.501,31.24,.88);
     if(n===1){foe('pole',3.46,30.25,1.16);foe('red',1.66,32.45,.54);}
     if(n===2)foe('lion',2.22,31.65,1.13);
     const first=enemies[0];
     first.max=first.hp=[124,154,plus.lion][n];
     say(first,['跟得上我的腳步嗎？','篙一伸，你就進不來了！','讓我看看你這趟學的本領。'][n],1.75);
     announce(t.name,1.22);sound('bell');
   }
   if(game.party){
     if(phase===7)place(partner,hero.x-.92,hero.z+1.36,'right');
     else if(phase===8)place(partner,clamp(hero.x-.88,-6.42,5.05),clamp(hero.z-1.37,26.33,33.52),'right');
     else if(phase===3)place(partner,clamp(hero.x-1.14,-5.1,4.6),clamp(hero.z+.659,36.63,44.34),'downRight');
     else place(partner,clamp(hero.x+.629,-30.8,-19.89),clamp(hero.z+1.15,28.68,34.489),'left');
     partner.travel=[];partner.seeking=0;
   }
   for(const a of [hero,...(game.party?[partner]:[])]){
     a.x=clamp(a.x,game.fence[0]+.11,game.fence[1]-.11);
     a.z=clamp(a.z,game.fence[2]+.11,game.fence[3]-.11);
   }
   if(!fieldDay)StreetGear.enter(game.zone?World.props[game.zone]:seeds);
   game.combo=0;game.countdown=0;Tactics.reset();
 }
 function init(reset=false,round=1,fail=false,restore=null){
   lastStored=undefined;
   let data=reset?null:restore||load(true);
   const lost=game.falls,oldBest=game.best;
   if(walkVisit&&!reset&&!restore&&!checkpoint(data)){
     const zone=({tea:1,museum:4,school:6,kiku:7})[walkVisit],door=Interiors.doors[zone];
     const [x,z]=frontTour?World.entry[zone]:[door.x,door.z];
     data={phase:0,zone,x,z,roam:true,hp:100,friend:86,special:35,coins:zone>=6?28:0,daily:zone>=6?{time:swimTour?820:zone===6?490:roofTour?1052:930}:undefined,book:data?.book,
       visits:frontTour?{}:{room:swimTour?'pool':roofTour?'kRoof':door.room}};
   }
   if(walkBridge&&!reset&&!restore&&!checkpoint(data)){
     const [x,z]=World.entry[5];
     data={phase:0,zone:5,x,z,roam:true,hp:100,friend:86,special:35,book:data?.book};
   }
   if(direct&&!checkpoint(data))data={phase:7,party:false,coins:28,x:12.33,z:29.67,hp:100,friend:86,special:65,
    roam:true,book:data?.book,road:{step:'water'}};
   removeTeam();
   controls.reset();
   for(const k of saveKeys)game[k]=0;
   game.round=round;game.party=false;
   Guide.restore(data?.book);
   const valid=checkpoint(data);
   game.roam=!!(valid&&data.roam);
   if(valid){
     for(const k of saveKeys)if(k in data)game[k]=data[k];
   }
   Almanac.restore(valid?data.daily:null,valid?data.road?.step:null);
   Saga.restore(valid?data.road:null);
   Interiors.restore(valid?data.visits:null);
   Training.restore(data?.book);Dojo.restore(data?.book);Bond.restore(data);
   World.mount(valid&&Number.isInteger(data.zone)&&Wards.places[data.zone]?data.zone:0);
   if(game.zone&&game.phase!==7)game.roam=true;
   Object.assign(game,{started:!!valid,shake:0,hurt:0,bannerClock:0,toastClock:0,voice:null,combo:0,
     textTime:0,hitstop:0,slow:0,mode:'play',countdown:0,finish:0,dash:0,modal:null});
   const hp=100+game.maxBonus+(game.book.wins.includes(0)?10:0);
   let x=valid?data.x:START.x,z=valid?data.z:START.z;
   if(!game.paths.free(x,z))[x,z]=World.entry[game.zone];
   place(hero,x,z,'right');equip(hero,'阿泉',1,hp);
   place(partner,11.2,26.74,'downLeft');equip(partner,'阿桂',1,86);
   if(game.party)place(partner,x,z,'downLeft');
   if(valid){
     hero.hp=clamp(data.hp||hp,1,hp);partner.hp=clamp(data.friend||43,1,86);
     if(game.party){
       const px=x-.94,pz=z+.55;if(game.paths.free(px,pz))place(partner,px,pz,'downLeft');
     }
   }
   stop();game.wave=0;restock();
   Morning.sync();Routines.sync(true);
   if(fail){
     game.falls=lost+1;game.best=Math.max(oldBest,game.best);hero.hp=hero.max;partner.hp=86;
     game.special=Math.max(game.special,50);notice('再來一次，體力已回滿',1.65);
   }
   if(!valid){
     if(reset)try{localStorage.removeItem(slot);}catch{}
     if(!fail)game.special=35;
     newFight(0);
   }else if(fail&&[2,4].includes(game.phase)){
     const phase=game.phase===2?3:5,spot=phase===3?camp:alley;
     place(hero,spot.x,spot.z,phase===3?'downRight':'left');
     newFight(phase);
   }else if(fail&&game.phase===0){
     place(hero,START.x,START.z,'right');newFight(0);
   }else if(fail&&game.phase===7&&Saga.bout()){
     Saga.fight(true);
   }
   updateLens(0,true);
 }
 function restock(){
   flashes.length=items.length=drops.length=0;
   if(!fieldDay)return; // Main story stock belongs to a single fight, never to a conversation.
   for(const [kind,x,z,yaw=.13] of game.zone?World.props[game.zone]:seeds){
     const [name,power]=itemDef[kind];
     items.push({x,z,y:heightAt(x,z),kind,name,power,yaw,durability:3,gone:false});
   }
 }
 function changeZone(id,returning=false){
   if(!Number.isInteger(id)||!Wards.places[id]||!Guide.safe()||!hero.hp||game.race)return false;
   if(Guide.waiting())explore();
   stop();controls.reset();game.speakingTo=null;
   if(hero.hold)Brawl.release(hero);
   removeTeam();
   game.road.spots[game.zone]=[hero.x,hero.z];
   const [x,z]=game.road.spots[id]||World.entry[id];
   World.mount(id);
   const [a,b]=game.paths.free(x,z)?[x,z]:World.entry[id];
   for(const who of [hero,partner]){
     const main=who===hero,other=game.paths.free(a-1,b+.46);
     const hp=who.hp;
     equip(who,who.name,1,who.max);who.hp=clamp(hp||38,1,who.max);
     if(main||game.party)place(who,main||!other?a:a-1,main||!other?b:b+.46,'upRight');
     else place(who,11.2,26.74,'downLeft');
     who.aim=who.motion.want;
   }
   Object.assign(game,{started:true,roam:true,quiet:false,glide:0,glideWait:0,voice:null,toastClock:0,
     bannerClock:0,combo:0,textTime:0,hitstop:0,slow:0,shake:0,artDelay:0,hurt:0});
   restock();Guide.resetLens();Saga.enterZone(id);Morning.sync();
   Routines.sync(true);
   updateLens(0,true);refreshTime();save();
   if(!returning){announce(Wards.places[id][0]+'　'+Wards.places[id][2],1.62);sound('pick');}
   return true;
 }
 function clash(bout){
   if(game.battle||!bout||!hero.hp)return;
   stop();if(hero.hold)Brawl.release(hero);controls.reset();restock();
   const [x,z]=bout.spawn;
   const mateHP=partner.hp;
   game.party=game.book.invited&&!bout.solo;game.started=true;
   for(const who of [hero,partner]){
     const hp=who.hp;equip(who,who.name,1,who.max);
     who.hp=clamp(hp||43,1,who.max);
   }
   if(!game.party)Bond.stand();
   partner.hp=Math.max(1,mateHP);place(hero,x,z,'right');hero.aim=0;
   game.toastClock=0;game.round=1;
   newFight(7,bout);
   if(bout.solo){const k=allCast.indexOf(partner);if(k>=0)allCast.splice(k,1);}
   updateLens(0,true);
 }
 function explore(){
   if(!Guide.safe())return false;
   if(game.battle)removeTeam();
   game.started=true;game.roam=true;game.quiet=false;
   game.voice=null;game.textTime=game.bannerClock=game.toastClock=0;
   if(hero.hold)Brawl.release(hero);
   hero.vx=hero.vz=hero.guard=hero.lift=game.glide=0;
   hero.act=null;stop();save();return true;
 }
 function resumeStory(){
   if(Morning.active()){Morning.guide();return;}
   if(!game.roam)return;
   if(game.phase===7&&Saga.active()){Saga.guide();return;}
   if(game.zone)changeZone(0,true);
   stop();game.glide=hero.lift=0;
   game.quiet=false;Guide.resetLens();
   if(game.phase===0){
     save();
     if(dist(hero,START)<.48)beginOpening();
     else walk(START,'opening');
   }else{
     game.roam=false;if(game.phase===4)Morning.sync();save();
     if(game.phase!==7)walkGoal();
     else Interface.challenge();
   }
 }
 function beginOpening(){
   place(hero,START.x,START.z,'right');hero.aim=0;game.started=false;
   hero.vx=hero.vz=hero.lift=0;game.toastClock=0;newFight(0);
 }
 function startTrial(i,retry=false){
   if(!Guide.trials[i]||!Guide.unlocked(i))return;
   if(!retry){
     if(!Guide.safe())return;
     if(Guide.waiting())explore();
     save();trialHome=snapshot();
   }
   if(!trialHome)return;
   const home=trialHome;
   init(false,1,false,{...home,zone:Guide.trials[i].zone});
   place(hero,-2.31,31.13,'right');hero.hp=hero.max;hero.stance=1;
   Object.assign(game,{party:false,started:true,trial:i,special:40,round:1});
   place(partner,11.2,26.74,'downLeft');
   newFight(9);updateLens(0,true);
 }
 function endTrial(win){
   if(!trialHome)return;
   const i=game.trial,t=Guide.trials[i],first=win&&!game.book.wins.includes(i);
   const home=trialHome;trialHome=null;
   home.book=game.book;
   if(first){
     home.book.wins.push(i);home.coins+=t.money;
     if(i===0)home.hp+=10;
   }
   init(false,1,false,home);save();
   if(win){sound('win');Book.trialResult(i,first);}
 }
 function record(){
   try{return Number(localStorage.getItem('fist.best.'+(game.party?'pair':'one')))||0;}catch{return 0;}
 }
 function recordWave(){
   if(game.phase===8&&game.wave-1>record()){
     try{localStorage.setItem('fist.best.'+(game.party?'pair':'one'),String(game.wave-1));}catch{}
   }
 }
 function challenge(together){
   init();
   World.mount(0);restock();game.evening=0;
   place(hero,START.x,START.z,'right');hero.hp=hero.max;
   game.party=!!together&&Bond.unlocked();partner.hp=partner.max;
   if(!game.party)Bond.stand();
   Object.assign(game,{started:true,round:2,special:55,wave:1,wins:0,best:0,elapsed:0,falls:0,parries:0,thrown:0,hpLoss:0});
   newFight(8);updateLens(0,true);
 }
 function clear(){
   const phase=game.phase;
   if(phase===9){endTrial(true);return;}
   Brawl.collectAll();removeTeam();stop();
   if(hero.hold?.kind==='person')Brawl.release(hero);
   if(game.party&&partner.hp<=0){partner.hp=36;partner.down=partner.flat=0;partner.gone=false;}
   sound('win');
   if(phase===7){Saga.won();return;}
   if(phase===8){
     game.wave++;recordWave();hero.hp=Math.min(hero.max,hero.hp+17);partner.hp=Math.min(partner.max,partner.hp+24);
     if(hero.hold)Brawl.release(hero);
     hero.stance=1;game.special=Math.min(100,game.special+12);
     newFight(8);notice('守住一陣，回復體力與氣力',1.39);return;
   }
   if(phase===0){
     game.phase=1;announce('廟埕解圍');notice('點上方任務可帶路，去東邊找阿桂',3.61);
   }
   if(phase===3){
     game.phase=4;Morning.sync();Training.refresh();announce('領悟　闖步靠肩');
     notice('赤猴仔跑往西街。見他架起雙臂，用「靠」撞開！',3.21);
   }
   if(phase===5){
     game.phase=6;Morning.westStreet();return;
   }
   save();
 }
 function stop(){
   if(game.gear&&game.goal?.type==='take')game.gear.choice=null;
   game.route=[];game.goal=null;game.auto=false;game.input=null;
 }
 const current=()=>{
   if(game.goal?.type==='door')return {area:Wards.places[game.zone][0],seal:'遊',task:game.goal.point.label,goal:game.goal.point};
   if(game.goal?.type==='crossing')return {area:'臺北橋',seal:'遊',task:'過橋到'+game.goal.point.name,goal:game.goal.point};
   if(game.goal?.type==='work')return {area:'街坊委託',seal:'託',task:'去找'+game.goal.point.name,goal:game.goal.point};
   if(game.goal?.type==='friend')return {area:'街坊閒談',seal:'訪',task:'去找'+game.goal.point.name,goal:game.goal.point};
   if(game.roam&&!game.battle&&game.zone>=6)return {area:Wards.places[game.zone][0],seal:game.zone===6?'學':'逛',task:Interiors.door()?.label||'到門口',goal:null};
   if(Morning.active())return Morning.current();
   if(game.phase===7&&Saga.active())return Saga.current();
   if(game.zone&&game.phase<8)return {area:Wards.places[game.zone][0],seal:'遊',task:game.phase===7?'回艋舺接案':'回艋舺接主線',goal:null};
   if(!game.roam)return areas[game.phase];
   const visiting=game.goal?.type==='visit';
   return {area:visiting?'走訪中':'自由遊覽',seal:'遊',task:visiting?game.goal.point.name:game.phase===0?'回廟口迎戰':game.phase===7?'白鷺案與車輪戰':areas[game.phase].task,goal:visiting?game.goal.point:null};
 };
 function buy(v){
   const [name,desc,price,kind,n]=v;
   let reason=unavailable(v);
   if(reason)return reason;
   game.coins-=price;
   const seller=Portraits.id(game.shop?.a);
   if(seller&&People.seen(seller)&&!game.book.trades.includes(seller))game.book.trades.push(seller);
   if(kind==='health'||kind==='both')hero.hp=Math.min(hero.max,hero.hp+n);
   if(kind==='both'&&game.party)partner.hp=Math.min(partner.max,partner.hp+n);
   if(kind==='life'){game.maxBonus=n;hero.hp=hero.max=100+n+(game.book.wins.includes(0)?10:0);}
   if(kind==='damage')game.damage=n;
   if(kind==='guard')game.rank=n;
   if(kind==='qi')game.special=100;
   sound('coin');save();return name+'　'+desc;
 }
 function unavailable(v){
   const [name,desc,price,kind]=v;
   if(kind==='life'&&game.maxBonus||kind==='damage'&&game.damage||kind==='guard'&&game.rank)return '已習得';
   if(kind==='health'&&hero.hp>=hero.max||kind==='both'&&hero.hp>=hero.max&&(!game.party||partner.hp>=partner.max))return '體力已滿';
   if(kind==='qi'&&game.special>=100)return '氣力已滿';
   const gate=Training.shopHint(kind);
   if(gate)return gate;
   if(game.coins<price)return '錢不夠';
   return '';
 }
 function stalls(){
   return World.stores([
      {a:caneStand,id:'cane',name:'阿水伯的甘蔗車',short:'甘蔗車',tag:'補氣力',title:'自己削的甘蔗。這一節甜，留給你。'},
      {a:vendor,id:'tea',name:'阿春婆的點心攤',short:'點心攤',tag:'回體力',title:'坐一下。拳頭再硬，也要先吃飽。'},
      {a:teacher,id:'school',name:'公園練拳場',short:'練拳場',tag:'學拳法',title:'腳跟先站穩，出拳才有力氣。'}
   ]);
 }
 function otherBank(){
   const toWest=hero.z>=Crossing.middle;
   return {x:Crossing.x,z:toWest?Crossing.far-8:Crossing.near+8,y:0,name:toWest?'三重埔':'大稻埕'};
 }
 function crossRiver(){
   if(game.zone!==5||!game.roam||game.battle||game.race||game.mode!=='play')return;
   game.quiet=false;game.glide=hero.lift=0;Guide.resetLens();
   walk(otherBank(),'crossing');
 }
 function nearby(){
   if(game.battle||game.race)return null;
   if(Morning.active()&&!game.zone&&dist(hero,Morning.goal())<2.08)return {kind:'local',o:Morning.goal(),text:'談'};
   if(!game.zone&&game.phase===7&&!Morning.active()&&!game.party&&dist(hero,partner)<1.58&&(!Saga.current().goal||dist(hero,Saga.current().goal)>2.08))return {kind:'friend',o:partner,text:'談'};
   const door=Interiors.door();
   if(door&&dist(hero,door)<1.93)return {kind:'door',o:door,text:'入'};
   const neighbour=Saga.nearby();
   if(neighbour)return neighbour;
   const dest=current().goal;
   if(!game.roam&&(game.phase===1||game.phase===6)&&dist(hero,dest)<2.1)return {kind:'talk',o:dest,text:'談'};
   const point=Guide.closest(),stall=stalls().find(s=>dist(hero,s.a)<1.923);
   if(point&&(!stall||dist(hero,point)<dist(hero,stall.a)||!Guide.done(point.id)&&dist(hero,point)<1.05))
     return {kind:'visit',o:point,text:'訪'};
   if(stall)return {kind:'shop',o:stall.a,text:stall.id==='school'?'學':'買',shop:stall};
   if(game.zone===5&&game.roam&&!game.auto&&Math.abs(hero.x-Crossing.x)<3.22&&
      (hero.z>Crossing.near-1&&hero.z<Crossing.near+9.24||hero.z<Crossing.far+1))
     return {kind:'cross',text:'橋',o:otherBank()};
   return null;
 }
 function interact(n){
   if(!n||game.battle)return;
   if(n.kind==='door'){Interiors.enter();return;}
   if(n.kind==='visit'){Guide.visit(n.o);return;}
   if(n.kind==='exit'){City.open();return;}
   if(n.kind==='cross'){crossRiver();return;}
   stop();hero.act=null;hero.guard=0;hero.vx=hero.vz=0;
   if(hero.hold)Brawl.release(hero);
   place(hero,hero.x,hero.z,hero.face);
   hero.aim=Math.atan2(n.o.z-hero.z,n.o.x-hero.x);
   hero.motion.want=hero.motion.heading=hero.motion.look=hero.aim;
   WalkRig.turn(n.o,hero.x-n.o.x,hero.z-n.o.z);
   n.o.motion.look=n.o.motion.heading=n.o.motion.want;
   for(const a of [hero,n.o]){
     const facing=a.motion.heading;
     WalkRig.make(a);
     a.motion.heading=a.motion.look=a.motion.want=facing;
     WalkRig.update(a,0,0,1/60,false,facing);
     a.stance=0;
   }
   game.textTime=game.toastClock=game.bannerClock=0;
   if((n.kind==='local'||n.kind==='talk')&&People.first(n.o,()=>{Interface.close();interact(n);}))return;
   if(n.kind==='friend'){People.talk(n.o);return;}
   if(n.kind==='local'){
     if(n.o.timetable){Routines.talk(n.o);return;}
     if(Morning.talk(n.o))return;
     if(People.interrupt(n.o))return;
     Saga.talk(n.o);return;
   }
   if(n.kind==='shop'){Interface.shop(n.shop);return;}
   if(game.phase===1)Morning.direction();
   else if(game.phase===6)Morning.returnBag();
 }


 function walk(point,type='ground'){
   if(game.mode!=='play'||!point||!hero.hp)return;
   if(['meet','friend','invite','work','door'].includes(type)&&game.roam){game.quiet=false;game.glide=hero.lift=0;Guide.resetLens();}
   game.started=true;
   let dest={x:point.x,z:point.z};
   const fence=game.fence;
   if(fence){
     dest.x=clamp(dest.x,fence[0],fence[1]);
     dest.z=clamp(dest.z,fence[2],fence[3]);
   }
   const route=game.paths.find(hero,dest);
   if(!route?.length){notice('這裡走不過去，換個落腳處',1.32);return;}
   game.route=route;game.goal={point,type,dest};game.auto=type!=='ground';
   Brawl.fx('glint',route[route.length-1],.124);
 }
 function walkGoal(){
   if(game.mode!=='play')return;
   if(game.roam&&!game.battle&&game.zone>=6){Interiors.approach();return;}
   if(Morning.active()){Morning.guide();return;}
   if(!game.battle&&game.phase===7&&Saga.active()){Saga.guide();return;}
   if(game.roam){resumeStory();return;}
   if(game.battle){
      const foe=Brawl.seek(hero,30,null,true);if(foe)walk(foe,'attack');
      return;
   }
   const goal=current().goal;
   if(!goal){Interface.challenge();return;}
   if((game.phase===1||game.phase===6)&&dist(hero,goal)<2.05){interact(nearby());return;}
   walk(goal,goal.motion?'meet':'quest');
 }
 function arrived(){
   const g=game.goal;stop();if(!g)return;
   if(g.type==='door'){Interiors.enter(null,g.visit);return;}
   if(g.request){Requests.arrive(g.request);return;}
   if(g.type==='crossing'){
     if(dist(hero,g.point)<.85){save();announce(g.point.name+'　橋頭',1.92);}
     return;
   }
   if(g.type==='work')Guide.atJob(Guide.jobs.find(j=>guides[j.giver]===g.point));
   else if(g.type==='invite'){Bond.join(true);}
   else if(g.type==='visit'){Guide.visit(g.point);}
   else if(g.type==='opening'){beginOpening();}
   else if(g.type==='home'){save();notice('已回到廟口，點上方任務可繼續主線',2.6);}
   else if(g.type==='friend'&&dist(hero,g.point)<2.41){interact({kind:'friend',o:g.point});}
   else if(g.type==='meet'){
     if(g.store&&dist(hero,g.point)<2.25){
       const shop=stalls().find(v=>v.a===g.point);
       if(shop){interact({kind:'shop',o:g.point,shop});return;}
     }
     if(Saga.isLocal(g.point)&&dist(hero,g.point)<2.36){interact({kind:'local',o:g.point});return;}
     const talking=!game.roam&&(game.phase===1||game.phase===6)&&g.point===current().goal;
     const stall=talking?null:stalls().find(v=>v.a===g.point&&dist(v.a,hero)<2);
     const n=stall?{kind:'shop',o:stall.a,shop:stall}:nearby();
     if(n)interact(n);
   }else if(g.type==='attack'||g.type==='take'){
     if(game.gear&&g.type==='take'&&items.includes(g.point)){
       if(!game.gear.reachable(g.point)||hero.hold)return;
       game.gear.choice=g.point;
     }
     Brawl.press(g.type==='take'?'take':'fist');
   }
 }
 function tick(dt){
   if(game.mode!=='play')return;
   if(game.finish>0){
     game.finish-=dt;
     if(game.finish<=0){
       if(game.fieldDay&&game.phase===0){game.fieldDay.end(!!hero.hp);return;}
       if(!hero.hp)Interface.defeat();
       else clear();
     }
   }else if(!game.battle&&game.phase===7)Saga.tick(dt);
   else if(!game.roam&&game.phase===2&&dist(hero,camp)<1.65)newFight(3);
   else if(!game.roam&&game.phase===4&&dist(hero,alley)<1.66){
     stop();Morning.faceOff(()=>newFight(5));
   }
 }
 return {fieldDay,practice,scene,direct,walkBridge,walkVisit,roofTour,frontTour,swimTour,init,save,savePosition,remember,runs,chapter,enter,explore,resumeStory,startTrial,endTrial,clear,record,challenge,current,stalls,stock,buy,unavailable,nearby,interact,walk,walkGoal,arrived,tick,stop,changeZone,clash,crossRiver,otherBank};
})();
