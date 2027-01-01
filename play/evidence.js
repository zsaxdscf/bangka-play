'use strict';
// Investigation actions suspend the simulation and release touch capture.
// No clock runs while the player reads, compares seals or sorts the leaves.
const Evidence=(()=>{
 const html=byId('layer');
 const btn=(id,text,hot=false)=>'<button type="button" id="'+id+'"'+(hot?' data-primary':'')+'>'+text+'</button>';
 const on=(id,call)=>{byId(id).onclick=call;};
 const closeThen=call=>()=>{Interface.close();call();};
 function page(kind,title,sub,body,footer,theme=''){
   Interface.state('clue','<section class="paper casepage '+kind+'" role="dialog" aria-label="'+title+'"><header><div><small>'+sub+'</small><h2>'+title+'</h2></div><span class="stamp">艋舺<br>拳路</span></header><div class="casebody">'+body+'</div><footer>'+footer+'</footer></section>',theme);
   if(byId('later'))on('later',Interface.close);
   if(kind==='radio'||kind==='proof'){
     byId('later').insertAdjacentHTML('afterend',btn('hearRadio','重聽口琴'));
     byId('hearRadio').setAttribute('aria-pressed','false');
     on('hearRadio',Score.listen);
   }
 }
 const later=()=>btn('later','稍後再來');
 const status=(s)=>'<p class="case-status" id="caseHint" role="status">'+s+'</p>';
 function tea(done){
   const r=rng(90416);
   const old=[1,6,9,13];
   const cells=Array.from({length:15},(_,i)=>{
     const bad=old.includes(i),twig=i===6||i===13;
     const color=bad?'#e3a241':['#365333','#416027','#284328','#476539'][i%4];
     const draw=twig?'<path d="M10 37L44 9M22 27l5-17m4 10 15 3" stroke="#613819" stroke-width="6"/><path d="M10 36L44 8M22 26l5-17m4 10 15 3" stroke="#f2bb62" stroke-width="3.7"/>':
       '<path d="M6 38Q3 8 48 6Q41 39 6 38Z" stroke="'+(bad?'#8a441c':'#163321')+'" fill="'+color+'" stroke-width="1.6"/><path d="M3 42L42 11m-29 23 2-12m5 6 1-13m5 8 12-1m-20 7 13 1" stroke="'+(bad?'#ffed9e':'#8e9e56')+'" stroke-width="1.75"/>';
     return '<button type="button" class="leaf-pick" aria-label="'+(bad?twig?'茶梗':'黃葉':'好茶葉')+' '+(i+1)+'" data-leaf="'+i+'"><svg viewBox="0 0 55 48" aria-hidden="true" style="transform:rotate('+r(-72,98)+'deg) scale('+r(.83,1.03)+')" fill="none" stroke-linecap="round">'+draw+'</svg></button>';
   }).join('');
   page('sieve','幫阿綢揀茶','大稻埕　／　茶行亭仔腳','<div id="woven">'+cells+'</div><div class="aside"><canvas id="teaFace" width="118" height="118"></canvas><p>「青葉要留。挑出兩片黃葉、兩根茶梗，這簍茶就能交了。」</p>'+status('已揀 0 / 4')+'</div>',later()+btn('teaDone','交給阿綢',true),'silk');
   Interface.face('teaFace','silk');
   const end=byId('teaDone');end.disabled=true;end.onclick=closeThen(done);
   let picked=0;
   for(const b of html.querySelectorAll('[data-leaf]'))b.onclick=()=>{
    if(picked===4||b.disabled)return;
    if(!old.includes(+b.dataset.leaf)){
     byId('caseHint').textContent='這片要留，找黃葉和茶梗。';sound('ui');return;
    }
    b.disabled=true;picked++;sound('tea');
    byId('caseHint').textContent=picked===4?'挑乾淨了！　工錢 +6':'已揀 '+picked+' / 4';
    if(picked===4){end.disabled=false;end.focus({preventScroll:true});}
   };
 }
 function mark(water){
   const foot=water?'<path d="M11 85q7-5 15 0t15 0 15 0 15 0 16 0M13 91q7-4 15 0t15 0 15 0 15 0 14 0M29 79q7-5 15 0t15 0 15 0"/>':'<path d="M17 89l13-8 14-3 10-6 15 3 14 14H17ZM30 86l15-3 7-6 12 1"/>';
   return '<svg viewBox="0 0 100 100" class="egretMark" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round"><rect x="4" y="4" width="92" height="92" rx="4" stroke-width="4.5"/><g stroke-width="2.8"><path d="M18 26l18-6q5-11 16-4c9 7-2 17-7 23q-5 10 5 10L81 29Q77 54 64 58L53 60l-9 17M36 26h6c8-6-8 9-7 20q1 13 15 13M55 61l8 13M46 52q14 6 26-11M20 26h17M22 35l-4 22m7-14-6 13-5-12"/>'+foot+'</g><circle cx="44" cy="20" r="2" fill="currentColor"/></svg>';
 }
 function seals(done){
   const b=(water,caption)=>'<button type="button" id="'+(water?'falsePrint':'truePrint')+'" class="printChoice" aria-label="'+(water?'白鷺踩水波':'白鷺踏石頭')+'">'+mark(water)+'<span>'+caption+'</span></button>';
   page('seals','哪一顆是水旺的真印？','大龍峒　／　保安宮前',b(true,'甲')+b(false,'乙'),later()+status('水旺說，白鷺也該有地方歇腳。'));
   on('falsePrint',()=>{byId('caseHint').textContent='這隻鳥站在水裡。再看看腳下。';sound('ui');});
   on('truePrint',closeThen(()=>{sound('stamp');done();}));
 }
 function program(done){
   page('radio','六月十七日　放送番組','臺北放送局　／　陳筆摘記',
    '<div class="broadcast"><h3>白鷺案　・　收音記錄</h3>'+[
      ['上午十一時十五分','唱片　／　講演　／　新聞'],
      ['下午二時十五分','唱片　／　口琴　／　新聞'],
      ['晚上七時十五分','唱片　／　童謠齊唱、獨唱']].map(([t,v])=>'<div><b>'+t+'</b><span>'+v+'</span></div>').join('')+'</div><p>新公園放送亭、茶行、廟口都收聽了同一段節目。</p>',later()+btn('savePaper','收好節目單',true));
   on('savePaper',closeThen(done));
 }
 function deduce(done){
   page('proof','怎麼證明收錢的不只一人？','新公園　／　五件證物',
      '<div class="receipts">'+['阿水伯　「口琴剛停，我遞了錢。」','阿綢　「新聞頭一句都還沒聽完。」','阿坤　「換人報新聞時付的錢。」'].map(l=>'<div>'+mark(true)+'<p>'+l+'</p></div>').join('')+'</div>'+status(game.daily?.studies?.seen.includes('album')?'阿泉想起課上的收音筆記。隔著幾條街，也能靠換節目對時。':'想想，三處的喇叭有什麼關係？'),
      later()+btn('fakeSeal','白鷺腳下的水波')+btn('sameTime','口琴停的那一刻'));
   on('fakeSeal',()=>{byId('caseHint').textContent='「一個人揣著一顆假印，也能跑完三處吧？」';sound('ui');});
   on('sameTime',closeThen(done));
 }
 function branch(done){
   page('choice','七點一刻，先救誰？','第二回　／　新公園樹下',
    '<div class="decision"><canvas id="choiceFace" width="128" height="128"></canvas><p>扁擔朝水旺揮下來，拿帳本的也要跑了。你來得及攔住哪一頭？</p></div><div class="consequence"><p><b>護人</b>留在樹下解圍。水旺保得住拉車的雙手。</p><p><b>追車</b>沿公園往右追。輕功追得上，就先拿到帳頁。</p></div>',
    btn('protect','護住水旺')+btn('chase','施輕功追車'));
   Interface.face('choiceFace','wang');
   for(const k of ['protect','chase'])on(k,closeThen(()=>done(k)));
 }
 function confide(done){
   page('choice','要讓她看見那一行嗎？','第四回　／　茶簍底下的帳',
    '<div class="decision"><canvas id="choiceFace" width="128" height="128"></canvas><p>「振興社代支　泉仔，布鞋一雙。」<br>阿綢伸手來接。我的拇指剛好擋住自己的名字。</p></div><p>「怎麼還有半頁壓在你手底下？」</p>',
    btn('showDebt','攤開來，告訴阿綢',true)+btn('hideDebt','把那一行折進去'),'silk');
   Interface.face('choiceFace','silk');
   on('showDebt',closeThen(()=>done('tell')));on('hideDebt',closeThen(()=>done('hide')));
 }
 function publish(done){
   page('choice','報上要署誰的名字？','第四回　／　城內風雲',
    '<div class="decision"><canvas id="choiceFace" width="128" height="128"></canvas><p>「這是我的工錢。這一行，讓我自己簽。」</p></div><div class="consequence"><p><b>真名</b>只登自願署名的阿綢，她會帶人到廟口作證。</p><p><b>匿名</b>只登兩本帳的差額，替工友保密。</p></div>',
    btn('names','讓阿綢自己署名')+btn('blank','匿名刊登'));
   Interface.face('choiceFace','silk');
   for(const k of ['names','blank'])on(k,closeThen(()=>done(k)));
 }
 function decision(choose){
   const options=[['接掌振興社','收下社印。從此碼頭、茶行、車班，歸你調度。'],['當眾折斷社印','把欠據還給街坊，讓各班自己選領頭人。'],['把印留下，出城去',game.party?'問阿桂願不願意往淡水走一趟。':'把帳留下，獨自沿淡水河往北走。']];
   page('resolve','這顆印，往後交給誰？','終回　／　龍山寺廟埕',options.map(([name,desc],i)=>'<button type="button" data-finale="'+(i+1)+'"><b>'+name+'</b><span>'+desc+'</span></button>').join(''),later()+status('做完決定，仍能回訪街坊、再看其他結局。'));
   for(const el of html.querySelectorAll('[data-finale]'))el.onclick=closeThen(()=>choose(+el.dataset.finale));
 }
 function ending(n){
   const r=game.road;
   const lines=['','阿泉在振興社門口掛上「不收攤錢」的木牌。天還沒亮，等他發話才能開工的人，已排到了廟口。',
    '欠據一張張穿過香爐的火。水旺抬起車把，招呼了第一個客人。這回他們兩個人，自己談妥了價錢。',
    game.party?'天剛亮，阿桂從書袋裡拿出兩封信。「我寫好的地址。等寄到家，他們就知道咱們走到哪兒了。」':Bond.unlocked()?'到了淡水，阿泉先寫了封信。「桂」字的右邊，兩個土。他記得。':'天沒亮，阿泉獨自去了河邊。第一班船上，阿福朝他挪了個位子。'];
   const detail=(r.branch==='protect'?'水旺送你一程。':'水旺包著手，向你揮了揮。')+(r.press==='names'?'阿綢的名字，印在紙上。':'報上沒有姓名，卻寫清了每一筆錢。');
   page('finishCase',Saga.endings[n],'艋舺拳路　／　終回',
    '<div class="decision"><canvas id="choiceFace" width="128" height="128"></canvas><div><p>'+lines[n]+'</p><p class="afterword">'+detail+'</p></div></div><div class="tallyLast"><span>街坊相助　'+Saga.known().length+' / 3</span><span>擊退　'+game.wins+' 人</span><span>見過的結局　'+[1,2,4].filter(k=>r.ends&k).length+' / 3</span></div>',
    btn('reviewFinal','再選一次')+btn('visitTown','回訪街坊',true));
   Interface.face('choiceFace',n===3&&game.party?'mei':'hero');
   on('reviewFinal',()=>decision(Saga.finish));on('visitTown',Interface.close);
 }
 function after(){
   page('choice',Saga.endings[game.road.ending]||'街坊後話','艋舺拳路　／　後日',
     '<p>再見見水旺、阿綢和老艄公。他們都記得你最後的決定。也可以赴約、幫忙街坊，或到廟埕挑戰車輪戰。</p>',
     later()+btn('revisitEnd','重看結局')+btn('toArena','車輪戰')+btn('toCity','臺北市街圖',true));
   on('revisitEnd',()=>ending(game.road.ending));on('toArena',Interface.challenge);on('toCity',()=>City.open());
 }
 return {tea,seals,program,deduce,branch,confide,publish,decision,ending,after,mark};
})();
