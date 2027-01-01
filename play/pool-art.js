'use strict';
// Original low-resolution side view of the school. Cache the masonry and
// canopy at native pixel size. Only the swimmers, crowd and water move.
const PoolArt=(()=>{
 const tau=2*Math.PI,{sin,cos,round,floor,abs,min,max}=Math;
 const ink='#152338',ivory='#fff3c7',brick='#c65337',navy='#183953';
 function page(w,h){
   const el=document.createElement('canvas');el.width=w;el.height=h;
   const ctx=el.getContext('2d');ctx.imageSmoothingEnabled=false;return ctx;
 }
 function pen(g){
   const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h));};
   const dot=(x,y,c)=>box(x,y,1,1,c);
   function oval(x,y,w,h,c){
     const r=Math.max(1,round(h));
     for(let i=-r;i<=r;i++){
       const q=round(w*Math.sqrt(1-(i/(h+.49))**2));
       box(x-q,y+i,2*q+1,1,c);
     }
   }
   function line(x,y,u,v,c,width=1){
     const n=max(1,Math.ceil(max(abs(x-u),abs(y-v)))),a=floor(width*.5);
     for(let j=0;j<=n;j++)box(x+(u-x)*j/n-a,y+(v-y)*j/n-a,width,width,c);
   }
   return {box,dot,oval,line};
 }
 function backdrop(w,h,s,bottom,race){
   const g=page(w,h),{box,oval,dot,line}=pen(g);
   let seed=9083;
   const r=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return floor(seed*n/4294967296);};
   const c=floor(w/2),walk=s-(race?31:19),bank=walk-2,sky=g.createLinearGradient(0,0,0,bank);
   sky.addColorStop(0,'#4885bf');sky.addColorStop(.58,'#81cfde');sky.addColorStop(1,'#ffe3a5');
   box(0,0,w,h,sky);
   // Cumulus with a warm, stepped sunlit rim.
   function cloud(x,y,size){
     let parts=[];
     for(let i=0;i<16;i++){
       const a=r(size*2)-size,t=r(7)+3;
       parts.push([x+a,y-r(3)-floor((1-abs(a)/size)*size*.27),t*1.6,t]);
     }
     for(const [x0,y0,a,t] of parts)oval(x0,y0,a,t,'#fff8d5');
     for(const [x0,y0,a,t] of parts)oval(x0+2,y0+3,a,t*.88,'#ffe9ba');
     for(const [x0,y0,a,t] of parts)oval(x0+4,y0+6,a,t*.74,'#c4dfda');
     for(let i=0;i<14;i++)box(x+r(size*3)-size*1.5,y+r(10),r(20)+3,1,'#fff6d5aa');
   }
   for(let i=-3;i<4;i++)cloud(c+i*118+r(43),bank-45-r(15),25+r(17));
   cloud(c-172,bank-36,40);cloud(c+150,bank-32,48);
   for(let i=0;i<w;i++){
     const x=i-c;
     const y=bank-22+round(sin(x*.042)*5+sin(x*.113)*2+sin(x*.222)*1.3)+r(2);
     box(i,y,1,27,'#80abb0');box(i,y+5+r(4),1,25,'#578f90');
   }
   for(let i=0;i<w;i+=9){
     const y=bank-13-r(13),a=8+r(24);
     box(i,y,a,28,'#c7946b');box(i,y-2,a+3,3,'#665b59');box(i,y-2,a+3,1,'#ba6851');
     for(let j=2;j<a;j+=5)box(i+j,y+3,3,5,'#385363');
   }
   // Long white school wing with tile courses and sunlit, divided windows.
   function wing(x,y,n,z){
     const width=n*14+4,f=z-y;
     box(x,y,width,f,'#e2c893');box(x,y+4,width,f-5,'#b8a275');
     box(x,y+f-5,width,5,'#964c38');box(x,y+f-5,width,1,'#f4c077');
     for(let i=0;i<n;i++){
       const l=x+4+i*14;
       box(l-1,y+4,12,f-10,'#6c5b46');box(l,y+4,10,f-11,'#244554');
       box(l+1,y+5,7,f-14,'#46787b');
       for(let j=0;j<8;j++)box(l+1+j,y+f-13-floor(j/2),1,4,'#63958d');
       box(l+4,y+4,1,f-10,'#dcc991');box(l,y+9,10,1,'#cfb680');
       box(l-1,z-7,12,1,'#fae2a3');box(l-3,y,2,f-5,'#fff0bb');
     }
     box(x-2,y-2,width+4,5,'#594a3c');box(x-3,y-2,width+6,2,'#333945');
     for(let i=0;i<8;i++){
       box(x-3+i,y-i-2,width+6-2*i,1,i%2?'#475a61':'#334751');
       for(let j=0;j<width-9;j+=4)dot(x+j+5,y-i-2,i%2?'#738179':'#667b7d');
     }
     box(x+3,y-11,width-6,2,'#253647');box(x+4,y-11,width-8,1,'#90a29a');
     for(let j=0;j<width;j+=4)box(x+j,y,2,1,'#baa16a');
   }
   wing(c-161,bank-24,23,bank);
   wing(c-50,bank-43,7,bank-20);
   for(const d of [-1,1]){
     for(let j=0;j<4;j++){
       const x=c+d*(50+j*28);
       box(x-2,bank-20,4,21,'#f2dc9d');box(x+2,bank-20,2,21,'#b58c61');
     }
     box(c+d*52-2,bank-40,4,40,'#ebe2ad');
   }
   // Central entrance and a tiled gable, also legible behind the start flags.
   box(c-21,bank-32,42,32,'#724e35');
   for(let i=-1;i<=1;i++){
     const x=c-5+i*11;
     box(x,bank-25,10,25,'#99513a');box(x+1,bank-23,8,14,'#442f2b');
     for(let j=0;j<3;j++)box(x+1+j*3,bank-22,2,12,'#375156');
     box(x,bank-17,10,1,'#9e6d43');box(x,bank-7,10,1,'#542e29');
   }
   for(let j=0;j<11;j++){
     box(c-22+j*2,bank-32-j,45-j*4,1,'#f6deaa');
     for(const q of [-1,1])box(c+q*(22-j*2)-2,bank-35-j,6,3,'#414b4b');
   }
   for(const q of [-1,1]){
     const x=c+q*20-2;
     box(x,bank-30,5,30,'#edcf8a');box(x,bank-29,2,29,'#fff0b8');
     box(x-1,bank-32,7,3,'#efe7b3');box(x-1,bank-3,7,3,'#807763');
   }
   box(c-27,bank-33,55,3,'#2c4145');box(c-25,bank-32,51,1,'#9c9d76');
   oval(c,bank-38,5,5,'#544738');oval(c,bank-38,4,4,ivory);
   line(c,bank-38,c-2,bank-40,ink);line(c,bank-38,c+3,bank-38,ink);
   box(c-15,bank-29,31,7,'#243a35');box(c-16,bank-29,33,1,'#cf9c53');
   g.textAlign='center';g.font='bold 6px serif';g.fillStyle='#ffe7a6';g.fillText('水 泳 部',c+.5,bank-23.5);
   function crown(x,y,a,b){
     const colors=['#183f37','#215646','#34704c','#468646','#689e42','#93b345','#c7cb56'];
     oval(x,y,a,b,colors[0]);
     const count=floor(a*b/12)+3;
     for(let k=0;k<count;k++){
       const u=r(2*a)-a,v=r(b*2)-b,t=r(6)+3;
       if(u*u/a/a+v*v/b/b>1)continue;
       const j=min(4,max(0,1+floor(-(v+u*.27)*3/b)+r(2)));
       oval(x+u,y+v,t+2,t,colors[j]);
       oval(x+u-1,y+v-2,t,t*.68,colors[j+1]);
       for(let i=0;i<5;i++)box(x+u+r(9)-5,y+v-r(6)-1,1+r(3),1,colors[min(6,j+2)]);
     }
   }
   function tree(x,y,ht){
     const t=y-ht;
     for(let d of [-1,1]){line(x,y-12,x+17*d,t+4,'#51382b',5);line(x,y-12,x+17*d,t+4,'#866145',2);}
     for(let i=0;i<ht-5;i++){
       const u=x+round(2*sin(i*.12));box(u-5,y-i,10,1,'#47362b');
       box(u-3,y-i,2+r(2),1,'#846043');dot(u,y-i,'#b28a4f');
     }
     for(let d of [-1,1])line(x-2,y-7,x+d*12,y,'#5d482e',3);
     crown(x,t,35,17);crown(x-23,t+9,18,11);crown(x+19,t+8,19,13);
   }
   function palm(x,y,k){
     for(let i=0;i<49;i++){
       const u=x+round(k*(i*i*.002));
       box(u-2,y-i,4,1,i%4?'#594832':'#352d2e');dot(u-2,y-i,'#bf9b5b');
     }
     for(let j=0;j<9;j++){
       const angle=j*tau/9,dx=cos(angle)*28,dy=sin(angle)*12;
       for(let i=0;i<21;i++){
         const u=i/20,l=x+5*k+dx*u,v=y-48+dy*u-38*u*(1-u);
         line(l,v,l+2*cos(angle),v+(i%3===1?3:5)*(1-u*.56),'#245644',2);
         box(l,v,2,1,i<10?'#709a48':'#467a3b');
         if(i<17)dot(l-1,v-1,'#aabb58');
       }
     }
   }
   for(const d of [-1,1]){
     for(let z=165;z<w/2+31;z+=33)crown(c+z*d,bank-13,30,22);
     tree(c+119*d,bank-1,38);tree(c+186*d,bank-1,32);
     palm(c+155*d,bank-3,d);palm(c+81*d,bank,-d);
   }
   for(let i=0;i<w;i+=7)if(abs(i-c)>20)crown(i,bank,7,4);
   // White coping, glazed tiles, racing ropes and brass ladders.
   box(0,bank-1,w,walk-bank+5,'#e6bc77');box(0,bank,w,1,'#fff0b0');
   for(let x=0;x<w;x+=16){box(x,bank+1,1,4,'#ac8350');box(x+2,bank+2,13,1,'#ffdc91');}
   box(0,walk+3,w,2,'#674e3c');box(0,walk+5,w,1,'#ffe8a0');
   box(0,walk+6,w,s-walk-5,'#28869a');
   box(0,walk+7,w,1,'#5bcabd');
   for(let i=0;i<w*.54;i++)box(r(w),walk+7+r(s-walk-8),r(11)+2,1,['#70d8c0','#257994','#d8fff1','#73ceb6'][r(4)]);
   for(let d of [-1,1]){
     for(let z of [0,11]){
       const x=c+d*(174+z);
       box(x-2,bank-12,3,14,'#203644');box(x-2,bank-11,1,12,'#ffe78e');
       box(x,bank-14,5,3,'#33424a');box(x,bank-14,4,1,'#ffefb7');box(x+4,bank-11,2,13,'#4b4b45');
     }
   }
   const water=g.createLinearGradient(0,s,0,bottom+20);
   for(const [n,col] of [[0,'#50ddca'],[.13,'#16bfbd'],[.31,'#0b9faf'],[.69,'#12638c'],[.91,'#124770'],[1,'#102f52']])water.addColorStop(n,col);
   box(0,s,w,h-s,water);
   for(let x=c%17;x<w;x+=17){box(x,s,1,bottom-s,'#066b902b');box(x+1,s,1,bottom-s,'#c2ffde13');}
   for(let y=s+5;y<bottom;y+=14){box(0,y,w,1,'#00346431');box(0,y+1,w,1,'#c4fff51b');}
   for(let i=0;i<500;i++)box(r(w),s+2+r(bottom-s),1+r(2),1,'#b2fee52c');
   for(let x=0;x<w;x+=19){
     box(x,bottom,18,2,'#428ba1');box(x,bottom+2,18,4,'#23638a');
     box(x,bottom+2,18,1,'#5c9fb1');
   }
   for(const d of [-1,1]){
     const wall=c+d*201,x=d>0?wall:0,reach=d>0?w-wall:wall+1;
     box(x,s-4,reach,h-s+4,'#193e60');
     for(let y=s-3;y<bottom+1;y+=10){
       box(x,y,reach,9,y<=s?'#d0ae7c':'#317191');
       box(x,y,reach,1,'#76a5ab');
       for(let i=0;i<reach;i+=14)box(x+i,y,1,9,'#234967');
     }
     const shade=g.createLinearGradient(x,s,x,bottom+5);
     shade.addColorStop(0,'#14355409');shade.addColorStop(1,'#0e2445c7');
     box(x,s,reach,bottom-s+5,shade);
     box(x,s-8,reach,6,'#d29561');box(x,s-8,reach,2,'#ffdd95');
     box(x,s-9,reach,1,'#ffefc8');box(x,s-3,reach,2,'#784634');
     for(let i=0;i<reach;i+=15)box(x+i,s-7,1,4,'#8e704f');
     for(let i=0;i<4;i++)box(wall+d*5,s+7+i*22,2,9,'#96bbad');
     if(reach>31){
       const u=wall+d*21;
       box(u-9,s-16,18,8,'#41495a');box(u-8,s-16,16,7,'#ebd5aa');
       box(u-11,s-17,22,3,d>0?'#ad4a36':'#235481');box(u-11,s-18,22,1,ivory);
       box(u-5,s-14,10,1,'#947159');
       for(let a of [-1,1]){
         const xx=u+a*6;
         box(xx-2,s+5,4,61,'#143957');box(xx-1,s+4,3,61,'#5999a0');
         box(xx-1,s+4,1,60,'#9be1ce');box(xx-1,s+6,1,3,'#d7f4ce');
       }
       for(let i=0;i<5;i++){
         box(u-5,s+11+i*12,11,3,'#184661');box(u-5,s+11+i*12,11,1,'#9bcbc2');
       }
     }
     box(wall-2,s-3,4,bottom-s+5,'#dae2bd');box(wall-1,s+3,3,bottom-s-1,'#5ca2ab');
     for(let i=0;i<4;i++)box(wall-2,s+7+i*22,4,9,'#10365b');
     const mark=wall-d*10;
     box(mark-1,s+25,3,29,'#1b5978');box(mark-d*4-5,s+37,11,4,'#1b5978');
     for(let y=0;y<bottom-s-9;y+=7)box(wall-d*6,s+y,2,2,'#9fe0d8aa');
   }
   if(race){
     // Distance marks are on the submerged wall, under the near swimmer.
     for(let k=0;k<=25;k++){
       const x=c-168+351*k/25,y=bottom;
       box(x,y-(k%5?3:6),1,k%5?3:6,k%5?'#70c8c1':'#d5f3c7');
       if(k%5===0){
         g.textAlign='center';g.fillStyle='#c8e7c6';g.font='bold 8px monospace';g.fillText(k+'m',round(x),y-9);
       }
     }
   }
   box(0,bottom+6,w,h-bottom,'#0b2f4e');
   for(let y=bottom+8;y<h;y+=4)box(0,y,w,1,'#0f3959');
   return g.canvas;
 }
 function schoolDay(g,w,s,race,t,m){
   const {box,oval,line,dot}=pen(g),c=floor(w/2),walk=s-(race?31:19);
   // A pair of ropes sags towards the central gable.
   const swatches=['#e7563f','#ffd45f','#fcf3d6','#298779','#ed8037','#ecddb4'];
   for(let d of [-1,1]){
     const p=c+d*206,q=c+d*22;
     const ax=i=>p+(q-p)*i/16,ay=i=>walk-69+i*.57+19*sin(i*.196)+sin(t*1.9+i*.31)*.8;
     box(p-2,walk-72,3,74,'#64533d');box(p-2,walk-72,1,74,'#e1be70');
     oval(p-1,walk-73,2,2,'#edc366');
     for(let i=0;i<16;i++){
       const x=ax(i),y=ay(i);
       line(x,y,ax(i+1),ay(i+1),'#453d30');
       for(let j=0;j<8;j++){
         const n=8-j;
         box(x+5*d+Math.trunc(j*.33*sin(i*.3+t*2.3))-.5*n,y+1+j,n,1,swatches[(i+(d<0?0:2))%6]);
       }
       box(x+5*d-4,y+1,8,1,'#fff4af78');
     }
   }
   for(let j=0;j<3;j++){
     let x=(t*9+100+j*12)%(w+50)-24,y=walk-62+j*3+sin(t*2+j)*2;
     for(let d of [-1,1])line(x,y,x+d*3,y+2*sin(t*7+j)-1,'#345368');
   }
   audience(g,c,walk,t,m);
 }
 // The bank is one plane behind the contestants. Cache the small student
 // gestures at half the contrast of the two foreground swimmers.
 const gallery=new Map();
 function fan(kit,gesture,flag){
   const key=kit*100+gesture*10+flag;
   if(gallery.has(key))return gallery.get(key);
   const g=page(52,55),{box:B,oval:O,line:L,dot:D}=pen(g);
   const ref=kit===4,j=ref?-3:gesture===2?-2:0,clap=gesture===1&&!flag;
   const [dark,cloth,light,cap]=[
     ['#595744','#ad925b','#e1cc83','#354348'],
     ['#5e493c','#e8d8b3','#fff1c4','#ece5c1'],
     ['#283740','#374956','#657074','#273640'],
     ['#5c5149','#e0c886','#ffe5a4','#704737'],
     ['#37444b','#eadfbc','#fff7d6','#f0e9c6']
   ][kit];
   const ink='#30323b',skin='#e7a367',pale='#ffd79a';
   O(22,52,10,1,'#75543690');
   for(const d of [-1,1]){
     const x=22+d*4;
     B(x-2,39+j,4,13-j,ink);B(x-1,43+j,3,4,ref?'#46515b':skin);
     B(x-1,47,3,3,ref?'#495060':'#f9dda2');B(x-2,50,d>0?6:5,3,ink);
     B(x,50,2,1,'#72553f');
     if(ref)B(x-2,39+j,5,11-j,'#334659');
     if(!clap){
       const up=gesture===2||gesture===3&&d>0;
       const end=flag&&d>0?[34,32+j]:up?[22+d*10,22+j]:[22+d*9,39+j];
       const el=[22+10*d,(up?31:35)+j];
       L(22+d*4,33+j,...el,ink,4);L(...el,...end,'#75452e',4);
       L(22+d*4,32+j,...el,cloth,3);L(...el,...end,skin,2);
       O(...end,2,2,'#804738');O(end[0],end[1]-1,1,1,pale);
     }
   }
   B(15,31+j,14,11,ink);B(16,31+j,12,8,dark);B(16,31+j,10,7,cloth);
   B(17,32+j,3,5,light);B(23,32+j,1,6,dark);B(17,39+j,11,2,'#5c4635');
   B(22,39+j,2,1,'#edbd63');
   if(kit===1)B(20,34+j,6,3,'#aa533c');
   if(ref){L(19,32+j,23,37+j,'#824d38');L(23,37+j,26,32+j,'#824d38');}
   if(clap){
     L(15,33+j,19,36+j,ink,4);L(18,35+j,23,32+j,skin,3);
     L(29,33+j,27,36+j,ink,4);L(27,36+j,25,32+j,pale,3);
   }
   O(22,25+j,7,7,'#4d3730');B(16,22+j,13,8,'#694139');
   B(17,24+j,12,6,skin);B(19,25+j,10,5,pale);B(20,30+j,7,1,skin);
   B(15,26+j,2,3,skin);D(18,28+j,'#ce6447');
   B(20,25+j,2,3,ink);B(26,25+j,2,3,ink);B(23,29+j,3,1,'#a85841');
   if(gesture===2)B(22,28+j,4,2,'#923d31');
   if(kit===3){
     B(15,21+j,13,3,'#493331');B(17,19+j,8,3,'#493331');B(18,20+j,5,1,'#936346');B(20,23+j,4,2,'#493331');
   }else{
     B(14,19+j,16,5,ink);B(16,17+j,12,3,ink);B(16,19+j,13,3,cap);
     B(17,18+j,10,3,cap);B(16,18+j,7,1,'#919588');
     B(17,22+j,15,2,ink);B(22,19+j,3,2,'#e9bd61');
   }
   if(flag){
     const y=gesture===2?4:7,cloth=ref||flag===1?'#c95036':'#efab30';
     L(34,35+j,37,y,'#664933',2);B(38,y+1,7,9,cloth);B(45,y+2,6,9,cloth);
     B(39,y+2,5,1,'#ffcf74');B(40,y+5,7,2,ivory);B(34,31+j,3,3,pale);
   }else if(ref){L(32,36+j,34,45,'#65493d');B(35,38,10,7,'#cd5236');}
   gallery.set(key,g.canvas);return g.canvas;
 }
 function audience(g,c,walk,t,m){
   const wave=m.phase==='finish'||m.phase==='done';
   for(let i=-10;i<=10;i++){
     const num=abs(i);
     if(!num||num===4||num===9)continue;
     const x=c+i*18+(i*i*3%9),f=t*(4.4+num*.18)+i*9;
     const pennant=num%5===2?(i>0?1:2):0;
     const gesture=wave||sin(f)>.69?2:sin(f)>.18?3:sin(f)<-.5?1:0;
     g.save();g.translate(x,walk+1);g.scale(i>0?-.5:.5,.5);
     g.drawImage(fan((num+(i>0?1:0))%4,gesture,pennant),-22,-52);g.restore();
   }
   const lifted=m.phase==='count'||wave;
   g.drawImage(fan(4,lifted?2:0,lifted?1:0),c-8,walk-25,26,27.5);
 }
 function water(g,w,h,s,bottom,t,race){
   const {box,dot}=pen(g),c=floor(w/2);
   g.save();g.beginPath();g.rect(c-199,s,398,bottom-s);g.clip();
   // Light shafts and moving intersecting caustics across the tiles.
   for(let i=-3;i<=4;i++){
     const x=c+i*67+sin(t*1.3+i)*9;
     g.beginPath();g.moveTo(x,s);g.lineTo(x+20,s);
     g.lineTo(x-7,bottom);g.lineTo(x-58,bottom);g.closePath();
     g.fillStyle='#d7ffda0d';g.fill();
     g.beginPath();g.moveTo(x-6,s);g.lineTo(x-3,s);g.lineTo(x-38,s+61);g.lineTo(x-49,s+72);g.fillStyle='#d5fffe16';g.fill();
   }
   for(let row=0;row<11;row++){
     const sy=s+5+row*8;
     for(let i=-10;i<=10;i++){
       const x=c+i*20+sin(row*8+t*1.15+i*3)*8;
       const y=sy+sin(t*1.4+i+row*3)*3;
       for(let j=0;j<10;j++){
         const v=y+2*sin((j+i*3)*.38+t+row);
         if(sin(row*4+i*2-j*.21+t*1.53)>.16)box(x+j*2,v,2+(j%2),1,row<3?'#c5ffe77e':'#aef5ef36');
       }
     }
   }
   for(let i=0;i<47;i++){
     const x=c-197+(i*139)%394+sin(i+t*2.5)*2,y=bottom-((i*7+t*(i%5+5))%(bottom-s));
     if(i%4===0){box(x-1,y,3,1,'#a1ffee69');dot(x,y-1,'#d6fffca2');}
     else dot(x,y,'#bcffeea1');
   }
   g.restore();
   const rowY=race?s+1:s-8;
   for(let x=c-198;x<c+200;x+=6){
     const n=floor((x-c+198)/6),y=rowY+sin(x*.173+t*3)*.76;
     box(x,y,6,2,'#225968');box(x,y-1,5,2,n%8<2?'#cc4c36':'#ece6b3');
     box(x+1,y-1,3,1,n%8<2?'#ff9b5e':'#fff8d5');
   }
 }
 function waveLine(g,w,s,t){
   const {box}=pen(g),c=floor(w/2);
   for(let i=-199;i<199;i+=3){
     const x=c+i,n=sin(i*.121+t*3.83)+.67*sin(i*.24-t*3.1),v=s+n;
     box(x,v-2,4,4,'#54dcc8');box(x,v+1,4,2,'#189ba7');box(x,v-2,4,1,'#f0ffdf');
     if(n>-.18)box(x,v,4,1,'#ceffe3');
     if(n>.783)box(x,v+4,4,1,'#adf3c58c');
   }
 }
 function make(canvas){
   const g=canvas.getContext('2d',{alpha:false});
   const {box,dot,oval,line}=pen(g);
   let W,H,S,B,background=null,flag=false,stamp=0,shake=0;
   const particles=[],stars=[];
   function size(w,h,race){
     const ratio=w/Math.max(1,h),width=max(424,round(244*ratio)),height=round(width/ratio);
     if(width===W&&height===H&&flag===race)return;
     W=width;H=height;flag=race;
     // The campus keeps its coarse grid. The foreground sprites use twice
     // the sampling in each direction without moving the contact points.
     canvas.width=2*W;canvas.height=2*H;g.setTransform(2,0,0,2,0,0);
     S=round(H*.416);B=round(H*.767);
     g.imageSmoothingEnabled=false;background=backdrop(W,H,S,B,flag);
   }
   function center(p,m){
     if(m.phase==='ready')return [round(W/2)+(p.i?1:-1)*min(118,round(W*.231)),S-11+round(sin(m.clock*3.3+p.i*2)*1.5)];
     if(m.race)return [round(W/2-168+p.x*.878),S+(p.i?-18:19)+(p.breathe?-5:0)+round(sin(m.clock*7)*1.2)];
     const y=p.y>=0?p.y*(B-S-21)/PoolMatch.bed:p.y;
     return [round(W/2-200+p.x),round(S+y+sin(m.clock*3+p.i*2)*.98)];
   }
   function emit(e,m){
     const t=m.clock,[x,y]=center(e,m),n=e.n||1;
     const hit=['jab','kick','lob','grip'].includes(e.kind);
     if(hit){
       stars.push({x,y,t,heavy:e.kind!=='jab'});
       if(!reduced())shake=m.clock+(e.kind==='jab'?.074:.128);
     }
     if(['splash','paddle','breathe','surge','evade'].includes(e.kind)||hit){
       const bubble=y>S+5&&!m.race||e.kind==='evade',trail=e.kind==='paddle',amount=round((trail?6:hit?12:18)*n);
       for(let j=0;j<amount;j++){
         const angle=j*2.399+dice()*.5,v=(.6+dice()*.78)*(trail?39:83);
         const flow=trail?-e.face:sin(angle);
         particles.push({x:x+(trail?-16*e.face:0)+flow*dice()*9,y:y+dice()*2,
           t,vx:v*flow*(trail?.54:.86),vy:bubble?-9-dice()*53:-v*(.4+.7*abs(cos(angle))),
           life:.2+dice()*(bubble?.61:.29),bubble,z:1+floor(dice()*2),glow:j%3===0});
       }
     }
     if(particles.length>161)particles.splice(0,particles.length-161);
     function dice(){stamp=(Math.imul(stamp,1664525)+1013904223)>>>0;return stamp/4294967296;}
   }
   function effects(t){
     for(let j=particles.length-1;j>=0;j--){
       const q=particles[j],a=t-q.t,x=q.x+a*q.vx,y=q.y+a*(q.vy+(q.bubble?0:201)*a);
       if(a>q.life||a<0||(!q.bubble&&y>q.y+4)){particles.splice(j,1);continue;}
       if(q.bubble){box(x-1,y,3,1,'#a6fffaaa');dot(x,y-1,ivory);dot(x,y+1,'#acedf4');}
       else box(x,y,q.z,q.z+(a<.12?1:0),q.glow?'#84e4cb':'#f4ffdf');
     }
     for(let j=stars.length-1;j>=0;j--){
       const {x,y,t:birth,heavy}=stars[j],a=(t-birth)*5;
       if(a>1||a<0){stars.splice(j,1);continue;}
       for(let l=0;l<9;l++){
         const an=l*tau/9,r=(heavy?21:16)*(l%2?.6:1),q=1+a*.45;
         line(x+cos(an)*r*a,y+sin(an)*r*a,x+cos(an)*r*q,y+sin(an)*r*q,l%2?'#ff9c37':'#fff092',a<.47?3:1);
       }
       if(a<.56)oval(x,y,8-9*a,7-6*a,'#fff9bb');
     }
   }
   function athlete(m,p,t){
     const [x,y]=center(p,m),race=m.race,ready=m.phase==='ready';
     const waterY=race&&!ready?S+(p.i?-18:19):S;
     if(!race&&p.y<0)oval(x,S+1,12,2,'#145c7899');
     const zoom=ready?2:m.phase==='done'&&!race?1.54:1;
     const near=ready||abs(waterY-y)<8;
     const gliding=near&&!ready&&(m.race&&!p.time||abs(p.vx)>40||p.stroke>.02);
     if(near){
       const z=ready?zoom:gliding?1.29:1;
       oval(x,waterY+2,z*18,z*2,'#0354748a');
       // Reflected highlights behind the moving shoulder.
       for(let i=0;i<12;i++){
         const a=i*.23+t*.95,r=z*(15+3*sin(a*4));
         box(x+cos(a)*r,waterY+sin(a)*3,3+i%4,1,i%3?'#51e3d9':'#befff2');
       }
     }
     PoolCast.draw(g,m,p,x,y,t,zoom);
     if(y>waterY+5&&!race&&p.air<90){
       for(let j=0;j<5;j++){
         const k=(t*1.81+j*.21)%1,py=y-4-k*29;
         if(py<waterY)continue;
         let px=x+p.face*(11+2*sin(k*7)+j*.64);
         box(px,py,2,1,'#b4fff6');dot(px,py+1,'#58b7ce');
       }
     }
     if(near){
       // A broken front edge catches the swimmer at the waterline. Leave
       // a gap around the mouth and eyes when rolling to breathe.
       const d=ready&&p.i?-1:p.face,r=gliding?26:zoom*17;
       for(let i=-12;i<=12;i++){
         const u=r*i/12,v=waterY+(gliding?2:1.5*zoom)+1.15*sin(u*.26+t*4)+1.2*(1-i*i/144);
         const k=sin(i*2.5+t*3+p.i);
         if(gliding&&i>0&&i<9)continue;
         if(!gliding&&abs(i)<3&&!ready)continue;
         if(k>-.56)box(x+d*u,v,r/12+1,2,'#57e4dc83');
         if(k>.13)box(x+d*u,v-1,round(r/10)+1,1,'#afffebed');
         if(k>.8)box(x+d*u,v-1,2,1,'#fffbe2');
         if(gliding&&i<0&&k>.3){
           const tail=-r*(1.12+.067*i),crest=waterY-2-k*(4+2*sin(t*22+i));
           box(x+d*tail,crest,2,2,'#9dfff2');dot(x+d*tail,crest-1,'#fffbe5');
         }
       }
       if(ready||gliding){
         for(let i=0;i<11;i++){
           const a=(t*(.77+i%4*.12)+i*.37)%1;
           const u=ready?(i%2?1:-1)*(14+i+6*sin(5*a+i)):-d*(9+i*1.8+5*a);
           const v=waterY+(1-a)*(ready?34:16)+3;
           box(x+u,v,i%3?1:2,1,'#baffeaac');
           if(i%3===0)dot(x+u+1,v+1,'#4ce3d9c0');
         }
       }
     }
     if(p.tell&&m.phase==='live'){
       const v=y-29+sin(t*33);
       oval(x,v,6,6,ink);oval(x,v,5,5,'#c8382b');box(x-1,v-4,2,5,ivory);box(x-1,v+2,2,2,ivory);
     }
   }
   function draw(m,w,h){
     size(w,h,m.race);
     const t=m.clock;
     g.save();
     if(t<shake&&!reduced())g.translate(round(2*sin(t*99)),round(sin(t*116)));
     g.drawImage(background,0,0);schoolDay(g,W,S,flag,t,m);water(g,W,H,S,B,t,flag);
     if(!m.race||m.phase==='ready')waveLine(g,W,S,t);
     else{waveLine(g,W,S-18,t);waveLine(g,W,S+19,t+.72);}
     const onTop=m.hold?.a||m.a,other=onTop===m.a?m.b:m.a;
     athlete(m,other,t);athlete(m,onTop,t);
     if(!m.race||m.phase==='ready')box(W/2-198,S+2,396,B-S-3,'#18c7cf30');
     else box(W/2-198,S+21,396,B-S-22,'#35c9cb32');
     effects(t);
     g.restore();
   }
   function marker(m,p){
     const [x,y]=center(p,m),r=m.phase==='ready';
     let offset=r?50:p.tell?40:27;
     if(!r&&m.race&&!p.i)return [100*x/W,100*(y+35)/H];
     if(!r&&!m.race&&Math.abs(m.a.x-m.b.x)<53&&Math.abs(m.a.y-m.b.y)<25){
       if(p.i)offset+=11;
       return [100*max(19,min(W-19,x+((m.a.x<m.b.x)!==!!p.i?-18:18)))/W,100*max(y-offset,55)/H];
     }
     return [100*x/W,100*max(y-offset,r?35:55)/H];
   }
   return {draw,emit,marker,clear(){stars.length=particles.length=0;shake=0;}};
 }
 return {make};
})();
