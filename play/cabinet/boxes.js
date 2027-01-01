'use strict';
(()=>{
 const {T,V,PI,tau,sin,cos,sqrt,abs,pow,exp,mix,clamp,smooth,random,group,mesh,material,patch,grain,line,oval,label,surface,lathe,pipe,loop,block,ellipsoid,cylinder,panel,stamp,texture,weave,register}=Atelier;

 const ink='#602219',wine='#641f2c',cream='#fff5d6';
 const font='"Yu Mincho","Noto Serif JP","PMingLiU","Songti TC",serif';
 const flat=(map,rough=.79)=>material(0xffffff,rough,0,{map});
 function printColumn(c,s,x,y,dy,size,col,f=font){
   Array.from(s).forEach((a,i)=>label(c,a,x,y+i*dy,size,col,f));
 }
 function paper(c,w,h,col){
   c.fillStyle=col;c.fillRect(0,0,w,h);
   const r=random(510);
   for(let i=0;i<1200;i++){
     c.strokeStyle=i%2?'#fffade21':'#5c351719';c.lineWidth=r()*1.8;
     const a=r()*w,b=r()*h;c.beginPath();c.moveTo(a,b);c.lineTo(a+7*r(),b+3*r());c.stroke();
   }
 }
 function morinaga(){
   return patch(480,960,(c,w,h)=>{
     paper(c,w,h,'#eb9c26');
     const ornament=(x,y,r)=>{
       for(let k=0;k<8;k++){
         const a=tau*k/8;oval(c,x+cos(a)*r*.7,y+sin(a)*r*.7,r*.48,r*.29,cream,a,3.5);
       }
       oval(c,x,y,r*.37,r*.37,cream,0,3);
     };
     c.strokeStyle=cream;c.lineWidth=6;
     c.beginPath();c.moveTo(222,888);c.bezierCurveTo(20,827,38,520,63,180);c.lineTo(96,97);c.lineTo(382,97);
     c.bezierCurveTo(430,267,526,820,253,888);c.closePath();c.stroke();
     for(const s of [-1,1]){
       const x=240+s*139;
       ornament(x,116,47);ornament(x+s*30,67,29);ornament(x-s*35,79,31);
       ornament(x-s*11,162,25);ornament(240+s*35,865,28);
       line(c,[[240+s*112,178],[240+s*118,200],[240+s*118,606],[240+s*95,668]],cream,3);
     }
     c.fillStyle=wine;c.fillRect(174,43,132,165);
     c.strokeRect(173,42,134,167);
     label(c,'TRADE MARK',240,61,15,cream);
     // Small wing motif at package scale.
     for(const s of [-1,1])for(let i=0;i<4;i++)oval(c,240+s*(25+i*3),132-i*8,27,5,cream,-s*(.26+.1*i));
     oval(c,236,98,14,14,cream);oval(c,241,134,12,28,cream,-.28);
     label(c,'登 錄 商 標',240,186,21,cream,font);
     label(c,'永　森',240,245,50,ink,font);
     printColumn(c,'風味絶佳',95,323,80,36,ink);
     printColumn(c,'滋養豊富',384,323,80,36,ink);
     c.shadowOffsetX=3;c.shadowOffsetY=3;c.shadowColor='#83340a';
     printColumn(c,'ミルクキヤラメル',240,315,67,67,'#fff5dc');
     c.shadowOffsetX=0;c.shadowOffsetY=0;
     ornament(239,863,27);grain(c,random(14),22);
   });
 }
 function antlion(){
   return patch(896,512,(c,w,h)=>{
     const r=random(1704),green='#1f684f',blue='#135673',sky='#f8ebb5';
     paper(c,w,h,sky);c.fillStyle=blue;c.fillRect(w-86,0,86,h);
     c.strokeStyle=green;c.lineWidth=9;c.strokeRect(4,4,w-8,h-8);
     printColumn(c,'森永昆蟲漫畫集',w-43,73,51,42,cream);
     label(c,'23',w-43,469,25,'#e7e8a9');
     for(let i=0;i<21;i++){
       const x=r()*454;
       c.fillStyle=i%2?'#639458':green;c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x-50,h-120,x-132,h-142*r()-75);
       c.quadraticCurveTo(x-73,h-132,x+20,h);c.fill();
     }
     c.save();c.translate(554,441);c.rotate(-.49);
     c.fillStyle='#579468';c.fillRect(-380,-58,755,291);
     for(let i=0;i<3900;i++)oval(c,-380+755*r(),-58+220*r(),r()*3+1,r()*2,i%3?'#17465086':'#ffe37a99');
     line(c,[[-380,-58],[386,-58]],blue,6);
     oval(c,61,-7,69,40,'#fae394',.45);oval(c,115,20,32,25,'#759d65',.42);c.restore();
     c.fillStyle='#fff3d5';c.fillRect(448,41,311,70);c.strokeStyle=blue;c.lineWidth=3;c.strokeRect(448,41,311,70);
     label(c,'ウ ロ ゲ カ バ ス ウ',604,76,31,blue,font);
     c.save();c.translate(220,213);c.rotate(-.52);
     for(const s of [-1,1]){
       for(let j=0;j<2;j++){
         c.save();c.scale(s,1);c.rotate(-.42+j*.49);oval(c,93,0,101,21,'#bbd7aa');oval(c,93,0,101,21,blue,0,3);
         for(let i=0;i<12;i++)line(c,[[17+i*13,0],[23+i*13,-14]],'#37675e',1.5);
         line(c,[[7,0],[190,0]],blue,2);c.restore();
       }
     }
     oval(c,0,-12,15,18,blue);oval(c,0,12,12,24,blue);
     for(const s of [-1,1])oval(c,s*11,-22,8,8,'#24474d');
     for(const s of [-1,1])line(c,[[s*8,-25],[s*18,-46],[s*35,-52]],blue,3);
     line(c,[[0,19],[1,128],[5,223]],blue,10);c.restore();
     grain(c,r,34);
   });
 }
 register('candy',root=>{
   const gold=material(0xe59725),card=material(0xd4bd89),dark=material(0x795327),white=material(0xf3e3bf);
   const pack=group(root),tray=group(root);
   const w=3.54,h=1.42,d=6.93;
   for(const k of [-1,1]){
     block(pack,gold,w,.048,d,0,k*h/2,0,.013);
     block(pack,gold,.048,h,d,k*w/2,0,0,.013);
   }
   const front=flat(morinaga());
   panel(pack,front,w-.021,d-.04,0,h/2+.026,0,-PI/2);
   panel(pack,front,w-.021,d-.04,0,-h/2-.026,0,PI/2,0,PI);
   const side=flat(patch(896,168,(c,w,h)=>{
     paper(c,w,h,'#edaa37');c.strokeStyle=cream;c.lineWidth=4;c.strokeRect(10,12,w-20,h-24);
     label(c,'MORINAGA’S MILK CARAMEL',w/2,87,52,ink,'Georgia,serif',500);grain(c,random(554));
   }));
   for(const k of [-1,1])panel(pack,side,d-.04,h-.011,(w/2+.026)*k,0,0,0,k*PI/2);
   block(tray,card,w-.10,.075,d-.10,0,-.59,0,.014);
   for(const s of [-1,1]){
     block(tray,white,.065,1.19,d-.12,1.679*s,-.015,0,.018);
     block(tray,card,w-.18,1.25,.069,0,0,(d/2-.065)*s,.014);
     block(tray,dark,w-.33,.018,.06,0,.598,(d/2-.068)*s);
   }
   const end=flat(patch(480,173,(c,w,h)=>{
     paper(c,w,h,'#f5e9ba');label(c,'PUSH THIS END',240,88,48,'#317571','Georgia,serif');grain(c,random(31));
   }));
   panel(tray,end,3.32,1.18,0,0,d/2-.029);
   const story=flat(antlion());
   panel(tray,story,d-.125,w-.14,0,-.633,0,PI/2,0,-PI/2);
   const wax=material(0xffedcb,.43);
   for(let j=0;j<5;j++)for(let i=0;i<2;i++){
     const a=group(tray,(i-.5)*1.61,-.05,(j-2)*1.31);
     block(a,wax,1.575,1.09,1.279,0,0,0,.074);
     block(a,white,.71,.018,1.26,-.15,.55,0,.006);
     for(const s of [-1,1])pipe(a,card,[[-.72,.505,s*.63],[0,.18,s*.647],[.72,.505,s*.63]],.012);
   }
   // Show the outside panel of the inner box, with ten wrapped sweets underneath.
   return {view:[.83,-.54],alt:[1.11,-.28],set(t){
     const draw=smooth(t*3),unfold=smooth((t-.32)*2.72);
     tray.position.z=.20+7.02*(draw-smooth((t-.68)/.32))-.20*unfold;tray.position.x=-2.16*unfold;
     tray.rotation.z=PI*unfold;
     pack.position.x=2.16*unfold;
   }};
 });

 function swallow(c,x,y,r){
   c.save();c.translate(x,y);c.scale(r,r);
   c.fillStyle='#191e43';
   c.beginPath();c.moveTo(-39,3);
   c.bezierCurveTo(-30,2,-32,-8,-17,-8);
   c.bezierCurveTo(-2,-30,9,-36,39,-44);
   c.bezierCurveTo(20,-36,9,-20,6,-10);
   c.bezierCurveTo(31,-10,49,-31,64,-46);
   c.bezierCurveTo(57,-22,30,-7,22,-1);
   c.lineTo(57,17);c.lineTo(22,8);c.lineTo(40,25);
   c.lineTo(2,8);c.bezierCurveTo(-17,13,-26,6,-28,6);c.fill();
   oval(c,-22,-4,2,2,'#ebccc7');c.restore();
 }
 function medallion(c,x,y,r){
   c.save();c.translate(x,y);c.scale(r/100,r/100);
   for(const a of [99,93,89])oval(c,0,0,a,a,'#8d1d32',0,a===99?5:2);
   swallow(c,-11,-23,.86);swallow(c,-42,32,.66);swallow(c,19,22,.73);
   c.restore();
 }
 function powderLid(){
   return patch(640,648,(c,w,h)=>{
     paper(c,w,h,'#efa8ad');
     medallion(c,320,316,177);
     const blue='#1c213d';
     for(const [i,k]of Array.from('金三燕').entries())label(c,k,106+i*211,83,92,blue,font);
     printColumn(c,'商標',82,244,173,52,blue);
     printColumn(c,'註冊',567,244,173,52,blue);
     label(c,'KING   SAN   YEN',320,536,51,blue,'Arial',500);
     label(c,'キ ン　サ ン　エ ン',320,592,44,blue,font);
     grain(c,random(55),24);
   });
 }
 register('powder',root=>{
   const pink=material(0xe5a1a5),parch=material(0xf5e0c8),card=material(0xb48069),side=flat(patch(480,222,(c,w,h)=>{
     paper(c,w,h,'#ed9ea4');
     for(let i=0;i<9;i++)line(c,[[0,14+i*24],[480,14+i*24]],'#ffe4d4',4);
     oval(c,240,110,170,170,'#ed9ea4');medallion(c,240,110,159);grain(c,random(175),14);
   }));
   const base=flat(patch(480,480,(c,w,h)=>{
     paper(c,w,h,'#efe5cf');oval(c,240,240,74,74,'#353969',0,9);
     for(let i=0;i<3;i++)oval(c,240,240,65,44,'#3e446e',PI*i/3,3);
     oval(c,240,240,48,48,'#efe5cf');oval(c,240,240,24,34,'#545682',.46,3);
     grain(c,random(51),20);
   }));
   block(root,parch,4.79,.09,4.96,0,.058,0,.02);
   panel(root,base,4.683,4.88,0,.01,0,PI/2);
   for(const s of [-1,1]){
     block(root,pink,4.76,2.34,.07,0,1.23,2.458*s,.024);
     panel(root,side,4.731,2.27,0,1.2,2.497*s,0,s===1?0:PI);
     block(root,pink,.078,2.33,4.93,s*2.35,1.222,0,.017);
     const sideMat=flat(patch(496,240,(c,w,h)=>{
       paper(c,w,h,'#c15e69');c.strokeStyle=cream;c.lineWidth=4;c.strokeRect(14,12,468,216);
       label(c,'SAN YEN',248,97,89,cream,font);label(c,'金　三　燕',248,182,56,cream,font);grain(c,random(277),22);
     }));
     panel(root,sideMat,4.89,2.27,s*2.395,1.205,0,0,s*PI/2);
     const flap=group(root,s*2.326,2.31,0);
     flap.rotation.z=-s*.19;
     block(flap,parch,.63,.055,4.56,-s*.31,0,0,.021);
   }
   const lid=group(root,0,2.448,-2.46);
   block(lid,pink,4.8,.083,4.96,0,0,2.48,.025);
   panel(lid,flat(powderLid()),4.75,4.91,0,.044,2.48,-PI/2);
   panel(lid,parch,4.69,4.86,0,-.045,2.48,PI/2);
   block(lid,pink,4.31,.68,.066,0,-.326,4.84,.027);
   pipe(lid,card,[[-2.27,0,.025],[0,0,.026],[2.27,0,.025]],.043);
   const tissue=material(0xeee4cf,.96,0,{...weave(8,8,.033)});
   const powder=material(0xe9dccc,.98);
   const dust=group(root);
   block(dust,powder,3.96,1.45,3.96,0,1.06,0,.125);
   for(let s=0;s<4;s++){
     const wrap=group(dust);wrap.rotation.y=s*PI/2;
     surface(wrap,tissue,40,18,(u,v)=>{
       const t=1.91*(2*u-1),crinkle=.068*sin(u*64+v*2+s)+.08*sin(28*u-v*2);
       return [t*(1+.06*sin(v*7)),1.05+v*1.25+crinkle*v,2.146+crinkle*.6-.56*smooth((v-.66)/.33)];
     });
   }
   return {view:[.87,-.485],alt:[.77,-.54],set(t){lid.rotation.x=2.01*t;dust.position.y=t*.19;}};
 });
})();
