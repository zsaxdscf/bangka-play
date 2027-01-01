'use strict';
// Walking, commissions, and martial progress share one record with the story.
// Earned insight is derived from unique seals and paid jobs, never a repeat tap.
const Guide=(()=>{
 const arts=[
   {key:'rush',mark:'靠',name:'闖步靠肩',cost:0,cd:3.2,style:'破架',text:'往前撞碎藍色鐵架。趁對手腳軟連拳，倒地的小嘍囉可扛起。'},
   {key:'wheel',mark:'旋',name:'回身旋風腿',cost:3,cd:4.2,style:'解圍',text:'原地轉身掃倒四周對手。被包圍時留著用。'},
   {key:'counter',mark:'反',name:'聽勁反掌',cost:4,cd:3.6,style:'反擊',text:'等出招前半秒按。接住衝撞、掃腿後還掌，遇到震地得閃。'},
   {key:'flurry',mark:'連',name:'穿花連環掌',cost:5,cd:5.6,style:'連打',text:'近身打出三掌，末掌將人震倒。趁對手收招時貼上去。'}
 ];
 const jobs=[
  {id:'bag',name:'石燈下的約定',person:'阿春婆',actor:'elder',giver:1,text:'雪枝要搭水旺的車去接孩子。問清楚兩人在哪裡等，再回茶攤，替她找條繞過戲臺的路。',action:'畫出路線',ask:'雪枝在學堂那頭，水旺在東石燈。戲臺擋住了大路，還有哪條巷子能走？',reply:'接到孩子了！小的那個還以為先生不來，眼淚都快掉進我的杏仁茶裡了。',done:'雪枝趕上車，兩個孩子都接到了。阿春婆的攤子從此多了塊指路牌。',steps:['market','street','park'],money:12,insight:2},
  {id:'hall',name:'月臺上的老照片',person:'知客師父',actor:'monk',giver:4,text:'有位阿嬤上不了石階。去看正殿和相片，回來幫我把少了一層屋簷的圖補好，掛在臺階下。',action:'修補掛圖',ask:'上層的簷我畫好了。這塊剪下來的下簷，我怎麼比都歪一邊。你手穩，幫幫忙？',reply:'阿嬤看了老半天，指著最左邊那根柱子說，她先生以前就站在那裡等她。',done:'圖掛在月臺下。阿嬤一眼就找到了以前跟先生約好的那根柱子。',steps:['dragon','gate','main','@main'],money:16,insight:2},
  {id:'bell',name:'一聲鐘，兩道門',person:'阿河師兄',actor:'boxer',giver:6,text:'孩子們散在前後殿，喊破喉嚨也聽不見。找阿琴認路，再回虎門替我敲出集合的暗號。',action:'敲出暗號',ask:'阿琴說，聽到這一串鐘鼓，她就帶孩子往虎門走。手借我，我教你敲。',reply:'數過了，十二個，一個也沒漏。聽，最後那一下是回音。打拳也得聽這個空隙，石頭師兄懂。',done:'十二個孩子都在虎門集合了。學成回瀾腿後，可在武學參悟聽勁反掌。',steps:['bell','rear','tiger','@rear'],money:18,insight:2},
  {id:'album',name:'三進留影',person:'許掌櫃',actor:'dealer',giver:3,text:'女兒來信，想再從廟口走到後殿。替我挑三張相片，照她從小走的路裝成一本，寄給她。',action:'裝訂相簿',ask:'她離開艋舺時還不到這麼高。老說第一眼想看見咱們的廟門。來，你替她排。',reply:'信上我就寫：「囡仔，門開了。」後面留給相片說。',done:'許掌櫃把相簿寄出去了。封面上只有四個字，「回家的路」。',steps:['@oldfront','@main','@rear'],money:8,insight:1}
 ];
 const trials=[
  {name:'追風試步',rival:'青蜂',actor:'swift',seals:2,zone:4,place:'新公園・樹蔭下',money:10,bonus:'體力上限 +10',text:'青蜂繞到側邊才躍起。看準落腳處閃過，再回身擊倒他。'},
  {name:'長篙封街',rival:'長篙手與赤巾仔',actor:'pole',seals:5,zone:5,place:'臺北橋・碼頭',money:16,bonus:'拳腳傷害 +10%',text:'篙手愛拉開距離，直刺之後會橫掃。從側面靠近，別讓兩人夾住。'},
  {name:'金獅壓陣',rival:'金獅師',actor:'lion',seals:9,zone:2,place:'大龍峒・保安宮前',money:24,bonus:'每戰多 20 氣力',text:'金獅師能架拳、突進、震地。體力過半後招式更快，金光蓄滿前先躲開。'}
 ];
 const photoSteps={oldfront:['前殿舊照','home'],main:['正殿舊照','press'],rear:['後殿舊照','rear']};
 const station=id=>stations.find(s=>s.id===id);
 const labels={park:'公園',market:'露店',street:'石燈籠',dragon:'龍門',gate:'三川殿',main:'正殿月臺',bell:'東鐘樓',rear:'後殿',tiger:'虎門'};
 const name=id=>id[0]==='@'?photoSteps[id.slice(1)][0]:labels[id];
 function restore(data){
   const read=(key,allowed)=>allowed.filter(v=>Array.isArray(data?.[key])&&data[key].includes(v));
   const known=read('known',arts.map(a=>a.key));
   game.book={seals:read('seals',stations.map(s=>s.id)),photos:read('photos',Object.keys(photoSteps)),
     paid:read('paid',jobs.map(j=>j.id)),wins:read('wins',[0,1,2]),known,
     equipped:known.includes(data?.equipped)?data.equipped:known[0]||''};
   Morning.restore(data);People.restore(data);
   game.artDelay=game.artMax=game.glide=game.glideWait=game.trailClock=0;
   game.quiet=false;game.trial=-1;
   resetLens();
 }
 function insight(){
   const b=game.book;
   return b.seals.length+Saga.insight()+People.insight()+Routines.insight()+jobs.reduce((n,j)=>n+(b.paid.includes(j.id)?j.insight:0),0)
        -arts.reduce((n,a)=>n+(b.known.includes(a.key)?a.cost:0),0);
 }
 const art=key=>arts.find(a=>a.key===(key||game.book.equipped));
 const done=id=>id[0]==='@'?game.book.photos.includes(id.slice(1)):game.book.seals.includes(id);
 const ready=j=>j.steps.every(done)&&!game.book.paid.includes(j.id);
 const unlocked=i=>!!trials[i]&&!Training.trialHint(i);
 const waiting=()=>game.battle&&game.phase===0&&!game.started;
 const safe=()=>!game.battle||waiting();
 function notePhoto(id){
   if(!id||game.book.photos.includes(id))return false;
   game.book.photos.push(id);Story.remember();return true;
 }
 function atJob(j){
   if(!j||!ready(j)||game.battle||game.zone||game.race||dist(hero,guides[j.giver])>2.4)return;
   const a=guides[j.giver],i=jobs.indexOf(j);
   if(People.first(a,()=>atJob(j)))return;
   Story.stop();game.speakingTo=a;
   Interface.dialog([[a,j.ask]],()=>{
      game.speakingTo=null;
      Handwork.play(j.id,()=>{
        if(!ready(j))return;
        game.book.paid.push(j.id);game.coins+=j.money;Training.refresh();Story.save();sound('win');
        game.speakingTo=a;
        Interface.dialog([[a,j.reply]],()=>{
          game.speakingTo=null;
          Book.open('jobs',i,'收下 '+j.money+' 錢，悟性 +'+j.insight+'。'+(j.id==='bell'?'拳譜有了新線索。':'可在人物簿回看。'));
        },'收下謝禮',j.name);
      },()=>Book.open('jobs',i));
   },j.action,j.name);
 }
 function work(j){
    if(!ready(j)||!safe()||game.race)return;
    Interface.close();
    if(waiting())Story.explore();
    if(game.zone&&!Story.changeZone(0,true))return;
    Story.explore();const a=guides[j.giver];
    if(dist(hero,a)<1.81){atJob(j);return;}
    Story.walk(a,'work');
 }
 function learn(key){
   const q=art(key),b=game.book;
   if(!q)return false;
   if(!b.known.includes(q.key)){
     if(!Training.canStudy(q.key)||insight()<q.cost)return false;
     b.known.push(q.key);sound('bell');
   }else sound('ui');
   Dojo.setArt(q.key);Story.remember();return true;
 }
 function closest(){
   if(game.zone)return null;
   let best=null,range=1.85;
   for(const s of stations){
     const d=dist(hero,s);
     if(d<range&&game.paths.clear(hero,s,.04)){range=d;best=s;}
   }
   return best;
 }
 function visit(s){
   if(!s||game.battle||game.mode!=='play'||dist(hero,s)>2.1)return;
   Story.stop();hero.act=null;hero.lift=hero.vx=hero.vz=game.glide=0;
   const who=s.npc!=null?guides[s.npc]:null;
   if(who&&People.first(who,()=>{Interface.close();visit(s);}))return;
   if(who){
      hero.aim=Math.atan2(who.z-hero.z,who.x-hero.x);
      WalkRig.turn(hero,who.x-hero.x,who.z-hero.z);
      WalkRig.turn(who,hero.x-who.x,hero.z-who.z);
   }
   const fresh=!done(s.id);
   if(fresh){game.book.seals.push(s.id);Dojo.sync();}
   Story.save();sound(s.id==='bell'?'bell':fresh?'win':'ui');
   Book.visit(s,fresh);
 }
 function travel(id){
   if(!safe())return false;
   if(game.zone)Story.changeZone(0,true);
   const s=station(id);
   Interface.close();Story.explore();resetLens();
   if(id==='home'){Story.walk(START,'home');return true;}
   if(!s)return true;
   if(dist(hero,s)<1.12)visit(s);
   else Story.walk(s,'visit');
   return true;
 }
 function message(id){
   const j=jobs.find(j=>stations.find(s=>s.id===id)?.npc===j.giver&&game.book.paid.includes(j.id));
   if(j)return j.reply;
   if(game.book.paid.includes('bag')&&id==='park')return '「沒有你畫那條小路，我八成還繞著戲臺找人呢。下次也教孩子們認那塊牌子。」';
   if(game.book.paid.includes('bag')&&id==='street')return '「現在客人一來，我就說往阿春婆那塊牌子走。昨天連我娘都聽人講起了。」';
   if(game.book.paid.includes('bell')&&id==='rear')return '「剛才還有個小的學你打鼓。一路敲著飯盒回家，笑死我了。」';
   return '';
 }
 function resetLens(){
   camera.look=0;camera.scale=1;camera.fighting=false;camera.beforeFight=true;
   controls.setPanorama(true);
 }
 // At 90 simulation ticks per second a full bound covers 4.47 metres.
 const flightTime=.38,fullStep=4.47;
 function burst(){
   if(!game.roam||game.mode!=='play'||game.glideWait>0||!hero.hp)return;
   game.started=true;
   const v=controls.vector();
   game.glideAngle=v.strength>.06?Math.atan2(v.z,v.x):hero.aim;
   let span=1;
   if(game.route.length){
     // A short path needs a short step, otherwise arrival can snap the
     // runner straight down from the apex. Sum turns up to one full bound.
     let from=hero,remaining=['meet','friend','invite','work'].includes(game.goal?.type)?-1.17:-.04;
     for(const p of game.route){
       remaining+=dist(from,p);from=p;
       if(remaining>=fullStep)break;
     }
     span=clamp(remaining/fullStep,.09,1);
   }
   game.glideSpan=span;
   game.glide=game.glideTime=flightTime*(.56+.44*span);
   game.glideWait=.82;game.trailClock=0;
   hero.phase=hero.vx=hero.vz=0;
   sound('glide',hero);
 }
 // A* tests every segment from its actual corner. Finish each leg exactly,
 // including during a dash, so the next leg cannot clip a gate or shop post.
 function follow(a,dt,burst=0){
   const to=game.route[0],d=dist(a,to),last=game.route.length===1;
   const meet=last&&['meet','friend','invite','work'].includes(game.goal?.type);
   if(d<=(meet?1.17:last?.105:.001)){
     if(last&&burst)return; // Finish the landing before opening a visit.
     game.route.shift();
     if(!game.route.length){
       a.vx=a.vz=game.glide=a.lift=0;Story.arrived();
     }
     return;
   }
   const angle=Math.atan2(to.z-a.z,to.x-a.x);
   const pace=last&&!meet?clamp(d*2.73,.23,1):1;
   const stride=Emporium.shoes()?4.873:4.43;
   const speed=burst||mix(Math.min(stride,Math.hypot(a.vx,a.vz)),stride*pace,1-Math.exp(-dt*21));
   const len=Math.min(speed*dt,d),x=a.x,z=a.z;
   a.aim=angle;
   a.vx=burst?0:speed*cos(angle);a.vz=burst?0:speed*sin(angle);
   Brawl.move(a,(to.x-a.x)*len/d,(to.z-a.z)*len/d);
   if(Math.hypot(a.x-x,a.z-z)<len*.2&&game.goal){
     const goal=game.goal;
     goal.stuck=(goal.stuck||0)+dt;
     if(goal.stuck>.145){
       goal.stuck=0;goal.tries=(goal.tries||0)+1;
       const path=game.paths.find(a,goal.dest);
       if(path?.length&&goal.tries<=3)game.route=path;
       else{Story.stop();a.vx=a.vz=0;notice('前面有阻礙，稍微走開再帶路。');}
     }
   }
 }
 function glide(a,dt){
   // Keep the original travel and cooldown. Leave room for the rear foot
   // to push off and the leading foot to accept weight before the next step.
   const speed=(7.7+6.1*sin(PI*game.glide/game.glideTime))*game.glideSpan*flightTime/game.glideTime;
   a.phase=clamp(1-(game.glide-dt)/game.glideTime,0,1);
   const air=clamp((a.phase-.09)/.82,0,1);
   a.lift=1.36*air*(1-air)*(.2+.8*game.glideSpan);
   if(game.route.length){follow(a,dt,speed);game.glideAngle=a.aim;}
   else{
     a.aim=game.glideAngle;
     Brawl.move(a,cos(a.aim)*speed*dt,sin(a.aim)*speed*dt);
   }
   WalkRig.turn(a,cos(a.aim),sin(a.aim));
   game.glide=Math.max(0,game.glide-dt);
   if(!game.glide){a.lift=0;sound('step',a,'',1.29);Brawl.fx('dust',a,.07);}
 }
 function trail(a,dt,dx,dz){
   if(game.reduced||motionLimit.matches||a.phase<.20||a.phase>.77||Math.hypot(dx,dz)<.01)return;
   if((game.trailClock-=dt)>0)return;
   game.trailClock=.079;
   const echo=WalkRig.echo(a);
   echo.life=.104;
   windTrail.push(echo);
 }
 return {arts,jobs,trials,station,labels,photoSteps,name,restore,insight,art,done,ready,unlocked,waiting,safe,notePhoto,atJob,work,learn,
   closest,visit,travel,message,resetLens,burst,follow,glide,trail};
})();
