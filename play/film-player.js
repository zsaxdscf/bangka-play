'use strict';
// The static host can return 200 to Range requests. A local Blob gives the
// native player a seekable source and avoids a second download on first play.
(()=>{
 const video=document.querySelector('.film video'),file=video.dataset.file;
 if(location.protocol==='file:'||!window.fetch||!URL.createObjectURL){video.src=file;return;}
 const panel=document.createElement('button'),label=document.createElement('span'),meter=document.createElement('progress');
 let start=false,localURL;
 video.controls=false;
 panel.type='button';panel.append(label,meter);video.parentElement.append(panel);
 label.textContent='▶　載入後播放';
 meter.setAttribute('aria-label','影片載入進度');
 panel.onclick=()=>{
   start=!start;panel.setAttribute('aria-pressed',String(start));
   label.textContent=start?'載入中，點此取消自動播放':'▶　載入後播放';
 };
 function reveal(src){
   video.controls=true;video.src=src;
   if(document.activeElement===panel)video.focus({preventScroll:true});
   panel.remove();
   if(start)video.play().catch(()=>{}); // iOS can still require a fresh tap.
 }
 async function prepare(){
   try{
     const response=await fetch(file);
     if(!response.ok)throw new Error('Video unavailable');
     const size=Number(response.headers.get('content-length'));
     let clip;
     if(size&&response.body?.getReader){
       const reader=response.body.getReader(),chunks=[];
       meter.max=size;meter.value=0;
       for(;;){
         const chunk=await reader.read();
         if(chunk.done)break;
         chunks.push(chunk.value);meter.value+=chunk.value.byteLength;
       }
       clip=new Blob(chunks,{type:'video/mp4'});
     }else clip=await response.blob();
     if(!clip.size)throw new Error('Empty video');
     localURL=URL.createObjectURL(clip);
     video.addEventListener('error',()=>{
       if(video.src===localURL){URL.revokeObjectURL(localURL);reveal(file);}
     },{once:true});
     reveal(localURL);
   }catch{reveal(file);}
 }
 prepare();
})();
