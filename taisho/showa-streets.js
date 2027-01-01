'use strict';
// The long hip-roofed school is based on the 1931 school photograph.
// The department store has a cut corner, tall recessed bays and two set-backs.
// Distances have been condensed to keep both streets traversable on a phone.
const ShowaStreets=(()=>{
 const enamel=75,badge=76,glass=77,schoolPane=78,blackboard=79;
 const marquee=100,faceTile=101,detail=102;
 const script='DFKai-SB, STKaiti, KaiTi, "Noto Serif TC", serif';
 const shops=['臺北州立臺北第二中學校','菊元百貨店','水泳部','運動場','洋品・靴','時計店','喫茶室','食堂','寫眞館','御菓子','流籠','呉服'];
 const stripe=i=>uvBox(.008,i/12+.003,.992,(i+1)/12-.003);
  const card=(id,wide=false)=>{
   const x=(id%4)*280,y=Math.floor(id/4)*360+(wide?77:0);
   return uvBox((x+2)/1120,(y+2)/1080,(x+278)/1120,(y+(wide?204:358))/1080);
 };
 const dept=i=>{const x=i%2*384,y=Math.floor(i/2)*108;return uvBox((x+1)/768,(y+1)/768,(x+383)/768,(y+107)/768);};
 function paint(upload,prints){
   const c=canvas2d(768,768),rng1=rng(193606);
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
   const text=(str,x,y,size,col,max)=>{c.font='bold '+size+'px '+script;c.fillStyle=col;c.fillText(str,x,y,max);};
   c.textAlign='center';c.textBaseline='middle';
   const line=(x,y,x2,y2,w,col)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.lineWidth=w;c.strokeStyle=col;c.stroke();};
   const colors=['#252826','#641b23','#144b48','#66503d','#273544','#293e38','#812f21','#875531','#3c302b','#672032','#2a3a39','#375149'];
   shops.forEach((s,i)=>{
     c.save();c.translate(0,i*64);
     rect(0,0,768,64,colors[i]);
     c.lineWidth=2;c.strokeStyle='#c69652';c.strokeRect(7,5,754,54);
     c.scale(1.3,1);
     const txt=[...s].reverse().join(i===0?' ':i===1?'　':'　');
     text(txt,296,36,48,'#391a0a',548);
     text(txt,295,34,48,i?'#ffe39f':'#ffecc5',548);
     c.restore();
   });
   upload(enamel,c.canvas);
   // The rooftop light box is a raised shop device, quite different from
   // a printed 榮. Its short paired flames, swept eaves and splayed feet
   // follow the lines visible above the entrance in Li Huo-tseng's photo.
   // Render the curves at atlas resolution, including on low-memory phones.
   function seal(kind){
     const large=kind==='lamp',stone=kind==='stone';
     const disk=(r,ink,x=0,y=0)=>{c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
     if(!stone)c.clearRect(0,0,768,768);
     c.save();
     if(stone){c.clearRect(527,589,192,179);c.translate(623,677);c.scale(.17,.17);}
     else{c.translate(384,384);c.scale(.768,.768);}
     if(large){
       disk(496,'#362526');disk(480,'#bc924e');disk(468,'#512327');disk(412,'#272227');
       disk(405,'#f2d39b');disk(392,'#925533');
       const gold=c.createLinearGradient(-145,-370,155,375);
       for(const [at,col] of [[0,'#b67631'],[.19,'#dc993d'],[.54,'#ebaf52'],[1,'#d1953e']])gold.addColorStop(at,col);
       disk(382,gold);
       for(let i=0;i<80;i++){
         const t=TAU*i/80,x=439*cos(t),y=439*sin(t);
         disk(10.5,'#331a1c',x+1,y+3);disk(7.6,'#ffe4ab',x,y);
       }
     }else if(stone){
       disk(489,'#707975');disk(455,'#e6dfca');disk(415,'#85847b');
     }else{
       disk(496,'#512521');disk(473,'#ddaf62');disk(453,'#fff2c7');disk(415,'#962222');
     }
     const mark=new Path2D();
     // Make the paired shoulders mirror one another around the centre line.
     for(const s of [-1,1]){
       mark.moveTo(148*s,-284);mark.lineTo(148*s,-211);
       mark.bezierCurveTo(149*s,-159,202*s,-137,282*s,-113);
       mark.moveTo(148*s,-211);mark.quadraticCurveTo(148*s,-147,53*s,-109);
       mark.moveTo(235*s,-239);mark.lineTo(283*s,-185);
       mark.moveTo(48*s,-278);mark.lineTo(48*s,-211);
       mark.moveTo(111*s,169);mark.lineTo(198*s,250);
     }
     mark.moveTo(-297,39);mark.lineTo(-297,-19);
     mark.quadraticCurveTo(-297,-29,-285,-29);mark.lineTo(285,-29);
     mark.quadraticCurveTo(297,-29,297,-19);mark.lineTo(297,39);
     mark.moveTo(-207,93);mark.lineTo(207,93);mark.moveTo(0,71);mark.lineTo(0,301);
     c.lineCap='round';c.lineJoin='round';
     const trace=(w,color,offset=0)=>{
       c.save();c.translate(0,offset);c.strokeStyle=color;c.lineWidth=w;c.stroke(mark);c.restore();
     };
     if(large){
       trace(72,'#77411d',12);trace(69,'#fff0b3');trace(46,'#46181e');trace(29,'#71242a',-3);
     }else if(stone){trace(75,'#4d514b',13);trace(54,'#eee3c4');}
     else {trace(65,'#781d18',12);trace(52,'#fff5ce');}
     c.restore();
   }
   seal('print');upload(badge,c.canvas);
   seal('lamp');upload(marquee,c.canvas);
   // Stretcher-bond facing tiles. Keep mortar low contrast at the distance
   // of a street shot, with a fine bright shoulder on each individual tile.
   const tiles=rng(19321203);
   rect(0,0,768,768,'#938d7c');
   for(let row=0;row<32;row++)for(let k=-1;k<16;k++){
     const x=48*k+24*(row%2),y=24*row,g=Math.round(tiles(190,216));
     rect(x+1.15,y+1.27,45.65,21.38,'rgb('+(g+8)+','+(g+5)+','+(g-6)+')');
     rect(x+1,y+1.2,45.7,1.9,'#fff9deaa');rect(x+1,y+21.7,46,1.7,'#766a584d');
   }
   upload(faceTile,c.canvas);
   // Separate glazed clerestory and upper casements. The bottom strip is
   // reserved for the pressed reliefs, the gilt nameplate and stone roundel.
   rect(0,0,768,768,'#474239');
   for(let row=0;row<2;row++){
     const y=row*239;
     const g=c.createLinearGradient(0,y,14,y+228);
     g.addColorStop(0,'#252f31');g.addColorStop(.43,row?'#808985':'#677673');
     g.addColorStop(.74,row?'#535c5d':'#444f50');g.addColorStop(1,'#26292d');
     rect(0,y,768,234,g);
     for(let i=0;i<24;i++)rect(i*32,y+6,tiles(5,24),221,i%5?'#ecddaa0e':'#101a2244');
     for(let x of [55,207,263,650])line(x+81,y+2,x,y+226,32,'#dfe7d71c');
     const post=(x,w)=>{rect(x-w*.5,y,w,234,'#221f1b');rect(x-w*.5,y,2,234,'#ad946b');};
     const rail=(v,w)=>{rect(0,y+v,768,w,'#27211e');rect(0,y+v,768,2,'#9c835d');};
     for(let i=0;i<=8;i++)post(96*i,i%2?8:15);
     for(let t of row?[0,62,102,224]:[0,45,139,169,224])rail(t,10);
     if(row)for(let i=0;i<8;i++)rect(96*i+7,y+14,82,46,'#d3d4be52');
   }
   rect(0,478,768,290,'#b2a991');
   // Fluted plaques at the fifth-floor piers.
   for(const [i,col] of [[1,'#665646'],[7,'#eed9b5'],[13,'#857159'],[17,'#c7b798']])rect(i,483+i,107-2*i,277-2*i,col);
   for(let i=0;i<4;i++){
     rect(25+i*16,555,9,138,'#897862');rect(24+i*16,554,5,138,'#e6d7b9');
   }
   for(let s of [-1,1])for(let y of [526,712]){
     line(53,y,53+s*28,y+(y===526?18:-18),12,'#816842');
     line(53,y-3,53+s*28,y+(y===526?15:-21),6,'#f7e4bf');
   }
   rect(115,487,643,100,'#563320');rect(122,494,629,86,'#af814b');
   rect(125,497,623,80,'#483127');
   text('店 貨 百 元 菊',436,540,70,'#f4d99c',559);
   // The warning lantern has four vertical チウイ panels in the street photograph.
   rect(119,595,72,167,'#3a2c23');rect(122,598,66,161,'#e7d5a7');
   for(const [j,v] of [...'チウイ'].entries())text(v,155,625+j*51,56,'#32271c',55);
   // A narrow hand-lettered sign on the far return of the lane.
   rect(202,595,92,167,'#331d16');rect(205,599,86,159,'#b98a47');
   rect(209,603,78,151,'#274444');
   for(const [j,v] of [...'時計店'].entries())text(v,248,632+j*47,43,'#ffdfac',60);
   seal('stone');upload(detail,c.canvas);
   for(let kind of [glass,schoolPane]){
     const win=kind===glass;
     const gradient=c.createLinearGradient(60,0,330,765);
     gradient.addColorStop(0,win?'#56787f':'#405257');gradient.addColorStop(.31,'#2f484a');gradient.addColorStop(.78,'#2b3540');gradient.addColorStop(1,'#1e272b');
     rect(0,0,768,768,gradient);
     for(let i=0;i<15;i++){
       const h=rng1(64,346);rect(i*55,740-h,58,h,'#10141e50');
       for(let j=18;j<h-22;j+=46)rect(i*55+9,740-h+j,14,23,'#7e83674f');
     }
     for(const s of [-1,1]){
       c.save();if(s===1){c.translate(768,0);c.scale(-1,1);}
       c.beginPath();c.moveTo(0,0);c.lineTo(332,0);c.quadraticCurveTo(229,360,115,514);c.lineTo(155,768);c.lineTo(0,768);c.closePath();c.clip();
       rect(0,0,340,768,win?'#cbb68fc7':'#c4bca265');
       for(let j=0;j<14;j++)line(j*27,0,56+j*5,680,17,'#3b322440');
       c.restore();
     }
     for(let i=0;i<4;i++)line(420+i*60,0,30+i*60,768,i?18:52,'#bde0df19');
     for(const x of [0,...(win?[384]:[250,512]),768]){rect(x-11,0,22,768,'#282822');rect(x-8,0,3,768,'#ac926a');}
     for(const y of [0,174,...(win?[473]:[357,535]),768]){rect(0,y-10,768,22,'#2b2825');rect(0,y-11,768,4,'#ac926a');}
     upload(kind,c.canvas);
   }
   rect(0,0,768,768,'#1d3732');
   for(let i=0;i<1900;i++)rect(rng1(-100,760),rng1(0,767),rng1(10,151),rng1(1,15),i%2?'#ffefcf06':'#15231e12');
   for(let i=1;i<8;i++){line(0,96*i,768,96*i,2,'#d1dfbd17');line(96*i,0,96*i,768,2,'#d1dfbd17');}
   text('數　學　　 比 例 尺',399,119,65,'#f4f1dc',660);
   line(80,179,668,167,4,'#eddf9b');
   text('1 : 5,000',380,293,90,'#fff1cd',618);
   text('1 cm　 =　 50 m',380,441,81,'#fff3d4',670);
   line(134,586,598,585,4,'#ede4ce');
   for(let j=0;j<=8;j++)line(134+j*58,584,134+j*58,j%2?606:633,4,'#ffe8b7');
   text('學 校　　　　 榮 町',356,683,46,'#ffd385',670);
   upload(blackboard,c.canvas);
   // Broad roll-up blinds over the ordinary office windows. The paired
   // curtains are reserved for the upper dining room in the old photograph.
   const facade=c.createLinearGradient(0,0,100,768);
   facade.addColorStop(0,'#28363b');facade.addColorStop(.53,'#43595a');facade.addColorStop(1,'#272d33');
   rect(0,0,768,768,facade);
   for(let j=0;j<14;j++){
     const h=rng1(53,199);rect(j*60,740-h,61,h,'#1c222ac2');
     if(j%3)rect(j*60+14,758-h,21,25,'#888b7474');
   }
   for(const a of [-11,123,188,462,490,564])line(a+347,0,a,768,18,'#9fbab917');
   for(const x of [0,384,768]){rect(x-12,0,24,768,'#232727');rect(x-6,0,3,768,'#96896f');}
   for(const y of [0,209,531,756]){rect(0,y-10,768,26,'#1f211f');rect(0,y-11,768,5,'#9b9077');}
   upload(81,c.canvas);
   // A different amount of blind is down in each bay.
   for(let y=12;y<349;y+=15){rect(10,y,747,14,'#847359');rect(10,y,747,3,'#b19b76');}
   rect(10,350,747,15,'#624634');line(604,8,604,434,5,'#cfb485');
   upload(82,c.canvas);
   // Bituminous road, with tileable aggregate. The coarser mottling is
   // sampled separately in world space to avoid a repeated patch.
   rect(0,0,768,768,'#766f63');
   const grit=c.getImageData(0,0,768,768);
   for(let i=0;i<grit.data.length;i+=4){
     const f=rng1(-26,25)+rng1(-21,19);
     for(let j=0;j<3;j++)grit.data[i+j]+=f;
   }
   c.putImageData(grit,0,0);
   for(let j=0;j<3200;j++)rect(rng1(0,768),rng1(0,768),rng1(2,11),rng1(1,6),j%2?'#34271c23':'#e0ccae1f');
   upload(80,c.canvas);
   function chalk(){
     rect(0,0,768,768,'#193932');
     for(let i=0;i<915;i++)rect(rng1(0,708),rng1(0,767),rng1(10,112),rng1(1,17),i%2?'#ffefcf09':'#0a251915');
     line(80,179,668,167,4,'#eddf9b');
   }
   chalk();text('英　語　　 道 案 內',388,114,64,'#e6efde',623);
   text('Turn left.',364,281,90,'#ffecd1',605);text('Go straight.',394,432,89,'#fff2c7',670);
   for(const [x,s] of [[173,-1],[579,1]]){
     line(x-s*54,658,x-s*54,549,6,'#f3cb82');line(x-s*54,549,x+s*58,549,6,'#f3cb82');
     for(let t of [-1,1])line(x+19*s,549+t*64,x+58*s,549,6,'#f3cb82');
   }
   upload(83,c.canvas);
   chalk();text('理　科　　 深　度',390,114,66,'#e6efde',623);
   text('1 m　=　100 cm',380,284,84,'#fff0c7',660);
   rect(94,503,571,180,'#729f997d');
   line(257,380,257,691,5,'#ece6b7');
   for(let j=0;j<7;j++)line(257,j*49+408,304-(j%2)*17,j*49+408,5,'#ece6b7');
   text('水　面',490,439,62,'#fcce82',249);
   upload(84,c.canvas);
   // Ribbed roller grille seen over the store's glazed entrance after hours.
   rect(0,0,768,768,'#786b5f');
   for(let y=0;y<765;y+=26){
     rect(0,y,768,15,'#62594e');rect(0,y,768,5,'#514b43');rect(0,y+17,768,3,'#b8a48e');
   }
   for(let x=0;x<768;x+=93)rect(x,0,4,768,'#2d262122');
   upload(85,c.canvas);
   // The in-game department signs combine period names with the floor plan
   // used by the story. The prints come straight from the catalogue scans.
   c.clearRect(0,0,768,768);
   if(prints)c.drawImage(prints,0,0,768,768);
   else rect(0,0,768,768,'#e6d0a0');
   upload(89,c.canvas);
   const depts=['御菓子','化粧品','靴','紳士用品','絹織物','呉服','臺灣物産','反物','洋食','食堂','玩具','時計','陶磁器','洋食器'];
   const tones=['#662b27','#713d2c','#1e404c','#28324b','#71313e','#552034','#2c534c','#1e4942','#4b3730','#5d3325','#154349','#283e45','#2d405b','#2b394e'];
   rect(0,0,768,768,'#251f16');
   for(const [i,dept] of depts.entries()){
     c.save();c.translate(i%2*384,Math.floor(i/2)*108);
     rect(0,0,384,108,tones[i]);
     for(const [a,d] of [[6,3],[12,1.4]]){
       c.lineWidth=d;c.strokeStyle='#c69757';c.strokeRect(a,a,384-a*2,108-a*2);
     }
     for(const x of [26,358]){
       c.save();c.translate(x,54);c.rotate(PI/4);rect(-6,-6,12,12,'#d3a960');c.restore();
     }
     const s=[...dept].reverse().join('　');
     text(s,193,60,61,'#31180e',284);text(s,192,57,61,'#ffe5b4',284);
     c.restore();
   }
   upload(90,c.canvas);
   const ellipse=(x,y,a,b,col,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fillStyle=col;c.fill();};
   const polygon=(xy,col)=>{
     c.fillStyle=col;c.beginPath();for(let j=0;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1]);c.closePath();c.fill();
   };
   const butter='#f4dfb4',paper='#ffe9b8',cherry='#953729',bronze='#a27443',pine='#244946';
   for(let item=0;item<3;item++){
     c.save();c.scale(.5,1);
     const g=c.createLinearGradient(0,43,0,730);
     g.addColorStop(0,'#221d1a');g.addColorStop(.34,['#764d3d','#505045','#625036'][item]);
     g.addColorStop(.83,'#38261c');g.addColorStop(1,'#1c211e');
     rect(0,0,1536,768,g);
     for(let i=0;i<52;i++)rect(i*30,0,8,598,'#19130d23');
     for(const x of [280,768,1256]){
       const halo=c.createRadialGradient(x,162,7,x,334,425);
       halo.addColorStop(0,'#fbd08058');halo.addColorStop(1,'#f2a45300');rect(x-424,0,848,740,halo);
       ellipse(x,31,76,18,'#ffebb2');
     }
     rect(0,588,1536,159,'#886448');rect(0,722,1536,14,'#d0a665');
     polygon([70,637,164,528,1372,528,1466,637],butter);
     rect(70,637,1396,37,'#322520');rect(88,639,1359,8,bronze);
     const sign=(x,y,w,label,ink=cherry)=>{
       rect(x-w/2-9,y-46,w+18,89,'#513925');rect(x-w/2-4,y-42,w+8,80,butter);rect(x-w/2,y-38,w,72,ink);
       text([...label].reverse().join(' '),x,y,52,paper,w-34);
     };
     // Three moving sightlines along the arcade. Keep the store's own
     // summer display in the centre bay with its photograph intact.
     const frame=(id,x,y,w,h,wide=false)=>{
       rect(x-w*.5-15,y-12,w+36,h+38,'#1e1515a4');
       rect(x-w*.5-14,y-14,w+28,h+28,'#ac7942');
       rect(x-w*.5-8,y-8,w+16,h+16,'#231c14');
       const dh=wide?200:360,top=wide?80:0;
       if(prints)c.drawImage(prints,(id%4)*280,Math.floor(id/4)*360+top,280,dh,x-w*.5,y,w,h);
       else rect(x-w*.5,y,w,h,'#ceb689');
     };
     if(item===1){
       frame(8,768,85,738,526,true);
       frame(3,201,172,280,360);frame(0,1335,172,280,360);
       sign(768,651,349,'菊元',pine);
     }else{
       const middle=item===0?0:3;
       frame(middle,768,66,370,476);
       frame(item===0?4:2,320,121,327,420);
       frame(item===0?7:1,1216,121,327,420);
       // Folded stock in the foreground, in the shade of the mullions.
       for(let side of [-1,1]){
         const bx=768+side*439;
         for(let j=0;j<3;j++)for(let t=0;t<3-j;t++){
           const x=bx+147*(t-(2-j)/2),y=568-j*53;
           rect(x-72,y,146,54,'#2c221b');rect(x-69,y+2,138,48,[pine,cherry,'#ad7740','#dea679'][(j+t+(side>0?1:0))%4]);
           rect(x-69,y+4,138,5,butter);rect(x+24,y+1,10,48,'#f5d6a1');
         }
       }
       sign(768,607,347,item?'洋品':'御菓子',item?pine:cherry);
     }
     for(const x of [0,761,1518]){rect(x,0,18,768,'#241f18');rect(x,0,4,768,'#dfaa60');}
     for(let j=0;j<7;j++)line(j*319,777,392+j*319,0,j%2?52:141,'#cadfde11');
     rect(0,0,1536,17,'#241e19');rect(0,744,1536,32,'#291f1a');
     c.restore();upload(86+item,c.canvas);
   }
 }
 function build(id,w,h){
   const {group,block:B,panel:P,ring,pole,quad,floor,way,fenceOut,shade,bush,tree,post,pot,lightSpots,rnd:r}=w;
   const {box,stonework,beam,arch,bench,poleLight,wire,booth,lineShops,garden,royalPalm,roof}=h;
   const plaster=[1.24,1.205,1.069],iron=0x303c3b,dark=0x38332d,cream=0xe4d2af,sill=0xc7b390,gold=0xb89254,green=0x345453;
   const slab=(x,y,z,W,H,D,t=plaster)=>B(x,y,z,W,H,D,T.ashlar,t,2.41);
   const banner=(x,y,z,W,H,k,lit=false)=>P(x,y,z,W,H,enamel,white,lit?19:0,stripe(k));
   const pave=(a,b,c,d,material=T.graniteRoad,color=[.945,.919,.864],size=3.24,y=.008)=>floor((a+b)*.5,y,(c+d)*.5,b-a,d-c,material,color,uvBox(0,0,(b-a)/size,(d-c)/size));
   function luminaire(x,y,z,business=false){
     pole(x,y-.37,z,.36,.054,T.flat,iron,6);
     ring([x,y,z],[x,y+.19,z],.118,.198,T.flat,0xffeab8,8,true);
     ring([x,y+.19,z],[x,y+.35,z],.198,.076,T.flat,0xffedc4,8,true);
     lightSpots.push({x,y:y+.14,z,business});
   }
   function frontTree(x,z,height){
     slab(x,.008,z,1.57,.134,1.42,[.66,.65,.56]);tree(x,z,height,0);
     for(let i=0;i<4;i++)bush(x+.57*cos(i*1.57),z+.41*sin(i*1.57),.68,.07);
     fenceOut(x-.57,x+.57,z-.52,z+.52);
   }
   // A long, plastered two-storey street front. Three shallow projections
   // interrupt the rhythm of the casement windows and the tiled ridge.
   function school(){
     group('幸町・校門');
     way(-17.63,17.63,23.3,27,false);
     way(-3.4,3.4,18.31,26.75,false);
     way(-16.27,16.27,22.04,23.81,false);
     pave(-28,28,23.92,41.1,T.graniteRoad,[.81,.807,.765],3.84);
     pave(-17.69,17.69,21.89,24.13,T.clayCourt,[1.13,1.049,.922],2.56,.013);
     pave(-3.38,3.38,16.24,25,T.graniteRoad,[1.05,1.022,.918],2.49,.016);
     for(const s of [-1,1]){
       for(let i=0;i<17;i++){
         const x=s*(3.76+i*1.2);
         slab(x,.014,24.28,1.182,.104,.353,[.88,.875,.84]);
         slab(x,.017,24.54,1.181,.026,.11,[.653,.621,.56]);
       }
       for(let n=0;n<4;n++){
         const x=s*(3.47+4.83*n),H=n?1.72:2.43;
         slab(x,0,23.25,n?.37:.657,H,n?.6:.714,n?[.93,.933,.853]:plaster);
         for(const [y,d,a] of [[.13,.274,.096],[H-.26,.096,.114],[H-.08,.147,.17],[H+.06,.086,.069]]){
           slab(x,y,23.25,(n?.37:.66)+a,d,(n?.6:.71)+a,[.82,.824,.784]);
         }
         if(!n){
           P(x,.487,23.623,.366,1.637,T.wood,0x574832);
           for(let j=0;j<4;j++)box(x,.76+j*.284,23.643,.205,.096,.034,0xe6d09b);
           luminaire(x,H+.36,23.25);
         }
         if(n<3){
           const mid=x+2.41*s;
           slab(mid,0,23.25,4.8,.386,.324,[.845,.82,.744]);
           for(let j=1;j<=19;j++)box(x+s*j*.239,.381,23.255,.052,1.136+(j%2?.078:0),.053,green);
           for(const y of [.516,1.388])box(mid,y,23.257,4.8,.072,.071,green);
         }
       }
       fenceOut(...(s===1?[3.23,18.4]:[-18.4,-3.23]),23.05,23.46);
       group('幸町・樹籬');
       for(let i=0;i<35;i++){
         const x=s*(3.86+i*.62);
         bush(x,22.34+r(-.22,.31),r(1.13,2.11),0,i%6?T.fern:T.flowers);
         bush(x,18.44+r(-.15,.31),r(1.24,2.46));
       }
       for(const [x,z,h] of [[6.88,20.8,4.95],[12.74,19.7,6.81],[18.56,21.4,8.03],[21.97,14.63,9.84]])tree(s*x,z,h,0);
       royalPalm(s*14.61,20.32,9.31);
       poleLight(s*7.98,24.82,true);fenceOut(s*7.98-.187,s*7.98+.187,24.61,25.06);
       frontTree(s*16.765,25.64,6.463);
       bench(s*11.45,24.36,2.67);
       fenceOut(s*11.45-1.21,s*11.45+1.21,24.01,24.55);
       P(s*5.26,.04,23.78,2.158,1.535,T.cycle,white,0,standardUV,s*.093);
       booth(s*20.46,24.63,s>0?[.723,.382,.273]:[.23,.621,.645],s>0?6:0);
       poleLight(s*16.29,40.74,true);garden(s*12.81,4.34,22.5,9.2);
     }
     group('北二中・濟南路校舍');
     // Shaded hipped wings; no monumental red masonry or European pediment.
     slab(0,-.1,11.11,46.94,7.83,9.56);
     for(let i=-11;i<=11;i++){
       let x=i*2.034;const wing=Math.abs(i)>=9,main=Math.abs(i)<2;
       const z=main?17.47:wing?16.74:15.9;
       if(Math.abs(i)===10||!i){
         slab(x,0,z-4.26,main?6.47:6.275,8.03,8.52);
         roof(x,z-4.053,main?7.914:7.773,10.15,7.891,1.84,{rank:0,hip:2.457,sweep:.036,colour:[.81,.83,.804]});
       }
       for(let l=0;l<2;l++){
         if(!l&&main)continue;
         const y=.934+l*3.61,dx=main?1.134:1.075;
         box(x,y-.073,z+.026,dx+.17,2.617,.11,0x655348);
         P(x,y,z+.09,dx,2.42,schoolPane,[.94,.965,.952],18);
         box(x,y-.116,z+.13,dx+.33,.129,.344,sill);
         box(x,y+2.43,z+.101,dx+.21,.15,.235,cream);
         for(const s of [-1,1])box(x+s*(dx/2+.061),y,z+.13,.086,2.413,.103,0x55443c);
       }
       for(const y of [0,.472,3.87,7.477])slab(x,y,z+.077,2.038,y===0?.48:.137,.226,y>.515?plaster:[.717,.721,.672]);
       if(i%3===2||i===-11)pole(x-.81,.1,z+.22,7.408,.059,T.flat,0x494840,6);
     }
     roof(0,10.62,48.4,11.93,7.57,2.23,{hip:3.469,rank:0,sweep:.056,colour:[.845,.868,.875]});
     for(const s of [-1,1])slab(s*2.75,.04,17.736,.62,3.9,.566);
     box(0,.26,17.63,4.98,3.32,.218,dark);P(0,.32,17.744,4.95,3.146,T.doors,[1.04,.835,.571],18);
     for(let j=0;j<3;j++)slab(0,.004,17.79+j*.244,5.78+.286*j,.39-j*.121,.739,[1.048,.982,.818]);
     slab(0,3.964,17.94,6.79,.24,1.57);slab(0,3.76,17.87,6.33,.205,1.343);
     banner(0,3.056,18.083,5.678,.674,0);
     for(const s of [-1,1]){post(s*2.91,.12,18.213,3.7,.127);bush(s*3.483,18.56,1.141);}
     shade(0,17.6,8,3.1,.757);
     banner(-5.759,1.361,23.33,3.89,.525,2);banner(5.81,1.361,23.33,3.89,.525,3);
   }
   function emporium(){
     group('榮町・十字路');
     way(-11.86,11.86,22.55,27.6,false);
     for(const s of [-1,1]){
       const side=(a,b)=>s>0?[a,b]:[-b,-a];
       way(...side(10.21,20.8),21.46,27.06,false);
       way(...side(6.89,11.16),20.86,23.71,false);
       way(...side(9.74,17.22),18.4,22.06,false);
     }
     pave(-29.7,29.7,3.98,43.44,80,[.813,.847,.882],5.65);
     pave(-28,28,36.89,41.75,T.graniteRoad,[.952,.91,.794],2.76,.016);
     // The front curb, iron drain covers and paving follow the shop edge.
     for(let i=-17;i<=17;i++)slab(i*1.624,.014,36.866,1.61,.087,.284,[1.053,1.037,1.013]);
     for(const [x,z] of [[-8.3,34.62],[12.26,27.26],[-20.8,29.5]]){
       pole(x,.009,z,.018,.563,T.flat,0x59554c,18);
       pole(x,.024,z,.014,.436,T.flat,0x333937,18);
       for(let n=-2;n<=2;n++)box(x+n*.148,.026,z,.061,.023,.66-Math.abs(n)*.084,0x736958);
     }
     // The angled pavement is laid out with the elevations below.
     // Flanking colonnades and laterally receding streets leave the central
     // facade in full view. Glazing, returns and rails are separate geometry.
     for(let s of [-1,1]){
       for(let j=0;j<(s<0?6:4);j++){
         const x=s*((s<0?14.53:23.82)+2.385*j),z=(s<0?12.178:6.043)-j*3.47;
         lineShops(x,z,2+j+(s>0?1:0),j===0,j===0?(s<0?7:11):-1);
         if(j===0)banner(x,3.428,z+.131,4.24,.821,s>0?8:5,true);
       }
       const shopX=s>0?25.88:-21.633,shopZ=s>0?16.741:19.764;
       lineShops(shopX,shopZ,s>0?9:6,true,s>0?12:2);
       lineShops(shopX+s*5.84,shopZ-.61,s>0?3:13,true);
       lineShops(shopX+s*11.68,shopZ-1.24,s>0?12:7);
       banner(shopX,3.437,shopZ+.206,4.442,.729,s>0?6:4,true);
       if(s<0){
         // Exposed gable at the head of the lane.
         const shop=RoofKit(w).frame(shopX+2.962,shopZ-3.784,PI/2);
         for(const k of [-1,0,1]){
           const x=k*1.877;
           shop.panel(x,4.287,.034,1.049,1.859,81,[.863,.827,.731],18);
           shop.box(x,4.158,.071,1.364,.128,.271,0xb29d82);
           shop.box(x,6.164,.082,1.264,.119,.294,cream);
         }
         shop.box(0,3.284,.044,6.5,.16,.198,0xa3876d);
         shop.post(-3.171,.015,.081,6.671,.068,0x593e2b,6);
         for(const y of [3.166,5.682])shop.box(-2.943,y,.67,.067,.061,1.34,iron);
         const board=shop.local(-2.943,.711,-PI/2);
         board.box(0,3.21,0,.981,2.391,.159,0x27180f);
         board.panel(0,3.242,.089,.913,2.329,detail,white,19,uvBox(204/768,596/768,292/768,760/768));

       }
       for(let i=0;i<2;i++){
         const x=s*(i?17.957:s>0?4.986:8.553),z=i?22.416:s>0?23.541:21.674;
         poleLight(x,z,true);
         for(let j of [-1,1]){
           beam([x,3.44,z],[x+.534*j,3.89,z],.045,iron);
           luminaire(x+.534*j,3.81,z);
         }
         fenceOut(x-.19,x+.19,z-.24,z+.24);
       }
       for(let i=0;i<2;i++){
         const x=s*(i?21.935:s>0?9.747:12.912),z=i?21.86:s>0?19.968:17.812;
         poleLight(x,z);fenceOut(x-.19,x+.19,z-.19,z+.19);
       }
       P(12.776*s,.04,19.34,2.647,1.591,T.cycle,[.968,.921,.805],0,standardUV,s*.28);
       P(s*17.681,.066,23.94,3.41,2.23,T.cab,[.911,.951,.944],0,standardUV,s*.471);
       shade(17.681*s,23.94,2.22,.875);
       booth(20.31*s,25.52,s>0?[1.051,.397,.341]:[.371,.677,.646],s>0?6:12);
       for(let j=0;j<3;j++)poleLight(s*(10.57+j*6.991),39.19,true);
       tree(s*23.92,28.68,6.62,0);tree(s*25.37,12.11,7.46,0);
     }
     // Feed the stores along their own kerbs, clear of the cut corner.
     for(const s of [-1,1])for(let j=0;j<2;j++){
       const t=a=>[s*mix(s>0?9.747:12.912,21.935,a)+j*.399,
         5.58-.209*j-1.26*a*(1-a),mix(s>0?19.968:17.812,21.86,a)];
       for(let i=0;i<9;i++)beam(t(i/9),t((i+1)/9),.013,iron,4);
     }
     // Short runs of shop houses opposite the department store. The
     // projecting upper floors shade the arcade, leaving the road open.
     group('榮町・街角');
     for(const side of [-1,1])for(let j=0;j<3;j++){
       const x=side*27.641,z=28.693+j*5.766,face=x-side*3.829,angle=-side*PI/2;
       const pale=(j+(side>0?1:0))%2===0,H=pale?7.38:8.243;
       const tone=pale?[1.068,.971,.891]:[1.045,.91,.762];
       B(x+.85*side,-.03,z,5.951,3.841,5.773,T.brick,[.96,.864,.715],2.04);
       B(x,3.16,z,7.623,H-3.16,5.777,pale?T.ashlar:T.brick,tone,1.987);
       slab(x,0,z,8.412,.16,5.798,[.678,.649,.573]);
       P(face+side*1.68,.172,z,5.44,2.916,j===0?86+(side>0?1:0):j===1?T.doors:T.herbs,white,j===0?18:0,standardUV,angle);
       slab(face,.021,z-2.675,.566,3.27,.431,tone);
       slab(face,.041,z-2.675,.711,.626,.566,[.713,.623,.574]);
       if(j===2)slab(face,.021,z+2.675,.566,3.26,.431,tone);
       for(const h of [3.286,4.334,H-.26,H+.109])slab(face,h,z,.489,.194,5.779,tone);
       for(const v of [-1,0,1]){
         const zz=z+v*1.709;
         P(face-side*.071,4.816,zz,1.115,1.978,pale?T.arch:schoolPane,[.917,.898,.817],pale?0:18,standardUV,angle);
         box(face,4.661,zz,.467,.148,1.369,sill);
         box(face,6.767,zz,.291,.161,1.38,cream);
       }
       P(face-side*.152,3.523,z,5.354,.82,enamel,white,19,stripe(side>0?[5,7,8][j]:[11,6,9][j]),angle);
       for(const s of [-1,1])slab(face,H+.31,z+s*2.263,.498,.369,.361,tone);
       slab(face,H+.301,z,.45,.537,2.573,tone);
       slab(face,H+.83,z,.565,.133,2.832,tone);
       if(!j){
         P(x,3.566,z-2.91,6.64,.941,enamel,white,19,stripe(side>0?5:11),PI);
         for(const u of [-1,0,1])P(x+u*2.022,4.877,z-2.919,1.195,1.93,81,white,18,standardUV,PI);
       }
     }
     // Local origin is the existing door. Keep the street checkpoint at
     // (0,23.36). Segment endpoints run left to right as seen from the road.
     // Each flank has two triplets. The low adjoining building on the right
     // and the return of the upper storey on the left have their own plans.
     const F=RoofKit(w).frame(0,22.015,-.101);
     const main=[[-12.46,-9.14],[-3.32,0],[3.32,0],[12.08,-8.76]];
     const annex=[main[3],[19.53,-16.21]];
     const ash=0xc9c1aa,soot=0x45463f,rail=0x353932,alloy=0x856335;
     const pearl=[.902,.929,.91],shadeTile=[.765,.842,.821],jade=0x7b8b7c;
     const tx=(a,b,c,d)=>uvBox(a/768,b/768,c/768,d/768);
     const relief=tx(2,486,105,758),nameplate=tx(119,490,754,585),roundel=tx(538,592,708,762);
     const sash=tx(3,3,765,231),awning=tx(3,242,765,471);
     function edge(p,q){
       const dx=q[0]-p[0],dz=q[1]-p[1],W=Math.hypot(dx,dz);
       return {f:F.local((p[0]+q[0])*.5,(p[1]+q[1])*.5,Math.atan2(-dz,dx)),W};
     }
     const faces=path=>path.slice(1).map((q,i)=>edge(path[i],q));
     const band=(f,W,y,h,d,col,back=.24,tex=T.flat,flag=0)=>
       f.box(0,y,(d-back)/2,W+Math.min(.8,Math.max(.025,d*.82)),h,d+back,col,tex,tex===faceTile?3.05:0,flag,true);
     const tiling=(f,x,y,z,W,H,col)=>f.panel(x,y,z,W,H,faceTile,col,0,uvBox(0,0,W/3,H/3));
     // Close all the backs, cheeks and horizontal slabs as well as the
     // street elevation, so a free camera can still pass along either wall.
     function shell(line,bottom,y,back,tone=shadeTile){
       const end=line.at(-1),start=line[0],corner=[end[0],back],other=[start[0],back];
       const trail=[...line,corner,other,start];
       for(let i=0;i<trail.length-1;i++){
         const a=trail[i],b=trail[i+1],p=v=>[v[0],y,v[1]];
         if(i<line.length-1){
           F.quad(p(a),p(b),[b[0],y,back],[a[0],y,back],T.stone,[.877,.875,.838],0,standardUV,Y);
         }else{
           const {f,W}=edge(a,b);
           tiling(f,0,bottom,0,W,y-bottom,tone);
           band(f,W,y-.188,.189,.068,ash);
         }
       }
     }
     function pier(f,x,wide,side){
       const tint=side?0xabae96:0xbab6a6;
       f.box(x,.012,-.78,wide,3.342,1.897,tint);
       for(const [y,h,lip,col] of [[.032,.55,.134,0x988f80],[.577,.085,.101,ash],[3.096,.127,.056,tint]]){
         f.box(x,y,-.757,wide+lip*2,h,1.881+lip*2,col);
       }
       for(let j=1;j<=4;j++)f.box(x,.587+j*.54,.177,wide+.021,.023,.02,0x766e66);
       const A=f.at(x,.01,0);shade(A[0],A[2],1.2,.711,.56);
     }
     function arcade(f,W,groups,corner,side){
       const space=W/groups;
       f.floor(0,.064,-.74,W+.146,2.969,T.graniteRoad,[1.048,.994,.888],uvBox(0,0,W/2.7,1.05));
       f.box(0,3.042,-.978,W+.079,.221,2.132,0x776653,T.flat,0,0,true);
       for(let k=0;k<=groups;k++){
         const exterior=k===0||k===groups;
         const wide=corner?1.04:side?.61:exterior?.88:.75;
         const x=-W/2+space*k+(exterior?(k===0?1:-1)*wide*.5:0);
         pier(f,x,wide,side);
       }
       if(corner){
         const door=0x3b332b;
         f.box(0,.067,-1.49,W,3.02,.16,0x211d1a);
         f.box(0,.069,-.94,W-1.729,.116,1.203,0x847461);
         f.box(0,.173,-1.03,W-1.917,.089,.903,0xb6a98a);
         for(const k of [-1,0,1]){
           const u=k*1.542;
           f.panel(u,.272,-1.361,1.433,2.57,81,[.73,.684,.54],38);
           for(const s of [-1,1]){
             f.box(u+s*.744,.235,-1.297,.088,2.65,.135,alloy);
             f.box(u+s*.077,1.122,-1.21,.036,.532,.063,0xe0af57);
           }
           f.box(u,.218,-1.292,.055,2.644,.097,door);
           f.box(u,.219,-1.299,1.443,.312,.121,door);
           f.box(u,2.376,-1.301,1.443,.086,.121,alloy);
         }
         for(const s of [-1,1]){
           const x=s*(W*.5-.461);
           f.box(x,2.154,.216,.252,.84,.164,rail);
           f.box(x,2.24,.315,.143,.66,.076,0xffebba,T.flat,0,19);
           for(const a of [-1,1])f.box(x+a*.091,2.222,.352,.024,.694,.041,iron);
           f.box(x,2.921,.31,.312,.084,.28,alloy);
           f.box(x,2.193,.31,.286,.064,.28,alloy);
           // The display case is mounted on the jamb, clear of the entrance.
           f.box(x,.655,.223,.718,1.356,.093,0x514431);
           f.panel(x,.728,.28,.612,1.22,89,white,18,card(s<0?0:3));
           const pos=f.at(x,2.468,.448);
           lightSpots.push({x:pos[0],y:pos[1],z:pos[2],business:true});
         }
       }else for(let k=0;k<groups;k++){
         const x=-W/2+space*(k+.5),t=f.local(x,0);
         t.box(0,.05,-1.594,space+.051,3.05,.229,0x47362d);
         t.panel(0,.358,-1.45,space-.235,2.519,86+(side?2-k:(k+1)%3),[1.14,1.084,.97],18);
         for(let h of [.291,2.88])t.box(0,h,-1.341,space-.158,.111,.245,alloy);
         t.box(0,.072,-1.203,space-.103,.256,.699,0x8a7c62);
         t.box(0,2.94,-.729,1.171,.067,.412,0xffdf90,T.flat,0,19);
       }
       band(f,W,3.179,.872,.112,side?shadeTile:pearl,.62,faceTile);
       band(f,W,3.16,.11,.175,soot);band(f,W,4.008,.127,.18,ash);
       if(corner){
         f.box(0,3.275,.141,3.027,.647,.163,0x7e6138);
         f.panel(0,3.299,.235,2.938,.579,detail,[1.051,1.066,.995],19,nameplate);
       }
     }
     function railWindow(f,x,y,width,height,mat,tone,rods=true){
       // Shadowed reveal and a continuous shallow drip ledge.
       f.box(x,y-.054,-.065,width+.121,height+.112,.134,0x3f403b);
       f.panel(x,y,.011,width,height,mat,tone,18);
       f.box(x,y-.1,.053,width+.164,.093,.242,0xb0ab9a);
       if(rods)for(let j=0;j<3;j++)f.box(x,y+.153+j*.162,.133,width+.112,.028,.036,rail);
     }
     function downpipe(f,u,y){
       f.post(u,.045,.203,y,.064,0x463b32,7);
       for(let h=.62;h<y;h+=1.45)f.post(u,h,.203,.074,.092,0x6e5741,7);
       f.post(u,y,.203,.18,.101,0x41382d,6,.182);
     }
     function lower({f,W},corner=false,side=false){
       const groups=corner?1:2,space=W/groups,H=side?10.16:13.379;
       arcade(f,W,groups,corner,side);
       tiling(f,0,4.08,-.179,W+.028,H-4.08,side?shadeTile:pearl);
       for(let i=0;i<groups;i++){
         const x=-W/2+space*(i+.5);
         const span=space-(corner?2.052:side?1.057:1.37),step=span/3;
         const width=step*(side?.582:.746);
         const col=side?0x667e6e:0x6a786f;
         // One opening in the brickwork spans all the floors of a bay.
         f.box(x,4.122,-.19,span+.153,H-4.362,.164,soot);
         for(let j=0;j<(side?2:3);j++){
           const v=4.113+3.036*j;
           for(let n=-1;n<=1;n++){
             const u=x+step*n,pane=(6*i+3*j+2*n+(corner?3:1))%9;
             railWindow(f,u,v+.257,width,side?2.068:2.057,pane===0||pane===3||pane===7?82:81,[.869,.906,.903]);
             f.box(u,v+2.388,-.056,step+.013,.645,.115,col);
             f.box(u,v+2.909,.006,step-.04,.053,.078,0x595f57);
           }
         }
         for(let n=0;n<=3;n++){
           const u=x+step*(n-1.5);
           f.box(u,4.122,-.028,step-width-.015,H-4.285,.17,side?jade:0x818e80);
         }
         f.box(x,H-.337,.027,span+.312,.142,.217,0x625f54);
       }
       for(let j=0;j<=groups;j++){
         const outer=j===0||j===groups;
         const col=corner?1.01:outer?(side?.499:.648):side?.791:1.102;
         const u=-W/2+j*space+(outer?(j===0?1:-1)*col/2:0);
         f.box(u,4.067,-.169,col+.036,H-4.019,.595,side?shadeTile:pearl,faceTile,3);
         if(!side){
           f.disc(u,H-.578,.175,.269,0x776452,4,.075);
           f.disc(u,H-.578,.198,.216,0xc2aa85,4,.045);
           f.disc(u,H-.578,.221,.128,0x7e715e,4,.035);
         }
         if(!outer)downpipe(f,u,H-.612);
       }
       band(f,W,H-.097,.161,.194,ash);
       if(side){
         band(f,W,H+.05,2.974,.043,0x829281);
         band(f,W,H+.078,.215,.311,0xe4d6b8);
         for(let k=0;k<6;k++){
           const x=(k-2.5)*(W-.937)/6;
           f.panel(x,H+.777,.058,1.016,1.655,81,[.937,.99,.962],18);
           for(let s of [-1,1])f.box(x+s*.554,H+.736,.102,.087,1.772,.125,ash);
         }
         for(let h of [.546,2.453,3.04])band(f,W,H+h,.105,h>3?.266:.117,0xd6cebb);
         return;
       }
       // Fifth-floor dining room. Fluted plaques, shorter curtains and
       // rectangular dents under the ledge are visible in the 1940 photo.
       tiling(f,0,H,-.146,W+.041,3.789,shadeTile);
       for(let k=0;k<groups;k++){
         const axis=(k+.5-groups/2)*space,step=(space-(corner?2.009:1.3))/3;
         for(let i=-1;i<=1;i++){
           const x=axis+i*step;
           railWindow(f,x,H+.285,step*.725,1.926,glass,[.87,.933,.94]);
           for(let s of [-1,1])f.box(x+s*step*.427,H+.161,-.02,step*.141,2.3,.186,0x838e82);
         }
       }
       for(let j=0;j<=groups;j++){
         const u=-W*.5+space*j+(j===0?.397:j===groups?-.397:0);
         f.box(u,H+.098,-.057,.729,2.507,.327,0xb9b7a0);
         f.panel(u,H+.309,.118,.537,2.017,detail,white,0,relief);

       }
       for(let [y,h,d,col] of [[15.833,.079,.127,0x474e49],[15.912,.102,.238,ash],
           [16.012,.704,.131,0x788375],[16.679,.165,.23,0xc1baa3],
           [16.834,.176,.395,soot],[16.997,.142,.501,0xddd6c1],[17.13,.078,.418,ash]])band(f,W,y,h,d,col);
       const teeth=Math.round(W/.366);
       for(let k=0;k<teeth;k++)f.box((k+.5-teeth/2)*W/teeth,16.701,.313,.15,.155,.223,ash);
       if(corner){
         f.disc(0,16.353,.188,.338,0x556055,24,.086);
         f.panel(0,16.026,.204,.654,.654,detail,white,0,roundel);
       }
     }
     // Intersect the two offset kerbs at the mitres of the cut corner.
     const walkway=[main[0],main[1],main[2],annex[1]];
     const margin=1.72,mitre=margin*Math.tan(PI/8);
     const curb=[[-12.46-margin*.707,-9.14+margin*.707],[-3.32-mitre,margin],
       [3.32+mitre,margin],[19.53+margin*.707,-16.21+margin*.707]];
     for(let i=0;i<3;i++){
       const {f,W}=edge(curb[i],curb[i+1]);
       const point=p=>[p[0],.047,p[1]],n=Math.ceil(W/1.224);
       F.quad(point(curb[i]),point(curb[i+1]),point(walkway[i+1]),point(walkway[i]),
         T.graniteRoad,[.939,.898,.794],0,uvBox(0,0,W/2.78,.618),Y);
       for(let k=0;k<n;k++){
         const x=W*((k+.5)/n-.5);
         f.box(x,.004,-.026,W/n-.018,.084,.169,0xbeb098);
         if(k%2)f.box(x,.048,-.353,W/n-.044,.005,.024,0x9d917f);
       }
     }
     // A small street signal, like the one beside the entrance in the
     // photograph. Leave the approach line, crossing and rickshaw route open.
     group('榮町・街燈');
     const sx=-4.023,sz=26.341,signal=RoofKit(w).frame(sx,sz,-.602);
     const warning=tx(121,597,189,760);
     signal.box(0,.025,0,.952,.387,.951,0x858072);
     signal.box(0,.398,0,.86,.069,.865,0xb2a693);
     signal.post(0,.452,0,.899,.142,iron,10,.093);
     signal.post(0,1.338,0,1.733,.067,0xc4b995,9);
     for(const h of [.536,1.227,1.369,2.888])signal.post(0,h,0,.081,.167,rail,10);
     signal.post(0,2.987,0,.481,.343,0x49443a,16,.399);
     signal.post(0,3.469,0,.933,.522,0x4a4338,20);
     for(const a of [0,PI/2,PI,PI*1.5]){
       const side=signal.local(sin(a)*.513,cos(a)*.513,a);
       side.box(0,3.527,.001,.448,.827,.055,0x312b25);
       side.panel(0,3.563,.037,.352,.743,detail,white,19,warning);
       side.disc(0,3.22,-.062,.144,0x161e1e,12,.149);
       side.disc(0,3.22,-.037,.096,0x967753,12,.039);
       side.box(0,3.348,-.012,.319,.052,.255,rail);
     }
     for(const h of [3.434,4.391])signal.post(0,h,0,.066,.553,alloy,20);
     signal.post(0,4.452,0,.133,.622,0x474735,18,.106);
     signal.post(0,4.565,0,.257,.072,alloy,9,.013);
     fenceOut(sx-.491,sx+.491,sz-.491,sz+.491);shade(sx,sz,1.051,.871,.671);
     group('菊元・隅切');
     shell(main,3.128,17.167,-18.4);
     for(let [k,m] of faces(main).entries())lower(m,k===1);
     group('榮町・東鄰');
     const [next]=faces(annex);
     lower(next,false,true);
     const af=next.f;
     af.box(0,3.138,-3.76,next.W-.06,9.99,7.057,shadeTile,faceTile,3);
     af.box(0,13.1,-3.18,next.W,.409,6.086,0x829284);
     af.box(0,13.465,-3.17,next.W+.172,.114,6.236,0xddd1b5);
     shade(0,22.263,8.789,2.92,.823);
     group('菊元・六階回廊');
     // At the left the stair bay comes right out to the building line.
     // The glazed verandah stops against it and wraps around the other way.
     const sixth=[[-12.246,-9.354],[-7.429,-4.537],[-6.821,-5.145],
         [-2.825,-1.149],[2.825,-1.149],[11.27,-9.594]];
     const seventh=[[-11.773,-9.827],[-7.696,-5.75],[-6.399,-7.047],
         [-2.058,-2.706],[2.058,-2.706],[9.658,-10.306]];
     shell(sixth,17.159,19.243,-17.3);
     shell(seventh,19.155,21.984,-16.827);
     const portico=faces(sixth),top=faces(seventh),street=faces(main);
     for(let [i,{f,W}] of portico.entries()){
       const solid=i<2,bays=[3,1,3,3,7][i];
       band(f,W,17.159,2.051,.01,solid?pearl:shadeTile);
       if(i!==1){
         const pitch=(W-(solid?.372:.054))/bays;
         for(let k=0;k<bays;k++){
           const x=(k+.5-bays/2)*pitch;
           if(solid)railWindow(f,x,17.543,pitch*.626,1.385,k===2?82:81,[.88,.895,.911],false);
           else{
             f.panel(x,17.408,.035,pitch-.039,1.43,detail,[.897,.922,.933],18,awning);
             f.box(x-.5*pitch,17.394,.072,.065,1.471,.08,rail);
           }
         }
       }
       band(f,W,17.194,.179,.153,solid?ash:soot);
       band(f,W,18.853,.233,.095,solid?ash:0x5a5340);
       band(f,W,19.095,.152,.227,0xd3ccb2);
       if(!solid){
         // Low standing-seam roof, offset from the glazing and the rail.
         const lip=.628,front=W*.5+.234,back=W*.5-.087;
         f.quad([-front,18.81,lip],[front,18.81,lip],[back,19.163,-.126],[-back,19.163,-.126],T.flat,0x5b5648);
         for(let j=0;j<=bays*2;j++){
           const u=j/bays-1;
           f.bar([u*front,18.82,lip],[u*back,19.173,-.126],.025,0x302d27,4,.025,T.flat,false);
         }
         f.box(0,18.757,lip,2*front,.093,.079,0x453c32);
       }
     }
     function balustrade(f,W,y,high,left,right){
       const n=high?Math.round(W/2.08):Math.round(W/1.64);
       const height=high?1.19:.73,offset=high?.01:.203;
       for(let j=0;j<=n;j++){
         const x=W*(j/n-.5),lamp=j===0?left:j===n?right:high&&j%3===0;
         f.box(x,y,offset,.044,height+.062,.049,iron);
         if(lamp){
           const k=high?.34:.157;
           f.post(x,y,offset,height+k,.042,iron,7);
           f.post(x,y+height+k,offset,.084,.099,alloy,7,.146);
           f.post(x,y+height+k+.082,offset,.167,.135,0xffdfab,8,.086,T.flat,true);
           f.post(x,y+height+k+.24,offset,.05,.142,rail,8,.062);
           f.post(x,y+height+k+.279,offset,.051,.046,alloy,7);
         }
       }
       for(let t of [height*.46,height])f.box(0,y+t,offset,W+.043,.041,.055,iron);
     }
     for(const [i,{f,W}] of street.entries())balustrade(f,W,17.189,false,i<2,i!==0);
     group('菊元・七階窗廊');
     for(let [i,{f,W}] of top.entries()){
       const n=[3,1,3,3,4][i],width=(W-(i===1?.163:.352))/n;
       band(f,W,19.179,2.761,.008,pearl);
       for(let k=0;k<n;k++){
         const x=(k+.5-n*.5)*width;
         const inset=i===3?.23:.133;
         f.box(x,19.623,.023,width-inset+.088,1.922,.083,0x4a453a);
         f.panel(x,19.677,.071,width-inset,1.793,detail,[.986,1.029,1.027],18,sash);
         f.box(x,19.561,.075,width-inset+.108,.099,.189,ash);
       }
       band(f,W,19.172,.122,.194,0x62675b);
       band(f,W,19.3,.207,.249,ash);
       band(f,W,21.554,.239,.098,0xd4ccb5);
       band(f,W,21.788,.095,.242,soot);
       band(f,W,21.876,.153,.307,0xe6dec7);
       // The rooftop tower rises at a break in the upper handrail.
       if(i<3)balustrade(f,W,22.023,true,i===0,i===2);
       if(i===4)balustrade(f.local(1.464,0),W-2.928,22.023,true,true,true);
     }
     // The sign projects ahead of the seventh floor. Both triangular
     // braces are behind its rim and the lamps sit below, not across it.
     group('菊元・榮字圓燈');
     const sign=F.local(0,-.628,0,20.37);
     for(let s of [-1,1]){
       const x=s*.787;
       sign.box(x,-1.612,-.717,.131,.134,1.957,alloy);
       sign.bar([x,-1.635,.126],[x*.536,-.534,-.145],.055,alloy,6);
       sign.bar([s*2.315,-1.531,-.598],[s*.698,.289,-.257],.064,alloy,5);
       sign.bar([x,-.275,-.367],[s*1.526,-1.53,-1.84],.056,soot,5);
       sign.box(x,-1.624,-1.421,.146,.565,.187,rail);
     }
     sign.box(0,-1.536,-.695,4.745,.115,.178,alloy);
     sign.disc(0,0,-.258,1.461,0x4f332b,56,.217);
     sign.disc(0,0,-.039,1.502,0x583425,56,.228);
     sign.disc(0,0,-.012,1.482,0xcc9c50,56,.039);
     sign.panel(0,-1.503,.003,3.006,3.006,marquee,[.996,.974,.859],19);
     Terrace.exterior(w,F,marquee);
     for(const s of [-1,1]){
       const [x,,z]=F.at(s*3.949,0,-.043);
       pot(x,0,z,.595,true);bush(x,z,.781,.455,T.flowers);
       fenceOut(x-.298,x+.298,z-.295,z+.304);
     }
   }
   if(id===6)school();else emporium();
 }
 return {build,paint,stripe,enamel,badge,glass,schoolPane,blackboard,dept,card,marquee};
})();
