'use strict';
// Client work has its own progression. Replaying a solved board never calls settle().
const Requests=(()=>{
 const L=LessonLab,A=Almanac,C=Classroom,{groups}=L;
 const {shell,heading,bind,tag,showGroup}=C;
 const daily=()=>game.daily,book=()=>daily().studies;
 const keys=Object.keys(groups),people=k=>Portraits.index[groups[k].who].name;
 const short=k=>({map:'文火',tea:'阿滿',pool:'直也',museum:'寫生',shop:'千代',radio:'春子',river:'阿福'})[k];
 const local=room=>keys.find(k=>groups[k].room===room);
 const inside=()=>Interiors.active();
 const home=()=>{if(inside())Interiors.showRoom();else {Interface.close();game.quiet=false;refreshTime();}};
 const inRoom=room=>inside()&&Interiors.snapshot().room===room;
 const hint=['找文火看阿嬤的草圖','陪文火試印回程圖','認一樓的店徽','搭流籠上四樓','在四樓挑對布樣','回教室交圖','阿嬤自己買到了布'];
 const errand=k=>k==='map'&&daily().map>=2&&daily().map<6&&book().jobs.map?.id!=='return';
 const active=k=>L.current(book(),k);
 const count=k=>L.forGroup(k).filter(q=>book().done.includes(q.id)).length;
 const progress=k=>count(k)+' / '+L.forGroup(k).length;
 const route=k=>{
   const g=groups[k],m=daily().map;
   if(errand(k)&&m<5)return {zone:7,room:m===4?'k4':'k1',place:m===4?'菊元四樓':'菊元一樓',time:A.shop()?0:A.next(600)};
   const {zone,room,place,who}=g;
   let time=0;
   if(!g.note){
     // Real class breaks, Sundays and the operator's lunch all come from the city schedule.
     const tomorrow=k==='map'&&m===5&&daily().errandDay===A.day();
     search:for(let d=A.day()+Number(tomorrow);d<=A.day()+7;d++){
       for(const [begin,end,z,,,,where=''] of Routines.plan(who,d)){
         if(z!==zone||where!==room)continue;
         const from=1440*d+begin,to=1440*d+end;
         if(to<=A.now()||!A.openAt(zone,from))continue;
         time=from>A.now()?from:0;break search;
       }
     }
   }
   return {zone,room,place,time};
 };
 function state(k){
   const q=active(k);
   if(errand(k))return hint[daily().map];
   if(!q)return '已結案';
   return (L.draftFor(book(),q)?'續解・':'')+q.title;
 }
 function board(back=home,focus=''){
   if(inside())Interiors.pause();
   const header=heading('臺北市　／　'+A.date()+'　'+A.show(A.now()),'街坊委託　已解 '+book().done.length+' / '+L.requests.length,tag('activityClose','返回'));
   const card=(k)=>{
     const g=groups[k],r=route(k),completed=!active(k)&&!errand(k);
     return '<button type="button" data-chain="'+k+'" class="'+(completed?'finished ':'')+(focus===k?'nearby':'')+'">'+
       Portraits.art(g.who,'rqPortrait')+'<span><b>'+g.title+'</b><small>'+r.place+'・'+state(k)+'</small></span><em>'+progress(k)+'</em></button>';
   };
   const body='<main class="rqCards">'+keys.map(card).join('')+
     '<button type="button" id="requestBook"><i>簿</i><span><b>委託謎題簿</b><small>重看推演與已解的題目</small></span><em>›</em></button></main>';
   showGroup(shell(header,body,'<strong>自由接案</strong><span>點開看地點與時段。解委託不占上課次數。</span>','dkRequest rqBoard'));
   Portraits.paint('painter');
   bind('activityClose',back);
   bind('requestBook',()=>C.album(()=>board(back,focus),-1,true));
   for(const b of document.querySelectorAll('[data-chain]'))b.onclick=()=>detail(b.dataset.chain,()=>board(back,b.dataset.chain));
 }
 const mapInstructions=[
   '阿嬤到菊元買布，卻看不懂門口的招牌。文火想畫一張她拿在手裡就能走的圖，去程畫好了，還缺回程。',
   '文火攤開菊元的草圖。去程的圖畫好了，現在要在另一面印上從布櫃回到店門的走法。',
   '紙上有了去程和回程。接下來去菊元一樓找千代，認一認店徽，好讓阿嬤找得到門。',
   '店徽已畫好。請從菊元一樓搭流籠去四樓，沿途記下阿嬤認得出的記號。',
   '四樓有好幾種花布。到布料櫃選出阿嬤要的那一塊，文火就能把花樣補在圖上。',
   '三個記號都畫齊了。回教室找文火，按阿嬤從街口走到布櫃的順序，把三張圖排好。'
 ];
 function detail(k,back=home,receipt=null){
   if(inside())Interiors.pause();
   const g=groups[k],r=route(k),q=active(k),set=L.forGroup(k);
   const follow=errand(k),closed=!q&&!follow,here=present(k,r);
   const title=receipt?receipt.title:follow?hint[daily().map]:q?q.title:g.title;
   const line=receipt?receipt.after:k==='map'&&(daily().map<2||follow)?mapInstructions[daily().map]:q?q.line:set.at(-1).after;
   const caption=receipt?(closed?'結案':'已辦妥'):closed?'已結案':g.note||'委託人';
   const head=heading('街坊委託　／　'+g.title+'　'+progress(k),title,tag('activityClose','返回'));
   const next=closed?'這件委託已經辦妥。可到謎題簿重玩。':(receipt?'接著要做的事　':'')+state(k);
   const where=r.place+(r.time?'　'+A.relative(r.time):here?'　就在這裡':'　現在可去');
   const place=closed?g.place:where;
   const body='<main class="rqLetter">'+
     '<aside>'+Portraits.art(g.who,'rqClient')+'<b>'+people(k)+'</b><small>'+caption+'</small></aside>'+
     '<section><small>'+place+'</small><p>'+line+'</p><div class="rqSteps">'+set.map((s,i)=>'<span class="'+(book().done.includes(s.id)?'done':s===q&&!follow?'now':'')+'">'+(book().done.includes(s.id)?'✓ ':i+1+' ')+s.action+'</span>').join('')+'</div></section></main>';
   const label=closed?'看謎題簿':r.time?'等到'+A.relative(r.time):!here?'前往'+r.place:follow?'繼續交圖':L.draftFor(book(),q)?'接著解':q.action;
   const footer=tag('rqAll','全部委託')+'<span>'+next+'</span>'+tag('rqGo',label,'dkGo');
   showGroup(shell(head,body,footer,'dkRequest rqDetail'));
   Portraits.paint(g.who);bind('activityClose',back);
   bind('rqAll',()=>board(home,k));
   bind('rqGo',()=>{
     if(closed){C.album(()=>detail(k,back,receipt),keys.indexOf(k),true);return;}
     depart(k,back);
   });
 }
 function present(k,r){
   if(game.zone!==r.zone||r.time)return false;
   if(r.room)return inRoom(r.room);
   const a=World.person(groups[k].who);
   return !inside()&&a&&!a.offDuty&&dist(hero,a)<2.36;
 }
 function depart(k,back){
   const r=route(k);
   if(r.room&&inRoom(r.room)){
     if(r.time)Visits.waitTo(r.room,r.time);
     arrive(k,back);return;
   }
   if(present(k,r)){arrive(k,back);return;}
   if(inside())Interiors.leave();
   Daybook.go(r.zone,r.room,'',r.time,k);
 }
 function approachFerry(){
   const a=World.person('ferry');
   if(!a||a.offDuty){detail('river');return;}
   if(dist(hero,a)<1.95){arrive('river');return;}
   Story.walk(a,'meet');
   if(game.goal?.type==='meet')game.goal.request='river';
 }
 function arrive(k,back=home){
   if(!groups[k])return;
   const r=route(k);
   if(!present(k,r)){detail(k,back);return;}
   if(errand(k)){
     if(r.room==='classroom')School.mapPlan();
     else {home();notice(hint[daily().map],3.8);}
     return;
   }
   const q=active(k),g=groups[k];
   if(!q){detail(k,back);return;}
   const offer=()=>{
     if(k==='map'&&daily().map===0){daily().map=1;Story.save();}
     C.lesson(q,settle,()=>detail(k,back));
   };
   if(g.note)offer();
   else Visits.meet(g.who,offer);
 }
 function settle(q){
   const k=q.group,d=daily(),b=book();
   if(!present(k,route(k))||errand(k)||!L.complete(b,q))return null;
   const reprint=q.id==='return'&&d.map>=2;
   if(q.id==='return')d.map=Math.max(d.map,2);
   // The map has its own long-standing delivery reward. Other groups pay once, at the end.
   const tip=k!=='map'&&!active(k)?5:0;
   if(tip)game.coins+=tip;
   Story.save();sound(tip?'coin':'win');
   const show=()=>detail(k,home,reprint?{...q,after:'文火又多印了一張。「這張我自己留著，原來的那張照舊給阿嬤。」'}:q);
   show.badge='委託 '+progress(k)+(tip?'　謝禮 ＋5 錢':'　已記入謎題簿');
   return show;
 }
 function onsite(k){
   if(!k)return;
   if(inside())Interiors.pause();
   detail(k);
 }
 return {local,board,detail,short,route,arrive,onsite,approachFerry};
})();
