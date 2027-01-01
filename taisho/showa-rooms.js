'use strict';
const ShowaRooms=(()=>{
 function create(key){
   const w=makeVillage(512,19360617+key.length*19,false),glass=[],clocks=[],fans=[];
   const {group,block:B,panel:P,quad:Q,floor,shade,ring,rnd:r,way,fenceOut:stop}=w;
   const cream=0xf3e3bf,pale=0xffffe2,ink=0x2d2821,iron=0x28373c,sage=0x2b5750,cherry=0x712e23,rose=0xa53527,brass=0xad773e,gold=0xe3b15d,dark=0x513423,oak=0x955b32;
   const box=(x,y,z,a,b,c,color,mat=T.flat,t=0)=>B(x,y,z,a,b,c,mat,color,t);
   const wood=(x,y,z,a,b,c,color=oak)=>box(x,y,z,a,b,c,color,T.grain,1.37);
   const rock=(x,y,z,a,b,c,color=cream)=>box(x,y,z,a,b,c,color,T.marble,2.62);
   const bar=(a,b,d,col,m=T.flat,n=8,top=d)=>ring(a,b,d,top,m,col,n,true);
   const post=(x,y,z,h,d,col,m=T.flat,n=10,top=d)=>bar([x,y,z],[x,y+h,z],d,col,m,n,top);
   const label=(x,y,z,W,H,i)=>P(x,y,z,W,H,ShowaStreets.enamel,white,19,ShowaStreets.stripe(i));
   const {glass:pane,enamel,badge,schoolPane,blackboard}=ShowaStreets;
   const circle=(x,y,z,radius,color,mat=T.flat,n=28)=>bar([x,y,z-.034],[x,y,z+.023],radius,color,mat,n);
   const paint=(x,y,z,W,H,id,col=white,mode=0)=>P(x,y,z,W,H,id,col,mode);
   function plain(x,y,z,W,H,D,c){box(x,y,z,W,H,D,c);}
   function strip(x,y,z,W,H,D,color){
     plain(x,y,z,W,H,D,color);
     plain(x,y+.064,z+.016,W-.075,.033,D,cream);
   }
   function globe(x,y,z,t,color){
     const n=7;
     for(let i=0;i<n;i++){
       const a=-PI/2+PI*i/n,b=a+PI/n;
       post(x,y+t*sin(a),z,t*(sin(b)-sin(a)),Math.max(.01,t*cos(a)),color,T.flat,14,Math.max(.01,t*cos(b)));
     }
   }
   function clock(x,y,z,s){
     circle(x,y,z,s,ink);circle(x,y,z+.048,s*.916,brass);circle(x,y,z+.091,s*.856,0xffedc9);
     for(let j=0;j<12;j++){
       const a=j*PI/6;
       bar([x+cos(a)*s*.61,y+sin(a)*s*.61,z+.132],[x+cos(a)*s*.805,y+sin(a)*s*.805,z+.132],s*.027,ink);
     }
     clocks.push([x,y,z+.139,s]);
     circle(x,y,z+.144,s*.063,cherry);
   }
   function lamp(x,z,y,art=false){
     post(x,y+.26,z,5.83-y,.036,brass);
     post(x,y+.26,z,.131,.084,ink);
     post(x,y,z,.292,.479,art?0xb78144:sage,T.flat,16,.13);
     post(x,y-.024,z,.035,.492,brass,T.flat,16);
     globe(x,y-.03,z,.183,0xfff4cc);
     if(art){
       post(x,y-.232,z,.211,.22,0xffedc6,T.flat,12,.399);
       post(x,y-.302,z,.068,.221,brass,T.flat,12,.22);
     }
   }
   function planter(x,z,s=1){
     post(x,0,z,s*.521,.268*s,0x845038,T.flat,12,.41*s);
     post(x,s*.437,z,s*.134,.433*s,0x6d3724,T.flat,12);
     post(x,s*.568,z,.013,.389*s,ink,T.flat,12);
     for(let j=0;j<8;j++){
       const a=j*2.4;
       P(x+cos(a)*s*.34,s*.51,z+sin(a)*s*.34,.787*s,(1.43-.057*j)*s,T.frond,[.81,.858,.725],F.plant,standardUV,-a,.215*s);
     }
     shade(x,z,.89*s,.67*s);
   }
   function walls(school,trim){
     const panel=school?dark:trim;
     floor(0,-.01,0,33.71,26.21,school?T.parquet:T.tessera,school?[1.035,.867,.689]:[1.141,1.011,.861],uvBox(0,0,8.671,6.73));
     box(0,0,-5.43,26,7.5,.392,school?0xebe0be:0xefd9b7,T.ashlar,3.12);
     box(0,5.86,-3.77,25.95,.319,3.295,0xebdcc3);
     wood(0,0,-5.196,25.91,1.204,.291,panel);
     for(const y of [.028,1.226,4.957,5.63]){
       wood(0,y,-5.061,25.85,.171,.263,panel);
       plain(0,y+.143,-4.998,25.843,.033,.233,brass);
     }
     for(let s of [-1,1]){
       const x=s*10.24;
       box(x,0,.27,.478,6.8,11.436,school?0xe5d4ad:0xf1d2a8,T.ashlar,2.845);
       wood(x-.22*s,.018,.38,.303,1.33,11.32,panel);
       for(let j=0;j<3;j++){
         const z=-3.19+j*3.387;
         P(x-.267*s,1.383,z,3.134,3.651,school?schoolPane:pane,[1.262,1.25,1.08],18,standardUV,-s*PI*.5);
         wood(x-.35*s,1.376,z,.404,.112,3.27,panel);
         for(let t of [-1,1])wood(x-.258*s,.06,z+t*1.626,.317,5.62,.122,panel);
       }
       shade(x-.2*s,-1.42,2.73,10.7);
     }
     for(let j=-3;j<=0;j++){
       const z=j*2.33,y=school?5.555:j===0?6.511:j===-1?6.12:5.855;
       wood(0,y,z,20.372,.37,.306,school?dark:panel);
     }
     for(let s of [-1,1])wood(s*5.07,5.561,-2.464,.358,.254,5.367,panel);
     shade(0,-5.19,19.1,2.83,.69);
     way(-8.92,8.92,-3.197,3.73,false);
     way(-2.776,2.776,3.31,4.45,false);
   }
   function classroom(){
     group('幸町教室・木造建具');
     walls(true,sage);
     for(let s of [-1,1]){
       for(let n=0;n<2;n++){
         const x=s*(4.583+4.587*n);
         wood(x,0,-4.998,.283,5.648,.285,dark);
         wood(x-.037*s,4.77,-4.897,.861,.228,.415);
       }
       wood(s*6.996,.073,-5.013,3.688,4.735,.284,dark);
       paint(s*6.996,1.134,-4.862,3.252,3.346,schoolPane,[1.58,1.48,1.286],18);
       for(let i=-1;i<=1;i++)wood(s*6.996+i*.816,.158,-4.778,.086,4.452,.116,dark);
       for(let y of [.617,1.141,2.32,3.386,4.482])wood(s*6.996,y,-4.782,3.646,.083,.127,dark);
       wood(s*6.996,1.104,-4.784,3.912,.158,.434);
       planter(s*8.76,-2.807,.954);
       lamp(s*4.932,-1.928,4.854);
       lamp(s*7.18,2.93,4.945);
     }
     group('講臺');
     wood(0,.022,-3.994,8.986,.176,2.156,dark);
     wood(0,.194,-3.973,9.108,.109,2.374,0xae7041);
     wood(0,1.359,-4.938,7.136,3.084,.409,dark);
     const subject=game.daily.schoolDays%3;
     paint(0,1.527,-4.728,6.841,2.739,[blackboard,83,84][subject],white,62);
     wood(0,1.318,-4.669,7.32,.128,.455);
     for(let i=0;i<5;i++)box(-.114+i*.276,1.452,-4.598,.203,.045,.043,i%2?cream:0xfff0ad);
     box(2.788,1.448,-4.597,.37,.11,.128,0x94421e);
     clock(-4.081,3.749,-4.709,.427);
     wood(.182,.29,-3.414,1.923,1.041,.692,0x8a4426);
     wood(.182,1.31,-3.421,2.062,.132,.853,oak);
     for(let x of [-.621,.174,.972])wood(x,.295,-3.037,.08,1.045,.101,dark);
     for(let x of [-.227,.529])wood(x,.41,-3.024,.586,.723,.061,0xae6e3a);
     shade(.192,-3.171,1.54,.72,.82);
     group('課桌');
     for(const s of [-1,1])for(const x0 of [2.49,5.276,7.954])for(const z of [-.307,1.871,4.994]){
       const x=x0*s;
       wood(x,.73,z,1.626,.094,.823,0xb77842);
       wood(x,.48,z,1.568,.267,.761,oak);
       box(x,.536,z+.384,1.332,.16,.032,0x422b23);
       for(const t of [-1,1]){
         wood(x+.674*t,.055,z,.121,.756,.18,dark);wood(x+.674*t,.016,z,.141,.097,.751);
         wood(x+.521*t,.018,z+.727,.094,.496,.116,dark);
         wood(x+.521*t,.038,z+1.074,.097,.934,.141,dark);
       }
       wood(x,.456,z+.887,1.281,.083,.528,0xa55e2e);
       wood(x,.759,z+1.114,1.27,.176,.102,oak);
       if(r(0,1)>.393){
         const off=r(-.27,.255);
         box(x+off,.829,z,.633,.051,.426,cream);
         box(x+off,.878,z,.644,.019,.428,r(0,1)>.39?0x29443f:0x93402a);
         box(x+off+.043,.898,z-.061,.292,.009,.138,0xe2d4a4);
         box(x+off-.393,.827,z,.038,.04,.448,0xe5b94b);
       }
       shade(x,z+.23,1.383,1.141,.729);
       if(z<4)stop(x-.817,x+.817,z-.414,z+1.133);
     }
     // Globe on a short cabinet; an ink-drawn map on the opposite side.
     wood(-6.164,0,-3.917,2.884,1.1,.911,dark);
     wood(-6.164,1.063,-3.918,2.973,.113,.971);
     for(let i=0;i<5;i++)wood(-7.24+.531*i,.183,-3.426,.448,.77,.093,0xa36636);
     for(let i=0;i<3;i++)box(-5.62,1.19+.092*i,-3.9,1.082,.087,.583,i===1?cherry:cream);
     post(-6.951,1.174,-3.835,.106,.358,brass);
     post(-6.951,1.268,-3.835,.247,.046,brass);
     globe(-6.951,1.975,-3.835,.501,0x4c8b98);
     for(let k=0;k<8;k++)bar([-6.951+.515*cos(k*.419+1.4),1.975+.515*sin(k*.419+1.4),-3.835],
       [-6.951+.515*cos((k+1)*.419+1.4),1.975+.515*sin((k+1)*.419+1.4),-3.835],.024,brass);
     paint(6.771,1.843,-4.597,2.16,2.54,T.kangxi,[1.061,.949,.836],62);
     for(const y of [1.757,4.421])wood(6.77,y,-4.6,2.399,.095,.131,dark);
   }
   function daylight(){
     group('sky');
     for(let i=0;i<16;i++){
       const p=(n,y)=>[96*cos(n*TAU/16),y,96*sin(n*TAU/16)];
       Q(p(i,-6),p(i+1,-6),p(i+1,72),p(i,72),T.flat,white,16);
       Q(p(i,72),p(i+1,72),[0,72,0],[0,72,0],T.flat,white,16);
     }
   }
   function pool(){
     daylight();
     group('水泳場');
     floor(0,-.095,0,80,64,T.grass,[.79,.868,.72],uvBox(0,0,14.2,12.3));
     floor(0,-.008,2.641,32.4,5.612,T.graniteRoad,[1.137,1.075,.975],uvBox(0,0,10,2));
     floor(0,-.048,-4.413,25,8.367,T.flat,white,standardUV,37);
     for(let s of [-1,1])rock(s*12.69,-.088,-4.232,.436,.235,9.232);
     for(let z of [-8.783,-.166])rock(0,-.057,z,25.62,.166,.386);
     way(-8.94,8.94,.206,3.73,false);way(-2.789,2.789,3.29,4.456,false);
     for(let j=1;j<=4;j++){
       const z=-.34-j*1.642;
       bar([-12.56,.066,z],[12.56,.066,z],.022,cream);
       for(let i=0;i<57;i++)bar([-12.52+.44*i,.075,z],[-12.27+.44*i,.075,z],.058,i%7===0?rose:cream,T.flat,6);
     }
     for(const x of [-7.941,3.137,7.935])for(let s of [-1,1]){
       const X=x+s*.455;
       post(X,.001,.378,.677,.039,iron);
       bar([X,.698,.38],[X,.79,-.111],.04,iron);
       bar([X,.79,-.111],[X,.571,-.69],.04,iron);
       post(X,-.068,-.69,.679,.045,iron);
     }
     group('水泳部・後舍');
     for(let i=-8;i<=8;i++){
       const x=i*2.44;
       box(x,-.13,-14.644,2.457,4.19,5.081,0xdccea9,T.ashlar,1.73);
       wood(x,.044,-12.014,2.462,.826,.226,dark);
       paint(x,.934,-12,2.039,2.503,schoolPane,white,18);
       wood(x-1.18,.026,-11.973,.16,3.795,.167,dark);
       w.bush(x,-10.63,r(.86,1.767),0,i%2?T.fern:T.flowers);
       if(i%2===0)w.tree(x,-16.277,r(7,13.71),0);
     }
     roofBlock(0,4.02,-14.654,43.223,6.538,1.546);
     for(let s of [-1,1]){
       w.tree(8.462*s,-9.938,7.34,0);w.tree(14.65*s,-3.12,9.374,0);
       for(let j=0;j<=2;j++)wood(s*(6.63+j*1.481),0,5.479,1.396,.427,.867,0x76412a);
     }
     bar([-12.089,4.658,-7.93],[12.089,4.658,-7.93],.021,dark);
     for(let i=0;i<25;i++){
       const x=-11.83+.957*i;
       Q([x-.057,4.117,-7.93],[x+.067,4.117,-7.93],[x+.452,4.655,-7.93],[x-.443,4.655,-7.93],T.flat,[cream,rose,0x1e5465,gold][i%4],F.banner);
     }
     label(0,3.02,-11.281,4.866,.931,2);
   }
   function roofBlock(x,y,z,W,D,h){
     const l=x-W/2,r=x+W/2;
     for(const s of [-1,1]){
       const p=z+s*D/2;
       Q([l,y,p],[r,y,p],[r-D*.34,y+h,z],[l+D*.34,y+h,z],T.panTile,[.727,.815,.849],0,uvBox(0,0,W/2.47,D/5.27));
       const side=x+s*W/2;
       Q([side,y,z-D/2],[side,y,z+D/2],[side-s*.34*D,y+h,z],[side-s*.34*D,y+h,z],T.panTile,[.76,.753,.736],0,uvBox(0,0,D/2.8,D/5.27));
     }
     box(x,y+h,z,W-D*.62,.183,.194,0x424440);
   }
   const fabrics=[0xb73830,0xe9b054,0x41645c,0x363656,0xd68061,0x743038,0xf3d09a,0x278987];
   function patterned(x,y,z,length,height,depth,c){
     plain(x,y,z,length,height,depth,c);
     for(const t of [-1,1])plain(x+t*length*.335,y+.008,z+depth*.5,.032,height-.012,.028,0xf4ca83);
   }
   const stockPhoto=(id,x,y,z,W,H,wide=false)=>{
     // A narrow mount keeps the edges clear of the cabinet and the glass.
     wood(x,y-.058,z-.076,W+.151,H+.116,.094,dark);
     plain(x,y-.031,z-.027,W+.079,H+.061,.025,gold);
     P(x,y,z,W,H,89,[.83,.824,.796],19,ShowaStreets.card(id,wide));
   };
   function merchandise(i,x,y,z,n){
     const c=fabrics[(n+i)%fabrics.length],col=[0x2f2b26,0x744736,0x392627][n%3];
     if(i===0){
       if(x<0){
         const k=n%3;
         for(let j=0;j<=k;j++){
           const a=y+.131*j;
           plain(x,a,z,.52,.131,.332,j%2?cherry:c);
           plain(x,a+.096,z,.524,.024,.344,cream);
           plain(x-.089,a,z+.171,.054,.128,.016,0xf1ce84);
         }
       }else if(n%3){
         post(x,y,z,.051,.202,brass,T.flat,12,.208);
         post(x,y+.049,z,.145,.209,n%2?cream:0xd67f69,T.flat,12);
         post(x,y+.193,z,.026,.221,gold,T.flat,12);
         post(x,y+.217,z,.071,.219,c,T.flat,12,.175);
         post(x,y+.285,z,.014,.106,cream);
       }else{
         post(x,y,z,.364,.126,0xb8ae8c,T.flat,8);
         post(x,y+.082,z,.16,.129,cream,T.flat,8);
         post(x,y+.361,z,.078,.132,0xf5d79e,T.flat,8,.048);
         post(x,y+.434,z,.075,.07,brass,T.flat,8);
       }
     }else if(i===1){
       if(x>0){
         // Tie folded into a card with its blue spots facing the aisle.
         box(x,y,z,.283,.47,.062,0xdecaa0);
         plain(x,y+.031,z+.049,.14,.426,.047,n%3?0x252832:cherry);
         for(let j=0;j<3;j++)plain(x+(j%2-.5)*.047,y+.116*j+.094,z+.076,.024,.023,.01,0x84bfea);
       }else for(const d of [-1,1]){
         const a=x+.141*d;
         plain(a,y,z,.236,.057,.456,0x241c17);
         plain(a,y+.057,z-.066,.216,.153,.304,col);
         post(a,y+.056,z+.139,.107,.116,col,T.flat,10,.102);
         box(a,y+.201,z-.144,.172,.032,.137,0x291b14);
         for(let j=0;j<2;j++)box(a,y+.118+.038*j,z+.092,.147,.019,.026,0xc19c68);
       }
     }else if(i===2||i===3){
       if(i===3&&x<0){
         const straw=[0xecd199,0xf1dfab,0xd6ae72,0xe8c085][n%4];
         post(x,y,z,.081,.143,oak,T.flat,9,.078);
         post(x,y+.069,z,.052,n%3?.316:.277,straw,T.flat,16,.235);
         post(x,y+.12,z,.178,.199,straw,T.flat,14,.157);
         post(x,y+.128,z,.056,.201,n%3?0x373331:cherry,T.flat,14,.186);
         post(x,y+.298,z,.017,.142,0xc49e67,T.flat,14,.119);
       }else if(i===3&&n%2===0){
         bar([x,y+.166,z-.27],[x,y+.166,z+.305],.162,c,T.flat,12);
         circle(x,y+.165,z+.31,.072,gold,T.flat,10);
         circle(x,y+.165,z+.344,.039,dark,T.flat,9);
       }else{
         for(let j=0;j<2+n%3;j++)patterned(x,y+j*.081,z,.57,.081,.331,fabrics[(n+j)%8]);
       }
     }else if(i===4){
       post(x,y,z,.06,.225,cream,T.flat,18,.304);
       post(x,y+.059,z,.018,.301,0xf9f3df,T.flat,18);
       post(x,y+.077,z,.023,.242,n%2?0xa56132:0xc5833f,T.flat,15);
       post(x-.091,y+.091,z,.083,.131,0xfff4df,T.flat,12,.103);
       if(n%2)for(let j=-1;j<=1;j++)plain(x+.084,y+.099,z+.089*j,.172,.052,.074,0x873d1f);
       else post(x+.138,y+.096,z+.105,.034,.051,rose,T.flat,9);
       bar([x+.329,y+.011,z-.14],[x+.33,y+.011,z+.209],.018,brass,T.flat,6);
       post(x+.329,y+.01,z+.179,.012,.061,brass,T.flat,7);
     }else if(i===5){
       if(x<0){
         for(let j=0;j<1+n%2;j++){
           plain(x,y+.076*j,z,.553,.074,.298,j%2?c:cherry);
           plain(x,y+.076*j+.058,z,.564,.017,.303,0xeed7ab);
         }
         floor(x,y+.077*(1+n%2),z,.553,.294,89,white,ShowaStreets.card(9,true));
       }else{
         plain(x,y,z,.36,.35,.197,n%2?dark:0x415147);
         circle(x,y+.195,z+.117,.142,brass,T.flat,14);
         circle(x,y+.195,z+.16,.118,cream,T.flat,14);
         bar([x,y+.203,z+.197],[x+.077,y+.253,z+.197],.019,ink);
         bar([x,y+.203,z+.197],[x-.053,y+.143,z+.197],.016,ink);
       }
     }else if(x<0){
       for(let j=0;j<(n%2?1:3);j++){
         const t=y+j*.076;
         post(x,t,z,.146,.117,0xfff4d7,T.flat,12,.241);
         post(x,t+.137,z,.031,.242,n%4?0x193f67:rose,T.flat,12);
         post(x,t+.167,z,.015,.226,cream,T.flat,12);
       }
     }else{
       post(x,y,z,.036,.147,cream,T.flat,14,.267);
       post(x,y+.034,z,.017,.266,0xfcedc0,T.flat,14);
       post(x,y+.047,z,.185,.086,0xfaf2d5,T.flat,12,.162);
       post(x,y+.228,z,.018,.162,n%2?brass:0x406063,T.flat,12);
       circle(x+.162,y+.158,z,.073,cream,T.flat,10);
       circle(x+.168,y+.159,z+.021,.043,0x947456,T.flat,10);
     }
   }
   function glassCase(x,z,i,n){
     wood(x,0,z,4.316,.589,1.157,0x663620);
     for(let col=-2;col<=2;col++){
       const a=x+col*.831;
       wood(a,.105,z+.606,.765,.361,.058,oak);box(a,.281,z+.655,.135,.038,.066,brass);
       merchandise(i,a,.633,z+.158,n+col+2);
       if(i===2||i===6||i===5&&a>0)merchandise(i,a+.16,.633,z-.267,n+col+3);
     }
     for(let y of [.534,1.179]){
       wood(x,y,z,4.406,.091,1.223,oak);
       box(x,y+.064,z+.614,4.405,.037,.039,gold);
     }
     for(let j=-2;j<=2;j+=2)post(x+j*1.056,.613,z+.567,.651,.036,brass);
     glass.push([x,z+.619,4.21,.623,1.184]);
     shade(x,z,3.12,1.266);
     stop(x-2.15,x+2.15,z-.582,z+.606);
   }
   function shelf(x,z,i){
     const back=0x46241b;
     wood(x,0,z,5.85,3.76,.395,back);
     for(let j of [-1,0,1]){
       wood(x+j*2.907,0,z+.312,.124,3.812,.538,oak);
       box(x+j*2.907,.12,z+.599,.064,3.61,.044,brass);
     }
     wood(x,.022,z+.263,5.88,.784,.762,oak);
     const flank=Math.sign(x);
     const banner=[[4,1],[2,-1],[3,0],[10,3],[-1,-1],[9,-1],[-1,7]][i][x>0?1:0];
     const clocksHere=i===5&&x>0;
     for(let t=0;t<=4;t++){
       if(clocksHere&&t>1&&t<4)continue;
       wood(x,.762+t*.744,z+.371,5.925,.122,.719,t%2?dark:oak);
       plain(x,.837+t*.744,z+.728,5.88,.025,.019,brass);
     }
     if(clocksHere){
       for(let r=0;r<2;r++)for(let j=-2;j<=2;j++){
         const size=.29+((j+2+r)%3)*.042;
         const a=x+1.064*j,b=2.08+r*1.09+sin(j*3.6+r)*.095;
         if((j+r)%2===0){
           wood(a,b-.46,z+.381,.836,.929,.37,0x613823);
           plain(a,b-.414,z+.577,.748,.838,.049,brass);
         }
         clock(a,b,z+.631,size);
       }
     }
     for(let n=0;n<8;n++)for(let t=0;t<4;t++){
       const a=x+(n-3.5)*.689,y=.882+t*.744;
       if(clocksHere&&t>0)continue;
       if(banner>=0&&t>0&&(x>0?n>=5:n<=2))continue;
       if(i===2||i===3&&x>0||i===1&&x>0){
         if(t===1)continue;
         if(!t&&(banner<0||(x>0?n<5:n>2))){
           const c=fabrics[(n+Math.round(x+20))%8];
           if(i===1){
             const suit=n%2?0x48433f:0x253448;
             plain(a,y+.024,z+.608,.56,1.2,.193,suit);
             plain(a,y+.55,z+.709,.193,.675,.073,0xf6e7c1);
             plain(a,y+.365,z+.774,.093,.798,.056,n%3?0x263439:rose);
             for(let u=0;u<4;u++)plain(a-.019+.035*(u%2),y+.468+.172*u,z+.804,.026,.029,.01,0xa2cbdd);
           }else{
             patterned(a,y,z+.667,.527,1.236,.161,c);
             for(let u=0;u<4;u++)circle(a+.081*sin(2.317*u),y+.16+.28*u,z+.777,.047,cream,T.flat,5);
           }
         }else merchandise(i,a,y,z+.48,n+t);
       }else if(i===3&&x<0&&(t===3||t===1&&n%2===0)){
         const lid=t===3?0x845736:0x36594f;
         post(a,y,z+.462,.337,.293,n%2?0xb38a5d:0xcea775,T.flat,12);
         post(a,y+.327,z+.462,.075,.31,lid,T.flat,12);
         plain(a,y+.08,z+.761,.173,.137,.017,cream);
       }else if(i===5&&x<0&&t>0){
         if(t===3||n%2===0){
           for(let j=0;j<3;j++){
             const c=fabrics[(n+t+j)%8],b=a+(j-1)*.175;
             plain(b,y,z+.547,.143,.39+.064*j,.277,c);
             plain(b,y+.073,z+.701,.132,.058,.029,gold);
             plain(b,y+.294+.064*j,z+.701,.113,.018,.022,cream);
           }
         }else stockPhoto(9,a,y+.048,z+.774,.571,.426,true);
       }else merchandise(i,a,y,z+.493,n+t);
     }
     if(banner>=0){
       const wide=banner===9||banner===10;
       stockPhoto(banner,x+flank*1.779,wide?1.908:1.637,z+.861,wide?1.979:1.574,wide?1.462:2.025,wide);
     }
     shade(x,z+.32,3.8,1.48);
   }
   function liftDoors(x,y,z,i){
     // Brass lattice collapsible gate, glazed floor dial and landing buttons.
     rock(x,y,z,3.92,4.602,.396,0xcbab81);
     wood(x,y+.034,z+.22,3.022,3.893,.241,dark);
     plain(x,y+.061,z+.37,2.716,3.44,.076,0x1c2023);
     for(let s of [-1,1]){
       const a=x+s*1.723;
       for(let j=-1;j<=1;j++)plain(a+j*.068,y+.517,z+.276,.045,3.381,.073,brass);
       for(const h of [.044,.41,3.543,3.91,4.18])rock(a,y+h,z+.156,.58,.131,.618);
     }
     for(let n=-4;n<=4;n++){
       const a=x+n*.29;
       plain(a,y+.134,z+.492,.037,3.257,.037,gold);
       for(let t=0;t<4;t++)if(n!==4){
         const Y=y+.135+t*.797;
         bar([a,Y,z+.491],[a+.29,Y+.778,z+.491],.022,brass);
         bar([a+.29,Y,z+.487],[a,Y+.778,z+.487],.022,brass);
       }
     }
     for(let n of [-1,1])plain(x+n*.089,y+.925,z+.537,.046,.624,.052,cream);
     label(x,y+3.476,z+.46,2.816,.471,10);
     for(let j=0;j<8;j++){
       const a=x+(j-3.5)*.292;
       circle(a,y+4.226,z+.267,.111,j===i?0xffe09c:ink,T.flat,12);
     }
     for(let h of [1.07,1.33])circle(x+1.713,h,z+.392,.076,0xffdd80,T.flat,10);
     rock(x,0,z+.625,3.572,.073,1.206,0xd4b580);
   }
   // White stone tops, upholstered high backs, fluted wainscot and globes.
   // See the period dining room print and the 1934 Taiwan Fujinkai account.
   function table(x,z,turn,n){
     shade(x,z,1.52,1.461);
     post(x,0,z,.112,.396,iron,T.flat,12,.294);
     post(x,.097,z,.681,.113,dark);
     post(x,.679,z,.116,.302,brass,T.flat,10,.411);
     wood(x,.767,z,1.881,.101,1.239,0x4b3326);
     rock(x,.853,z,1.941,.073,1.266,0xf8f2df);
     merchandise(4,x-.514,.931,z+.077,n);merchandise(4,x+.363,.931,z+.071,n+1);
     for(let j=0;j<2;j++){
       post(x-.134+j*.233,.927,z-.378,.23,.083,0xd6d4c3,T.flat,10,.101);
       post(x-.134+j*.233,1.151,z-.378,.018,.102,0xd6a572,T.flat,10);
     }
     for(const s of [-1,1]){
       const a=x+s*(turn?1.073:0),b=z+s*(turn?0:.98),back=a+(turn?s*.282:0);
       for(const j of [-1,1])for(const k of [-1,1])wood(a+j*.244,0,b+k*.272,.07,.563,.074,dark);
       wood(a,.483,b,.636,.102,.714,dark);
       plain(a,.574,b,.629,.058,.687,0xdbc4a1);
       wood(back,.534,b,.116,.872,.764,dark);
       plain(back,.709,b,.14,.694,.688,0xede0c3);
       wood(back,1.398,b,.117,.063,.785,dark);
     }
     stop(x-(turn?1.4:.97),x+(turn?1.4:.97),z-(turn?.951:1.341),z+(turn?.951:1.341));
   }
   function ceilingLight(x,z,y){
     post(x,y,z,5.962-y,.027,iron);
     post(x,y+.194,z,.114,.183,brass,T.flat,12,.076);
     globe(x,y,z,.248,0xfff6d7);
   }
   function fan(x,z){
     post(x,0,z,.102,.331,iron,T.flat,14,.253);
     post(x,.092,z,1.588,.047,sage);
     post(x,1.383,z,.247,.084,iron);
     const y=1.932,t=.463;
     circle(x,y,z-.215,.183,sage,T.flat,14);
     const at=(a,d,k)=>[x+cos(a)*d,y+sin(a)*d,z+k];
     for(let j=0;j<16;j++){
       const a=j*TAU/16,b=(j+1)*TAU/16;
       bar(at(a,t,.052),at(b,t,.052),.019,sage,T.flat,5);
       if(j%2===0)bar(at(a,t,.052),at(a,.063,.132),.009,brass,T.flat,5);
     }
     circle(x,y,z+.119,.094,sage,T.flat,11);
     fans.push([x,y,z,t]);
   }
   function restaurantBay(x,s){
     paint(x,1.312,-4.947,5.902,3.409,pane,[1.63,1.62,1.511],18);
     for(let j=-3;j<=3;j++)wood(x+j*.938,1.302,-4.848,.079,3.412,.134,0x643d2e);
     for(let y of [1.297,3.462,4.667])wood(x,y,-4.812,5.889,.077,.167,cherry);
     for(let j=-1;j<=1;j+=2){
       const a=x+j*2.673;
       for(let t=-2;t<=2;t++)plain(a+.116*t,1.273,-4.667,.124,3.45,.107,t%2?0xf2deb7:0xbfa581);
     }
     stockPhoto(s===1?7:5,x+s*1.776,1.647,-4.457,1.241,1.59);
     wood(x,.044,-4.327,5.796,.916,.786,dark);
     rock(x,.965,-4.334,5.854,.074,.83,0xf9f2e3);
     for(let j=-3;j<=3;j++)for(let h=0;h<3;h++){
       const u=x+j*.447;
       post(u,1.048+h*.048,-4.353,.04,.189,cream,T.flat,10,.24);
     }
     fan(x-s*2.227,-3.819);
     for(const a of [x-2.332,x+2.332])ceilingLight(a,-2.886,4.691);
   }
   function shop(i){
     group('菊元・賣場');
     const trim=[0x842f33,0x28374c,0x833d51,0x245955,0x643226,0x2d5559,0x2e436a][i];
     walls(false,trim);
     if(i===4){
       for(const s of [-1,1]){
         plain(s*5.061,5.537,-2.42,.416,.323,5.82,0xf3e2c1);
         for(const x of [2.639,9.332])plain(s*x,5.29,-3.651,1.322,.374,1.077,0xeee1c8);
       }
       plain(0,5.733,-4.697,21,.286,.615,0xefe2c6);
     }
     floor(0,.004,.216,3.376,9.834,T.grain,trim,uvBox(0,0,2,4.82));
     for(let s of [-1,1])for(let d of [1.478,1.592])box(s*d,.01,.163,d===1.478?.037:.073,.014,9.702,gold);
     liftDoors(0,0,-4.81,i);
     for(let s of [-1,1]){
       const x=s*5.992;
       group('菊元・陳列櫃');
       if(i===4)restaurantBay(x,s);else shelf(x,-4.74,i);
       P(x,3.943,-4.061,4.233,.874,90,white,19,ShowaStreets.dept(i*2+Number(s>0)));
       planter(s*8.89,-2.881,.91);
       for(const t of [-1,1]){
         const a=x+t*3.343;
         rock(a,0,-3.834,.689,5.853,.677,i===4?0xf6e5cf:0xe8c398);
         for(const y of [.03,.25,4.256,4.582,5.11])rock(a,y,-3.834,.854,.152,.867,i===4?0xe4cfb1:0xbb8551);
         if(i===4){
           wood(a,.023,-3.833,.807,2.139,.823,0x583a2d);
           for(let j=-3;j<=3;j++)wood(a+j*.108,.088,-3.392,.071,2.063,.033,0x996b43);
           wood(a,2.091,-3.838,.921,.122,.906,oak);
           plain(a,2.201,-3.838,.92,.021,.907,brass);
         }else for(let j=-1;j<=1;j++)plain(a+j*.131,.992,-3.472,.059,3.256,.072,0xe3d2a0);
       }
       if(i===4){
         table(s*5.761,-2.054,true,3);table(s*6.932,2.491,true,2);
       }else{
         glassCase(x,-2.028,i,s>0?5:3);
         glassCase(x,4.862,i,s>0?2:1);
       }
       if(i===4){
         ceilingLight(s*3.051,-.467,4.398);ceilingLight(s*8.116,2.614,4.261);
       }else{
         lamp(s*2.994,-.467,4.62,true);
         lamp(s*8.116,2.614,4.397,true);
       }
       plain(x,5.166,-4.404,6.012,.314,.278,trim);
       for(let j=-3;j<=3;j++)plain(x+.789*j,5.179,-4.247,.145,.277,.023,brass);
     }
     for(let j=-1;j<=1;j++)strip(0,5.217+j*.112,-4.481,4.9-j*.276,.111,.377,trim);
     paint(0,4.39,-4.129,.926,.926,badge,white,19);
     // A different floor mark in brass inlaid into the centre runner.
     for(const s of [-1,1])for(let j=0;j<=i;j++)box(s*1.297,.029,j*.265-.632,.094,.015,.116,brass);
   }
   const kit=key==='kRoof'?RoofKit(w):null;
   function roof(){RoofCity.build(kit);Terrace.build(kit);}
   if(key==='classroom')classroom();
   else if(key==='pool')pool();
   else if(key==='kRoof')roof();
   else shop(Visits.floors.indexOf(key));
   return {interior:true,terrace:!!kit,lamps:kit?.lamps,parts:kit?kit.finish():spatialBatches(w.parts),soil:w.soil(),glass,clocks,fans,paths:createPaths(w,true,true)};
 }
 return {create};
})();
