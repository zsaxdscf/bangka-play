'use strict';
const Interface=(()=>{
 const root=byId('layer'),hud=byId('hud');
 let talk=null;
 const gold=()=>'<i class="coin"></i> '+game.coins+' 錢';
 const fmt=()=>Math.floor(game.elapsed/60)+' 分 '+String(Math.floor(game.elapsed)%60).padStart(2,'0')+' 秒';
 const key=(s)=>layout.touch?'':'<kbd>'+s+'</kbd>';
 function text(id,str){
   const el=byId(id),s=String(str);if(el.textContent!==s)el.textContent=s;
 }
 function face(id,kind,person=null){
   const c=byId(id),ctx=c.getContext('2d');
   ctx.clearRect(0,0,c.width,c.height);Costume.badge(ctx,sourceArt[2],kind);
   if(!['avatar','friendHead','profileSprite'].includes(id)){
     const k=person?Portraits.id(person):{hero:'quan',mei:'gui',master:'master',wang:'wang',silk:'silk',pen:'pen',tiger:'tiger'}[kind];
     Portraits.badge(c,k);
   }
 }
 function meter(el,value){
    const t='scaleX('+clamp(value,0,1).toFixed(4)+')';if(el.style.transform!==t)el.style.transform=t;
 }
 function state(mode,html='',theme=''){
   controls.reset();
   game.mode=mode;Score.scene(theme);
   root.className=mode;root.innerHTML=html;
   root.hidden=mode==='play';hud.hidden=mode!=='play';
   dirty=true;refreshTime();
   if(html)root.querySelector('[data-primary]')?.focus({preventScroll:true});
   else screen3.focus({preventScroll:true});
 }
 function btn(id,label,main=false,attr=''){
   return '<button type="button" '+(main?'data-primary ':'')+'id="'+id+'" '+attr+'>'+label+'</button>';
 }
 const close=()=>state('play');
 function enter(choice,back){
   if(Story.enter(choice))return;
   state('confirm','<section class="paper smallbox" role="alertdialog" aria-label="存檔未變更"><h2>存檔未變更</h2><p>目前無法在這台裝置切換存檔。請確認瀏覽器允許儲存資料，並留有足夠的空間。</p><footer>'+btn('back','返回',true)+'</footer></section>');
   byId('back').onclick=back;
 }
 function welcome(){
   const {current,previous}=Story.runs();
   if(!current&&!previous)return;
   const info=Story.chapter(current||previous);
   const other=current&&previous?btn('previousSave','查看備份'):'';
   const title='<header><small>昭和十一年　龍山寺町</small><h1>艋舺拳路<span>廟口<br>少年</span></h1></header>';
   const fresh=btn('freshStart','<strong>從頭開始</strong><small>'+(Story.direct?'白鷺案・':'甘蔗錢・')+(other?'確認備份':'保留舊檔')+'</small>');
   const resume=btn('continueLast','<strong>繼續上次</strong><small>'+info+'</small>',true);
   state('welcome','<section class="startMenu" aria-label="選擇遊戲進度">'+title+fresh+resume+'</section>'+other+btn('welcomeReel','重看片頭',false,'class="reprise"'));
   byId('welcomeReel').onclick=()=>Opening.play(welcome);
   byId('freshStart').onclick=()=>current&&previous?confirmRestart(welcome):enter('fresh',welcome);
   byId('continueLast').onclick=()=>enter(current?'current':'previous',welcome);
   if(other)byId('previousSave').onclick=()=>backup(welcome);
 }
 function backup(back){
   const {current,previous}=Story.runs();
   if(!previous){back();return;}
   const detail=Story.chapter(previous)+'　'+(Number(previous.coins)||0)+' 錢　印記 '+(Number(previous.book?.seals?.length)||0)+' 枚';
   const note=current?'切換後，目前的存檔會移到備份欄。':'目前這一局還沒存檔，切換後會回到上次的進度。';
   state('confirm','<section class="paper smallbox" role="dialog" aria-label="切換存檔"><h2>備份存檔</h2><p>'+detail+'<br>'+note+'</p><footer>'+btn('restorePrevious','切換存檔')+btn('back','返回',true)+'</footer></section>');
   byId('restorePrevious').onclick=()=>enter('previous',back);
   byId('back').onclick=back;
 }
 function speaker(){return talk?.parts[talk.index]?.[0]||null;}
 function dialog(parts,done,end,title='甘蔗錢',theme=''){
   talk={parts,done,end,title,theme,index:0};drawLine();
 }
 function drawLine(){
   const [a,line,signal]=talk.parts[talk.index],last=talk.index===talk.parts.length-1;
   if(People.first(a,drawLine))return;
   const pid=Portraits.id(a),picture=Portraits.index[pid]?.painted;
   state('talk','<button type="button" id="line" data-primary><div class="portrait">'+(picture?Portraits.art(pid,'talkArt'):'<canvas id="actor" width="144" height="144"></canvas>')+'</div><div class="caption"><div class="nameline"><strong>'+a.name+'</strong><small>'+talk.title+'　'+(talk.index+1)+' / '+talk.parts.length+'</small></div><p>'+line+'</p><b class="continue">'+(last?talk.end:'繼續')+' <i></i></b></div></button>',talk.theme);
   if(!picture)face('actor',a.kind);byId('line').onclick=next;sound('talk');
   if(signal==='radio')Score.radio();
   else if(signal)CanePaper.cue(signal,a);
   if(last&&pid&&talk.end==='收起'&&talk.parts.length===1&&game.speakingTo===a&&!game.battle&&
      (Errands.hasStory(pid)||Keepsakes.next(pid))){
     root.insertAdjacentHTML('beforeend',btn('askMore','多聊兩句'));
     byId('askMore').onclick=()=>{
       next();
       if(game.mode==='play')Story.interact({kind:'friend',o:a});
     };
   }
 }
 function next(){
   if(game.mode!=='talk'||!talk)return;
   if(++talk.index<talk.parts.length){drawLine();return;}
   const done=talk.done,listener=talk.parts.find(([who])=>who!==hero)?.[0],idle=talk.title==='街坊閒談';
   if(!idle&&talk.parts.length===1&&listener)People.note(listener);
   talk=null;close();done();
 }
 function heading(title,note='艋舺拳路　／　第一回',action=''){
   return '<header><div><small>'+note+'</small><h2>'+title+'</h2></div>'+action+'<div class="coinbox">'+gold()+'</div></header>';
 }
 function shop(s,info=''){
   if(People.first(s.a,()=>shop(s,info)))return;
   game.shop=s;
   const list=Story.stock[s.id];
   const rows=list.map((v,i)=>{
      const reason=Story.unavailable(v);
      return '<button type="button" class="goods" data-buy="'+i+'" '+(reason?'disabled':'')+'><span><b>'+v[0]+'</b><small>'+v[1]+'</small></span><span class="price">'+(reason&&reason!=='錢不夠'?reason:(v[2]+' 錢'))+'</span></button>';
   }).join('');
   state('shop','<section class="paper stall" role="dialog" aria-label="攤位買賣">'+heading(s.name,World.places[game.zone][1]+'　／　'+s.tag)+'<div class="shopbody"><div class="keeper"><canvas id="seller" width="128" height="128"></canvas><strong>'+s.a.name+'</strong><p>'+s.title+'</p></div><div class="goodsList">'+rows+'</div></div><footer><p id="receipt" role="status">'+(info||'體力 '+hero.hp+' / '+hero.max+'　氣力 '+Math.floor(game.special)+' / 100')+'</p>'+btn('leave','離開',true)+'</footer></section>');
   face('seller',s.a.kind,s.a);
   byId('leave').insertAdjacentHTML('beforebegin',btn('vendorChat','閒談'));
   byId('vendorChat').onclick=()=>{game.shop=null;close();Story.interact({kind:'friend',o:s.a});};
   for(const b of root.querySelectorAll('[data-buy]'))b.onclick=()=>shop(s,Story.buy(list[Number(b.dataset.buy)]));
   byId('leave').onclick=()=>{game.shop=null;close();};
 }
 function directory(){
   if(game.race)return;
   if(Guide.waiting())Story.explore();
   if(game.battle){notice('先解決眼前的對手，打完就能到攤位消費',2.26);return;}
   const stores=Story.stalls(),rows=stores.map((s,i)=>'<button class="goods" type="button" data-visit="'+i+'"><span><b>'+s.name+'</b><small>'+Story.stock[s.id].map(v=>v[0]).join('、')+'</small></span><span class="price">前往</span></button>').join('');
   state('directory','<section class="paper stalls" role="dialog" aria-label="攤位與練拳"><div>'+heading('錢袋與攤位',World.places[game.zone][1]+'　／　街坊')+'</div><div class="goodsList">'+rows+'</div><footer><p>體力 '+hero.hp+' / '+hero.max+'　拳腳 +'+(game.damage+(game.book.wins.includes(1)?10:0))+'％　護身 +'+game.rank*11+'％</p>'+btn('return','返回',true)+'</footer></section>');
   byId('return').onclick=close;
   for(const b of root.querySelectorAll('[data-visit]'))b.onclick=()=>{
      const target=stores[+b.dataset.visit].a;close();Story.walk(target,'meet');if(game.goal?.point===target)game.goal.store=true;
   };
 }
 function pause(){
   if(game.fieldDay&&game.mode==='play')return game.fieldDay.pause();
   if(!hero.hp||game.mode==='talk')return;
   const quest=Story.current();
   const kit=Dojo.kit();
   const controls=game.roam?[
      [key('WASD')+'走位','拖曳或點地面，點任務帶路'],
      [key('空白')+'輕','沿腳下路線或面朝方向施展輕功'],
      [key('E')+'訪','點頭像看人物，和街坊閒談或幫忙'],
      [key('G')+'景','點大殿取景、比對舊照或留影'],
      [key('H')+'藏','淨景隱藏介面，按顯示恢復'],
      [key('0')+'正',layout.touch?'雙指左右轉向或捏合縮放，按回正恢復':'Z、X 轉向，滾輪縮放，數字 0 回正']
   ]:[
      [key('WASD')+'走位',layout.touch?'左手拖曳或點地面移動':'方向鍵也能移動，可用滑鼠點地面'],
      [key('J')+'拳',Dojo.catalog.fist[kit.fist][1]],
      [key('K')+'腿',game.road.tech?'閃身中踢腿使出「回瀾腿」':Dojo.catalog.kick[kit.kick][1]],
      [key('L')+'架',Dojo.catalog.guard[kit.guard][1]],
      [key('E')+'拾',game.gear?(layout.touch?'拳打、投擲、放下。扛人只能投':'J 持物打，E 投擲，X 放下'):'扛起物件或倒地對手，再按投出'],
      [key('空白')+'絕','氣滿使出「'+Dojo.move('ult')+'」'],
      [key('Q')+'招',(Guide.art()?.name||'街圖裡花悟性學招')+'　'+(layout.touch?'左上 ⇄ 換套':'R 換套')]
   ];
   const rows=controls.map(([a,b])=>'<div class="tech"><b>'+a+'</b><span>'+b+'</span></div>').join('');
   const homeVisit=game.phase===6&&Morning.active()&&game.book.preface!=='west';
   const part=game.phase===8?0:game.phase<=1?0:game.phase<=3?1:2;
   const ch=Saga.objective()[0];
   const stops=Saga.active()?[Math.min(4,ch-1),Math.min(5,ch),Math.min(6,ch+1)].map((n,i)=>n<=1?1:n).filter((n,i,a)=>!i||a[i-1]!==n).map(n=>'<li class="'+(n===ch?'current':n<ch?'done':'')+'"><i>'+Saga.nums[n]+'</i>'+Saga.chapters[n]+'</li>').join(''):(homeVisit?['甘蔗攤','布店後巷',game.book.preface==='eggs'?'石燈籠':'拳館']:['龍山寺廟埕','寺前公園','西街亭仔腳']).map((s,i)=>'<li class="'+(i===(homeVisit&&game.book.preface==='visit'?1:part)&&game.phase<7?'current':i<=(homeVisit&&game.book.preface==='visit'?1:part)?'done':'')+'"><i>'+'壹貳參'[i]+'</i>'+s+'</li>').join('');
   const photo=btn('pauseCabinet','收藏庫')+btn('hallPhoto','大殿・舊照')+btn('templePhoto','<svg viewBox="0 0 28 24" aria-hidden="true"><path d="M2 6H9L11 3H17L19 6H26V21H2Z"/><circle cx="14" cy="13" r="5"/></svg>廟口全景');
   state('pause','<section class="paper pausemenu" role="dialog" aria-label="暫停與操作說明">'+heading((Morning.active()||Saga.active())?Saga.chapters[ch]:'甘蔗錢',Morning.active()||Saga.active()?'艋舺拳路　／　第'+Saga.nums[ch]+'回':game.round===1?'艋舺拳路　／　第一回':'艋舺拳路　／　再戰',photo)+'<div class="twocol"><div class="legend"><ol>'+stops+'</ol><b>'+quest.task+'</b><p>'+(game.battle?game.rival?Tactics.lesson():game.phase===9?Guide.trials[game.trial].text:'紅色驚嘆號亮起時準備架開。點「配招」調整拳、腿、架、絕。':game.race?.date?'點任務往公園跑，按「輕」加速。':game.race?'點任務往右追車，按「輕」加速。':Morning.active()||Saga.active()?Saga.objective()[4]:'街圖可走訪、找人、領賞、學招。點臺北到別區。')+'</p></div><div class="techs'+(game.roam?'':' extra')+'">'+rows+'</div></div><footer>'+btn('reset',game.phase===9?'退出試煉':game.phase===8?'結束車輪戰':'從頭開始')+btn('pauseKit','配招')+btn('vibration',game.reduced?'開啟畫面震動':'關閉畫面震動')+'<a id="sample" href="show.html" target="_blank" rel="noopener">實機示範</a>'+btn('resume','繼續遊戲',true)+'</footer></section>');
   byId('sample').insertAdjacentHTML('beforebegin',btn('soundDesk','聲音')+btn('pauseReel','重看片頭'));
   byId('soundDesk').onclick=SoundDesk.open;
   byId('pauseReel').onclick=()=>Opening.play(pause);
   byId('pauseCabinet').onclick=()=>Emporium.collection();
   byId('hallPhoto').onclick=()=>Album.open('press',false,pause);
   byId('pauseKit').onclick=()=>Book.open('sets');
   byId('pauseKit').hidden=!!game.race;
   byId('templePhoto').onclick=()=>{
     state('vista',btn('vistaBack','<span>點畫面返回暫停選單</span>',true,'aria-label="艋舺龍山寺全景，點一下返回暫停選單"'));
     byId('vistaBack').onclick=pause;
   };
   byId('resume').onclick=close;byId('reset').onclick=game.phase===9?()=>{close();Story.endTrial(false);}:game.phase===8?()=>{close();Story.init();}:()=>confirmRestart();
   byId('vibration').onclick=()=>{game.reduced=!game.reduced;saveSettings();pause();};
 }
 function confirmRestart(back=()=>hero.hp?pause():result(false)){
   const {current,previous}=Story.runs();
   const note=current&&previous?'會保留「'+Story.chapter(current)+'」，取代較早的備份「'+Story.chapter(previous)+'」。':current||previous?'原存檔會保留，可隨時切回。':'';
   const other=previous?btn('viewBackup','查看備份'):'';
   state('confirm','<section class="paper smallbox" role="dialog" aria-label="確認重新開始"><h2>'+(Story.direct?'重開白鷺案？':'從第一回重新開始？')+'</h2><p>'+(Story.direct?'回到阿桂的甘蔗攤，可以選擇略過前情。':'錢、印記、委託和招式都從頭累積。')+''+note+'</p><footer>'+btn('yes','從頭開始')+other+btn('back','返回',true)+'</footer></section>');
   byId('yes').onclick=()=>enter('fresh',back);
   byId('back').onclick=back;
   if(other)byId('viewBackup').onclick=()=>backup(()=>confirmRestart(back));
 }
 function challenge(){
   const more=game.phase===7&&!Saga.active();
   state('choose','<section class="paper ledger" role="dialog" aria-label="廟埕車輪戰">'+heading(more?'七點一刻的白鷺':'廟埕車輪戰',more?'第二回　／　另可切磋':'艋舺拳路　／　拳館切磋')+'<p>'+(more?'收條上寫著水旺的名字。車班真的把錢交給他了嗎？去石燈籠下問問他，或先留在廟埕切磋。':'每守住一陣就能補些體力。對手會愈來愈強，每三陣由虎鬚陳壓場。帶著學過的招式上場，切磋結束就回到街上。')+'</p><footer>'+btn('quit','回街上')+btn('solo','獨自應戰')+btn('pair',Bond.unlocked()?'邀阿桂搭檔':'查看約定',!more&&Bond.unlocked())+(more?btn('beginCase','接下白鷺案',true):'')+'</footer></section>');
   if(more)byId('beginCase').onclick=Saga.begin;
   byId('quit').onclick=close;
   byId('solo').onclick=()=>{close();Story.challenge(false);};
   byId('pair').onclick=()=>{if(!Bond.unlocked()){if(People.seen('gui'))Book.open('people','gui');else {close();People.find('gui');}return;}close();Story.challenge(true);};
 }
 function result(win){
    const arena=game.phase===8,loss=!win&&(Saga.active()||[3,5].includes(game.phase));
    let grade=game.falls?'好身手':game.hpLoss<=50?'一代宗師':game.best>=5?'艋舺豪傑':'少年英雄';
    const msg=arena?(game.party?'你和阿桂':'你獨自')+'守住了 '+(game.wave-1)+' 陣。'+(game.party?'雙人':'單人')+'最佳紀錄為 '+Story.record()+' 陣。':win?'那張收條上，領款人寫著水旺。　獲得十五錢，學會飛燕快拳。':game.rival?Tactics.advice():'別急著出拳。看準紅光，移動時按「架」閃開，再跑回去飛踢。';
    const stats=[['最高連擊',game.best],['擊退',game.wins+' 人'],['投擲',game.thrown+' 次'],['架開',game.parries+' 次']];
    const cards=stats.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('');
    state(win?'victory':'defeat','<section class="paper ledger" role="dialog" aria-label="本回成績">'+heading(arena?'廟埕車輪戰':win?grade:'勝敗乃兵家常事',arena?'切磋結束':win?'第一回　甘蔗錢　／　完':'艋舺拳路　／　'+Story.current().area)+'<p>'+msg+'</p><div class="stats">'+cards+'</div><footer><span>'+fmt()+'</span>'+btn('again',arena?'回街上':win?'車輪戰':loss?'回街整備':'重新開始')+btn('continue',arena?'再戰一回':win?'自由逛街':'本場再戰',!win)+(win?btn('chapterTwo','進入第二回',true):'')+'</footer></section>');
    byId('continue').onclick=()=>{close();if(arena)Story.challenge(game.party);else if(!win)Story.init(false,game.round,true);else notice('點錢袋逛攤位，還能到寺裡散步',3.12);};
    if(win)byId('chapterTwo').onclick=Saga.begin;
    byId('again').onclick=()=>{if(loss){close();Story.init();return;}if(!win&&!arena){confirmRestart();return;}close();if(win)challenge();else Story.init();};
 }
 function toggle(){
   if(game.mode==='outing'&&game.fieldDay){byId('fdResume')?.click();return;}
   if(game.mode==='play')pause();
   else if(game.mode==='mixer')SoundDesk.back();
   else if(game.mode==='aid')byId('aidClose')?.click();
   else if(game.mode==='handwork')byId('workBack')?.click();
   else if(game.mode==='favour')byId('deferFavour')?.click();
   else if(game.mode==='clue')(byId('later')||byId('visitTown'))?.click();
   else if(game.mode==='city')City.back();
   else if(game.mode==='share')Book.open();
   else if(game.mode==='book'||game.mode==='visit'||game.mode==='trialWin')close();
   else if(['pause','directory','shop','choose'].includes(game.mode)){game.shop=null;close();}
   else if(game.mode==='confirm')byId('back').click();
   else if(game.mode==='vista')pause();
 }
 function saveSettings(){
   try{localStorage.setItem('fist.settings',JSON.stringify([game.muted,game.reduced]));}catch{}
 }
 function mute(){
   streetAudio.mute(game.muted);Score.mute(game.muted);byId('sound').classList.toggle('muted',game.muted);
   const label=game.muted?'恢復聲音':'全部靜音';
   byId('sound').setAttribute('aria-label',label);
   byId('sound').title=label+'，分開調整請進暫停選單';
 }
 function init(){
   try{[game.muted,game.reduced]=JSON.parse(localStorage.getItem('fist.settings')||'[false,false]');}catch{}
   mute();face('avatar','hero');face('friendHead','mei');
   byId('sound').onclick=()=>{
     game.muted=!game.muted;mute();saveSettings();sound('ui');
     if(game.mode==='play')notice((game.muted?'已靜音':'聲音開啟')+'　暫停選單可調配樂與音效',2.2);
   };
   byId('pause').onclick=pause;byId('wallet').onclick=directory;
 }
 function update(){
   Score.update();
   if(game.mode!=='play')return;
   hud.classList.toggle('roaming',game.roam);
   hud.classList.toggle('showaWard',game.zone>=6&&!!game.roam);
   hud.classList.toggle('racing',!!game.race);
   byId('cityOpen').hidden=!Guide.safe()||!!game.race;
   Almanac.hud();
   Dojo.updateHud();
   hud.classList.toggle('quiet',game.quiet);
   byId('walkTools').hidden=byId('recenter').hidden=byId('hideHud').hidden=!game.roam;
   byId('showHud').hidden=!game.quiet;
   const move=Guide.art(),action=byId('art');
   action.hidden=!move||game.roam;
   if(move&&!game.roam){
     if(action.title!==move.name){
       action.firstElementChild.textContent=move.mark;action.title=move.name;
       action.setAttribute('aria-label',move.name+'（Q）');
     }
     action.classList.toggle('resting',game.artDelay>0);
     action.querySelector('span').textContent=game.artDelay>0?Math.ceil(game.artDelay):'';
     action.style.setProperty('--rest',Math.floor(360*(1-game.artDelay/(game.artMax||1)))+'deg');
   }
   byId('journalOpen').lastElementChild.hidden=!Guide.jobs.some(Guide.ready)&&!Guide.arts.some(a=>!game.book.known.includes(a.key)&&Training.canStudy(a.key)&&a.cost<=Guide.insight());
   const q=Story.current(),left=enemies.filter(a=>a.hp>0).length;
   text('area',q.area);text('mission',game.auto?(game.battle?'追擊中，點此停下':'帶路中，點此停下'):q.task);text('number',q.seal);
   text('left',left?left+' 人':'');
   byId('quest').classList.toggle('guide',!game.battle);
   byId('framing').hidden=!camera.atTemple;
   byId('quest').setAttribute('aria-label',(game.battle?'鎖定對手':'任務帶路')+'，'+q.task);
   byId('flag').style.display=game.battle?'none':'';
   const boss=game.battle?Tactics.selected():null;
   const threat=boss?Tactics.urgent():null;
   const guardHint=!!(threat?.school.guard&&dist(hero,threat)<=3.32&&!hero.hold&&move?.key==='rush'&&game.artDelay<=0);
   action.classList.toggle('brk',guardHint);
   byId('guard').classList.toggle('escape',!!(threat?.act?.wave&&threat.act.t<threat.act.hit&&dist(hero,threat)<=threat.act.range));
   byId('boss').hidden=!boss;if(boss)meter(document.querySelector('#boss i'),boss.hp/boss.max);
   text('count',hero.hp+' / '+hero.max);
   meter(byId('life'),hero.hp/hero.max);meter(document.querySelector('.loss'),hero.hp/hero.max);
   meter(byId('power'),game.special*.01);
   const u=byId('ult'),charge=game.roam?1-game.glideWait/.82:game.special*.01;
   if(u.firstElementChild.textContent!==(game.roam?'輕':'絕')){
     u.firstElementChild.textContent=game.roam?'輕':'絕';
     u.setAttribute('aria-label',game.roam?'輕功':'絕招，燕子穿簾');
   }
   u.style.setProperty('--charge',Math.floor(charge*360)+'deg');
   u.classList.toggle('lit',charge>=1);
   text('money',game.coins);byId('wallet').hidden=game.phase>=8;byId('friend').hidden=!game.party;
   if(game.party){
     meter(document.querySelector('.smallLife i'),partner.hp/partner.max);
     const rest=game.battle||!!game.race||!partner.hp;
     byId('friend').disabled=rest;
     text('mate',partner.hp?(rest?'阿桂':Bond.hasNews()?'阿桂・新話':'阿桂・聊聊'):'歇息中');
   }
   const n=game.roam?Story.nearby():Brawl.nearby();
   const take=n?.text||(game.roam?'圖':'拾');
   const drop=byId('putDown');
   drop.hidden=!game.gear||!hero.hold||!!hero.hold.who;
   drop.disabled=!!(hero.act||hero.daze||hero.down||game.finish);
   if(game.gear)byId('take').setAttribute('aria-label',take+(n?.o?.name||'取'));
   else if(byId('take').getAttribute('aria-label')!=='拾取與互動')byId('take').setAttribute('aria-label','拾取與互動');
   const dst=byId('take').querySelector('b');
   if(dst.textContent!==take)dst.textContent=take;
   byId('take').classList.toggle('lit',!!n);
   const gl=byId('guard').querySelector('b');
   const g=hero.evade>.13?'閃':controls.vector().strength>.22?'閃':'架';
   if(gl.textContent!==g)gl.textContent=g;
   const sweep=game.battle&&game.road.tech&&!hero.hold&&hero.evade>.046;
   const leg=byId('kick');
   if(leg.classList.contains('returns')!==sweep){
     leg.classList.toggle('returns',sweep);
     leg.setAttribute('aria-label',sweep?'回瀾腿':'腿，'+Dojo.move('kick'));
   }
   const a=byId('combo');
   a.hidden=game.combo<2;
   if(!a.hidden&&a.firstChild.textContent!==String(game.combo)){
     a.firstChild.textContent=String(game.combo);
     if(!reduced())a.animate([{transform:'scale(1.31) rotate(-7deg)'},{transform:'scale(1) rotate(-7deg)'}],{duration:170});
   }
   let tip='';const counterHint=Tactics.hint(),gearHint=game.gear?.hint(n);
   if(game.race?.date)tip='點上方任務往公園跑，按「輕」加速';
   else if(game.race)tip=layout.touch?'點任務追車，按「輕」加速':'按住 D 往右追　空白鍵加速';
   else if(counterHint&&(!sweep||threat?.act?.wave||threat?.school.guard))tip=counterHint;
   else if(gearHint)tip=gearHint;
   else if(sweep)tip=layout.touch?'按「腿」使出回瀾腿':'按 K 使出回瀾腿';
   else if(game.toastClock>0)tip=game.toast;
   else if(game.fieldDay&&!game.started)tip=layout.touch?'按「拾」拿長凳　原地按「架」格擋':'E 拾長凳　J 連按推砸　L 架開';
   else if(!game.started)tip=layout.touch?'點街圖探索　拖曳移動　按住拳連打':'M 街圖　WASD 移動　長按 J 連拳　K 踢腿';
   else if(game.roam&&game.auto)tip='按「輕」加速趕路　拖曳可自己走';
   else if(!n&&game.roam&&game.zone>=6)tip=game.zone===6?'點上方任務進校舍　點時鐘查課表':'點上方任務逛百貨　點時鐘查營業時間';
   else if(!n&&game.roam&&Saga.active()&&Saga.step()==='water')tip='點上方任務帶路，到石燈下找水旺';
   else if(n?.kind==='visit')tip='按「訪」走訪'+n.o.name;
   else if(game.roam&&!n)tip=layout.touch?'雙指轉向縮放　點街圖帶路':'Z X 轉向　滾輪縮放　M 街圖';
   else if(n&&n.kind==='shop')tip='按「'+n.text+'」　'+n.shop.name;
   else if(n?.kind==='door')tip=(layout.touch?'按「入」':'按 E ')+n.o.label;
   else if(n?.kind==='cross')tip=(layout.touch?'按「橋」':'按 E ')+'過橋到'+n.o.name;
   else if(n?.kind==='exit')tip='按「行」打開臺北市街圖';
   else if(n?.kind==='talk'||n?.kind==='local'||n?.kind==='friend')tip='按「談」和'+n.o.name+'說話';
   else if(game.fieldDay&&hero.act?.key==='benchSlam')tip='下砸後要花時間收招';
   else if(game.fieldDay&&hero.hold?.kind==='bench')tip=hero.act?.key==='benchPush'?'再按「拳」下砸，落空也會失去長凳':hero.hold.primed?'按「投」擲出長凳':'連按兩次「拳」出招，或按「投」擲出';
   else if(hero.hold)tip=hero.hold.kind==='cane'?'甘蔗　拳可橫掃，投可擲出':'按「投」擲出'+hero.hold.name;
   else if(n?.kind==='person')tip='按「扛」舉起倒地對手';
   else if(n?.kind==='pick')tip='按「拾」拿起'+n.o.name;
   else if(game.battle&&game.phase===0&&game.elapsed<10)tip=layout.touch?'原地按架格擋　移動中按架閃身':'按住 L 格擋　移動中按 L 閃身';
   else if(game.auto)tip='帶路中　拖曳可自己走';
   else if(!game.battle&&q.goal)tip='點上方任務，自動前往'+q.area;
   byId('hint').hidden=!tip;text('hint',tip);
   byId('banner').hidden=game.bannerClock<=0;
   if(game.bannerClock>0)text('banner',game.banner);
 }
 return {init,welcome,update,state,close,face,shop,directory,challenge,pause,dialog,next,speaker,toggle,defeat:()=>game.phase===9?Book.trialLoss():result(false),victory:()=>result(true)};
})();
