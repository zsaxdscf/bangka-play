'use strict';
// Only stable ids are kept. The districts recycle their actors, so never
// retain a live character or an on-screen dialog in a save.
const People=(()=>{
 const {index,id,art,paint}=Portraits;
 const b=()=>game.book;
 const unique=(list,check)=>[...new Set(Array.isArray(list)?list.filter(check):[])];
 const known=k=>Object.hasOwn(index,k);
 function restore(data){
   b().people=['quan',...unique(data?.people,k=>k!=='quan'&&known(k))];
   b().chats=unique(data?.chats,k=>b().people.includes(k));
   b().errands=Errands.restore(data?.errands);
   b().echoes=Keepsakes.restore(data?.echoes);
   b().visits=unique(data?.visits,k=>seen(k)&&Smalltalk.has(k));
   b().trades=unique(data?.trades,k=>seen(k));
 }
 const seen=k=>b().people.includes(k);
 const note=a=>{
   const k=id(a);
   if(!k||k==='quan'||!seen(k)||b().chats.includes(k))return;
   b().chats.push(k);Story.remember();
 };
 const insight=()=>Errands.total();
 function card(k,done,replay=false){
   const p=index[k],name=p.name,zone=Saga.names[p.zone],short=name.length<=4;
   const label=replay?(k==='quan'?'主角':'回顧'):'初遇';
   const html='<article class="cameo" role="dialog" aria-label="'+label+'・'+name+'">'+
     '<div class="printScene"><div class="brushed"></div><div class="roundSun"></div><div class="threadLine"></div>'+art(k)+
     '<span class="nameSeal">'+label+'</span></div><div class="printWords"><div class="printPlace"><i></i>'+zone+'　／　'+p.job+'</div>'+
     '<h1 class="'+(short?'':'longName')+'">'+name+'</h1><div class="bkRule"></div>'+
     '<p>'+p.bio+'</p><blockquote>「'+p.quote+'」</blockquote>'+
     '<footer><span>'+(replay?'人物簿':'街圖・人物簿')+'</span><button type="button" data-primary id="meetContinue">'+(replay?'返回':'繼續')+' <i></i></button></footer></div></article>';
   Interface.state('introduction',html);paint(k);sound('talk');
   byId('meetContinue').onclick=()=>{
      if(!seen(k)){b().people.push(k);Story.remember();}
      done();
   };
 }
 function first(a,done){
   const k=id(a);if(!k||seen(k)||k==='quan')return false;
   card(k,done);return true;
 }
 function interrupt(a){
   // Main beats and the three witnesses keep their existing priority.
   if(Saga.active()&&a===Saga.current().goal)return false;
   const k=id(a);
   if(!k)return false;
   if(Saga.active()&&['picker','apprentice','boat'].includes(k)&&!(game.road.bonds&(1<<['picker','apprentice','boat'].indexOf(k))))return false;
   if(!Errands.pending(k)&&!(seen(k)&&b().chats.includes(k)&&Keepsakes.next(k)))return false;
   talk(a);return true;
 }
 function location(k){
   if(Routines.has(k))return Routines.placeOf(k);
   if(k==='gui'&&game.party)return game.zone;
   return index[k].zone;
 }
 function canFind(k){
   if(k==='quan'||game.battle&&!Guide.waiting()||game.race)return false;
   if(['hou','sao','tiger','thiam'].includes(k))return Morning.active()&&({hou:'collect',sao:'visit',tiger:'west'})[k]===b().preface;
   if(k==='master'&&!Morning.active()&&(!Saga.active()||['duel','ended'].includes(Saga.step())))return false;
   return true;
 }
 function find(k){
   if(!canFind(k))return;
   if(Routines.has(k)||Routines.listed(k)&&!Routines.at(k)){Daybook.find(k);return;}
   const z=location(k);Interface.close();Story.stop();
   if(Guide.waiting())Story.explore();
   if(z!==game.zone&&!Story.changeZone(z,true))return;
   const a=Morning.route(k)?Morning.goal():k==='gui'?partner:World.locals().find(who=>id(who)===k);
   if(!a){notice('一時找不到人，晚點再來。');return;}
   game.quiet=false;game.glide=hero.lift=0;
   if(k==='gui'&&game.party||dist(hero,a)<1.97)Story.interact({kind:'friend',o:a});
   else Story.walk(a,'friend');
 }
 function talk(a){
   if(!a||game.battle)return;
   if(first(a,()=>talk(a)))return;
   const k=id(a);if(!k){Interface.close();return;}
   if(a.timetable||k==='news'||k==='janitor'){Routines.talk(a);return;}
   if(Morning.active()&&(Morning.goal()===a||a===partner&&Morning.escorting())&&Morning.talk(a))return;
   if(!game.zone&&Story.current().goal===a&&!game.roam&&(game.phase===1||game.phase===6)){
     Story.interact({kind:'talk',o:a});return;
   }
   if(k==='gui'&&Bond.date())return;
   if(!Errands.pending(k)&&Keepsakes.speak(k,a))return;
   Errands.converse(k,a);
 }
 function memories(k){
   const p=game.phase,road=game.road,r=Saga.step(),c=road.clues;
   const list=[];
   const log=(condition,line)=>{if(condition)list.push(line);};
   const gift=b().gift,beat=b().preface,first=p>0&&p<8&&!Story.direct;
   const receipt=b().caneDone||p===7&&!beat;
   const returned=receipt||p===6&&['visit','eggs','master','ledger'].includes(beat);
   const visited=returned&&beat!=='visit';
   if(k==='quan'){
     log(true,'師父教我的第一課，是聽。');
     log(!!gift,gift==='gui'?'多的一杯甘蔗汁，我給阿桂留著。':'我請水旺把第二杯帶回家。');
     log(first&&p>=6&&beat!=='west','在西街，我一看那條綠線，就認出是阿桂繡的錢袋。');
     log(visited,'我們提著甘蔗汁去探病。給阿添哥的醫藥錢確實到了。');
     log(receipt,['idle','water'].includes(r)?'振興社的收條寫著水旺領了車錢。他為什麼從來沒提過？':'振興社有張領款收條，水旺卻連那張紙都沒見過。');
     log(b().confide,b().confide==='tell'?'我讓阿綢看到帳上那雙布鞋。':'我把鞋錢那一行折進去了。阿綢看出來了。');
      log(!!road.ending,'留在這條路上的，是我選的「'+Saga.endings[road.ending]+'」。');
   }
   if(k==='gui'){
     log(!!gift||b().preface==='uncle','我幫她綁好甘蔗，才知道錢袋上的甘蔗是她繡的。');
     log(gift==='gui','炎熱的午後，我留了一杯冰涼的甘蔗汁給她。');
     log(p>=2&&p<8,'她指給我看赤猴仔逃走的路，還不忘叫我綁鞋帶。');
     log(returned,'錢袋才剛還，她就問起阿添住哪裡。她想親耳聽他說。');
     log(receipt,'水旺不肯收車錢，她跑去問梁師父，社裡能不能替他補一點。');
     log(b().invited,'這回是我開口邀她的。她肯陪我走。');
     log(b().outing==='win','她跑輸，搶著替我背了一回書袋。');
     log(b().outing==='late','我輸了，背起她看了一整晚的課本。');
     log(b().outing==='knot','書袋留了一個小圈，她說那是給水壺的。');
     log(!!(c&1),'阿桂一直想去看展覽。她阿爸都記在心裡。');
   }
   if(k==='uncle'){
     log(!!gift,'我替阿伯帶了甘蔗汁，還水旺推車的人情。');
     log(returned&&!Story.direct,'西街那袋進貨錢，總算回到他手上。');
     log(!!(c&1),'口琴剛停，新聞開始。他記得交錢的時刻。');
   }
   if(k==='wang'){
     log(!!gift&&b().preface!=='drink','聽見那對車輪，他娘就知道他回家了。');
     log(gift==='wang'&&b().preface!=='drink','我託他帶了一罐甘蔗汁給母親。');
     log(visited,'他每天免費載阿添去換藥。');
     log(!!b().eggs||receipt,'他娘生病時，阿添也是這麼照顧她的。');
     log(!!b().eggs,b().eggs==='mother'?'我搬出他娘的蒸蛋，他總算肯收下那一籃。':'我請他自己去跟阿添嫂解釋。他趕緊把雞蛋接了去。');
     log(!['idle','water'].includes(r),'他沒領過車錢。他說自己的白鷺腳底下有塊石頭。');
     log(['back','ferry','dock','school','spar','press','wages','tea','print','master','union','gate','duel','judge','ended'].includes(r),road.branch==='protect'?'新公園那一晚，我護住了他拉車的手。':'我選擇追車，他的手卻挨了一棍。');
   }
   if(k==='master'){
     log(true,'師父要我先聽，再出拳。');
     log(receipt,'他翻出振興社付過車錢的收條，領款人寫著水旺。');
     log(r!=='idle'&&beat!=='rejoin','師父先託我問水旺，沒讓我把收條帶走。');
     log(!!road.press,'我在帳頁上認出了他那方缺角的私印。');
     log(['judge','ended'].includes(r),'黃昏，廟口的最後一場師徒對拳。');
   }
   if(k==='hou'){
     log(first,'他藉著阿添的醫藥錢，又來甘蔗攤收了一次。');
     log(first&&p>=6&&beat!=='west','我在西街攔下他，討回了阿水伯的進貨錢。');
   }
   if(k==='tiger')log(first&&p>=6&&beat!=='west','他一句話，赤猴仔就鬆了手。我們沒交手。他認得我師父。');
   if(k==='sao')log(visited,'她託我帶雞蛋給水旺。她說，自己送去，他又要退回來。');
   if(k==='thiam')log(visited,'醫藥錢是師父送到他家的。他從沒託赤猴仔再去收錢。');
   if(k==='hand')log(road.tech,'他教我閃身後出腿，練成了回瀾腿。');
   if(k==='pen')log(road.press,'證人要不要署名，我們曾在報館前商量。');
   if(k==='silk'&&b().confide)list.push(b().confide==='tell'?'她沒要我脫鞋，只叫我替她問一句。':'我低頭那一刻，她知道我瞞了她。');
   if(k==='silk')log(['print','master','union','gate','duel','judge','ended'].includes(r),'她把工錢簿交給我們。我們一起守住了它。');
   for(const [i,w] of ['','silk','seal','pen','ice'].entries())if(k===w)log(c&(1<<i),Saga.leads[i][2]);
   for(const [i,w] of ['picker','apprentice','boat'].entries())if(k===w)log(road.bonds&(1<<i),Saga.bondNames[i]+'，她們願意在廟埕為我們出面。'.replace('她們',i===1?'他':'她'));
   if(k==='ferry')log(['school','spar','press','wages','tea','print','master','union','gate','duel','judge','ended'].includes(r),'橋頭那張白紙，他沒有按下指印。');
   for(const s of stations)if(s.npc!=null&&k===id(guides[s.npc]))log(b().seals.includes(s.id),'在'+s.name+'聊過，留下一枚「'+s.seal+'」印。');
   for(const j of Guide.jobs)if(j.person===index[k].name)log(b().paid.includes(j.id),j.done);
   log(b().trades.includes(k),k==='coach'||k.endsWith('2')?'我跟著'+index[k].name+'在'+index[k].job+'練過幾招。':'我光顧過'+index[k].name+'的攤子。');
   if(b().visits.includes(k))list.push(Smalltalk.memory(k));
   if(Routines.has(k))list.push(...Routines.memories(k));
   list.push(...Errands.memories(k),...Keepsakes.memories(k));
   if(!list.length&&b().chats.includes(k))list.push(Errands.after(k)||'那天，我們聊起了'+Saga.names[index[k].zone]+'的日子。');
   return list;
 }
 function relation(k,n=memories(k).length){
   if(k==='quan')return '自己';
   if(k==='tiger'||k==='hou')return '對手';
   if(k==='gui')return Bond.label();
   if(k==='master')return '師徒';
   const v=n+Number(b().chats.includes(k));
   return v>=4?'知心':v>=3?'信任':v?'熟識':'初識';
 }
 function page(selected){
   const list=b().people,k=list.includes(selected)?selected:list[list.length-1];
   const p=index[k],history=memories(k),current=Errands.task(k);
   const nav=list.map(w=>'<button type="button" data-friend="'+w+'" aria-pressed="'+(k===w)+'"><b>'+index[w].name+'</b><small>'+(w==='gui'&&Bond.status()||(Errands.task(w)?'託付':Keepsakes.next(w)?'新話':relation(w)))+'</small></button>').join('');
   const log=history.length?history.slice().reverse().map(h=>'<li>'+h+'</li>').join(''):'<li>'+p.bio+'</li>';
   const body='<div id="namesList">'+nav+'</div><div class="friendLeaf">'+art(k,'journalArt')+'<div class="friendNote"><small>'+Saga.names[p.zone]+'　／　'+p.job+'</small><h2>'+p.name+'<i>'+relation(k,history.length)+'</i></h2><ol>'+log+'</ol></div></div>';
   const target=current?.target||k,allow=canFind(target);
   const label=k==='gui'&&Bond.ready()?'去赴約':target!==k?'找'+index[target].name:k==='gui'&&game.party?'和阿桂聊聊':'去拜訪';
   const note=current?.hint||(Routines.listed(k)?Routines.hint(k):null)||(k==='gui'?Bond.text():'')||(k==='quan'?'已結識 '+(list.length-1)+' 位街坊，點姓名回想往事。':['hou','tiger'].includes(k)?'西街的對手。':['sao','thiam'].includes(k)?'布店後巷・阿添家。':!allow?'交手結束或人回來後再拜訪。':Errands.hint(k));
   const review=k==='master'&&b().caneDone?'<button class="leafBtn" id="reviewReceipt">看收條</button>':'';
   const bar='<p class="bookNote">'+note+'</p>'+(k==='gui'?Bond.prompt():'')+'<button class="leafBtn" id="recall">看字卡</button>'+review+(k==='quan'?'<button class="leafBtn filled" id="rewatch">重看片頭</button>':!allow&&['tiger','hou','thiam','sao'].includes(k)?'':'<button class="leafBtn filled" id="findFriend" '+(allow?'':'disabled')+'>'+label+'</button>');
   return {body,bar,link(){
     paint(k);
     for(const el of byId('namesList').children)el.onclick=()=>Book.open('people',el.dataset.friend);
     const node=byId('namesList').querySelector('[aria-pressed=true]');
     if(node)byId('namesList').scrollTop=Math.max(0,node.offsetTop-byId('namesList').clientHeight/2+node.offsetHeight/2);
     const back=()=>Book.open('people',k);
     byId('recall').onclick=()=>card(k,back,true);
     if(byId('reviewReceipt'))byId('reviewReceipt').onclick=()=>CanePaper.receipt(back,'回人物簿');
     if(byId('rewatch'))byId('rewatch').onclick=()=>Opening.play(back);
     if(byId('inviteGui'))byId('inviteGui').onclick=Bond.invite;
      if(byId('findFriend'))byId('findFriend').onclick=()=>find(target);
   }};
 }
 return {restore,first,seen,note,insight,interrupt,find,talk,page,memories,relation};
})();
