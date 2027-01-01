'use strict';
// Taipei school pool. Local coordinates use the surface as y=0 and positive
// depth below it. The contest has its own clocks, bodies and contact rules.
const PoolMatch=(()=>{
 const rivals=[
   {name:'蔡清波',style:'短拳快攻',tip:'他愛貼身出拳。等他游近，躍起壓制。',cap:'#e44c37',rim:'#ff9675',suit:'#a3323c',rate:.142,pace:.93},
   {name:'高橋 勇',style:'潛行擒拿',tip:'他常從腳下偷襲。潛下去，先用長踢截住他。',cap:'#7444aa',rim:'#cc95e8',suit:'#4b336c',rate:.115,pace:.99},
   {name:'吳海明',style:'飛身躍踢',tip:'主將愛躍踢。等他起跳就下潛，回頭抓他。',cap:'#228557',rim:'#85dc83',suit:'#15525a',rate:.088,pace:1.075}
 ];
 // Wind-up times in seconds. Only movement and choices vary with skill.
 // The CPU goes through the same move, contact and recovery rules as Ah Chuan.
 const styles=[
   {jab:.13,reply:.079,heavy:.226,returnKick:.232,grab:.16,kick:.15,leap:.08,dive:.29},
   {jab:.113,reply:.074,heavy:.157,returnKick:.123,grab:.68,kick:.84,leap:.14,dive:.49},
   {jab:.093,reply:.064,heavy:.145,returnKick:.095,grab:.34,kick:.8,leap:.71,dive:.85}
 ];
 const home={name:'阿泉',cap:'#e99d19',rim:'#ffec74',suit:'#223e80'};
 const friend={name:'佐藤直也',cap:'#e44c37',rim:'#ff9b74',suit:'#9f3442'};
 const span=400,bed=74,round=45,dt=1/60;
 const limit=(n,l,h)=>Math.max(l,Math.min(h,n));
 function swimmer(i,look,race){
   return {i,look,x:race?0:i?291:109,y:0,face:race||!i?1:-1,vx:0,vy:0,
     hp:100,trail:100,air:100,inv:0,hurt:0,cd:0,gripCD:0,tell:0,wind:0,
     pose:'',anim:0,life:0,cycle:i*3,stroke:0,hits:0,grabs:0,escapes:0,
     glide:0,feint:0,duck:0,soak:0,lastCounter:-3,lastBlow:'',lastSoak:-4,boost:0,dash:0,breathe:0,breaths:0,taps:0,good:0,
     rhythm:0,last:-10,lastHit:-2,chain:0,time:0,wall:0,rip:0};
 }
 function create(event='duel',level=0,seed=31){
   const race=event==='race';
   level=limit(level|0,0,2);
   const visitors=swimmer(1,race?friend:rivals[level],race);
   return {race,level,seed:seed>>>0,a:swimmer(0,home,race),b:visitors,
     t:0,clock:0,phase:'ready',start:0,freeze:0,over:0,result:null,hold:null,
     ai:{next:.12,dx:-1,dy:0,plan:'',dive:false,retreat:0,turn:0},
     events:[],go:0,beat:0,tip:'',until:0};
 }
 function random(m){m.seed=(Math.imul(1664525,m.seed)+1013904223)>>>0;return m.seed/4294967296;}
 function fx(m,kind,p,word='',n=1){m.events.push({kind,x:p.x,y:p.y,i:p.i,face:p.face,word,n});}
 function prompt(m,word,span=1.3){m.tip=word;m.until=m.t+span;}
 function start(m){
   if(m.phase!=='ready')return;
   m.phase='count';m.start=2.4;m.beat=3;fx(m,'tick',m.a);
 }
 function pose(p,move,t){p.pose=move;p.life=p.anim=t;}
 const acting=p=>p.hurt<=0&&p.cd<=0;
 function clocks(p){
   for(const key of ['cd','hurt','inv','anim','gripCD','stroke','wall','wind','tell','breathe','dash','rip','glide','duck','feint'])p[key]=Math.max(0,p[key]-dt);
   p.trail=Math.max(p.hp,p.trail-dt*27);
   if(!p.anim)p.pose='';
 }
 function finish(m,win,reason){
   if(m.result)return;
   m.phase='finish';m.over=.74;m.hold=null;
   // The player can finish first. Continue the other lane with the same
   // cadence and breathing policy, compressing only the wait on screen.
   if(m.race&&m.a.time&&!m.b.time){
     const after={...m,events:[]},other={...m.b};
     while(!other.time&&after.t<round){
       after.t+=dt;clocks(other);raceStep(after,other,{});
     }
     if(other.time){
       m.coast={x:m.b.x,time:other.time,air:other.air};
       m.over=1.19;
     }
   }
   m.result={win,reason,race:m.race,level:m.level,time:m.t,
      seconds:m.a.time,other:m.coast?.time||m.b.time,good:m.a.good,hits:m.a.hits,grabs:m.a.grabs,
      escapes:m.a.escapes,health:Math.ceil(m.a.hp),rival:Math.ceil(m.b.hp)};
   for(const p of [m.a,m.b]){
     p.vx=p.vy=0;p.tell=0;p.dash=p.glide=p.stroke=p.wind=0;
     p.pose='';p.anim=p.hurt=p.inv=0;
   }
   fx(m,win===1?'win':'bell',m.a);
 }
 // A clean stroke travels farther than tapping wildly. Holding the button
 // gives an accessible, slower cadence, and will always finish with breaths.
 function raceStep(m,p,i){
   if(p.time)return;
   const cpu=!!p.i,beat=m.t-p.last;
   const air=cpu?p.air<23:!!i.k;
   if(p.breathe<=0&&air&&p.air<93){
     p.breathe=.54;p.breaths++;p.rhythm=0;p.last=-2;p.vx*=.88;
     fx(m,'breathe',p,'吸氣');pose(p,'breath',.54);
   }
   if(p.breathe>0){
     p.air=Math.min(100,p.air+dt*151);
     p.cycle+=5*dt;
   }else{
     p.air=Math.max(0,p.air-dt*(p.vx>.8?6:1.2));
     const tap=cpu?beat>.38+.042*Math.sin(m.t*2):i.j;
     if((tap||(!cpu&&i.held&&beat>.464))&&beat>.172){
       const clean=beat>=.257&&beat<=.395;
       const short=beat<.257;
       p.stroke=.29;p.last=m.t;p.taps++;
       const power=(cpu?1.83:clean?1.93:short?.72:1.53)*(p.air<4?.26:1);
       if(p.air>4){
         p.air=Math.max(0,p.air-(clean?1.63:short?3.02:2.18));
         if(clean){p.good++;p.rhythm++;p.boost=Math.min(1,p.boost+.162);}
         else{p.rhythm=0;p.boost=Math.min(1,p.boost+(short?.025:.068));}
       }
       p.vx=Math.min(1.98,p.vx*.58+power*.49);
       fx(m,'paddle',p,clean&&p.rhythm%4===0?'好拍！':'',power);
     }
     if(!cpu&&i.l&&p.boost>=.999&&p.air>4){
       p.boost=0;p.dash=1.02;p.vx=2.42;
       fx(m,'surge',p,'衝刺！');
     }
     if(!cpu&&i.l&&p.dash<=0)prompt(m,p.air<5?'先按換氣':'連續划水讓衝刺蓄滿',1);
     p.cycle+=dt*limit(p.vx*7.3,2.1,15);
   }
   p.vx=Math.max(0,p.vx*Math.exp(-1.13*dt));
   if(p.dash>0)p.vx=Math.max(p.vx,2.27);
   if(p.air<5)p.vx=Math.min(p.vx,.47);
   if(!cpu&&p.air<24)prompt(m,'快換氣！',.25);
   // 16 pool units = one metre. Interpolate the touch of the wall so that
   // two finishes within one simulation tick can still be scored accurately.
   const v=p.vx*16;
   if(p.x+v*dt>=span){
     p.time=Math.min(round,m.t-dt+(span-p.x)/Math.max(.0001,v));p.x=span;p.vx=0;
     p.dash=p.breathe=p.stroke=0;p.pose='';p.anim=0;
     fx(m,'splash',p,'觸壁！',1.35);
   }else p.x+=v*dt;
 }
 function race(m,i){
   raceStep(m,m.a,i);raceStep(m,m.b,i);
   if(m.a.time)finish(m,!m.b.time||m.a.time<m.b.time?1:m.a.time===m.b.time?0:-1,'wall');
   else if(m.t>=round)finish(m,-1,'limit');
 }
 function faceAt(a,b){return (b.x-a.x)*a.face>=-4;}
 function reachable(a,b,r,h){return Math.abs(a.x-b.x)<=r&&Math.abs(a.y-b.y)<h;}
 function impact(m,a,b,kind,damage,knock,sink,word){
   if(b.inv>0||b.hp<=0)return false;
   const sign=b.x===a.x?a.face:Math.sign(b.x-a.x);
   if(b.i&&(kind==='jab'||m.level>0)){
     b.lastBlow=kind;
     b.soak=m.t-b.lastSoak<1.13?b.soak+1:1;b.lastSoak=m.t;
     const kickReply=m.level===2&&kind==='kick'&&b.y>3&&m.t>b.lastCounter+1.8;
     if(b.soak>=(m.level===0?3:2)||kickReply){b.soak=0;b.feint=.67;}
   }else b.soak=0;
   b.hp=Math.max(0,b.hp-damage);b.air=Math.max(0,b.air-damage*.58);
   b.vx=sign*knock;b.vy=sink;b.face=-sign;b.wind=b.tell=b.glide=0;
   b.hurt=kind==='jab'?.20:.32;b.inv=b.hurt+.108;b.cd=b.hurt;pose(b,'hit',b.hurt);
   b.y=Math.max(-36,b.y);a.hits++;a.chain=m.t-a.lastHit<1.15?a.chain+1:1;a.lastHit=m.t;
   m.freeze=kind==='jab'?.05:.083;
   fx(m,kind,b,word||('−'+damage),damage*.067);
   if(Math.abs(b.y)<8)fx(m,'splash',b,'',.9);
   return true;
 }
 function catchHold(m,a,b,perch){
   if(m.hold||b.inv||b.hurt||a.hurt||a.gripCD>0)return false;
   a.grabs++;a.gripCD=2.9;a.face=b.x<a.x?-1:1;
   b.face=-a.face;b.tell=0;b.wind=0;
   a.vx=a.vy=b.vx=b.vy=0;
   a.anim=b.anim=0;a.pose=b.pose='';
   m.hold={a,b,perch,t:0,escape:0,used:0,wait:0};
   m.freeze=.046;fx(m,'grip',a,perch?'壓住！':'捉住！');
   if(perch)fx(m,'splash',b,'',1.22);
   return true;
 }
 function release(m,h,escape){
   const {a,b}=h; m.hold=null;
   a.cd=.37;b.cd=.09;b.inv=.39;a.inv=.19;
   if(escape){
     a.hurt=.22;a.vx=-a.face*131;b.vx=a.face*87;b.escapes++;
     fx(m,'evade',b,'脫身！');
   }else{a.vx=-a.face*54;b.vx=a.face*67;}
 }
 function grapple(m,input){
   const h=m.hold,{a,b,perch}=h;
   h.t+=dt;h.wait=Math.max(0,h.wait-dt);
   if(b.i)h.escape+=dt*(1.43+.62*m.level);
   else{
     if(input.j||input.k||input.l)h.escape+=1;
     if(perch&&input.y>.45)h.escape+=dt*6.6;
     if(input.held)h.escape+=dt*.76;
   }
   if(h.escape>=3){release(m,h,true);return;}
   const depth=limit(b.y+dt*(perch?15:7),0,bed);
   b.y=depth;a.y=perch?depth-17:depth;
   b.x=limit(b.x,26,374);a.x=b.x-a.face*(perch?9:20);
   b.air=Math.max(0,b.air-dt*20);
   if(h.t<.15)return;
   const cpu=a.i;
   if((cpu?h.t>1.12-m.level*.115:input.k||input.l||h.t>1.24)){
     m.hold=null;const under=cpu?m.level===1&&a.air>38:input.l;
     a.cd=.54;pose(a,'throw',.31);a.vx=-a.face*66;a.vy=under?-54:0;
     impact(m,a,b,'lob',under?18:16,under?118:239,under?169:-84,under?'沉肩！':'翻摔！');
     return;
   }
   if(!h.wait&&h.used<2&&(cpu?h.t>.32+h.used*.35:input.j||input.held)){
     h.wait=.32;h.used++;a.hits++;b.hp=Math.max(0,b.hp-4);
     pose(a,'jab',.205);pose(b,'hit',.186);fx(m,'jab',b,'−4');m.freeze=.033;
   }
 }
 function pilot(m){
   const b=m.b,a=m.a,s=m.ai,d=a.x-b.x,dx=Math.abs(d),dy=a.y-b.y;
   const ahead=d<0?-1:1,t=m.t,level=m.level,style=styles[level];
   const swim=()=>({x:s.dx,y:s.dy,rush:true});
   function prepare(key,delay,x,y=0){
     // Start the approach before reaching the contact range. Keep the
     // direction fixed through the warning, so a sidestep can beat it.
     s.plan=key;s.dx=x;s.dy=y;b.face=ahead;
     b.tell=Math.max(b.cd,delay);
     return swim();
   }
   if(b.hurt||m.hold){
     s.plan='';s.dx=s.dy=0;s.next=t+dt;b.duck=0;
     return {x:0,y:0};
   }
   if(b.y<0){
     // A leap can become a dive kick, or finish as a pin. Commit to
     // the take-off direction, never reverse in midair to track a dodge.
     if(s.dive&&b.pose==='leap'&&acting(b)&&b.vy>-75&&b.vy<130&&
        d*b.face>=-5&&dx<54&&a.y<22){
       s.dive=false;
       return {x:b.face,y:0,k:true};
     }
     return {x:0,y:0};
   }
   if(b.feint&&(b.air>19||b.y>14)){
     // Slip off the line after a string of hits, then commit to a
     // counter. Neither movement nor attacks inspect player input.
     b.feint=0;b.lastCounter=t;b.duck=b.lastBlow==='kick' ? .154 : .225;
     b.inv=Math.max(b.inv,.23);b.cd=.12;
     s.turn=(b.y<18||b.y<54&&dy>0)&&b.air>20?1:-1;b.vy=s.turn*64;b.vx=ahead*36;
     s.plan='';s.dx=dx<27?0:ahead*.52;s.dy=limit((dy+(b.y<18?16:s.turn*13))*.047,-1,1);s.next=t+.23;
     fx(m,'evade',b,s.turn>0?'下潛！':'上浮！');
     if(dx<51){
       const sweep=level===1&&!b.gripCD&&!a.escapes&&random(m)<.59;
       return prepare(sweep?'l':'k',b.duck,s.dx,s.dy);
     }
   }
   if(b.duck>0)return swim();
   if(s.plan){
     if(b.tell>0||!acting(b))return swim();
     const key=s.plan;s.plan='';
     s.dive=key==='k'&&b.y<=3&&random(m)<style.dive;
     s.next=t+(.085+random(m)*.045);
     const i={x:s.dx,y:s.dy,[key]:true,rush:true};
     s.dx=s.dy=0;
     return i;
   }
   if(t<s.next)return swim();
   s.next=t+b.look.rate*(.72+random(m)*.49);
   const r=random(m),close=dx<27,high=a.y< -6;
   const counter=t-a.lastHit<.37;
   const jab=(counter?style.reply:style.jab)+random(m)*.049;
   const heavy=(counter?style.returnKick:style.heavy)+random(m)*.036;
   const flow=Math.max(0,-ahead*a.vx),room=Math.min(39,flow*.27);
   const canGrab=!b.gripCD&&a.inv<heavy&&b.cd<heavy+.05;
   const top=b.y<=3;
   s.dx=dx<22?0:ahead;s.dy=Math.abs(dy)>12?Math.sign(dy):0;
   if(b.glide&&b.pose==='torpedo')return swim();
   const edge=b.x<36||b.x>364;
   if(edge&&!b.wall&&b.y>5&&b.cd<.18&&dx<108&&Math.abs(dy)<28){
     return prepare('k',heavy,0);
   }
   if(b.air<17+level*4)s.retreat=t+.68;
   if(s.retreat>t&&b.y>3){
     s.dy=-1;s.dx=edge ? .44*ahead : dx<55 ? -ahead : ahead*.54;
     if(b.air>5&&b.cd<.2&&dx<48&&dy<20&&dy> -25&&level){
       return prepare('k',heavy,0,-.54);
     }
     return swim();
   }
   if(high&&dx<96&&b.y<23&&b.air>27&&r<.36+.26*level){
     s.dy=1;s.dx=dx>45?ahead*.58:0;
     return swim();
   }
   // Takahashi attacks from below the lead arm. Use fewer holds when
   // the player has broken free and can turn the throw against him.
   const sneak=level===1&&a.y<10&&b.air>38;
   if(sneak&&dx>41){
     s.dy=b.y<21?1:b.y>30?-.64:0;
     if(dy< -21&&dy> -35&&dx<54+room*.73&&b.cd<.17){
       if(canGrab&&dx<32+room*.55&&r<.68/(1+a.escapes))return prepare('l',heavy,ahead,-.24);
       return prepare('k',heavy,ahead,-.62);
     }
   }
   // Ready the next blow during recovery. A warning may overlap the
   // previous cooldown, but no move can fire before the normal recovery.
   if(b.cd>heavy+.02||b.cd>.14&&level>0&&t-b.lastHit<.29){
     if(b.y>10&&b.air<54)s.dy=-1;
     if(level>0&&dx<49&&b.x>45&&b.x<355&&t-b.lastHit<.38){
       s.dx=-ahead*.96;
       s.dy=b.y>29?-1:.94;
     }
     return swim();
   }
   if(top&&a.y>=-5&&a.y<16&&dx>50+room&&dx<113+room&&r<style.leap)
     return prepare('k',heavy,ahead*.32);
   if(dx>63+room)return swim();
   if(Math.abs(dy)>27&&!(dy<0&&dy> -36&&dx<26&&canGrab)){
     if(close)s.dx=0;
     return swim();
   }
   const align=Math.abs(dy)>14?Math.sign(dy)*.48:0;
   if(!top&&counter&&level>0&&dx<45&&Math.abs(dy)<24&&b.lastBlow==='kick')
     return prepare('k',heavy,close?0:ahead,align);
   if(canGrab&&dx<40+room*.53&&(r<style.grab/(1+a.escapes*1.25)||dy< -25&&dx<26))
     return prepare('l',heavy,close?0:ahead,align);
   if(!top&&dx<55+room&&(!counter||level===0||dy< -13||r<.44)&&(r<style.kick||dx>44&&level>0||dy< -17))
     return prepare('k',heavy,close?0:ahead,align);
   if(dx<51+room&&Math.abs(dy)<26)
     return prepare('j',jab,close?0:ahead,align);
   if(top&&a.y<11&&level===2&&dx>=43&&r<.61)
     return prepare('k',heavy,ahead*.33);
   return swim();
 }
 function action(m,a,b,i){
   if(!acting(a)||a.tell>0)return;
   const nearby=reachable(a,b,42,27);
   if(nearby||!i.x)a.face=b.x<a.x?-1:1;
   if(i.l&&a.y>=0){
     if(a.gripCD>0){if(a.i===0)prompt(m,'稍等一下再擒拿',.66);return;}
     if(reachable(a,b,34,25)||a.y>=12&&a.y>b.y&&a.y-b.y<40&&Math.abs(a.x-b.x)<24){
       if(catchHold(m,a,b,false))return;
     }
     a.cd=.37;pose(a,'reach',.24);a.vx=a.face*85;
     if(!a.i)prompt(m,'貼到對手身邊再抓',.72);
   }else if(i.k){
     if(a.y>=0&&a.y<=3){
       const face=i.x?Math.sign(i.x):a.face;
       a.face=face;a.vx=face*limit(Math.abs(b.x-a.x)*1.23+27,54,149);
       a.vy=-197;a.y=-.1;a.cd=.17;a.glide=.77;pose(a,'leap',.72);
       fx(m,'splash',a,'',1.42);
     }else if(a.y<0){
       a.vy=Math.max(117,a.vy);a.cd=.48;a.glide=.49;pose(a,'fly',.43);
       a.vx=a.face*150;fx(m,'swish',a);
     }else if((a.x<36||a.x>364)&&!a.wall){
       a.face=a.x<36?1:-1;a.vx=a.face*270;a.vy=-27;a.glide=.5;a.wall=1.4;
       a.cd=.76;pose(a,'torpedo',.48);fx(m,'surge',a,'蹬壁！');
     }else{
       a.cd=.63;a.vx=a.face*83;pose(a,'kick',.37);a.wind=.101;fx(m,'swish',a);
     }
   }else if((i.j||i.held)&&a.y>=0){
     if(nearby){
       a.cd=i.j?.405:.65;pose(a,'jab',.28);a.wind=.067;a.vx=43*a.face;
     }else if(a.stroke<.043){
       a.stroke=i.j?.255:.38;
       if(!i.x&&!i.y)a.face=b.x<a.x?-1:1;
       a.vx+=i.x?i.x*31:!i.y?a.face*39:0;a.vy+=(i.y||0)*31;
       if(a.y<4)fx(m,'paddle',a,'',.66);
     }
   }
 }
 function drift(m,p,o,i){
   const air=p.y<0,from=p.y,depth=p.y>=5,stunned=!!p.hurt;
   if(air){
     p.vy+=dt*560;
     p.vx*=.996;
   }else if(stunned){
     p.vx*=.971;p.vy*=.967;
   }else if(p.glide&&p.pose==='torpedo'){
     p.vx*=.991;p.vy*=.95;
   }else{
     let x=i.x||0,y=i.y||0;
     const rush=i.rush||i.held||p.stroke>.036;
     const speed=(rush?114:73)*(p.i?p.look.pace:1);
     if(p.tell){x*=.74;y*=.74;}
     if(!x&&!y&&!i.rush&&rush&&!reachable(p,o,35,24))x=p.face;
     if(x&&(!p.anim||p.pose==='breath')&&Math.abs(p.x-o.x)>34)p.face=Math.sign(x);
     if(!x&&!p.anim)p.face=o.x<p.x?-1:1;
     if(p.air<=0){y=-1;x*=.56;}
     p.vx+=(x*speed-p.vx)*Math.min(.32,dt*(x?9:6));
     const wanted=y*speed*.82-(y?0:p.y>0?13:0);
     p.vy+=(wanted-p.vy)*Math.min(.32,dt*8);
     if(y>0&&p.y===0)p.vy=Math.max(38,p.vy);
     if(p.y>0&&rush&&y===0&&Math.abs(p.y-o.y)>20&&!x)p.vy+=Math.sign(o.y-p.y)*4;
   }
   p.x=limit(p.x+p.vx*dt,15,span-15);
   p.y=Math.min(bed,p.y+p.vy*dt);
   if(p.y===bed&&p.vy>0)p.vy=0;
   if((p.x===15&&p.vx<0)||(p.x===span-15&&p.vx>0))p.vx=0;
   if(from>=0&&p.y<0){p.y=0;p.vy=0;}
   if(air&&p.y>=0){
     if(p.pose==='leap'&&!p.hurt&&Math.abs(p.x-o.x)<24&&o.y>=0&&o.y<16&&catchHold(m,p,o,true)){
       p.y=-14;return;
     }
     const steep=p.pose==='fly';p.glide=0;p.vx*=.49;p.vy=steep?108:0;p.y=steep?4:0;
     p.cd=Math.max(p.cd,.21);fx(m,'splash',p,'',steep?1.56:1.13);
     if(steep&&reachable(p,o,32,30))impact(m,p,o,'kick',17,146,139,'躍踢！');
     if(!p.hurt){p.anim=0;p.pose='';}
   }else if(depth&&p.y<5&&p.vy<0&&p.rip<=0){
     fx(m,'breathe',p,'',.87);p.rip=.6;
   }else if(from<=4&&p.y>4&&p.rip===0){fx(m,'splash',p,'',.55);p.rip=.54;}
   p.cycle+=dt*(Math.abs(p.vx)>.5?4+Math.min(13,Math.abs(p.vx)*.078):3);
   if(p.y<3&&Math.abs(p.vx)>49&&!p.rip){fx(m,'paddle',p,'',.46);p.rip=.31;}
 }
 function contact(m,p,q,prior){
   if(p.hurt||p.tell||m.hold)return;
   if(p.wind===0&&prior>0&&(p.pose==='jab'||p.pose==='kick')){
     const punch=p.pose==='jab';
     if(reachable(p,q,punch?39:49,punch?23:26)&&faceAt(p,q)){
       impact(m,p,q,punch?'jab':'kick',punch?7:14,punch?99:172,punch?31:67,'');
     }else if(punch)fx(m,'swish',p);
   }else if(p.glide&&p.pose==='torpedo'&&reachable(p,q,39,21)&&faceAt(p,q)){
     if(impact(m,p,q,'kick',17,205,38,'蹬壁！')){p.glide=0;p.vx*=.18;}
   }else if(p.glide&&p.pose==='fly'&&reachable(p,q,29,24)&&faceAt(p,q)){
     if(impact(m,p,q,'kick',17,163,154,'躍踢！'))p.glide=0;
   }
 }
 function lungs(m,p){
   if(p.y>3){
     const before=p.air;
     p.air=Math.max(0,p.air-dt*(p.glide?17:10.4));
     if(before>=24&&p.air<24&&!p.i)fx(m,'low',p,'上浮！');
     if(!p.air){p.hp=Math.max(0,p.hp-13*dt);if(!p.i)prompt(m,'往上游，回到水面換氣！',.38);}
   }else p.air=Math.min(100,p.air+dt*45);
 }
 function duel(m,input,pw,qw){
   const p=m.a,q=m.b,cpu=pilot(m);
   if(!m.hold){
     // Let either swimmer take the initiative. A telegraphed attack can
     // be interrupted, and both bodies get the same distance checks.
     action(m,p,q,input);
     if(!m.hold)action(m,q,p,cpu);
   }
   if(m.hold)grapple(m,input);
   else{
     drift(m,p,q,input);if(!m.hold)drift(m,q,p,cpu);
     contact(m,p,q,pw);contact(m,q,p,qw);
     if(!m.hold&&p.y>=0&&q.y>=0&&reachable(p,q,20,17)){
       const dir=q.x<p.x?-1:1,off=(20-Math.abs(p.x-q.x))*.5;
       p.x=limit(p.x-dir*off,15,385);q.x=limit(q.x+dir*off,15,385);
     }
   }
   lungs(m,p);lungs(m,q);
   if(!p.hp||!q.hp||m.t>=round){
     const delta=Math.ceil(p.hp)-Math.ceil(q.hp);
     finish(m,Math.sign(delta),p.hp&&q.hp?'time':'down');
   }
 }
 function update(m,i){
   m.clock+=dt;
   if(m.phase==='ready'||m.phase==='done')return;
   if(m.phase==='finish'){
     m.over-=dt;
     if(m.coast&&!m.b.time){
       const weight=limit((1.19-m.over)/.91,0,1);
       m.b.x=m.coast.x+(span-m.coast.x)*weight;m.b.cycle+=dt*23;
       if(weight===1){m.b.time=m.coast.time;m.b.air=m.coast.air;fx(m,'splash',m.b,'',1.21);}
     }
     if(!m.race){
       for(const p of [m.a,m.b]){
         p.y*=.864;p.x+=((p.i?294:106)-p.x)*.077;
       }
     }
     if(m.over<=0){
       m.phase='done';
       if(!m.race){m.a.y=m.b.y=0;m.a.face=1;m.b.face=-1;}
     }
     return;
   }
   if(m.phase==='count'){
     m.start=Math.max(0,m.start-dt);const next=Math.ceil(m.start/.8);
     if(next!==m.beat){m.beat=next;fx(m,next?'tick':'go',m.a);}
     if(!next){m.phase='live';m.go=.47;if(m.race){m.a.vx=m.b.vx=1.18;}}
     return;
   }
   if(m.freeze>0){m.freeze=Math.max(0,m.freeze-dt);return;}
   m.t=Math.min(round,m.t+dt);m.go=Math.max(0,m.go-dt);
   const pw=m.a.wind,qw=m.b.wind;
   clocks(m.a);clocks(m.b);
   if(m.race)race(m,i);
   else duel(m,i,pw,qw);
 }
 return {create,start,update,rivals,home,friend,dt,span,bed,round};
})();
