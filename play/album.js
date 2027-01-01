'use strict';
// A separate camera never moves a fighter, advances a clock or changes the walking route.
const Album=(()=>{
 const refs={
   oldfront:['龍山寺明信片','約 1919–1945'],
   main:['臺灣寫真大觀','相簿約 1933–1937'],
   rear:['艋舺龍山寺後殿','約 1919–1945'],
   'city-1922':['臺北市全圖局部','1922','國立臺灣歷史博物館藏'],
   'port-gov':['臺灣總督府','約 1920 年代','美國國會圖書館　舊影'],
   'port-museum':['總督府博物館','1930 年 10 月','國立臺灣博物館藏　李補先生'],
   'port-iron':['臺北橋鐵橋','拍攝年未詳','日治時期橋型　維基共享資源'],
   'kikumoto-1940':['菊元百貨店正門','1940 年','李火增　維基共享資源']
 };
 const wards=[null,
   {id:'local',view:[[-6.31,2.246,36.707],[.67,3.672,23.92],2.19],caption:'大稻埕亭仔腳',ref:'city-1922'},
   {id:'local',view:[[.16,2.316,35.455],[0,5.179,16.715],2.75],caption:'大龍峒保安宮前',ref:'city-1922'},
   {id:'local',view:[[12.08,4.387,29.445],[5.166,9.814,3.62],1.746],caption:'城內的總督府',ref:'port-gov'},
   {id:'local',view:[[-.443,5.508,35.184],[0,7.044,9.755],2.356],caption:'新公園博物館',ref:'port-museum'},
   {id:'local',view:[[-30.3,13.37,18.99],[11.16,1.46,-2.85],2.15],
    archiveView:[[-9.89,2.685,21.38],[11.16,1.49,-2.015],2.273],caption:'大稻埕河岸望臺北橋',ref:'port-iron'},
   {id:'local',view:[[8.7,4.25,43.6],[0,3.4,16.6],2.26],caption:'幸町的臺北第二中學校',ref:'city-1922'},
   {id:'local',view:[[7.23,8.68,53.175],[1.195,11.019,18.3],2.048],caption:'榮町的菊元百貨店',archiveView:[[-1.93,1.97,51.61],[.032,9.88,18.74],1.994],ref:'kikumoto-1940'}
 ];
 const deck=()=>game.zone?[...plates,wards[game.zone]]:plates;
 const sources={home:'oldfront',street:'oldfront',dragon:'oldfront',tiger:'oldfront',press:'main',main:'main',rear:'rear'};
 const tabs={home:'廟口全景',press:'大殿全景',rear:'後殿'};
 const archive=path=>{
   const url='taisho/archive/'+path;
   return typeof imageBank!=='undefined'&&imageBank[url]||url;
 };
 const root=byId('layer');
 let index=0,paired=false,mono=false,back=null,tipTimer=0;
 function current(){return deck()[index]||plates[0];}
 function lens(){
   // A bank-level view follows the historical print. The wider view
   // shows both ramps and the streets they connect when the print closes.
   const s=current(),[eye,at,fl]=paired&&s.archiveView||s.view,direction=sub(at,eye);
   const d=Math.hypot(...direction),aspect=camera.aspect;
   const fit=clamp(aspect/(16/9),.45,1.045);
   const f=fl*fit*(s.id==='press'?.82:s.id==='home'?.91:1);
   const cam=cameraBasis(at[0],at[2],Math.atan2(-direction[0],-direction[2]),Math.asin(-direction[1]/d),d,aspect,f*6.25/d,at[1]);
   cam.framed=true;cam.plate=mono?1:0;cam.sight=1;
   cam.ward=s.id==='local';
   cam.hallPlate=s.id==='press'||s.id==='main';
   cam.focus=s.id==='home'?d+9:s.id==='park'?d-3:d;
   return cam;
 }
 function imprint(){
   const panel=byId('livePrint');
   if(!paired||!panel)return;
   // Match the height of the vertical archival print even on a wide phone.
   // Keep the complete render for the saved postcard and other locations.
   const h=screen3.height,w=current().ref==='kikumoto-1940'
     ?Math.min(screen3.width,Math.round(h*1.035)):screen3.width;
   if(panel.width!==w||panel.height!==h){panel.width=w;panel.height=h;}
   panel.getContext('2d').drawImage(screen3,Math.floor((screen3.width-w)/2),0,w,h,0,0,w,h);
 }
 function tip(message){
   clearTimeout(tipTimer);const el=byId('photoHint');if(!el)return;
   el.textContent=message;el.hidden=false;tipTimer=setTimeout(()=>el.hidden=true,2450);
 }
 function save(){
   const s=current();
   saveView(s.caption,s.id==='local'?Saga.names[game.zone]:'艋舺龍山寺');
 }
 function saveView(caption,place){
   const w=screen3.width,h=screen3.height,m=w/40;
   const year=Almanac.year()===1936?'昭和十一年':Almanac.year()+' 年';
   const card=document.createElement('canvas');
   card.width=w+2*m;card.height=h+3.94*m;
   const c=card.getContext('2d');
   c.fillStyle='#f2e7ca';c.fillRect(0,0,card.width,card.height);
   render();c.drawImage(screen3,m,m);
   c.fillStyle='#3c3326';c.textBaseline='middle';c.font='600 '+m+'px KaiTi,serif';
   c.fillText(caption,m,h+2.4*m,w*.53);
   c.textAlign='right';c.fillStyle='#933a26';c.font='600 '+(.81*m)+'px serif';
   c.fillText(place+'　'+year+'　'+Almanac.show(Almanac.now())+'　遊戲復原圖',w+m,h+2.4*m,w*.43);
   card.toBlob(blob=>{
     if(!blob){tip('無法存檔，請用螢幕截圖');return;}
     const url=URL.createObjectURL(blob),a=document.createElement('a');
     a.href=url;a.download='艋舺・'+caption+'.jpg';a.target='_blank';a.rel='noopener';
     document.body.append(a);a.click();a.remove();
     setTimeout(()=>URL.revokeObjectURL(url),60000);
     tip('已製作明信片，可在下載項目中查看');
   },'image/jpeg',.96);
 }
 function close(){
   const done=back;back=null;paired=false;
   if(done)done();else Interface.close();
 }
 function open(id='press',pair=false,done=null){
   back=done;mono=false;show(id,pair);
 }
 function step(n){const list=deck();show(list[(index+n+list.length)%list.length].id,paired);}
 function show(id,pair){
   index=deck().findIndex(s=>s.id===id);if(index<0)index=0;
   const s=current(),ref=s.ref||sources[s.id],src=refs[ref],local=s.id==='local',map=ref==='city-1922';
   const linkTo=local?'city-notes.html#place'+game.zone:'taisho-notes.html#'+s.id;
   const credit=local&&game.zone===6?'臺史博藏　北二中尚未遷入幸町':src?.[2]||'國立臺灣歷史博物館藏';
   paired=!!(pair&&ref);
   const nav=Object.entries(game.zone?{...tabs,local:Saga.names[game.zone]}:tabs).map(([id,title])=>'<button data-angle="'+id+'" aria-pressed="'+(s.id===id)+'">'+title+'</button>').join('');
   const comparison=paired?'<div id="juxtapose"><figure><div><canvas id="livePrint"></canvas></div><figcaption><strong>遊戲復原</strong>　'+(s.archiveCaption||s.caption)+'</figcaption></figure>'+
     '<figure><a id="originalPhoto" target="_blank" rel="noopener" aria-label="放大館藏舊照"><img id="originalThumb" alt="'+credit+'，'+src[0]+'"><b>放大 ↗</b></a><figcaption><strong>'+src[0]+'</strong>　'+src[1]+'<small id="archiveNote">'+credit+'</small></figcaption></figure></div>':'';
   const compare=ref?'<button id="compare" aria-pressed="'+paired+'">'+(paired?'回到取景':map?'並排看舊圖':'並排看舊照')+'</button>':'';
   const bridge=local&&game.zone===5&&game.roam&&!game.battle&&!game.race;
   const door=local&&Guide.safe()&&Interiors.door();
   const walk=door?'<button id="plateWalk">'+door.label+'</button>':bridge?'<button id="plateWalk">過橋到'+Story.otherBank().name+'</button>':Guide.safe()&&!local&&!game.race?'<button id="plateWalk">'+(s.id==='home'?'回廟口':'走到這裡')+'</button>':'';
   const caption=paired?(map?'舊圖':'舊照')+'對讀　／　'+(local?Saga.names[game.zone]:ref==='main'?'正殿':ref==='rear'?'後殿':'前殿'):s.caption;
   Interface.state('album','<section id="postcard" class="'+(paired?'studying':'')+'" role="dialog" aria-label="取景與舊照比對">'+
     '<button type="button" id="clearFrame" aria-label="隱藏或顯示取景工具"></button>'+comparison+
     '<header><div><b>'+caption+'</b><small>'+String(index+1).padStart(2,'0')+' / '+deck().length+'　'+(paired?'館藏影像與復原年代有別':'點景色淨空畫面')+'</small></div><nav>'+nav+'</nav><button id="plateClose" data-primary aria-label="關閉取景">返回</button></header>'+
     '<button id="prevPlate" aria-label="上一景">‹</button><button id="nextPlate" aria-label="下一景">›</button>'+
     '<footer>'+compare+'<button id="tone" aria-pressed="'+mono+'">'+(mono?'彩色':'老相片色調')+'</button><button id="savePhoto">'+(paired?'存遊戲圖':'留影')+'</button><a id="evidence" target="_blank" rel="noopener" href="'+linkTo+'">史料 ↗</a>'+walk+'</footer>'+
     '<p id="photoHint" role="status" hidden></p></section>');
   root.querySelectorAll('[data-angle]').forEach(b=>b.onclick=()=>show(b.dataset.angle,paired));
   byId('plateClose').onclick=close;
   byId('prevPlate').onclick=()=>step(-1);byId('nextPlate').onclick=()=>step(1);
   byId('tone').onclick=()=>{mono=!mono;show(s.id,paired);};
   byId('savePhoto').onclick=save;
   if(walk)byId('plateWalk').onclick=()=>{
     back=null;paired=false;
     if(door){Interface.close();Interiors.approach();}
     else if(bridge){Interface.close();Story.crossRiver();}
     else Guide.travel(s.walkTo||s.id);
   };
   if(ref)byId('compare').onclick=()=>show(s.id,!paired);
   const clear=byId('clearFrame');let start=null;
   clear.onpointerdown=e=>{start=controls.point(e);clear.setPointerCapture(e.pointerId);};
   clear.onpointercancel=()=>{start=null;};
   clear.onpointerup=e=>{
      if(!start)return;
      const d=controls.point(e).x-start.x;start=null;
      if(Math.abs(d)>layout.r*39)step(d<0?1:-1);
      else if(!paired)byId('postcard').classList.toggle('clean');
   };
   clear.onclick=e=>{if(e.detail===0&&!paired)byId('postcard').classList.toggle('clean');};
   if(paired){
     const old=byId('originalThumb'),link=byId('originalPhoto');
     if(local){
       old.alt=credit+'，'+src[0];byId('archiveNote').textContent=credit;
       if(map){
         link.setAttribute('aria-label','查看臺北市全圖');
         link.classList.add('sheetDetail','place'+game.zone);
       }
     }
     if(typeof imageBank!=='undefined')link.download='艋舺・'+src[0]+'.jpg';
     link.href=archive(ref+'.jpg');
     old.onload=()=>{
       if(!old.isConnected||!old.naturalWidth)return;
       if(local){byId('archiveNote').textContent=credit;return;}
       const first=Guide.notePhoto(ref);
       byId('archiveNote').textContent='國立臺灣歷史博物館藏　'+(first?'✓ 已記入委託':'✓ 已對照');
     };
     old.onerror=()=>{
       if(!old.isConnected)return;
       if(!old.dataset.fallback){old.dataset.fallback='1';old.src=archive(ref+'.jpg');}
       else byId('archiveNote').textContent='舊照讀取失敗，請再開一次';
     };
     old.src=local?link.href:archive('thumb-'+ref+'.webp');
   }
   dirty=true;
 }
 function key(e){
   const k=e.code;
   if(!['ArrowLeft','ArrowRight','Escape','KeyG','KeyP','KeyH','KeyV','KeyB'].includes(k))return;
   e.preventDefault();if(e.repeat)return;
   if(k==='ArrowLeft'||k==='ArrowRight'){step(k==='ArrowLeft'?-1:1);return;}
   if(k==='KeyB'){byId('compare')?.click();return;}
   if(k==='KeyV'){byId('tone').click();return;}
   if(k==='KeyH'){if(!paired)byId('postcard').classList.toggle('clean');return;}
   if(byId('postcard').classList.contains('clean'))byId('postcard').classList.remove('clean');
   else if(paired)show(current().id,false);else close();
 }
 function linked(){
   const id=location.hash.slice(1);
   if(!plates.some(p=>p.id===id))return;
   if(!['play','album','welcome'].includes(game.mode))return;
   const done=game.mode==='welcome'?Interface.welcome:game.mode==='album'?back:null;
   open(id,new URLSearchParams(location.search).get('compare')==='1',done);
 }
 return {open,close,lens,imprint,key,linked,current,saveView};
})();
