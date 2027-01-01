'use strict';
// Distances are in the same metres as the temple plan. The simulation samples
// movement, strike windows and projectile intersections at 90 Hz.
const Brawl=(()=>{
 const rules={
 //             wind    end   reach  arc     step  damage  shove   down   hand
  jab:         [.094,   .278,  1.19, .79,   .45,    13,    1.32,    0,   -1],
  cross:       [.106,   .312,  1.23, .86,   .44,    15,    1.58,    0,    1],
  hook:        [.161,   .454,  1.38, 1.26,  .55,    23,    6.34,   .89, -1],
  kick:        [.184,   .493,  1.54, 1.12,  .39,    21,    3.43,    0,    1],
  sweep:       [.215,   .567,  1.59, 2.01,  .34,    27,    5.65,  1.32, -1],
  fly:         [.205,   .526,  1.61, .96,  1.78,    28,    6.62,  1.24,  1],
  benchPush:   [.194,   .64,   1.66, .98,   .46,    19,     .71,    0,   -1],
  benchSlam:   [.216,   .725,  1.86, .98,   .34,    34,    5.65,  1.11,  1],
  staff:       [.138,   .436,  2.26, 1.72,  .51,    33,    5.46,   .87,  1],
  caneCut:     [.112,   .358,  2.24, 1.55,  .22,    14,    1.28,     0, -1],
  fanThrust:   [.167,   .928,  2.08,  .49,  .31,    11,     .64,   .58, -1],
  boxSmash:    [.522,  1.162,  1.58, 1.17,  .37,    48,    7.85,  1.25,  1],
  special:     [.188,   .697,  2.48, 3.22, 1.22,    55,    9.8,   1.63,  1],
  rush:        [.204,   .527,  1.47, .91,  2.04,    37,    7.1,    .99, -1],
  wheel:       [.228,   .644,  2.04, 3.22,  .16,    31,    6.4,   1.29,  1],
  counter:     [.50,    .671,  0,    0,       0,     0,     0,       0, -1],
  riposte:     [.103,   .464,  2.19, 1.36,  .54,    55,    9.1,   1.26,  1],
  flurry:      [.107,   .626,  1.74, 1.19,  .89,    57,    7.8,   1.17,  1],
  sting:       [.071,   .201,  1.12, .83,   .38,     9,     .9,      0, -1],
  whip:        [.078,   .207,  1.16, .88,   .36,    10,    1.1,      0,  1],
  peck:        [.096,   .218,  1.22, .87,   .46,    11,    1.2,      0, -1],
  flashPalm:   [.128,   .331,  1.46, 1.02,  .58,    18,    5.2,    .74,  1],
  crush:       [.198,   .431,  1.34, .94,   .56,    20,    1.7,      0, -1],
  breaker:     [.271,   .691,  1.62, 1.21,  .67,    39,    8.1,   1.16,  1],
  twin:        [.152,   .609,  1.52, 1.04,  .91,    29,    5.2,    .87, -1],
  scythe:      [.284,   .715,  1.91, 2.26,  .27,    30,    4.6,   1.61,  1],
  storm:       [.146,   .934,  1.86, 1.18, 2.26,    81,    8.7,   1.55,  1],
  quake:       [.456,   .968,  3.26, 3.22,  .06,    66,    9.3,   1.73,  1],
  thrust:      [.568,  1.072,  2.14,  .44,  .74,    17,    4.1,      0,  1],
  staffSweep:  [.671,  1.247,  1.97, 1.91,  .27,    19,    6.7,    .55, -1],
  pounce:      [.491,   .997,  1.37,  .78, 2.14,    15,    3.8,      0,  1],
  roar:        [.831,  1.506,  2.44, 3.22,  .08,    26,    7.2,    .81,  1],
  throw:       [.147,   .344,  0,    0,     .19,     0,    0,       0,    1],
  pick:        [.125,   .302,  0,    0,       0,     0,    0,       0,    1],
  dodge:       [.118,   .312,  0,    0,    1.89,     0,    0,       0,    1],
  punch:       [.411,   .877,  1.17, .87,   .48,    10,    2.57,    0,   -1],
  heel:        [.491,   .981,  1.45, 1.13,  .48,    14,    3.68,    0,    1],
  smash:       [.685,  1.304,  1.68, 1.55,  .56,    20,    7.44,   .61,  1],
  ram:         [.617,  1.285,  1.06, .98,  3.52,    17,    6.41,   .64, -1],
  palm:        [.462,   .834,  1.38, 1.28,  .96,    16,    3.43,    0,    1]
 };
 const pulses={
   fanThrust:{at:[0,.322],window:.413,hits:[11,16],push:[.64,7.75]},
   special:{at:[0,.116,.244],window:.354,hits:[12,13,30],push:[.81,1.47,9.8]},
   flurry:{at:[0,.13,.26],window:.354,hits:[14,16,27],push:[.5,.75,7.8]},
   twin:{at:[0,.18],window:.287,hits:[11,18],push:[.54,5.2]},
   storm:{at:[0,.155,.31,.465],window:.566,hits:[14,16,18,33],push:[.34,.57,.89,8.7]}
 };
 function buildAct(a,key,angle){
   const [wait,duration,range,arc,step,damage,force,down,hand]=rules[key];
   const speed=a.team===-1?(a.rage?1.25:1)*(game.round===2?1.08:1):a===partner?.88:1;
   const act={key,t:0,hit:wait/speed,total:duration/speed,range,arc,step,damage,force,down,hand,angle,struck:new Set(),sent:false};
   if(a.team===-1&&a.kind==='tiger')act.damage+=2;
   if(a.kind==='lion')act.damage+=a.rage?5:2;
   if(key==='dodge'){
     const guard=Dojo.guard();
     act.step=guard.range;a.iTime=guard.inv;a.evade=.589;sound('dash',a);
   }
   if(key==='special'||key==='storm'||key==='quake'){
     act.super=true;a.iTime=key==='storm'?.92:key==='quake'?.714:.72;
     game.special=0;game.hitstop=.074;game.shake=.061;sound('power',a);fx('move',a,1.86,Dojo.move('ult'));
   }
   if(key==='fly')a.iTime=.15;
   if(game.gear&&a===hero&&game.gear.moves[key]){
     act.gear=a.hold;a.chain=0;
   }
   if(key==='benchPush'||key==='benchSlam'){
     act.bench=a.hold;
     a.chain=0;
     if(key==='benchPush')act.bench.primed=true;
     game.toastClock=0;
   }
   a.act=act;a.guard=0;a.vx=a.vz=0;
   if(a===hero){game.route=[];game.auto=false;game.input=null;game.goal=null;}
   if(a.team===-1&&damage>0&&['ram','smash','thrust','staffSweep','pounce','roar'].includes(key))sound('warn',a);
   a.aim=angle;WalkRig.turn(a,cos(angle),sin(angle));
   return act;
 }
 const wrap=WalkRig.wrap,small=v=>Math.abs(v)<.001;
 function into(a,b,fall=a.motion.want){
   return dist(a,b)<.025?fall:Math.atan2(b.z-a.z,b.x-a.x);
 }
 function move(a,x,z){
    if(!x&&!z)return;
    const b=game.fence;
    if(b){x=clamp(a.x+x,b[0],b[1])-a.x;z=clamp(a.z+z,b[2],b[3])-a.z;}
    game.paths.move(a,x,z);a.y=heightAt(a.x,a.z);
 }
 const good=a=>a&&!a.gone&&a.hp>0&&!a.gripped;
 const major=a=>a.kind==='hou'||a.kind==='tiger'||a.kind==='lion'||a.kind==='master';
 const liftable=a=>a.team===-1&&!major(a)&&good(a);
 const extraDownTime=.25; // Extra seconds to reach and lift a fallen rival.
 function other(a){
   return a.team===1?enemies:(game.party?[hero,partner]:[hero]);
 }
 function seek(a,r=1e3,front=null,down=false){
   let score=Infinity,best=null;
   for(const b of other(a)){
     if(!good(b)||(!down&&b.down>.012))continue;
     const d=dist(a,b);
     if(d>r)continue;
     const k=d+(front===null?0:1.37*(1-cos(into(a,b)-front)))+(b.down?2.5:0)+(a.kind==='tiger'&&b!==hero?2.26:0);
     if(k<score){score=k;best=b;}
   }
   return best;
 }
 let seq=0;
 function fx(type,a,y=1,text='',dx=1,life){
   const n=++seq;
   const time=life??({hit:.254,crit:.337,guard:.26,dust:.395,move:.849,number:.67,burst:.48,glint:.419,break:.48}[type]||.68);
   flashes.push({type,x:a.x,y:(a.y||0)+y,z:a.z,text,dx,time,n,t:0});
 }
 function meter(v){
   const before=game.special;game.special=clamp(before+v,0,100);
   if(before<100&&game.special===100){sound('ready');notice('氣滿了！按「絕」使出'+Dojo.move('ult'),2);}
 }
 function chain(){
   game.combo=game.countdown>0?game.combo+1:1;
   game.best=Math.max(game.best,game.combo);game.countdown=1.67;
 }
 function release(a,thrown=false,angle=a.motion.want){
   const o=a.hold;
   if(!o)return;
   a.hold=null;
   if(a===hero&&/甘蔗在手|瞄準對手/.test(game.toast))game.toastClock=0;
   if(o.kind==='person')o.who.gripped=false;
   if(!thrown){
     if(o.who){
       const b=o.who; b.x=a.x;b.z=a.z;b.lift=b.rotation=0;b.down=.89;b.iTime=.45;b.flat=1;
     }else if(game.gear)game.gear.put(a,o);
     else{o.x=a.x;o.z=a.z;o.gone=false;o.owner=null;o.y=heightAt(o.x,o.z);}
     return;
   }
   if(game.gear&&!o.who)o.owner=null;
   game.thrown++;
   const big=o.kind==='person';
   const target=seek(a,8,angle);
   if(target&&Math.abs(wrap(into(a,target)-angle))<1.38)angle=into(a,target);
   const flight=clamp((target?dist(a,target):5.92)/(big?9.2:11.4),.25,.69);
   const v=target?clamp(dist(a,target)/flight,4.32,12.8):10.8;
   shots.push({x:a.x,z:a.z,y:a.y+1.47,from:a.y,angle,speed:v,t:0,flight,o,spin:0,who:a,blocked:false});
   if(big){o.who.gripped=true;o.who.rotation=0;}
 }
 function lose(a,b,dx,dz){
   a.hp=0;a.knocked=true;a.fallSign=dx>=0?1:-1;
   a.pushX=dx*6.33;a.pushZ=dz*6.33;a.guard=a.block=0;
   a.daze=.16;a.down=a===partner?7.6:a===hero?2.5:1.36;a.act=null;a.modeAge=0;
   if(a===partner){say(a,'喘口氣……我馬上就來！',1.48);return;}
   if(a===hero){game.finish=.82;game.input=null;return;}
   const coins=(a.kind==='hou'||a.kind==='tiger')?22:a.kind==='big'?9:6;
   game.wins++;
   if(game.phase<8)for(let i=0;i<3;i++)drops.push({x:a.x,y:a.y+.9,z:a.z,t:0,
     vx:cos(i*2.07)*1.66,vz:sin(i*2.07)*1.67,n:i<2?2:coins-4});
   if(!enemies.some(good)&&!enemies.some(e=>e.hp>0)){
     game.slow=.47;game.finish=1.51;
   }
 }
 function damage(a,b,n,power,down,angle,special='',contact=''){
   if(!b||b.iTime>0||b.hp<=0||b.gripped||b.gone)return false;
   const dx=cos(angle),dz=sin(angle),dir=dx<0?-1:1,player=b===hero;
   if(player&&!a.act?.wave&&b.act?.key==='counter'&&b.act.t<=b.act.hit){
     a.act=null;a.daze=.54;a.rest=.82;a.lift=0;b.iTime=.4;Tactics.stagger(a,.91);
     fx('guard',b,1.24,'借力',dir);sound('parry',b);meter(22);
     game.parries++;game.hitstop=.074;
     buildAct(b,'riposte',into(b,a));
     return false;
   }
   const defense=Tactics.block(a,b,special,angle);
   if(defense==='held')return false;
   const broken=defense==='broken';
   const fromFront=cos(b.motion.want-angle)<-.05;
   const guard=b.guard>.28&&(player||fromFront)&&!special;
   if(guard){
     b.block=1;
     const parry=player&&b.charge<=Dojo.guard().parry;
     fx('guard',b,1.15,parry?'架開':'擋',dir);
     sound(parry?'parry':'guard',b);game.hitstop=Math.max(game.hitstop,parry?.076:.04);
     b.pushX=dx*1.71;b.pushZ=dz*1.71;
     if(parry){meter(27);game.parries++;a.act=null;a.daze=.77;a.rest=1.06;a.pushX=-dx*2.7;a.pushZ=-dz*2.7;Tactics.stagger(a,1.06);}
     else if(player)meter(7);
     return false;
   }
   if(player&&b.act?.key==='dodge')return false;
   const big=power>5;
   const steady=!!b.act?.steady&&b.act.t<b.act.hit+(b.act.wave?.245:.07)&&
     (b.act.wave||!['riposte','thrown'].includes(special));
   const armour=steady||major(b)&&!b.school&&['smash','roar'].includes(b.act?.key)&&b.act.t<b.act.hit&&!special&&!down;
   const bonus=game.damage+(game.book.wins.includes(1)?10:0);
   let amount=Math.round(n*(a===partner?.55:1)*(player&&game.rank>0?.89:1)*(a===hero?1+bonus*.01:1));
   if(a.team===-1&&game.round===2)amount=Math.round(amount*1.15);
   if(major(b)&&!special){down*=.6;power*=.68;}
   if(armour){
     amount=Math.max(1,Math.round(amount*(steady?special==='ult'?.69:.41:.71)));
     if(steady&&a===hero){game.review.deflected++;if(!b.act.braced){b.act.braced=true;fx('guard',b,1.47,'沉勁',1,.32);}}
   }else if(broken){
     down=0;power=1.04;amount=Math.round(amount*1.2);
   }else if(b.school?.opening>.05)amount=Math.round(amount*1.14);
   b.hp=Math.max(0,b.hp-amount);b.blink=big?.095:.067;
   if(!armour){
     b.act=null;
     b.daze=broken?.81:player?.229:major(b)?.166:big?.356:.304;
     b.pushX=dx*power;b.pushZ=dz*power;
     b.aim=angle+PI;WalkRig.turn(b,-dx,-dz);
     if(down){
       if(liftable(b))down+=extraDownTime;
       b.down=down;b.modeAge=0;b.fallSign=dir;b.iTime=down+.09;b.knocked=true;b.lift=0;
     }
     if(player&&game.gear&&game.goal?.type==='take')Story.stop();
     if(b.hold&&(game.gear||down||big||!b.hp||b.hold.who))release(b);
     if(b.team===-1){b.guard=0;b.rest=Math.max(b.rest,.21);if(b.hp&&!broken)Tactics.countHit(b);}
   }
   if(player){
      if(a.act?.wave)game.review.rings++;
      if(a.act?.turnBack)game.review.turn++;
      game.route=[];game.hurt=.327;game.combo=game.countdown=0;
      game.hpLoss+=amount;meter(13);b.iTime=Math.max(b.iTime,.477);
   }else if(a===hero){chain();if(special!=='ult')meter(big?17:11);}

   if(!b.hp)lose(b,a,dx,dz);
   const point={x:b.x-dx*.22,z:b.z-dz*.18,y:b.y};
   fx(big||!b.hp?'crit':'hit',point,b.flat>.4?.45:1.05,'',dir);
   fx('number',b,b.flat>.4?.8:1.62,String(amount),player?-2:dir);
   const key=a.act?.key;
   const event=player?'hurt':armour?'armour':contact||
     (special==='cane'?'staffHit':(special==='ult'&&big||special==='riposte'||!b.hp&&big)?'finisher':
      ['kick','fly','heel','twin'].includes(key)?'footHit':
      ['wheel','sweep','scythe'].includes(key)?'sweepHit':big?'heavy':'thud');
   sound(event,b,'',broken?.82:1);
   game.hitstop=Math.max(game.hitstop,!b.hp?.091:big?.058:.035);
   game.shake=Math.max(game.shake,big?.147:.077);
   return true;
 }
 function targetHit(a,A){
   const ram=A.key==='ram',sequence=pulses[A.key];
   let pulse=0;
   if(sequence){
     while(A.t-A.hit>=sequence.at[pulse+1])pulse++;
     if(A.key==='fanThrust'){
       // The closed tip has a narrow, short contact. Only the open canopy sweeps a wide arc.
       if(!pulse&&A.t-A.hit>.078)return;
       A.range=pulse?1.94:2.08;A.arc=pulse?1.47:.49;
     }
     if(A.pulse!==pulse){
       A.pulse=pulse;A.struck.clear();A.hand=(pulse&1)?-1:1;
       if(pulse===sequence.hits.length-1&&A.key!=='twin')fx('burst',a,.98,'',1,.39);
     }
   }
   for(const b of other(a)){
      if(A.bench&&A.struck.size)break;
      if(!good(b)||A.struck.has(b)||b.down>.01)continue;
      let d=dist(a,b),angle=into(a,b,A.angle);
      const within=d<=A.range+(b.kind==='big'||major(b)?.13:0);
      if(!within||(d>.33&&Math.abs(wrap(angle-A.angle))>A.arc))continue;
      if(!game.paths.clear(a,b,.03))continue;
      if(b.act?.key==='dodge'&&a.team===-1){
        // The shock lasts past the impact frame. Reward one escape only,
        // and recheck the radius if the dodge ends inside the circle.
        if(!A.evaded)A.evaded=new Set();
        if(!A.evaded.has(b)){A.evaded.add(b);fx('guard',b,1.21,'閃');sound('evade',b);meter(13);game.review.dodged++;}
        if(!A.wave)A.struck.add(b);
        continue;
      }
      if(A.wave&&b.iTime>0)continue;
      A.struck.add(b);
      const tag=A.super?'ult':A.returnKick?'return':A.key==='staff'?'cane':A.key==='sweep'||A.key==='scythe'?'low':ram?'ram':
        ['rush','riposte','roar','breaker'].includes(A.key)?A.key:'';
      const lands=sequence?damage(a,b,sequence.hits[pulse],sequence.push[pulse],pulse===sequence.hits.length-1?A.down:0,angle,tag):
        damage(a,b,A.damage,A.force,A.down,angle,tag);
      if(a.act!==A)return;
      if(lands&&A.bench){
         // Commit to a single target. The shove gives one short chance to
         // follow up, never an indefinite stun against armoured bosses.
         if(A.key==='benchPush'&&b.hp&&!major(b)&&!b.act&&!b.down)b.daze=Math.max(b.daze,.44);
         game.fieldDay?.hit(A.key);
       }
       if(lands&&A.key==='staff'&&a.hold&&--a.hold.durability<=0){a.hold=null;fx('break',b,.84);sound('snap',b);}
   }
 }
 function nearby(){
   const a=hero;if(a.hold)return {kind:'throw',text:'投',o:a.hold};
   if(game.gear?.choice&&game.gear.reachable(game.gear.choice))return {kind:'pick',text:'拾',o:game.gear.choice};
   const town=Story.nearby();
   if(town)return town;
   if(game.roam)return null;
   for(const b of enemies){
     if(liftable(b)&&b.down>.13&&dist(a,b)<=2.31&&game.paths.clear(a,b,.08))return {kind:'person',text:'扛',o:{kind:'person',who:b,name:'對手'}};
   }
   let nearest=null,d=1.69;
   for(const o of items)if(!o.gone&&dist(a,o)<d&&(!game.gear||game.gear.reachable(o))){d=dist(a,o);nearest=o;}
   return nearest?{kind:'pick',text:'拾',o:nearest}:null;
 }
 function pick(a,o){
   if(!o||o.gone||o.who&&(!good(o.who)||!o.who.down))return;
   if(game.gear&&(a.hold||(o.who?!enemies.includes(o.who)||!liftable(o.who):!game.gear.reachable(o))))return;
   if(o.who){o.who.gripped=true;o.who.act=null;o.who.pushX=o.who.pushZ=0;}
   else{o.gone=true;o.owner=a;}
   a.hold=o;if(o.who)a.iTime=Math.max(a.iTime,.37);sound(o.who?'grip':o.kind==='cane'?'takeCane':'takeWood',a);fx('glint',a,1.19);
   if(game.gear){game.gear.choice=null;game.toastClock=0;return;}
   if(game.fieldDay&&o.kind==='bench'&&!o.primed){
     notice('長凳在手　近身連按兩次「拳」，也能按「投」',2.54);return;
   }
   notice(o.kind==='cane'?'甘蔗在手，按「拳」橫掃，按「投」擲出':'瞄準對手，按「投」丟出去！',1.92);
 }
 function tickAct(a,dt){
   const A=a.act,t=A.t,key=A.key;
   A.t+=dt;
   if(A.gear&&a.hold!==A.gear&&!A.spent){a.act=null;return;}
   if(A.bench){
     if(a.hold!==A.bench&&!A.spent){a.act=null;return;}
     if(key==='benchPush'&&A.t>=.315&&(A.follow||controls.held('fist'))){
       const b=seek(a,2.24,A.angle),angle=b&&Math.abs(wrap(into(a,b)-A.angle))<1.14?into(a,b):A.angle;
       buildAct(a,'benchSlam',angle);
       return;
     }
   }
   if(A.turnBack){
     // Withdraw on the planted leg, then pivot at the committed bearing.
     // The low arc becomes avoidable well before the foot actually lands.
     const pull=.61*(smooth(.018,.263,A.t)-smooth(.018,.263,t));
     if(pull)move(a,-cos(A.angle)*pull,-sin(A.angle)*pull);
   }
   if(a.team===-1&&A.t<A.hit-(A.lock??.236)&&!['ram','thrust','pounce'].includes(key)&&A.focus&&dist(a,A.focus)>.45){
     A.angle+=clamp(wrap(into(a,A.focus)-A.angle),-dt*3.5,dt*3.5);
   }
   const ram=key==='ram',pounce=key==='pounce',fly=key==='fly'||key==='special'||pounce||key==='twin';
   const start=key==='dodge'?0:pounce?A.hit-.31:fly?.016:ram?A.hit-.054:key==='rush'||key==='storm'?.018:Math.max(0,A.hit-.117);
   const end=key==='pick'?.116:key==='dodge'?.257:key==='storm'?.247:fly?A.total-.087:ram?A.hit+.352:A.hit+.068;
   const finish=pounce?A.hit+.045:end;
   A.remaining=A.step*(1-smooth(start,finish,A.t));
   const m=A.step*(smooth(start,finish,A.t)-smooth(start,finish,t));
   if(m)move(a,cos(A.angle)*m,sin(A.angle)*m);
   a.aim=A.angle;
   if(fly){
     const liftT=pounce?clamp((A.t-start)/.54,0,1):clamp(A.t/(A.total-.04),0,1);
     a.lift=(key==='fly'?.514:key==='twin'?.423:.681)*Math.max(0,sin(liftT*PI));
     if((t===0||Math.floor(t/.071)!==Math.floor(A.t/.071))&&windTrail.length<5&&!game.reduced)windTrail.push(WalkRig.echo(a));
   }
   if(key==='dodge'&&(t===0||Math.floor(t/.055)!==Math.floor(A.t/.055))){
      fx('dust',a,.08,'',-cos(A.angle));if(windTrail.length<5&&!game.reduced)windTrail.push(WalkRig.echo(a));
   }
   if(key==='storm'&&A.t<.634&&Math.floor(t/.063)!==Math.floor(A.t/.063)&&!game.reduced)windTrail.push(WalkRig.echo(a));
   if(key==='quake'&&A.t<A.hit)a.lift=.318*sin(PI*A.t/A.hit);
   // Follow the animated wind-up. A hit is voiced only after range,
   // guarding and dodges have actually been resolved in damage().
   if(A.damage>0){
     const pole=['staff','staffSweep','thrust','caneCut','fanThrust'].includes(key),low=['sweep','scythe','wheel'].includes(key);
     const swish=low?'sweep':pole?'pole':A.super?'slash':A.damage>19?'whip':'swing';
     const lead=swish==='swing'?.054:pole?.064:.081;
     const pass=A.hit-lead;
     if((t<pass||t===0)&&A.t>=pass)sound(swish,a);
     const seq=pulses[key];
     if(seq)for(let j=1;j<seq.at.length;++j){
       const last=j===seq.at.length-1,beat=A.hit+seq.at[j]-(last?.07:.047);
       if(t<beat&&A.t>=beat)sound(last?key==='twin'?'whip':'slash':'swing',a,'',last?.83:.6);
     }
   }
   if(key==='throw'&&a.hold&&t<A.hit-.063&&A.t>=A.hit-.063)
     sound(a.hold.who?'throw':a.hold.kind==='cane'?'pole':'lob',a);
   if(t<A.hit&&A.t>=A.hit){
     // Pay on the first active frame. An interrupted swing cannot be refunded by re-picking.
     if(A.gear)A.gear.durability--;
     if(key==='pick')pick(a,A.o);
     else if(key==='throw')release(a,true,A.angle);
     if(key==='roar'||key==='quake'){
       fx('burst',a,.13,'',1,.41);game.shake=.2;
       if(key==='quake'||A.wave){a.lift=0;fx('shock',a,.05,'',1,.42);sound('quake',a);}
     }
   }
   const endHit=A.hit+(A.wave?.245:ram?.39:pulses[key]?.window||.108);
   if(A.damage&&A.t>=A.hit&&A.t<endHit)targetHit(a,A);
   if(a.act!==A)return;
   if(A.bench&&!A.spent&&key==='benchSlam'&&(A.struck.size||A.t>=endHit)){
     // The bench is spent on contact, even into a block or an empty space.
     A.spent=true;a.hold=null;A.bench.owner=null;A.bench.gone=true;
     fx('break',{x:a.x+cos(A.angle),z:a.z+sin(A.angle),y:a.y},.33);
     sound('snap',a);game.shake=Math.max(game.shake,.105);
   }
   if(A.gear&&!A.spent&&A.t>=endHit)game.gear.spend(a,A);
   if(A.schooled&&A.t>=endHit)Tactics.recover(a,A);
   if(A.t>=A.total){
     a.act=null;a.lift=0;
     if(A.punches&&a.hold===A.o&&!a.hold?.who&&(game.gear||a.hold?.kind==='bench')&&!a.hold.primed&&!game.input){
       command(a,'fist',controls.vector());
       if(A.punches===2&&a.act?.key==='benchPush')a.act.follow=true;
     }
     if(!A.schooled&&(a.team===-1||a===partner))a.rest=(a===partner?.573:a.rage?.21:a.kind==='swift'?.52:.44)+Math.random()*.348;
   }
 }


 function press(k){
   if(game.mode!=='play'||!hero.hp)return;
   if(game.roam){
     if(k==='take'){
       const n=Story.nearby();
       if(n)Story.interact(n);else Book.open('map');
     }else if(k==='ult'||k==='guard')Guide.burst();
     return;
   }
   if(game.gear){
     if(k==='putDown'){game.gear.drop();return;}
     if(k!=='take'&&!(k==='fist'&&game.input?.k==='take'))game.gear.choice=null;
     if(hero.act?.gear&&k==='guard')return;
     if(hero.hold?.who&&k==='fist')return;
   }
   // A quick double-tap can overlap the pickup on a slow touch screen.
   // Queue only a held-item technique, never a grab or an automatic throw.
   if((game.fieldDay||game.gear)&&k==='fist'){
     const picking=hero.act?.key==='pick'?hero.act:null;
     const queued=game.input?.k==='take'&&!hero.hold?game.input:null;
     const obj=picking?.o??(queued?nearby()?.o:null);
     if((picking||queued)&&obj&&!obj.who&&(obj.kind==='bench'||game.gear)&&!obj.primed){
       const owner=picking||queued;
       owner.punches=Math.min(2,(owner.punches||0)+1);return;
     }
   }
   if(hero.act?.key==='benchSlam')return;
   if(hero.act?.key==='benchPush'){
     if(k==='fist'){hero.act.follow=true;return;}
     if(k==='guard')return;
   }
   if(k==='art'){
     if(!Guide.art()){Book.open('arts');return;}
     if(hero.hold){notice(game.gear&&!hero.hold.who?'先放下物件，再出武學招式':'先按「投」放下手中的東西',1.42);return;}
     if(game.artDelay>.01){notice(Guide.art().name+'　再等 '+Math.ceil(game.artDelay)+' 秒',.85);return;}
   }
   game.started=true;
   if(game.phase===0&&game.textTime>0)game.textTime=Math.min(1.05,game.textTime);
   if(k==='take'&&!hero.hold&&!nearby()){
     const o=items.filter(v=>!v.gone).sort((a,b)=>dist(a,hero)-dist(b,hero))[0];
     if(o&&dist(o,hero)<5.8){Story.walk(o,'take');return;}
     if(!game.battle){Story.walkGoal();return;}
     notice(game.gear?'靠近地上亮點按「拾」，也能扛起倒地對手':'靠近板凳或甘蔗可撿起，也能扛起倒地的對手',2.1);
     return;
   }
   if(k==='ult'&&game.special<100){notice('攻擊或格擋累積氣力，氣滿可出絕招',1.82);return;}
   if(k==='guard'){
     hero.charge=0;
     if(hero.act&&hero.act.t>hero.act.hit+.08&&hero.act.key!=='dodge'&&!hero.down&&!hero.act.super)hero.act=null;
   }
   game.input={k,t:k==='take'?.46:.254,vector:controls.vector(),running:hero.motion.speed>2.79};game.auto=false;game.route=[];game.goal=null;
   // E changes meaning with the hand state. A buffered throw must not become
   // a pickup if a hit, broken weapon or a standing opponent changed the target.
   if(game.gear&&k==='take'){
     const n=nearby();
     if(n){game.input.intent=n.kind;game.input.subject=n.o.who||n.o;}
   }
 }
 function command(a,k,v){
   if(a.evade>.04&&k==='guard'&&v.strength>.22)return false;
   const moving=v.strength>.21;
   let d=moving?Math.atan2(v.z,v.x):null;
   const target=seek(a,8.2,d);
   const catchable=target&&dist(a,target)<3.07;
   const heading=d??a.motion.want;
   const aim=target&&!moving?into(a,target):catchable&&(!moving||Math.abs(wrap(into(a,target)-heading))<2.15||dist(a,target)<1.35)?into(a,target):heading;
   if(k==='art'){
     const q=Guide.art();
     if(!q||a.hold||game.artDelay>0)return true;
     const lock=q.key==='rush'&&!moving?Tactics.breakerTarget():null;
     const A=buildAct(a,q.key,lock?into(a,lock):aim);
     if(q.key==='rush'&&(lock||target))A.step=clamp(dist(a,lock||target)-.79,.11,2.04);
     if(q.key==='flurry'&&target)A.step=clamp(dist(a,target)-.88,.05,.89);
     if(q.key==='rush')a.iTime=.19;
     if(q.key==='wheel')a.iTime=.17;
     game.artMax=game.artDelay=q.cd;a.chain=0;
     fx('move',a,1.99,q.name);sound(q.key==='counter'?'stance':'dash',a);
   }else if(k==='take'){
     const n=nearby();
     if(!n)return true;
     const intent=game.input;
     if(intent?.subject&&(intent.intent!==n.kind||intent.subject!==(n.o.who||n.o)))return true;
      if(['shop','talk','visit','local','friend','exit'].includes(n.kind)){Story.interact(n);return true;}
     if(n.kind==='throw')buildAct(a,'throw',target?into(a,target):aim);
     else {
       const obj=n.o.who||n.o, punches=game.input?.punches||0;
       const pickUp=buildAct(a,'pick',into(a,obj));pickUp.o=n.o;
       if((game.fieldDay&&n.o.kind==='bench')||(game.gear&&!n.o.who))pickUp.punches=punches;
       pickUp.step=n.o.who?clamp(dist(a,obj)-.53,0,1.56):0;
     }
   }else if(k==='guard'){
     if(moving){buildAct(a,'dodge',d);a.charge=0;}
     else{a.guard=1;a.charge=0;a.aim=aim;sound('stance',a);}
   }else if(k==='ult'){
     if(game.special>=100){
       if(a.hold)release(a);
       const A=buildAct(a,Dojo.ultimate(),aim);
       if(A.key==='storm'&&target)A.step=clamp(dist(a,target)-.72,.16,2.64);
     }
   }else if(game.gear&&a.hold&&k==='fist'){
     if(!a.hold.who&&!a.hold.primed)buildAct(a,game.gear.attack(a.hold),aim);
   }else if(game.fieldDay&&a.hold?.kind==='bench'&&k==='fist'&&!a.hold.primed){
     buildAct(a,'benchPush',aim);
   }else if(a.hold&&(k==='kick'||a.hold.kind!=='cane')){
     buildAct(a,'throw',target?into(a,target):aim);
   }else if(k==='kick'&&game.road?.tech&&a.evade>.046){
     const close=seek(a,3.65);
     const A=buildAct(a,'scythe',close?into(a,close):aim);
     A.hit=.182;A.total=.61;A.step=close?clamp(dist(a,close)-.843,.165,1.26):.81;
     A.returnKick=true;A.damage=38;A.force=6.07;A.arc=2.89;A.range=1.982;
     a.chain=0;a.evade=0;a.iTime=.151;
     fx('move',a,1.927,'回瀾腿');sound('dash',a);
   }else{
     const quick=seconds-a.comboAt<.755;
     const dashKick=k==='kick'&&(a.evade>.055||moving&&(a.motion.speed>2.79||game.input?.running));
     const name=Dojo.strike(a,k,quick,dashKick);
     a.comboAt=seconds;
     const A=buildAct(a,name,aim);
     if(name==='twin'&&dashKick)A.step=1.93;
     // A slight step closes a short gap without teleporting into range.
     if(catchable&&Math.abs(wrap(into(a,target)-aim))<.31&&!dashKick&&name!=='scythe'){
       A.step=clamp(dist(a,target)-.828,.072,A.step+.374);
     }
   }
   return true;
 }
 function steer(a,x,z,speed,dt,face=true){
   const r=Math.hypot(x,z),n=r>0?speed/r:0;
   const k=1-Math.exp(-dt*(n===0?32:21));
   a.vx=mix(a.vx,x*n,k);a.vz=mix(a.vz,z*n,k);
   if(!n&&Math.hypot(a.vx,a.vz)<.037)a.vx=a.vz=0;
   move(a,a.vx*dt,a.vz*dt);
   if(n&&face)a.aim=Math.atan2(z,x);
 }
 function player(a,dt){
   const v=controls.vector();
   if(v.strength>.03){game.started=true;game.route=[];game.auto=false;game.goal=null;}
   if(game.roam&&game.glide>0){Guide.glide(a,dt);return;}
   if(game.roam&&game.route.length){Guide.follow(a,dt);return;}
   const has=!game.roam&&(game.input?.k||(controls.held('fist')?'fist':controls.held('kick')?'kick':null));
   const atPress=game.input?.vector;
   if(has&&command(a,has,atPress?.strength>.12?atPress:v)){game.input=null;if(a.act||game.mode!=='play')return;}
   // A short tap covers the chosen stance's parry window, even when the
   // finger is already off the screen. Attacking still takes priority.
   if(!game.roam&&(controls.held('guard')||a.guard&&a.charge<Math.max(.176,Dojo.guard().parry))){
     a.charge+=dt;a.guard=1;
     const b=seek(a,4);
     if(b)a.aim=into(a,b);
     steer(a,v.x,v.z,v.strength*1.03,dt,false);return;
   }
   a.guard=0;
   let x=v.x,z=v.z,r=v.strength;
   if(!r&&game.route.length){
     let goal=game.route[0],last=game.route.length===1;
     x=goal.x-a.x;z=goal.z-a.z;
     const len=Math.hypot(x,z);
     const close=game.goal&&last?game.goal.type==='take'?1.04:game.goal.type==='attack'?1.09:['meet','friend','invite','work'].includes(game.goal.type)?1.17:.12:.08;
     if(len<close){
       game.route.shift();
       if(!game.route.length)Story.arrived();
       x=z=r=0;
     }else r=last?clamp(len*2.73,.23,1):1;
   }
   if(!r){
      const b=seek(a,6.81);
      if(b&&dist(a,b)>.29)a.aim=into(a,b);
   }
   const pace=Emporium.shoes()?4.873:4.43;
   const speed=(a.hold?(a.hold.who?2.41:3.39):pace)*r;
   steer(a,x,z,speed,dt);
 }
 function buddy(a,dt){
   const b=seek(a,20);
   if(!b||!game.battle){
     const gap=dist(a,hero);
     if(gap>9.4){
       let x=hero.x-.88,z=hero.z-.41;
       if(!game.paths.free(x,z)){x=hero.x;z=hero.z;}
       place(a,x,z,hero.face);a.travel=[];return;
     }
     if(gap>1.87||a.travel.length&&gap>1.34){
       if(a.seeking<=0){
         a.travel=game.paths.find(a,hero)||[];a.seeking=.351;
       }
       let goal=a.travel[0]||hero;
       if(dist(a,goal)<.16){a.travel.shift();goal=a.travel[0]||hero;}
       steer(a,goal.x-a.x,goal.z-a.z,clamp(gap*1.54,2.85,5.09),dt);
     }else{a.travel=[];steer(a,0,0,0,dt);a.aim=into(a,hero);}
     return;
   }
   const d=dist(a,b),face=into(a,b);
   if(d<1.42&&a.rest<=0){
     buildAct(a,a.chain++%4===2?'kick':'jab',face);return;
   }
   steer(a,b.x-a.x,b.z-a.z,d>1.107?3.37:0,dt);
   a.aim=face;
 }
 // Early skirmishers and novice pole fighters use a simpler pattern.
 function rival(a,b,dt,d,angle,waiting){
   const swift=a.kind==='swift',pole=a.kind==='pole';
   const phase=a.chain%4;
   a.side=a.side||1;
   if(!waiting&&a.rest<=0){
     let key;
     if(swift){
       if(d<1.47)key=phase%2===1?'heel':'punch';
       else if(d<3.57&&d>1.91&&phase!==1)key='pounce';
     }else if(pole){
       if(d<1.46||phase%2===1&&d<1.97)key='staffSweep';
       else if(d<2.78)key='thrust';
     }
     if(key){
       const A=buildAct(a,key,angle);A.focus=b;
       if(key==='ram')A.step=clamp(d-.35,1.52,3.95);
       if(key==='pounce')A.step=clamp(d-.83,.58,2.84);
       if(key==='thrust')A.step=clamp(d-1.75,.08,.78);
       a.side*=-1;a.chain++;return;
     }
   }

   const recover=a.rest>0;
   const gap=waiting?2.67:swift?(recover?2.63:1.08):pole?(recover?2.78:2.22):recover?1.47:1.09;
   const speed=(swift?3.51:pole?2.165:a.rage?3.53:2.87)*(game.round===2?1.1:1);
   const step=clamp((d-gap)*1.76,-.88,1);
   const side=a.side*(waiting?.54:swift?recover?.78:.37:pole?.19:.11);
   const dx=cos(angle)*step-sin(angle)*side,dz=sin(angle)*step+cos(angle)*side;
   steer(a,dx,dz,speed*Math.min(1,Math.hypot(dx,dz)),dt,false);a.aim=angle;
 }

 function brain(a,dt){
   if(!game.started||!game.battle||!hero.hp||a.delay>0){a.aim=into(a,hero);return;}
   let b=seek(a);
   if(!b){a.aim=into(a,hero);return;}
   const d=dist(a,b),angle=into(a,b);
   const waiting=enemies.some(e=>e!==a&&e.act?.damage&&e.act?.focus===b&&e.act.t<e.act.hit+.2);
   if(a.school){Tactics.think(a,b,dt,d,angle,waiting,buildAct,steer);return;}
   const heavy=a.kind==='big',boss=a.kind==='tiger';
   if(a.guard>0){
     a.guard=Math.max(0,a.guard-dt*1.88);a.aim=angle;
     if(!a.guard)a.rest=.083;
     return;
   }
   if(['swift','pole'].includes(a.kind)){rival(a,b,dt,d,angle,waiting);return;}
   const charge=(heavy||boss)&&d>1.96&&d<4.13&&a.rest<=0&&a.chain%3===0;
   if(!waiting&&a.rest<=0&&(d<(boss?1.84:heavy?1.749:1.498)||charge)){
      const k=charge?'ram':boss?(a.chain%3===1?'palm':a.chain%3===2?'smash':'heel'):heavy?'smash':a.chain%3===2?'heel':'punch';
      a.chain++;
      const act=buildAct(a,k,angle);
      act.focus=b;
      if(charge)act.step=clamp(d-.32,1.82,3.86);
      return;
   }
   if(a.think<=0){
     a.think=.22+Math.random()*.26;
     a.side=a.side||((enemies.indexOf(a)%2)?-1:1);
     if(Math.random()<.26)a.side*=-1;
     if(!heavy&&a.rest>.05&&d<1.77&&Math.random()<(boss?.43:.17)){
        a.guard=1;a.vx=a.vz=0;return;
     }
   }
   const speed=(boss?(a.rage?3.384:2.723):heavy?1.874:2.347)*(game.round===2?1.135:1);
   const want=waiting?2.25:a.rest>0?1.46:1.06;
   const step=clamp((d-want)*2.236,-.71,1);
   const slide=(a.side||1)*(waiting?.72:a.rest>0?.50:.04)*smooth(.48,1.53,d);
   const dx=cos(angle)*step-sin(angle)*slide,dz=sin(angle)*step+cos(angle)*slide;
   steer(a,dx,dz,Math.min(1,Math.hypot(dx,dz))*speed,dt);
   if(d<2.12)a.aim=angle;
 }
 function tick(a,dt){
   if(a.gone||a.gripped)return;
   const x=a.x,z=a.z;
   a.modeAge+=dt;
   for(const k of ['iTime','blink','daze','rest','evade','think','seeking','delay'])a[k]=Math.max(0,a[k]-dt);
   a.block=Math.max(0,a.block-dt*5);
   if(a.school)Tactics.update(a,dt);
   if(!small(a.pushX)||!small(a.pushZ)){
     move(a,a.pushX*dt,a.pushZ*dt);
     a.pushX*=Math.exp(-dt*5.79);a.pushZ*=Math.exp(-dt*5.79);
   }
   if(a.down>0){
     a.down=Math.max(0,a.down-dt);a.guard=0;
     a.flat=smooth(.016,.245,a.modeAge)*(a.hp>0||a===partner?clamp(a.down*4.92,0,1):1);
     a.lift=.382*sin(PI*clamp(a.modeAge/.369,0,1));
     if(a.modeAge<.375&&a.modeAge+dt>=.375){sound('land',a);fx('dust',a,.072);}
     if(!a.down){
       if(a===partner){a.hp=Math.ceil(a.max*.51);a.iTime=1.5;say(a,'我還能打！',1.35);}
       else if(!a.hp)a.gone=a!==hero;
       else{a.iTime=.29;a.rest=.27;Tactics.rise(a);}
       a.flat=a.gone?1:0;a.knocked=false;
     }
   }else if(a.daze>0||a.hp<=0){
     a.vx=a.vz=0;a.lift=Math.max(0,a.lift-dt*5);
   }else if(a.act)tickAct(a,dt);
   else{
     a.flat=0;a.lift=Math.max(0,a.lift-dt*5);
     if(a===hero)player(a,dt);else if(a===partner)buddy(a,dt);else brain(a,dt);
   }
   a.combat=game.battle||a.act||a.hold?1:0;
   a.stance=mix(a.stance,a.combat&&!a.down&&!a.daze?1:0,1-Math.exp(-dt*18));
   a.y=heightAt(a.x,a.z);
   const fighting=a.act||a.down>0||a.daze>0||a.guard;
   if(a===hero&&a.act?.key==='dodge')game.dash=a.act.total-a.act.t;
   const dx=a.x-x,dz=a.z-z;
   const gliding=a===hero&&game.glide>0;
   WalkRig.update(a,fighting?0:dx,fighting?0:dz,dt,gliding,a.aim);
   if(gliding)Guide.trail(a,dt,dx,dz);
   if(a.hold?.who){
     const o=a.hold.who;
     o.x=a.x+.13*cos(a.aim);o.z=a.z+.09*sin(a.aim);
     o.y=a.y;o.flat=1;o.lift=1.709+a.lift;o.motion.level=a.motion.level;
     o.motion.age+=dt;
   }
 }
 function separate(){
   const group=[hero,...(game.party?[partner]:[]),...enemies].filter(a=>good(a)&&!a.down&&a.act?.key!=='dodge');
   for(let i=0;i<group.length;i++)for(let j=0;j<i;j++){
     const a=group[i],b=group[j];
     const d=dist(a,b),min=a.team===b.team?.776:.692;
     if(d>=min)continue;
     const k=into(a,b,0),step=(min-d)*.52;
     move(a,-cos(k)*step,-sin(k)*step);move(b,cos(k)*step,sin(k)*step);
   }
 }
 function collect(coins){if(coins){game.coins+=coins;sound('coin');}}
 function collectAll(){collect(drops.reduce((s,c)=>s+c.n,0));drops.length=0;}
 function itemsTick(dt){
   for(let i=drops.length-1;i>=0;i--){
     const a=drops[i];a.t+=dt;
     if(a.t<.455){
       a.x+=dt*a.vx;a.z+=dt*a.vz;a.y=heightAt(a.x,a.z)+.14+.742*(1-a.t/.455)+.588*sin(a.t*PI/.455);
     }else{
       const f=clamp((a.t-.44)**2*dt*144,0,1);
       a.x=mix(a.x,hero.x,f);a.z=mix(a.z,hero.z,f);a.y=mix(a.y,hero.y+.83,f);
       if(dist(a,hero)<.44||a.t>1.26){collect(a.n);drops.splice(i,1);fx('glint',hero,.61);}
     }
   }
   for(let i=shots.length-1;i>=0;i--){
     const a=shots[i],o=a.o,b=o.who;
     a.t+=dt;
     const p=clamp(a.t/a.flight,0,1);
     const x=a.x+a.speed*dt*cos(a.angle),z=a.z+a.speed*dt*sin(a.angle);
     if(game.paths.free(x,z)){a.x=x;a.z=z;}else a.blocked=true;
     a.y=mix(a.from+1.418,heightAt(x,z)+.27,p)+sin(p*PI)*.742;a.spin=p*PI*(b?1.96:2.71);
     if(b){b.x=a.x;b.z=a.z;b.lift=a.y-.17;b.motion.level=0;b.rotation=a.spin;b.motion.age+=dt;}
     for(const foe of enemies){
       if(foe===b||!good(foe)||foe.down>0||dist(a,foe)>.879)continue;
       if(damage(hero,foe,b?37:o.power,8.79,1.39,a.angle,'thrown',b?'collide':'heavy')){a.blocked=true;break;}
     }
     if(a.blocked||p>=1){
       shots.splice(i,1);
       if(b){
         b.rotation=0;b.lift=0;b.y=heightAt(b.x,b.z);b.motion.level=b.y;
         b.gripped=false;b.iTime=0;
         damage(hero,b,21,3.76,.965,a.angle,'thrown','slam');b.flat=1;
       }else{fx('break',a,0,'',cos(a.angle));sound(o.kind==='cane'?'snap':o.kind==='umbrella'?'pole':o.kind,a);}
       fx('dust',a,.138);
     }
   }
 }
 function update(dt){
   game.artDelay=Math.max(0,game.artDelay-dt);
   game.glideWait=Math.max(0,game.glideWait-dt);
   for(const a of [hero,partner,...enemies]){
     if(a===partner&&!game.party&&!Morning.escorting())continue;
     tick(a,dt);
   }
   if(game.input){game.input.t-=dt;if(game.input.t<0)game.input=null;}
   separate();itemsTick(dt);
   game.target=seek(hero,8,null,true);
   game.countdown=Math.max(0,game.countdown-dt);
   if(game.countdown===0)game.combo=0;
   game.dash=Math.max(0,game.dash-dt);
 }
 return {update,press,nearby,fx,collectAll,seek,meter,release,move};
})();
