'use strict';
// The clock belongs to the active save, never to the phone. Gregorian days
// are counted in Taipei civil time, with UTC used only for calendar arithmetic.
const Almanac=(()=>{
 const origin=Date.UTC(1936,5,17),length=1440;
 const weekdays='日一二三四五六';
 const pad=n=>String(n).padStart(2,'0');
 const periods=[[0,'深夜'],[300,'清晨'],[420,'早上'],[600,'上午'],[720,'午間'],[810,'午後'],[1020,'黃昏'],[1140,'夜晚'],[1320,'深夜']];
 const moments=[[360,'晨起'],[480,'上課'],[600,'開店'],[750,'午休'],[930,'放學'],[1080,'黃昏'],[1155,'夜市'],[1350,'深夜']];
 const show=t=>pad(Math.floor(t%1440/60))+':'+pad(Math.floor(t%60));
 const now=()=>Math.floor(game.daily?.time??930),day=(t=now())=>Math.floor(t/length);
 const min=(t=now())=>t%length;
 const weekday=(d=day())=>(3+d)%7;
 const sun=(d=day())=>weekday(d)===0;
 const period=(t=now())=>periods.filter(p=>p[0]<=min(t)).at(-1)[1];
 const date=(t=now(),full=false)=>{
   const d=new Date(origin+86400000*day(t)),y=d.getUTCFullYear();
   return (full?(y===1936?'昭和十一年':y+'年')+'　':'')+(d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日（'+weekdays[weekday(day(t))]+'）';
 };
 const year=()=>new Date(origin+86400000*day()).getUTCFullYear();
 const school=(t=now())=>!sun(day(t))&&min(t)>=420&&min(t)<1020;
 const classTime=(t=now())=>school(t)&&min(t)>=480&&min(t)<720;
 const shop=(t=now())=>min(t)>=600&&min(t)<1200;
 const openAt=(z,t=now())=>z===6?school(t):z===7?shop(t):true;
 function next(m,schoolday=false,from=now()){
   let d=day(from)+(m<=min(from)?1:0);
   if(schoolday&&sun(d))d++;
   return d*length+m;
 }
 function relative(t){
   const diff=day(t)-day();
   return (diff===0?'今天':diff===1?'明天':diff===2?'後天':date(t))+' '+show(t);
 }
 const nextOpen=z=>z===6?next(480,true):next(600);
 const hours=z=>z===6?'週一至週六 07:00–17:00　課堂 08:00–12:00':'每日 10:00–20:00';
 const outside=z=>z===6?(sun()?'今天星期日，學校放假。':min()<420?'還沒開校門。':'校舍已經鎖門了。'):'鐵柵拉下來了。菊元十點開門，晚上八點打烊。';
 function light(){
   const m=(game.daily?.time??930)%length;
   game.evening=1-smooth(272,404,m)+smooth(1023,1174,m);
   game.sunrise=smooth(254,331,m)*(1-smooth(331,453,m));
   game.sunset=smooth(972,1086,m)*(1-smooth(1086,1174,m));
   game.dial=m/length;
 }
 const count=(v,max=10000000)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0;
 const last=(v,d)=>Number.isSafeInteger(v)&&v>=0&&v<=d?v:-1;
 function restore(save,step){
   // Preserve the light of old checkpoints that predate civil time.
   const fallback=['meet','stand','chase','back'].includes(step)?1155:
      ['gate','duel','judge','ended'].includes(step)?2520:
      ['ferry','dock','seal','spar','tea','union','press'].includes(step)?1980:930;
   const time=Number.isFinite(save?.time)&&save.time>=0&&save.time<=52596000?save.time:fallback;
   const d=day(time),s=save||{};
   game.daily={time,studies:LessonLab.restore(s.studies),lesson:count(s.lesson,7),schoolDays:count(s.schoolDays),lastClass:last(s.lastClass,d),
     map:count(s.map,6),errandDay:last(s.errandDay,d),strokes:count(s.strokes),best:count(s.best),practice:last(s.practice,d),
     poolBest:count(s.poolBest,4500),poolWins:count(s.poolWins,7),
     bags:count(s.bags,127),floors:count(s.floors,255),ate:last(s.ate,d),radio:count(s.radio,3),
     // Earlier west-side purchases keep their old names. The curry never changed.
     parcels:count(s.parcels,127),vintage:count(s.vintage??s.bags,127)&count(s.bags,127)&~(1<<4),
     gift:count(s.gift,3),met:count(s.met,63),uniform:s.uniform!==false,
     pace:[0,1,2].includes(s.pace)?s.pace:1};
   // Before separate commissions, passing class could advance Wenhuo's map
   // without an entry in the puzzle book. Credit that leg without a second payout.
   const state=game.daily,b=state.studies;
   if(state.map>=2&&!b.done.includes('return')&&b.jobs.map?.id!=='return')b.done.push('return');
   if(b.done.includes('return'))state.map=Math.max(2,state.map);
   light();
 }
 const snapshot=()=>({...game.daily});
 function advance(t,force=false){
   const s=game.daily;if(!s||!Number.isFinite(t)||t<s.time)return;
   const old=now();s.time=t;light();
   if(force||now()!==old){
     Routines.sync(force);
     if(!force&&game.zone===6&&!sun()&&[480,720,930].includes(min()))sound('bell');
     if(game.mode==='play'&&game.started&&!game.battle&&!game.race&&!game.auto&&game.roam){
       if(!force&&min()===480&&!sun())notice('北二中打鐘了。點時鐘可以去上課。',3.5);
       if(!force&&min()===600&&game.zone===7)notice('菊元開店了，流籠開始載客。',3.6);
       if(!force&&min()===1140)notice('入夜了。點時鐘可查街坊去向，或等到清晨。',3.6);
       if(!force&&min()===0)notice(date()+'　換日',2.8);
     }
   }
 }
 // Dialogues, reading, combat, races and switching tabs must not consume a day.
 function tick(dt){
   if(game.goal&&(game.goal.visit||game.goal.request||game.goal.type==='meet'&&Routines.listed(game.goal.point?.local)))return;
   if(!game.started||game.battle||game.race||game.pause||document.hidden||!game.daily?.pace||
      (game.mode!=='play'&&game.mode!=='interior')||game.phase>=8||game.finish>0||!hero.hp)return;
   advance(game.daily.time+dt*(game.daily.pace===2?2:1));
 }
 function set(t,save=true){
   if(!Number.isFinite(t)||t<now())return;
   advance(Math.max(game.daily.time,t),true);
   if(save)Story.save();
   dirty=true;hud();
 }
 function beat(s){
   // Appointments are forward-only. Arriving late moves the appointment,
   // never the player's inventory, history, or day, back in time.
   if(s==='meet'&&(min()<1080||min()>=1170))set(next(1095),false);
   if(s==='stand'||s==='chase'){
     if(min()<1155||min()>=1215)set(next(1155),false);
   }
   if(s==='ferry')set(next(540),false);
   if(s==='gate'&&(min()<1030||min()>=1140))set(next(1065),false);
 }
 let stamp='';
 function hud(){
   const el=byId('dayClock');
   if(!el||!game.daily)return;
   const hide=!Guide.safe()||!!game.race||game.phase>=8;
   el.hidden=hide;if(hide)return;
   const key=now()+':'+game.daily.pace;
   if(key===stamp)return;
   stamp=key;
   el.classList.toggle('night',game.evening>.72);
   el.querySelector('b').textContent=show(now());
   el.querySelector('span').textContent=game.daily.pace?period():'停時';
   el.setAttribute('aria-label',date()+' '+period()+' '+show(now())+'，調時間、看課表與街坊作息');
 }
 return {restore,snapshot,light,tick,beat,hud,now,day,min,show,period,date,year,sun,school,classTime,shop,openAt,
   next,relative,nextOpen,hours,outside,moments,set};
})();
