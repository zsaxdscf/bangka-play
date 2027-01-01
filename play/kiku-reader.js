'use strict';
// One reader for an in-game counter, the in-game album and the WebGL-free edition.
// The page is always the scan. Only the viewport changes between a detail and the full page.
const KikuReader=(()=>{
 const {counters,plates,level,kind,refs,uri}=Kiku;
 const pad=n=>String(n).padStart(2,'0');
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const btn=(id,label,cls='',attrs='')=>'<button type="button" id="'+id+'" class="kp-btn '+cls+'" '+attrs+'>'+label+'</button>';
 const link=(url,label,cls='')=>'<a class="kp-link '+cls+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' <span>↗</span></a>';
 const thumb=i=>'<span class="kp-mini" style="background-position:'+(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%" aria-hidden="true"></span>';
 const bounds=(n,min,max)=>Math.min(max,Math.max(min,n));
 const mark='<i class="kp-mark" aria-hidden="true"></i>';
 const art=(node)=>{
   for(const [name,file] of [['--kp-icon','windows'],['--kp-tiles','index']]){
     node.style.setProperty(name,'url("'+new URL(uri(file),document.baseURI).href+'")');
   }
 };
 function mount(root,opts={}){
   const web=!opts.back;
   const address=()=>{
     const [name,view]=location.hash.slice(1).split('/');
     const index=counters.findIndex(c=>c.id===name);
     return [index,index<0?0:Math.max(0,counters[index].views.indexOf(view))];
   };
   const section=(i,n)=>'#'+counters[i].id+(n?'/'+counters[i].views[n]:'');
   let [current,number]=web?address():[opts.index,0];
   let screen='page',sold=false,closeSheet=null;
   if(!counters[current])current=14;
   const on=(id,fn)=>{const el=root.querySelector('#'+id);if(el&&fn)el.onclick=fn;};
   const go=(index,n=0)=>{
     if(current!==index)sold=false;
     current=index;number=n;
     if(web&&location.hash!==section(current,number))history.replaceState(null,'',section(current,number));
     opts.flip?.();render();
   };
   function clear(){
     if(closeSheet){closeSheet();closeSheet=null;}
   }
   function close(){
     if(screen!=='page'){render();return;}
     clear();opts.back?.();
   }
   function layout(body,type,heading,links='',foot='',exit='返回'){
     clear();screen=type;
     const last=web&&type==='page'?'<a href="./?walk=kiku" class="kp-btn kp-strong">進店試玩 ↗</a>':btn('activityClose',exit,'kp-leave');
     root.innerHTML='<section class="kp-sheet kp-'+type+'" '+(web?'':'role="dialog" aria-modal="true" ')+
      'aria-label="菊元百貨店圖錄"><header class="kp-top"><div class="kp-imprint">'+mark+'<div><strong>菊元百貨店</strong><small>'+heading+'</small></div></div>'+
      '<div class="kp-buttons">'+links+last+'</div></header>'+body+(foot?'<footer class="kp-foot">'+foot+'</footer>':'')+'</section>';
     on('activityClose',close);on('printIndex',index);on('printSources',sources);
     root.focus({preventScroll:true});
   }
   function index(){
     const cells=counters.map((c,i)=>'<button type="button" data-lot="'+i+'" '+(current===i?'aria-current="page"':'')+'>'+
       thumb(i)+'<span><small>'+level(c.floor)+'</small>'+c.name+'</span></button>').join('');
     layout('<div class="kp-indexGrid">'+cells+'<div class="kp-imprintEnd"><b>'+Object.keys(plates).length+' 幅</b><small>原刊與老照片</small></div></div>','directory','七層樓　／　全館圖錄',
       '', '<p>點一張圖就能翻閱。遊戲裡可在各樓選購。</p>'+btn('toFront','菊元店景','kp-strong'),'回到圖版');
     root.querySelectorAll('[data-lot]').forEach(el=>{el.onclick=()=>go(Number(el.dataset.lot));});
     on('toFront',()=>go(14));
   }
   function sources(){
     const c=counters[current],p=plates[c.views[number]];
     const unique=Array.from(new Set([...p.links,...c.links]));
     const titles=['菊元本店的廣告、印刷品或店景','在臺灣流通的圖像','日本的商品或店舖圖像'];
     const links=unique.map(k=>link(refs[k][1],refs[k][0])).join('');
     const share=web?'':link('https://bangka-fists.zsaxdscf.chatgpt.site/kikumoto.html'+section(current,number),'另開直式圖錄','kp-share');
     layout('<div class="kp-sources"><div><small>'+level(c.floor)+'　／　'+c.dept+'</small><h2>'+c.name+'</h2>'+
       '<p>'+c.note+'</p><p class="kp-gameNote">櫃位、售價、集印與對話是遊戲設定。臺灣與日本的對照圖未必是菊元販賣的款式。</p></div>'+
       '<div class="kp-cite"><small>'+kind[p.kind]+'　／　'+titles[p.kind]+'</small><div class="kp-scroll">'+links+'</div></div></div>',
       'evidence','圖版出處　／　'+p.title,'','<p>首筆為本圖來源。連結會另開原站，館藏頁可能有後來拍攝的實物照。</p>'+share,'回到圖版');
   }
   function photo(change,detail){
     const c=counters[current],p=plates[c.views[number]],slot=root.querySelector('.kp-viewport'),frame=slot.querySelector('.kp-frame');
     const im=document.createElement('img');
     im.alt=p.title+'，'+p.date+'，'+p.place;im.draggable=false;
     const W=p.width,H=p.height,full=[0,0,W,H],box=p.rect||full;
     let fit=1,max=8,k=1,x=W/2,y=H/2,vw=1,vh=1,started=false;
     const points=new Map(),dist=()=>{const [a,b]=[...points.values()];return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]));};
     function paint(){
       const hw=vw/(k*2),hh=vh/(k*2);
       if(detail){
         x=W<2*hw?W/2:bounds(x,hw,W-hw);
         y=H<2*hh?H/2:bounds(y,hh,H-hh);
         const meter=root.querySelector('.kp-percent');
         meter.textContent=Math.round(k/fit*100)+'%';
         root.querySelector('#printPlus').disabled=k>=max-.00001;
         root.querySelector('#printMinus').disabled=k<=fit+.00001;
         slot.classList.toggle('can-pan',k>fit+.0001);
       }
       frame.style.width=(W*k)+'px';frame.style.height=(H*k)+'px';
       frame.style.transform='translate3d('+(vw/2-x*k)+'px,'+(vh/2-y*k)+'px,0)';
     }
     function place(rect,zoom=1){
       const [l,t,w,h]=rect;
       k=bounds(Math.min(vw/w,vh/h)*zoom,fit,max);x=l+w/2;y=t+h/2;
       frame.style.clipPath=detail||!p.rect?'none':'inset('+[t/H,1-(l+w)/W,1-(t+h)/H,l/W].map(v=>v*100+'%').join(' ')+')';
       paint();
     }
     function resize(){
       if(!slot.isConnected||!slot.clientWidth||!slot.clientHeight)return;
       const relative=k/fit;
       vw=slot.clientWidth;vh=slot.clientHeight;
       fit=Math.min(vw/W,vh/H);
       max=Math.max(8*fit,2.8*Math.min(vw/box[2],vh/box[3]));
       if(detail&&started){k=bounds(fit*relative,fit,max);paint();}
       else place(box,detail&&!p.rect?1.52:1);
       started=true;
     }
     const obs=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
     obs?.observe(slot);
     frame.append(im);resize();
     im.onload=()=>{slot.classList.add('loaded');resize();};
     im.onerror=()=>{
       slot.classList.add('unavailable');
       const retry=slot.querySelector('.kp-load');
       retry.textContent='圖版未載入，點此重試';
       slot.onclick=()=>{slot.onclick=detail?null:change;slot.classList.remove('unavailable');retry.textContent='取圖中…';im.src=uri(p.file);};
     };
     im.src=uri(p.file);
     let zoomFn=null;
     if(detail){
       const point=e=>{
         const r=slot.getBoundingClientRect();
         return slot.closest('.turned')?[(e.clientY-r.top)*vw/r.height,(r.right-e.clientX)*vh/r.width]:
           [(e.clientX-r.left)*vw/r.width,(e.clientY-r.top)*vh/r.height];
       };
       const zoom=(factor,a=vw/2,b=vh/2,da=a,db=b)=>{
         const to=bounds(k*factor,fit,max);
         x+=(a-vw/2)/k-(da-vw/2)/to;
         y+=(b-vh/2)/k-(db-vh/2)/to;
         k=to;paint();
       };
       zoomFn=zoom;
       slot.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),...point(e));};
       slot.onpointerdown=e=>{
         if(points.size>=2||e.button!==0)return;
         slot.setPointerCapture(e.pointerId);points.set(e.pointerId,point(e));e.preventDefault();
       };
       const mid=()=>{const [a,b]=[...points.values()];return b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:a;};
       slot.onpointermove=e=>{
         if(!points.has(e.pointerId))return;
         const old=mid(),d=points.size===2?dist():0;
         points.set(e.pointerId,point(e));zoom(d?dist()/d:1,...old,...mid());
       };
       slot.onlostpointercapture=slot.onpointercancel=slot.onpointerup=e=>{points.delete(e.pointerId);};
       slot.ondblclick=e=>k>fit*1.15?place(full):zoom(2,...point(e));
       on('printPlus',()=>zoom(1.5));on('printMinus',()=>zoom(1/1.5));
       on('printReset',()=>place(full));on('printDetail',()=>place(box));
     }else{
       let origin=null,swiped=false;
       slot.onpointerdown=e=>{if(e.isPrimary){origin=[e.clientX,e.clientY];swiped=false;}};
       slot.onpointercancel=()=>{origin=null;};
       slot.onpointerup=e=>{
         if(!origin||!e.isPrimary||!slot.classList.contains('loaded'))return;
         let dx=e.clientX-origin[0],dy=e.clientY-origin[1];
         if(slot.closest('.turned'))[dx,dy]=[dy,-dx];origin=null;
         if(c.views.length>1&&Math.abs(dx)>Math.max(32,Math.abs(dy)*1.25)){
           swiped=true;go(current,(number+Math.sign(-dx)+c.views.length)%c.views.length);
         }else if(e.pointerType==='touch'&&Math.hypot(dx,dy)<12){
           // Some mobile browsers suppress the click immediately after a swipe.
           e.preventDefault();swiped=true;change();
         }
       };
       slot.onclick=()=>{if(!swiped&&slot.isConnected)change();};
     }
     const keys=e=>{
       if(!root.isConnected)return;
       if(e.code==='Escape')return;
       if(e.altKey||e.ctrlKey||e.metaKey)return;
       if(detail&&e.code==='Digit0')place(full);
       else if(detail&&['Minus','Equal','NumpadAdd','NumpadSubtract'].includes(e.code))zoomFn(/Minus|Subtract/.test(e.code)?1/1.5:1.5);
       else if(e.code.startsWith('Arrow')){
         const dx=Number(e.code==='ArrowRight')-Number(e.code==='ArrowLeft');
         if(detail){x+=dx*vw*.2/k;y+=(Number(e.code==='ArrowDown')-Number(e.code==='ArrowUp'))*vh*.2/k;paint();}
         else if(dx)go(current,(number+c.views.length+dx)%c.views.length);
       }else return;
       e.preventDefault();
     };
     root.onkeydown=keys;
     closeSheet=()=>{obs?.disconnect();im.onload=im.onerror=null;points.clear();root.onkeydown=null;};
   }
   function mountPhoto(p,large){
     const inner='<span class="kp-load" role="status">取圖中…</span><span class="kp-frame"></span>';
     return large?'<div class="kp-viewport" tabindex="0" aria-label="拖曳看細節，雙指縮放">'+inner+'</div>':
       '<button class="kp-viewport" type="button" aria-label="放大看'+esc(p.title)+'">'+inner+'</button>';
   }
   const stamp=p=>'<span class="kp-kind type'+p.kind+'">'+kind[p.kind]+'</span>';
   function magnify(){
     const c=counters[current],p=plates[c.views[number]];
     layout('<div class="kp-lightbox">'+mountPhoto(p,true)+'</div>','detail',p.title,
       btn('printReset','看整張')+(p.rect?btn('printDetail','看局部'):''),
       '<p>'+stamp(p)+'<span>'+p.place+'　'+p.date+'</span></p><div class="kp-buttons">'+
       btn('printMinus','−','kp-zoom','aria-label="縮小"')+'<output class="kp-percent"></output>'+btn('printPlus','＋','kp-zoom','aria-label="放大"')+
       '</div>','收起');
     photo(null,true);
   }
   const records=[
     '有菓子櫃，牛奶糖的品牌未詳。','有化粧品櫃，圖為當時市面商品。','菊元廣告有短筒鞋，圖中品牌另供比對。',
     '臺史博藏有菊元領帶，點「出處」看實物。','員工記得三樓賣絲巾，花色未詳。','菊元廣告列有腰帶，圖為同時代參考。',
     '大甲帽見於臺灣土產單，菊元進貨未詳。','四樓賣布有記載，衣料花色為故事設定。',
     '臺北有人吃咖哩飯，菊元有沒有賣仍待查。','1934 年的報導寫過客人在菊元吃炸豬排飯。',
     '這張選舉雙六出自臺中州，僅供對照。','員工記得有賣手錶，照片是大阪的店面。',
     '員工記得七樓有碗盤，款式未詳。','圖中杯碟供比對，菊元款式未詳。'
   ];
   function render(){
     const c=counters[current],len=c.views.length,p=plates[c.views[number]];
     const sale=opts.till&&current===opts.index?opts.till():null;
     const atShop=!!opts.till;
     const title=level(c.floor)+'　／　'+c.dept;
     const bookId=c.side?'lookBook':'seeBags';
     const pageTitle=web?'昭和十一年・臺北':sale?'現有 '+sale.balance+' 錢'+(sale.discount?'　憑印價':''):'榮町　／　圖錄';
     const pageNav=btn('printIndex','全館圖錄')+btn('printSources','出處');
     const left='<figure class="kp-photo">'+mountPhoto(p,false)+'<figcaption>'+
       (len>1?btn('printPrev','‹','kp-skip','aria-label="上一張"'):'')+
       btn('printFull','<span>'+pad(number+1)+' / '+pad(len)+'</span> 放大看','kp-open')+
       (len>1?btn('printNext','›','kp-skip','aria-label="下一張"'):'')+
       '</figcaption></figure>';
     const head='<div class="kp-topic"><h1>'+c.name+'</h1><div>'+title+'</div></div>';
     const detail='<div class="kp-info"><div class="kp-dateline">'+stamp(p)+'<span>'+p.place+'　'+p.date+'</span></div>'+
       '<h2>'+p.title+(p.rect?'<small>局部</small>':'')+'</h2><p>'+p.description+'</p></div>';
     const intro=sale?'<p class="kp-observe"><b>阿泉</b>　'+(sale.vintage?'我以前買的'+sale.vintage+'還記在購物簿上。以前蓋的印也還在。':sold?c.result:c.line)+'</p>'+
       '<p class="kp-limit">'+records[current]+'</p>':
       '<div class="kp-note"><b>'+(current===14?'如何看這本圖錄':'史料筆記')+'</b><p>'+c.note+'</p></div>';
     const right='<div class="kp-copy">'+head+detail+intro+'</div>';
     let foot='';
     if(sale){
       const badge=sale.vintage?'舊藏已保留':sale.bought?sale.meal?'今日已用餐':c.name+'已購入':!sale.ok?'還差 '+(sale.price-sale.balance)+' 錢':
         sale.meal?'每日一份，回滿體力與氣力':current===2?'探索時腳程加快一成':'遊戲售價';
       foot=btn('lookAround','繼續逛')+btn(bookId,'購物簿')+
         sale.extras.map(([id,label])=>btn(id,label)).join('')+
         '<p class="kp-balance">'+badge+'</p>'+(sale.bought?'':btn('purchase',(sale.meal?'點一份':'買下來')+'　'+sale.price+' 錢','kp-strong',sale.ok?'':'disabled'));
     }else{
       const prev=(current+14)%15,next=(current+1)%15;
       foot=btn('lotPrev','‹　'+counters[prev].name)+
         (atShop?btn('returnCounter','返回櫃檯','kp-strong'):web?'<span class="kp-sideLinks"><a href="collection.html#'+(current<14?c.id:'all')+'" class="kp-model">立體圖錄</a><a href="city-notes.html#place7" class="kp-other">史料簿</a></span>':'<p>點圖可放大</p>')+
         btn('lotNext',counters[next].name+'　›','kp-strong');
     }
     layout('<div class="kp-body">'+left+right+'</div>','page',pageTitle,pageNav,foot,
       opts.backText||(atShop?'離櫃':'繼續逛'));
     if(sale)root.firstElementChild.classList.add('kp-till');
     if(web)document.title=c.name+(number?'・'+p.title:'')+'｜菊元百貨店圖錄・艋舺拳路';
     const cycle=n=>go(current,(number+len+n)%len);
     on('printPrev',()=>cycle(-1));on('printNext',()=>cycle(1));on('printFull',magnify);
     on('lotPrev',()=>go((current+14)%15));on('lotNext',()=>go((current+1)%15));
     on('returnCounter',()=>go(opts.index));
     if(sale){
       const quit=fn=>()=>{clear();fn();};
       on('lookAround',quit(opts.back));on(bookId,quit(opts.book));
       for(const [id,,fn] of sale.extras)on(id,quit(fn));
       on('purchase',()=>{if(root.isConnected&&opts.pay()){sold=true;render();}});
     }
     photo(magnify,false);
   }
   root.tabIndex=-1;
   art(root);
   if(web){
     window.addEventListener('hashchange',()=>{const [i,n]=address();if(i!==-1)go(i,n);else go(14);});
     window.addEventListener('keydown',e=>{if(e.code==='Escape'&&screen!=='page')close();});
   }
   render();
   return clear;
 }
 return {mount,thumb,art,mark};
})();
