'use strict';
// Classes and pupils are fictional. The course subjects, uniform, pool and
// 25-metre exercise are based on accounts in the school's centenary history.
const School=(()=>{
 const A=Almanac,school=()=>game.daily;
 const course=()=>LessonLab.label(school());
 function classHint(){
   const d=school();
   if(d.lastClass===A.day())return '今日已點名　・　點「委託」幫同學，或去水泳場';
   return A.classTime()?'點「上課」找村上老師　・　'+course():'上午八時至十二時上課　・　點上課可以等到打鐘';
 }
 const V=Visits,close=()=>Interiors.showRoom();
 const resume=['backToRoom','回到教室',close];
 const save=()=>{Training.refresh();Story.save();};
 const nowInfo=()=>A.date()+'　'+A.show(A.now());
 const schoolNext=tomorrow=>A.next(480,true,tomorrow?1440*A.day()+1439:A.now());
 const nextSwim=()=>A.school()&&A.min()>=810&&A.min()<960?0:A.next(810,true);
 const goShop=()=>{Interiors.leave();Daybook.go(7,school().map===4?'k4':'k1','',A.shop()?0:A.next(600));};
 const nextShop=()=>['visitStore',A.shop()?'前往菊元':'等到'+A.relative(A.next(600))+' 去菊元',goShop,true];
 function timetable(room='classroom'){
   Classroom.register(room,()=>classPlan(room),()=>poolPlan(room));
 }
 function classPlan(room='classroom'){
   const d=school(),today=d.lastClass===A.day();
   if(!A.classTime()||today){
     const t=schoolNext(today);
     V.message(nowInfo(),today?'今天點過名了':'還沒到上課時間',
       (today?'村上老師闔起點名簿。放學後，直也約你到水泳場。':'上午八點打鐘，正午下課。星期日放假。')+'<br>下一堂是'+course()+'。',
       [['planSwim','水泳部',()=>poolPlan(room)],['waitClass','等到'+A.relative(t),()=>{V.waitTo('classroom',t);classPlan();},true]]);
     return;
   }
   if(room!=='classroom')Interiors.visit('classroom');
   V.meet('murakami',()=>Classroom.lesson(LessonLab.next(d.studies),grade,close));
 }
 // The original three-bit attendance stamp is still what awards insight.
 // Legacy saves continue filling any unearned stamps without losing their credit.
 function grade(q){
   const d=school();if(!A.classTime()||d.lastClass===A.day()||!LessonLab.finish(d.studies,q))return null;
   const token=[1,2,4].find(v=>!(d.lesson&v))||0,credit=token?6:3;
   d.schoolDays++;d.lastClass=A.day();d.lesson|=token;game.coins+=credit;
   const end=Math.min(1440*A.day()+720,A.now()+45);
   V.waitTo('classroom',end);save();sound(token?'win':'coin');
   const badge='點名 '+d.schoolDays+' 次　／　零用錢 ＋'+credit+(token&&d.lesson===7?'　悟性 ＋1':'');
   function dismiss(){
     V.message('北二中課堂　／　'+badge,'下課了　'+A.show(end),q.after,
       [resume,['openPuzzleBook','謎題簿',()=>Classroom.album(()=>timetable())],['toClub','水泳部',()=>poolPlan('classroom')],['afterClass','課後委託',()=>Requests.board(close,'map')],['nextClass','下一堂',()=>classPlan(),true]],q.who);
     Portraits.paint(q.who);
   }
   dismiss.badge=badge;return dismiss;
 }
  const symbols=[
   '<circle cx="35" cy="35" r="28" fill="#a33128" stroke="#d8a154" stroke-width="4"/><text x="35" y="47" text-anchor="middle" font-size="35" font-family="serif" fill="#fff2c5">榮</text>',
   '<path d="M24 61l-3-10L8 34q-1-8 5-6l9 8L17 14q0-8 6-5l7 22-2-24q2-7 7-2l4 25 2-21q5-6 7 0l-1 24 6-14q5-4 6 2l-6 25-6 8-1 7Z" fill="#fffaeb" stroke="#59352a" stroke-width="2"/><g fill="#b27831"><circle cx="24" cy="40" r="3"/><circle cx="32" cy="40" r="3"/><circle cx="40" cy="40" r="3"/><circle cx="48" cy="40" r="3"/></g>',
   '<path fill="#195956" d="M12 11H61L56 26l6 10-5 10 4 13H12L7 45l5-9-4-9Z"/><path d="M9 19h50M10 51h49M20 11v48M48 11v48" stroke="#91ccc1" stroke-width="3"/><path d="M22 35l12-12 12 12-12 12Z" fill="#f5e8c3"/>'
 ];
 const icon=i=>'<svg viewBox="0 0 70 70" aria-hidden="true">'+symbols[i]+'</svg>';
 function deliver(chosen=[],wrong=false){
   const d=school(),labels=['店徽','流籠','布樣'];
   if(d.map!==5)return;
   if(chosen.length===3){
     d.map=6;game.coins+=15;save();sound('win');
     V.message('沒有字的地圖　／　悟性 ＋2　錢 ＋15','這回，輪到阿嬤帶路',
       '文火把圖墊在印板上。放學前，阿嬤竟捧著一包布，摸到校門口來了。<br>「電梯裡那個小姐還戴著白手套咧！下擺剩的布，給你倆一人縫個筆袋。」',
       [['doneMap','收下筆袋',close],['mapMore','文火的後續',()=>Requests.onsite('map'),true]],'wenhuo');return;
   }
   const buttons=[2,0,1].map(i=>'<button type="button" data-symbol="'+i+'" aria-label="'+labels[i]+'" '+(chosen.includes(i)?'disabled':'')+'>'+icon(i)+'</button>').join('');
   const seq=[0,1,2].map(i=>'<span>'+(chosen[i]===undefined?i+1:icon(chosen[i]))+'</span>').join('<i> → </i>');
   V.panel('陳文火　／　沒有字的地圖','從街口畫到阿嬤要去的地方',
     '<div class="paperRoute">'+seq+'</div><div class="routePick">'+buttons+'</div><p>'+(wrong?'文火搖搖頭。先認店徽，搭流籠，最後才看布。':'按先後點三個圖案。文火把你點的圖，依序刻上印板。')+'</p>',
     [['resetRoute','重畫',()=>deliver()]],'sheetMap');
   for(const el of document.querySelectorAll('[data-symbol]'))el.onclick=()=>{
     const i=Number(el.dataset.symbol);sound(i===chosen.length?'pick':'ui');
     if(i===chosen.length)deliver([...chosen,i]);else deliver(chosen,true);
   };
 }
 function mapPlan(){
   const d=school(),k=d.map;
   if(k<2||k===6&&LessonLab.current(d.studies,'map')){Requests.onsite('map');return;}
   if(k===6){V.message('文火的印樣　／　委託完成','榮町小旅行',
     '<span class="tinyRoute">'+[0,1,2].map(icon).join(' → ')+'</span>「隔壁也要一張。阿嬤還交代，下面多留一寸，讓她自己畫回家的路。」',[resume]);return;}
   if(k>=2&&k<=4){V.message('沒有字的地圖　／　'+k+'・6','文火在圖上留了三個空格',
     ['先去菊元一樓，看流籠門楣上的店徽。','認得圓店徽了。搭流籠，想想要畫什麼，才能讓阿嬤知道坐到哪一層。','去菊元四樓布料櫃，把花樣對一對。'][k-2],
     [resume,nextShop()]);return;}
   const mustWait=k===5&&d.errandDay===A.day();
   if(mustWait||!Routines.inside('classroom').includes('wenhuo')){
     const t=schoolNext(mustWait);
     V.message('北二中　／　'+nowInfo(),mustWait?'等油墨乾透':'文火不在座位上',
       (mustWait?'布樣已經縫好。文火說，等明天墨乾了再印出來，陪阿嬤從頭走一趟。':'從抽屜裡露出半截鉛筆。文火'+(Routines.at('wenhuo')?.[3]||'回家了')+'。')+
         '<br>下個上課日上午八點，他在教室後排等你。',
       [resume,['waitMap','等到'+A.relative(t),()=>{V.waitTo('classroom',t);mapPlan();},true]]);return;
   }
   V.meet('wenhuo',()=>deliver());
 }
 function poolPlan(room){
   const t=nextSwim();
   if(t){
     V.message('北二中　／　水泳部','直也下午才下水',
       '岸上的木屐排得整整齊齊。值日生在門上掛了一面牌子。<br>練習時間 13:30–16:00，星期日休息。',
       [['backToClass','回教室',()=>Interiors.visit('classroom')],['waitSwim','等到'+A.relative(t),()=>{V.waitTo('pool',t);poolPlan('pool');},true]]);return;
   }
   if(room!=='pool')Interiors.visit('pool');
   const d=school();
   V.say('naoya',d.strokes?
     '直也甩了甩泳帽。「上次借你的橡皮擦，我還你了沒？這樣吧，今天誰游得慢，誰請對方吃冰。」'+(d.poolBest?'<br>阿泉的二十五公尺紀錄　'+(d.poolBest/100).toFixed(2)+' 秒':''):
     '直也的腳趾勾著池沿。「站外野，飛球往臉上來我都敢接。怎麼一低頭，看見水裡自己的臉就怕了？」<br>「阿泉，陪我比一趟。今天我一定摸到那面牆。」',
     '北二中　水泳大會',[['leaveSwim','先上岸',close],['poolErrand','幫直也',()=>Requests.onsite('pool')],['naoyaRace','陪直也競速',()=>Swimming.open(true)],['startSwim','水中對決',()=>Swimming.open(),true]]);
 }
 const sounds=[
    ['車輪','axle','喀啦……吱呀。一輛載著布的車拐進騎樓的陰影裡。','那一聲長長的吱呀，是清早載布來的車。重的車，轉彎才有這個聲音。','放送完有個車伕跑來，問我怎麼知道他的車軸又忘了上油。'],
    ['腳步','step','嗒，嗒。穿皮鞋的人走過樓梯口，忽然收住了腳。','皮鞋踩到石階上，響了兩下，忽然停了。我回頭一看，他也在聽。','我請大家把收音機轉小一點。樓下孩子奔過去，恰好替我們接上了後半段。'],
    ['鐵門','latch','咔噠。流籠的門一合，風從縫裡鑽了上來。','流籠那扇鐵門一扣，人群就跟著安靜下來。','有個孩子聽完，說這是他搭過最便宜的一趟流籠。']
 ];
 const offer='「我想做一段放送，叫做『閉著眼睛走臺北』。記了半天，紙上只有車子、人、風。你到菊元屋頂去聽，挑一個一聽就知道自己在哪裡的聲音，好嗎？」';
 function broadcast(a){
   const d=school(),finish=d.radio===2,s=sounds[(d.gift||1)-1];
   const local={0:'有人在喊賣甘蔗？',1:'是竹篩在搖？',2:'巷口有人在鑿木頭。',3:'印報紙的機器還是人力車？',4:'放送亭裡的喇叭？現在明明沒開呀。',5:'渡口在喊最後一個客人？',6:'上課鐘嗎？我可沒遲到。'};
   const parts=finish?[[hero,s[3]],[a,'你聽，喇叭要響了。這一段是替你排的。'],[a,'「晚安。今天請各位把眼睛閉一閉，跟我們走一趟榮町。」', 'radio'],[a,s[4]]]:
     [[a,'聽見了嗎？'],[hero,local[game.zone]||'剛才那陣腳步聲嗎？'],[a,'把眼睛閉起來，說說看。你一聽見什麼，就知道自己在臺北？'],[a,'替我跑一趟菊元，到屋頂挑個聲音吧。傍晚五點十分以後，我在新公園放送亭等你。']];
   Interface.dialog(parts,()=>{
     game.speakingTo=null;
     if(finish&&d.radio===2){d.radio=3;game.coins+=12;sound('win');announce('聽見臺北　悟性 ＋1',2.15);notice('放送局的謝禮　12 錢。春子在稿子末尾補上了你的名字。',4.89);}
     else if(!d.radio){d.radio=1;notice('聽見臺北　到菊元屋頂聽街聲。點時鐘查看委託。',4.25);}
     Routines.mark('haruko');save();
   },finish?'收下謝禮':'我去聽聽','聽見臺北');
   if(finish)streetAudio.play(s[1],null,'steps',1.35);
 }
 function visitPark(){
   Interiors.leave();
   const m=A.min();Daybook.find('haruko',true,m>=1030&&m<1230?A.now():A.next(1030));
 }
 function listen(pick=-1){
   const d=school(),there=Routines.inside('kRoof').includes('haruko');
   const park=['findReporter',A.min()>=1030&&A.min()<1230?'到新公園':A.relative(A.next(1030))+' 見春子',visitPark,true];
   if(!d.radio){
     if(there)V.say('haruko',offer,'聽見臺北',[['acceptStory','我試試',()=>{d.radio=1;save();listen();},true]]);
     else V.message('屋頂展望臺　／　聽見臺北','欄杆上夾著一張紙',
       '「閉著眼睛走臺北。你認得哪一種聲音？」<br>下面有一行小字。放送局山本春子，上午十一點在屋頂，傍晚五點十分在新公園。',
       [['waitReporter','等到'+A.relative(A.next(660)),()=>{V.waitTo('kRoof',A.next(660));listen();}],park]);return;
   }
   if(d.radio===2){V.message('聽見臺北　／　採集完畢','口袋裡的筆記',sounds[(d.gift||1)-1][3]+'<br>傍晚到新公園，把這一段念給春子聽。',[['keepVisit','繼續逛',close],park]);return;}
   const done=d.radio===3;
   const choices=sounds.map(([label],i)=>'<button type="button" data-sound="'+i+'" aria-pressed="'+(i===pick)+'"><i>♪</i> '+label+'</button>').join('');
   V.panel('菊元屋上　／　聽見臺北',done?'重聽那天的聲音':'閉上眼，聽聽腳下的城',
     '<div class="soundChoices">'+choices+'</div><p>'+(pick<0?'選一個方向細聽。'+(done?'那天在新公園播的是「'+sounds[(d.gift||1)-1][0]+'」。':'不用開聲音，也可以讀阿泉的筆記。'):sounds[pick][2])+'</p>',
     done?[['listenDone','回展望臺',close,true]]:[['rememberSong','記在本子上',()=>{if(pick<0)return;d.radio=2;d.gift=pick+1;save();listen();},true,pick<0]],'listening');
   for(const btn of document.querySelectorAll('[data-sound]'))btn.onclick=()=>{
     const i=+btn.dataset.sound;streetAudio.play(sounds[i][1],null,'steps',1.65);listen(i);
   };
 }
 function talk(k,room){
   if(k==='murakami'){
     V.say(k,school().lastClass===A.day()?'「今天那道題，你想出別的解法了嗎？翻翻謎題簿，我把草稿夾在裡頭了。」':
       '「課本先收起來。把椅子拖過來一點，今天的題目，光聽我講可猜不出來。」','村上老師',
       [resume,['teach','看課表',()=>timetable(room),true]]);return;
   }
   if(k==='wenhuo'){mapPlan();return;}
   if(k==='naoya'){
     if(room==='pool'){poolPlan(room);return;}
     V.say(k,school().strokes?'「今天換我喊拍子！下午老地方見。」':
      '「聽說你在河裡都能游。我只要一離開池邊，就忘了怎麼呼吸。下午陪我練一趟行不行？」','佐藤直也',
      [resume,['meetLater','約去水泳場',()=>poolPlan(room),true]]);
   }
 }
 function act(id,room){
   if(id==='lesson')classPlan(room);
   if(id==='map')mapPlan();
   if(id==='swim')poolPlan(room);
 }
 return {classHint,timetable,mapPlan,act,talk,broadcast,listen,icon};
})();
