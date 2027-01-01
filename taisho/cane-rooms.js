'use strict';
// Private dialogue sets. None of these actors, cameras or props are written
// into the walking district, its collision map, or the indoor visit slot.
const CaneRooms=(()=>{
 T.canePrint=103;
 const uv=(x,y,w,h)=>uvBox((x+3)/768,(y+3)/768,(x+w-3)/768,(y+h-3)/768);
 function print(){
   const c=canvas2d(768,768),r=rng(193617);
   function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
   function chars(word,x,y,dx,dy,size,color){
     c.font='900 '+size+'px DFKai-SB, STKaiti, KaiTi, "Noto Serif TC", serif';c.textAlign='center';c.textBaseline='middle';
     for(const letter of word){c.fillStyle='#130e0ba8';c.fillText(letter,x+3,y+4);c.fillStyle=color;c.fillText(letter,x,y);x+=dx;y+=dy;}
   }
   rect(0,0,768,768,'#293c34');
   for(let i=0;i<160;i++)rect(r(0,640),r(0,188),r(38,123),r(.25,2),i%2?'#070c0d42':'#a58c5121');
   for(const d of [8,15]){c.strokeStyle='#ce974e';c.lineWidth=d===8?4:2;c.strokeRect(d,d,768-d*2,193-d*2);}
   for(const d of [31,737])for(const y of [32,160]){rect(d-8,y-8,16,16,'#d7b464');rect(d-4,y-4,8,8,'#49482a');}
   chars('振興社',593,99,-207,0,155,'#ffd787');
   for(let i=0;i<2;i++){
     const x=i*133;rect(x,192,133,320,'#8e231b');rect(x+6,199,120,306,'#bd4331');
     chars(i?'平安':'福壽',x+66,289,0,132,102,'#f8ce7c');
   }
   rect(266,192,246,320,'#3e6084');
   for(let j=0;j<11;j++)for(let i=0;i<8;i++){
     c.strokeStyle='#ccdbbc';c.lineWidth=3;c.beginPath();
     c.arc(281+i*31+(j%2?6:0),203+j*30,7,.2,4.8);c.stroke();
     rect(277+i*31+(j%2?6:0),201+j*30,4,4,'#dcaf5a');
   }
   rect(512,192,256,320,'#d7bc83');rect(520,200,240,304,'#f7e5c5');
   chars('振興社',638,231,0,50,42,'#2c2b1c');
   for(let i=0;i<11;i++)rect(538+i*19,367,1,109,'#a04529');
   for(let j=0;j<8;j++)rect(538,368+j*15,190,1,'#a04529');
   const light=c.createLinearGradient(0,512,0,768);light.addColorStop(0,'#c4ddd1');light.addColorStop(.5,'#ffe9a8');light.addColorStop(1,'#83904f');
   rect(0,512,768,256,light);
   for(let i=0;i<710;i++){
     const x=r(0,768),h=r(11,112),y=749-h*r(.3,1.62)+29*sin(x*.021);
     rect(x,y,h*.27,h*.34,['#43694a7a','#8eae5e7e','#d4df8386','#5a733c94','#dad76a6f'][i%5]);
   }
   for(let i=0;i<6500;i++)rect(r(0,768),r(0,768),r(1,3.4),2,i%2?'#ffe5a21e':'#21140814');
   return c.canvas;
 }
 function build(hall){
   const w=makeVillage(640,hall?6117:617,false),{group,block:B,panel:P,floor,shade,ring}=w;
   const dark=0x442918,wood=0x925936,pine=0xb97a43,ebony=0x38281f,cream=0xffedbb,
     gold=0xdc9841,jade=0x29574a,brick=0x9b3a22,ink=0x262024,paper=0xe6d3a2;
   const box=(x,y,z,a,b,d,c=wood)=>B(x,y,z,a,b,d,T.grain,c,1.38);
   const solid=(x,y,z,a,b,d,c)=>B(x,y,z,a,b,d,T.flat,c);
   const bar=(a,b,r,c,rb=r,n=10)=>ring(a,b,r,rb,T.flat,c,n,true);
   const cyl=(x,y,z,h,r,c,t=r,n=12)=>bar([x,y,z],[x,y+h,z],r,c,t,n);
   const face=(x,y,z,a,b,d,mode=0)=>P(x,y,z,a,b,T.canePrint,white,mode,uv(...d));
   const beam=(x,y,z,a,b,d)=>{box(x,y,z,a,b,d,dark);box(x,y+b*.81,z,a+.014,b*.13,d+.02,wood);};
   function pottery(x,y,z,s,c){
     let h=0,r=.105;
     for(const [h1,r1] of [[.07,.142],[.19,.16],[.245,.082],[.303,.075],[.324,.09]]){
       cyl(x,y+h*s,z,(h1-h)*s,r*s,c,r1*s);h=h1;r=r1;
     }
     for(const t of [.096,.12,.316])cyl(x,y+t*s,z,.012*s,(t>.3?.095:.156)*s,jade);
     cyl(x,y+.324*s,z,.012*s,.067*s,dark);
   }
   function plant(x,z,k){
     cyl(x,0,z,.44*k,.217*k,brick,.353*k);cyl(x,.38*k,z,.08*k,.38*k,wood);
     cyl(x,.46*k,z,.014,.326*k,dark);
     for(let i=0;i<9;i++){
       const a=i*TAU/9;P(x+.13*k*cos(a),.45*k,z+.13*k*sin(a),.68*k,k*(1.23-i*.084),T.frond,[.82,.92,.65],F.plant,standardUV,-a,.28*k);
     }
     shade(x,z,1.13*k,.86*k);
   }
   function table(x,z,width,h,depth,c=wood){
     for(const s of [-1,1]){
       for(const t of [-1,1])box(x+s*(width*.5-.088),0,z+t*(depth*.5-.082),.094,h-.061,.094,c);
       box(x,h*.34,z+s*(depth*.5-.082),width-.18,.063,.053,c);
     }
     box(x,h-.172,z,width-.093,.116,depth-.079,dark);
     box(x,h-.078,z,width,.078,depth,c);
     shade(x,z,width+.77,depth+.61,.72);
   }
   function desk(x,z,n,rows){
     const width=n*.494,h=.335*rows+.171;
     box(x,.02,z,width,h,.646,dark);
     for(let row=0;row<rows;row++)for(let col=0;col<n;col++){
       const xx=x+.494*(col-(n-1)*.5),y=.125+.335*row;
       box(xx,y,z+.348,.46,.295,.081,(row+col)%3?wood:pine);
       solid(xx,y+.116,z+.397,.159,.052,.017,ebony);
       solid(xx,y+.122,z+.412,.078,.038,.034,gold);
       if(hall)solid(xx,y+.194,z+.396,.144,.052,.014,paper);
     }
     beam(x,h,z,width+.14,.098,.778);shade(x,z,width+.72,1.18);
     return h+.098;
   }
   function lamp(x,y,z){
     cyl(x,y+.17,z,3,.019,ebony);cyl(x,y+.173,z,.111,.058,gold);
     cyl(x,y,z,.194,.328,jade,.091,20);cyl(x,y-.019,z,.024,.332,gold,.332,20);
     cyl(x,y-.19,z,.06,.057,cream,.11);cyl(x,y-.13,z,.083,.11,cream,.112);
     cyl(x,y-.047,z,.10,.112,cream,.047);
   }
   function window(x,W,rows=5){
     face(x,.959,-2.321,W,1.97,[0,512,768,256],18);
     for(let i=0;i<=rows;i++){
       const v=i===0||i===rows||i===rows/2;
       box(x+(i/rows-.5)*W,.926,-2.268,v?.093:.042,2.089,.102,v?dark:wood);
     }
     for(let j=0;j<4;j++)box(x,.969+.667*j,-2.253,W+.1,j===0?.106:.045,.108,wood);
     beam(x,.894,-2.204,W+.212,.104,.328);
   }
   group(hall?'振興社':'布店後巷');
   floor(0,-.009,0,21,14,T.parquet,hall?[1.03,.81,.61]:[1.17,.96,.76],uvBox(0,0,7.36,4.8));
   B(0,0,-2.66,20,5.69,.415,T.ashlar,hall?0xe6d0a5:0xe1c588,3.64);
   for(let i=-30;i<=30;i++)box(i*.303,.011,-2.39,.296,1.038,.092,i%5?wood:0x71432a);
   for(let i=-3;i<=3;i++){box(i*2.85,0,-2.32,.164,4.5,.201,dark);box(i*2.85,.032,-2.32,.176,.268,.238,wood);}
   for(const y of [.011,.91,2.97,3.376,4.15])beam(0,y,-2.272,18.3,.147,.228);
   for(let i=-2;i<=2;i++)box(i*3.46,3.42,.73,.241,.34,7,dark);
   for(let i=-2;i<=2;i++)beam(0,3.66,i*1.87,19,.158,.167);
   shade(0,-2.31,18,1.66,.75);
   for(let s of [-1,1]){
     box(s*6.31,0,.5,.18,4.25,5.83,dark);
     window(s*4.3,2.56,6);
     plant(s*5.03,-1.6,1.36);
     box(s*5.215,.019,1.36,.25,4.2,.25,dark);
     box(s*5.215,0,1.36,.278,.4,.278,ebony);
   }
   if(hall){
     // The working desk, a cabinet for the receipts, a rack and a hanging bag.
     window(-1.67,2.03,6);
     box(.54,1.887,-2.15,2.06,.59,.124,dark);
     face(.54,1.93,-2.08,1.94,.497,[0,0,768,192],19);
     box(.548,.53,-2.18,1.43,1.219,.123,ebony);
     face(.548,.593,-2.108,1.304,1.095,[512,192,256,320]);
     const top=desk(2.427,-1.84,4,5);
     for(let i=0;i<4;i++)pottery(1.79+i*.327,top,-1.865,.83+.11*(i%3),[jade,cream,brick,ink][i]);
     table(1.037,-.59,2.237,.794,.866);
     for(let i=0;i<5;i++){
       const x=1.692+sin(i*7)*.051;
       solid(x,.794+.068*i,-.593,.505,.059,.356,paper);
       solid(x,.849+.068*i,-.593,.51,.013,.367,i%2?brick:jade);
       solid(x-.222,.794+.068*i,-.593,.05,.064,.362,ebony);
     }
     solid(.563,.802,-.597,.592,.021,.434,cream);
     pottery(.156,.801,-.74,.927,0x74401e);
     cyl(.156,1.104,-.74,.053,.057,brick);
     cyl(1.201,.8,-.635,.195,.08,ebony);
     for(let i=-1;i<=1;i++)bar([1.201,.93,-.635],[1.201+i*.064,1.241+i*.041,-.614],.011,pine);
     for(const s of [-1,1])box(-3.465+s*.667,0,-1.776,.112,1.47,.513,dark);
     for(const h of [.124,1.3])box(-3.465,h,-1.776,1.54,.138,.186,wood);
     for(let i=-3;i<4;i++){
       const x=-3.447+i*.18,h=2.065+.09*(i%3);
       cyl(x,.17,-1.656,h,.034,i%2?pine:wood);cyl(x,h-.34,-1.656,.248,.041,brick);
     }
     const x=-2.945,z=.372;
     for(let s of [-1,1])bar([x+.207*s,1.945,z],[x,2.386,z],.028,dark);
     cyl(x,2.364,z,1.33,.03,ebony);
     cyl(x,.62,z,.105,.238,wood,.312);cyl(x,.725,z,1.108,.312,0x81502e);
     cyl(x,1.833,z,.136,.312,wood,.236);
     for(const y of [.75,.806,1.674,1.736])cyl(x,y,z,.048,.319,dark);
     for(let i=0;i<9;i++)solid(x-.174,.836+i*.088,z+.265,.033,.051,.022,paper);
     shade(x,z,1.43,1.1);lamp(3.562,2.273,-.37);
     table(-3.06,1.874,2.46,.512,.643);
   }else{
     // A cane chair, cloth from the shop, the day's medicine and a pair of crutches.
     window(-.451,3.14,8);lamp(-2.751,2.303,-.582);
     for(let i=0;i<2;i++){
       const x=i?1.521:-2.418;
       box(x,1.31,-2.164,.349,.965,.074,dark);
       face(x,1.354,-2.12,.312,.873,[i*133,192,133,320],19);
     }
     const top=desk(-3.342,-1.838,3,3);
     for(let i=0;i<3;i++)pottery(-3.826+i*.453,top,-1.822,i===1?1.578:1.14,i===1?cream:jade);
     table(-.56,-1.637,1.922,.747,.724);
     pottery(-.936,.747,-1.52,1.49,0x823a22);
     cyl(-.367,.747,-1.443,.128,.082,cream,.208);cyl(-.367,.87,-1.443,.015,.213,jade);
     cyl(-.367,.883,-1.443,.012,.197,0x643719);
     pottery(.159,.747,-1.612,.97,cream);
     table(2.692,-1.52,2.89,.445,1.1);
     box(2.667,.448,-1.52,2.916,.113,1.15,paper);
     for(let i=0;i<3;i++)solid(3.18,.561+.117*i,-1.56,1.495,.12,.969,i%2?cream:0x59737b);
     face(3.18,.566,-1.068,1.496,.34,[266,192,246,320]);
     for(let i=0;i<2;i++){
       const x=2.276+i*.286;
       for(const s of [-1,1])bar([x,.494,-1.067],[x+.084*s,1.592,-1.544],.023,pine);
       bar([x,.494,-1.067],[x,.043,-.815],.026,wood);
       bar([x-.108,1.592,-1.544],[x+.108,1.592,-1.544],.048,dark);
       bar([x-.054,1.116,-1.327],[x+.054,1.116,-1.327],.032,wood);
     }
     const x=1.724,z=-.157;
     table(x,z,.595,.473,.534,pine);
     for(let i=-2;i<=2;i++)box(x+.129*i,.37,z-.244,.043,.753,.041,pine);
     box(x,1.104,z-.244,.609,.074,.094,wood);
     table(3.543,.52,1.312,.69,.776);
     cyl(3.493,.695,.49,.231,.281,wood,.417);
     for(let i=0;i<5;i++)cyl(3.493,.724+i*.045,.49,.025,.326+.023*i,pine);
     for(let i=0;i<6;i++)cyl(3.493+cos(i*1.05)*.217,.923,.49+sin(i*1.05)*.188,.078,.074,cream,.038);
     plant(-3.966,.323,1.059);plant(4.218,1.374,1.213);
   }
   return {cane:true,interior:true,parts:spatialBatches(w.parts),soil:w.soil()};
 }
 let set=null,room='',cast=[],elapsed=0,focusX=0;
 function enter(key){
   if(room===key)return;
   const hall=key==='hall';room=key;elapsed=focusX=0;
   set=build(hall);
   const actors=hall?[
     ['hero',-1.31,.06,'right',hero.h],['mei',-.284,.431,'right',partner.h],['master',1.055,-.07,'left',1.837]
   ]:[
     ['hero',-1.761,.174,'right',hero.h],['mei',-.733,.378,'right',partner.h],
     ['sao',.594,-.356,'downLeft',1.594],['thiam',1.724,-.157,'left',1.723]
   ];
   cast=actors.map(([k,x,z,f,h],i)=>Object.assign(actor(k,x,z,f,h),{openingIndex:i,seated:k==='thiam',time:.76*i}));
   sound('door');tick(.036);
 }
 function exit(){room='';cast=[];set=null;}
 const visible=()=>!!set&&['talk','introduction','favour'].includes(game.mode);
 function tick(dt){
   const step=Math.min(dt,.105),k=Interface.speaker()?.kind;
   const speaker=cast.find(a=>a.kind===k);
   const free=!reduced();
   if(free)elapsed+=step;
   focusX=mix(focusX,free&&speaker?speaker.x*.245:0,1-Math.exp(-step*2.15));
   for(const a of cast){
     if(free)a.time+=step;
     if(speaker&&speaker!==a)WalkRig.turn(a,speaker.x-a.x,speaker.z-a.z);
     WalkRig.update(a,0,0,step);
   }
 }
 function draw(g){
   const hall=room==='hall',base=hall?2.807:2.67;
   const zoom=(base+.082*smooth(0,5,elapsed))*clamp(camera.aspect/1.796,.749,1);
   const frame=cameraBasis(focusX,0,(hall?.079:-.053)+focusX*.078,.156,10.32,camera.aspect,zoom,.375);
   Object.assign(frame,{indoor:7,visitors:cast,ward:true,sight:1,framed:true,dusk:game.evening,focus:frame.project([0,1,0]).d});
   g.show(set);g.paint(frame,cast[0],elapsed,(people,under,mist,cell)=>{
     drawLife(frame,people,under,mist,cell);
     if(reduced())return;
     for(let i=0;i<32;i++){
       const [a,b,c,d]=leaves[i],t=elapsed*.37+d*24;
       const p=[(a-.5)*8.2+cos(t)*.16,.3+b*2.98+sin(t*.79)*.146,(c-.5)*3.45];
       const u=mul(frame.right,.009),v=mul(frame.up,.018);
       mist.quad(sub(p,u),add(p,u),add(add(p,u),v),add(sub(p,u),v),T.flat,[.46,.34,.196],F.glow);
     }
   },.746);
   Ink.draw(frame);
 }
 return {enter,exit,tick,draw,visible,print};
})();

