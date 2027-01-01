'use strict';
// Reuse the exact figure renderer, rig, sprite frames and step lengths in the
// game. Follow the body's motion so we can examine a walking cycle in place.
const streetAudio={play(){}};
(async()=>{
 const rows=[
   ['hero','學生','拳館新生','立領制服、金釦、斜背皮書包。轉到背後，可以看到袋蓋和帶扣。',1.713,1.51],
   ['clothier','店員','布店的阿琴','高領粉紅大襟衫，領緣與前襟收深色滾邊，配寬褲。',1.594,1.13],
   ['dealer','掌櫃','米行許先生','長袍配平頂草帽。走路時，袍襬隨膝蓋向前撐開。',1.717,1.12],
   ['porter','車伕','車伕水旺','用布巾束髮，工作短褂捲起袖口，露出小腿，方便拉車。',1.674,1.43],
   ['monk','師父','知客師父','褐色僧衣搭一層斜披布。合十的姿勢和步幅都做了調整。',1.635,.92],
   ['elder','阿嬤','賣香的阿嬤','灰髮往後梳成髻，深青色大襟衫配黑褲。袖口很利落。',1.481,.93],
   ['boxer','師兄','拳館的阿河','素色短衫、深色盤扣和束腰，抬膝時看得見褲腳收束的地方。',1.637,1.58],
   ['teacher','先生','女先生雪枝','淺藍上衣配深色長裙，轉身可看到繫在髮辮上的紅緞帶。',1.58,1.17]
 ];
 const id=k=>document.getElementById(k);
 const art=new Image();art.src='taisho/art/faces.webp';
 await art.decode();
 const canvas=id('model'),ctx=canvas.getContext('2d');
 const sheet=canvas2d(Costume.W,Costume.H),paint=Costume.artist(sheet,art);
 const cam=cameraBasis(0,60,0,.29,21,16/9,1);
 const cloth=id('closet'),slots=id('roster'),pace=id('pace'),turn=id('turn');
 const directions=['down','downRight','right','upRight','up','upLeft','left','downLeft'];
 let avatar,slot=0,facing=0,walking=false,last=0,timer=0,visible=false;
 const slow=matchMedia('(prefers-reduced-motion: reduce)');
 function redraw(){
   paint(avatar,cam);
   ctx.clearRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(sheet.canvas,Costume.O-72,Costume.BASE-146,144,164,0,0,144,164);
 }
 function step(dt){
   const s=walking?rows[slot][5]*dt:0,a=WalkRig.bearing[directions[facing]];
   const dx=Math.cos(a)*s,dz=Math.sin(a)*s;
   avatar.x+=dx;avatar.z+=dz;
   WalkRig.update(avatar,dx,dz,dt,false,a);
   avatar.x=0;avatar.z=60;
   for(const f of avatar.motion.feet){
      f.x-=dx;f.z-=dz;
      if(f.rest){f.rest.x-=dx;f.rest.z-=dz;}
   }
 }
 function frame(t){
   timer=0;
   if(!visible||document.hidden)return;
   let dt=Math.min(.07,Math.max(.001,(t-(last||t-16))*.001));
   if(dt>=.023||!last){
      last=t;
      while(dt>.0001){const d=Math.min(dt,1/60);step(d);dt-=d;}
      redraw();
   }
   if(walking||!slow.matches)timer=requestAnimationFrame(frame);
 }
 function start(){if(!timer&&visible&&!document.hidden){last=0;timer=requestAnimationFrame(frame)}}
 function show(i){
   slot=i;
   const [kind,label,name,copy,h]=rows[i];
   avatar=WalkRig.make({kind,x:0,y:0,z:60,face:directions[facing],h,lift:0});
   for(let j=0;j<32;j++)step(1/60);
   canvas.setAttribute('aria-label',name+'的遊戲造型');
   id('figureCount').textContent='0'+(i+1)+' / 08';
   id('who').textContent=name;
   id('tailoring').textContent=copy;
   [...slots.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===slot)));
   redraw();start();
 }
 rows.forEach((r,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=r[1];
   b.addEventListener('click',()=>show(i));slots.appendChild(b);
 });
 turn.addEventListener('click',()=>{
   facing=(facing+1)%directions.length;
   if(slow.matches&&!walking)show(slot);
   else{WalkRig.aim(avatar,directions[facing]);start();}
 });
 pace.addEventListener('click',()=>{
   walking=!walking;pace.textContent=walking?'站定':'走動';
   if(slow.matches&&!walking)show(slot);
   else start();
 });
 cloth.hidden=false;show(0);
 if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible)start();});
   observer.observe(canvas);
 }else{visible=true;start();}
 document.addEventListener('visibilitychange',start);
})().catch(e=>{document.getElementById('closet').hidden=true;console.warn('造型預覽暫時無法顯示',e);});
