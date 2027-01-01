// One audio clock, one master switch. Never wait for a sample on the combat path.
(() => {
  'use strict';
  let ctx,output,master,dry,resuming=false,muted=false,effectLevel=1;
  let mode='',riverLevel=0,fieldAt=-1,listenerScene='',audition=null,foreground=true;
  const last=new Map(),voices=new Set(),beds=new Map();
  const ready=new Set(),pending=new Map(),retry=new Map();
  let buffers=new Map();
  const level=()=>muted||!foreground||document.hidden?0:.68*effectLevel;
  const cap=(x,a,b)=>Math.min(b,Math.max(a,x));
  const awake=()=>ctx&&ctx.state!=='closed'&&level()>0;
  const clampPan=x=>cap(x,-.62,.62);
  const near=(x,start,end)=>cap((x-start)/(end-start),0,1);
  function fade(param,value,t=.008){
    const n=ctx.currentTime;
    param.cancelScheduledValues(n);
    param.setTargetAtTime(value,n,t);
    if(!value)param.setValueAtTime(0,n+t*7);
  }
  function volume(){
    if(!master)return;
    fade(master.gain,level(),.006);
    if(!level()){stopDemo();silence();}
    update(true);
  }
  function effects(value){effectLevel=cap(value,0,1);volume();}
  function mute(value){muted=Boolean(value);volume();}
  function init(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    ctx=new Audio();
    master=ctx.createGain();master.gain.value=level();
    output=ctx.destination;
    if(ctx.createDynamicsCompressor){
      output=ctx.createDynamicsCompressor();
      output.threshold.value=-11;output.knee.value=5;output.ratio.value=8;
      output.attack.value=.002;output.release.value=.112;
      output.connect(ctx.destination);
    }
    master.connect(output);
    dry=ctx.createGain();dry.connect(master);
    last.clear();voices.clear();beds.clear();ready.clear();pending.clear();retry.clear();
    buffers=new Map();fieldAt=-1;listenerScene=mode='';audition=null;
  }
  function unlock(){
    try{
      if(!ctx||ctx.state==='closed')init();
      if(!ctx)return;
      window.Score?.connect(ctx,master,output);
      if(ctx.state!=='running'&&!resuming){
        resuming=true;
        Promise.resolve(ctx.resume()).catch(()=>{}).finally(()=>{resuming=false;});
      }
      if(awake()&&game.mode!=='mixer')load('moves');
    }catch{resuming=false;}
  }

  // The same small banks are embedded in the single-file build. Split once
  // into individual AudioBuffers to give every attack a sample-accurate start.
  async function decode(context,key){
    const table=window.FoleyCuts[key];
    let bytes;
    if(window.foleyBank?.[key]){
      const s=atob(window.foleyBank[key]),a=new Uint8Array(s.length);
      for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);
      bytes=a.buffer;
    }else{
      const cancel=new AbortController(),timer=setTimeout(()=>cancel.abort(),14000);
      try{
        const r=await fetch('fx/'+key+'.mp3',{signal:cancel.signal});
        if(!r.ok)throw Error('音效檔讀取失敗');
        bytes=await r.arrayBuffer();
      }finally{clearTimeout(timer);}
    }
    // Handle the promise as well as the callbacks on truncated responses.
    const bank=await new Promise((ok,fail)=>context.decodeAudioData(bytes,ok,fail)?.catch(fail));
    if(context!==ctx||context.state==='closed')return false;
    const rate=bank.sampleRate;
    // Find the palm transient in the lead-in. On some devices, MP3 decoder
    // padding would otherwise move a guard crack past its impact frame.
    const a=bank.getChannelData(0);
    let ref=0;
    for(let t=1;t<rate/6;t++)if(Math.abs(a[t])>Math.abs(a[ref]))ref=t;
    const shift=ref-Math.round(table.anchor*rate/48000);
    if(Math.abs(shift)>.056*rate||Math.abs(a[ref])<.08)throw Error('音效檔不完整');
    const staged=new Map();
    for(const [id,[ms,span]] of Object.entries(table.clips)){
      const start=Math.round(rate*ms/1000)+shift,size=Math.round(rate*span/1000);
      if(start<0||start+size>bank.length)throw Error('片段過短');
      const clip=context.createBuffer(bank.numberOfChannels,size,rate);
      for(let i=0;i<bank.numberOfChannels;i++){
        const v=clip.getChannelData(i);
        v.set(bank.getChannelData(i).subarray(start,start+size));
        // Avoid a click from the few samples of uncertainty in the decoder.
        if(key==='moves'){
          const edge=Math.round(.0008*rate);
          for(let j=0;j<edge;j++){v[j]*=j/edge;v[size-j-1]*=j/edge;}
        }else{
          const seam=(v[0]+v[size-1])*.5;
          for(let j=0;j<28;j++){
            v[j]+=(seam-v[j])*(1-j/28);v[size-j-1]+=(seam-v[size-j-1])*(1-j/28);
          }
        }
      }
      staged.set(id,clip);
    }
    if(key==='moves'){
      const ping=staged.get('ding1'),reverse=context.createBuffer(1,ping.length,rate);
      reverse.getChannelData(0).set(ping.getChannelData(0));reverse.getChannelData(0).reverse();
      staged.set('reverse',reverse);
    }
    for(const [id,clip] of staged)buffers.set(id,clip);
    ready.add(key);retry.delete(key);
    return true;
  }
  function load(key,force=false){
    if(ready.has(key))return Promise.resolve(true);
    if(pending.has(key))return pending.get(key);
    if(!awake()||(!force&&Date.now()<(retry.get(key)||0)))return Promise.resolve(false);
    const owner=ctx;
    const task=decode(owner,key).catch(()=>{
      if(owner===ctx)retry.set(key,Date.now()+18000);
      return false;
    }).then(ok=>{
      if(owner===ctx){
        pending.delete(key);
        if(ok)update(true);
      }
      return ok;
    });
    pending.set(key,task);return task;
  }

  function bed(id,target){
    const current=beds.get(id);
    if(target<.0005){
      if(current){
        fade(current.gain.gain,0,.064);
        current.source.stop(ctx.currentTime+.47);
        beds.delete(id);
      }
      return;
    }
    if(current){
      if(Math.abs(current.target-target)>.0015){
        current.target=target;
        fade(current.gain.gain,target,.19);
      }
      return;
    }
    const clip=buffers.get(id);
    if(!clip)return;
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=clip;source.loop=true;gain.gain.value=0;
    source.connect(gain).connect(master);
    source.onended=()=>{source.disconnect();gain.disconnect();};
    source.start(0,ctx.currentTime%clip.duration);
    fade(gain.gain,target,.32);
    beds.set(id,{source,gain,target});
  }
  function scene(){
    const z=game.zone||0;
    let tree=0,town=0,water=0;
    if(mode==='reel'){
      if(Opening.moving()){
        tree=.083;town=riverLevel?.031:.077;water=riverLevel*.34;
      }
    }else if(mode==='interior'){
      if(indoorFloor.level==='tea')town=.054;
      if(indoorFloor.level==='pool'){tree=.081;water=.146;}
      if(indoorFloor.level==='classroom')tree=.044;
      if(indoorFloor.level?.startsWith('k'))town=indoorFloor.level==='kRoof'?.105:.067;
    }else if(!['mixer','welcome','overture','confirm','pause','defeat','city'].includes(mode)){
      const street=z===0?near(hero.z,11,31):0;
      tree=[.109-street*.068,.025,.081,.059,.146,.064,.154,.028][z]||.05;
      town=[.033+street*.139,.198,.088,.117,.048,.095,.071,.186][z]||.07;
      if(z===5){
        const edge=Math.max(hero.z-Crossing.near,Crossing.far-hero.z,0);
        water=.254-.18*near(edge,0,15);
        town*=.39+.61*near(edge,1,11);
      }
      const night=game.evening||0;
      town*=1-.88*night;tree*=1-.49*night;water*=1+.14*night;
      if(z===6&&!Almanac.school())town*=.29;
      if(z===7&&!Almanac.shop())town*=.22;
    }
    const fighting=game.battle&&game.started&&camera.fighting;
    const amount=!awake()||game.pause?0:window.Score?.state.radio?.08:fighting?.19:
      mode==='talk'||mode==='shop'||mode==='handwork'?.43:mode==='almanac'||mode==='book'||mode==='clue'?.36:1;
    if(amount&&(tree||town||water)&&!ready.has('places')&&ready.has('moves')&&
        (!navigator.connection?.saveData||window.foleyBank))load('places');
    bed('leaves',tree*amount);bed('market',town*amount);bed('water',water*amount);
  }
  function update(force=false){
    if(!ctx||ctx.state==='closed')return;
    const prev=mode,here=game.mode,now=ctx.currentTime;
    const state=here+'-'+game.zone+'-'+(camera.fighting?1:0)+'-'+game.pause+'-'+(here==='reel'&&Opening.moving());
    if(!force&&state===listenerScene&&now<fieldAt)return;
    listenerScene=state;fieldAt=now+.107;mode=here;
    if(mode!=='mixer'&&audition)stopDemo();
    if(prev!==mode&&(prev==='reel'||['mixer','pause','welcome','overture'].includes(mode))||mode==='reel'&&!Opening.moving()||game.pause)silence();
    if(awake()&&!ready.has('moves')&&!['mixer','welcome','overture'].includes(mode))load('moves');
    scene();
  }
  function river(value){riverLevel=value;update(true);}
  function cut(v){
    if(v.stopping)return;
    v.stopping=true;fade(v.gain.gain,0,.006);
    const stopAt=ctx.currentTime+.047;
    for(const s of v.sources)try{s.stop(stopAt);}catch{}
  }
  function silence(){
    for(const v of voices)if(!v.demo)cut(v);
  }
  // Two small early reflections distinguish footsteps in the high museum
  // gallery from the boards of the tea house. They belong to this contact.
  function room(v,source){
    const dull=ctx.createBiquadFilter();
    dull.type='lowpass';dull.frequency.value=3300;
    source.connect(dull);v.nodes.push(dull);
    for(const [time,amp,pan] of [[.048,.26,-.33],[.104,.169,.35],[.173,.091,-.15]]){
      const d=ctx.createDelay(.25),g=ctx.createGain();
      d.delayTime.value=time;g.gain.value=amp;
      dull.connect(d).connect(g);
      if(ctx.createStereoPanner){
        const spread=ctx.createStereoPanner();spread.pan.value=pan;
        g.connect(spread).connect(v.gain);v.nodes.push(spread);
      }else g.connect(v.gain);
      v.nodes.push(g,d);
    }
  }
  function clean(v){
    voices.delete(v);
    for(const n of v.nodes)n.disconnect();
    v.gain.disconnect();
  }
  function render(name,at,side,material,amount,demo=false){
    if(!demo&&voices.size>=28){
      const victim=Array.from(voices).find(v=>!v.stopping&&!v.demo&&!v.important);
      if(victim)cut(victim);
      if(voices.size>=35)return at;
    }
    const v={demo,gain:ctx.createGain(),sources:[],nodes:[],important:!!hits[name]};
    const echo=material==='hall'&&name==='step';
    let bus=v.gain,until=at;
    if(Math.abs(side)>.015&&ctx.createStereoPanner){
      bus=ctx.createStereoPanner();bus.pan.value=clampPan(side);
      bus.connect(v.gain);v.nodes.push(bus);
      // Keep a centred single-channel hit at the same perceived level as a nearby one.
      v.gain.gain.value=1.3;
    }
    if(echo){
      const input=ctx.createGain();input.connect(bus);v.nodes.push(input);
      room(v,input);bus=input;
    }
    v.gain.connect(dry);
    Foley.render(name,material,amount,(key,gain,rate,delay,shift)=>{
      const clip=buffers.get(key);
      if(!clip)return;
      const src=ctx.createBufferSource(),f=ctx.createGain();
      src.buffer=clip;src.playbackRate.value=rate;f.gain.value=gain;
      src.connect(f);v.nodes.push(f);
      if(shift&&ctx.createStereoPanner){
        const pan=ctx.createStereoPanner();pan.pan.value=shift;
        f.connect(pan).connect(bus);v.nodes.push(pan);
      }else f.connect(bus);
      v.sources.push(src);
      const t=at+delay;
      until=Math.max(until,t+clip.duration/rate);
      src.onended=()=>{
        src.disconnect();
        v.sources.splice(v.sources.indexOf(src),1);
        if(!v.sources.length){
          if(echo)setTimeout(()=>clean(v),197);else clean(v);
        }
      };
      src.start(t);
    });
    if(!v.sources.length)clean(v);else voices.add(v);
    return until+(echo?.18:0);
  }

  const hits={
    heavy:'heavy',footHit:'heavy',sweepHit:'heavy',staffHit:'heavy',finisher:'heavy',quake:'heavy',
    slam:'heavy',collide:'heavy',breakGuard:'heavy',guard:'guard',parry:'guard',armour:'guard',
    thud:'thud',hurt:'hurt',land:'land',warn:'warn',rage:'warn',slash:'slash',bell:'bell',win:'win'
  };
  // A single advancing hit may overlap three enemies. Preserve different
  // materials (e.g. a crate and a torso), never stack three identical cracks.
  const wait={coin:.19,step:.1,land:.107,slam:.08,collide:.08,guard:.072,
    ui:.05,talk:.112,bird:3.38,warn:.12,stance:.22,ready:.16,stamp:.103};
  function floorOf(a){
    if(indoorFloor.active)return indoorFloor.level==='tea'?'wood':'hall';
    if(Crossing.active&&Crossing.height(a.x,a.z)>.15)return 'bridge';
    if(game.zone===0&&WalkRig.steps(a.x,a.z)>.01)return 'steps';
    return game.zone===4||game.zone===5?'dust':'street';
  }
  // The network is never in the critical path. If a very first hit arrives
  // before decoding or a request failed, keep just its immediate tactile cue.
  function fallback(kind,now){
    const warning=kind==='warn',block=kind==='guard';
    if(!kind||['bell','win','slash'].includes(kind))return;
    const src=ctx.createOscillator(),amp=ctx.createGain();
    const length=warning?.187:block?.061:.108;
    src.frequency.setValueAtTime(warning?291:block?666:182,now);
    src.frequency.exponentialRampToValueAtTime(warning?580:block?256:53,now+length);
    amp.gain.setValueAtTime(0,now);
    amp.gain.linearRampToValueAtTime(warning||block?.085:.187,now+.003);
    amp.gain.exponentialRampToValueAtTime(.0001,now+length);
    src.connect(amp).connect(dry);
    src.onended=()=>{src.disconnect();amp.disconnect();};
    src.start(now);src.stop(now+length+.006);
  }
  function play(name,actor,material='',amount=1){
    if(!awake()||game.pause||game.mode==='overture'&&name==='step')return;
    const now=ctx.currentTime;
    if(game.mode==='reel'&&!Opening.moving())return;
    if(game.mode==='mixer'&&!['ui','pick'].includes(name))return;
    if(now-(last.get(name)??-10)<(wait[name]??.042))return;
    if(name==='bird'&&game.mode!=='reel'&&(camera.fighting||indoorFloor.active))return;
    last.set(name,now);
    const hit=hits[name];
    if(hit)window.Score?.impact(hit);
    if(!ready.has('moves')){
      const first=load('moves');
      if(name==='boat'&&game.mode==='reel'){
        // The opening ferry can be the very first gesture on a cold connection.
        first.then(ok=>{
          if(ok&&awake()&&game.mode==='reel'&&Opening.moving()&&Opening.elapsed()<1.8)
            render('boat',ctx.currentTime,-.14,'',.88);
        });
      }else fallback(hit,now);
      return;
    }
    if(name==='step'){
      material=material||floorOf(actor||hero);
      if(camera.fighting&&game.battle)amount*=.71;
    }
    const dx=actor&&Number.isFinite(actor.x)?actor.x-hero.x:0;
    const dz=actor&&Number.isFinite(actor.z)?actor.z-hero.z:0;
    const depth=Math.hypot(dx,dz);
    let side=clampPan(dx*.138);
    if(name==='step')side=material==='street'?.046:0;
    if(name==='bird'&&!actor)side=Foley.random()-.5;
    if(name==='axle')side=actor?clampPan((actor.x-6.94)*.137):-.29+Foley.random()*.58;
    if(actor&&name!=='step'&&name!=='axle'){
      amount*=1-.44*near(depth,1.85,10);
      if(actor===partner)amount*=.84;
    }
    const collision=name==='slam'&&now-(last.get('collide')??-1)<.04;
    render(name,now+(collision?.094:0),side,material,amount);
  }
  function wheel(who,from){
    if(!awake()||game.battle||Math.floor(from/3.43)===Math.floor(who.x/3.43))return;
    const d=Math.hypot(who.x-hero.x,who.z-hero.z);
    if(d<11)play('wheel',who,'',1-near(d,4,11));
  }
  function stopDemo(){
    if(!audition)return;
    clearTimeout(audition.timer);
    audition=null;
    for(const v of voices)if(v.demo)cut(v);
  }
  function demo(index,refresh){
    stopDemo();
    if(!awake()||game.mode!=='mixer'||!Foley.scenes[index])return;
    const play={index,status:'loading'};audition=play;
    load('moves',true).then(ok=>{
      if(play!==audition)return;
      if(!ok||!awake()||game.mode!=='mixer'){
        play.status='failed';refresh();return;
      }
      const now=ctx.currentTime+.012;
      let end=now;
      play.status='playing';
      for(const [time,key,mat='',pan=0] of Foley.scenes[index][2])
        end=Math.max(end,render(key,now+time,pan,mat,1,true));
      const check=()=>{
        if(play!==audition)return;
        const left=end-ctx.currentTime;
        if(left>.013){play.timer=setTimeout(check,Math.max(51,left*1000));return;}
        audition=null;refresh();
      };
      check();refresh();
    });
  }
  function appear(){foreground=true;volume();}
  window.addEventListener('pagehide',()=>{foreground=false;volume();});
  window.addEventListener('pageshow',appear);
  window.addEventListener('online',()=>{retry.clear();update(true);});
  document.addEventListener('visibilitychange',volume);
  window.streetAudio={unlock,mute,effects,play,river,wheel,update,demo,stopDemo,
    get preview(){return audition?.status||'';},
    get state(){return {ready:ready.has('moves'),streets:ready.has('places'),active:voices.size,
      fields:Object.fromEntries([...beds].map(([id,v])=>[id,v.target])),failed:[...retry.keys()]};}
  };
})();
