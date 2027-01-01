'use strict';
// The same meet is available in school and through a separate sightseeing
// slot. Only the final result is awarded; a suspended bout is never a win.
const Swimming=(()=>{
 const rules=PoolMatch;
 const button=(id,caption,cls='',attr='')=>'<button type="button" id="'+id+'" class="'+cls+'" '+attr+'>'+caption+'</button>';
 const arrow='<svg viewBox="0 0 12 14" width="12" height="14" aria-hidden="true"><path fill="currentColor" d="M1 1h3v2h3v2h3v4H7v2H4v2H1z"/></svg>';
 const waves='<svg viewBox="0 0 38 16" aria-hidden="true"><path d="M1 6h6V4h4V2h6v2h4v2h6V4h3V2h7M1 13h6v-2h4V9h6v2h4v2h6v-2h3V9h7" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
 const ranks=['新手','好手','主將'];
 const id=byId;
 // Warm up in a separate match. Start over with the chosen opponent, seed,
 // timer and full health. A drill never reaches the scoring path.
 let lesson=null,taught=false;
 let m=null,art=null,shell=null,panel='',carry=0,awarded=null;
 const held=new Set(),pointers=new Map(),queued=new Set();
 const stick={x:0,y:0,pointer:null},text=(key,value)=>{const el=id(key);if(el&&el.textContent!==value)el.textContent=value;};
 const codes={KeyJ:'j',Space:'j',KeyK:'k',KeyL:'l',KeyE:'l',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'a',KeyA:'a',ArrowRight:'f',KeyD:'f'};
 const best=t=>t?(t/100).toFixed(2)+' 秒':'尚未完賽';
 const countdown=()=>String(Math.max(0,Math.ceil(rules.round-m.t))).padStart(2,'0');
 const active=()=>!!shell&&shell.isConnected&&game.mode==='interior';
 const moving=()=>active()&&!panel&&m.phase!=='done'&&(m.phase!=='ready'||!reduced());
 function listen(key,fn){const el=id(key);if(el)el.onclick=()=>{if(active()){streetAudio.unlock();fn();}};}
 function release(){
   held.clear();pointers.clear();queued.clear();stick.pointer=null;stick.x=stick.y=0;
   if(!active())return;
   for(const b of shell.querySelectorAll('.pressed'))b.classList.remove('pressed');
   if(id('swKnob'))id('swKnob').style.transform='';
 }
 function clear(){
   lesson=null;release();shell=art=m=null;panel='';carry=0;awarded=null;
 }
 function shore(){
   const score=m?.result;
   clear();
   if(game.fieldDay){game.fieldDay.street(score);return;}
   Interiors.showRoom();
 }
 function scoreRow(right){
   const side=right?'b':'a';
   return '<div class="swStats '+(right?'other':'mine')+'"><canvas id="swFace'+side+'" width="62" height="56" aria-hidden="true"></canvas><div class="swName"><b id="swName'+side+'"></b><strong id="swLife'+side+'"></strong></div>'+
    '<div class="swBar"><em id="swTrail'+side+'"></em><i id="swHp'+side+'"></i></div>'+
    '<div class="swAir"><b>氣</b><div><i id="swAir'+side+'"></i></div></div></div>';
 }
 function open(race=false){
   Interiors.pause();
   Interiors.screen('<div id="swPool" role="region" aria-label="北二中水泳大會">'+
     '<canvas id="swWater" width="424" height="244" aria-label="泳池側面。黃帽的阿泉由你操控。"></canvas>'+
     '<div class="swLight"></div><div id="swLabels"><span id="swLabel0"></span><span id="swLabel1"></span></div>'+
     '<div id="swBursts" aria-hidden="true"></div><div id="swCall" role="status"></div>'+
     '<div id="swUI"></div><div id="swScreen" hidden></div></div>','swimming');
   shell=id('swPool');art=PoolArt.make(id('swWater'));
   ready(race,0);
 }
 function reset(race,level){
   lesson=null;delete shell.dataset.drill;
   release();panel='';carry=0;awarded=null;
   m=rules.create(race?'race':'duel',level,(Math.random()*4294967296)>>>0);
   shell.dataset.event=race?'race':'duel';shell.style.setProperty('--swRival',m.b.look.cap);
   art.clear();id('swUI').inert=false;id('swScreen').hidden=true;id('swScreen').innerHTML='';id('swBursts').replaceChildren();text('swCall','');
   id('swCall').hidden=true;id('swLabels').hidden=false;
   dirty=true;
 }
 function ready(race=m?.race||false,level=m?.level||0){
   reset(race,level);shell.dataset.phase='ready';
   const d=game.daily,wins=d.poolWins||0,r=m.b.look;
   id('swUI').innerHTML=
     '<div class="swCorners">'+button('swExit',game.fieldDay?'回艋舺':'‹　上岸','swSmall')+button('swHelp','玩法　?','swSmall')+'</div>'+
     '<div class="swBoard"><div class="swCrest">'+waves+'<span>北 二 中</span>'+waves+'</div><h2>水泳大會</h2></div>'+
     '<div id="swLobby"><div class="swTabs" role="group" aria-label="比賽項目">'+
       button('swDuel','水中對決','tabDuel','aria-pressed="'+!race+'"')+
       button('swRace','25 公尺競速','tabRace','aria-pressed="'+race+'"')+'</div>'+
     '<div class="swSlip"><div class="swPick">'+
     (race?'<div class="swLine"><b>佐藤直也</b><span>紀錄　'+best(d.poolBest)+'</span></div><p>連按划水，氣不足就換氣。先觸壁獲勝。</p>':
       '<div class="swLine">'+button('swPrev',arrow,'swSwitch left','aria-label="上一位對手"')+
       '<b>'+r.name+'</b><span class="swClass">'+ranks[level]+'　'+r.style+'</span>'+
       button('swNext',arrow,'swSwitch','aria-label="下一位對手"')+
       '</div><p>近身出拳、躍起壓制。潛水時記得上浮換氣。</p>')+
     '</div><div class="swLaunch">'+button('swStart','開賽　'+arrow,'swGo')+
     '<small>'+(race?'陪直也游完全程':wins&(1<<level)?'已勝出　再來一場':'首勝可得 '+(level+1)*3+' 錢')+'</small></div></div></div>';
   listen('swPrev',()=>change(-1));listen('swNext',()=>change(1));
   listen('swDuel',()=>{sound('pick');ready(false,m.level);});
   listen('swRace',()=>{sound('pick');ready(true,m.level);});
   listen('swExit',shore);listen('swHelp',()=>pause(true));listen('swStart',begin);
   draw();
 }
 function change(k){sound('ui');ready(false,(m.level+3+k)%3);}
 function pad(which,word,shortcut){
   return button('sw'+which.toUpperCase(),'<b>'+word+'</b><small>'+shortcut+'</small>','swPad swPad'+which,'data-pad="'+which+'" aria-label="'+word+'"');
 }
 function begin(){
   if(!active()||panel)return;
   if(!m.race&&!taught&&!game.daily.poolWins)return divePractice();
   racing(false);
 }
 function divePractice(){
   if(!active()||panel)return;
   const level=lesson?.level??m.level;
   racing(true);
   lesson={level,phase:'wait',tick:0};
   m=rules.create('duel',2,1);m.phase='live';m.ai.next=0;
   m.a.x=144;m.b.x=256;
   rules.update(m,{x:0,y:0});m.events.length=0;
   shell.dataset.drill='wait';
   id('swUI').insertAdjacentHTML('beforeend','<div class="swLessonTop"><span>水泳部　賽前練習</span>'+button('swSkipDive','略過教學','swSmall')+'</div>'+
     '<div class="swLesson" aria-live="polite"><b id="diveCue">看到紅色 <em>！</em> 就下潛</b>'+
     '<span id="diveHelp">把左側搖桿往下拉住，躲過躍踢。</span></div>');
   listen('swSkipDive',startBout);
   text('diveHelp',layout.touch?'把左側搖桿往下拉住，躲過躍踢。':'按住 ↓ 或 S 下潛，也可以把左側搖桿往下拉。');
   art.clear();draw();dirty=true;
 }
 function startBout(){
   if(!active()||!lesson)return;
   taught=true;m.level=lesson.level;racing(false);
 }
 function drillTick(){
   const d=lesson;
   if(d.phase==='result')return;
   const v=input();
   if(d.phase==='wait'){
     if(v.y<.34)return;
     d.phase=shell.dataset.drill='diving';
     text('diveCue','往下潛，等他落水！');text('diveHelp','繼續往下按住');
   }
   rules.update(m,{x:0,y:Math.max(0,v.y)});m.events.length=0;
   if(++d.tick<53)return;
   const passed=m.a.hp===100&&m.a.y>10;
   d.phase=shell.dataset.drill='result';release();
   text('diveCue',passed?'躲過了！往上浮就能換氣。':'再往下多按住一會兒。');
   id('diveHelp').innerHTML=button('swDiveAgain','再練一次','swSmall')+button('swDiveStart','開始對決','swGo')+(game.fieldDay?button('swDiveHome','回艋舺','swSmall'):'');
   listen('swDiveAgain',divePractice);listen('swDiveStart',startBout);listen('swDiveHome',shore);
   if(passed){taught=true;game.fieldDay?.dived();sound('ready');}
 }
 function racing(training){
   const race=m.race;reset(race,m.level);shell.dataset.phase='play';
   id('swUI').innerHTML='<div id="swScore">'+scoreRow(false)+'<div class="swClock"><b id="swSeconds">45</b><span>'+(race?'25 M':'對決')+'</span></div>'+scoreRow(true)+'</div>'+
    button('swPause','<i></i><i></i>','swSmall','aria-label="暫停比賽"')+
    '<div id="swControls">'+
    (race?'<div class="swRaceLeft">'+pad('k','換氣','K')+'</div>':
    '<div id="swStick" role="group" aria-label="移動與潛水"><div class="swDisc"><b>▲</b><b>◀</b><b>▶</b><b>▼</b><div id="swKnob"></div></div></div>')+
    '<div class="swHands">'+(race?pad('l','衝刺','L')+pad('j','划水','J'):pad('l','擒拿','L')+pad('k','躍起','K')+pad('j','划水','J'))+'</div></div>'+
    '<div id="swCoaching"><div id="swMeter" hidden><span></span><i></i></div><b id="swCue"></b><small id="swSub"></small></div>';
   listen('swPause',()=>pause(false));
   for(const el of shell.querySelectorAll('[data-pad]'))wirePad(el);
   if(!race)wireStick(id('swStick'));
   if(!training){rules.start(m);emit();draw();}
 }
 function wireStick(el){
   const disc=el.querySelector('.swDisc');
   function point(e){
     if(stick.pointer!==e.pointerId)return;
     const pos=controls.point(e),r=disc.getBoundingClientRect(),s=stage.getBoundingClientRect();
     const mx=layout.turn?(r.top+r.height*.5-s.top)/s.height:(r.left+r.width*.5-s.left)/s.width;
     const my=layout.turn?(s.right-r.left-r.width*.5)/s.width:(r.top+r.height*.5-s.top)/s.height;
     const x=(pos.u-mx)*layout.w,y=(pos.v-my)*layout.h;
     const distance=Math.hypot(x,y),length=Math.max(disc.offsetWidth*.32,distance);
     stick.x=distance>4&&Math.abs(x/length)>.19?x/length:0;
     stick.y=distance>4&&Math.abs(y/length)>.29?y/length:0;
     id('swKnob').style.transform='translate('+roundPx(30*stick.x)+'px,'+roundPx(30*stick.y)+'px)';
   }
   function roundPx(v){return Math.round(layout.r*v);}
   el.onpointerdown=e=>{
     if(panel||stick.pointer!==null)return;
     e.preventDefault();el.setPointerCapture(e.pointerId);stick.pointer=e.pointerId;point(e);
   };
   el.onpointermove=point;
   el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{
     if(stick.pointer!==e.pointerId)return;
     stick.pointer=null;stick.x=stick.y=0;id('swKnob').style.transform='';
   };
 }
 function wirePad(el){
   const code=el.dataset.pad;
   el.onpointerdown=e=>{
     if(panel||e.button>0)return;
     e.preventDefault();el.setPointerCapture(e.pointerId);pointers.set(e.pointerId,code);
     push(code);
   };
   el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{
     pointers.delete(e.pointerId);el.classList.toggle('pressed',isDown(code));
   };
   el.onclick=e=>{if(e.detail===0&&!panel){push(code);el.classList.remove('pressed');}};
 }
 function isDown(code){
   if([...pointers.values()].includes(code))return true;
   for(const k of held)if(codes[k]===code)return true;
   return false;
 }
 function push(code){
   if(!['j','k','l'].includes(code))return;
   if(m.phase==='live'||m.phase==='count'&&m.start<.18)queued.add(code);
   id('sw'+code.toUpperCase())?.classList.add('pressed');
 }
 function input(){
   const x=Number(isDown('f'))-Number(isDown('a'))||stick.x;
   const y=Number(isDown('d'))-Number(isDown('u'))||stick.y;
   const state={x,y,j:queued.has('j'),k:queued.has('k'),l:queued.has('l'),held:isDown('j')};
   // Allow a second tap during the end of a leap or punch. Keep at most
   // one command until it can be acted on, never re-fire a grab or escape.
   if(m.freeze<=0&&m.phase==='live'){
     const cooldown=m.hold?(m.hold.a===m.a ? .15-m.hold.t : 0):Math.max(m.a.cd,m.a.hurt);
     if(!m.race&&cooldown>rules.dt&&cooldown<=.15){
       const next=state.l?'l':state.k?'k':state.j?'j':'';
       queued.clear();if(next)queued.add(next);
       state.j=state.k=state.l=false;
     }else queued.clear();
   }
   return state;
 }
 function key(e,up=false){
   if(!active())return;
   const k=e.code;
   if(up){
     held.delete(k);const pad=codes[k];
     if(pad&&!isDown(pad))id('sw'+pad.toUpperCase())?.classList.remove('pressed');
     return;
   }
   if(k==='Tab'||k==='Enter'&&e.target?.tagName==='BUTTON'&&shell.contains(e.target))return;
   if(!(k in codes)&&!['Enter','Escape','KeyP','KeyH','Digit1','Digit2'].includes(k))return;
   e.preventDefault();if(e.repeat)return;
   streetAudio.unlock();
   if(panel){if(['Escape','KeyP','Enter','Space','KeyH'].includes(k))resume();return;}
   if(lesson){
     if(k==='Escape')startBout();
     else if(lesson.phase==='result'&&['Space','Enter','KeyJ'].includes(k))startBout();
     else if(k in codes)held.add(k);
     return;
   }
   if(m.phase==='ready'){
     if(['Space','Enter','KeyJ'].includes(k))begin();
     else if(k==='Escape')shore();
     else if(k==='KeyH')pause(true);
     else if(k==='Digit1'||k==='Digit2'||codes[k]==='u'||codes[k]==='d')ready(k==='Digit2'||(k!=='Digit1'&&!m.race),m.level);
     else if(codes[k]==='a'||codes[k]==='f')change(codes[k]==='a'?-1:1);
     return;
   }
   if(m.phase==='done'){
     if(k==='Escape')ready();else if(['Enter','KeyJ','Space'].includes(k))begin();return;
   }
   if(['Escape','KeyP','KeyH','Enter'].includes(k)){pause(false);return;}
   if(k in codes){held.add(k);push(codes[k]);}
 }
 function pause(help=false){
   if(!active()||panel||['finish','done'].includes(m.phase))return;
   if(lesson){release();return;}
   panel=help?'help':'paused';release();const main=panel==='help';
   const sheet=id('swScreen');sheet.hidden=false;
   const controls=m.race?[
     ['J　划水','按住能慢游。配合綠色拍點連按，速度更快。'],
     ['K　換氣','氣快用完時按一下，補足再游。'],
     ['L　衝刺','划水蓄滿後按下，衝過最後一段。']]:
     [['方向','左右游動，往下潛水，往上浮出水面補氣。'],
      ['J　划水','按住游向對手，貼身出拳。被抓時連按掙脫。'],
      ['K　躍踢','水面躍起壓人。空中再按俯踢，水下長踢，靠牆蹬出。'],
      ['L　擒拿','抓住後按拳連打、按踢翻摔，或再按擒拿往下帶。']];
   sheet.innerHTML='<section class="swPaper" role="dialog" aria-label="比賽玩法"><header>'+waves+'<b>'+(main?'玩法': '暫停')+'　／　'+(m.race?'25 公尺競速':'水中對決')+'</b>'+waves+'</header>'+
     '<p>'+(m.race?'黃帽是阿泉。游到右側池壁就能完成直也的練習。':'黃帽是阿泉。先耗盡對方體力獲勝，時間到比剩餘體力。')+'</p>'+
     '<dl>'+controls.map(([k,t])=>'<div><dt>'+k+'</dt><dd>'+t+'</dd></div>').join('')+'</dl>'+
     '<footer>'+button('swSound',game.muted?'開聲音':'靜音','swSmall')+
     (main?'':button('swRetire',game.fieldDay?'回艋舺':'棄賽上岸','swSmall')+button('swReturn','重選項目','swSmall'))+
     button('swResume',main?'知道了':'繼續比賽','swGo')+'</footer></section>';
   id('swUI').inert=true;listen('swResume',resume);listen('swReturn',()=>ready());
   listen('swRetire',shore);
   listen('swSound',()=>{id('sound').click();text('swSound',game.muted?'開聲音':'靜音');});
   id('swResume').focus({preventScroll:true});dirty=true;
 }
 function resume(){
   if(!active())return;
   id('swUI').inert=false;id('swScreen').hidden=true;id('swScreen').innerHTML='';
   panel='';release();carry=0;refreshTime();dirty=true;
 }
 function credit(){
   if(awarded||!m.result)return;
   const d=game.daily,r=m.result;
   let gift='',line='',score='';
   if(m.race){
     if(r.seconds){
       const exact=Math.round(100*r.seconds),first=!d.strokes,record=!d.poolBest||exact<d.poolBest;
       const daily=d.practice!==Almanac.day();
       if(daily){game.coins+=5;game.special=Math.min(100,game.special+25);}
       d.strokes++;d.practice=Almanac.day();d.best=Math.max(d.best,Math.min(15,r.good));
       if(record)d.poolBest=exact;
       gift=[record?'個人新紀錄':'最佳 '+best(d.poolBest),daily?'5 錢　氣力 ＋25':'已領今日練習獎勵',first?'悟性 ＋1':''].filter(Boolean).join('　');
       score='阿泉 '+best(exact)+'　／　直也 '+(r.other?best(Math.round(r.other*100)):(m.b.x/16).toFixed(1)+' 公尺');
       line=first?'直也扒住池沿，回頭看了好一會。「阿泉，原來從這頭看，咱們的書包這麼小啊。」':
         r.win===1?'直也抹了把臉。「這趟算你快。下次別讓我搶到內道！」':'「剛剛你偷看我了吧？看前面！碰到牆再說。」';
     }else{
       score='阿泉 '+(m.a.x/16).toFixed(1)+' 公尺　／　25 公尺';
       line='「別一口氣游到底。等我轉頭，你也跟著吸口氣。」';gift='按住划水，氣快用完時按換氣';
     }
   }else{
     const won=r.win===1,mask=1<<m.level;
     if(won&&!(d.poolWins&mask)){
       d.poolWins|=mask;game.coins+=(m.level+1)*3;
       gift='首勝 ＋'+(m.level+1)*3+' 錢　・　'+(d.poolWins===7?'三位對手全勝！':'水泳部勝印 '+[1,2,4].filter(x=>d.poolWins&x).length+' / 3');
     }else gift=won?'已取勝印　・　再來切磋':r.win===0?'同分　・　再比一場決勝':'對手的體力還剩 '+r.rival;
     line=won?[r.grabs?'「哎，抓那麼牢！阿泉，你平常是跟誰練的？」':'清波揉了揉肩。「阿泉，你這兩手，平常都找誰練啊？」',r.grabs?'「下次我早一點潛，你可就抓不著我了。」':'高橋甩了甩耳朵裡的水。「你怎麼知道我會從下面來？」','主將把泳帽一摘，笑著朝岸上喊。「明天接力，最後一棒給阿泉！」'][m.level]:m.b.look.tip;
     score='命中 '+r.hits+' 次　擒拿 '+r.grabs+' 次　脫身 '+r.escapes+' 次';
   }
   awarded={gift,line,score};
   if(m.race?r.seconds:r.win===1){Training.refresh();Story.save();}
 }
 function result(){
   credit();release();
   const {win,reason,race}=m.result,won=win===1;
   const title=race?(won?'第一個觸壁！':reason==='limit'?'時間到':'游完全程！'):won?'阿泉勝！':win===0?'平手！':m.b.look.name+'勝！';
   const next=!race&&won&&m.level<2;
   shell.dataset.phase='done';id('swBursts').replaceChildren();id('swLabels').hidden=true;id('swUI').inert=false;id('swCall').hidden=true;
   id('swUI').innerHTML='<div class="swFinish"><small>北二中　水泳部　／　'+(race?'25 公尺競速':reason==='time'?'判定':'水中對決')+'</small><h2>'+title+'</h2></div>'+
     '<div id="swResults"><div class="swRecap"><b>'+awarded.score+'</b><strong>'+awarded.gift+'</strong></div><p>'+awarded.line+'</p>'+
     '<div class="swEndActions">'+button('finishSwim',game.fieldDay?'回艋舺':'上岸',game.fieldDay?'swGo':'swSmall')+button('swBack','選項目','swSmall')+
     button('againSwim','再比一場',next?'swSmall':'swGo')+(next?button('swChallenge','下一位　'+arrow,'swGo'):'')+'</div></div>';
   listen('swChallenge',()=>{ready(false,m.level+1);});listen('finishSwim',shore);
   listen('swBack',()=>ready());listen('againSwim',begin);
   dirty=true;
 }
 function emit(){
   for(const e of m.events){
     art.emit(e,m);
     const effect={go:'poolStart',tick:'ready',paddle:'paddle',breathe:'poolAir',surge:'poolRush',swish:'swing',evade:'poolTurn',splash:'poolDive',grip:'grip',jab:'poolHit',kick:'poolKick',lob:'poolThrow',low:'warn',bell:'bell',win:'win'}[e.kind];
     if(effect)sound(effect,null,'',(e.i?.62:.9)*(e.kind==='paddle'?.67:1));
     if(e.word){
       const el=document.createElement('span'),[x,y]=art.marker(m,e);
       el.className='swBubble';el.style.left=x+'%';el.style.top=Math.max(23,Math.min(70,y+16))+'%';el.textContent=e.word;
       if(e.kind==='lob'||e.kind==='surge'||e.kind==='kick')el.classList.add('swHeavy');
       const holder=id('swBursts');
       if(holder.childElementCount>6)holder.firstElementChild.remove();
       holder.append(el);el.onanimationend=()=>el.remove();
     }
   }
   m.events.length=0;
 }
 function tick(t){
   if(!active()||panel||m.phase==='done')return;
   if(lesson?.phase==='result')return;
   carry+=Math.min(t,65);
   while(carry>=rules.dt){
     carry-=rules.dt;
     if(lesson){drillTick();continue;}
     const phase=m.phase;
     rules.update(m,input());if(m.events.length)emit();
     if(phase!==m.phase&&m.phase==='finish'){credit();release();}
     if(m.phase==='done'){result();carry=0;break;}
   }
 }
 function stats(p,side){
   PoolCast.badge(id('swFace'+side),m,p);
   text('swName'+side,p.look.name);
   const life=m.race?p.x*.25:p.hp,trail=m.race?life:p.trail;
   text('swLife'+side,m.race?(p.x/16).toFixed(1)+'m':String(Math.ceil(life)));
   const hp=id('swHp'+side);
   hp.style.width=life+'%';hp.classList.toggle('danger',!m.race&&life<25);
   id('swTrail'+side).style.width=trail+'%';
   const air=id('swAir'+side);air.style.width=p.air+'%';air.classList.toggle('danger',p.air<24);
 }
 function word(code,what){
   const b=id('sw'+code),txt=b.firstElementChild;
   if(txt.textContent!==what){txt.textContent=what;b.setAttribute('aria-label',what);}
 }
 function coaching(){
   const p=m.a,q=m.b,grab=m.hold?.a===p,caught=m.hold?.b===p;
   const live=m.phase==='live',near=Math.abs(p.x-q.x)<42&&Math.abs(p.y-q.y)<27;
   const meter=id('swMeter');
   let cue='',sub='';
   if(m.race){
     const full=p.boost>.999;
     cue=p.breathe?'換氣中…':p.air<24?'按換氣，吸一口氣！':p.dash?'衝刺！':m.t<m.until?m.tip:
       !p.taps?'先按划水出發！':full?'衝刺已滿，按下衝刺！':m.t-p.last>.56?'再按一下划水':'拍點進綠格時划水';
     sub=layout.touch?'按住可慢游　・　連按加速':'J 划水　K 換氣　L 衝刺';
     if(q.time)sub='直也已到岸，游完就算完成練習';
     meter.hidden=false;meter.className='timing';
     const phase=p.last<0?0:Math.max(0,Math.min(1,(m.t-p.last)/.56));
     meter.lastElementChild.style.left=(phase*98)+'%';
     id('swL').style.setProperty('--power',(p.boost*100)+'%');
     id('swL').classList.toggle('charged',full);
     id('swK').classList.toggle('charged',p.air<24);
   }else{
     const jump=p.y<0,deep=p.y>3,wall=deep&&(p.x<36||p.x>364)&&!p.wall;
     word('J',caught?'掙脫':grab||near?'出拳':'划水');
     word('K',caught?'掙脫':grab?'翻摔':jump?'俯踢':wall?'蹬壁':deep?'踢擊':'躍起');
     word('L',caught?'掙脫':grab?'下壓':'擒拿');
     id('swL').classList.toggle('spent',p.gripCD>0&&!grab&&!caught);
     id('swJ').classList.toggle('charged',caught);
     meter.hidden=!caught;
     if(caught){
       meter.className='escaping';
       meter.firstElementChild.style.width=(m.hold.escape/3*100)+'%';
       cue='快！連按掙脫';sub=m.hold.perch?'也可以往下潛':'拳、腳、擒拿都可以';
     }else if(grab){cue='抓到了！';sub='連拳後翻摔，或往下壓';}
     else if(p.air<24){cue='氣快沒了！ ↑ 上浮';sub='回到水面自動換氣';}
     else if(jump){cue='再按一次，俯踢！';sub='落在對手頭上可壓制';}
     else if(q.y<0&&(q.pose==='leap'||q.pose==='fly')&&Math.abs(p.x-q.x)<136&&p.y<19){
       cue='當心俯踢！ ↓ 下潛';sub='等他落水，回頭擒拿';
     }
     else if(p.y>3){cue=wall?'按蹬壁衝出去！':'潛水中　↑ 上浮換氣';sub='靠牆可蹬壁反擊';}
     else if(m.t<m.until){cue=m.tip;sub='';}
     else if(q.tell){cue='當心！往下潛';sub='避開對手的攻擊';}
     else if(q.y>19&&Math.abs(p.x-q.x)<72){cue='小心腳下！';sub='拉開距離，或潛下去踢他';}
     else if(near){cue='貼身出拳或擒拿';sub='被抓時連按掙脫';}
     else{cue='按住划水靠近對手';sub=layout.touch?'↓ 潛水　↑ 換氣　躍起再按可踢':'方向鍵移動　J 拳　K 躍踢　L 擒拿';}
   }
   if(!live){cue=m.phase==='count'?(m.race?'先碰到右邊池壁':'黃帽阿泉　・　耗盡對方體力'):'比賽結束';sub='';}
   text('swCue',cue);text('swSub',sub);
 }
 function draw(){
   if(!active()||!layout.w||!layout.h)return;
   art.draw(m,layout.w,layout.h);
   for(const p of [m.a,m.b]){
     const mark=id('swLabel'+p.i),[x,y]=art.marker(m,p);
     mark.style.left=x+'%';mark.style.top=y+'%';
     const label=m.phase==='ready'?p.look.name:p.i?'對手':'阿泉';
     if(mark.textContent!==label)mark.textContent=label;
     mark.hidden=m.phase!=='ready'&&(!!m.hold&&m.hold.b===p||p.tell>0||!m.race&&p.y<0);
   }
   if(lesson||m.phase==='ready'||m.phase==='done')return;
   stats(m.a,'a');stats(m.b,'b');text('swSeconds',countdown());
   let call=m.phase==='count'?String(m.beat):m.go>0?'開始！':m.phase==='finish'?'勝負已分！':'';
   if(m.phase==='finish'&&m.race)call=m.a.time?'到岸！':'時間到';
   id('swCall').hidden=!call;text('swCall',call);
   coaching();
 }
 function suspend(){if(active()&&!panel&&(m.phase==='count'||m.phase==='live'))pause(false);}
 window.addEventListener('blur',suspend);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
 function snapshot(){
   if(!active())return null;
   const person=p=>({x:p.x,y:p.y,air:p.air,hp:p.hp,pose:p.pose,grabs:p.grabs,boost:p.boost,hits:p.hits,escapes:p.escapes,time:p.time});
   return {phase:m.phase,event:m.race?'race':'duel',level:m.level,t:m.t,held:m.hold?.a.i??-1,panel,
     player:person(m.a),rival:person(m.b),result:m.result};
 }
 return {open,moving,draw,tick,release,clear,key,snapshot,divePractice};
})();
