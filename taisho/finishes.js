'use strict';
// Hand-drawn finishes in the existing material atlas. The print of the map
// is a fragment of the public-domain Kangxi scroll (see city-notes).
const Finishes=(()=>{
 Object.assign(T,{marble:59,parquet:60,highWindow:61,rose:62,tigerSilk:63,kangxi:64,
  reed:65,legend:66,grain:67,tessera:68,anthemion:69,compass:70,landscape:71,brasswork:72,captions:73,gateStone:74});
 const legends=['歷史室','地質礦物室','南洋室','動物室','臺灣原住民族','臺灣總督府博物館','永樂茶行','揀茶間'];
 const plates=['tiger','map','spring','sulphur','hat','cup','basket','bird','bear','oolong','black','green'];
 const caption=id=>{
   const i=plates.indexOf(id),x=(i%2)/2,y=Math.floor(i/2)/6;
   return uvBox(x+.009,y+.004,x+.492,y+.161);
 };
 const sign=i=>uvBox(.015,i/8+.004,.985,(i+1)/8-.004);
 function paint(send,image){
   const c=canvas2d(640,640),s=c.canvas.width/512,r=rng(29051925);
   const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h);};
   const lines=(p,f,t=1)=>{c.strokeStyle=f;c.lineWidth=t;c.stroke(new Path2D(p));};
   const fill=(p,f)=>{c.fillStyle=f;c.fill(new Path2D(p));};
   const disk=(x,y,r,f,stroke=0,ink='#3c2316')=>{
     c.beginPath();c.arc(x,y,r,0,TAU);
     if(f){c.fillStyle=f;c.fill();}
     if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.stroke();}
   };
   function ground(f){
     c.setTransform(s,0,0,s,0,0);c.globalAlpha=1;
     c.clearRect(0,0,512,512);
     c.lineCap='round';c.lineJoin='round';
     if(f)rect(0,0,512,512,f);
   }
   function rub(id,strength=.07){
     if(strength)for(let i=0;i<5650;i++)rect(r(0,512),r(0,512),r(.4,3),r(.8,3.4),
       r()<.42?'rgba(58,17,8,'+strength+')':'rgba(255,249,215,'+strength+')');
     send(id,c.canvas);
   }
   function radial(n,draw,x=256,y=256){
     c.save();c.translate(x,y);
     for(let i=0;i<n;i++){draw(i);c.rotate(TAU/n);}
     c.restore();
   }
   ground('#f4eee4');
   for(let i=0;i<67;i++){
     let y=r(-140,570),x=r(-43,312);
     c.beginPath();c.moveTo(x-48,y);
     for(let j=0;j<38;j++){
       const next=x+r(-4,29);
       y+=r(-13,6);c.bezierCurveTo(x+9,y+6,next,y-9,next,y);x=next;
     }
     for(const w of [21,5,1.1]){
       c.lineWidth=w*r(.38,2);c.strokeStyle=w===21?'#ada19e10':i%3?'#8278801f':'#ffffffc0';c.stroke();
     }
   }
   rub(T.marble,.065);
   ground('#492c20');
   function plank(x,y,w,h,f,wood=false){
     rect(x+.65,y+.6,w-1.4,h-1.2,f);rect(x+1,y+1,w-2,1,'#ffebba4e');
     for(let i=0;i<Math.floor(h*1.72);i++){
       const a=x+r(0,w*.62),b=y+r(1,h-2);
       c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+w*.18,b+r(-3,3),x+r(w*.64,w-.3),b+r(-1.85,1.85));
       c.strokeStyle=wood?i%4?'#69423619':'#ffffff5e':i%3?'#58301727':'#fff4cb24';c.lineWidth=r(.4,2);c.stroke();
     }
   }
   for(let j=-4;j<8;j++)for(let i=-4;i<8;i++){
     const a=128*i,b=128*j;
     c.save();c.translate(a+64,b+64);if((i+j)%2)c.rotate(PI*.5);
     for(let h=0;h<4;h++)plank(-64,-64+h*32,128,32,['#bc7245','#ca895e','#b8794f','#cd8c58','#ac6e4d','#b7764d'][Math.floor(r(0,6))]);
     c.restore();
   }
   rub(T.parquet);
   ground('#e2c8a9');plank(0,0,514,514,'#f4dfc6',true);rub(T.grain);
   ground('#30261f');
   for(let i=0;i<12;i++)for(let j=0;j<16;j++){
     const w=512/12,h=32,x=i*w,y=j*h;
     const tall=(i+j)%2;
     const sh=c.createLinearGradient(x,y,tall?x:x+w,tall?y+h:y);
     sh.addColorStop(0,'#804b23');sh.addColorStop(.24,'#d6a960');sh.addColorStop(.55,'#edbc7a');sh.addColorStop(1,'#8e502c');
     rect(x+.4,y+.9,w-1.2,h-1.3,sh);
     for(let s=0;s<5;s++)rect(x+3+(tall?0:8*s),y+3+(tall?6*s:0),tall?w-7:1,tall?1:h-6,'#7e441f50');
   }
   rub(T.reed,.091);
   ground('#aa9c85');
   for(let i=0;i<12;i++)for(let j=0;j<12;j++){
     let x=i*512/12,y=j*512/12;
     rect(x+.4,y+.4,41.8,41.8,r()<.5?'#e7dbc8':'#efe3d3');
   }
   for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
     c.save();c.translate(i*128,j*128);c.rotate(PI/4);rect(-16,-16,32,32,'#4d4945');
     rect(-6.8,-6.8,13.6,13.6,'#9e8060');c.restore();
   }
   rub(T.tessera,.107);
   ground();
   disk(256,256,254,'#2c413e',4,'#b9905a');
   disk(256,256,242,'#ede2cc',6,'#b59662');
   radial(64,i=>{
     rect(-3,222,6,17,i%4?'#243432':'#ae7f4c');
     rect(-11,207,14,10,'#4a5a54');rect(-14,193,5,30,'#4a5a54');
   });
   disk(256,256,191,'#304340',4,'#c28b54');disk(256,256,178,'#e4d1ac',6,'#f9e9d1');
   radial(16,i=>{
     const h=i%2?126:172;
     fill('M-28 55L0 '+h+' 28 55 0 23Z',i%2?'#975531':'#314f48');
     fill('M0 37L0 '+h+' 28 55Z',i%2?'#cc975f':'#759183');
     disk(0,153,6,i%2?'#394540':'#d4a261');
   });
   disk(256,256,54,'#cbad76',7,'#45392a');disk(256,256,39,'#365551',4,'#f5d9a1');
   radial(8,()=>fill('M0 4Q-16 17 0 35Q16 17 0 4Z','#f8e2a6'));
   rub(T.compass,.045);
   // Double-height sash with a fanlight, glints of sky and a canopy outside.
   ground('#0e2b29');
   const light=c.createLinearGradient(0,32,0,512);
   for(const [n,col] of [[0,'#86aeb4'],[.44,'#f6ebcc'],[.7,'#dde1b8'],[1,'#8f9765']])light.addColorStop(n,col);
   rect(9,2,494,504,light);
   for(let i=0;i<2150;i++){
     const x=r(0,512),y=r(170,550);
     if(y<372-52*sin(x*.034)+r(-105,139))continue;
     disk(x,y,r(2,22),['#466a534c','#486f5f4c','#e9ecad74','#fff2b54d'][i%4]);
   }
   rect(0,0,512,512,'#fff2db3e');
   for(let i=0;i<=8;i++)rect(i*64-3,123,6,386,'#543e31');
   for(let i=0;i<6;i++)rect(0,123+i*64,512,4,'#644d37');
   for(let i=0;i<13;i++){
     const a=PI*i/12;
     lines('M256 126 L'+(256+254*cos(a))+' '+(126-124*sin(a)),'#563c2d',4.3);
   }
   lines('M0 126A256 125 0 0 1 512 126 M151 126A105 52 0 0 1 361 126','#573d2e',8);
   for(let x of [0,128,256,384,512]){
     rect(x-8,121,15,390,'#332822');rect(x+5,128,3,380,'#ba9164');
   }
   for(let y of [121,319,506]){rect(0,y,512,10,'#3c3026');rect(0,y,512,2,'#a08151');}
   rub(T.highWindow,.033);
   // The leaded glass composition is radial. Its light is emitted only by
   // the glazing, never by the surrounding cream moulding or brass ribs.
   ground('#282724');
   disk(256,256,250,'#8c8440',7,'#3b2523');
   disk(256,256,236,'#b0984f',6,'#52958b');
   disk(256,256,167,'#bed9e3',6,'#52352c');
   radial(32,i=>{
     fill('M-14 168L-21 230 21 230 14 168Z',i%2?'#257871':'#b49740');
     fill('M0 167 Q-34 206 0 225 Q34 206 0 167',i%2?'#c78639':'#449b8a');
     fill('M0 177L-12 201 0 212 12 201Z',i%2?'#ba4f35':'#385485');
     lines('M0 177L-12 201 0 212 12 201Z M-15 164L-22 231','#483726',2);
     disk(0,198,4.8,'#ffdc7e',2);
     disk(0,240,3.9,'#a9cb90',1.4);
     fill('M-6 78L-13 161 13 161 6 78Z',i%3?'#b8d2da':'#9dc2d7');
     lines('M0 40L0 250','#363437',i%4?3:5);lines('M-2 72L-2 164','#84673b',1);
   });
   for(const d of [39,73,87,156,169,231,247])disk(256,256,d,null,4.8,'#42312a');
   disk(256,256,46,'#528e8a',3);
   radial(16,i=>{fill('M0 15L-8 31 0 45 8 31Z',i%2?'#f6bb60':'#943a2b');lines('M0 15L-8 31 0 45 8 31Z','#352628',2);});
   disk(256,256,17,'#f4d588',5);rub(T.rose,.10);
   ground('#ecd9b4');
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
     const x=64+128*i,y=64+128*j;
     c.save();c.translate(x,y);
     for(const side of [1,-1]){
       c.scale(side,1);
       for(let k=0;k<4;k++){
         c.save();c.rotate(.4*k);
         fill('M-7 41C-22 -6 -11 -46 0 -49C9 -35 8 -12 -7 41','#9c7951');
         fill('M-5 34Q-13 0 0 -48Q3 -10 -5 34','#fff3ce');c.restore();
       }
       lines('M-55 -26Q-31 -10 -28 17C-24 48 -59 53 -55 31C-50 21 -44 28 -46 33','#9b6e38',6);
     }
     disk(0,37,12,'#ebd5af',4,'#a07a4c');disk(0,36,5,'#af783c');c.restore();
   }
   rub(T.anthemion,.09);
   ground('#251d1a');
   for(let i=0;i<legends.length;i++){
     const f=legends[i],y=i*64;
     rect(4,y+2,504,59,i===6?'#35281f':'#123732');
     for(let d of [6,10])c.strokeStyle='#c19a5f',c.lineWidth=1.6,c.strokeRect(d,y+d-2,512-d*2,66-d*2);
     c.fillStyle='#ffe6ac';c.font='bold 39px "BiauKai","DFKai-SB","Songti TC","Noto Serif TC",serif';
     c.textAlign='center';c.textBaseline='middle';
     for(let j=0;j<f.length;j++)c.fillText(f[j],256-(j-(f.length-1)*.5)*Math.min(71,440/f.length),y+33);
     for(let x of [32,480])disk(x,y+32,4.7,'#dbb472');
   }
   rub(T.legend,.019);
   ground();c.drawImage(image,0,0,512,512);rub(T.kangxi,0);
   // A fresh illustration after the curling tiger and cloud design on
   // the 1909 copy. It does not sample a modern museum photograph.
   ground('#1d505a');
   for(let i=0;i<512;i+=3)rect(i,0,1,512,'#b7d2bc14');
   for(let y of [8,504])rect(8,y,497,2,'#ae8e5c');
   const ochre='#dbad4e',black='#261e19';
   function part(path,f,stroke=4){fill(path,f);lines(path,black,stroke);}
   lines('M344 205 C374 92 495 127 454 64 S311 111 354 25',black,21);
   lines('M344 205 C374 92 495 127 454 64 S311 111 354 25',ochre,14);
   for(let [x,y,q] of [[367,160,0],[382,144,-.4],[406,129,-.6],[436,120,-.9],[458,102,-1.4],[458,74,.4],[429,48,1.63],[395,50,1.3],[368,56,1],[349,50,.32]]){
     c.save();c.translate(x,y);c.rotate(q);rect(-9,-3,17,6,black);c.restore();
   }
   part('M141 307 Q108 344 83 306 Q75 297 68 313 Q49 340 79 354 Q116 369 188 337L169 291Z',ochre);
   part('M343 274 Q383 315 422 279 Q416 313 425 321 Q450 307 452 282 Q436 267 424 254L353 239Z',ochre);
   part('M129 118 Q100 133 103 187 C96 331 242 377 347 322 Q421 297 397 198 Q390 152 363 150 Q345 145 315 189 C265 256 198 195 173 160Z',ochre);
   part('M207 289 Q150 279 159 315 Q163 337 185 338 Q180 371 207 403 Q209 420 185 421 Q167 426 178 444 Q227 460 235 426 Q249 400 210 337',ochre);
   part('M353 313 Q334 367 303 382 Q277 402 305 414 Q326 419 335 404 L389 365 Q412 337 396 301',ochre);
   for(let j=0;j<13;j++){
     const a=162+j*18,y=191+45*sin(j*.365);c.save();c.translate(a,y-8);c.rotate(-.43+.062*j);
     fill('M-7 4Q6 50 1 71Q16 55 7 27L5 3Z',black);
     if(j%2)fill('M-10 97Q-19 58 -6 29 Q-12 56 0 67L-4 104Z',black);
     c.restore();
   }
   for(const p of ['M207 300Q151 281 173 322Q188 338 198 318Q203 306 186 310','M218 313Q264 346 345 306','M214 322Q250 364 358 318','M339 212Q367 154 383 183','M326 223Q377 163 391 211','M361 280Q398 263 392 236'])lines(p,black,5);
   for(let j=0;j<5;j++){
     lines('M'+(184+6*j)+' '+(345+13*j)+' q14 -3 24 -13',black,4);
     lines('M'+(336+9*j)+' '+(353-9*j)+' q7 17 24 16',black,5);
     lines('M'+(103+j*9)+' 332l14 17',black,3);
   }
   c.save();c.translate(140,150);c.rotate(-.16);
   part('M-29 -37 Q-62 -90 -74 -60 Q-83 -39 -57 -18Z',ochre);
   part('M19 -36 Q23 -90 54 -72 Q65 -57 47 -21Z',ochre);
   part('M-46 -35 Q-17 -70 19 -44 Q47 -36 53 -5L69 17L54 34Q37 71 9 57 Q-54 63 -68 16Z',ochre);
   for(let s of [-1,1]){
     c.save();c.scale(s,1);
     for(let j=0;j<4;j++)fill('M50 '+(-28+j*17)+' q-6 12 -26 11 q14 8 32 5Z',black);
     disk(23,-7,12,'#fbde8b',4,black);disk(25,-7,6,black);disk(26,-10,2.1,'white');
     lines('M5 -18L33 -34',black,6);
     disk(12,28,17,'#eed39a',3,black);disk(12,25,2,black);
     for(let i=0;i<4;i++)lines('M15 '+(24+i*4)+'Q56 11 79 '+(4+i*12),'#f7d193',2.8);
     c.restore();
   }
   part('M-12 12L12 12 0 25Z','#934130');
   lines('M-10 -42H10M-6 -33H6M0 -47L0 -20',black,4);c.restore();
   for(const [x,y,q] of [[288,91,-.47],[78,411,.35],[440,430,-.52]]){
     c.save();c.translate(x,y);c.rotate(q);
     part('M-54 0Q-21 -5 -18 -27Q1 -42 11 -23Q35 -28 40 -8Q23 14 -2 8Q-21 21 -54 0','#d5b57a',2);
     lines('M-34 1 Q-2 -9 0 -16Q-4 -25 -11 -14M12 1Q33 2 24 -14Q12 -17 11 -10','#92733b',3);c.restore();
   }
   for(let i=0;i<23;i++)rect(r(1,500),0,r(.7,3),512,i%2?'#fff2c219':'#180e1030');
   rub(T.tigerSilk,.13);
   ground('#bfd7c9');
   for(let j=0;j<6;j++){
     const base=102+j*62;
     for(let x=0;x<512;x++){
       const y=base+sin(.025*x+j*4)*22+sin(.041*x-j*2)*11+cos(x*.009)*38+r(-6,5);
       rect(x,y,1,512-y,['#99b5a6','#779889','#527868','#3b5841','#2a493d','#1e3730'][j]);
       if(j>1&&r()<.7)disk(x,y,r(3,13),j>3?'#19322b88':'#ced57137');
     }
   }
   rub(T.landscape,.12);
   ground();
   for(let x of [0,256,512])rect(x-8,0,16,512,'#bb8542');
   for(let x of [128,384])for(let y of [123,377]){
     disk(x,y,102,null,12,'#7d4a1e');disk(x,y,102,null,6,'#e3ae5d');
     radial(8,i=>{
       lines('M0 25L0 107 M0 42Q23 61 14 78 Q4 86 6 66','#b67733',10);
       lines('M0 25L0 105 M0 42Q23 61 14 78','#f5cf82',4);
     },x,y);
     disk(x,y,28,'#835523',9,'#efbd65');disk(x,y,13,'#d29943');
   }
   for(let y of [6,245,503]){
     rect(0,y-8,512,16,'#71471c');rect(0,y-6,512,6,'#ffcb6d');
   }
   rub(T.brasswork,0);
   ground('#68452a');
   for(const [i,id] of plates.entries()){
     const x=256*(i%2),y=Math.floor(i/2)*(512/6);
     rect(x+4,y+1,248,82,'#f0dfb0');
     c.strokeStyle='#94632e';c.lineWidth=2;c.strokeRect(x+11,y+8,234,70);
     c.textAlign='center';c.textBaseline='middle';
     c.font='bold 31px "DFKai-SB","Songti TC","Noto Serif TC",serif';
     c.fillStyle=i>=9?'#872e15':'#3a2821';
     const name=Catalogue.all[id]?.name||['烏龍','紅茶','包種'][i-9];
     c.fillText(name,x+128,y+35,211);
     c.font='bold 16px Georgia,serif';c.fillText(i<9?'MUSEUM   •   0'+(i+1):'TAIHOKU',x+128,y+63);
   }
   rub(T.captions,.04);
   c.canvas.width=c.canvas.height=1;
 }
 // Low-relief blossom, foliage and volutes in the washed stone over the
 // four gate windows. The concentric ribs continue the 3D profile.
 function gateStone(){
   const c=canvas2d(512,512),r=rng(192403);
   c.scale(512/320,512/132);
   const stone=c.createLinearGradient(0,0,0,132);
   stone.addColorStop(0,'#d0c7ad');stone.addColorStop(.53,'#a59f8e');stone.addColorStop(1,'#c6bba4');
   c.fillStyle=stone;c.fillRect(0,0,320,132);
   c.lineJoin=c.lineCap='round';
   function relief(path,w=3.6){
     const p=new Path2D(path);
     for(const [dy,extra,hue] of [[2.1,2.7,'#51473d'],[-.55,1.9,'#776e5b'],[-1,0,'#e8dfc6'],[.36,-1.26,'#bdb5a0']]){
       c.save();c.translate(0,dy);c.strokeStyle=hue;c.lineWidth=w+extra;c.stroke(p);c.restore();
     }
   }
   c.save();c.translate(160,0);
   for(const s of [-1,1]){
     c.save();c.scale(s,1);
     relief('M0 18 Q16 18 25 26 L22 47 Q42 39 49 58 Q62 48 75 74 C97 63 127 103 153 78',4);
     relief('M0 28 Q8 28 16 32 L13 59 C29 38 52 61 33 71 C20 77 16 61 27 61 Q32 61 29 66',4.4);
     relief('M43 71 C36 78 47 92 56 82 Q61 75 54 76 C63 62 74 80 71 88 Q84 79 106 90 C122 99 143 97 159 84',3.5);
     relief('M19 99 Q46 116 74 95 Q90 88 97 96 C70 97 87 115 53 111 Q33 109 32 116 Q37 120 42 115',2.8);
     relief('M85 111 C111 108 111 96 126 102 Q138 107 124 109 C144 123 149 94 154 106 Q159 112 150 114',2.3);
     relief('M15 116 Q22 123 28 112 M42 106 Q57 117 69 105 M105 109 Q112 107 112 115',2);
     c.restore();
   }
   c.translate(0,94);
   for(let i=0;i<4;i++){
     relief('M-6 -4 Q-13 -13 -6 -20 L0 -35 L7 -20 Q11 -12 6 -4 L0 -6 Z',3.6);
     relief('M0 -13 L0 -22 M4 -3 Q21 -23 12 -7 Q9 -2 4 -3',2.4);
     c.rotate(PI/2);
   }
   relief('M7 0 A7 7 0 1 1 -7 0 A7 7 0 1 1 7 0',3.8);
   c.restore();
   // Specks of aggregate, drawn once for all four screens.
   for(let i=0;i<7000;i++){
     c.fillStyle=i%2?'rgba(66,55,48,.148)':'rgba(255,244,218,.166)';
     c.fillRect(r()*320,r()*132,.29+r(),.25+r());
   }
   return c.canvas;
 }
 // 100–102 hold the street marquee, ceramic tile and window details. 103 is the story set.
 return {layers:104,paint,sign,caption,gateStone};
})();
