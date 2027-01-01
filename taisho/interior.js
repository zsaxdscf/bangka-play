'use strict';
// Cutaway sets use real depth, with a separate mesh for the upward view.
// Distances are in the same metres as the outdoor walking grid.
const InteriorSets=(()=>{
 const cream=0xf1dec2,whiteStone=0xfff4dc,ochre=0xb88d5b,gold=0xd5a75d,brass=0xa67538,
   cherry=0x763f2c,oak=0x8d5130,umber=0x4b291d,ink=0x312321,jade=0x17433e,green=0x236156;
 function create(key,detail=null,work=0){
   if(!detail&&Visits.has(key))return ShowaRooms.create(key);
   const w=makeVillage(detail?144:512,73107,false),{group,block:B,quad:Q,panel:P,ring,floor,shade,rnd:r,way,fenceOut:stop}=w;
   const box=(x,y,z,a,b,c,col,id=T.flat,t=0)=>B(x,y,z,a,b,c,id,col,t);
   const rock=(x,y,z,a,b,c,col=cream)=>box(x,y,z,a,b,c,col,T.marble,2.31);
   const wood=(x,y,z,a,b,c,col=oak)=>box(x,y,z,a,b,c,col,T.grain,1.77);
   const rod=(a,b,d,c,m=T.flat,n=7,d2=d)=>ring(a,b,d,d2,m,c,n,true);
   const post=(x,y,z,h,d,col,m=T.flat,n=9,d2=d)=>rod([x,y,z],[x,y+h,z],d,col,m,n,d2);
   const mesh=(x,y,z,b,h,col,m=T.flat)=>P(x,y,z,b,h,m,col);
   const visiting=key!=='dome'&&!detail,glass=[];
   function panel(x,y,z,b,h,c,id,uv=standardUV,mode=0){P(x,y,z,b,h,id,c,mode,uv);}
   function arch(x,y,z,b,h,thick,c,back=false){
     const pt=(i,k)=>[x+cos(i*PI/32)*(b*.5+k),y+sin(i*PI/32)*(h+k),z];
     for(let i=0;i<32;i++){
       const a=pt(i,0),d=pt(i,thick),e=pt(i+1,0),b=pt(i+1,thick);
       Q(a,d,b,e,T.marble,c,0,standardUV,Z);
       if(back)Q(e,b,[b[0],b[1],z-.32],[e[0],e[1],z-.32],T.marble,ochre);
     }
   }
   function emblem(x,y,z,id,span,h){
     wood(x,y-.069,z-.056,span+.163,h+.127,.165,umber);
     box(x,y-.042,z+.019,span+.109,h+.077,.063,brass);
     panel(x,y,z+.06,span,h,white,T.legend,Finishes.sign(id),62);
   }
   function sash(x,y,z,width,height,rounded=true){
     const a=width/2;
     wood(x,y-.13,z-.09,width+.267,height+.28,.21,umber);
     panel(x,y,z+.031,width,height,white,T.highWindow);
     for(let s of [-1,1]){
       wood(x+s*a,y-.08,z+.105,.103,height+.134,.24,cherry);
       rock(x+s*(a+.183),y-.12,z+.129,.19,height+.194,.29,cream);
     }
     rock(x,y-.143,z+.24,width+.73,.138,.66,whiteStone);
     if(rounded){
       arch(x,y+height*.752,z+.22,width,height*.247,.117,ochre);
       arch(x,y+height*.752,z+.25,width+.231,height*.247+.112,.119,whiteStone);
     }
   }
   function baluster(x,y,z,scale=1){
     for(const [v,t,a,b,c] of [[0,.112,.09,.083,cream],[.107,.227,.068,.104,whiteStone],[.213,.32,.105,.052,cream],[.31,.56,.057,.042,cream],[.55,.677,.043,.09,whiteStone],[.674,.75,.098,.092,cream]]){
       post(x,y+v*scale,z,(t-v)*scale,a*scale,c,T.marble,7,b*scale);
     }
   }
   function rail(a,b,n,high=1){
     const at=(p,y)=>add(p,[0,y*high,0]);
     rod(at(a,.081),at(b,.081),.127*high,ochre,T.marble,6);
     for(let i=0;i<=n;i++)baluster(...at(blend(a,b,i/n),.113),high);
     for(const [y,d,c] of [[.83,.102,cream],[.935,.083,ochre],[.996,.052,brass]])rod(at(a,y),at(b,y),d*high,c,T.marble,8);
   }
   function stairRail(a,b,returning=false){
     const at=(t,h)=>add(blend(a,b,t),[0,h,0]);
     const body=returning?umber:0x936444,cap=returning?cherry:0xeacdae,id=returning?T.grain:T.marble;
     rod(at(0,.05),at(1,.05),.126,body,id);
     rod(at(0,.896),at(1,.896),.105,body,id);
     rod(at(0,.96),at(1,.96),.086,cap,id);
     if(!returning)Q(at(0,.061),at(1,.061),at(1,.901),at(0,.901),T.brasswork,white,60,uvBox(0,0,6,1));
     for(let j=0;j<=12;j++){
       const t=j/12;
       if(!returning&&j%4)continue;
       const rad=j%4?.041:.072;
       rod(at(t,.063),at(t,.913),rad,body,id,8);
       for(let h of [.25,.704])rod(at(t,h),at(t,h+.084),rad*1.32,returning?oak:gold);
     }
   }
   function globe(x,y,z,k=.23){
     let p=[x,y-k,z],rad=0;
     for(let i=1;i<=8;i++){
       const a=PI*i/8,q=[x,y-cos(a)*k,z];
       ring(p,q,rad,sin(a)*k,T.flat,[1.62,1.31,.814],12);p=q;rad=sin(a)*k;
     }
   }
   function lantern(x,y,z){
     for(const [off,ht,r,c] of [[0,.12,.34,brass],[.12,.097,.219,ochre],[.211,.518,.081,brass],[.691,.11,.138,gold],[.78,.128,.228,brass]])post(x,y+off,z,ht,r,c);
     globe(x,y+1.149,z,.329);
     post(x,y+1.433,z,.115,.106,gold);
   }
   function column(x,z,h=5.63,fluted=false,y=0,R=.426){
     const stone=fluted?0xfff3d9:0xa06050;
     rock(x,y,z,2.68*R,.386,2.68*R,fluted?ochre:0x806352);
     for(const [t,h,sz,col] of [[.04,.167,1.58,ochre],[.351,.138,1.384,cream],[.476,.094,1.256,ochre],[.562,.148,1.102,whiteStone]]){
       post(x,y+t,z,h,R*sz,col,T.marble,16);
     }
     post(x,y+.68,z,h-1.66,R,stone,T.marble,24,R*.864);
     if(fluted)for(let i=0;i<19;i++){
       const a=TAU*i/19;
       rod([x+R*cos(a),y+.661,z+R*sin(a)],[x+R*.86*cos(a),y+h-.943,z+R*.86*sin(a)],.024,0xe0bf8b,T.marble,5);
     }
     for(const [v,d,b,c] of [[1.03,.083,1.024,gold],[.941,.33,1.017,whiteStone],[.714,.221,1.171,cream],[.575,.149,1.28,ochre],[.447,.112,1.389,whiteStone]]){
       post(x,y+h-v,z,d,R*b,c,T.marble,14,R*(b+.144));
     }
     for(let i=0;i<12;i++){
       const a=TAU*i/12;
       rod([x+.941*R*cos(a),y+h-.98,z+.941*R*sin(a)],[x+1.436*R*cos(a),y+h-.489,z+1.436*R*sin(a)],.031,cream,T.marble,6,.097);
     }
     rock(x,y+h-.352,z,R*3,.205,R*3,cream);
     rock(x,y+h-.166,z,R*3.34,.166,R*3.34,whiteStone);
     shade(x,z,1.41,1.07,.89);
   }
   // Each leaf is a bent, folded pair of ribbons. Back-lit fronds frame the entrances.
   function planter(x,z,k,y=0){
     post(x,y,z,.6*k,.33*k,0x964c30,T.marble,14,.52*k);
     post(x,y+.532*k,z,.13*k,.569*k,0x813821,T.marble,14);
     post(x,y+.673*k,z,.025*k,.485*k,0x281b18);
     for(let i=0;i<19;i++){
       const a=i*2.39996,h=r(.77,1.953),b=r(.454,1.34),u=[cos(a),0,sin(a)],v=[-sin(a),0,cos(a)];
       const point=(t,j)=>add([x,y+k*(.584+h*t+b*.41*sin(PI*t)),z],add(mul(u,k*t*b),mul(v,k*j*.14*sin(PI*t))));
       const end=(t,j)=>sub(point(t,j),[0,.107*k*sin(t*PI),0]);
       for(let j of [-1,1])for(let n=0;n<5;n++){
         const t=n*.2,t1=(n+1)*.2;
         Q(point(t,0),point(t1,0),end(t1,j),end(t,j),T.flat,tint(i%3?0x466b33:0x879437,j===1?.78:1.21));
       }
     }
     shade(x,z,k*1.11,.83*k,.86);
   }
   function rug(x,y,z,width,len){
     floor(x,y,z,width,len,T.grain,0x793326,uvBox(0,0,1,3));
     for(let d of [-1,1])for(let k=0;k<2;k++)
       floor(x+d*(width/2-.124-k*.092),y+.004,z,k?.025:.061,len,T.flat,0xdabe79);
   }
   function stoneFloor(upper){
     if(!upper)floor(0,0,0,54,36,T.tessera,white,uvBox(0,0,10.8,7.2));
     else{
       // Break the floor mesh at the lip to show the lower flight through it.
       for(let i=-21;i<=21;i++)for(let j=-11;j<=11;j++){
         if(Math.abs(i)<=3&&j>=4)continue;
         const a=i*.931,z=j*.922;
         floor(a,0,z,.931,.922,T.marble,(i+j)%2?0xe1d1b7:0x56504a,uvBox(0,0,.774,.782));
       }
       rock(0,-4.2,7.871,12,.31,9.41,0x493a2b);
       for(let s of [-1,1])rock(3.446*s,-4.211,6.816,.431,4.18,7.212,0x6c5137);
     }
     for(let j=0;j<3;j++)for(let side of [-1,1]){
       const c=j?0x634c40:0x344642,v=4.566+j*.234,a=7.802+j*.257;
       floor(0,.005,side*v,a*2,j?.057:.303,T.marble,c);
       floor(side*a,.005,0,j?.057:.303,v*2,T.marble,c);
     }
     floor(0,.012,upper?-.266:.657,upper?3.844:5.16,upper?3.844:5.16,T.compass);
   }
   function belt(y,z,width=40){
     for(let [dy,h,off,c] of [[0,.103,.059,ochre],[.107,.382,.106,whiteStone],[.43,.097,.191,brass],[.512,.209,.31,cream],[.7,.131,.346,whiteStone]]){
       rock(0,y+dy,z+off,width,h,.151+off,c);
     }
     panel(0,y+.121,z+.269,width,.293,white,T.anthemion,uvBox(0,0,width/1.208,.25));
   }
   function grandStair(){
     group('大階梯');
     // A wide flight and two return flights with continuous balustrades.
     for(let j=0;j<15;j++){
       const y=.188*j,z=-1.19-.284*j;
       rock(0,0,z,4.626,y+.188,.312,0xeedfc9);
       rock(0,y+.154,z+.139,4.681,.043,.079,whiteStone);
       rug(0,y+.191,z,2.67,.317);
       mesh(0,y+.005,z+.167,2.67,.154,0x772819,T.grain);
       for(let d of [-1,1]){
         const x=3.694*d,v=-5.497+.277*j;
         rock(x,y+2.597,v,2.193,.397,.302,cream);
       }
     }
     rock(0,0,-6.41,9.776,2.818,2.293,cream);
     for(let s of [-1,1]){
       stairRail([2.297*s,.081,-.97],[2.297*s,2.841,-5.35]);
       stairRail([2.627*s,2.81,-5.469],[2.627*s,5.569,-1.44],true);
       stairRail([4.716*s,2.81,-5.469],[4.716*s,5.569,-1.44],true);
       rock(s*2.354,0,-.961,.611,1.043,.68,0xccae89);
       rock(s*2.354,1,-.961,.739,.122,.798,cream);
       lantern(s*2.354,1.113,-.961);
       shade(s*2.354,-.944,.75,.97,.91);
       rock(3.671*s,5.35,-.97,2.676,.31,1.197);
       rail([2.396*s,5.639,-.411],[4.962*s,5.639,-.411],7);
       rock(3.67*s,0,-5.441,2.11,2.75,1.26,0xb08d71);
     }
     shade(0,-1.723,4.64,1.258,.827);
   }
   function entry(x,z,label){
     wood(x,.016,z,3.956,3.81,.426,umber);
     box(x,.01,z+.214,3.337,3.517,.106,0x131a17);
     panel(x,.059,z+.279,3.027,3.46,[.41,.321,.24],T.highWindow);
     for(let s of [-1,1]){
       const a=x+1.26*s;
       wood(a,.053,z+.462,.779,3.511,.277);
       for(let y of [.319,1.96]){
         wood(a,y,z+.631,.628,1.39,.123,umber);
         wood(a,y+.071,z+.686,.48,1.24,.072,cherry);
       }
       box(a-s*.246,1.389,z+.761,.046,.356,.092,gold);
       rock(s*1.989+x,0,z+.324,.21,3.93,.374);
       rock(s*1.989+x,3.593,z+.324,.292,.246,.474,ochre);
     }
     arch(x,3.805,z+.248,3.817,1.23,.146,cream,true);
     arch(x,3.805,z+.251,4.104,1.376,.062,brass);
     emblem(x,3.594,z+.57,label,3.24,.622);
     rug(x,.019,z+1.527,2.757,2.478);
     shade(x,z+.68,2.638,1.662,.91);
   }
   function hall(upper){
     group('中央廣間');
     stoneFloor(upper);
     rock(0,-.11,-8.03,54,19,.347,0xe2c398);
     for(let i=-5;i<=5;i++){
       sash(i*3.479,upper?1.241:3.638,-7.671,2.812,upper?5.405:6.937);
     }
     belt(upper?6.624:10.394,-7.528);
     for(let s of [-1,1]){
       rock(s*12.47,0,-3.891,14.938,15,.494,0xe4caa6);
       for(let j=0;j<3;j++){
         const x=s*(11.636+3.69*j);
         sash(x,1.422,-3.501,2.898,3.758);
         rock(x,0,-3.466,3.446,1.207,.413,0xbf916d);
       }
       for(let j=0;j<=4;j++){
         const x=s*(5.282+4.115*j);
         column(x,-2.048,upper?7.52:5.426,upper,0,.416);
         if(!upper)column(x,-2.048,7.13,true,5.823,.404);
       }
       entry(7.35*s,-3.412,upper?(s<0?4:3):(s<0?0:1));
       planter(s*10.213,-.647,1.41);
       planter(s*4.187,-1.471,.922);
       if(!upper){
         rock(12.41*s,5.432,-2.297,15.323,.411,3.235,cream);
         rail([4.888*s,5.871,-.883],[16.3*s,5.871,-.883],26);
         for(let k=0;k<3;k++)sash(s*(7.331+4.091*k),6.894,-3.474,2.721,4.21);
       }
     }
     if(upper){
       // Extend the colonnade beyond the return landing.
       for(let s of [-1,1])column(s*9.243,2.289,7.611,true,0,.387);
       for(let j=-1;j<=1;j+=2){
         column(j*2.8,-5.47,7.52,true,0,.335);
         lantern(j*2.527,.132,-3.283);
       }
       emblem(0,4.376,-5.203,5,4.433,.741);
       rug(0,.018,-3.384,3.941,4.21);
       // Cut away the centre of the front walkway for the stair well.
       rock(0,-.29,3.142,6.643,.289,.237,0xe3dbcf);
       for(let j=0;j<12;j++){
         const z=3.371+j*.311,y=-.138-j*.166;
         rock(0,y-.249,z,6.534,.251,.317,tint(cream,.882-j*.043));
         rug(0,y+.006,z,2.618,.317);
       }
       for(let s of [-1,1]){
         rail([s*3.243,0,3.22],[s*3.243,0,7.2],11);
         rail([s*3.243,0,3.22],[s*12.268,0,3.22],25);
         post(3.243*s,.075,3.219,1.023,.156,ochre,T.marble);
         post(3.243*s,1.078,3.219,.112,.191,gold);
       }
       way(-8.698,8.698,-1.769,2.822,false);
       way(-2.229,2.229,-4.307,2.196,false);
       way(-2.33,2.33,2.141,5.953,false);
     }else{
       grandStair();
       for(let s of [-1,1]){
         rock(s*12.31,5.126,-.879,14.781,.326,.453);
         panel(s*12.31,5.157,-.602,14.804,.289,white,T.anthemion,uvBox(0,0,12,.25));
       }
       way(-8.816,8.816,-.44,4.771,false);
       way(-1.913,1.913,-5.248,.751,false);
       for(let s of [-1,1])way(s*7.32-1.573,s*7.32+1.573,-1.782,3.838,false);
       for(let i of [-1,1]){
         rail([i*3.819,0,6.11],[i*13.92,0,6.11],27);
         planter(i*6.192,6.052,1.225);
         rock(i*3.819,.031,6.117,.39,1.026,.377);
       }
     }
     for(let s of [-1,1]){
       stop(s*4.185-.545,s*4.185+.545,-2.232,-.679);
       stop(s*5.272-.707,s*5.272+.707,-2.741,-1.303);
     }
   }
   function dome(){
     group('天窗');
     // A coffered square and corner pendentives support the circular skylight.
     floor(0,16.383,0,68,68,T.marble,cream,uvBox(0,0,9,9));
     floor(0,13.871,0,21,21,T.marble,cream,uvBox(0,0,4,4));
     for(let x of [-1,1])for(let z of [-1,1]){
       column(5.958*x,5.958*z,8.87,true,1.63,.529);
       for(let i of [0,1]){
         const p=(a,y,b)=>i?[x*a,y,z*b]:[x*b,y,z*a];
         const at=(a,y,b,h,w,d,c)=>rock(...p(a,y,b),i?w:d,h,i?d:w,c);
         at(0,1,8.194,13.65,17,.658,0xd8b982);
         at(0,10.38,6.024,3.767,12.96,.497,0xf7e6c7);
         for(let [j,h,w,c] of [[9.836,.315,.487,cream],[10.219,.091,.63,brass],[10.352,.526,.834,whiteStone],[10.834,.113,1.027,ochre],[11.04,.491,.744,cream],[13.551,.261,.874,gold]]){
           at(3.114,j,6.093,h,6.243,w,c);
         }
         for(let j=0;j<8;j++){
           const a=.41+j*.785;
           at(a,10.018,5.898,.349,.594,.63,whiteStone);
           globe(...p(a,10.011,5.561),.139);
           at(a,11.377,5.744,.148,.247,.533,ochre);
         }
         for(let u=0;u<2;u++)rod(p(1.673,13.76-u*.09,5.62),p(5.62,13.76-u*.09,1.673),.079,brass,T.flat,6);
       }
       for(let n=0;n<16;n++){
         const p=(a,h,b)=>[x*5.523-a*x,h,z*5.523-b*z];
         rod(p(.04,10.967,.04),p(1.14*cos(n*PI/30),12.942,1.14*sin(n*PI/30)),.036,ochre,T.marble,6,.109);
       }
     }
     for(const [y,h,u,v,c] of [[12.183,.12,5.959,5.742,ochre],[12.257,.44,5.823,5.598,whiteStone],[12.731,.206,5.597,5.284,ochre],
       [12.893,.433,5.376,4.964,cream],[13.299,.156,4.966,4.717,0xa07849],[13.463,.296,4.765,4.484,whiteStone],[13.694,.111,4.463,4.294,brass]]){
       ring([0,y,0],[0,y+h,0],u,v,T.marble,c,72,false,8);
     }
     const domePoint=(i,h,d)=>[d*sin(TAU*i/64),h,d*cos(TAU*i/64)];
     for(let i=0;i<64;i++){
       rod(domePoint(i,12.325,5.709),domePoint(i,13.298,4.878),.037,i%2?whiteStone:gold,T.flat,5);
       rod(domePoint(i,13.36,4.728),domePoint(i,13.605,4.394),.046,brass,T.marble,5,.082);
     }
     floor(0,13.838,0,8.788,8.788,T.rose);
   }
   function cabinet(x,z,id,wid,depth){
     const h=3.189,y=.871;
     const [a,b]=Specimens.measures[id];
     // Leave headroom under the near lip of the case at the walking camera's pitch.
     const paper=id==='tiger'||id==='map',animal=id==='bird'||id==='bear';
     const size=Math.min((wid-.661)/a,(h-y-(animal?.565:paper?.435:.366))/b,1.43);
     const front=z+depth/2;
     shade(x,z,wid*.91,depth*1.006,.967);
     wood(x,0,z,wid+.047,.147,depth+.164,ink);
     wood(x,.127,z,wid-.138,y-.093,depth,umber);
     wood(x,.774,z,wid+.18,.119,depth+.124,oak);
     for(let s of [-1,1]){
       const at=x+s*wid*.228;
       wood(at,.237,front,wid*.408,.46,.064,cherry);
       wood(at,.283,front+.041,wid*.38,.36,.039,umber);
       box(at,.547,front+.071,.149,.046,.087,brass);
       for(let dir of [-1,1]){
         const i=x+s*(wid/2-.058),j=z+dir*(depth/2-.063);
         wood(i,y,j,.103,h-y,.122,umber);
         for(let off of [0,h-y-.142])box(i,y+off,j,.126,.141,.146,brass);
       }
     }
     wood(x,h,z,wid+.097,.106,depth+.057,umber);
     box(x,h+.093,z,wid+.224,.046,depth+.113,brass);
     wood(x,h+.14,z,wid+.327,.099,depth+.226,oak);
     if(animal){
       mesh(x,y,z-depth*.491,wid-.14,h-y,white,T.landscape);
       floor(x,y+.039,z,wid-.155,depth-.072,T.grain,0x716738);
     }else{
       mesh(x,y,z-depth*.491,wid-.14,h-y,paper?0x60402e:0x245653,T.grain);
       panel(x,y+.078,z-depth*.474,wid-.23,.217,[.697,.59,.406],T.anthemion,uvBox(0,0,5,.25));
       floor(x,y+.038,z,wid-.155,depth-.068,T.grain,0x28514a);
     }
     const base=y+.061+(animal?.092:paper?.013:Math.min(.68,.496*(h-y-b*size)));
     if(!paper){
       const size2=Math.min(.81,depth*.372),scl=Math.max(.58,a*size*.389);
       if(id==='bird'||id==='cup')wood(x,y+.045,z,scl*2.35,base-y-.043,size2*1.424,0x5d3827);
       else post(x,y+.04,z,base-y-.034,size2,0x65472f,T.grain,20);
     }
     Specimens.mount(w,id,[x,base,z],size);
     // The two wings share a projection, but the cases have different contents.
     if(paper){
       for(let s of [-1,1])rod([x+s*1.217*size,base+(b-.16)*size,z],[x+s*1.217*size,h,z],.014,gold);
     }
     if(animal){
       for(let j=0;j<53;j++){
         const s=j%2?-1:1,xx=r(.894,1.968),zz=r(-.794,.664);
         const base=[x+xx*s,y+.047,z+zz],t=r(.138,.551)*(.58+.42*(xx-.894));
         for(let k=0;k<3;k++){
           const a=r(0,TAU),offset=[.19*t*cos(a),0,.19*t*sin(a)];
           const top=add(base,[t*.612*sin(a),t*r(.48,1.13),t*.371*cos(a)]);
           Q(add(base,offset),sub(base,offset),top,top,T.flat,[0x818546,0x385b3f,0x50653e,0x98a445][(j+k)%4]);
         }
       }
       rod([x-1.853,y+.051,z-.618],[x-1.739,y+.784,z-.497],.193,umber,T.grain,8,.111);
       rod([x-1.829,y+.621,z-.511],[x-1.207,y+.964,z-.682],.104,cherry,T.grain,6,.039);
     }
     if(key==='earth'&&id!=='hat'){
       for(let s of [-1,1])for(let j=0;j<4;j++){
         const u=r(.083,.245),xx=x+s*(1.12+r(.071,.833));
         post(xx,y+.033,z+r(-.38,.663),u,u,id==='spring'?0xd6c5a4:0xc99d31,T.marble,6,u*.73);
       }
     }
     glass.push([x,z+depth/2,wid-.167,y+.046,h]);
     panel(x,.342,front+.124,.978,.407,white,T.captions,Finishes.caption(id),62);
     stop(x-wid*.5-.263,x+wid*.5+.263,z-depth*.5-.148,front+.28);
   }
   function gallery(data){
     const central=data.cases.length===3;
     group('陳列室');
     floor(0,0,0,50,29,T.parquet,white,uvBox(0,0,11.1,6.43));
     for(let side of [-1,1])for(let j=0;j<3;j++){
       const dx=8.866+j*.144,z=4.188+j*.144,c=j%2?0xc89e66:0x4c3223;
       floor(0,.016,z*side,dx*2,j?.047:.117,T.grain,c);
       floor(side*dx,.016,0,j?.047:.117,z*2,T.grain,c);
     }
     rock(0,0,-5.584,52,13,.419,data.wall);
     belt(6.109,-5.11);
     wood(0,0,-5.178,46,1.542,.326,umber);
     for(let i=-11;i<=11;i++){
       wood(i*1.701,.176,-4.907,1.477,1.122,.134,cherry);
       wood(i*1.701,.265,-4.83,1.303,.954,.061,umber);
     }
     for(let s of [-1,1]){
       for(let a of [2.28,6.355,10.44,14.54,18.61])sash(s*a,1.571,-5.209,2.769,4.221);
       planter(9.14*s,-1.02,1.416);
       for(let j of [0,1]){
         const a=9.916*s;
         wood(a,0,-2.269+j*4.19,2.662,2.032,2.06);
         for(let k=-2;k<=2;k++)wood(a+k*.531,.183,-1.073+j*4.19,.089,1.687,.183,umber);
         wood(a,2.021,-2.269+j*4.19,2.837,.194,2.33,umber);
       }
       column(12.02*s,-2.301,6.522,false,0,.381);
       column(4.276*s,-4.847,6.241,false,0,.288);
       planter(central?3.21*s:7.751*s,-3,1.108);
     }
     for(let y of [.061,1.354,1.52])wood(0,y,-4.844,46,.092,.296,y===1.354?brass:oak);
     const signs=central?[1,2]:[data.sign];
     for(let i=0;i<signs.length;i++)emblem(central?(i?6.109:-2.974):0,4.36,-4.283,signs[i],3.173,.77);
     if(!central){
       planter(-.964,-3.731,.816);
       planter(.964,-3.731,.816);
       const x=0;
       wood(x,.024,-3.533,1.65,1.161,.912,umber);
       wood(x,1.186,-3.533,1.834,.124,1.065,oak);
       lantern(x,1.309,-3.533);
     }
     group('展櫃');
     for(const [id,x] of data.cases)cabinet(x,-2.284,id,central?4.71:5.106,2.19);
     for(let s of [-1,1]){
       planter(s*8.284,5.219,1.296);
       const at=s*5.717;
       for(let dx of [-1,1])for(let dz of [-1,1])wood(at+dx*1.717,0,5.482+dz*.276,.164,.593,.181,umber);
       for(let j=-1;j<=1;j++)wood(at,.587,5.475+j*.269,3.717,.146,.241,cherry);
       wood(at,.776,5.844,3.802,.456,.121,umber);
       shade(at,5.552,3.297,1.384,.813);
     }
     way(-8.393,8.393,-.593,4.371,false);
   }
   function tea(){
     group('茶行內場');
     floor(0,0,0,49,36,T.parquet,0xc6a788,uvBox(0,0,10,7.35));
     rock(0,0,-5.273,46,17,.43,0xd9c29a);
     for(let s of [-1,1]){
       const x=4.593*s;
       for(let i=0;i<2;i++){
         const cx=x+(i-.5)*3.066;
         sash(cx,.96,-4.798,2.714,4.93,false);
         // Rectangular wood transoms above the shop windows.
         wood(cx,4.578,-4.512,2.895,1.318,.121,ink);
         for(let k=0;k<4;k++){
           const v=cx+(k-1.5)*.675;
           for(let a of [-1,1])for(let b of [-1,1])
             rod([v+.331*a,5.208,-4.396],[v,5.208+.468*b,-4.396],.047,oak,T.grain,5);
           wood(v,5.013,-4.409,.234,.383,.065,cherry);
         }
         for(let y of [4.507,5.798])wood(cx,y,-4.406,2.969,.137,.236,cherry);
       }
       for(let k of [0,1,2]){
         const at=s*(1.713+k*5.968);
         wood(at,0,-4.327,.358,8.404,.441,umber);
         for(let y of [.086,5.994])wood(at,y,-4.14,.526,.414,.612,cherry);
         rod([at,4.922,-4.364],[at-s*1.499,6.168,-4.364],.156,cherry,T.grain,5);
         if(k===0)continue;
         wood(s*(6.489+k*2.189),0,-3.867,3.124,4.692,.294,ink);
         for(let j=0;j<4;j++){
           const tx=s*(6.489+k*2.189),y=j*1.151;
           wood(tx,y,-3.262,3.338,.139,1.446,umber);
           for(let i=-1;i<=1;i++){
             const a=tx+i*.94;
             post(a,y+.137,-3.121,.822,.372,j%2?green:0x8f3121,T.grain,12);
             post(a,y+.936,-3.121,.091,.387,brass);
             panel(a,y+.382,-2.735,.541,.219,white,T.captions,Finishes.caption(['oolong','black','green'][(i+1+j)%3]),62);
           }
         }
       }
     }
     for(let y of [0,5.819,6.309])wood(0,y,-4.328,52,.283,.55,umber);
     for(let i=-2;i<=2;i++){
       const x=i*4.536;
       wood(x,6.617,0,.322,.365,12.672,cherry);
       post(x,4.214,-3.821,2.461,.027,ink);
       post(x,3.872,-3.821,.483,.463,0xcd4b23,T.grain,12);
       post(x,3.718,-3.821,.181,.278,gold,T.flat,12,.474);
       post(x,4.327,-3.821,.172,.479,gold,T.flat,12,.254);
       for(let d=0;d<10;d++)post(x+.467*sin(d*TAU/10),3.871,-3.821+.467*cos(d*TAU/10),.473,.013,brass);
       post(x,3.571,-3.821,.189,.16,0x742119);
     }
     emblem(0,4.418,-3.572,6,3.143,.766);
     for(let s of [-1,1]){
       const x=4.418*s;
       for(let p of [-1,1])for(let q of [-1,1]){
         wood(x+p*1.711,0,-2.173+q*.713,.202,1.031,.234,umber);
       }
       wood(x,.094,-2.173,3.427,.78,1.327,cherry);
       wood(x,.903,-2.173,3.817,.181,1.844,oak);
       for(let j=0;j<4;j++)wood(x+(j-1.5)*.821,.208,-1.437,.694,.621,.174,umber);
       shade(x,-2.21,3.487,1.912,.91);
       for(let j=0;j<2;j++){
         const a=s*(7.341+j*1.082);
         for(let k=0;k<=j+1;k++){
           post(a,.021+.687*k,-1.543,.658,.576,white,T.reed,16,.684);
           post(a,.654+.688*k,-1.543,.066,.69,0xae6440);
         }
       }
       planter(s*8.094,3.853,1.299);
     }
     for(let i=0;i<2;i++){
       const a=-3.589-1.634*i;
       post(a,1.069,-2.177,.205,.717,white,T.reed,24,.811);
       post(a,1.259,-2.177,.05,.829,0xd5ad61,T.grain,24);
       post(a,1.289,-2.177,.025,.754,0x493921,T.grain,24);
       for(let j=0;j<127;j++){
         const v=r(0,TAU),d=r(0,.677),at=[a+d*sin(v),1.319+r(0,.105),-2.18+d*cos(v)];
         rod(at,add(at,[r(-.083,.134),r(.019,.124),r(-.053,.123)]),.033,work||j%9?j%3?0x324229:0x78813b:0xc09841,T.flat,4,.01);
       }
     }
     if(work===2){
       // The tied six-tael order is visible only while it is waiting for pickup.
       const x=2.964,y=1.091,z=-1.731;
       box(x,y,z,.817,.743,.775,0xe3b977,T.grain);
       box(x,y+.745,z,.844,.067,.79,0xc99154,T.grain);
       box(x,y+.006,z,.067,.825,.824,0x8d331b);
       box(x,y+.007,z,.862,.821,.067,0x8d331b);
       mesh(x,y+.214,z+.428,.482,.407,0xaf3620,T.grain);
       for(let a of [-1,1]){
         const u=[x,y+.832,z],v=[x+a*.114,y+1.014,z];
         rod(u,v,.018,0x953d27);
         rod(v,[x+a*.265,y+1.022,z],.018,0x953d27);
         rod([x+a*.265,y+1.022,z],u,.018,0x953d27);
       }
       panel(x,y+.291,z+.435,.417,.258,white,T.legend,Finishes.sign(6));
     }
     post(4.407,1.083,-2.196,1.495,.068,brass);
     post(4.407,1.085,-2.196,.144,.397,brass);
     rod([3.382,2.543,-2.19],[5.432,2.543,-2.19],.041,gold);
     for(let s of [-1,1]){
       const x=4.412+s*1.004;
       for(let j=0;j<3;j++){
         const a=j*TAU/3;
         rod([x,2.536,-2.192],[x+sin(a)*.45,1.569,-2.192+cos(a)*.45],.012,gold);
       }
       post(x,1.429,-2.196,.156,.177,brass,T.flat,16,.5);
       post(x,1.572,-2.196,.042,.504,gold,T.flat,16);
     }
     wood(0,0,-3.33,3.33,.8,1.163,umber);emblem(0,.19,-2.691,7,2.551,.465);
     // Tea tasting tray: a small red clay pot and paired blue-rimmed cups.
     wood(0,.797,-3.33,2.982,.076,1.066,oak);
     for(let s of [-1,1])wood(0,.836,-3.33+s*.507,3.006,.071,.057,brass);
     const clay=0xb44f2a,spout=0x8c3f25;
     for(const [y,h,a,b,c] of [
       [.871,.05,.245,.293,spout],[.916,.166,.286,.397,clay],
       [1.079,.156,.397,.36,clay],[1.231,.108,.36,.218,clay],
       [1.337,.048,.24,.227,spout],[1.384,.066,.237,.068,clay],[1.444,.085,.068,.087,spout]
     ])post(0,y,-3.494,h,a,c,T.flat,18,b);
     rod([-.31,1.064,-3.494],[-.574,1.195,-3.494],.114,clay,T.flat,10,.086);
     rod([-.566,1.19,-3.494],[-.742,1.441,-3.494],.085,clay,T.flat,10,.052);
     post(-.742,1.435,-3.494,.022,.041,ink);
     for(let i=0;i<12;i++){
       const v=j=>[.325+.261*sin(PI*(j-.83)/10),1.156+.217*cos(PI*(j-.83)/10),-3.503];
       rod(v(i),v(i+1),.049,spout);
     }
     for(let x of [-1.005,.991]){
       post(x,.871,-3.194,.05,.216,0x265576,T.flat,16,.31);
       post(x,.919,-3.194,.032,.291,white,T.flat,16);
       post(x,.948,-3.194,.184,.126,0xfff4de,T.flat,16,.215);
       post(x,1.131,-3.194,.029,.218,0x265576,T.flat,16);
       post(x,1.156,-3.194,.021,.221,white,T.flat,16);
       post(x,1.176,-3.194,.011,.183,0xb06019,T.flat,16);
     }
     for(let s of [-1,1])for(let i=0;i<5;i++){
       const x=(4.18+i%3*1.254)*s,y=i<3?0:.872;
       wood(x,y,5.45,1.255,.857,1.566);
       for(let d of [-1,1])wood(x+d*.528,y,4.641,.121,.842,.149,umber);
       mesh(x,y+.24,6.246,.74,.47,0xe2b777,T.grain);
     }
     way(-7.035,7.035,-.614,4.176,false);
   }
   function table(id){
     group('觀察臺');
     // Open seamless sweep around a circular brass-edged display turntable.
     for(let n=0;n<24;n++){
       const p=(i,h)=>[20*sin(i*TAU/24),h,20*cos(i*TAU/24)];
       Q(p(n,-2),p(n+1,-2),p(n+1,35),p(n,35),T.flat,white,63);
     }
     floor(0,-.323,0,54,54,T.flat,white,standardUV,63);
     const [a]=Specimens.measures[id],d=Math.max(a*.567,1.36);
     post(0,-.32,0,.195,d,0x203632,T.grain,56,d*1.027);
     post(0,-.127,0,.035,d*1.025,0xc89253,T.flat,56);
     post(0,-.098,0,.07,d*1.022,0x3c3229,T.grain,56);
     post(0,-.036,0,.036,d*.978,0x28514e,T.grain,56);
     shade(0,0,a*.638,.913,id==='bird'?.31:.87);
     if(id==='bird')shade(-.873,0,.931,.389,.96);
     if(id==='bear')for(let d of [-1,1])shade(d*.464,.319,.567,.908,.94);
     Specimens.mount(w,id,[0,.002,0],1,true);
   }
   if(detail)table(detail);
   else if(key==='lobby'||key==='landing')hall(key==='landing');
   else if(key==='dome')dome();
   else if(key==='tea')tea();
   else gallery(Catalogue.rooms[key]);
   const parts=spatialBatches(w.parts),soil=w.soil();
   return {interior:true,parts,soil,glass,paths:visiting?createPaths(w,true,true):null};
 }
 return {create};
})();
