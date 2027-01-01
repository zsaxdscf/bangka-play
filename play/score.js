'use strict';
// One Web Audio clock for the street, the score and the three witnesses' radio memory.
// Each decoded cue belongs to a place or an encounter. Nothing is fetched before input.
window.Score=(()=>{
 const areas=['home','port','court','office','park','river','park','port'];
 const tracks={
   home:['廟埕起風','艋舺・龍山寺'],port:['茶街小步舞','大稻埕・茶行'],
   court:['簷下三聲','大龍峒・保安宮'],office:['塔影','城內・總督府'],
   park:['玻璃翅','新公園・博物館'],river:['一篙水','臺北橋・渡口'],
   gui:['桂字怎麼寫','阿桂・放學後的約定'],silk:['名字旁邊','阿綢・茶行的帳'],
   spar:['拆招','街頭交手'],boss:['壓陣','頭目決勝']
 };
 const isFight=k=>k==='spar'||k==='boss';
 const battle=()=>['tiger','street','lion','master'].includes(game.rival)?'boss':'spar';
 const mix=[70,100];
 try{
   const saved=JSON.parse(localStorage.getItem('fist.mix'));
   if(Array.isArray(saved))mix.forEach((_,i)=>{if(Number.isFinite(saved[i]))mix[i]=Math.max(0,Math.min(100,saved[i]));});
 }catch{}
 const pool=new Map(),loading=new Map(),resumeAt=new Map();
 let decoding=Promise.resolve();
 let ctx,fx,level,duck,score,voice=null,requested='',epoch=0,theme='',demo='',failed='',retryAt=0;
 let memory=null,memoryEpoch=0,waiting=false,enabled=true,wasBattle=false;
 const sourceOf=id=>id==='film'?'home':id.replace(/^listen-/,'');
 const announce=()=>{if(game.mode==='mixer')SoundDesk.refresh();};
 function glide(param,value,time=.035){
   param.cancelScheduledValues(ctx.currentTime);
   param.setTargetAtTime(value,ctx.currentTime,time);
 }
 function dispose(part,time=.25){
   if(!part)return;
   const {gain,node}=part;
   glide(gain.gain,0,Math.max(.005,time/5));
   try{node.stop(ctx.currentTime+time+.025);}catch{}
 }
 function stopSong(fade){
   if(!voice)return;
   const {id,node,at,offset}=voice;
   if(tracks[id]){
     resumeAt.set(id,(offset+Math.max(0,ctx.currentTime-at))%node.buffer.duration);
   }
   dispose(voice,fade);voice=null;
 }
 function clearMemory(){
   memoryEpoch++;waiting=false;
   if(memory){dispose(memory,.075);memory=null;}
   const b=document.getElementById('hearRadio');
   if(b){b.textContent='重聽口琴';b.setAttribute('aria-pressed','false');}
 }
 function connect(context,effects,output){
   if(context===ctx)return;
   clearMemory();stopSong(.025);ctx=context;fx=effects;
   epoch++;requested='';failed='';pool.clear();loading.clear();resumeAt.clear();
   // Separate level, scene and impact envelopes so changing a slider cannot erase a duck.
   level=ctx.createGain();duck=ctx.createGain();score=ctx.createGain();
   score.connect(duck).connect(level).connect(output);
   level.gain.value=0;amplitude=-1;depthNow=-1;
   update();
 }
 function trim(){
   let bytes=0;
   for(const b of pool.values())bytes+=b.numberOfChannels*b.length*4;
   for(const [key,b] of pool){
     if(pool.size<=3&&bytes<=44*1024*1024)break;
     if(key===sourceOf(requested)||(key==='radio'&&(waiting||memory)))continue;
     bytes-=b.numberOfChannels*b.length*4;pool.delete(key);
   }
 }
 function load(key){
   if(pool.has(key)){
     const b=pool.get(key);pool.delete(key);pool.set(key,b);
     return Promise.resolve(b);
   }
   if(loading.has(key))return loading.get(key).task;
   const context=ctx,controller=new AbortController();
   const signal=controller.signal;
   const task=(async()=>{
     let bytes;
     if(window.musicBank?.[key]){
       const str=atob(window.musicBank[key]),data=new Uint8Array(str.length);
       for(let j=0;j<str.length;j++)data[j]=str.charCodeAt(j);
       bytes=data.buffer;
     }else{
       const timer=setTimeout(()=>controller.abort(),14000);
       try{
         const response=await fetch('music/'+key+'.mp3',{signal});
         if(!response.ok)throw Error('暫時讀不到配樂');
         bytes=await response.arrayBuffer();
       }finally{clearTimeout(timer);}
     }
     // Keep peak memory bounded even while someone flips quickly through all ten records.
     const next=decoding.then(()=>{
       if(signal.aborted||context!==ctx)throw Error('已切換曲目');
       // Some decoders signal failure via both the callback and a promise.
       return new Promise((yes,no)=>context.decodeAudioData(bytes,yes,no)?.catch(no));
     });
     decoding=next.then(()=>{},()=>{});
     const b=await next;
     if(context===ctx&&!signal.aborted){pool.set(key,b);trim();}
     return b;
   })();
   loading.set(key,{task,controller});
   const clear=()=>{if(loading.get(key)?.task===task)loading.delete(key);};
   task.then(clear,clear);
   return task;
 }
 function start(buffer,bus,offset,loop,rise){
   const gain=ctx.createGain(),node=ctx.createBufferSource();
   node.buffer=buffer;node.loop=loop;node.connect(gain).connect(bus);
   const at=ctx.currentTime;
   gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(1,at+rise);
   node.onended=()=>{node.disconnect();gain.disconnect();};
   node.start(at,offset);
   return {node,gain,offset,at};
 }
 function cue(){
   const mode=game.mode,zone=areas[game.zone]||'home';
   if(mode==='mixer')return demo?'listen-'+demo:'';
   if(mode==='reel')return Opening.moving()?'film':'';
   if(mode==='overture'||mode==='welcome'||mode==='confirm'||mode==='pause'||mode==='defeat')return '';
   if(mode==='play'&&game.battle&&game.started&&!hero.hp)return '';
   if(mode==='play'&&game.race)return game.race.date?'gui':'spar';
   if(mode==='play'&&game.battle&&game.started&&camera.fighting){
     return battle();
   }
   return theme||zone;
 }
 function depth(){
   if(memory||waiting)return .13;
   switch(game.mode){
    case 'mixer':return 1;
    case 'reel':{
      const t=Opening.elapsed();
      return t>=11.3&&t<28.8 ? .11:t<5.8 ? .69:.87;
    }
    case 'interior':return .49;
    case 'talk':case 'favour':case 'handwork':return theme ? .88:.55;
    case 'introduction':case 'shop':case 'almanac':case 'book':case 'clue':case 'city':return .52;
    case 'album':case 'vista':return .64;
    default:return 1;
   }
 }
 function play(id){
   const serial=++epoch,previous=requested;
   requested=id;failed='';
   for(const [key,entry] of loading){
     if(key===sourceOf(id)||key==='radio'&&waiting)continue;
     entry.controller.abort();loading.delete(key);
   }
   stopSong(!id ? .09:isFight(id)||isFight(previous) ? .21:.55);
   if(!id){announce();return;}
   announce();
   load(sourceOf(id)).then(buffer=>{
     if(epoch!==serial||id!==requested||!enabled||document.hidden)return;
     let offset=id==='film'?25+Opening.elapsed():(resumeAt.get(id)||0);
     if(offset>=buffer.duration-.06)offset=0;
     const snap=isFight(id)||id.startsWith('listen-');
     const rise=snap ? .023:offset===0||offset===15||offset===25 ? .055:.36;
     voice={id,...start(buffer,score,offset,true,rise)};
     announce();
     // The gate and West Street battles have no loading screen. Prepare the next cue in quiet time.
     if(id==='home'&&!navigator.connection?.saveData){
       if(game.phase===0&&!game.roam)load('spar').catch(()=>{});
       if(game.phase===4)load('boss').catch(()=>{});
     }
   }).catch(()=>{
     if(epoch!==serial)return;
     failed=id;retryAt=Date.now()+15000;announce();
   });
 }
 let amplitude=-1,depthNow=-1;
 function update(){
   if(!ctx)return;
   streetAudio.update();
   const on=enabled&&!document.hidden&&!game.pause;
   const vol=on ? .60*mix[0]/100:0;
   if(amplitude!==vol){glide(level.gain,vol,vol ? .035:.008);amplitude=vol;}
   const volume=depth();
   if(depthNow!==volume){glide(score.gain,volume,volume<depthNow ? .064:.21);depthNow=volume;}
   const id=vol?cue():'';
   if(game.mode==='play'){
     // The camera already knows when the last impact has passed and treats waves as one bout.
     const fighting=game.battle&&game.started&&camera.fighting;
     if(wasBattle&&!fighting&&hero.hp&&game.zone===0)resumeAt.set('home',15);
     if(fighting!==wasBattle){resumeAt.delete('spar');resumeAt.delete('boss');}
     wasBattle=fighting;
   }
   if(id!==requested||failed&&Date.now()>retryAt)play(id);
 }
 function scene(next=''){
   theme=next;
   if(game.mode!=='mixer')demo='';
   if(game.mode!=='talk'&&(memory||waiting))clearMemory();
   // Several actions close a page and open the next one on the same stack.
   // Resolve the final choice only, so a conversation never restarts the street track.
   queueMicrotask(update);
 }
 function adjust(i,value){
   if(!Number.isFinite(value))return;
   mix[i]=Math.max(0,Math.min(100,Math.round(value)));
   if(i===1){streetAudio.effects(mix[1]/100);if(!mix[1])clearMemory();}
   try{localStorage.setItem('fist.mix',JSON.stringify(mix));}catch{}
   update();announce();
 }
 function mute(value){
   enabled=!value;streetAudio.effects(mix[1]/100);
   if(value)clearMemory();
   update();announce();
 }
 function preview(key){
   demo=tracks[key]?key:'';
   if(failed)retryAt=0;
   update();announce();
 }
 function impact(event){
   if(!ctx||!voice||!enabled||!mix[1])return;
   let target;
   switch(event){
    case 'heavy':case 'hurt':case 'thud':case 'guard':target=.47;break;
    case 'slash':case 'land':case 'warn':target=.66;break;
    case 'bell':case 'win':target=.56;break;
    default:return;
   }
   const g=duck.gain,n=ctx.currentTime;
   glide(g,Math.min(g.value,target),.006);
   g.setTargetAtTime(1,n+(event==='win' ? .33:.08),.105);
 }
 async function radio(){
   clearMemory();
   const b=document.getElementById('hearRadio');
   if(!enabled||!mix[1]||!ctx||document.hidden){
     if(b)b.textContent=enabled&&mix[1]?'聲音無法播放':'已關閉音效';
     return;
   }
   const ticket=memoryEpoch;
   waiting=true;update();
   if(b){b.textContent='收聽中…';b.setAttribute('aria-pressed','true');}
   try{
     const buffer=await load('radio');
     if(ticket!==memoryEpoch)return;
     memory=start(buffer,fx,0,false,.028);waiting=false;
     const release=memory.node.onended;
     memory.node.onended=()=>{release();if(ticket===memoryEpoch){clearMemory();update();}};
     if(b)b.textContent='停止口琴';
   }catch{
     if(ticket!==memoryEpoch)return;
     clearMemory();update();
     if(b)b.textContent='重新收聽';
   }
 }
 function halt(){
   clearMemory();
   if(ctx){play('');glide(level.gain,0,.005);amplitude=0;}
 }
 document.addEventListener('visibilitychange',()=>document.hidden?halt():update());
 window.addEventListener('pagehide',halt);
 window.addEventListener('pageshow',update);
 window.addEventListener('online',()=>{retryAt=0;update();});
 return {tracks,battle,connect,adjust,scene,update,impact,mute,preview,radio,
  listen:()=>{if(memory||waiting){clearMemory();update();}else radio();},
  seek:()=>{if(requested==='film')play('film');},
  get volumes(){return mix.slice();},
  get place(){return areas[game.zone]||'home';},
  get state(){return {playing:voice?.id||'',requested,failed,demo,ready:!!ctx,radio:!!memory||waiting};}
 };
})();
