'use strict';
// A disposable outing uses the same classroom, pool, combat renderer and
// controls as the story. Reopening the tab resumes the current stop only.
const FieldDay=(()=>{
 const params=new URLSearchParams(location.search);
 const coverURL=image=>new URL('art/'+image+'.jpg',document.baseURI).href;
 const names={pool:'泳池練習',street:'雨中幫忙',temple:'廟埕實戰'};
 const memory={salt:false,swam:'',helped:'',push:0,slam:0};
 let last='start',screenNo=0;
 const setStop=key=>{
   last=key;screenNo++;
   const url=new URL(location.href);url.searchParams.set('stop',key);
   try{history.replaceState(null,'',url);}catch{}
 };
 const btn=(id,word,prime=false)=>'<button type="button" id="fd'+id+'" '+(prime?'data-primary':'')+'>'+word+'</button>';
 function action(id,fn){
   const el=byId('fd'+id);
   if(el)el.onclick=()=>{if(el.isConnected){streetAudio.unlock();fn();}};
 }
 function cover(image,place,title,body,buttons,extra=''){
   Interface.state('outing','<section class="fdCover" style="--fd-photo:url('+coverURL(image)+')">'+
     '<div class="fdArt'+(place==='入夜　艋舺'?' fdNight':'')+'" aria-hidden="true"></div><div class="fdPaper">'+
     '<small><i></i>'+place+'</small><h2>'+title+'</h2>'+body+'<footer>'+buttons+'</footer>'+extra+
     '</div></section>');
 }
 function intro(){
   setStop('start');
   cover('showa-school','昭和十一年　臺北','阿泉的一天',
    '<p>老師把六個一模一樣的玻璃瓶排在窗邊。隔壁的同學早把泳帽塞進了抽屜，就等下課鈴響。</p>',
    btn('Class','進教室',true)+'<a href="./">回本篇</a>',
    '<nav aria-label="從途中開始">'+['pool','street','temple'].map(s=>btn(s,names[s])).join('')+'</nav>'+
    '<div class="fdNote">可從任一段開始　·　不會覆蓋本篇進度</div>');
   action('Class',school);action('pool',pool);action('street',()=>street());action('temple',fightBrief);
 }
 function inside(room){
   // Start in the real school district with a fresh, non-persistent day.
   const d=Interiors.doors[6];
   Story.init(false,1,false,{phase:0,zone:6,x:d.x,z:d.z,roam:true,hp:100,friend:86,coins:28,
       daily:{time:room==='pool'?820:490},visits:{room}});
   if(!Interiors.resume())throw Error('school room unavailable');
 }
 function school(){
   setStop('school');inside('classroom');
   const q=PracticalLessons.menu.find(q=>q.key==='salt');
   if(!q)throw Error('missing salt lesson');
   Classroom.lesson(q,()=>{
     memory.salt=true;sound('win');
     const dismiss=()=>pool();
     dismiss.badge='答對了！下課後，直也在水泳場等你。';
     return dismiss;
   },pool);
 }
 function pool(){
   setStop('pool');inside('pool');
   Swimming.open(false);
   Swimming.divePractice();
 }
 function street(score){
   if(score)memory.swam=score.race?'游完比賽':score.win===1?'對決勝出':score.win===0?'水中平手':'完成對決';
   setStop('street');
   const seq=screenNo;
   Interface.state('outing','<div class="fdWait" role="status">午後，龍山寺口下起雨來。</div>');
   const root=byId('layer');
   const host=document.createElement('div');
   host.className='fdStreet';
   const finish=msg=>{
     if(!host.isConnected||seq!==screenNo||!['bucket','jasmine','pass'].includes(msg))return;
     memory.helped=msg==='bucket'?'接雨水洗木屐':msg==='jasmine'?'給茉莉澆了水':'';
     fightBrief();
   };
   // The private host may redirect HTML paths. All art and markup ship
   // with the interaction code, and this scene makes no extra request.
   try{
     const shadow=host.attachShadow({mode:'open'});
     root.replaceChildren(host);
     mountRainBench(host,shadow,finish);
   }catch(error){
     if(seq!==screenNo)return;
     console.error('Unable to display the bench visit',error);
     cover('walk-temple','艋舺　龍山寺口','雨還沒停',
      '<p>點心攤暫時沒有載入。可重試或先去廟埕。</p>',btn('Retry','重新載入',true)+btn('Next','去廟埕'));
     action('Retry',()=>location.reload());action('Next',fightBrief);
   }
 }
 function fightBrief(){
   setStop('temple');
   cover('walk-temple','傍晚　龍山寺廟埕','甘蔗攤前',
    '<p>「阿泉，快來！」阿桂的聲音從廟埕傳來。兩個赤巾仔攔在攤子前，阿水伯把錢袋往身後一藏。</p>'+
    '<p class="fdTip">原地按「架」擋拳。按「拾」拿起攤邊的長凳，近身連按兩次「拳」推、砸，或按「投」擲出。砸空也會失去長凳。</p>',
    btn('Fight','上前幫忙',true)+btn('Wrap','結束試玩'));
   action('Fight',fight);action('Wrap',()=>end(null));
 }
 function fight(){
   setStop('temple');
   memory.push=memory.slam=0;
   Story.init();
   Almanac.set(1040,false);
   Interface.close();
   // The spare bench belongs to the cane stall, not the one just dried.
   const bench=items.find(o=>o.kind==='bench');
   if(bench){
     bench.x=hero.x+.51;bench.z=hero.z+.79;bench.y=heightAt(bench.x,bench.z);
     bench.yaw=-.24;
   }
   const other=items.find(o=>o.kind==='cane');
   if(other&&dist(other,hero)<1.4)other.x-=.42;
   game.started=false;game.toastClock=0;game.textTime=0;
   updateLens(0,true);dirty=true;
 }
 function hit(move){if(move==='benchPush')memory.push++;else if(move==='benchSlam')memory.slam++;}
 function pause(){
   if(game.mode!=='play')return;
   Interface.state('outing','<section class="fdPause" role="dialog" aria-label="廟埕暫停"><h2>廟埕暫停</h2>'+
    '<p>長凳在手時，近身按兩次「拳」會連擊。收招時留意另一個對手。</p><footer>'+
    btn('Resume','繼續',true)+btn('Replay','重打這場')+btn('Done','結束試玩')+'</footer></section>');
   action('Resume',Interface.close);action('Replay',fight);action('Done',()=>end(null));
 }
 function end(won){
   controls.reset();
   if(won!==null)sound(won?'win':'ui');
   const day=[memory.salt?'解開鹽花題':'',memory.swam,memory.helped].filter(Boolean);
   const lines=[game.parries+' 次架開',game.thrown+' 次投擲',memory.push+memory.slam+' 次凳擊命中'];
   cover('walk-temple','入夜　艋舺',won?'廟埕靜了下來':won===false?'歇一口氣':'阿泉的一天',
     (day.length?'<p>'+day.join('　·　')+'</p>':'')+
     (won!==null||game.started&&game.battle?'<p class="fdTip">'+lines.join('　　')+'</p>':'')+
     '<p>今天的練習不會改動本篇存檔。</p>',
      '<a class="fdPrime" href="./">回本篇</a>'+btn('Again','再打一場')+btn('Back','重走一天'),
      '<div class="fdNote"><a href="./gear.html">前往廟埕試招</a></div>');
   action('Again',fight);action('Back',()=>location.replace('?day=2'));
 }
 function start(){
   game.fieldDay={street,hit,pause,end,dived(){memory.swam='潛水躲過躍踢';}};
   document.title='阿泉的一天｜艋舺拳路・整版試玩';
   const stop=params.get('stop');
   if(stop==='gear'){GearLab.start();return;}
   if(stop==='school'){school();return;}
   if(stop==='pool'){pool();return;}
   Story.init();
   if(stop==='street'){street();return;}
   if(stop==='temple'){fightBrief();return;}
   intro();
 }
 return {start};
})();
