'use strict';
// Journal actions lead straight to a walk, a matched museum photo, a skill, or a bout.
const Book=(()=>{
 const root=byId('layer');
 const tabs={map:'街圖',people:'人物',jobs:'委託',arts:'武學',sets:'配招',trials:'試煉'};
 const coins=n=>'<span class="brass">'+n+' 錢</span>';
 const rune=label=>'<i class="chop">'+label+'</i>';
 const btn=(id,label,ok=true,main=false)=>'<button type="button" class="leafBtn'+(main?' filled':'')+'" id="'+id+'" '+(ok?'':'disabled')+'>'+label+'</button>';
 const on=(id,f)=>{const el=byId(id);if(el)el.onclick=f;};
 const bind=(key,f)=>root.querySelectorAll('[data-'+key+']').forEach(el=>el.onclick=()=>f(el.dataset[key]));
 const loc=s=>'left:'+StreetChart.X(s.x)/4.4+'%;top:'+StreetChart.Z(s.z)/3.58+'%';
 const portrait=(kind,sub,name)=>'<div class="byline"><canvas id="bookFace" width="128" height="128" data-kind="'+kind+'"></canvas><div><small>'+sub+'</small><h2>'+name+'</h2></div></div>';
 const paint=()=>{const badge=byId('bookFace');if(badge)Interface.face('bookFace',badge.dataset.kind);};
 const slot=(a,b)=>'<p class="bookNote" role="status">'+a+'</p>'+b;
 const safe=()=>Guide.safe()&&hero.hp>0;
 const busy='交手中可取景、學招，戰後再出發';
 function map(){
   if(game.zone)return City.localPage();
   const b=game.book,can=safe(),total=b.seals.length;
   const pins=stations.map(s=>'<button class="pin '+(Guide.done(s.id)?'taken':'')+'" style="'+loc(s)+'" data-place="'+s.id+'" aria-label="'+s.name+'"><b>'+s.seal+'</b></button>').join('');
   const list=stations.map(s=>'<button class="landmark '+(Guide.done(s.id)?'taken':'')+'" data-place="'+s.id+'">'+rune(s.seal)+'<b>'+Guide.name(s.id)+'</b></button>').join('');
   const body='<div id="chart"><canvas width="880" height="716" id="streetMap"></canvas>'+pins+'<i id="youAre" style="'+loc(hero)+'"></i></div>'+
      '<div id="routes"><div class="mapTitle"><h2>龍山寺町</h2><span>走訪印記　'+total+' / 9</span></div>'+
      '<p>'+(can?'點地名自動帶路，每處初訪可得 1 悟性。':'點地名看景，交手結束後可走訪留印。')+'</p><div class="nines">'+list+'</div>'+
      '<div class="row">'+btn('panorama','大殿全景')+btn('oldHall','對照舊照')+'<a class="leafBtn" href="taisho-notes.html" rel="noopener" target="_blank">史料 ↗</a></div></div>';
   const bar=slot(can?'走訪集印。要幫忙，到委託找街坊。':busy,
      btn('shareRoad','分享')+(can?btn('cityFromBook','臺北圖'):'')+(can?(game.roam?btn('toHome','回廟口')+btn('toStory',game.phase===7&&!Saga.active()?'白鷺案':'繼續主線',true,true):btn('wander','自由遊覽',true,true)):btn('toArts','查看武學',true,true)));
   return {body,bar,link:()=>{
     StreetChart.draw(byId('streetMap'));
     const view=(id,paired)=>Album.open(id,paired,()=>open());
     bind('place',id=>can?Guide.travel(id):view(id==='main'?'press':id,false));
     on('panorama',()=>view('press',false));on('oldHall',()=>view('press',true));
     on('wander',()=>Guide.travel());on('toHome',()=>Guide.travel('home'));
     on('toStory',()=>{Interface.close();Story.resumeStory();});
     on('toArts',()=>open('arts'));on('shareRoad',()=>share());on('cityFromBook',()=>City.open());
   }};
 }
 function share(egret=Story.direct){
   const url='https://bangka-fists.zsaxdscf.chatgpt.site/'+(egret?'?chapter=2':'');
   const file=egret?'art/share-egret.png':'art/share.png';
   const qr=typeof imageBank!=='undefined'?imageBank[file]:file;
   Interface.state('share','<section class="folio report" id="invite" role="dialog" aria-label="分享遊戲">'+
     '<div><img alt="艋舺拳路公開遊戲網址 QR Code" src="'+qr+'"><div><small>昭和十一年　／　龍山寺町</small>'+
     '<h2>'+(egret?'第二回・白鷺案':'艋舺拳路')+'</h2><p>這裡分享的是公開版。手機試玩版的進度會留在這台裝置。</p>'+
     '<input readonly id="shareLink" aria-label="公開網址" value="'+url+'"><p id="copied" role="status"></p></div></div>'+
     '<footer><a href="https://bangka-1925.zsaxdscf.chatgpt.site/" target="_blank" rel="noopener" class="leafBtn">原遊覽版 ↗</a>'+
     btn('swapInvite',egret?'換到第一回':'分享第二回')+btn('copyGame','複製網址')+btn('shareBack','回街圖',true,true)+'</footer></section>');
   on('swapInvite',()=>share(!egret));
   on('shareBack',()=>open());on('copyGame',async()=>{
     const i=byId('shareLink'),status=byId('copied');
     try{await navigator.clipboard.writeText(url);status.textContent='已複製網址';}
     catch{i.focus();i.select();status.textContent='請複製選取的網址';}
   });
 }
 function indexFor(tab,sel){
   if(Number.isInteger(sel)&&sel>=0&&Guide[tab][sel])return sel;
   const b=game.book;
   if(tab==='jobs'){
     const picked=Guide.jobs.findIndex(Guide.ready);
     return picked>=0?picked:Math.max(0,Guide.jobs.findIndex(j=>!b.paid.includes(j.id)));
   }
   if(tab==='arts'){
     const affordable=Guide.arts.findIndex(a=>!b.known.includes(a.key)&&Training.canStudy(a.key)&&Guide.insight()>=a.cost);
     return affordable>=0?affordable:Math.max(0,Guide.arts.findIndex(a=>a.key===b.equipped));
   }
   return Math.max(0,Guide.trials.findIndex((t,i)=>!b.wins.includes(i)));
 }
 function description(tab,t,i){
   const b=game.book;
   if(tab==='jobs')return b.paid.includes(t.id)?'已領賞':Guide.ready(t)?'可動手':t.steps.filter(Guide.done).length+' / '+t.steps.length;
   if(tab==='arts')return b.equipped===t.key?'已裝備':b.known.includes(t.key)?'已學會':!Training.canStudy(t.key)?'待尋師':t.cost+' 悟性';
   return b.wins.includes(i)?'已過關':Guide.unlocked(i)?'可挑戰':'待開放';
 }
 function list(tab,sel,note){
   const i=indexFor(tab,sel),b=game.book,rows=Guide[tab],q=rows[i];
   const labels=rows.map((t,j)=>{
     const status=description(tab,t,j),lead=tab==='arts'?Training.rumor(t.key):null;
     return '<button data-choice="'+j+'" aria-pressed="'+(i===j)+'">'+rune(lead?'尋':t.mark||'壹貳參肆'[j])+'<b>'+(lead?lead[0]:t.name)+'</b><span class="'+(status.startsWith('可')?'ripe':'')+'">'+status+'</span></button>';
   }).join('');
   let inner='',bar='',act,secondary;
   if(tab==='jobs'){
     const paid=b.paid.includes(q.id),ready=Guide.ready(q),next=q.steps.find(step=>!Guide.done(step));
     const steps=q.steps.map(step=>'<button data-step="'+step+'" class="'+(Guide.done(step)?'checked':'')+'">'+(Guide.done(step)?'✓ ':'◇ ')+Guide.name(step)+'</button>').join('');
     inner=portrait(q.actor,'街坊委託　／　'+q.person,q.name)+'<p>'+(paid?q.done:q.text)+'</p><div class="steps">'+steps+'</div><strong class="prize">'+(paid?'已領取':'報酬')+'　'+coins(q.money)+'　悟性 +'+q.insight+'</strong>';
     const photo=next?.startsWith('@');
     const permit=safe()||photo;
     bar=slot(note||(paid?'辦妥了。回去看看'+q.person+'。':!permit?busy:ready?'找'+q.person+'，親手'+q.action+'。':'先查訪，再替'+q.person+q.action+'。'),
        btn('allFavours','各地託付')+(paid?btn('bookAct','看回憶',true,true):btn('bookAct',ready?q.action:photo?'對照舊照':'前往'+Guide.name(next),permit,true)));
     function go(step){
       if(step.startsWith('@'))Album.open(Guide.photoSteps[step.slice(1)][1],true,()=>open(tab,i));
       else if(safe())Guide.travel(step);
       else Album.open(step==='main'?'press':step,false,()=>open(tab,i));
     }
     secondary=()=>{bind('step',go);on('allFavours',Errands.board);};
     act=()=>{
        if(paid){const k=Portraits.id(guides[q.giver]);if(People.seen(k))open('people',k);else if(Guide.safe())People.find(k);else open('arts');}
        else if(ready)Guide.work(q);
       else go(next);
     };
   }else if(tab==='arts'){
     const equipped=b.equipped===q.key,known=b.known.includes(q.key),need=q.cost-Guide.insight(),sealed=!Training.canStudy(q.key);
      const rumor=Training.rumor(q.key);
      inner='<div class="scrollHead">'+rune(rumor?'尋':q.mark)+'<div><small>'+(rumor?'街坊傳聞　／　'+q.style:q.style+'　／　調息 '+q.cd+' 秒')+'</small><h2>'+(rumor?rumor[0]:q.name)+'</h2></div></div><p>'+(rumor?rumor[1]:q.text)+'</p>'+
       '<div class="lesson">'+(rumor?'在「委託」找找線索。學到門路後，就能用悟性練成。':'交手時按右下「'+q.mark+'」'+(layout.touch?'':'或 Q 鍵')+'。一次裝備一招，可隨時從武學換招。')+'</div>'+
       '<strong class="prize">'+(known?'已學會　換招不消耗悟性':sealed?'線索　'+Training.source(q.key):'習得需 '+q.cost+' 悟性　／　目前 '+Guide.insight())+'</strong>';
     bar=slot(note||(sealed?'先學到門路，才可用悟性練成。':!known&&need>0?'還差 '+need+' 悟性，走訪新地點、完成委託都能獲得。':'各地拳館各有所長，找師傅打聽。'),
       btn('artSet',Dojo.hand(b.active)+'套配招')+btn('toStalls','練拳場',safe())+btn('bookAct',equipped?'已裝備':known?'裝備此招':sealed?'循線打聽':need>0?'去接委託':'學招並裝備',!equipped,true));
     secondary=()=>on('toStalls',()=>{
       if(Guide.waiting())Story.explore();
       Interface.close();Story.walk(Story.stalls()[2].a,'meet');
     });
     act=()=>{
       if(sealed){Training.go(Training.secrets[q.key]);return;}
        if(!known&&need>0){open('jobs');return;}
       if(Guide.learn(q.key))open(tab,i,'已裝備「'+q.name+'」，交手時按「'+q.mark+'」使出。');
     };
   }else{
     const win=b.wins.includes(i),ok=Guide.unlocked(i);
     const why=Training.trialHint(i);
     inner=portrait(q.actor,q.place+'　／　'+q.rival,q.name)+'<p>'+q.text+'</p><div class="lesson">'+
       (ok?'✓ 師傅已在'+q.place+'等你':why)+'</div>'+
       '<strong class="prize">'+(win?'已得':'首勝')+'　'+coins(q.money)+'　'+q.bonus+'　'+Dojo.drop('wins',i+1)+'</strong>';
     bar=slot(!ok?why:!safe()?busy:'滿體力出戰，結束後回到原地，保留原本進度。',btn('bookAct',!ok?i&&!b.wins.includes(i-1)?'前一場':'回主線':win?'再次切磋':'挑戰'+q.name,safe(),true));
     act=()=>{if(!ok){if(i&&!b.wins.includes(i-1))open('trials',i-1);else Training.go(['',null,'main']);return;}Interface.close();Story.startTrial(i);};
   }
   return {body:'<div class="chapters">'+labels+'</div><div class="reading">'+inner+'</div>',bar,link:()=>{
     bind('choice',j=>open(tab,+j));on('bookAct',act);if(secondary)secondary();paint();
   }};
 }
 function setup(part,note){
   if(!Dojo.slots[part])part='fist';
   const b=game.book,kit=Dojo.kit(),abilities=Object.keys(Dojo.slots);
   const pair=b.sets.map((v,i)=>{
     const tag=abilities.every(k=>v[k]===v.fist)?Dojo.sets[v.fist]:'混搭';
     return '<button data-kit="'+i+'" aria-pressed="'+(i===b.active)+'">'+Dojo.hand(i)+'　'+tag+'</button>';
   }).join('');
   const fields=abilities.map(k=>'<button class="part" data-part="'+k+'" aria-pressed="'+(k===part)+'">'+rune(Dojo.slots[k])+'<b>'+Dojo.move(k)+'</b><small>'+Dojo.sets[kit[k]]+'</small></button>').join('');
   const extra=Guide.art();
   const after='<button class="part" id="kitArt">'+rune('招')+'<b>'+(extra?.name||'尚未學招')+'</b><small>武學 ›</small></button>';
   const list=Dojo.catalog[part].map(([name,text],i)=>{
     const ok=Dojo.allows(part,i),on=kit[part]===i;
     const status=on?'已裝備':ok?'裝備':Dojo.need(part,i)+' ›';
     return '<button class="skillPick'+(!ok?' locked':'')+'" data-formpick="'+i+'" aria-pressed="'+on+'"><span><b>'+name+'</b><strong>'+status+'</strong></span><small>'+text+'</small></button>';
   }).join('');
   const presets=Dojo.sets.map((name,i)=>{
     const n=abilities.filter(k=>Dojo.allows(k,i)).length;
     return '<button class="leafBtn'+(n===4?' filled':'')+'" data-preset="'+i+'">'+name+(n<4?' '+n+'/4':'全套')+'</button>';
   }).join('');
   const tip=note||(b.autoPair&&b.active===1?'乙套自動收錄飛燕招式，手動配招後會保留你的搭配。':'選甲或乙，再逐項換招。交手時按'+(layout.touch?'左上 ⇄ ':' R ')+'切換。');
   return {body:'<div class="kitSide"><div class="kitPair">'+pair+'</div>'+fields+after+'</div><div class="skillPicks">'+list+'</div>',
     bar:slot(tip,presets),link:()=>{
       bind('part',k=>open('sets',k));
       bind('kit',v=>{Dojo.select(+v);open('sets',part);});
       bind('formpick',v=>{
         const i=+v,what=Dojo.catalog[part][i];
         if(!Dojo.allows(part,i)){
            Training.go(Training.routes[part+i]);return;
         }
         Dojo.equip(part,i);open('sets',part,'已將「'+what[0]+'」裝進'+Dojo.hand(b.active)+'套。');
       });
       on('kitArt',()=>open('arts',Math.max(0,Guide.arts.indexOf(extra))));
       bind('preset',v=>{
         const i=+v;
         if(Dojo.preset(i))open('sets',part,Dojo.hand(b.active)+'套已換成'+Dojo.sets[i]+'，武學招式保留。');
         else{
           const k=abilities.find(key=>!Dojo.allows(key,i));
           open('sets',k,'還缺「'+Dojo.catalog[k][i][0]+'」，'+Dojo.need(k,i)+'可得。');
         }
       });
     }};
 }
 function open(tab='map',sel,note=''){
   if(!hero.hp||!game.book||game.race)return;
   sound('page');
   const page=tab==='people'?People.page(sel):tab==='map'?map():tab==='sets'?setup(sel,note):list(tab,sel,note);
   const nav=Object.entries(tabs).map(([k,v])=>'<button type="button" data-tab="'+k+'" aria-pressed="'+(tab===k)+'">'+v+(k==='jobs'&&Guide.jobs.some(Guide.ready)||k==='people'&&Errands.hasWork()?'<i></i>':'')+'</button>').join('');
   Interface.state('book','<section id="journal" class="folio '+(tab==='people'?'contacts':tab)+'" role="dialog" aria-label="艋舺街圖與拳譜"><header><nav>'+nav+'</nav><div class="purse">悟性 <b id="insight">'+Guide.insight()+'</b>　'+coins(game.coins)+'</div><button id="bookClose" data-primary>返回</button></header>'+
     '<div class="paperSpread">'+page.body+'</div><footer>'+page.bar+'</footer></section>');
   on('artSet',()=>open('sets'));on('bookClose',Interface.close);bind('tab',t=>open(t));page.link();
 }
 function visit(s,fresh){
   const id=s.id,v=guides[s.npc],reward=Guide.jobs.findIndex(Guide.ready);
   const next=stations.slice(stations.indexOf(s)+1).concat(stations).find(a=>!Guide.done(a.id));
   const pic=id==='main'?'大殿全景':['rear','street'].includes(id)?'舊照對照':'取景';
   const lead=reward>=0?'去領賞':next?'下一站':'街圖';
   const gift=fresh?Dojo.drop('seals',game.book.seals.length):'';
   const msg=fresh?'悟性 +1':'已走訪';
   Interface.state('visit','<section id="stampSlip" class="folio" role="dialog" aria-label="'+s.name+'"><div class="visitSeal">'+(v?'<canvas id="bookFace" width="128" height="128" data-kind="'+v.kind+'"></canvas>':'')+rune(s.seal)+'</div>'+
     '<div class="visitStory"><div><strong>'+s.name+'</strong><span>'+s.speaker+'</span><b>'+msg+'　'+game.book.seals.length+' / 9</b></div><p>'+(Guide.message(s.id)||s.words)+'</p></div>'+
     '<footer>'+btn('visitMap','街圖')+(gift?btn('visitKit','新招・'+gift):'')+btn('visitPhoto',pic)+(reward>=0||next?btn('visitNext',lead):'')+btn('visitClose','繼續走',true,true)+'</footer></section>');
   if(v){
     byId('visitMap').insertAdjacentHTML('afterend',btn('visitTalk','閒談'));
     on('visitTalk',()=>{Interface.close();Story.interact({kind:'friend',o:v});});
   }
   paint();on('visitKit',()=>open('sets',game.book.seals.length===1?'fist':'kick'));on('visitClose',Interface.close);on('visitMap',()=>open());
   on('visitNext',()=>reward>=0?open('jobs',reward):next?Guide.travel(next.id):open());
   on('visitPhoto',()=>Album.open(id==='main'?'press':id,['street','rear'].includes(id),()=>visit(s,false)));
 }
 function trialResult(i,first){
   const t=Guide.trials[i];
   Interface.state('trialWin','<section class="folio report" role="dialog" aria-label="試煉結果">'+portrait(t.actor,'拳館試煉　／　'+t.rival,t.name+'　勝')+
     '<p>'+(first?'首勝獎勵　'+t.money+' 錢，'+t.bonus+'。取得「'+Dojo.drop('wins',i+1)+'」。':'這場切磋獲勝，首勝獎勵已領取。')+'</p><footer>'+btn('trialKit','去配招')+btn('showTrials','回試煉')+btn('returnStreet','繼續走',true,true)+'</footer></section>');
   paint();on('trialKit',()=>open('sets',i===1?'fist':'ult'));on('returnStreet',Interface.close);on('showTrials',()=>open('trials',Math.min(2,i+1)));
 }
 function trialLoss(){
   const i=game.trial,t=Guide.trials[i];
   Interface.state('trialLose','<section class="folio report" role="dialog" aria-label="試煉結果">'+portrait(t.actor,'拳館試煉　／　'+t.rival,'再試一回？')+'<p>'+(game.rival?Tactics.advice():t.text)+'</p>'+
     '<footer>'+btn('quitTrial','回街上')+btn('retryTrial','再戰',true,true)+'</footer></section>');
   paint();on('quitTrial',()=>{Interface.close();Story.endTrial(false);});
   on('retryTrial',()=>{Interface.close();Story.startTrial(i,true);});
 }
 return {open,visit,trialResult,trialLoss,share};
})();
