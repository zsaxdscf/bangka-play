'use strict';
// This sequence runs on its own clock, with a private cast. Watching it from
// a checkpoint never moves an actor or advances a fight in the saved world.
const Opening=(()=>{
 const clips=[
   [0, '1936 年 6 月 17 日　臺北橋', '放學鐘一響，好像全臺北的人都趕著回家。','我也趕。只不過，得先繞個路。'],
   [5.8,'臺北市　艋舺龍山寺', '我叫阿泉，念北二中。每天下了課，','都來廟埕，跟梁師父學拳。'],
   [11.3,'龍山寺　廟埕', '頭一天，架式都擺好了。師父卻說，','「阿泉，眼睛閉起來。聽聽，誰來了？」'],
   [17.2,'石燈籠邊', '吱呀、吱呀。水旺哥的車。','哪天他肯上油，我反倒認不得了。'],
   [23,'甘蔗攤', '喀嚓、喀嚓。阿水伯在削甘蔗。','再來嘛……'],
   [28.8,'廟埕的午後', '師父笑了，拍拍我的肩膀。','「去吧。再裝沒聽見，她就要過來了。」'],
   [34.4,'六月十七日　放學後', '阿泉！你還站在那邊發呆？','快來幫我捆甘蔗！']
 ];
 if(Story.direct){
   clips[4]=[23,'甘蔗攤','赤猴仔藉口替斷了腿的車伕阿添募款，','搶走阿水伯明早買甘蔗的錢。'];
   clips[5]=[28.8,'西街回來的路上','我追回了錢，阿桂卻說要去探病。','一問才知道，醫藥錢早就送到了。'];
   clips[6]=[34.4,'六月十七日　午後','「那水旺哥呢？天天送人去換藥，','一個錢也不肯收。」']
 }
 const length=38.8;
 const cuts=[
  // first and last eye position, first and last target, focal length
  [[-2.6,8.76,51.7],[.28,7.75,49.6],[-.6,3.75,20.9],[.3,3.57,21.45],2.38],
  [[-7.68,2.5,34.24],[-1.68,2.17,33.86],[-8.44,.88,29.25],[-2.36,.88,29.25],2.25],
  [[-5.13,2.04,30.89],[-4.16,1.88,30.53],[-2.24,.79,27.31],[-2.24,.79,27.31],2.07],
  [[2.01,1.77,34.83],[9.64,2.28,34.37],[2.7,.81,29.2],[10.34,.81,29.2],2.15],
  [[12.48,2.11,32.1],[10.78,2.47,31.5],[13.86,.96,26.78],[12.42,.88,26.78],2.16],
  [[4.49,3.97,34.79],[6.98,3.42,34.18],[5.94,.86,28.68],[8.49,.91,28.68],2.12],
  [[10.32,1.65,30.2],[10.69,1.64,30.03],[11.22,.88,26.74],[11.22,.86,26.74],1.99]
 ];
 const riverCut=[[-25.73,11.69,19.01],[-15.741,5.637,15.083],[11.16,1.02,-4.32],[11.16,1.37,-3.19],2.087];
 let t=0,shot=-1,actors=[],paused=false,back=null,titleTime=0,riverView=null;
 const active=()=>game.mode==='reel'||game.mode==='overture';
 const time=()=>game.mode==='overture'?titleTime:t;
 const changeSound=()=>{
   const b=byId('filmSound');if(!b)return;
   b.textContent=game.muted?'聲音 關':'聲音 開';b.setAttribute('aria-pressed',String(!game.muted));
   b.onclick=()=>{byId('sound').click();streetAudio.river(!paused&&shot===0?.65:0);changeSound();};
 };
 function cast(i){
   actors=[];riverView=null;
   if(i===0&&game.mode==='reel'){
     riverView=game.zone===5?district:Wards.make(5);
     return;
   }
   function add(k,x,z,f,h=1.68,speed=0){
      const a=actor(k,x,z,f,h);
      Object.assign(a,{openingIndex:actors.length,x0:x,speed});actors.push(a);return a;
   }
   if(i===0){
     add('elder',-8.8,26.49,'downRight',1.57);add('dealer',-10.12,27.4,'upRight');
     add('clothier',4.3,19.6,'left',1.64,-.61);add('boxer',2.35,21.07,'right',1.7,.44);
     add('teacher',-12,28.84,'right',1.604,.54);
   }
   if(i===1){add('hero',-9.6,29.36,'right',1.736,1.2);add('elder',-8.84,26.49,'downRight',1.57);}
   if(i===2){
     add('master',-3.02,26.74,'downRight',1.837);
     add('hero',-1.25,27.69,'upLeft',1.736);
   }
   if(i===3){
     const a=add('wang',3.54,29.2,'right',1.674,1.32);
     a.service=a.pulling=true;
   }
   if(i===5)add('hero',3.86,29.32,'right',1.736,1.01);
   if(i!==1&&i!==2){
     add('porter',15.46,26.97,'downLeft',1.61);add('mei',11.2,26.74,'downLeft',1.68);
   }
 }
 function move(){
   const s=game.mode==='overture'?titleTime%8:Math.max(0,t-clips[shot][0]);
   for(const a of actors){
     // Follow a wheel revolution and two knife strokes with in-world sound.
     const before=a.time;
     // Fixed substeps keep planted feet attached on slow devices and when a
     // viewer seeks into a shot, which could otherwise span several metres.
     while(a.time<s-.000001){
       const delta=Math.min(1/90,s-a.time),old=a.x;
       a.time+=delta;if(a.speed)a.x=a.x0+a.speed*a.time;
       if(shot===6&&a.kind==='mei'&&a.time>.29)WalkRig.turn(a,-.43,1);
       if(shot===2&&a.kind==='hero'&&a.time>3.4)WalkRig.turn(a,-1,.57);
       WalkRig.update(a,a.x-old,0,delta);
     }
     if(paused||game.mode!=='reel'||s-before>.6)continue;
     if(a.pulling)for(const beat of [.52,3.12,5.72])if(before<beat&&s>=beat)sound('axle',a);
     if(shot===4&&a.kind==='porter'){
       for(const beat of [.58,2.21])if(before<beat&&s>=beat)sound('caneCut');
     }
   }
 }
 function offer(){
   back=null;t=titleTime=0;shot=0;paused=false;cast(0);
   Interface.state('overture','<div class="titleSky"><div class="filmDate">日本時代　昭和十一年　六月十七日</div><div class="mast"><span>臺北　龍山寺町</span><h1>艋舺拳路<i>廟口<br>少年</i></h1><p>'+(Story.direct?'第二回　七點一刻的白鷺':'第一回　甘蔗錢')+'</p></div><div class="titleActions"><button type="button" id="dailyStart"><span>臺北日課</span><small>上課・逛百貨・訪街坊</small><i></i></button><button type="button" id="filmPlay" data-primary>開始故事 <i></i></button><button type="button" id="quickStart">'+(Story.direct?'直入白鷺案':'直接開打')+'</button></div></div>');
   byId('filmPlay').onclick=()=>play();
   byId('dailyStart').onclick=()=>{actors=[];Morning.start();Daybook.open('jobs');};
   byId('quickStart').onclick=()=>{actors=[];Interface.close();updateLens(0,true);};
 }
 function play(done=null){
   back=done;t=0;shot=-1;paused=false;
   if(!navigator.userActivation||navigator.userActivation.hasBeenActive)streetAudio.unlock();
   Interface.state('reel','<div id="dip"></div><div class="screenMatte"><div id="reelMark"></div><div class="reelActions"><button id="filmSound" type="button"></button><button id="filmPause" type="button">暫停</button><button id="filmExit" type="button">'+(back?'返回':'略過片頭')+'</button></div><div id="filmWords" aria-live="polite"><small></small><p></p></div><button type="button" id="filmPrev" aria-label="上一句">‹</button><button type="button" id="filmNext" aria-label="下一句" data-primary>›</button><div class="filmTrack"><b id="filmMeter"></b></div></div>');
   byId('filmExit').onclick=finish;
   byId('filmPause').onclick=()=>{paused=!paused;Score.update();streetAudio.river(!paused&&shot===0?.65:0);dirty=true;byId('filmPause').textContent=paused?'播放':'暫停';};
   byId('filmPrev').onclick=()=>seek(shot-1);byId('filmNext').onclick=()=>seek(shot+1);
   changeSound();tick(.001);
 }
 function seek(i){
   if(i>=clips.length){finish();return;}
   t=clips[Math.max(0,i)][0]+.46;shot=-1;tick(.001,true);Score.seek();dirty=true;
 }
 function finish(){
   const fn=back;back=null;actors=[];riverView=null;paused=false;shot=-1;
   streetAudio.river(0);
   if(fn){fn();return;}
   Morning.start();
 }
 function tick(dt,force=false){
   if(game.mode==='overture'){
     if(titleTime<7.9&&!reduced()){titleTime=Math.min(7.9,titleTime+dt);move();}
     return;
   }
   if(paused&&!force)return;
   t+=dt;
   if(t>=length){finish();return;}
   const i=clips.reduce((which,f,j)=>t>=f[0]?j:which,0);
   if(i!==shot){
     shot=i;cast(i);
     const [start,where,l1,l2]=clips[shot];
     byId('reelMark').textContent=where;
     const words=byId('filmWords');
     words.firstChild.textContent=shot===6?'阿桂':'阿泉　・　心聲';
     words.lastChild.innerHTML=l1+'<br>'+l2;
     byId('filmPrev').disabled=!shot;
     byId('filmNext').setAttribute('aria-label',shot===6?'結束片頭':'下一句');
     streetAudio.river(i===0?.65:0);
     sound(['boat','bell','bird','breeze','breeze','bird','talk'][i]);
   }
   move();
   const edge=Math.min(t-clips[i][0],(clips[i+1]?.[0]||length)-t);
   byId('filmMeter').style.transform='scaleX('+(t/length)+')';
   byId('dip').style.opacity=reduced()?0:1-smooth(.015,.355,edge);
   byId('filmWords').style.opacity=reduced()?1:smooth(.025,.367,edge);
 }
 function lens(){
   const [eye1,eye2,at1,at2,f]=riverView?riverCut:cuts[shot];
   const p=game.mode==='overture'?.53+.46*smooth(0,8,titleTime):clamp((t-clips[shot][0])/((clips[shot+1]?.[0]||length)-clips[shot][0]),0,1);
   const q=reduced()&&shot!==1&&shot!==3&&shot!==5?.5:p;
   const eye=blend(eye1,eye2,q),at=blend(at1,at2,q);
   const dir=sub(at,eye),d=Math.hypot(...dir),aspect=camera.aspect;
   const cam=cameraBasis(at[0],at[2],Math.atan2(-dir[0],-dir[2]),Math.asin(-dir[1]/d),d,aspect,f*clamp(aspect/(16/9),.74,1.065)*6.25/d,at[1]);
   cam.framed=cam.cinema=true;cam.sight=1;cam.focus=d;
   if(riverView){cam.ward=true;cam.riverView=riverView;}
   return cam;
 }
 function key(e){
   if(game.mode!=='reel')return;
   const b={Escape:'filmExit',Space:'filmPause',ArrowLeft:'filmPrev',ArrowRight:'filmNext',KeyE:'filmNext',KeyJ:'filmNext'}[e.code];
   if(b){e.preventDefault();if(!e.repeat)byId(b).click();}
 }
 return {offer,play,active,elapsed:time,tick,lens,key,actors:()=>actors,moving:()=>active()&&(game.mode==='reel'?!paused:!reduced()&&titleTime<7.9)};
})();
