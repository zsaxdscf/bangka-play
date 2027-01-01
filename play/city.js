'use strict';
// The 1922 sheet is a survey base. Route edges are a simplified game network,
// never precise streets. Keep the survey pixels and the stage axes separate.
const City=(()=>{
 const W=460,H=344;
 const points=[[159,301],[227,163],[256,62],[234,286],[257,275],[213,123],[297,252],[227,257],
   [190,294],[207,227],[241,231],[247,259],[218,191],[219,93],[230,139],[234,108],[222,267],[243,182],[232,215]];
 const labels=[[87,278],[304,171],[331,49],[297,316],[348,262],[136,102],[377,210],[118,211]];
 const edges=[[0,8],[8,9],[9,12],[12,1],[1,14],[14,5],[5,13],[13,2],[2,15],[15,14],[1,17],[17,18],[18,10],[9,18],[10,11],[11,4],[4,3],[3,16],[16,8],[16,11],[5,15],[6,4],[6,10],[7,11],[7,16]];
 const len=([x,y],[u,v])=>Math.hypot(x-u,y-v);
 const attr=a=>a.map(([x,y])=>x+','+y).join(' ');
 const btn=(id,label,cls='')=>'<button type="button" class="leafBtn '+cls+'" id="'+id+'">'+label+'</button>';
 const on=(id,fn)=>{const el=byId(id);if(el)el.onclick=fn;};
 const crest='<svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="17" fill="none" stroke="currentColor"/><path d="M28 0L32 24L54 28L32 32L28 55L24 32L2 28L24 24Z" fill="currentColor"/><path d="M28 5V28L25 25Z" fill="#ffedbd"/></svg>';
 const held=new Set();
 const hosts=[['阿滿',1,'picker'],['木工學徒',2,'apprentice'],['船家阿婆',5,'boat']];
 let host=null;
 let mapCam,pos,walk=[],selected=0,avatar,paint,ptr=null,reach=-1,leaf=false,follow=false,settled=true;
 const jobAt=i=>Saga.active()&&Saga.step()!=='ended'&&(Saga.step()==='trail'?Saga.trailAt(i):i===Saga.objective()[1]);
 const location=i=>World.places[i];
 const visited=i=>game.road.seen&(1<<i);
 const labelAt=i=>jobAt(i)?Saga.step()==='trail'?['','幫阿綢揀茶','辨認白鷺印樣','向陳筆借節目單','找賣冰的阿坤'][i]:Saga.objective()[3]:i>=6?(Almanac.openAt(i)?i===6?'入校上課、練水泳，幫同學畫地圖。':'七層賣場，搭流籠到屋頂看臺北。':Almanac.outside(i)+' 可等到開門。'):location(i)[3];
 function path(start,end){
   const source=points.reduce((i,p,j)=>len(start,p)<len(start,points[i])?j:i,0);
   const cost=points.map(()=>Infinity),prev=[],rest=new Set(points.keys());
   cost[source]=0;
   while(rest.size){
     const i=[...rest].reduce((a,b)=>cost[a]<cost[b]?a:b);
     if(i===end)break;
     rest.delete(i);
     for(const [a,b] of edges){
       if(a!==i&&b!==i)continue;
       const j=i===a?b:a,d=cost[i]+len(points[i],points[j]);
       if(rest.has(j)&&d<cost[j]){cost[j]=d;prev[j]=i;}
     }
   }
   const route=[];
   for(let i=end;i!==undefined;i=prev[i])route.unshift(points[i]);
   if(len(start,route[0])<1)route.shift();
   return route;
 }
 function screen(){
   const image='taisho/archive/city-1922.jpg',src=typeof imageBank!=='undefined'?imageBank[image]:image;
   const track=edges.map(([i,j])=>'M'+points[i].join(' ')+'L'+points[j].join(' ')).join('');
   const leaders=labels.map(([x,y],i)=>'<path d="M'+x+' '+y+'L'+points[i].join(' ')+'"/>').join('');
   const stops=labels.map(([x,y],i)=>'<button type="button" class="pinCity'+(i===game.zone?' home':'')+(jobAt(i)?' hot':'')+'" data-zone="'+i+'" aria-label="前往'+location(i)[0]+'" style="left:'+x+'em;top:'+y+'em"><b>'+location(i)[0]+'</b>'+(jobAt(i)?'<i>!</i>':'')+'</button>').join('');
   const dots=points.slice(0,labels.length).map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4.3" fill="'+(jobAt(i)?'#c74221':'#17483e')+'" stroke="#ffe2a3" stroke-width="1.8"/>').join('');
   const field='<div id="plate" aria-label="點地移動，點地名沿路前往，或用方向鍵移動">'+
     '<img draggable="false" src="'+src+'" alt="大正十一年臺北市全圖局部">'+
     '<svg id="rail" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><path d="'+track+'" fill="none" stroke="#fbebb8" stroke-width="4.8" opacity=".84"/><path d="'+track+'" fill="none" stroke="#734e38" stroke-width="1.8" stroke-dasharray="3 3"/><g fill="none" stroke="#5b3326" stroke-width="1.25">'+leaders+'</g><polyline id="trail" fill="none" stroke="#bf3f20" stroke-width="3.6" stroke-linecap="round"/>'+dots+'</svg>'+
     '<div class="compass">'+crest+'<b>北</b></div><div class="cityTag"><b>臺北市街圖</b><span>昭和十一年</span></div>'+
     '<div id="traveller"><canvas id="mapHero" width="'+Costume.W+'" height="'+Costume.H+'"></canvas></div>'+stops+
     '<a class="sourcePlate" href="city-notes.html" target="_blank" rel="noopener">底圖 1922 年・歷史考據 ↗</a></div>';
   const panel='<div class="roadAside"><div class="mapTop"><small>'+Saga.date().replace('　',' ')+'</small>'+btn('cityClose','返回')+'</div>'+
      '<div class="streetTitle"><small id="arrive"></small><h2 id="streetTitle"></h2><b id="streetName"></b></div>'+
      '<div class="mapNote"><b id="caseLabel"></b><p id="cityNote"></p></div>'+
      '<div class="row">'+btn('journey','案簿 '+Saga.places().length+'/5')+btn('toGoal','任務帶路')+'</div>'+btn('travel','進入街區','filled')+'</div>';
   return '<section class="folio cityRail" role="dialog" aria-label="臺北市街圖">'+field+panel+'</section>';
 }
 function open(id){
   if(!Guide.safe()||!hero.hp||game.race){notice('等這一場結束，再往別區去。');return;}
   Story.stop();release();
   pos=points[game.zone].slice();selected=reach=game.zone;
   mapCam=cameraBasis(0,31,0,.16,14,16/9,1);avatar=actor('hero',0,31,'downRight',1.736);settled=true;follow=Number.isInteger(id);
   host=null;leaf=false;walk=[];draw();
   if(follow)select(id,true);else info();
 }
 function draw(){
   Interface.state('city',screen());
   const el=byId('plate'),c=byId('mapHero');
   paint=Costume.artist(c.getContext('2d'),sourceArt[2]);paintHere(.02,0,0);
   for(const b of el.querySelectorAll('[data-zone]'))b.onclick=()=>select(+b.dataset.zone,false);
   on('cityClose',back);on('travel',enter);on('journey',journal);on('toGoal',mission);
   function set(e){
     const rect=el.getBoundingClientRect(),pt=controls.point(e);
     const start=controls.point({clientX:layout.turn?rect.right:rect.left,clientY:rect.top});
     const end=controls.point({clientX:layout.turn?rect.left:rect.right,clientY:rect.bottom});
     const p=[clamp(W*(pt.x-start.x)/(end.x-start.x),10,W-10),clamp(H*(pt.y-start.y)/(end.y-start.y),23,H-14)];
     const i=points.slice(0,labels.length).findIndex(q=>len(q,p)<16);
     if(i>=0){select(i,false);return;}
     selected=reach=-1;host=null;follow=false;walk=[p];info();
   }
   el.onpointerdown=e=>{
     if(e.target.closest('button,a')||ptr!==null)return;
     e.preventDefault();el.setPointerCapture(e.pointerId);ptr=e.pointerId;set(e);
   };
   el.onpointermove=e=>{if(ptr===e.pointerId)set(e);};
   el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{if(e.pointerId===ptr)ptr=null;};
   info();
 }
 function release(code){if(code)held.delete(code);else{held.clear();ptr=null;}}
 function select(i,lead,neighbour=null){
   held.clear();host=neighbour;selected=i;follow=!!lead;reach=-1;
   walk=path(pos,i);settled=walk.length===0;
   if(settled)reach=i;
   info();
 }
 function info(){
   if(leaf||game.mode!=='city')return;
   const chosen=selected>=0,arrived=reach===selected&&chosen;
   const [,goal,,task]=Saga.objective(),mission=chosen&&jobAt(selected);
   const [name,district,street]=location(chosen?selected:game.zone);
   byId('arrive').textContent=chosen?(arrived?(game.zone===selected?'所在街區':'已抵達'):'行進中')+'　／　'+district:'行腳途中';
   byId('streetTitle').textContent=chosen?name:'臺北市街';
   byId('streetName').textContent=chosen?street:'點地名沿路前往';
   byId('caseLabel').textContent=mission?'◆　主線去處':chosen?(visited(selected)?'已走訪':'初訪'):'◆　'+Saga.heading();
   byId('cityNote').textContent=chosen?labelAt(selected):Saga.names[goal]+'　'+task;
   const act=byId('travel');act.disabled=!chosen;
   act.textContent=!chosen?'靠近一處地標':follow&&mission?'進入並帶路':game.zone===selected?'回到'+name:'進入'+name;
   if(host&&host[1]===selected){
     byId('caseLabel').textContent='◆　街坊相助';
     byId('cityNote').textContent='到'+street+'找'+host[0]+'說話';
     act.textContent='帶路去找'+host[0];
   }
   for(const b of byId('plate').querySelectorAll('[data-zone]'))b.setAttribute('aria-pressed',String(+b.dataset.zone===selected));
   byId('trail').setAttribute('points',attr([pos,...walk]));
 }
 function enter(){
   if(selected<0)return;
   const same=game.zone===selected;
   Interface.close();release();
   if(!same&&!Story.changeZone(selected))return;
   if(host&&host[1]===selected)Saga.walkTo(World.person(host[2]));
   else if(follow&&jobAt(selected))Saga.guide();
   else if(same&&Guide.waiting())Story.explore();
 }
 function mission(){
   if(Morning.active()){Interface.close();Morning.guide();return;}
   const [,goal]=Saga.objective();
   if(!Saga.active()||goal===game.zone||Saga.step()==='ended'){
     Interface.close();
     if(Saga.active())Saga.guide();
     else if(game.phase===7)Saga.begin();
     else Story.walkGoal();
     return;
   }
   if(leaf){leaf=false;draw();}
   select(goal,true);
 }
 function paintHere(dt,dx,dy){
   const spot=byId('traveller');if(!spot)return;
   spot.style.left=pos[0]+'em';spot.style.top=pos[1]+'em';
   const d=Math.hypot(dx,dy)||1;
   const stride=Math.min(dt*2.67,d*.013);
   WalkRig.update(avatar,dx/d*stride,dy/d*stride,dt);
   paint(avatar,mapCam);
 }
 function tick(dt){
   if(leaf||!(dt>0)||game.mode!=='city')return;
   const m=(a,b)=>Number(held.has('Key'+a)||held.has('Arrow'+b));
   const x=m('D','Right')-m('A','Left'),y=m('S','Down')-m('W','Up');
   const before=pos.slice();
   if(x||y){
     const t=dt*118/Math.hypot(x,y);walk=[];follow=false;settled=false;host=null;
     pos=[clamp(pos[0]+x*t,10,W-10),clamp(pos[1]+y*t,23,H-14)];
     const nearest=points.slice(0,labels.length).findIndex(p=>len(p,pos)<17);
     if(nearest!==reach||selected!==nearest){selected=reach=nearest;info();}
   }else if(walk.length){
     let left=dt*178;
     while(left>0&&walk.length){
       const target=walk[0],d=len(target,pos);
       if(d<=left){pos=walk.shift().slice();left-=d;}
       else{pos=pos.map((q,i)=>q+(target[i]-q)*left/d);break;}
     }
     if(!walk.length){reach=selected;settled=false;if(reach>=0)sound('ui');info();}
   }else if(settled)return;
   else if(avatar.motion.speed<.037)settled=true;
   byId('trail').setAttribute('points',attr([pos,...walk]));
   const dx=pos[0]-before[0],dy=pos[1]-before[1];
   paintHere(Math.min(.046,dt),dx,dy);
 }
 function back(){
   release();
   if(leaf){leaf=false;draw();return;}
   Interface.close();
 }
 function key(e){
   const k=e.code;
   if(k==='Escape'||k==='KeyT'||k==='KeyM'){
     e.preventDefault();if(!e.repeat)back();return;
   }
   if(k==='KeyB'){e.preventDefault();if(!e.repeat)leaf?back():journal();return;}
   if(leaf)return;
   if(/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(k)){e.preventDefault();held.add(k);return;}
   if(k==='KeyE'||k==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)enter();}
 }
 function journal(){
   leaf=true;release();
   const [ch,goal,,task,note]=Saga.objective(),s=Saga.step();
   const leads=Saga.leads.map(([,title,l],i)=>{
     const got=!!(game.road.clues&(1<<i));
     return '<button type="button" data-lead="'+i+'" class="leadLine'+(got?' found':'')+'"><b>'+Saga.names[i]+'</b><span>'+(got?l:s==='trail'?title+'　／　點此前往':'尚未查訪')+'</span></button>';
   }).join('');
   const stamps=hosts.map(([name,place],i)=>{
     const ready=!!(game.road.bonds&(1<<i)),label=Saga.names[place]+'・'+name+(ready?'，已相助':'');
     return '<button type="button" data-helper="'+i+'" class="'+(ready?'bound':'')+'" title="'+label+'" aria-label="'+label+'"'+(Saga.active()?'':' disabled')+'>'+name+'</button>';
   }).join('');
   const choices=[game.road.branch==='chase'?(game.road.race?'奪回帳頁':'追車'):(game.road.branch?'守住水旺':''),game.road.tech?'習得回瀾腿':'',game.road.press==='blank'?'隱去姓名':game.road.press?'真名作證':''].filter(Boolean).join('・');
   Interface.state('city','<section class="folio files" role="dialog" aria-label="白鷺案簿"><header><b>白鷺案簿</b><small>'+Saga.heading()+'</small>'+btn('fold','回到地圖')+'</header><div class="spread"><div class="records"><h2>訪查　'+Saga.places().length+' / 5</h2>'+leads+'</div>'+
     '<div class="records"><h2>'+task+'</h2><p>'+note+'</p><h3>街坊相助　'+Saga.known().length+' / 3</h3><div class="allies">'+stamps+'</div><p class="helpCase">'+(choices||(Saga.active()?'點人名前往，親手幫忙得 1 悟性。':'第二回可拜訪街坊，邀他們相助。'))+'</p></div></div>'+
     '<footer><a href="city-notes.html" rel="noopener" target="_blank">時代考據 ↗</a>'+(game.phase===7?btn('arena','車輪戰'):'<a id="egretEntry" href="?chapter=2" class="leafBtn">直玩白鷺案</a>')+btn('followCase',s==='ended'?'江湖後話':ch===1?'接續主線':'去'+Saga.names[goal]+'帶路','filled')+'</footer></section>');
   on('fold',back);on('followCase',mission);on('arena',Interface.challenge);
   for(const b of byId('layer').querySelectorAll('[data-helper]'))b.onclick=()=>{
     if(!Saga.active())return;
     const h=hosts[+b.dataset.helper];
     if(h[1]===game.zone){Interface.close();Saga.walkTo(World.person(h[2]));return;}
     leaf=false;draw();select(h[1],false,h);
   };
   for(const b of byId('layer').querySelectorAll('[data-lead]'))b.onclick=()=>{
     leaf=false;draw();const i=+b.dataset.lead;select(i,jobAt(i));
   };
 }
 function localPage(){
   const safe=Guide.safe(),id=game.zone,[name,area,street,desc]=location(id);
   const people=Object.values(World.npcs()).filter(a=>a.local&&!a.timetable);
   const crew=Routines.guests();
   people.push(...crew.slice(0,Math.max(0,(id>=6?3:4)-people.length)));
   const mark=Saga.active()?Saga.objective()[2]:null;
   const role=key=>{const i=hosts.findIndex(h=>h[2]===key);return key===mark?'◆ 主線':i<0||!Saga.active()?'閒談':game.road.bonds&(1<<i)?'已相助':'幫忙・悟性 +1'};
   const row=people.map(a=>'<button class="neighbour" type="button" data-neighbour="'+a.local+'" '+(safe?'':'disabled')+'><canvas id="face-'+a.local+'" width="96" height="96"></canvas><b>'+a.name+'</b><span>'+(a.offDuty?'已返家・看作息':role(a.local))+'</span></button>').join('');
   const bridge=id===5&&safe&&game.roam&&!game.race;
   const door=safe&&Interiors.door();
   const crossing=door?btn('indoorWalk',door.label,'filled'):bridge?btn('crossRiver',hero.z<Crossing.middle?'返回大稻埕':'過橋到三重埔','filled'):'<p>'+desc+'。</p>';
   const body='<div class="localTitle"><small>'+area+'　／　'+street+'</small><h2>'+name+'</h2>'+crossing+'<div class="row">'+btn('showHall','大殿全景')+btn('oldHall',id<=2||id===6?'本區舊圖':'本區舊照')+'</div><a href="city-notes.html" rel="noopener" target="_blank">時代考據 ↗</a></div><div class="people">'+row+(id>=6?'<button type="button" id="localTime" class="localSchedule"><b>看作息與課表</b><span>'+Almanac.hours(id)+'</span></button>':'')+'</div>';
   const bar='<p class="bookNote">'+(safe?'點人名帶路，和街坊說兩句。':'交手結束再出發。')+'</p>'+btn('inviteStreet','分享')+(safe?btn('visitStores','攤位')+btn('goCity','臺北圖')+btn('followLocal','繼續主線','filled'):btn('toArts','武學'));
   return {body,bar,link:()=>{
     for(const a of people)Interface.face('face-'+a.local,a.kind,a);
     for(const el of byId('layer').querySelectorAll('[data-neighbour]'))el.onclick=()=>Saga.walkTo(World.person(el.dataset.neighbour));
     on('indoorWalk',()=>{Interface.close();Interiors.approach();});
     on('localTime',()=>{Interface.close();Daybook.open('people');});
     on('crossRiver',()=>{Interface.close();Story.crossRiver();});
     on('showHall',()=>Album.open('press',false,()=>Book.open()));on('oldHall',()=>Album.open('local',true,()=>Book.open()));
     on('goCity',()=>open());on('toArts',()=>Book.open('arts'));on('visitStores',()=>Interface.directory());
     on('inviteStreet',()=>Book.share());
     on('followLocal',()=>{Interface.close();if(id>=6)Story.resumeStory();else Story.walkGoal();});
   }};
 }
 return {open,tick,back,key,release,localPage,journal};
})();
