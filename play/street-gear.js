'use strict';
// Encounter-only inventory. Scene furniture, quest objects and the cast never enter this list.
const StreetGear=(()=>{
 const spec={
   bench:['長凳',39,'benchPush',1],cane:['甘蔗',30,'caneCut',3],
   umbrella:['油紙傘',23,'fanThrust',1],crate:['木箱',34,'boxSmash',1]
 };
 const gear={pose,put,spend,reachable,choose,drop,hint,choice:null,
   attack:o=>spec[o.kind][2],moves:{caneCut:true,fanThrust:true,boxSmash:true}};
 const temple=[['bench',-1.05,30.93,-.18],['cane',-2.93,30.90,.21],
               ['umbrella',-1.01,28.39,-.29],['crate',-3.07,28.76,.21]];
 // Only loose items inside this bout's walkable boundary. Keep the existing
 // distribution in the park, West Street and outlying wards, adding the parasol.
 const parasols=[null,[-1.38,30.13],[-1.25,29.55],[-2.03,32.53],[-.56,29.48],[-1.31,30.14]];
 function enter(stock){
   const [left,right,far,near]=game.fence;
   const spawn=([kind,x,z,yaw=.13])=>{
     if(!spec[kind]||x<left||x>right||z<far||z>near||!game.paths.free(x,z))return;
     const [name,power,,durability]=spec[kind];
     items.push({kind,name,power,durability,x,y:heightAt(x,z),z,yaw,owner:null,gone:false});
   };
   items.length=0;
   if(!game.zone&&[0,7,8].includes(game.phase))temple.forEach(spawn);
   else{
     stock.forEach(spawn);
     const extra=game.zone?parasols[game.zone]:game.phase===3?[-1.53,38.62]:[-21.35,30.15];
     if(extra)spawn(['umbrella',...extra,-.25]);
   }
   game.gear=gear;gear.choice=null;hero.gearGrip=pose;
 }
 function leave(){
   if(!game.gear)return;
   // Cancel pickups, follow-ups and projectiles before cast replacement or a story close-up.
   if(hero.hold?.who)Brawl.release(hero);
   for(const s of shots)if(s.o.who)s.o.who.gripped=false;
   for(const o of items)o.owner=null;
   hero.act=hero.hold=hero.gearGrip=null;
   game.input=game.gear=gear.choice=null;
   hero.lift=hero.guard=hero.chain=0;
   items.length=shots.length=0;
   byId('putDown').hidden=true;
 }
 function reachable(o){
   return items.includes(o)&&!o.gone&&!o.owner&&dist(hero,o)<1.69&&game.paths.clear(hero,o,.08);
 }
 function ready(){return game.mode==='play'&&hero.hp>0&&!hero.daze&&!hero.down&&!hero.act&&!game.finish;}
 function choose(i){
   const o=items[i];
   if(!ready()||hero.hold||!o||o.gone||o.owner)return;
   Story.stop();gear.choice=o;
   if(reachable(o))Brawl.press('take');
   else Story.walk(o,'take');
 }
 function drop(){
   if(!ready()||!hero.hold||hero.hold.who)return;
   Story.stop();Brawl.release(hero);game.toastClock=0;
 }
 function hint(n){
   const A=hero.act,o=hero.hold;
   if(A?.key==='benchPush')return A.follow?'長凳　接下砸':'再按「拳」接下砸';
   if(A?.key==='benchSlam')return A.spent?'長凳脫手，收招中':'長凳下砸';
   if(A?.gear){
     if(A.spent&&!o)return '收招中，留意身後';
     if(A.key==='fanThrust')return A.t<.32?'傘尖直刺':'開傘推開對手';
     if(A.key==='boxSmash')return A.t<.36?'舉箱蓄力':'木箱重砸';
   }
   if(A?.key==='throw'||game.finish)return '';
   if(o?.who)return layout.touch?'扛起對手　按「投」摔出':'扛起對手　按 E 摔出';
   if(o){
     if(o.primed)return layout.touch?'長凳已推過，按「投」或「放」':'長凳已推過，E 投出或 X 放下';
     if(o.kind==='cane'&&A?.gear)return '甘蔗橫掃';
     const fist=layout.touch?'「拳」':' J ';
     const how=o.kind==='bench'?'連按兩次'+fist+'推砸':
       o.kind==='cane'?fist+'橫掃，剩 '+o.durability+' 次':
       o.kind==='umbrella'?fist+'刺出再開傘':fist+'舉高重砸';
     return o.name+'　'+how;
   }
   if(n?.kind==='pick'&&!game.started)return layout.touch?'點地上物件，拿起後按拳或投':'點物件或 E 拾取　J 打　E 投　X 放下';
   if(game.goal?.type==='take'&&gear.choice)return '走近'+gear.choice.name+'　拖曳可中止';
   return '';
 }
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
 // A dropped object becomes ordinary, stationary level geometry immediately.
 // There is no hero reference in the ground draw path or any camera callback.
 function put(a,o){
   o.owner=null;
   if(!o.durability){o.gone=true;return;}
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
   gear.choice=o;
   if(a.daze||a.down)notice(o.name+'掉了，靠近按「拾」',1.14);
 }
 function spend(a,A){
   A.spent=true;
   const o=A.gear;
   if(a.hold!==o||o.durability>0)return;
   a.hold=null;o.gone=true;o.owner=null;
   const pos={x:a.x+cos(A.angle)*.92,y:a.y,z:a.z+sin(A.angle)*.92};
   Brawl.fx('break',pos,.38);
   sound(o.kind==='crate'?'crate':'snap',a);
   if(o.kind==='crate')game.shake=Math.max(.154,game.shake);
 }

 return {enter,leave};
})();
