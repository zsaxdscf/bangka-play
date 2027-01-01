'use strict';
const Terrace=(()=>{
 function frame(aspect,index,angle=0,tilt=0,scale=1){
   // Viewpoints share an eye at the rim, with the hand-held telescope
   // increasing focal length instead of teleporting across the town.
   const [x,y,z,a,p,L]=[
     [0,8.93,-6.12,-.048,.144,2.25],
     [-5.02,6.66,-5.74,.293,.141,5.42],
     [1.65,4.63,-6.015,-.337,.053,4.64],
     [0,6.058,8.31,PI,.067,2.782]
   ][index];
   const yaw=a+angle,pitch=p+tilt,d=14.5,span=d*cos(pitch);
   const view=cameraBasis(x-sin(yaw)*span,z-cos(yaw)*span,yaw,pitch,d,aspect,Math.min(L,L*aspect/1.697)*scale*6.25/d,y-sin(pitch)*d);
   view.focus=index===1?49:index===2?65:51;view.terrace=true;view.look=index;
   return view;
 }
 // The faceted rim, projecting stair lantern and setback of the upper storey
 // follow the period photographs and the published perspective. Floor ornament,
 // furniture and planting are interpretations for the playable floor.
 const iron=0x253d3a,black=0x262b27,ochre=0xcc9c61,cream=0xe7d4aa,ivory=0xffedc9,brass=0xb67c32;
 const wood=0x996033,timber=0x5a3222,brick=0x943c28,bronze=0x457568;
 function globe(f,x,y,z,s){
   f.post(x,y-.146*s,z,.139*s,.131*s,black,10,.071*s);
   f.post(x,y-.056*s,z,.086*s,.07*s,brass,12,.115*s);
   const R=.229*s;
   for(let j=0;j<6;j++){
     const a=j*PI/6-PI/2,b=a+PI/6;
     for(let i=0;i<12;i++){
       const t=i*TAU/12,u=t+TAU/12;
       const p=(a,t)=>[x+cos(a)*R*sin(t),y+R*(1+sin(a)),z+cos(a)*R*cos(t)];
       f.quad(p(a,t),p(a,u),p(b,u),p(b,t),T.flat,tint(ivory,.847+.13*sin(a)),65);
     }
   }
   f.post(x,y+R*1.942,z,.036*s,.063*s,brass,10,.019*s);
 }
 function paving(K){
   const {w,M,group,frame,shade}=K,b=frame();
   group('屋上・洗石子與地磚');
   b.box(0,-1.648,3.81,28.51,1.621,17.186,cream,M.ceramic,3.67);
   b.floor(0,-.009,4.2,27.86,17.781,M.deck,[.919,.946,.919],uvBox(0,0,10,6.305));
   b.floor(0,.002,1.079,4.111,4.111,M.inlay);
   for(let s of [-1,1]){
     const z=.277+s*3.932;
     for(let k=-6;k<7;k++)b.floor(k*1.703,.002,z,1.705,.267,M.trim,white,M.border);
     for(let a of [-1,1])b.box(0,-.004,z+a*.161,22.172,.01,.033,0xb07b43);
     for(let u of [-1,1]){
       const side=b.local(s*7.437,.277,PI/2);
       side.floor(u*1.96,.008,0,3.936,.267,M.trim,white,M.border);
       side.box(0,-.003,u*.166,7.916,.012,.031,timber);
       // Rainwater drains let into the edge of each course.
       const x=s*5.144,q=.28+u*3.548;
       b.box(x,-.005,q,.47,.012,.157,0x302e26);
       for(let j=-3;j<=3;j++)b.box(x+.057*j,.005,q,.019,.006,.157,0xb68a54);
     }
     for(let x of [-7.448,7.448]){
       b.floor(x,.017,z,.631,.631,M.inlay);
       shade(x,z,.66,.689,.38);
     }
   }
   // A shallow landing returns to the lift below the foreground. Its
   // courses still fill the frame on a short or almost square tablet.
   for(let s of [-1,1]){
     const f=b.local(s*3.716,8.845,PI/2);
     for(let j=-2;j<=2;j++)f.floor(j*1.815,.008,0,1.815,.273,M.trim,white,M.border);
     f.box(0,.007,.169,9.181,.008,.031,brass);
     f.box(0,.007,-.169,9.181,.008,.031,brass);
     for(let k=0;k<3;k++){
       const W=10.31-.157*k;
       b.box(s*7.762,.149*k,8.136+k*.216,W,.153,2.163-.213*k,white,M.ceramic,2.113);
       b.box(s*7.762,.149*k+.119,7.051+k*.318,W+.021,.042,.128,cream);
     }
     b.stone(s*7.692,.45,8.347,9.923,.417,.717,ochre);
     b.box(s*7.692,.859,8.347,10.042,.096,.827,bronze);
     b.stone(s*2.939,.437,8.348,.733,.691,.772,cream);
     b.box(s*2.939,1.108,8.348,.813,.079,.816,bronze);
     shade(s*3.931,7.582,2.122,1.39,.649);
   }
   for(let j=-4;j<5;j++)shade(j*2,-4.105,2.34,.714,.52);
   for(let s of [-1,1])for(let j=-2;j<=2;j++)shade(s*9.031,j*1.72,2.391,2.162,.682);
   w.way(-8.765,8.765,-3.262,3.76,false);w.way(-2.81,2.81,3.36,4.442,false);
 }
 function railing(K){
   const {frame,group,M,shade}=K,b=frame();
   group('屋上・鐵欄與乳白燈');
   // Horizontal pipes, short shoes and the heavy open-bowl lamps can all
   // be seen in NTU's two 菊元階上ヨリ... postcards (41340 and 41457).
   function lamp(f,x){
     const {post,bar}=f;
     for(let [y,h,l,u,C] of [[.281,.082,.223,.2,black],[.351,.068,.19,.134,iron],[.412,1.296,.1,.081,iron],
       [1.659,.06,.099,.138,black],[1.708,.114,.14,.154,iron],[1.809,.141,.154,.091,iron],[1.931,.046,.126,.116,brass],[1.966,.036,.105,.096,iron]]){
       post(x,y,0,h,l,C,12,u);
     }
     const bowl=a=>[.289*sin(a),2.003+.294*(1-cos(a))];
     for(let j=0;j<6;j++){
       const [r,y]=bowl(j*PI/12),[R,upper]=bowl((j+1)*PI/12);
       for(let k=0;k<16;k++){
         const a=k*PI/8,b=(k+1)*PI/8;
         const p=(a,r,y)=>[x+r*sin(a),y,r*cos(a)];
         const anchor=p(a,r,y),other=p(a,R,upper);
         f.quad(anchor,p(b,r,y),p(b,R,upper),other,T.flat,tint(ivory,.876+.024*j),65,standardUV,Y);
         if(k%4===0)bar(anchor,other,.022,iron,5,.022,T.flat,false);
       }
     }
     post(x,2.267,0,.041,.313,iron,16);
     post(x,2.302,0,.023,.267,brass,16);
     shade(x,-4.1,.71,.683);
   }
   function section(f,W,n,lit=false){
     const {box,stone,post}=f,s=W/n;
     stone(0,0,0,W,.244,.344,0xb59d7a);
     box(0,.088,0,W,.124,.359,white,M.ceramic,1.94);
     stone(0,.207,0,W+.018,.081,.417,cream);
     for(let y of [.736,1.237])f.bar([-W/2,y,0],[W/2,y,0],y>1?.033:.024,0x49534e,8);
     for(let i=0;i<=n;i++){
       const x=i*s-W*.5;
       if(lit&&(i===0||i===n)){lamp(f,x);continue}
       post(x,.284,0,.961,.031,0x49534e,8);
       post(x,.288,0,.093,.067,iron,8,.048);
       post(x,1.193,0,.069,.049,black,8);
       post(x,1.262,0,.022,.048,0x927349,8);
     }
   }
   section(b.local(0,-4.114),13.372,6,true);
   for(let s of [-1,1]){
     section(b.local(s*8.41,-3.428,-s*.381),3.714,2,false);
     const f=b.local(s*9.733,.414,PI/2);
     section(f,6.5,3,false);
     const near=b.local(s*8.451,5.451,-s*.124);
     near.box(0,0,0,7.462,.773,.572,white,M.ceramic,2.19);
     near.stone(0,.733,0,7.622,.162,.71);
     near.box(0,.881,0,7.558,.057,.653,iron);
     near.stone(-s*3.712,0,0,.673,.941,.706);
     near.box(-s*3.712,.913,0,.753,.074,.788,bronze);
     shade(6.314*s,4.72,3.193,1.05);
   }
 }
 function pavilion(K){
   const {frame,group,M,w,shade}=K;
   // Back stair housing, two portholes on the lantern and a four-sided cap.
   group('屋上・塔屋');
   const b=frame(-10.824,-1.034,.076),{box,pane,panel,stone,post,bar}=b;
   const W=5.462;
   box(0,-.017,-1.817,W,4.376,3.629,white,M.ceramic,2.311);
   for(let [h,d,c] of [[0,.263,0x6c6554],[.264,.082,cream],[3.502,.111,0xb89968],[3.916,.132,cream],[4.152,.172,ivory],[4.309,.061,bronze]])
     box(0,h,-1.819,W+.192,d,3.801,c);
   for(let j of [-1,0,1]){
     const x=j*1.616;
     stone(x,.319,.085,1.447,2.931,.131,cream);
     box(x,.459,.177,1.269,2.711,.087,0x453121);
     pane(x,.514,.226,1.181,2.584,j===0?3:0,[1.052,1.024,.96]);
     if(j===0){
       for(let s of [-1,1]){
         box(x+.069*s,1.391,.284,.029,.321,.046,brass);
         box(x+s*.288,.487,.267,.564,.643,.073,timber,T.grain);
         box(x+s*.28,.565,.31,.451,.492,.045,wood,T.grain);
       }
       box(x,.412,.253,.032,2.696,.058,timber);
       stone(0,.017,.36,1.85,.174,.684);
       stone(0,.169,.224,1.665,.145,.489);
     }else{
       stone(x,.367,.219,1.495,.139,.327);
       box(x,.548,.272,1.207,.03,.085,brass);
     }
     panel(x,3.634,.018,1.352,.259,M.trim,white,0,M.arabesque);
   }
   for(let s of [-1,1])for(let x of [.784,2.51]){
     stone(x*s,.222,.122,.168,3.107,.312);
     stone(x*s,3.192,.142,.287,.156,.366);
   }
   box(0,3.246,.331,3.543,.592,.136,timber);panel(0,3.26,.402,3.511,.557,M.trim,white,19,M.marquee);
   const side=b.local(W/2,-1.832,PI/2);
   for(let i=-1;i<=1;i++)side.pane(i*1.117,.763,.014,.86,2.379,0);
   for(let i of [-1,1]){
     bar([i*2.426,2.26,.301],[i*2.426,2.605,.564],.047,iron);
     globe(b,i*2.426,2.681,.564,.815);
   }
   seams(b,4.37,-1.819,5.631,3.8);
   lantern(b.local(.826,-1.625,.063,4.358));
   shade(-9.801,-2.356,3.403,2.634,.858);w.fenceOut(-14,-8.135,-4,-.015);
 }
 // Small raised seams, copper edge and drainage grating on the lower roofs.
 function seams(f,y,z,w,d){
   for(let i=1;i<12;i++){
     f.box(w*(i/12-.5),y,z,.029,.032,d-.113,0x2b4b45);
     f.box(w*(i/12-.5)+.013,y+.029,z,.031,.012,d-.119,0x60847b);
   }
   for(let side of [-1,1]){
     f.box(side*(w/2-.066),y-.014,z,.123,.111,d,0x315049);
     f.box(0,y-.017,z+side*(d/2-.045),w,.088,.105,0x36594f);
   }
 }
 // The position and fittings of the refreshment window are interpretive.
 // Recess the counter behind its jambs so the service window has real depth.
 function serviceBay(frame){
   const f=frame.local(-.611,.011),{box,post,bar}=f;
   box(0,.552,-.843,2.414,2.415,.065,0x342b24,T.grain,1.79);
   box(0,.519,-.389,2.483,.497,.873,timber,T.grain,2.13);
   for(let s of [-1,1]){
     box(1.183*s,1,-.376,.101,1.886,.882,0x492f21,T.grain);
     box(1.183*s,.49,.11,.135,2.481,.173,wood,T.grain);
     box(1.183*s,.966,.142,.181,.126,.21,ochre);
     box(.561*s,.629,.054,1.019,.311,.059,wood,T.grain);
     box(.561*s,.658,.082,.939,.231,.031,timber,T.grain);
     box(.561*s,.757,.107,.177,.031,.027,brass);
   }
   box(0,.968,-.212,2.556,.098,1.21,0x955f37,T.grain,2.28);
   box(0,1.057,-.202,2.543,.048,1.223,0xefd3a2);
   box(0,1.015,.383,2.549,.024,.048,brass);
   for(let j=0;j<2;j++){
     const y=1.513+j*.392;
     box(0,y,-.592,2.265,.044,.336,wood,T.grain);
     box(0,y,-.416,2.275,.046,.047,brass);
     for(let i=-3;i<=3;i++){
       const x=i*.293+.03;
       if(j===0&&i<0)continue;
       const body=j?(i%3===0?0x667f79:i%3===1?0xb57849:0x84392b):ivory;
       post(x,y+.057,-.579,.183,.085,body,7,j?.086:.103,T.flat,false);
       post(x,y+.239,-.579,.035,.098,j?ochre:cream,7);
     }
   }
   box(0,2.224,-.284,2.428,.689,.671,timber,T.grain);
   for(let i=0;i<8;i++){
     const x=-.98+i*.28;
     box(x,2.334,.062,.26,.517,.034,0x6c7f7b);
     box(x,2.346,.087,.236,.451,.032,0x364745);
     box(x,2.59,.114,.226,.026,.021,ochre);
   }
   box(0,2.209,.112,2.469,.089,.241,wood);
   // Brass urn, turned handle, saucer and stacked porcelain cups.
   for(let [y,h,r,r1,col] of [[1.11,.073,.198,.216,black],[1.182,.411,.18,.177,brass],[1.578,.073,.199,.169,ochre],[1.641,.078,.154,.058,brass],[1.717,.056,.043,.03,black]]){
     post(-.709,y,-.047,h,r,col,12,r1);
   }
   for(let y of [1.208,1.48,1.564])post(-.709,y,-.047,.024,.19,0x693f25,12,.192,T.flat,false);
   post(-.709,1.493,-.047,.036,.194,0xefd190,12,.19,T.flat,false);
   bar([-.709,1.299,.126],[-.709,1.284,.228],.036,brass,6,.028);
   post(-.709,1.241,.225,.111,.029,brass,6,.031);
   bar([-.755,1.352,.225],[-.663,1.352,.225],.016,timber,6);
   for(let s of [-1,1]){
     const x=-.709+.244*s;
     for(let y of [1.333,1.458])bar([x-.084*s,y,-.053],[x,y,-.053],.016,brass,6);
     post(x,1.318,-.053,.151,.027,timber,6);
   }
   for(let i=-1;i<3;i++){
     const x=.302*i+.154,u=i%2===0?.123:.184;
     post(x,1.106,u,.021,.128,ivory,9);
     for(let j=0;j<(i>0?2:1);j++){
       post(x,1.126+j*.078,u,.099,.057,cream,9,.093);
       post(x,1.223+j*.078,u,.016,.096,ivory,9);
       post(x,1.24+j*.078,u,.006,.076,0x72583b,8);
       const handle=t=>[x+.081+.052*sin(t),1.189+j*.078+.033*cos(t),u+.004];
       for(let a=0;a<5;a++)bar(handle(a*PI/5),handle((a+1)*PI/5),.011,ivory,4,.011,T.flat,false);
     }
   }
   for(let x of [-.866,.866]){
     post(x,2.087,.298,.333,.014,iron,5);
     post(x,1.995,.298,.116,.147,0x99642d,9,.053);
     f.panel(x,1.898,.39,.137,.099,T.flat,ivory,65);
     post(x,1.884,.298,.11,.082,0xffd593,9,.092);
   }
 }
 function cafe(K){
   const {w,M,group,frame,shade}=K;
   group('屋上・喫茶室');
   const b=frame(11.785,-.507,-.492);
   const {box,stone,panel,pane,bar,post}=b;
   box(0,-.109,-2.656,6.512,4.29,3.586,white,M.ceramic,2.069);
   box(0,-.109,-.447,6.512,.662,.895,white,M.ceramic,2.069);
   box(0,2.882,-.447,6.512,1.296,.895,white,M.ceramic,2.069);
   for(let side of [-1,1])box(side*3.177,.545,-.447,.156,2.349,.895,white,M.ceramic,2.069);
   serviceBay(b);
   for(let j=-2;j<=2;j++){
     const x=1.222*j;
     if(j!==-1&&j!==0)pane(x,.547,.032,1.207,2.489,j===2?0:3);
     if(j!==-1)box(x+.601,.418,.091,.09,2.772,.121,0x514433);
     panel(x,.145,.047,1.093,.324,M.trim,white,0,M.arabesque);
   }
   stone(0,.463,.074,6.417,.112,.293);
   for(let y of [3.188,3.567,4.048])stone(0,y,-2.147,6.769,.135,4.641);
   box(0,4.182,-2.122,6.721,.049,4.533,bronze);
   seams(b,4.23,-2.122,6.722,4.536);
   for(let i of [-1,1]){
     post(3.093*i,.091,1.818,2.477,.041,iron);
     post(3.093*i,0,1.816,.217,.076,brass,7,.071);
     bar([3.093*i,2.454,1.811],[3.093*i,3.543,.065],.058,iron);
     bar([3.093*i,2.457,1.833],[3.093*i,1.942,.088],.036,iron);
   }
   for(let i=-1;i<=1;i++){
     // Let the fabric sag slightly between stiffeners.
     for(let k=0;k<6;k++){
       const u=k/6,v=(k+1)/6;
       const pt=(t,a)=>[i*2.27+a*1.137,3.534-t*.893-.132*sin(t*PI),.053+1.926*t];
       const tex=M.canvas;
       const at=(x,t)=>[tex[x][0],mix(tex[3][1],tex[0][1],t)];
       b.quad(pt(v,-1),pt(v,1),pt(u,1),pt(u,-1),M.trim,white,0,[at(0,v),at(1,v),at(1,u),at(0,u)]);
     }
     panel(i*2.27,2.342,1.982,2.276,.305,M.trim,white,0,M.valance);
   }
   box(0,2.582,1.876,6.716,.066,.082,iron);
   box(-1.034,3.643,.215,1.756,.746,.136,0x36291f);
   panel(-1.034,3.662,.287,1.711,.714,M.trim,white,19,M.face);
   const pole=b.local(-3.02,-1.159,.22);
   pole.post(0,4.171,0,2.314,.038,iron);pole.post(0,6.435,0,.165,.067,brass,8,.014);
   pennant(pole,71);
   shade(10.295,-1.461,3.89,3.213,.97);w.fenceOut(8.102,13,-4,.642);
   const f=frame(8.096,1.981,.19);
   f.post(0,.009,0,.086,.377,iron,16,.237);
   f.post(0,.072,0,.732,.083,iron,11,.059);
   f.post(0,.73,0,.084,.141,brass,10,.321);
   f.post(0,.803,0,.065,.637,timber,24);
   f.post(0,.868,0,.029,.64,cream,24);
   f.post(-.17,.903,.102,.017,.192,ivory,14);
   f.post(-.17,.921,.102,.139,.078,ivory,12,.121);
   f.post(-.17,1.063,.102,.006,.109,0x743c1a);
   f.post(.238,.901,-.022,.306,.119,bronze,12,.047);
   for(let i=0;i<4;i++){
     f.bar([.238,1.139,-.022],[.295+.087*cos(i*3.52),1.459+.087*sin(i*4.062),.068*sin(i)],.011,0x536b37,4);
     const x=.295+.087*cos(i*3.52),y=1.422+.087*sin(i*4.062),z=.068*sin(i);
     f.post(x,y-.031,z,.061,.046,0xffb94c,5,.063);
     for(let j=0;j<6;j++){
       const p=(t,d,h)=>[x+d*cos(t),y+h,z+d*sin(t)],a=j*PI/3+.4*i;
       f.quad(p(a,.023,-.049),p(a-.69,.08,.02),p(a,.102,.063),p(a+.66,.081,.043),T.flat,i%2?0xf4754b:0xfbdc83);
     }
   }
   shade(8.141,2.043,1.264,.883);w.fenceOut(7.537,8.791,1.463,2.503);
 }
 function seat(K,x,z,yaw){
   const {w,frame,shade}=K;
   const b=frame(x,z,yaw),{box,bar,disc}=b;
   for(let i=-2;i<=2;i++){
     box(0,.476,.121*i,2.642,.061,.106,wood,T.grain,1.989,0,true);
   }
   for(let i=0;i<4;i++){
     let h=.699+i*.148,d=-.286-i*.029;
     box(0,h,d,2.642,.116,.069,i%2?wood:0xa56e43,T.grain,2.3);
     for(let s of [-1,1])disc(s*1.053,h+.062,d+.042,.018,brass,6,.015);
   }
   for(let s of [-1,1]){
     const X=s*1.053;
     for(let u of [-1,1]){
       const z=u*.254;
       box(X,.02,z,.171,.049,.136,black);
       bar([X,0,z],[X,.484,z*.635],.056,iron,6,.038);
       bar([X,.061,z*.941],[X,.459,-z*.739],.022,iron,5);
     }
     bar([X,.323,-.176],[X,1.226,-.416],.039,iron);
     bar([X,.41,.236],[X,.663,.236],.034,iron);
     bar([X,.698,.184],[X,.772,-.334],.037,iron);
     bar([X,.626,.236],[X,.711,.174],.042,iron);
     bar([X,.712,.153],[X,.776,-.256],.032,brass);
     box(X,.417,0,.105,.06,.652,iron);
   }
   shade(x,z,1.891,.914,.829);
   w.fenceOut(x-1.328,x+1.328,z-.451,z+.38);
 }
 function glass(K,x,z,yaw){
   const b=K.frame(x,z,yaw),{post,bar}=b;
   post(0,0,0,.071,.301,iron,18,.249);
   post(0,.073,0,.164,.218,0x4c5344,12,.131);
   post(0,.212,0,.707,.091,iron,12,.065);
   for(let i=0;i<3;i++){
     const a=i*TAU/3+.336,d=.386*sin(a),k=.386*cos(a);
     bar([d,.029,k],[0,.777,0],.027,iron);
     post(d,0,k,.064,.077,brass,7);
   }
   post(0,.866,0,.389,.079,brass,12);
   for(let y of [.135,.26,.863,1.115,1.244])post(0,y,0,.052,y<.26?.163:.113,brass,12);
   for(let s of [-1,1]){
     bar([0,1.183,0],[s*.166,1.26,0],.053,iron);
     bar([s*.166,1.26,0],[s*.166,1.461,0],.044,iron);
     bar([s*.119,1.401,0],[s*.217,1.401,0],.067,brass,10);
   }
   const axis=d=>[0,1.396+.157*d,-.987*d];
   for(let [start,end,r,c,R=r] of [[-.472,-.388,.091,iron],[-.392,-.357,.108,brass],[-.358,-.221,.079,0x704120],[-.225,.346,.113,0xb18746,.151],[.159,.193,.163,iron],[.349,.385,.176,brass],[.385,.591,.172,iron,.2],[.58,.638,.213,brass],[.623,.649,.187,black]])
     bar(axis(start),axis(end),r,c,14,R);
   K.shade(x,z,.82,.521,.852);K.w.fenceOut(x-.387,x+.387,z-.397,z+.397);
 }
 // A curving midrib with pairs of pointed leaflets keeps the planters
 // three-dimensional at the two ends of the playable promenade.
 function garden(K,x,z,S,type=0){
   const {r,pick,frame,M,w}=K;
   const b=frame(x,z),{post,quad,bar}=b;
   const c=type===0?0x93613f:type===1?0x63746a:0x934330;
   for(let [y,d,h,t,a] of [[0,.36,.073,.372,iron],[.073,.332,.169,.357,c],[.242,.367,.497,.549,c],[.631,.522,.048,.561,cream],[.681,.544,.072,.568,c],[.755,.593,.074,.598,c],[.828,.542,.017,.545,0x443425]]){
     post(0,y*S,0,h*S,d*S,a,14,t*S);
   }
   for(let j=0;j<12;j++){
     const a=j*TAU/12+bias(j),scale=j<5?1:.68;
     const R=r(.496,1.242)*scale,H=r(.33,.86)*(type===2?.56:1);
     const pt=(t,offset=0,wiggle=0)=>{
       const v=t*R+.087+wiggle;
       return [S*(v*sin(a)+offset*cos(a)),S*(.796+t*H+.41*sin(t*PI)-.28*t*t-Math.abs(offset)*.49),S*(v*cos(a)-offset*sin(a))];
     };
     const f=pick([0x567a3a,0x486634,0x81913f,0x427052,0x2b6048]);
     for(let i=0;i<4;i++){
       const v=i/4,u=(i+1)/4;
       const d=t=>.23*Math.max(.018,sin(t*PI))*scale;
       for(let s of [-1,1])quad(pt(v),pt(v,s*d(v)),pt(u,s*d(u)),pt(u),T.flat,tint(f,s<0?.74:1.21),73);
     }
   }
   if(type===0)for(let j=0;j<9;j++){
     const a=j*2.397,h=r(.81,1.852),radius=r(.549,1.357);
     const p=(t,d=0,k=0)=>{
       const v=radius*t+d;
       return [S*(v*sin(a)+k*cos(a)),S*(.83+1.427*h*t-.936*t*t-.104*Math.abs(k)),S*(v*cos(a)-k*sin(a))];
     };
     const c=pick([0x6e8a38,0x819637,0x588242,0x678c53]);
     for(let i=0;i<10;i++){
       const t=i/10,u=t+.108;
       quad(p(t,0,-.011),p(t,0,.011),p(u,0,.011),p(u,0,-.011),T.flat,0x3f6529,73);
       for(let s of [-1,1]){
         const d=.266*sin(t*PI)+.04;
         quad(p(t),p(t+.126,.062,d*s),p(t+.18,.098,d*s),p(u),T.flat,tint(c,r(.792,1.119)),73);
       }
     }
   }
   if(type!==0)for(let j=0;j<13;j++){
     const a=j*2.399,v=r(.163,.681)*S,h=r(1.176,1.578)*S,T0=type===2?0xeab456:j%2?0xde6a4d:0xf1d6a2;
     const X=sin(a)*v,Z=cos(a)*v;
     bar([X*.32,.792*S,Z*.32],[X,h,Z],.016*S,0x59743a,4,.012*S,T.flat,false);
     for(let i=0;i<5;i++){
       const point=(t,d,e)=>[X+S*d*sin(t),h+S*e,Z+S*d*cos(t)],a=i*TAU/5;
       quad(point(a,.013,0),point(a-.617,.084,.043),point(a,.139,.087),point(a+.617,.092,.064),T.flat,T0);
     }
     post(X,h,Z,.055*S,.037*S,0xffc551,5);
   }
   K.shade(x,z,1.213*S,.847*S,.92);
   if(z<4.47)w.fenceOut(x-.519*S,x+.519*S,z-.521*S,z+.521*S);
   function bias(i){return sin(i*41.1)*.26}
 }
 function build(K){
   paving(K);railing(K);pavilion(K);cafe(K);
   K.group('屋上・長椅與望遠鏡');
   seat(K,-3.926,-3.071,.094);
   seat(K,4.008,-3.117,-.096);
   glass(K,-5.976,-1.726,.582);
   glass(K,5.963,-1.729,-.56);
   K.group('屋上・植栽');
   for(let i of [-1,1]){
     garden(K,i*7.283,-2.264,.987,0);
     garden(K,i*2.128,-3.213,.738,1);
     garden(K,i*6.532,4.889,1.107,0);
     garden(K,i*5.191,4.848,.917,2);
   }
   garden(K,-8.254,1.231,1.267);
   garden(K,-7.118,1.774,.868,1);
   garden(K,7.419,3.328,.862,1);
 }
 function lights(cam,mesh){
   for(let [x,y,z,s] of [[6.686,2.16,-4.114,.938],[-6.686,2.16,-4.114,.938],[-8.366,2.844,-.655,.726],[10.318,1.95,-.834,.477],[11.851,1.95,-.05,.475]]){
     const p=[x,y+.009,z+.228],u=mul(cam.right,s),v=mul(cam.up,s);
     mesh.quad(sub(sub(p,u),v),sub(add(p,u),v),add(add(p,u),v),add(sub(p,u),v),T.flat,[1.,.564,.168],F.glow);
   }
 }
 // Share the lantern and the house flag between the playing terrace and
 // the much smaller silhouette visible in the street's photograph mode.
 function lantern(top){
   const stone=(face,x,y,z,w,h,d)=>face.box(x,y,z,w,h,d,cream);
   top.box(0,0,0,2.427,1.931,2.427,[.907,.955,.974],RoofMaterials.ceramic,2.56);
   for(let y of [-.03,.218,1.818,1.991])stone(top,0,y,0,2.606,.141,2.606);
   for(let a of [0,PI/2,-PI/2]){
     const face=top.local(sin(a)*1.215,cos(a)*1.215,a);
     for(let s of [-1,1]){
       stone(face,s*1.083,.268,.02,.143,1.64,.106);
       stone(face,s*1.086,1.661,.04,.216,.159,.154);
     }
     face.disc(0,1.041,.087,.639,0x9a753d,32,.088);
     face.disc(0,1.041,.125,.597,0x473324,32,.057);
     face.panel(0,.452,.145,1.178,1.178,ShowaStreets.marquee,[1.046,1.022,.97],19);
   }
   top.hip(0,2.109,0,2.957,2.957,1.142,0x68a29a,1.4785,1,2.141,RoofMaterials.tiles);
   for(let i=1;i<=4;i++){
     const W=2.964*(1-i/5);
     top.box(0,2.109+i*.228,0,W+.066,.032,W+.066,bronze);
   }
   top.post(0,3.123,0,.211,.112,brass,10,.087);top.post(0,3.329,0,.274,.096,brass,9,.012);
 }
 function pennant(pole,mode){
   // Red house pennant, with the store's circular 榮 device.
   for(let i=0;i<10;i++){
     const a=i/10,d=(i+1)/10;
     const p=(t,h)=>[-.052-1.38*t,5.384+h-.139*t,.16*sin(t*5.11)];
     pole.quad(p(a,0),p(d,0),p(d,.889),p(a,.889),T.flat,0x9b3128,mode,uvBox(a,0,d,1));
   }
   for(let i=0;i<8;i++){
     const a=.254+i*.069,d=a+.069;
     const p=(t,h)=>[-.052-1.38*t,5.452+h-.139*t,.16*sin(t*5.11)+.026];
     pole.quad(p(a,0),p(d,0),p(d,.759),p(a,.759),ShowaStreets.badge,white,mode,uvBox(i/8,0,(i+1)/8,1));
   }
 }
 function exterior(w,street,sign){
   // The street silhouette is the stair housing and a single oblique
   // lantern. The terrace and its pennant carry the same store device.
   w.group('菊元・屋上塔屋');
   const roof=street.local(0,0,0,21.986);
   const room=roof.local(-2.213,-9.737,-PI/4);
   room.box(0,.005,0,5.602,1.763,4.631,[1.209,1.19,1.097],T.ashlar,2.06);
   for(const h of [.166,1.579,1.846])room.box(0,h,0,5.824,.133,4.872,h>1.7?cream:0x6d7162);
   for(const side of [room.local(0,2.345),room.local(2.822,0,PI/2)]){
     for(let i=-1;i<=1;i++)side.panel(i*1.236,.475,.013,.903,1.013,ShowaStreets.glass,white,18);
   }
   const b=roof.local(1.438,-4.674,-PI/4);
   b.box(0,0,0,2.237,2.608,2.237,[1.181,1.186,1.139],T.ashlar,2.084);
   for(const h of [.028,.256,2.388,2.546])b.box(0,h,0,2.401,.114,2.401,h===.256?ochre:cream);
   for(const a of [0,PI/2,PI,PI*1.5]){
     const side=b.local(sin(a)*1.137,cos(a)*1.137,a);
     side.disc(0,1.351,.063,.714,0x7e532c,24,.084);
     side.panel(0,.657,.074,1.388,1.388,sign,[1.103,1.049,.984],19);
   }
   b.hip(0,2.631,0,2.925,2.925,1.083,[.636,.809,.778],1.4625,1,2.1,T.slate);
   for(let i=1;i<4;i++){
     const width=2.936*(1-i*.25);
     b.box(0,2.632+.27*i,0,width+.027,.032,width+.027,bronze);
   }
   b.post(0,3.677,0,.291,.111,brass,10,.048);
   b.post(0,3.94,0,.582,.057,iron,8,.017);
 }
 return {frame,build,lights,exterior};
})();
