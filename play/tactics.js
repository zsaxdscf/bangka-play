'use strict';
// Committed patterns use simulation seconds. No reading the player's input:
// a guard turns slowly, a heavy blow commits early, recovery is punishable.
const Tactics=(()=>{
 const patterns={
   street:[['brace','palm','heel','ram','smash'],['brace','ram','palm','smash','heel']],
   tiger:[['brace','smash','pounce','brace','palm'],['brace','ram','smash','brace','sweep','pounce']],
   pole:[['thrust','brace','sweep','thrust'],['brace','thrust','sweep','thrust']],
   iron:[['quake','ram','smash'],['ram','quake','smash','quake']],
   coach:[['turn','palm','brace','turn','heel'],['turn','pounce','turn','brace','palm']],
   lion:[['brace','smash','quake','ram'],['quake','brace','turn','ram','palm']],
   master:[['turn','palm','brace','ram','turn'],['quake','brace','turn','ram','palm'],['turn','ram','brace','quake','palm','turn']]
 };
 const lessons={
   street:'赤猴仔舉起藍架，用「靠」撞開，或繞到背後。破架後接連拳。',
   tiger:'虎鬚陳挨打會回架。扛人投他、用「靠」或金獅崩拳第二擊。破架再出絕招。',
   pole:'長篙一出就收不回。往側面閃，從側後貼近。藍架用「靠」破。',
   iron:'紅圈震地不能硬架。提早跑出圈，或用掠影步往外閃。震完再進去打。',
   coach:'師兄先退再掃。向外閃，等他落腳再踢。藍架可用「靠」破。',
   lion:'金獅師先架再砸。起藍架就破，遇到紅圈先退出去，收招後再追。',
   master:'師父退半步就掃腿，閃過接回瀾腿。藍架用「靠」破，震地往圈外閃。'
 };
 const reach={palm:1.99,heel:1.69,brace:2.98,ram:4.45,turn:2.31,thrust:2.89,pounce:3.92,smash:2.08,sweep:2.32,quake:2.66};
 function assign(a){
   const k=a.kind,trial=game.phase===9,arena=game.phase===8,late=game.phase===7?Saga.step():'';
   const type=k==='hou'?'street':k==='tiger'?'tiger':k==='master'?'master':
    k==='lion'?(late==='spar'?'coach':'lion'):
    k==='pole'&&(late==='dock'||trial||arena&&game.wave>=4)?'pole':
    k==='big'&&(late==='tea'||late==='gate'||arena&&game.wave>=5)?'iron':null;
   if(!type)return;
   const final=type==='master'||type==='tiger'||type==='lion';
   a.school={type,final,stage:0,index:0,guard:0,bars:0,opening:0,flurry:0,flurryTime:0,reply:false,resist:0,guardAngle:0};
   if(!game.rival||final)game.rival=type;
 }
 function reset(){
   game.rival=null;
   game.review={blocks:0,broken:0,rings:0,dodged:0,turn:0,exploited:0,deflected:0};
   for(const a of enemies)assign(a);
 }
 const selected=()=>enemies.find(a=>a.hp>0&&a.school?.type===game.rival)||enemies.find(a=>a.hp>0&&a.school);
 const breakerTarget=()=>enemies.filter(a=>a.hp>0&&!a.gone&&!a.gripped&&a.school?.guard>0&&dist(a,hero)<=3.32&&game.paths.clear(a,hero,.03))
   .sort((a,b)=>dist(a,hero)-dist(b,hero))[0];
 const urgent=()=>enemies.find(a=>a.hp>0&&a.act?.wave&&a.act.t<a.act.hit+.245&&dist(a,hero)<a.act.range+.36)||
    enemies.find(a=>a.hp>0&&a.act?.turnBack&&a.act.t<a.act.hit&&dist(a,hero)<3.2)||
    breakerTarget()||selected();
 const lesson=()=>lessons[selected()?.school?.type||game.rival]||'閃過長篙的直刺，或抓準紅光架開。按「配招」調整拳、腿、架、絕。';
 function advice(){
   const v=game.review;
   if(!v)return lesson();
   if(v.rings)return '挨了 '+v.rings+' 次震地。看見紅圈就往外走，再按「架」閃出圈。'+(Dojo.allows('guard',1)?'配招換上掠影步更好躲。':'幫水旺的母親留座可以學掠影步。');
   if(v.blocks>=2)return '正面有 '+v.blocks+' 招被架住。換「闖步靠肩」或金獅崩拳第二擊。破架後再出重手。';
   if(v.turn)return '挨了回身掃腿。盯住後腳，對手退半步時別急，轉身那刻再閃。';
   return lesson();
 }
 function hint(){
   if(!game.battle)return '';
   const q=urgent(),r=q?.school;
   if(!r||q.down||q.delay>0||!hero.hp)return '';
   if(q.act?.wave&&q.act.t<q.act.hit+.19)return dist(hero,q)>q.act.range+.05?'留在圈外，等震地結束':'震地不能擋，往圈外閃！';
   if(r.guard>0&&dist(q,hero)<4.6){
     if(hero.hold)return '對準藍色鐵架按「投」';
     if(Guide.art()?.key==='rush'&&game.artDelay<=0)return dist(q,hero)<=3.32?'藍架　按「靠」破架':'靠近藍架，再按「靠」';
     return Dojo.kit().fist===2?'連按兩拳，第二拳破架':'繞背或投擲破架，別硬打正面';
   }
   if(r.opening>.19&&dist(q,hero)<4.4)return '露出破綻，趁現在追擊！';
   if(q.act?.turnBack&&q.act.t<q.act.hit)return '先退再掃　往外閃！';
   return '';
 }
 function stagger(a,seconds){
   const r=a.school;if(!r)return;
   a.guard=r.guard=0;r.reply=false;
   r.flurry=r.flurryTime=0;
   r.opening=seconds;r.label='';
   a.rest=Math.max(a.rest,seconds);
 }
 function startGuard(a,angle){
   const r=a.school;
   r.guard=r.type==='street'?1.39:r.type==='pole'?1.12:r.final?1.18:1.22;
   r.bars=r.final?3:2;
   r.guardAngle=angle;
   a.guard=1;a.aim=angle;a.vx=a.vz=0;a.rest=0;
   a.motion.want=angle;
   r.opening=0;r.flurry=0;r.flurryTime=0;r.reply=false;
   Brawl.fx('guard',a,1.05,'',1,.27);sound('stance',a);
 }
 // A broken stance exposes the centre. Normal jabs provoke a committed
 // counterattack, so sidestepping the reply remains a no-unlock alternative.
 function block(a,b,tag,angle){
   const r=b.school;
   if(!r||!r.guard)return '';
   const front=cos(r.guardAngle-angle)<-.04;
   const smash=['rush','breaker','riposte','thrown'].includes(tag);
   if(tag==='ult'||tag==='return')r.bars--;
   if(!front||smash||r.bars<=0){
     game.review.broken++;
     stagger(b,1.26);b.daze=.81;
     r.label=front?'破架':'繞背';
     Brawl.fx('crit',b,1.43,'',1,.4);
     sound('breakGuard',b);game.hitstop=Math.max(game.hitstop,.081);
     return 'broken';
   }
   b.block=1;r.reply=true;
   // After catching the opening crush, the arms are pinned long enough
   // for the second fist to land. A jab instead draws an early reply.
   r.guard=a===hero&&a.act?.key==='crush'?.704:Math.min(r.guard,tag==='ult'?.57:.39);
   if(a===hero)game.review.blocks++;
   Brawl.fx('guard',b,1.09,'擋',1,.28);sound('guard',b);
   game.hitstop=Math.max(game.hitstop,.035);
   return 'held';
 }
 function update(a,dt){
   const r=a.school;if(!r)return;
   for(const k of ['flurryTime','opening','resist'])r[k]=Math.max(0,r[k]-dt);
   if(!r.flurryTime)r.flurry=0;
   if(a.down||!a.hp){r.guard=0;r.reply=false;r.opening=0;}
 }
 function countHit(b){
   const r=b.school;
   if(!r)return;
   if(r.opening>.05){game.review.exploited++;return;}
   r.flurry++;r.flurryTime=1.16;
   // A finite string triggers a readable escape before the NEXT punch.
   if(r.flurry>=(r.type==='street'?4:3)&&!b.down&&b.hp>0&&r.type!=='iron'){
     r.flurry=0;r.flurryTime=0;
     startGuard(b,b.aim);b.daze=0;b.lift=0;
   }
 }
 function wind(a,kind,b,angle,d,build){
   const r=a.school,m=r.type,late=r.stage>0;
   let k=({turn:'scythe',sweep:'staffSweep',quake:'roar'})[kind]||kind;
   if(kind==='ram'&&d<1.62)k=m==='iron'?'smash':'palm';
   const A=build(a,k,angle);
   A.focus=b;A.schooled=true;
   if(k==='scythe'){
     A.turnBack=true;A.hit=m==='coach'?.745:late?.545:.669;A.total=A.hit+.75;
     A.step=1;A.range=2.12;A.arc=2.33;A.damage=m==='master'?(late?29:24):20;A.down=.72;
     A.steady=true;A.recovery=.66;A.lock=.39;
     sound('warn',a);
   }else if(k==='roar'){
     A.step=0;A.wave=true;A.hit=m==='iron'?(late?1.01:1.16):late?.91:1.04;
     A.total=A.hit+1.04;A.damage=m==='iron'?39:m==='master'?35:33;
     A.range=m==='iron'?3.24:3.04;A.arc=PI+.07;A.down=.82;
     A.steady=true;A.recovery=1.18;A.lock=A.hit;
   }else if(k==='ram'){
     A.step=clamp(d-.42,1.61,4.12);A.steady=true;A.recovery=.72;
     A.damage=m==='iron'?27:late?24:21;
   }else if(k==='pounce'){
     A.step=clamp(d-.83,.59,3.19);A.recovery=.48;A.damage=21;
   }else if(k==='thrust'){
     A.step=clamp(d-1.82,.12,.92);A.range=2.35;A.arc=.43;
     A.hit=late?.47:.57;A.total=A.hit+.55;A.recovery=.57;A.steady=late;A.damage=21;
   }else if(k==='staffSweep'){
     A.damage=late?24:21;A.range=2.3;A.steady=true;A.recovery=.65;A.lock=.43;
   }else if(k==='smash'){
     A.hit=m==='iron'?.83:late?.58:.71;A.total=A.hit+.56;A.damage=m==='iron'?31:late?27:23;
     A.step=.6;A.steady=true;A.recovery=.7;A.lock=.38;
   }else{
     A.step=clamp(d-.81,.19,1.23);A.damage=late?20:m==='street'?15:17;
     A.hit=r.reply?.364:late?.401:.467;A.total=A.hit+.327;
     A.steady=r.reply||r.final;A.recovery=.32;
   }
   if(r.reply){A.steady=true;A.counter=true;A.damage+=3;A.lock=.252;r.reply=false;}
   r.flurry=r.flurryTime=0;
 }
 // Recovery starts when the active frames end, including the remainder
 // of the animation. An interrupted recovery has the same time budget.
 function recover(a,A){
   if(!A.schooled||A.spent)return;
   A.spent=true;
   stagger(a,A.recovery);
 }
 function phase(a){
   const ratio=a.hp/a.max;
   return a.school.type==='master'?(ratio<.335?2:ratio<.667?1:0):ratio<.5?1:0;
 }
 function rise(a){
   const r=a.school;if(!r)return;
   a.rest=.04;r.flurry=r.flurryTime=0;
   // Once per string, regaining their feet safely prevents a jab loop.
   if(r.type==='iron'||r.resist>0||r.stage<phase(a))return;
   const face=Math.atan2(hero.z-a.z,hero.x-a.x);
   if(dist(a,hero)<2.74){
     startGuard(a,face);
     r.guard=Math.min(.87,r.guard);a.iTime=.055;
     r.resist=4.12;
     if(patterns[r.type][r.stage][r.index]==='brace')r.index++;
   }
 }
 function think(a,b,dt,d,angle,waiting,build,steer){
   const r=a.school,kind=r.type;
   if(r.guard>0){
     const arc=dt*(r.final?1.08:.81);
     r.guardAngle+=clamp(WalkRig.wrap(angle-r.guardAngle),-arc,arc);
     a.aim=r.guardAngle;a.guard=1;
     r.guard=Math.max(0,r.guard-dt);
     if(r.guard)return;
     a.guard=0;a.rest=.029;
     if(!r.reply)stagger(a,.37);
     return;
   }
   a.aim=angle;
   if(r.opening>0){steer(a,0,0,0,dt,false);return;}
   const stage=phase(a);
   if(r.stage<stage){
     a.rage=true;r.stage=stage;r.index=0;r.reply=false;
     const line=kind==='master'?(stage===2?'半步回瀾':'翻掌換勢'):({street:'猴翻身',tiger:'虎嘯',coach:'回身掃',iron:'沉肩',lion:'金獅出林',pole:'連環篙'})[kind];
     Brawl.fx('move',a,2.17,line);sound('rage',a);a.rest=kind==='master'?0:.14;
   }
   const row=patterns[kind][r.stage];
   const next=r.reply?(d>1.96?'ram':'palm'):row[r.index%row.length];
   if(a.rest<=0&&d<reach[next]&&(!waiting||next==='brace')){
     if(!r.reply)r.index=(r.index+1)%row.length;
     if(next==='brace')startGuard(a,angle);
     else wind(a,next,b,angle,d,build);
     a.side=-(a.side||1);a.chain++;
     return;
   }
   // The pole wants distance. A waiting fighter circles rather than
   // stacking another telegraph on the same target.
   const gap=waiting?2.41:kind==='pole'?1.86:1.17;
   const advance=clamp((d-gap)*1.82,-.67,1);
   const lateral=(a.side||1)*(waiting?.65:kind==='pole'?.16:.06);
   const speed=kind==='iron'?1.93:kind==='pole'?2.41:r.final?(a.rage?3.42:3.09):2.79;
   steer(a,cos(angle)*advance-sin(angle)*lateral,sin(angle)*advance+cos(angle)*lateral,
     speed*Math.min(1,Math.hypot(advance,lateral)),dt,false);
 }
 return {reset,lesson,advice,hint,stagger,block,update,countHit,think,rise,recover,selected,urgent,breakerTarget};
})();
