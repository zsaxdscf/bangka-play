'use strict';
// Shared illustrations only. The actual chapter, choice and reward live in Morning.
const CanePaper=(()=>{
 const item=k=>'art/portraits/cane-'+k+'.webp';
 const titles={bag:'阿桂繡的錢袋',juice:'兩杯甘蔗汁',eggs:'阿添嫂的雞蛋'};
 function image(k){
   const path=item(k),src=typeof imageBank!=='undefined'&&imageBank[path]||path;
   return '<img src="'+src+'" alt="'+titles[k]+'" draggable="false">';
 }
 function cue(signal,a){
   if(signal==='axle'||signal==='latch'||signal==='coin')sound(signal,a);
   if(signal==='snatch'||signal==='release'){Morning.purse(signal==='snatch');sound('pick');signal='bag';}
   if(!titles[signal])return;
   byId('line').insertAdjacentHTML('beforeend','<span class="caneProp" aria-hidden="true">'+image(signal)+'</span>');
 }
 function choose(k,title,note,options){
   const buttons=options.map(([id,name],i)=>'<button type="button" id="'+id+'" '+(i?'':'data-primary')+'>'+name+'</button>').join('');
   Interface.state('favour','<section class="paper caneChoice" role="dialog" aria-label="'+titles[k]+'">'+
     '<div class="caneSketch">'+image(k)+'</div><div class="caneChoiceText"><small>第一回　／　甘蔗錢</small>'+
     '<h2>'+title+'</h2><p>'+note+'</p></div><footer>'+buttons+'</footer></section>');
   for(const [id,,done] of options)byId(id).onclick=done;
 }
 function receipt(close,label='第一回完'){
   const stamp=Evidence.mark(true);
   const slip='<div class="caneSlip"><div class="caneSlipGrid">'+
     '<header><small>振興社</small><b>領款收條</b></header>'+
     '<p>阿添往返醫院換藥</p><p>人力車資　金六拾錢也</p><p>由車班代墊　如數領訖</p>'+
     '<div class="caneSignature"><span>領款人</span><b>水旺</b>'+stamp+'</div>'+
     '<time>昭和十一年六月十四日</time></div></div>';
   Interface.state('favour','<section class="caneDesk" role="dialog" aria-label="振興社的領款收條">'+
     '<div class="caneLedger" aria-hidden="true"><b>車資支出簿</b></div>'+slip+
     '<aside><small>艋舺　／　拳館</small><h2>領款人</h2><p>師父從帳簿裡抽出一張收條。<br>水旺的名字底下，<br>蓋著一隻白鷺。</p>'+
     '<div class="caneLoupe" hidden>'+stamp+'</div>'+
     '<button type="button" id="readMark" aria-pressed="false">細看白鷺印</button>'+
     '<button type="button" data-primary id="closeReceipt">'+label+'　›</button></aside></section>');
   sound('page');
   const inspect=byId('readMark'),scope=document.querySelector('.caneLoupe');
   inspect.onclick=()=>{
     scope.hidden=!scope.hidden;inspect.setAttribute('aria-pressed',String(!scope.hidden));
     inspect.textContent=scope.hidden?'細看白鷺印':'看整張收條';sound('ui');
   };
   byId('closeReceipt').onclick=()=>{Interface.close();close();};
 }
 return {choose,cue,receipt};
})();
