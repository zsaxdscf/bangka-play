'use strict';
// Progress comes from keeping a promise, never from replaying dialogue.
// invited persists while a duel, a trial or the arena temporarily changes the team.
const Bond=(()=>{
 const b=()=>game.book;
 const threshold=()=>Training.chapter()>=3&&Saga.step()!=='back';
 const signed=()=>b().errands.gui===3&&!!b().echoes.page;
 const unlocked=()=>signed()&&!!b().echoes.exam;
 const ready=()=>signed()&&!unlocked()&&threshold();
 const stage=()=>unlocked()?4:signed()?3:b().errands.gui===3?2:game.phase===7&&!Morning.active()?1:0;
 const text=()=>hasNews()?'阿桂想和你聊聊「'+Keepsakes.next('gui')[3]+'」。':['第一回結束後，再找阿桂聊聊。','聊聊「一小截綠線」，幫忙補好書袋。','回甘蔗攤，跟她約好一件事。',ready()?'到甘蔗攤赴約，別讓她等。':'新公園散場後，等隔天早上再赴約。',b().invited?'同行中。單獨比試時，她會在場邊等你。':'可以邀阿桂同行，或各自去逛逛。'][stage()];
 const label=()=>unlocked()?'知心':signed()?'有約':stage()===2?'信任':'熟識';
 const hasNews=()=>unlocked()&&!!Keepsakes.next('gui');
 const status=()=>hasNews()?'新話':unlocked()?b().invited?'同行':'可邀請':ready()?'去赴約':null;
 function restore(data){
   b().invited=!!data?.book?.invited&&unlocked();
   b().outing=['win','late','knot'].includes(data?.book?.outing)?data.book.outing:'';
   b().confide=['tell','hide'].includes(data?.book?.confide)?data.book.confide:'';
   b().confideWithGui=!!b().confide&&data?.book?.confideWithGui===true;
   game.party=b().invited;
   // Direct-to-case and old saves may have skipped the first meeting. They
   // still get the card on the first visit, with no relationship credit.
 }
 function stand(byHero=false){
   if(byHero){
     const ok=game.paths.free(hero.x-.94,hero.z+.55);
     place(partner,hero.x-(ok?.94:0),hero.z+(ok?.55:0),'right');
   }else place(partner,11.2,26.74,'downLeft');
   partner.travel=[];partner.seeking=0;partner.vx=partner.vz=0;
 }
 function join(next){
   if(!unlocked()||game.phase!==7||game.battle||game.race||!hero.hp)return;
   if(next&&!game.party&&game.zone){Interface.close();Story.changeZone(0,true);}
   Interface.close();Story.stop();
   if(next&&!game.party&&dist(hero,partner)>2.22){
     Story.walk(partner,'invite');return;
   }
   game.speakingTo=partner;
   const lines=next?[[hero,'阿桂，今天我想跟妳一道走。妳有空嗎？'],[partner,b().echoes.page===2?'有啊。你要是又跑在前頭，我可不追你囉。':'等一下。你書袋的結又鬆了。……好了，走吧。']]:
     [[hero,'我要繞個遠路。晚點攤子見？'],[partner,'好。我回去換我阿爸吃口飯。你也記得吃！']];
   Interface.dialog(lines,()=>{
      game.speakingTo=null;
      game.party=b().invited=next;stand(next);World.cast();Story.save();sound('pick');
      notice(next?'阿桂同行　單獨比試時她會在場外等你。':'阿桂回甘蔗攤了。從人物簿可以再邀她。',3.4);
   },next?'一起走':'晚點見','阿桂　／　同行','gui');
 }
 function invite(){
   if(!unlocked()||game.phase!==7||game.race||game.battle)return;
   join(!b().invited);
 }
 function prompt(){
   const invited=unlocked()&&b().invited,able=unlocked()&&game.phase===7&&!game.battle&&!game.race;
   return '<button type="button" id="inviteGui" class="leafBtn'+(able?' filled':'')+'" '+(able?'':'disabled')+'>'+(invited?'分頭走':unlocked()?'邀請同行':'尚未同行')+'</button>';
 }
 function talk(lines,done,end='說好了'){
   game.speakingTo=partner;
   Interface.dialog(lines.map(([g,line])=>[g?partner:hero,line]),()=>{game.speakingTo=null;done();},end,'阿桂　／　放學後的約定','gui');
 }
 function date(){
   if(!ready()||game.zone||game.battle)return false;
   const run=b().echoes.page===2;
   talk(run?[[1,'慢吞吞的。我都把「阿泉遲到」寫了三遍。'],[0,'最後那個字多一撇。'],[1,'少來。老地方，從石燈跑到公園。輸的人替對方背書袋！']]:
     [[1,'頭一課。手給我。'],[0,'這回要綁幾捆甘蔗？'],[1,'一捆也沒有。你的書袋給我，這邊都快斷了。看好，從下面繞回來。']],
     ()=>run?race():Handwork.play('knot',()=>end('knot')) ,run?'到石燈邊起跑':'跟著她打結');
   return true;
 }
 function race(){
   Interface.close();Story.stop();Story.explore();
   const wide=camera.panorama;
   Guide.resetLens();controls.setPanorama(false);
   place(hero,9.62,28.73,'downLeft');place(partner,8.12,28.73,'downLeft');
   const target={x:3.09,z:38.82,name:'公園樹下',y:heightAt(3.09,38.82)};
   game.race={date:true,left:11,wide,target,route:game.paths.find(partner,target)||[target],first:''};
   updateLens(0,true);announce('石燈到公園　預備',.82);
   notice('點任務往公園跑，按「輕」搶先！',4);
 }
 function tick(dt){
   const q=game.race;q.left-=dt;
   const p=q.route[0],x=partner.x,z=partner.z;
   if(p&&q.left<10.15){
     const d=dist(partner,p),n=Math.min(1,dt*4.78/Math.max(.001,d));
     Brawl.move(partner,(p.x-x)*n,(p.z-z)*n);
     WalkRig.update(partner,partner.x-x,partner.z-z,dt);
     if(d<.14)q.route.shift();
   }
   const here=dist(hero,q.target)<1.37;
   if(!q.first&&(here||dist(partner,q.target)<1.37))q.first=here?'win':'late';
   if(!here&&q.left>0)return;
   game.race=null;Story.stop();game.glide=hero.lift=0;
   controls.setPanorama(q.wide);
   if(!here){
     stand();Story.save();notice('阿桂在攤前等你。再找她跑一趟吧！',3.5);return;
   }
   place(hero,2.62,38.31,'right');place(partner,3.84,38.32,'left');
   end(q.first);
 }
 function end(kind){
   const knot=kind==='knot';
   const lead=knot?[[0,'這裡怎麼留了一圈？'],[1,'掛水壺啊。你老是兩手抱著書，哪有手牽……拿水壺。']]:
    kind==='win'?[[1,'跑這麼快！書袋拿來。'],[0,'算了，我自己背。'],[1,'拿來啦。我想背著走一段，試試看像不像個女學生。']]:
      [[1,'我先到！來，替我背。'],[0,'妳怎麼把我的課本全裝進來了？'],[1,'誰叫你只借我一天。我昨晚捨不得睡。']];
   talk([...lead,[1,'阿泉，這個字我沒照著描。你認得嗎？'],[0,'泉。底下那一鉤，比我寫得還好。'],[1,'我先學你的名字。哪天你出遠門，我才知道信封上頭要怎麼寫。'],[0,'那我也得練一個字了。'],[1,'……「桂」的右邊，兩個土。別給我寫錯。']],()=>{
     b().echoes.exam=1;b().outing=kind;
     stand();Story.save();sound('bell');
     Book.open('people','gui');
   },'收下那張字帖');
 }
 return {restore,stage,hasNews,label,text,ready,unlocked,status,threshold,invite,prompt,join,stand,date,tick};
})();
