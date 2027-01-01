'use strict';
// Only FieldDay's stop=gear mounts these controls. The lab never creates its own
// renderer, clock, projection, input loop, collision plane or persistence slot.
const GearLab=(()=>{
 const kit=[
   {kind:'bench',name:'長凳',key:'benchPush',power:39,count:1,x:.80,z:1.18,yaw:-.18,
    tip:'近身按兩次「拳」推砸，砸完脫手'},
   {kind:'cane',name:'甘蔗',key:'caneCut',power:30,count:3,x:-1.08,z:1.15,yaw:.21,
    tip:'按「拳」快速橫掃，最多三次'},
   {kind:'umbrella',name:'油紙傘',key:'fanThrust',power:23,count:1,x:.84,z:-1.36,yaw:-.29,
    tip:'按「拳」直刺，再開傘推開人群'},
   {kind:'crate',name:'木箱',key:'boxSmash',power:34,count:1,x:-1.22,z:-.99,yaw:.21,
    tip:'近身按「拳」重砸，起手慢、收招久'}
 ];
 const byKind=Object.fromEntries(kit.map(r=>[r.kind,r]));
 const moves={caneCut:'甘蔗快掃',fanThrust:'油紙傘',boxSmash:'木箱重砸'};
 const badge={
  bench:'<path d="M4 5h32v5H4zM8 10h4v10H8zm20 0h4v10h-4zM12 13h16v2H12z" fill="#d48636"/><path d="M4 5h32v2H4z" fill="#ffda82"/>',
  cane:'<path d="M3 16 35 4l2 4L5 20z" fill="#c9d665"/><path d="M8 14l2 5m5-8 2 5m5-8 2 5m5-8 2 5" stroke="#754526" stroke-width="2.4"/><path d="m12 12 2 5" stroke="#d2462c" stroke-width="4"/>',
  umbrella:'<path d="M18 3 25 19q1 3 4 0" fill="none" stroke="#f7d08d" stroke-width="2.5"/><path d="M2 17C2 3 22-4 34 6L2 17" fill="#e54c2d"/><path d="M16 3 9 14m7-11 2 8m-2-8 10 5" stroke="#ffbc6d"/>',
  crate:'<path d="M8 5h22v16H8z" fill="#a65324" stroke="#ffcf83" stroke-width="2"/><path d="M11 6v14m16-14v14M8 12h22" stroke="#e5a350" stroke-width="2"/><path d="M16 9h7v7h-7z" fill="#ffdf98"/><path d="m19 10 3 3-3 2-2-2z" fill="#aa291d"/>'
 };
 let bar,drop,caption,detail,meter,info,until=0,report='',hits=0,total=0,lastHit='';
 const lab={trial:true,choice:null,moves,pose,put,hud,spend,hit,reachable,choose,attack:o=>byKind[o.kind].key};
 function show(s,t=1.1){report=s;until=seconds+t;}
 function detailFor(o){return o.kind==='bench'&&o.primed?'已推過，按「投」擲出':byKind[o.kind].tip;}
 // All three mesh offsets are metres in the same forward/up/right axes as Costume.
 // Returning the hand anchors from this function keeps both grips on the moving shaft.
 function pose(a){
   const kind=a.hold?.kind,A=a.act;
   if(!kind||kind==='person'||kind==='bench'||A?.key==='throw')return null;
   const t=A?.t||0;
   const pick=A?.key==='pick'?1-smooth(.125,A.total,t):0;
   let x,y,z=0,turn=0,roll=0,open=0,hand;
   if(kind==='crate'){
     const lift=A?.key==='boxSmash'?smooth(0,.32,t):0;
     const drop=smooth(.36,.525,t)*lift;
     x=.46-.27*lift+.85*drop;
     y=.65+.99*lift-1.50*drop;
     roll=.11*lift-.45*drop;
     hand=side=>[x-.09,y+.117,.27*side];
   }else{
     if(kind==='cane'){
       const cut=A?.key==='caneCut';
       const sweep=cut?smooth(.018,.20,t):0;
       const extend=cut?smooth(.014,.114,t)*(1-smooth(.193,.343,t)):0;
       const load=cut?smooth(0,.036,t)*(1-smooth(.185,.35,t)):0;
       turn=.21*(1-load)+load*mix(-1.41,1.36,sweep);
       roll=.96-.92*load;
       x=.50+.69*extend;z=.32*sin(turn)*load;
       y=1.322-.34*load+.12*extend;
     }else{
       const thrust=A?.key==='fanThrust'?smooth(.047,.167,t)*(1-smooth(.198,.343,t)):0;
       open=A?.key==='fanThrust'?smooth(.325,.489,t)*(1-smooth(.603,.732,t)):0;
       const f=thrust+.78*open;
       roll=.75-.78*f;
       x=.635+.574*f;
       y=1.274-.29*f;
       // Sweep the opening canopy across the target, revealing its ribs in side view.
       turn=-.13*(1-f)+open*mix(-.53,.56,smooth(.36,.504,t));
     }
     hand=side=>{
       const u=-.405-side*.105;
       return [x+u*cos(roll)*cos(turn),y+u*sin(roll)+.066,z+u*cos(roll)*sin(turn)+side*.047];
     };
   }
   if(pick){x=mix(x,.425,pick);y=mix(y,.14,pick);roll*=1-pick;}
   return {x,y,z,roll,turn,open,hand};
 }
 function reachable(o){
   return !o.gone&&!o.owner&&dist(hero,o)<1.69&&game.paths.clear(hero,o,.08);
 }
 // A dropped object becomes ordinary, stationary level geometry immediately.
 // There is no hero reference in the ground draw path or any camera callback.
 function put(a,o){
   const [left,right,far,near]=game.fence;
   let best={x:a.x,z:a.z},value=-Infinity;
   const yaw=o.kind==='crate'?.18:-.15;
   for(const radius of [1.14,1.41,.86]){
     for(let j=0;j<16;j++){
       const turn=Math.PI/2+Math.PI*j/8;
       const x=a.x+radius*cos(turn),z=a.z+radius*sin(turn);
       const trial={x,z};
       const half=o.kind==='crate'?.35:.78;
       if(x<left+half||x>right-half||z<far+.29||z>near-.29)continue;
       if(!game.paths.free(x,z)||!game.paths.free(x-half,z)||!game.paths.free(x+half,z)||!game.paths.clear(a,trial,.08))continue;
       let space=2;
       for(const b of items){
         if(o===b||b.gone)continue;
         space=Math.min(space,Math.hypot(x-b.x,(z-b.z)*1.44));
       }
       const score=Math.min(space,1.65)*4+sin(turn)*.66+Math.abs(cos(turn))*.36-Math.abs(1.14-radius)*.4;
       if(score>value){value=score;best=trial;}
     }
   }
   Object.assign(o,{...best,y:heightAt(best.x,best.z),yaw,gone:false,owner:null});
   lab.choice=o;
   show((a.daze||a.down?'擊落':'放下')+o.name+'　靠近再按「拾」');
 }
 function spend(a,A){
   A.spent=true;
   const o=A.gear;
   if(a.hold!==o||--o.durability>0)return;
   a.hold=null;o.gone=true;o.owner=null;
   const pos={x:a.x+cos(A.angle)*.92,y:a.y,z:a.z+sin(A.angle)*.92};
   Brawl.fx('break',pos,.38);
   sound(o.kind==='crate'?'crate':'snap',a);
   if(o.kind==='crate')game.shake=Math.max(.154,game.shake);
 }
 function hit(act,amount,special){
   if(special==='thrown')lastHit='投擲';
   else if(act?.gear||act?.bench)lastHit=act.key==='fanThrust'?(act.pulse?'開傘':'傘尖'):act.key==='benchPush'?'前推':act.key==='benchSlam'?'下砸':moves[act.key];
   else return;
   hits++;total+=amount;show(lastHit+'命中　傷害 '+amount,1.28);
 }
 function able(){
   return game.mode==='play'&&hero.hp>0&&!hero.act&&!hero.down&&!hero.daze&&!game.finish;
 }
 function putDown(){
   if(!able()||!hero.hold||hero.hold.who)return;
   Story.stop();Brawl.release(hero);game.started=true;
 }
 function choose(i){
   const o=items[i];
   if(!o||hero.hold?.who)return;
   if(!able()){show('等站穩再拾取',.72);return;}
   if(hero.hold===o){show('已拿起'+o.name);return;}
   if(o.gone){show(o.name+'已用完，按「重擺」再試');return;}
   if(hero.hold)putDown();
   Story.stop();lab.choice=o;until=0;
   if(reachable(o))Brawl.press('take');
   else Story.walk(o,'take');
 }
 function reset(trial=lab.trial){
   lab.trial=trial;lab.choice=null;
   hits=total=until=0;lastHit=report='';
   Story.init();Almanac.set(1040,false);Interface.close();
   hero.gearGrip=pose;
   items.length=0;
   for(const {kind,name,power,count,x:dx,z:dz,yaw} of kit){
     const x=hero.x+dx,z=hero.z+dz;
     items.push({x,y:heightAt(x,z),z,kind,name,power,durability:count,yaw,gone:false,owner:null});
   }
   if(trial){
     const target=enemies[0];
     place(target,hero.x+1.70,hero.z,'left');target.aim=Math.PI;
   }
   game.started=true;game.toastClock=game.textTime=0;game.voice=null;game.artDelay=0;
   controls.setPanorama(false);
   updateLens(0,true);dirty=true;
   byId('gearTry').setAttribute('aria-pressed',String(trial));
   byId('gearFight').setAttribute('aria-pressed',String(!trial));
   hud(Brawl.nearby());
 }

 function write(el,s){if(el.textContent!==s)el.textContent=s;}
 function hud(n){
   const A=hero.act,o=hero.hold,ready=able();
   for(const [i,b] of [...bar.querySelectorAll('[data-kit]')].entries()){
     const item=items[i];
     if(!item)continue;
     const held=item===o;
     b.setAttribute('aria-pressed',String(held));
     b.classList.toggle('used',item.gone&&!held);
     b.classList.toggle('next',!held&&item===n?.o);
     b.disabled=!!o?.who;
   }
   drop.hidden=!o||!!o.who;
   drop.disabled=!ready;
   const name=n?.kind==='person'?'扛起對手':o?'投出'+o.name:n?.o?'拾起'+n.o.name:'拾取';
   byId('take').setAttribute('aria-label',name);
   const action=A?.gear||A?.bench;
   let title='',hint='',progress=0,warning=false;
   if(action){
     const label=A.key==='benchPush'?'長凳前推':A.key==='benchSlam'?'長凳下砸':A.key==='fanThrust'?(A.t<.324?'傘尖直刺':'開傘推人'):moves[A.key];
     const hit=A.key==='fanThrust'?.489:A.hit;
     title=label;
     if(A.key==='benchPush'){
       hint=A.follow?'已接下砸':'再按「拳」接下砸';
       progress=1-A.t/A.total;
     }else{
       warning=A.t>=hit;
       hint=warning?'收招中　留意破綻':A.key==='boxSmash'?'舉箱蓄力':'出招中';
       progress=warning?1-smooth(hit,A.total,A.t):A.t/hit;
     }
   }else if(o?.who){title='扛著對手';hint='按「投」摔出，不能拿人連擊';}
   else if(o){
     title=o.name+(o.kind==='cane'?'　剩 '+o.durability+' 掃':'在手');
     hint=detailFor(o);
   }else if(A?.key==='pick'){
     title=A.o.who?'扛起對手':'拾起'+A.o.name;hint=A.o.who?'再按「投」摔出':detailFor(A.o);
   }else if(A?.key==='throw'||shots.length){
     title='投擲';hint='投中可擊倒對手';
   }else if(game.goal?.type==='take'){
     title='走近'+game.goal.point.name;hint='拖動搖桿可中止';
   }else if(n?.kind==='person'){
     title='對手倒地';hint='按「扛」舉起，再按「投」';
   }else if(items.every(o=>o.gone)){
     title='物件用完';hint='按「重擺」再試，或繼續空手打';
   }else{
     title=n?.o?'按「拾」拿'+n.o.name:'點上方物件走近拾取';
     hint=layout.touch?'點物件換招，拿起後按「拳」或「投」':'1–4 選物　E 拾投　J 攻擊　X 放下';
   }
   if(!action&&seconds<until&&report&&!o?.who){
     title=report;
     if(!o&&!A&&!game.goal)hint='點上方物件拾取　重擺可再試';
   }
   write(caption,title);write(detail,hint);
   meter.style.transform='scaleX('+clamp(progress,0,1)+')';
   info.classList.toggle('warn',warning);
 }
 function sheet(end){
   const pause=end===undefined;
   const head=pause?'廟埕試招・暫停':end?'守住廟埕':'再試一趟';
   const score='物件與投擲命中 '+hits+' 次，共 '+total+' 點傷害。';
   const explanation=layout.touch?'點上方物件走近拾取。「拳」出招，「投」擲出，「放」留在原地。':'1–4 選物，E 拾投，J 出招，X 放下。B 切換試招與實戰，R 重擺。';
   Interface.state('outing','<section class="fdPause gearSheet" role="dialog" aria-label="'+head+'"><h2>'+head+'</h2><p>'+score+'</p>'+
     (pause?'<p>'+explanation+' 重擺或換模式會重開本場。</p>':'')+
     '<footer>'+(pause?'<button id="fdResume" data-primary>繼續</button>':'')+
     '<button id="gearReplay" '+(pause?'':'data-primary')+'>重擺</button><button id="gearOther">'+(lab.trial?'去實戰':'去試招')+'</button>'+
     '<a href="./?day=2">阿泉的一天</a><a href="./">回本篇</a></footer></section>');
   if(pause)byId('fdResume').onclick=Interface.close;
   byId('gearReplay').onclick=()=>reset();
   byId('gearOther').onclick=()=>reset(!lab.trial);
 }
 // Like the game's strike buttons, respond on contact even with the joystick held.
 function bindPress(button,action){
   button.addEventListener('pointerdown',e=>{
     if(e.button!==0||button.disabled)return;
     e.preventDefault();button.setPointerCapture(e.pointerId);action();
   });
   button.onclick=e=>{if(!e.detail)action()};
 }
 function start(){
   document.title='艋舺拳路｜物件試招';
   game.gear=lab;
   game.fieldDay={pause:()=>sheet(),end:won=>sheet(won),hit(){}};
   stage.classList.add('gearLab');
   const host=byId('hud');
   host.insertAdjacentHTML('beforeend',
     '<section id="gearBar" aria-label="物件試招">'+
      '<div class="gearKit">'+kit.map(({kind,name},i)=>'<button type="button" id="gear'+i+'" data-number="'+(i+1)+'" data-kit="'+kind+'" title="'+(i+1)+'　'+name+'" aria-label="拾取'+name+'">'+
       '<svg viewBox="0 0 40 24" aria-hidden="true">'+badge[kind]+'</svg><span>'+name+'</span></button>').join('')+'</div>'+
      '<div class="gearModes"><button type="button" id="gearTry">試招</button><button type="button" id="gearFight">實戰</button></div>'+
      '<button type="button" id="gearReset" title="重擺本場（R）">重擺</button></section>'+
      '<div id="gearInfo" aria-live="polite"><b></b><span></span><i></i></div>'+
      '<button type="button" id="gearDrop" aria-label="放下物件" title="放下物件（X）" hidden>放</button>');
   bar=byId('gearBar');drop=byId('gearDrop');info=byId('gearInfo');
   caption=info.querySelector('b');detail=info.querySelector('span');meter=info.querySelector('i');
   kit.forEach((_,i)=>bindPress(byId('gear'+i),()=>choose(i)));
   byId('gearTry').onclick=()=>{if(!lab.trial)reset(true)};
   byId('gearFight').onclick=()=>{if(lab.trial)reset(false)};
   byId('gearReset').onclick=()=>reset();bindPress(drop,putDown);
   byId('peopleOpen').disabled=true;
   // Keep native stick, combat keys, full screen, sound, and pause. No route into story menus.
   window.addEventListener('keydown',e=>{
     if(game.mode!=='play'||e.altKey||e.ctrlKey||e.metaKey)return;
     const k=e.code;
     if(!/^(Digit[1-4]|Key[BRXMGNTQV])$/.test(k))return;
     e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
     if(k.startsWith('Digit'))choose(Number(k.slice(-1))-1);
     if(k==='KeyB')reset(!lab.trial);
     if(k==='KeyR')reset();
     if(k==='KeyX')putDown();
   },true);
   reset(true);
 }
 return {start};
})();
