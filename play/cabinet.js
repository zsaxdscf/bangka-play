'use strict';
// A counter and the player's collection share the object viewer. A public
// catalogue is read-only and cannot grant anything to any of the save slots.
const Cabinet=(()=>{
 const {items,src,photo,owned}=CabinetItems;
 const scripts=new Map(),bundled=typeof Atelier!=='undefined';
 const moduleFor={candy:'boxes',powder:'boxes',silk:'textiles',cloth:'textiles',kimono:'textiles',
   bowl:'porcelain',cup:'porcelain',curry:'food',lunch:'food',game:'paper',watch:'clock'};
 function include(file){
   if(!scripts.has(file))scripts.set(file,new Promise((ok,no)=>{
     const js=document.createElement('script');
     js.onload=ok;js.onerror=()=>{scripts.delete(file);js.remove();no(new Error(file));};
     js.src='play/'+file+'.js';document.head.append(js);
   }));
   return scripts.get(file);
 }
 async function load(id){
   if(bundled)return;
   // Don't fetch the renderer for a walk, the old album, or even the index.
   // A failed study can be retried without breaking the other thirteen.
   if(!(window.WebGL2RenderingContext||window.WebGLRenderingContext))throw Error('No WebGL');
   await include('vendor/three.min');await include('cabinet/studio');
   await include('cabinet/'+(moduleFor[id]||id));
 }
 const glyphs={
   shelf:'M3 4h18v16H3zM3 12h18M9 4v16M15 4v16',
   back:'m15.5 4-8 8 8 8',prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',
   close:'m5 5 14 14M5 19 19 5',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
   spin:'M5 8c-6 2-4 9 7 9s13-7 7-9M9 14l4 3-4 3M7 9l5-3 5 3v4l-5 2-5-2z',
   reset:'M4 10A8 8 0 1 1 6 18M4 4v6h6',
   full:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
   reduce:'M10 4v6H4m10-6v6h6m0 4h-6v6m-4 0v-6H4',
   book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
   photo:'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 6M16 8a1.2 1.2 0 1 0 0 .1',
   lock:'M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3m-4 4v2',
   external:'M8 8h12v12H8zM4 15V4h11',
   shop:'M3 9l2-6h14l2 6c0 4-5 4-5 0 0 4-8 4-8 0 0 4-5 4-5 0M5 13v8h14v-8M10 21v-6h4v6',
   hand:'M4 12V9m-2 2 2-2 2 2M9 13V5a1.5 1.5 0 0 1 3 0v7-2a1.5 1.5 0 0 1 3 0v2a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v3l-2 5h-9l-5-6q-1-3 2-2l2 2Z',
   check:'M4 12l5 5L20 6',flip:'M6 4h11v16H6zM3 8l-2 4 2 4m18-8 2 4-2 4M9 7h5'
 };
 const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+glyphs[name]+'"/></svg>';
 const button=(id,text,cls='',label='',attrs='')=>'<button type="button" class="cb-btn '+cls+'" id="'+id+'" '+
      (label?'title="'+label+'" aria-label="'+label+'" ':'')+attrs+'>'+text+'</button>';
 const ico=(id,symbol,label,cls='',attrs='')=>button(id,icon(symbol),'cb-icon '+cls,label,attrs);
 const pad=n=>String(n).padStart(2,'0'),limit=(v,min,max)=>Math.max(min,Math.min(v,max));
 const credit=(name,url)=>'<a class="cb-cite" href="'+url.replaceAll('&','&amp;')+'" target="_blank" rel="noopener noreferrer">'+name+icon('external')+'</a>';
 // In portrait play the entire stage is rotated 90 degrees; the independent
 // catalogue is already upright. Convert both drags and pinch centres.
 function contact(e,el){
   const r=el.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
   return el.closest('#stage.turned')?[y/r.height,1-x/r.width]:[x/r.width,y/r.height];
 }
 function gestures(area,move,scale){
   const pts=new Map();
   const pair=()=>{
     const [a,b]=pts.values();return [Math.hypot((a[0]-b[0])*area.clientWidth,(a[1]-b[1])*area.clientHeight),(a[0]+b[0])/2,(a[1]+b[1])/2];
   };
   const up=e=>pts.delete(e.pointerId);
   area.onlostpointercapture=area.onpointerup=area.onpointercancel=up;
   area.onpointerdown=e=>{
     if(pts.size>1||e.button!==0)return;
     area.setPointerCapture(e.pointerId);pts.set(e.pointerId,contact(e,area));e.preventDefault();
   };
   area.onpointermove=e=>{
     const prev=pts.get(e.pointerId);if(!prev)return;
     const q=contact(e,area),p=pts.size===2?pair():null;pts.set(e.pointerId,q);
     if(p){const [d,cx,cy]=pair();if(p[0]>5&&d>5)scale(d/p[0],p[1],p[2],cx-p[1],cy-p[2]);}
     else move(q[0]-prev[0],q[1]-prev[1],e);
     e.preventDefault();
   };
   area.addEventListener('wheel',e=>{
     e.preventDefault();scale(Math.exp(-limit(e.deltaY,-300,300)*.002),...contact(e,area));
   },{passive:false});
   area.ondblclick=e=>scale(1.39,...contact(e,area));
 }
 // A local 4×4 contact sheet of the same meshes is available to browsers
 // without WebGL, and after unexpected context loss on a mobile device.
 function fallback(el,item,report){
   let index=0,x=0,y=0,zoom=1,tx=0,ty=0,open=false,spinning=false,autoturn=null;
   const wrap=document.createElement('div'),img=new Image();
   wrap.className='cb-strip';img.alt='';img.draggable=false;
   function show(){
     const k=open?15:index;
     img.style.transform='translate('+(-25*(k%4))+'%,'+(-25*Math.floor(k/4))+'%)';
     wrap.style.transform='translate(-50%,-50%) translate('+(100*tx)+'%,'+(100*ty)+'%) scale('+zoom+')';report({zoom,spinning,open});
   }
   function stop(){clearInterval(autoturn);spinning=false;}
   function update(){
     if(y>.32)index=12;else if(y<-.32)index=13;
     else index=(Math.round(x*12)%12+12)%12;
     show();
   }
   img.onload=()=>{if(el.isConnected){wrap.append(img);el.append(wrap);el.classList.add('cb-flat');}};
   img.onerror=()=>{
     if(!el.isConnected)return;stop();el.classList.add('cb-photo-only');
     const box=el.closest('.cb-hero');
     box.querySelector('.cb-loading').textContent='網路不穩，暫時顯示縮圖';
     box.querySelectorAll('.cb-tools button').forEach(b=>b.disabled=true);
   };
   img.src=src(item.id+'-angles');
   show();
   return {close(){stop();wrap.remove();},rotate(a,b){stop();open=false;x+=a/6.28;y=limit(y+b/4,-.52,.52);update();},
      spin(){if(spinning){stop();show();return;}
        open=false;y=0;spinning=true;show();autoturn=setInterval(()=>{if(!el.isConnected){stop();return;}x+=1/12;update();},430);
      },
      magnify(k,u=.5,v=.5,px=0,py=0){
        stop();const prev=zoom;zoom=limit(zoom*k,.7,3.25);
        const b=Math.max(0,(zoom-1)*.47);
        const rx=el.clientWidth/(wrap.offsetWidth||el.clientWidth),ry=el.clientHeight/(wrap.offsetHeight||el.clientHeight);
        tx=limit(tx*zoom/prev+((u-.5)*(1-zoom/prev)+px)*rx,-b,b);
        ty=limit(ty*zoom/prev+((v-.5)*(1-zoom/prev)+py)*ry,-b,b);show();
      },
      reset(){stop();x=y=tx=ty=0;zoom=1;open=false;update();},split(){stop();open=!open;zoom=1;tx=ty=0;show();}};
 }
 function mount(root,opts={}){
   const web=!opts.back,archive=!!opts.till;
   const one=s=>root.querySelector(s);
   const on=(id,fn)=>{const e=one('#'+id);if(e)e.onclick=fn;};
   const flip=()=>opts.flip?.();
   const d=()=>opts.daily?.()||{};
   const list=()=>items.filter(c=>web||owned(d(),c));
   const hash=()=>items.find(c=>c.id===location.hash.slice(1).split('/')[0])?.index;
   let current=web?hash():opts.index,mode=web?'sample':archive?'counter':'collection';
   let scene='item',compare=false,large=false,p=0,preview=null,sold=false;
   let viewer=null,alive=true,cleanup=null,oldFocus=null;
   const own=c=>!web&&owned(d(),c);
   const old=c=>!web&&!c.side&&!!(d().vintage&(1<<c.floor));
   const name=c=>old(c)&&opts.legacy?opts.legacy[c.floor]:c.name;
   const got=()=>list().length;
   const indexURL=()=>{
     if(!web)return;
     const c=items[current],hash=scene==='grid'?'#all':'#'+c.id+(compare?'/'+(c.photos?p+1:'source'):'');
     if(location.hash!==hash)history.replaceState(null,'',hash);
   };
   const count=()=>web?'立體圖錄':'收藏庫 <span>'+got()+' / 14</span>';
   function destroy(){
     viewer?.close();viewer=null;cleanup?.();cleanup=null;
   }
   function close(fn=opts.back){
     destroy();alive=false;
     window.removeEventListener('keydown',key,true);
     if(web)window.removeEventListener('hashchange',address);
     fn?.();
   }
   function back(){
     if(!alive)return;
     if(preview){hidePhoto();return;}
     if(large){focusMode(false);return;}
     if(compare){notes(false);return;}
     if(scene==='album'){one('#activityClose')?.click();return;}
     if(scene==='item'&&mode==='counter'){close();return;}
     if(scene==='item'&&(web||mode==='collection'&&opts.index===undefined||mode==='shelf')){grid();return;}
     if(scene==='grid'&&archive){mode='counter';show(opts.index);return;}
     if(web){show(6);return;}
     close();
   }
   function header(sub,buttons='',title='菊元百貨店'){
     return '<header class="cb-top"><div class="cb-brand">'+KikuReader.mark+'<div><b>'+title+'</b><small>'+sub+'</small></div></div>'+
       '<nav>'+buttons+'</nav></header>';
   }
   const closeButton=(s='返回')=>button('activityClose',icon('back')+s,'cb-exit');
   const storeLink='<a class="cb-btn cb-bright" href="./?walk=kiku">進店試玩 '+icon('shop')+'</a>';
   function shell(html,kind=''){
     root.innerHTML='<section class="cb-sheet '+kind+'" aria-label="菊元百貨店・立體收藏" '+(web?'':'role="dialog" aria-modal="true"')+'>'+html+'</section>';
     root.tabIndex=-1;root.focus({preventScroll:true});
     on('activityClose',back);on('lookAround',back);
   }
   function archiveAt(index=14,fromGrid=false){
     const before=scene;
     if(web){location.href='kikumoto.html#'+Kiku.counters[index].id;return;}
     destroy();scene='album';flip();
     cleanup=KikuReader.mount(root,{index,flip,backText:fromGrid?'回收藏庫':'回模型',back:()=>{
       if(before==='grid')grid();else show(current);
     }});
   }
   function grid(){
     destroy();scene='grid';p=0;compare=large=false;preview=null;indexURL();
     if(archive)mode='shelf';
     const title=web?'菊元百貨店':'阿泉的收藏庫';
     const caption=web?'昭和十一年　·　立體圖錄':'榮町　·　菊元百貨店';
     const actions=button('cbAlbum',icon('book')+'老照片')+(web?storeLink:closeButton(archive?'回櫃檯':opts.backText||'返回'));
     const tiles=items.map(c=>{
       const locked=!web&&!own(c),label=web?'看模型':locked?'未收藏，查看取得方式':'已收藏';
       return '<button class="cb-cell'+(locked?' cb-locked':'')+'" type="button" data-cb="'+c.index+'" aria-label="'+Kiku.level(c.floor)+' '+name(c)+'，'+label+'">'+
        '<div class="cb-loc"><small>'+Kiku.level(c.floor)+'</small>'+(locked?icon('lock'):web?'<i>'+pad(c.index+1)+'</i>':icon('check'))+'</div>'+
        '<img draggable="false" src="'+src(c.id)+'" alt=""><b>'+name(c)+'</b></button>';
     }).join('');
     shell(header(caption,actions,title)+'<div class="cb-lots" tabindex="0">'+tiles+'</div>'+
         '<div class="cb-legend"><strong>'+(web?'全七層　十四件':'已藏 '+got()+' / 14')+'</strong><p>'+
          (web?'選一件轉著看。試看不會改動遊戲存檔。':got()===14?'七層的收藏都齊了。點一件，翻到背面找細節。':'在櫃檯買下商品或點餐就能收藏。點鎖頭查樓層。')+
         '</p></div>','cb-gallery');
     if(web)document.title='立體圖錄｜菊元百貨店・艋舺拳路';
     on('cbAlbum',()=>archiveAt(14,true));
     root.querySelectorAll('[data-cb]').forEach(el=>el.onclick=()=>{
       const i=Number(el.dataset.cb),c=items[i];flip();
       if(!web&&!own(c)){
         root.querySelector('.cb-cell.is-selected')?.classList.remove('is-selected');el.classList.add('is-selected');
         one('.cb-legend').innerHTML='<strong>'+c.name+'</strong><p>'+Kiku.level(c.floor)+(c.side?'右櫃':'左櫃')+' · '+c.dept+'　'+(c.floor===4?'點餐後留作紀念':'購入後收藏')+'</p>'+
             button('cbHint',icon('book')+'看圖錄');
         on('cbHint',()=>archiveAt(i,true));return;
       }
       if(!web)mode='shelf';show(i);
     });
     if(current!=null)one('[data-cb="'+current+'"]')?.scrollIntoView({block:'nearest'});
   }

   function select(step){
     const choices=list(),at=choices.findIndex(c=>c.index===current);
     if(choices.length<2)return;
     flip();show(choices[(at+step+choices.length)%choices.length].index);
   }
   function show(i,reference=''){
     destroy();scene='item';current=i;compare=large=false;preview=null;p=0;
     const c=items[i],sale=mode==='counter'?opts.till():null;
     if(web)document.title=c.name+'｜菊元百貨店立體圖錄・艋舺拳路';
     const bookId=c.side?'lookBook':'seeBags';
     const exit=sale?button('lookAround',icon('back')+'繼續逛','cb-exit'):web?storeLink:
       mode==='collection'&&opts.index!==undefined?closeButton(opts.backText||'返回'):closeButton(archive?'回櫃檯':opts.backText||'返回');
     const menu=button('cbShelf',icon('shelf')+'<span id="cbCount">'+count()+'</span>')+
       (sale?button(bookId,'購物簿'):'')+exit;
     const hero='<div class="cb-hero">'+
       '<div class="cb-display"><div class="cb-shade"></div><div class="cb-surface" tabindex="0" role="group" aria-label="'+c.name+'模型，可拖曳旋轉或按方向鍵">'+
       '<img draggable="false" class="cb-poster" src="'+src(c.id)+'" alt="'+c.caption+'立體模型"></div></div>'+
       '<div class="cb-badge"><span>'+pad(i+1)+'</span> / 14</div>'+ico('cbFull','full','放大檢視')+
       '<div class="cb-tools">'+ico('cbSpin','spin','自動旋轉','','aria-pressed="false" disabled')+
         ico('cbMinus','minus','縮小','','disabled')+ico('cbPlus','plus','放大','','disabled')+
         ico('cbReset','reset','回到初始角度','','disabled')+
         (c.action?button('cbSplit',icon('flip')+'<span>'+c.action[0]+'</span>','cb-action','','aria-pressed="false" disabled'):'')+'</div>'+
         '<span class="cb-loading">準備模型…</span></div>';
     shell(header(Kiku.level(c.floor)+'　·　'+c.dept,menu)+
       '<div class="cb-content">'+hero+'<aside class="cb-info"></aside></div><footer class="cb-bottom"></footer>','cb-single');
     on('cbShelf',()=>{flip();grid();});on(bookId,()=>close(opts.book));
     // A labelled exit always returns to its destination in one tap.
     // Escape, in contrast, dismisses just the current study or photo.
     if(sale)on('lookAround',()=>close());
     else if(!web&&mode==='collection'&&opts.index!==undefined)on('activityClose',()=>close());
     if(!sale&&!web&&mode==='shelf')on('activityClose',()=>archive?(mode='counter',show(opts.index)):close());
     on('cbFull',()=>focusMode(!large));
     const startAt=Number(reference)-1;
     const fromPhoto=Number.isInteger(startAt)&&startAt>=0&&startAt<(c.photos?.length||0);
     if(fromPhoto)p=startAt;
     notes(reference==='source'||fromPhoto);bottom();
     const slot=one('.cb-surface');
     const hint=one('.cb-loading'),valid=()=>alive&&root.isConnected&&slot.isConnected;
     function changed({zoom,spinning,open,part}){
       if(!valid())return;
       if(slot.dataset.renderer==='webgl')hint.textContent=zoom>1.01?'雙指移動與縮放　·　單指轉動':'拖曳旋轉　·　雙指縮放';
       one('#cbSpin').setAttribute('aria-pressed',String(spinning));
       one('#cbMinus').disabled=zoom<=.701;one('#cbPlus').disabled=zoom>=3.249;
       const act=one('#cbSplit');
       if(act){act.setAttribute('aria-pressed',String(!!part||open));act.querySelector('span').textContent=part?'看全組':c.action[+open];}
       slot.dataset.zoom=zoom.toFixed(2);
     }
     function ready(v,still=false){
       if(!valid()){v?.close();return;}
       viewer=v;
       hint.textContent=still?'備用視角　·　左右拖曳':'拖曳旋轉　·　雙指縮放';
       hint.classList.toggle('cb-notgl',still);
       slot.dataset.renderer=still?'angles':'webgl';
       slot.classList.toggle('cb-ready',!still);
       for(const b of root.querySelectorAll('.cb-tools button'))b.disabled=false;
       const match=one('#cbAlign');if(match){match.disabled=still;match.hidden=still;}
       if(!still&&fromPhoto&&compare&&c.angles?.[p])viewer.study(...c.angles[p]);
     }
     function rescue(){
       if(!valid())return;
       ready(fallback(slot,c,changed),true);
     }
     load(c.id).then(()=>valid()?Atelier.present(slot,c.id,{change:changed,lost:rescue}):null)
       .then(v=>{if(v)ready(v);}).catch(rescue);
     gestures(slot,(x,y,e)=>{
       if(e.shiftKey)viewer?.magnify(1,.5,.5,x,y);
       else viewer?.rotate(x*5.5,y*3.84);
     },(...a)=>viewer?.magnify(...a));
     slot.oncontextmenu=e=>e.preventDefault();
     for(const [id,f]of [['cbSpin',()=>viewer?.spin()],['cbMinus',()=>viewer?.magnify(.795)],
         ['cbPlus',()=>viewer?.magnify(1.26)],['cbReset',()=>viewer?.reset()],['cbSplit',()=>viewer?.split()]])on(id,f);
   }
   function focusMode(value){
     large=value;const frame=one('.cb-single');frame.classList.toggle('cb-focus',large);
     const button=one('#cbFull'),label=large?'結束放大':'放大檢視';
     button.innerHTML=icon(large?'reduce':'full');button.setAttribute('aria-label',label);button.title=label;
     frame.querySelector('.cb-surface').focus({preventScroll:true});
   }
   function bottom(){
     const foot=one('.cb-bottom'),c=items[current];
     if(mode!=='counter'){
       const all=list();
       const msg=web?'自由試看':old(c)?'舊藏保留 · '+name(c):c.floor===4?'用餐紀念':'已收入收藏庫';
       foot.innerHTML=(all.length>1?button('cbPrev',icon('prev')+'上一件'):'')+
         '<p class="cb-status">'+(web?icon('hand'):icon('check'))+msg+'</p>'+
         (all.length>1?button('cbNext','下一件'+icon('next'),'cb-primary'):button('cbGrid','看收藏庫','cb-primary'));
       on('cbNext',()=>select(1));on('cbPrev',()=>select(-1));on('cbGrid',grid);return;
     }
     const a=opts.till();
     const message=a.vintage?'舊藏保留 · '+a.vintage:a.bought?a.meal?(own(c)?'今日已用餐 · 已收藏':'今天用過餐了，明天再來'): '已收入收藏庫':
       !a.ok?'還差 '+(a.price-a.balance)+' 錢':a.meal?'每日一餐 · 體力氣力全滿':c.id==='shoes'?'走路快一成':a.discount?'集印折價':'買下就能收藏';
     foot.innerHTML='<div class="cb-purse">現有 <b>'+a.balance+'</b> 錢</div>'+
       a.extras.map(([id,s])=>button(id,s)).join('')+
       '<p class="cb-sale" role="status">'+message+'</p>'+
       (a.bought?button('cbAfter',icon('shelf')+'看收藏庫','cb-primary'):
       button('purchase',(a.meal?'點一份':'買下來')+'　'+a.price+' 錢','cb-pay','',a.ok?'':'disabled'));
     for(const [id,,go] of a.extras)on(id,()=>close(go));
     on('cbAfter',()=>{flip();grid();});
     on('purchase',e=>{
       if(!alive||!e.currentTarget.isConnected||!opts.pay())return;
       sold=true;one('#cbCount').innerHTML=count();bottom();notes(false);
     });
   }
   function notes(val){
     compare=val;indexURL();
     const c=items[current],aside=one('.cb-info');
     const oldName=old(c)?name(c):null;
     if(!compare){
       const isSale=mode==='counter',has=own(c);
       const note=oldName?'舊購物簿裡的「'+oldName+'」和原有效果都保留。展示的是現行櫃位的'+c.name+'。':
         isSale&&sold?c.result:c.hint;
       aside.innerHTML='<div class="cb-summary">'+
          '<div class="cb-kicker"><span>'+c.kind+'</span><time>'+c.date+'</time></div>'+
          '<div class="cb-title"><h1>'+c.name+'</h1>'+
          (has?'<em class="cb-seal">'+(c.floor===4?'食記':oldName?'舊藏':'入藏')+'</em>':'')+'</div>'+
          '<h2>'+c.caption+'</h2><p class="cb-note">'+note+'</p>'+
          '<div class="cb-links">'+button('cbSources',icon('photo')+(c.photos?'實物對照':'實物出處'))+button('cbArchive',icon('book')+'舊圖錄')+'</div></div>';
       on('cbSources',()=>{flip();notes(true);});
       on('cbArchive',()=>archiveAt(current));
     }else{
       aside.innerHTML='<div class="cb-reference"><div class="cb-refhead"><b>'+c.name+' · '+c.kind+'</b>'+button('cbBack',icon('back')+'物件')+'</div>'+
         '<div class="cb-refscroll" tabindex="0">'+
         (c.photos?'<div class="cb-compare"></div>':'<div class="cb-direct"><small class="cb-open-note">實物照片 · 開啟原典藏頁</small>'+credit(...c.refs[0])+'</div>')+
         '<p>'+c.detail+'</p><div class="cb-refs">'+c.refs.slice(c.photos?0:1).map(([name,url])=>credit(name,url)).join('')+'</div>'+
         button('cbArchive',icon('book')+'看舊圖錄')+'</div></div>';
       on('cbBack',()=>notes(false));on('cbArchive',()=>archiveAt(current));
       if(c.photos)photoPanel();
     }
   }
   function proof(index){
     const c=items[current],n=c.photos.length;
     return '<img src="'+photo(c,index)+'" alt="'+c.photos[index]+'" draggable="false">'+
       (n===1?'':'<small>'+pad(index+1)+' / '+pad(n)+'</small>');
   }
   function photoPanel(){
     const c=items[current],n=c.photos.length;
     one('.cb-compare').innerHTML='<div class="cb-photo-wrap">'+
       '<button type="button" class="cb-photo" id="cbPhoto" aria-label="放大實物照片">'+proof(p)+icon('full')+'</button>'+
       (n===1?'':ico('cbBefore','prev','上一張實物照片')+ico('cbAfterPhoto','next','下一張實物照片'))+
       '</div><div class="cb-under"><small class="cb-credit">'+c.photos[p]+'<br>'+c.credit+'</small>'+
       (c.angles?.[p]&&one('.cb-surface').dataset.renderer!=='angles'?button('cbAlign','轉到這面','cb-match','比對照片的拍攝角度',viewer?.study?'':'disabled'):'')+'</div>';
     on('cbAlign',()=>{viewer?.study?.(...c.angles[p]);flip();});
     on('cbPhoto',enlarge);on('cbBefore',()=>stepPhoto(-1));on('cbAfterPhoto',()=>stepPhoto(1));
   }
   function stepPhoto(k){
     const n=items[current].photos.length;p=(p+n+k)%n;indexURL();flip();photoPanel();
     if(preview)largePhoto();
   }
   function hidePhoto(){
     preview?.remove();preview=null;
     if(oldFocus?.isConnected)oldFocus.focus({preventScroll:true});
     else one('#cbPhoto')?.focus({preventScroll:true});
   }
   function enlarge(){
     oldFocus=document.activeElement;
     preview=document.createElement('section');preview.className='cb-light';preview.setAttribute('role','dialog');
     preview.setAttribute('aria-label','實物照片');one('.cb-sheet').append(preview);largePhoto();
   }
   function largePhoto(){
     const c=items[current],n=c.photos.length;
     preview.innerHTML='<div class="cb-light-head"><b>'+c.photos[p]+'</b>'+ico('cbZoomOut','minus','縮小實物照片')+
       button('cbFit','100%','', '原始比例')+ico('cbZoomIn','plus','放大實物照片')+ico('cbDone','close','關閉實物照片')+'</div>'+
       '<div class="cb-light-image">'+proof(p)+'</div><div class="cb-light-foot">'+
       (n>1?ico('cbPhotoPrev','prev','前一張'):'')+'<small>'+c.credit+'</small>'+(n>1?ico('cbPhotoNext','next','後一張'):'')+'</div>';
     on('cbDone',hidePhoto);on('cbPhotoPrev',()=>stepPhoto(-1));on('cbPhotoNext',()=>stepPhoto(1));
     const area=one('.cb-light-image'),im=area.querySelector('img');
     let k=1,tx=0,ty=0;
     function paint(){
       tx=limit(tx,(1-k)/2,(k-1)/2);ty=limit(ty,(1-k)/2,(k-1)/2);
       im.style.transform='translate('+100*tx+'%,'+100*ty+'%) scale('+k+')';
       one('#cbFit').textContent=Math.round(k*100)+'%';one('#cbZoomOut').disabled=k<=1;one('#cbZoomIn').disabled=k>=6;
     }
     function zoom(f,x=.5,y=.5,px=0,py=0){
       const q=limit(f*k,1,6);
       tx=(tx-x+.5)*q/k+x-.5+px;ty=(ty-y+.5)*q/k+y-.5+py;k=q;paint();
     }
     on('cbZoomOut',()=>zoom(.68));on('cbZoomIn',()=>zoom(1.48));on('cbFit',()=>zoom(.01));
     gestures(area,(x,y)=>{tx+=x;ty+=y;paint();},zoom);
     one('#cbDone').focus({preventScroll:true});paint();
   }

   function address(){
     const i=hash();if(i===undefined)grid();else show(i,location.hash.slice(1).split('/')[1]);
   }
   function key(e){
     if(!root.isConnected){close(null);return;}
     if(e.altKey||e.ctrlKey||e.metaKey)return;
     const k=e.code;
     if(k==='Tab'&&preview){
       const els=[...preview.querySelectorAll('button:not(:disabled)')];
       if(e.shiftKey&&document.activeElement===els[0]||!e.shiftKey&&document.activeElement===els.at(-1)){
         e.preventDefault();els[e.shiftKey?els.length-1:0].focus();
       }
     }
     if(k==='Escape'||k==='KeyP'&&!web){
       e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)back();return;
     }
     if(!web)e.stopPropagation();
     if(scene==='album'){
       if(!e.repeat&&k==='KeyE')one('#printFull')?.click();
       else root.onkeydown?.(e);
       return;
     }
     if(scene!=='item')return;
     if(preview){
       if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();stepPhoto(k==='ArrowRight'?1:-1);}
       if(k==='Equal'||k==='Minus'||k==='Digit0')one('#'+(k==='Equal'?'cbZoomIn':k==='Minus'?'cbZoomOut':'cbFit'))?.click();
       return;
     }
     if(e.target.closest?.('.cb-refscroll')&&k.startsWith('Arrow'))return;
     const rot={ArrowRight:[.21,0],ArrowLeft:[-.21,0],ArrowUp:[0,-.18],ArrowDown:[0,.18]};
     if(rot[k]){e.preventDefault();viewer?.rotate(...rot[k]);}
     if(['Equal','Minus','NumpadAdd','NumpadSubtract','Digit0'].includes(k)){
       e.preventDefault();
       if(k==='Digit0')viewer?.reset();else viewer?.magnify(k==='Minus'||k==='NumpadSubtract'?.83:1.2);
     }
   }
   KikuReader.art(root);
   window.addEventListener('keydown',key,true);
   if(web)window.addEventListener('hashchange',address);
   if(web)address();else if(current===undefined)grid();else show(current);
   return ()=>close(null);
 }
 return {mount};
})();
