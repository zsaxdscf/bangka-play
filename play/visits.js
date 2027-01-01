'use strict';
// Shared encounter UI stays in interior mode. A portrait or a short
// conversation cannot replace a saved room with an outdoor spawn.
const Visits=(()=>{
 const A=Almanac;
 const rooms={
   classroom:{zone:6,name:'二年級教室',level:'本館',start:[0,3.08,'up'],folk:[]},
   pool:{zone:6,name:'水泳場',level:'校舍後方',start:[-.68,2.69,'up'],folk:[]}
 };
 const floors=['k1','k2','k3','k4','k5','k6','k7','kRoof'];
 const names=['食品與化粧品','紳士用品與鞋','絲巾與吳服','布料與臺灣物產','大食堂','玩具與時計','食器與陶瓷','屋頂展望臺'];
 const level=i=>i===7?'屋上':'一二三四五六七'[i]+'樓';
 floors.forEach((id,i)=>{rooms[id]={zone:7,name:names[i],level:level(i),start:[0,3.03,'up'],folk:[]};});
 const has=id=>Object.hasOwn(rooms,id);
 const district=id=>rooms[id]?.zone||(id==='tea'?1:4);
 const actorRows={
   k1:[['clothier',5.62,1.62,'upLeft','抱紙袋的太太','我家小的吃一顆，還要把糖紙壓平，夾在課本裡。']],
   k2:[['dealer',-3.17,1.08,'upLeft','裁縫師','領帶先別打結，貼在領子底下。你往後退兩步，再看這顏色配不配。'],['porter',5.86,1.731,'upLeft','來試鞋的學徒','皮鞋的錢，存半年還差五角。我還是穿木屐吧。']],
   k3:[['teacher',-3.38,1.24,'upLeft','女學生','把這條絲巾拿到光裡看，你看得出是兩種綠嗎？']],
   k4:[['elder',-3.36,1.13,'upLeft','選布的客人','有樣布好辦事，光說一個「紅」字，哪知道是哪一種？']],
   k5:[['dealer',-6.28,.483,'right','用餐的上班人','今天輪我請。她上回吃豬排，第一塊就夾給我了。']],
   k6:[['dealer',-4.3,1.32,'right','鐘錶匠','把錶貼著耳朵。兩聲之間隔多久，聽得出來嗎？']],
   k7:[['clothier',4.63,1.48,'upLeft','挑碗的姐姐','這碗拿在我手裡剛好，弟弟端起來，連鼻子也瞧不見了。']],
   kRoof:[['teacher',-4.648,-1.26,'upRight','寫生客','一眼就認得出總督府的塔。你再找找，博物館的圓頂在哪裡？']]
 };
 const roster=room=>Routines.inside(room).join(',')+(closed()?'#closed':room==='classroom'&&A.classTime()?'#class':'');
 function actors(room){
   if(closed())return [];
   const usual=actorRows[room]||[];
   const guests=Routines.inside(room).map(k=>{
     const p=Portraits.index[k],[,,,,x,z]=Routines.at(k);
     return [p.kind,x,z,x>0?'downLeft':'downRight',p.name,'',k];
   });
   return [...guests,...usual];
 }
 function pins(id){
   const p=(id,label,x,z,y,bz,kind='showa',labelX=x)=>({id,label,x,z,y,bz,kind,labelX});
   if(id==='classroom')return [
     p('lesson','上課',0,-1.53,3.176,-3.63),
     p('map','文火委託',-5.61,-1.41,2.468,-3.31),
     p('pool','去水泳場',6.191,-1.319,2.88,-3.12,'room')];
   if(id==='pool')return [p('swim','水泳大會',0,.788,1.58,-1.47),p('classroom','回教室',-6.131,1.309,2.48,-1.22,'room')];
   const i=floors.indexOf(id),info=Emporium.goods[i];
   return [p('lift','搭流籠',0,i===7?2.441:-1.891,i===7?1.4:3.42,i===7?2.98:-3.17,'showa',i===7?-2.88:0),
     p('west',info[0],-5.66,.005,i===7?2.346:2.855,-1.78),p('east',info[1],5.66,.005,i===7?2.346:2.855,-1.78)];
 }
 const closed=()=>!A.openAt(game.zone);
 function status(id){
   if(closed())return (game.zone===6?'校門已關':'已打烊')+'　點時鐘等到下次開放，或從右上角回街上';
   if(id==='classroom')return School.classHint();
   if(id==='pool')return '水泳部 13:30 – 16:00　・　水中對決、25 公尺競速';
   return Emporium.hint(id);
 }
 function panel(tag,title,body,actions=[],cls='',back=null){
   const footer=actions.map(([id,label,fn,fill,disabled])=>'<button type="button" id="'+id+'" class="'+(fill?'primary':'')+'" '+(disabled?'disabled':'')+'>'+label+'</button>').join('');
   Interiors.screen('<div class="studyShade"><section class="studySheet '+cls+'" role="dialog" aria-label="'+title+'"><header><div><small>'+tag+'</small><b>'+title+'</b></div>'+
     '<button type="button" id="activityClose">返回</button></header><div class="studyBody">'+body+'</div><footer>'+footer+'</footer></section></div>','activity');
   byId('activityClose').onclick=back||Interiors.showRoom;
   for(const [id,,fn] of actions)byId(id).onclick=fn;
   dirty=true;
 }
 function message(tag,title,words,actions=[],k='',back=null){
   panel(tag,title,(k?Portraits.art(k,'lessonArt'):'')+'<p>'+words+'</p>',actions,k?'artNote':'noteOnly',back);
 }
 function meet(k,fn){
   const person=Routines.voice(k);
   function proceed(){Routines.mark(k);fn();}
   if(!People.first(person,proceed))proceed();
 }
 function say(k,words,title,actions,back){
   const p=Portraits.index[k];
   meet(k,()=>message(p.job,title||p.name,words,actions?.length?actions:[['finishTalk','說完了',Interiors.showRoom,true]],k,back));
 }
 function act(id,room){
   if(closed()&&id!=='lift'){time(room);return;}
   if(rooms[room].zone===6)School.act(id,room);else Emporium.act(id,room);
 }
 function talk(k,room){
   if(rooms[room].zone===6)School.talk(k,room);else Emporium.talk(k,room);
 }
 function arrive(room){
   const i=floors.indexOf(room);
   if(i>=0)game.daily.floors|=1<<i;
 }
 function time(room){
   const school=game.zone===6,d=game.daily;
   const wait=school?(room==='pool'?A.next(810,true):A.next(480,true)):A.next(600);
   message(A.date(A.now(),true)+'　'+A.show(A.now()),school?'校內作息':'菊元營業案內',
     (closed()?A.outside(game.zone)+'<br>':'')+A.hours(game.zone)+'<br>'+(school?'水泳部練習 13:30–16:00。週日休校。':'閉店後可從任一樓層回街上。')+'<br>等候會保留物品及進度。',
     [['exitVisit','回街上',Interiors.leave],['indoorPace',d.pace?'暫停時間':'恢復走時',()=>{d.pace=d.pace?0:1;Story.save();Interiors.showRoom();}],
      ['indoorWait','等到'+A.relative(wait),()=>waitTo(room,wait),true]]);
 }
 function waitTo(room,t){
   if(!has(room)||game.mode!=='interior')return;
   A.set(t,false);Interiors.visit(room,Interiors.snapshot());Story.save();
 }
 return {has,rooms,district,actors,roster,pins,arrive,floors,level,names,act,talk,meet,panel,message,say,time,status,waitTo};
})();
