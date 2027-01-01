'use strict';
const Daybook=(()=>{
 const A=Almanac;
 const root=()=>byId('daybook');
 const buttons=(selector,fn)=>root().querySelectorAll(selector).forEach(el=>el.onclick=()=>fn(el));
 const button=(id,label,fill=false)=>'<button type="button" class="leafBtn'+(fill?' filled':'')+'" id="'+id+'">'+label+'</button>';
 let tab='time',sub='',previous='',locals=false;
 const valid=()=>Guide.safe()&&hero.hp>0&&!game.race&&game.phase<8;
 function shell(what,footer='',title=''){
   const sky=game.evening>.69?'night':game.sunset>.23||game.sunrise>.19?'amber':'day';
   const nav=[['time','時刻'],['people','街坊作息'],['jobs','課業與委託']].map(([k,v])=>'<button type="button" data-page="'+k+'" aria-pressed="'+(tab===k)+'">'+v+'</button>').join('');
   Interface.state('almanac','<section id="daybook" class="folio '+sky+'" role="dialog" aria-label="臺北日課">'+
     '<header><b>'+(title||'臺北日課')+'</b><span>'+A.date(A.now(),true)+'</span><nav>'+nav+'</nav>'+button('dayBack',sub?'返回':'收起')+'</header>'+
     '<main>'+what+'</main><footer>'+footer+'</footer></section>');
   byId('dayBack').onclick=back;
   buttons('[data-page]',el=>open(el.dataset.page));
 }
 function back(){
   if(game.mode!=='almanac')return;
   if(byId('activityClose')){byId('activityClose').click();return;}
   if(sub&&previous){open(previous);return;}
   Interface.close();game.quiet=false;refreshTime();
 }
 function open(page='time'){
   if(!valid()||!['play','almanac'].includes(game.mode))return;
   if(game.mode==='play'){locals=false;Story.stop();controls.reset();sound('ui');}
   tab=page;previous=sub='';
   if(tab==='people')return roster();
   if(tab==='jobs')return jobs();
   const night=game.evening>.69;
   const t=A.min()/1440,phase=night?(t+.5)%1:t;
   const x=clamp((phase-.18)*1.76,0,1),hx=17+176*x,hy=49+25*(2*x-1)**2;
   const stars='<path stroke="#ffeec6" stroke-linecap="round" stroke-width="2.5" d="M27 44h.1 M69 48h.1 M191 59h.1 M154 39h.1 M174 20h.1 M35 15h.1 M49 67h.1 M119 53h.1 M89 75h.1"/>';
   const orb=night?stars+'<path fill="#fff5ce" transform="translate('+hx+' '+hy+')" d="M5 -14a15 15 0 1 0 9 19A14 14 0 0 1 5 -14Z"/>':
      '<circle fill="#ffefb3" cx="'+hx+'" cy="'+hy+'" r="14"/>';
   const sky='<svg class="cityCut" viewBox="0 0 210 130" aria-hidden="true">'+orb+
     '<path fill="#345551" opacity=".47" d="M0 79L30 61L60 78L90 66L125 76L157 61L185 65L210 54V130H0Z"/>'+
     '<path fill="#203c3b" d="M0 88h4V66l15-7 14 8v20h5V77h11v-6h7v7h8v17h8V66h4V56h6V42h11v14h5v9h6v27h5V80h14v14h7V66h5V56h18v-8h9v8h6v10h7v30h5V82h8V72h8v8h14v50H0Z"/>'+
     '<path fill="none" stroke="#ffd790" stroke-width="4" stroke-dasharray="3 4" d="M137 72h28 M137 79h28 M137 86h28 M79 70h21 M78 79h20 M10 72h17 M10 80h16"/>'+
     '<path fill="#142e2f" d="M0 101H31L56 91L75 99L87 94L95 101H126L135 98L149 99L155 96L171 100H210V130H0Z"/></svg>';
   const when=game.daily.pace===0?'時間已暫停':game.daily.pace===2?'每秒走兩分鐘':'每秒走一分鐘';
   const card='<div class="calendar">'+sky+'<div><span>'+A.period()+'</span><b>'+A.show(A.now())+'</b><small>'+when+'</small></div></div>';
   const waits=A.moments.map(([m,v])=>{
     const target=A.next(m,m===480);
     return '<button class="waitSlot" type="button" data-minute="'+m+'" data-time="'+target+'"><span>'+v+'</span><b>'+A.show(m)+'</b><small>'+A.relative(target).slice(0,2)+'</small></button>';
   }).join('');
   const speeds=['停時','正常','加快'].map((label,i)=>'<button type="button" data-speed="'+i+'" aria-pressed="'+(game.daily.pace===i)+'">'+label+'</button>').join('');
   const quick=[6,7].map(z=>'<button type="button" class="whereTo" data-place="'+z+'"><strong>'+Saga.names[z]+'</strong><span>'+(A.openAt(z)?z===6?A.classTime()?'上課中':'開放中':'營業中':z===6?'休校':'打烊')+'</span><small>'+(z===6?'一至六　07–17 時':'每日　10–20 時')+'</small><b>›</b></button>').join('');
   shell('<div class="clockPage">'+card+'<div class="waitGrid">'+waits+'</div><div class="whereBar">'+quick+'</div></div>',
     '<p>點時段休息到指定時間。交談、戰鬥、看選單時停表。</p><div class="pace">'+speeds+'</div>');
   buttons('[data-time]',e=>{
     if(!ready())return;
     A.set(+e.dataset.time);announce(A.date()+'　'+A.show(A.now()),1.43);sound('ui');
   });
   buttons('[data-speed]',e=>{
     game.daily.pace=+e.dataset.speed;
     if(!Guide.waiting())Story.save();A.hud();open('time');
   });
   buttons('[data-place]',e=>go(+e.dataset.place));
 }
 function ready(){
   if(!valid())return false;
   Story.stop();Interface.close();
   if(Guide.waiting()||!game.roam)if(!Story.explore())return false;
   game.quiet=false;return true;
 }
 function go(z,room='',person='',time=0,chain=''){
   if(!ready())return;
   if(time>A.now())A.set(time);
   if(z!==game.zone&&!Story.changeZone(z,true))return;
   if(chain==='river'){Requests.approachFerry();return;}
   if(person&&!room){
     const a=World.person(person);
     if(a){Saga.walkTo(a);return;}
   }
   if(z>=6||chain&&room){
     if(!A.openAt(z)){closed(z,room,person);return;}
     Interiors.approach({room,person,chain});
   }
 }
 function closed(z,room='',person=''){
   if(!valid())return;
   sub='closed';previous='';
   const target=A.nextOpen(z);
   const msg='<div class="dayNotice"><b>'+Wards.places[z][2]+'</b><h2>'+A.outside(z)+'</h2><p>'+A.hours(z)+'</p><span>'+A.date(target)+'　'+A.show(target)+'</span></div>';
   shell(msg,'<p>離開後，仍可點時鐘重新安排。</p>'+button('waitCancel','逛街')+button('waitOpen','等到'+A.relative(target)+' 再進去',true),'門前告示');
   byId('waitCancel').onclick=back;
   byId('waitOpen').onclick=()=>go(z,room,person,target);
 }
 function roster(){
   const list=(locals?Routines.regulars:Routines.ids).map(k=>{
     const row=Routines.at(k),p=Portraits.index[k];
     return '<button type="button" class="neighbourTime" data-who="'+k+'"><img draggable="false" src="'+Portraits.url(k)+'" alt=""><div><b>'+p.name+'</b><span>'+p.job+'</span><p>'+Routines.describe(row)+'</p></div></button>';
   });
   shell('<div class="schedule">'+list.join('')+'</div>',
    '<p>點姓名看作息，點時段就能去找人。</p>'+button('switchGroup',locals?'學校與榮町':'其他街坊')+button('toDaily','課業與委託',true));
   byId('switchGroup').onclick=()=>{locals=!locals;roster();};
   buttons('[data-who]',e=>detail(e.dataset.who));
   byId('toDaily').onclick=()=>open('jobs');
 }
 function detail(k,tomorrow=false){
   previous='people';tab='people';sub=k;locals=Routines.regulars.includes(k);
   const plan=Routines.plan(k,A.day()+Number(tomorrow)),p=Portraits.index[k];
   const list=plan.map(r=>{
     const now=!tomorrow&&r[0]===Routines.at(k)?.[0],past=!tomorrow&&A.min()>=r[1];
     const t=1440*(A.day()+Number(tomorrow))+r[0];
     return '<button type="button" '+(past?'disabled ':'')+'data-start="'+t+'" class="'+(now?'here':'')+'"><time>'+A.show(r[0])+' – '+A.show(r[1])+'</time><b>'+Saga.names[r[2]]+'</b><span>'+r[3]+'</span><i>'+(past?'已過':now?'去拜訪':'等到此時')+'</i></button>';
   }).join('');
   shell('<div class="scheduleDetail"><div><img src="'+Portraits.url(k)+'" alt=""><b>'+p.name+'</b><span>'+p.job+'</span></div><div class="agenda">'+list+'</div></div>',
    '<p>'+A.date(A.now()+(tomorrow?1440:0))+'　點一個時段前往。</p>'+button('switchDay',tomorrow?'看今天':'看明天')+button('findNow',Routines.at(k)?'現在去找':'等到出門',true));
   byId('switchDay').onclick=()=>detail(k,!tomorrow);
   byId('findNow').onclick=()=>find(k,true);
   buttons('[data-start]',e=>find(k,true,Math.max(A.now(),+e.dataset.start)));
 }
 function find(k,allowWait=false,t=A.now()){
   if(!valid()||!Routines.listed(k))return;
   const row=Routines.at(k,t);
   if(!row){
     if(!allowWait){Interface.close();detail(k);return;}
     const next=Routines.next(k,t);
     if(next)find(k,true,next.t);
     return;
   }
   go(row[2],row[6],k,t);
 }

 function tasks(){
   const d=game.daily,m=A.min(),day=A.day();
   const schoolTime=A.classTime()&&d.lastClass!==day?0:A.next(480,true,d.lastClass===day?day*1440+1439:A.now());
   const openTime=A.shop()?0:A.next(600);
   const island=m>=1030&&m<1230?0:A.next(1050);
   const needsMap=['找文火接委託，替阿嬤畫圖','幫文火試印回程圖','在一樓找出菊元的標記','搭流籠去四樓，記下圖案','替阿嬤在四樓對一塊布','把地圖交給文火，試著走一遍','阿嬤找到了布料櫃'];
   const k=d.map,after=LessonLab.current(d.studies,'map');
   const pool=A.school()&&m>=810&&m<960?0:A.next(810,true);
   const route=Requests.route('map');
   const course=LessonLab.label(d);
   return [
    ['class','北二中點名',d.lastClass===day?'今日已上課，下一堂是'+course:course,6,'classroom',schoolTime,d.schoolDays+' 次'],
    ['map','沒有字的地圖',k===6&&after?'文火還想請你'+after.action:needsMap[k],route.zone,route.room,k===6&&!after?0:route.time,k===6?(after?'後續':'完成'):k+' / 6'],
    ['pool','直也的二十五公尺',d.strokes?'水泳大會・'+(d.poolBest?'最佳 '+(d.poolBest/100).toFixed(2)+' 秒':'挑戰新紀錄'):'選 25 公尺競速，陪直也游到對岸',6,'pool',pool,d.strokes?'完成':'午後'],
    ['store','菊元七層散步','逐層逛賣場，收集遊覽印與屋頂風景',7,'k1',openTime,d.floors===255?'完成':d.floors.toString(2).replaceAll('0','').length+' / 8'],
    ['radio','聽見臺北',d.radio===1?'去屋頂幫春子聽街聲':d.radio===2?'晚間回新公園告訴春子':d.radio===3?'新公園喇叭又響了':'在新公園找春子，聽她的煩惱',d.radio===1?7:4,d.radio===1?'kRoof':'',d.radio===1?openTime:island,d.radio===3?'完成':d.radio+' / 3']
   ];
 }
 function jobs(){
   const list=tasks(),rows=list.map(([key,name,goal,z,room,t,status])=>
     '<button class="scheduleJob" type="button" data-job="'+key+'"><i>'+status+'</i><b>'+name+'</b><span>'+goal+'</span><strong>'+(key==='map'?'查看委託':t?A.relative(t):'現在前往')+'　›</strong></button>').join('');
   shell('<div class="jobRows">'+rows+'</div>',
    '<p>任務可等到下次開放。</p>'+button('toPuzzles','謎題簿')+button('toClients','街坊委託 '+game.daily.studies.done.length+'/'+LessonLab.requests.length,true)+button('toMain','繼續主線'));
   byId('toClients').onclick=()=>Requests.board(jobs);
   byId('toPuzzles').onclick=()=>Classroom.album(jobs);
   byId('toMain').onclick=()=>{if(ready())Story.resumeStory();};
   buttons('[data-job]',e=>{
    const [key,,,z,room,t]=list.find(a=>a[0]===e.dataset.job);
    if(key==='map'){Requests.detail('map',jobs);return;}
    if(key==='radio'&&!room){find('haruko',true,t||A.now());return;}
    go(z,room,'',t);
   });
 }
 return {open,back,closed,go,find,tasks};
})();
