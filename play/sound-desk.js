'use strict';
// The player is a pause screen. Auditioning a record never advances the game or its soundtrack.
const SoundDesk=(()=>{
 const keys=Object.keys(Score.tracks);
 let index=0,group=0,fx=false,entry='',tried=false;
 function back(){
   streetAudio.stopDemo();
   if(entry){
     const url=new URL(location.href);url.searchParams.delete('music');url.searchParams.delete('fx');
     try{history.replaceState(history.state,'',url.href);}catch{}
     if(entry==='welcome')Interface.welcome();else Opening.offer();
     entry='';return;
   }
   Interface.pause();byId('soundDesk')?.focus({preventScroll:true});
 }
 const slider=(id,text)=>'<div class="fader"><label for="'+id+'">'+text+'</label><output for="'+id+'" id="'+id+'Value"></output><input type="range" id="'+id+'" min="0" max="100" step="1"></div>';
 const skip=(id,label)=>'<button id="'+id+'" type="button" aria-label="'+label+'" title="'+label+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4l12 8-12 8zM17 4h2v16h-2z" fill="currentColor"/></svg></button>';
 const record='<div class="shellac" aria-hidden="true"><div class="grooves"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#983922" stroke="#dfa962"/><circle cx="32" cy="32" r="26" stroke="#f7c477" fill="none"/><path d="M10 22q10 4 22-6 11 10 22 6l-6 5H16zM16 36h32v2H16zM19 40h26v2H19z" fill="#f5cc83"/><circle cx="32" cy="32" r="3" fill="#231d15" stroke="#f4c481"/></svg></div></div>';
 function open(which){
   fx=which==='fx';group=0;
   entry=['welcome','overture'].includes(game.mode)?game.mode:'';tried=false;
   const track=game.battle&&game.started&&camera.fighting?Score.battle():Score.place;
   index=keys.indexOf(entry?'home':track);
   Interface.state('mixer','<section class="paper audioPanel" role="dialog" aria-labelledby="deskTitle">'+
     '<header><div><small>艋舺拳路</small><h2 id="deskTitle">唱片簿</h2></div>'+
     '<div class="sides" role="group" aria-label="選擇試聽類別"><button type="button" id="songsSide">配樂</button><button type="button" id="foleySide">音效</button></div>'+
     '<button id="mixMaster" type="button"></button></header>'+
     '<div class="mixerBody"><div class="audition">'+record+
      '<div class="sleeve" aria-live="polite"><span id="tuneNo"></span><strong id="tuneName"></strong><small id="tuneScene"></small></div>'+
      '<div class="deckKeys">'+skip('prevTune','上一首')+'<button id="tryTune" type="button">試聽</button>'+skip('nextTune','下一首')+'</div></div>'+
      '<div class="faders">'+slider('musicVolume','配樂')+slider('fxVolume','音效與街聲')+'</div></div>'+
      '<footer><button id="mixBack" type="button">返回</button><span role="status" id="mixStatus"></span><button id="mixPlay" data-primary type="button">繼續遊戲</button></footer></section>');
   byId('mixBack').onclick=back;
   byId('mixPlay').onclick=entry?back:()=>{streetAudio.stopDemo();Interface.close();};
   if(entry){
     byId('layer').classList.add('recordCover');
     byId('mixBack').hidden=true;byId('mixPlay').textContent='前往遊戲';
     byId('mixPlay').closest('footer').classList.add('fromCover');
     (game.muted?byId('mixMaster'):Score.volumes[fx?1:0]?byId('tryTune'):byId(fx?'fxVolume':'musicVolume')).focus({preventScroll:true});
   }
   byId('mixMaster').onclick=()=>byId('sound').click();
   for(const [i,id] of ['musicVolume','fxVolume'].entries()){
     const el=byId(id);
     el.oninput=()=>Score.adjust(i,el.valueAsNumber);
     if(i===1)el.onchange=()=>{if(!streetAudio.preview)sound('pick');};
   }
   const stop=()=>{
     streetAudio.stopDemo();Score.preview('');
   };
   const play=()=>{
     tried=true;
     if(!game.muted&&Score.volumes[fx?1:0]){
       if(fx)streetAudio.demo(group,refresh);
       else Score.preview(keys[index]);
     }
     refresh();
   };
   const side=isFx=>{
     if(fx===isFx)return;
     const current=fx?streetAudio.preview:Score.state.demo;
     stop();fx=isFx;tried=false;
     if(current)play();else refresh();
   };
   byId('songsSide').onclick=()=>side(false);
   byId('foleySide').onclick=()=>side(true);
   const change=step=>{
     if(fx)group=(group+step+Foley.scenes.length)%Foley.scenes.length;
     else index=(index+step+keys.length)%keys.length;
     play();
   };
   byId('prevTune').onclick=()=>change(-1);
   byId('nextTune').onclick=()=>change(1);
   byId('tryTune').onclick=()=>{
     const s=Score.state;
     if(fx?streetAudio.preview&&streetAudio.preview!=='failed':s.demo&&!s.failed){
       stop();tried=false;refresh();
     }else play();
   };
   refresh();
 }
 function refresh(){
   const button=byId('tryTune');if(!button)return;
   const [title,scene]=fx?Foley.scenes[group]:Score.tracks[keys[index]],s=Score.state;
   const [music,effects]=Score.volumes,quiet=game.muted||!(fx?effects:music);
   byId('mixMaster').textContent=game.muted?'恢復聲音':'全部靜音';
   byId('mixMaster').setAttribute('aria-pressed',String(game.muted));
   byId('songsSide').setAttribute('aria-pressed',String(!fx));
   byId('foleySide').setAttribute('aria-pressed',String(fx));
   for(const [id,v] of [['musicVolume',music],['fxVolume',effects]]){
     const el=byId(id);
     if(el.valueAsNumber!==v)el.value=v;
     el.style.setProperty('--fill',v+'%');
     byId(id+'Value').textContent=v+'%';
   }
   const suffix=fx?'段':'首';
   for(const [key,dir] of [['prevTune','上'],['nextTune','下']]){
     const el=byId(key);
     el.title=dir+'一'+suffix;el.setAttribute('aria-label',el.title);
   }
   byId('tuneNo').textContent='第 '+String((fx?group:index)+1).padStart(2,'0')+' '+suffix+'　／　'+(fx?Foley.scenes:keys).length;
   byId('tuneName').textContent=title;
   byId('tuneScene').textContent=scene;
   const status=streetAudio.preview;
   const active=!quiet&&(fx?!!status:!!s.demo);
   const playing=active&&(fx?status==='playing':s.playing==='listen-'+keys[index]);
   const error=!quiet&&(fx?status==='failed':!!s.failed);
   button.disabled=!!quiet;
   button.setAttribute('aria-pressed',String(playing));
   button.textContent=error?'再試':active?'停止':fx&&tried?'重聽':'試聽';
   const card=button.closest('.audition');
   card.classList.toggle('spinning',playing);card.classList.toggle('effectsSide',fx);
   byId('mixStatus').textContent=tried&&!s.ready?'瀏覽器尚未開啟聲音':game.muted?'已靜音，音量仍會保留':
     quiet?(fx?'調高音效音量即可試聽':'調高配樂音量即可試聽'):error?'暫時讀取失敗，請再試一次':
     active&&!playing?(fx?'讀取音效中…':'讀取唱片中…'):fx?(playing?'播放中，兩側可換段':tried?'按重聽，或換下一段':'輕點試聽，兩側換段'):
     playing?'試聽中，進入遊戲會自動換曲':entry?'輕點試聽，兩側換曲':'回到街上，配樂會跟著場景變化';
 }
 return {open,back,refresh};
})();
