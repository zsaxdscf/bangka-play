'use strict';
// The long street and its perpendicular lanes are a single plan. Every view,
// including the zoomed-in ones, sees the same houses, rooflines and traffic.
const RoofCity=(()=>{
 const road=[.74,-6.86,-.592],g=-10.53;
 const walls=[0xf3daac,0xc99676,0xebd6b0,0xb7b6a3,0xdbc79c,0x9c6f59,0xd9aa79,0xccae92,0xaea68f];
 const roofColors=[0x878988,0xb48168,0x868e87,0x779092,0xa29d92,0x887a6d,0x68767c,0xb06747];
 const sand=0xe9d4ab,green=0x43635e,iron=0x353334;
 function shop(K,f,W,D,levels,style,detail){
   const {pick,r,M}=K,{pane,box,hip,stone,panel,post}=f;
   const color=pick(walls),tile=pick(roofColors),corner=style===3;
   const dy=r(1.397,1.746),H=levels*dy+.201;
   const hipRoof=style<2,columns=Math.max(2,Math.round(W/(corner?1.59:1.937))),step=W/columns;
   const eaves=hipRoof?.093:.22;
   box(0,0,-D/2,W,H,D,color,T.ashlar,2.756);
   function face(a,width,n,k,side=false){
     const pitch=width/n;
     for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
       const x=(i+.5)*pitch-width*.5;
       a.pane(x,.133+dy*j,.013,pitch+.006,dy,j===0&&detail?3:k,tint(color,1.145),M.bay);
     }
     if(!detail)return;
     if(!hipRoof){
       for(let i=0;i<=n;i++){
         const x=i*pitch-width/2;
         a.box(x,.152,.049,i===0||i===n?.225:.163,H+.018,.214,sand);
         a.box(x,H-.406,.109,.238,.304,.173,tint(sand,.75));
         if(i%2===0)a.box(x,H+.16,.033,.266,.367,.321,sand);
       }
       for(let j=1;j<levels;j++)a.box(0,dy*j+.049,.108,width+.066,.105,.258,sand);
     }
     if(side)return;
     const shops=Math.max(1,Math.floor(n/2));
     for(let j=0;j<shops;j++){
       const u=(j+.5)*width/shops-width*.5,l=width/shops;
       if(r()<.81){
         const col=pick([0x9c382b,0x4e675d,0xa47938,0x416174,0x984929]);
         a.panel(u,1.172,.73,l-.123,.323,T.flat,col,0,standardUV,.646);
         a.box(u,1.031,.724,l-.113,.156,.054,tint(col,.83));
       }
       const k=pick([4,5,7,8,9,11]);
       a.panel(u,1.518,.274,l-.292,.433,ShowaStreets.enamel,white,19,ShowaStreets.stripe(k));
     }
     if(!hipRoof&&r()<.72){
       const s=r()<.5?1:-1,sign=a.local(s*width*.341,.437,s*PI*.5);
       for(let h of [1.94,H-.25])sign.box(0,h,0,.87,.077,.077,iron);
       sign.box(0,1.925,0,.609,H-1.97,.128,pick([0x7e2d22,0x293f50,0x4a3730]));
       for(let j=0;j<4;j++)sign.panel(0,2.002+j*(H-2.22)/4,.073,.167,.116,T.flat,0xffd580,19);
     }
   }
   face(f,W,columns,style%3);
   for(let s of [-1,1]){
     const a=f.local(s*W*.5,-D*.5,s*PI/2);
     if(corner||s===1&&r()>.28)face(a,D,Math.max(2,Math.floor(D/2)),style%3,true);
     else if(detail){
       for(let j=0;j<3;j++)a.pane((j-1)*D*.286,H-1.372,.021,.681,.97,0);
     }
   }
   if(hipRoof){
     hip(0,H,-D/2,W+eaves,D+.34,r(.634,1.429),tile,style===0?.02:W*.276,detail,2.11);
     if(r()<.6){
       const u=W*.303;
       box(u,H+.166,-D*.36,.376,1.137,.429,0xaa6847,M.brick,1.53);
       box(u,H+1.28,-D*.36,.459,.134,.5,sand);
     }
     if(detail&&levels>1){
       box(0,H-.224,.09,W+.185,.127,.274,0x5c3e32);
       for(let j=0;j<columns;j++)box((j+.5)*step-W*.5,H-.251,.095,.107,.242,.471,0x483328);
     }
   }else{
     const base=H+.133;
     box(0,H-.017,-D*.5,W+.206,.189,D+.304,tint(color,.873));
     box(0,base,-D*.5,W-.128,.049,D-.178,0x786c60);
     for(let s of [-1,1]){
       box(0,base,-D/2+s*(D/2-.054),W+.055,.308,.204,color);
       box(s*(W*.5-.033),base,-D/2,.181,.308,D,sand);
     }
     if(corner){
       const width=W*.551;
       box(0,H+.224,.074,width,.562,.178,sand);
       box(0,H+.758,.077,width+.144,.114,.243,color);
       box(0,H+.236,.171,width*.76,.374,.055,0x574031);
       panel(0,H+.266,.212,width*.732,.327,ShowaStreets.enamel,white,19,ShowaStreets.stripe(pick([4,5,8,9])));
     }
     if(r()<.826){
       const w=W*r(.19,.34),x=W*r(-.18,.253),d=D*.286;
       box(x,base,-D*.63,w,.74,d,tint(color,.902));
       box(x,base+.728,-D*.63,w+.166,.09,d+.223,0x8b8e7f);
       pane(x,base+.113,-D*.484,w*.552,.471,2);
       if(r()<.4)post(x,base+.787,-D*.651,r(.889,2.44),.023,iron,5);
     }
   }
 }
 // A civic block with an arcaded basement, projecting bays, tall pilasters
 // and a dormered mansard, as in the town-side photographs of the avenue.
 function bank(K,f,W,D){
   const {M}=K,{box,stone,hip}=f;
   const H=5.917;
   box(0,.033,-D/2,W,H,D,0xc7b28e,T.ashlar,2.311);
   for(let h of [1.544,4.928,5.322,H])stone(0,h,-D/2,W+.188,.16,D+.182,sand);
   hip(0,H+.13,-D/2,W+.201,D+.197,1.598,0x879182,1.06,1,2.6);
   function front(b,w,n){
     let step=w/n;
     for(let i=0;i<n;i++){
       const x=(i+.5)*step-w/2;
       b.pane(x,.21,.02,step*.817,1.235,2);
       b.pane(x,1.844,.02,step*.681,2.888,0);
       b.pane(x,5.486,.02,step*.634,.431,0);
       b.stone(x,1.779,.113,step*.878,.148,.282,sand);
       b.stone(x,4.768,.148,step*.843,.116,.311,sand);
       if(i%2===1){
         b.box(x,6.089,-.531,.768,.868,.797,0xab9e84);
         b.pane(x,6.122,-.125,.509,.738,1);
         b.hip(x,6.928,-.552,.941,1.071,.219,0x7a6b60,.469);
       }
     }
     for(let i=0;i<=n;i++){
       const x=i*step-w/2;
       b.stone(x,1.624,.085,.25,3.415,.256,sand);
       b.stone(x,4.712,.112,.391,.24,.315,0xf4e8c7);
     }
   }
   front(f,W,Math.round(W/1.49));for(let s of [-1,1])front(f.local(W*s*.5,-D*.5,s*PI/2),D,Math.round(D/1.57));
 }
 function boulevard(K,f){
   const {group,r,pick}=K;
   group('榮町・並木道');
   const {box,floor,post}=f;
   floor(0,.02,-48.374,9.2,99.691,80,[.842,.877,.91],uvBox(0,0,2,17));
   for(let z of [-18.33,-43.43])floor(0,.035,z,154,5.11,80,[.753,.766,.769],uvBox(0,0,22,1));
   for(let s of [-1,1]){
     box(s*4.68,.032,-45.215,1.151,.117,93.704,0xbeb099,T.ashlar,2.5);
     for(let j=0;j<12;j++){
       let z=-3.433-4.476*j;
       if(Math.abs(z+18.33)<1.87||Math.abs(z+43.43)<1.76)continue;
       const x=s*4.136;
       post(x,.116,z,2.66,.045,iron,6);
       f.lamp(x,2.759,z,1.119,.072);
       post(x,.103,z,.474,.118,green,7,.08);
       for(let u of [-1,0,1]){
         f.bar([x,2.327,z],[x,2.749-.262*Math.abs(u),z+u*.26],.033,iron,5);
         post(x,2.713-.262*Math.abs(u),z+u*.26,.215,.116,0xffeec5,7);
         f.panel(x,2.718-.262*Math.abs(u),z+u*.26+.079,.169,.181,T.flat,0xffcf89,65);
       }
       f.grove(s*4.762,z-1.623,r(2.356,3.962),.132,1);
     }
   }
   for(let i=0;i<8;i++){
     let z=-2-7.7*i,x=4.912;
     post(x,0,z,4.72,.061,0x573e30,7);box(x,4.39,z,1.063,.054,.083,iron);
     if(i<7)for(let k of [-1,1]){
       const p=t=>[x+k*.436,4.463-.281*sin(t*PI),z-7.7*t];
       for(let j=0;j<4;j++)f.bar(p(j/4),p((j+1)/4),.012,iron,3,.012,T.flat,false);
     }
   }
   for(let i=0;i<41;i++){
     const z=r(-53,-7),x=(i%2?1:-1)*r(4.168,5.101);
     post(x,.152,z,.326,.087,0x292327,5,.081);
     post(x,.466,z,.249,.11,pick([0x394741,0x28393a,0x997c5e,0xe8d5ae]),5,.068);
     post(x,.71,z,.138,.072,0xb6896e,5);
     post(x,.835,z,.045,r(.097,.162),pick([0x36271e,0xad8b54,0xdbd5b9]),6);
   }
 }
 function block(K,f,lo,hi,far,near,quality=1){
   const {r,pick,group}=K;
   group('榮町・街廓');
   const W=hi-lo,D=near-far;
   const count=Math.max(1,Math.floor(W/r(4.51,6.39)));
   for(let j=0;j<count;j++){
     const d=Math.min(D,r(4.14,6.298)),z=near-r(.038,.582);
     const b=f.local(lo+(j+.5)*W/count,z);
     shop(K,b,W/count-.112,d,pick(quality?[2,2,2,2,3]:[1,2,2]),pick([0,1,1,2,2,3]),quality);
     if(D>10.73)shop(K,f.local(lo+(j+.457)*W/count,far+.36,PI),W/count-.137,Math.min(D-d-.947,r(4.07,5.813)),2,pick([0,1,2]),0);
   }
   if(D>14.21)for(let j=0;j<4;j++)f.grove(r(lo,hi),(near+far)/2,r(2.989,5.216),.023,1);
 }
 function continuation(K,f){
   const {M}=K,r=rng(171935);
   const pick=arr=>arr[Math.floor(r(0,arr.length))];
   K.group('南街・天際');
   // Keep the avenue open beyond the office. A short stack of ever smaller
   // lots, a cross street and two staggered rows of trees form its vanishing point.
   f.floor(0,.026,-97.64,9.234,28.312,80,[.813,.864,.877],uvBox(0,0,2,5));
   f.floor(0,.04,-90.838,55.41,5.724,80,[.841,.859,.903],uvBox(0,0,9,1));
   for(let sign of [-1,1])for(let j=0;j<14;j++){
     const z=-53.26-j*3.258;
     if(z< -88&&z> -93)continue;
     const x=sign*3.291;
     f.post(sign*4.15,.041,z,2.312,.054,iron,6,.046);
     f.bar([sign*4.15,2.219,z],[x,2.731,z],.05,iron,5,.04,T.flat,false);
     f.post(x,2.689,z,.176,.104,0xffe7ae,6);
     f.panel(x,2.648,z+.093,.186,.271,T.flat,0xffe5ac,65);
     f.lamp(x,2.759,z,.982,.068);
   }
   function row(a,x,z,count,step,h0,h1,rot=0){
     const t=a.local(x,z,rot);
     for(let i=0;i<count;i++){
       const wide=step*r(.866,.962),depth=r(3.01,5.527),H=r(h0,h1);
       const m=t.local(i*step,r(-.41,.448),r(-.051,.074));
       const shade=pick(walls),tile=pick(roofColors),bays=wide>4.14?3:2;
       m.box(0,0,-depth/2,wide,H,depth,shade,T.ashlar,2.36);
       for(let j=0;j<bays;j++){
         const X=wide*((j+.5)/bays-.5);
         m.pane(X,H-1.709,.026,wide/bays,1.533,(i+j)%4,tint(shade,1.075),M.bay);
         if(H>3.266)m.pane(X,H-3.222,.026,wide/bays,1.423,i%3,tint(shade,.952),M.bay);
       }
       const side=m.local(-wide/2,-depth*.5,-PI/2);
       for(let j of [-1,1])side.pane(j*depth*.221,H-1.706,.017,depth*.338,1.396,0,tint(shade,1.069),M.bay);
       if(r()<.716){
         m.hip(0,H,-depth*.5,wide+.151,depth+.214,r(.538,1.281),tile,r()<.49?.024:wide*.28,0);
         m.box(0,H-.067,.014,wide+.085,.118,.18,tint(tile,.54));
       }else{
         m.box(0,H,-depth*.5,wide+.217,.156,depth+.279,tint(shade,.998));
         m.box(0,H+.098,-.037,wide+.12,.367,.136,shade);
       }
       if(r()<.364)m.box(wide*.194,H+.023,-depth*.426,.276,1.238,.341,0x7e4d36);
       if(r()<.341)m.grove(wide*.514,.632,r(2.548,4.484),.034,0);
     }
   }
   row(f,-26.715,-94.564,6,3.893,1.862,3.467);
   row(f,7.59,-94.14,6,4.537,2.136,4.812);
   row(f,-8.623,-102.133,6,3.531,2.564,4.172);
   for(let j=0;j<21;j++){
     const z=r(-104.438,-92.633),s=j%2?1:-1;
     f.grove(s*r(2.931,6.64),z,r(1.89,4.71),0,1);
   }
   for(let j=0;j<19;j++){
     const u=-87.479+j*2.52;
     f.grove(u,r(-53.212,-49.849),r(3.34,6.19),0,0);
   }
   K.group('城內・背街');
   row(f,-66.174,-1.668,8,4.471,3.561,5.673);
   row(f,-61.881,6.29,9,4.466,3.11,5.621);
   row(f,-56.431,14.431,8,5.531,2.74,4.467);
   row(f,-61.33,21.335,7,5.071,3.12,4.491);
   row(f,-30.467,5.71,5,4.35,2.137,5.147);
   row(f,-44.122,-69.341,3,3.947,3.693,5.339);
   row(f,-30.982,-46.32,4,4.294,2.48,3.379);
   for(let j=0;j<33;j++){
     const x=r(-59.552,-10.796);
     f.grove(x,r(-1.729,1.192),r(3.198,6.327),.048,1);
   }
   // The tree belt and small tiled annexes break up the gap behind the park.
   for(let j=0;j<33;j++){
     const u=r(-64,-32),z=r(-69.628,-59.78);
     f.grove(u,z,r(3.692,7.14),.16,0);
   }
 }
 function longView(K){
   const {w,group,r,pick,frame,M}=K;
   const a=frame(),{floor,box,hip}=a;
   group('sky');
   for(let i=0;i<32;i++){
     const p=(n,y)=>[171*cos(n*TAU/32),y,171*sin(n*TAU/32)];
     w.quad(p(i,-23),p(i+1,-23),p(i+1,113),p(i,113),T.flat,white,16);
     w.quad(p(i,113),p(i+1,113),[0,113,0],[0,113,0],T.flat,white,16);
   }
   // Independent profiles wrap around the basin. The receding ridges overlap
   // in screen space, so the contours shift when a player changes position.
   for(let j=0;j<4;j++){
     const R=151-j*13.5,N=906;
     const bump=(x,h)=>Math.max(0,1-Math.abs(x)/h);
     function position(i){
       const a=i%N/N*TAU,c=cos(a),s=sin(a),k=a+j*3.18;
       const n=2.47*cos(k*7)+1.74*sin(k*13)+.787*cos(k*37)+.42*cos(k*79)+.31*sin(k*161)+.21*cos(k*302);
       const u=a-PI;
       const peak=(j===1?1:.19)*(bump(u+.126,.433)*5.34+bump(u+.152,.211)*3.39+bump(u+.083,.118)*3.1+bump(u+.174,.052)*2.64+bump(u+.44,.128)*2.38);
       const y=9.86-j*3.873+n*(.683+.238*cos(k*3.0))+peak*1.169-5.15*bump(u,.988)+1.337*sin(a*4.0+j*.951);
       // Keep the first ridge beyond the whole bend of the river, so
       // the ground beneath the farthest trees stays visible when panned.
       const radius=R+(6.41+j*6.231)*smooth(-.111,.71,-c);
       return [radius*s,5.812+(y-5.812)*radius/R,-radius*c];
     }
     for(let i=0;i<N;i++){
       const a=position(i),b=position(i+1);
       const hue=.764-j*.128;
       w.quad([a[0],-13,a[2]],[b[0],-13,b[2]],b,a,T.flat,
         [[hue,j/3,0],[hue,j/3,0],[hue,j/3,1],[hue,j/3,1]],68);
     }
   }
   group('城外・遠景');
   floor(0,g-.122,0,208,210,T.grass,[.697,.733,.633],uvBox(0,0,49,50));
   // The lower courses are intentionally dark to meet the belts of trees.
   for(let n=0;n<3;n++){
     let angle=-1.936;
     while(angle<1.932){
       const W=r(3.132,8.523),R=100-n*8.89+r(-1,1.517),x=R*sin(angle),z=-R*cos(angle);
       angle+=(W+.233)/R;
       const lateral=(x-road[0])*cos(road[2])-(z-road[1])*sin(road[2]);
       if(z< -32&&((x>0&&x<67&&R<99)||Math.abs(lateral)<15.5))continue;
       const f=frame(x,z,Math.round(-angle/.637)*.637+r(-.248,.202));
       const h=r(2.348,5.933),d=r(3.664,7.132);
       f.box(0,g,0,W,h,d,pick(walls),T.ashlar,4.612);
       for(let j=0;j<3;j++)f.pane((j-1)*W/3,g+h-1.729,d*.5+.018,W*.324,1.456,(j+n)%3,[.857,.862,.884],M.bay);
       if(r()<.76)f.hip(0,g+h,0,W+.088,d+.114,r(.524,1.388),pick(roofColors),W*.227,0);
       else f.box(0,g+h,0,W+.117,.223,d+.181,sand);
       if(r()<.594)f.grove(W*.442,d*.474,r(4,7.9),g,0);
       if(r()<.154)f.box(W*.287,g+h,0,.482,r(1.282,3.14),.583,0x955a47);
     }
   }
   for(let n=0;n<32;n++){
     let x=r(-64,64),z=r(-83,-71);
     if(x>-4&&x<48)continue;
     a.grove(x,z,r(6.36,9.811),g,0);
   }
 }
 function build(K){
   const {group,r,frame}=K;
   longView(K);
   const f=frame(...road,g);
   boulevard(K,f);
   // Near rows turn their façades to the pavement. Farther parcels include
   // tiled shop roofs, projecting false fronts, alleys and arcaded corners.
   for(let sign of [-1,1]){
     const A=sign===1?5.49:-5.49;
     const face=(z)=>f.local(A,z,-sign*PI/2);
     group('榮町・街角');
     for(let [lo,hi] of [[-15.58,-.44],[-40.63,-21.237],[-55.44,-46.21]]){
       if(sign<0&&lo<-42)continue;
       if(sign<0&&lo< -18){
         bank(K,face(-32.77),11.72,6.32);
         shop(K,face(-23.71),5.304,5.72,2,3,1);continue;
       }
       if(sign>0&&lo< -42){bank(K,face(-50.143),8.176,7.114);continue}
       const n=lo<-18?4:3;
       for(let i=0;i<n;i++){
         const k=sign>0?[3,1,3,2][i]:[2,1,0][i];
         shop(K,face(mix(lo,hi,(i+.5)/n)),(hi-lo)/n-.083,r(4.417,6.137),i%3===0?3:2,k,1);
       }
     }
   }
   block(K,f,-32.482,-12.153,-15.472,-2.11);
   block(K,f,-59.927,-35.142,-14.311,-6.626,0);
   block(K,f,-30.4,-13.11,-40.544,-28.684,1);
   block(K,f,-31.869,-13.421,-27.08,-21.162,1);
   block(K,f,-72.82,-35.965,-67.128,-52.551,0);
   block(K,f,-46.274,-37.722,-83.77,-69.937,0);
   block(K,f,-83.311,-72.026,-45.12,-14.12,0);
   block(K,f,12.138,34.052,-15.478,-4.24);
   block(K,f,12.323,31.239,-40.569,-21.273);
   block(K,f,34,61.438,-39.341,-23.887,0);
   block(K,f,15.41,49.42,-54.462,-46.348,0);
   block(K,f,5.795,25.42,-73.532,-57.62,0);
   block(K,f,5.795,26.237,-87.352,-77.116,0);
   group('官廳街・外周');
   // The road passes the west end. Its near edge is framed by street trees.
   for(let i=0;i<29;i++){
     f.grove(r(9.6,45),r(-44.74,-41.36),r(2.56,5.91),.08,1);
     f.grove(r(-35,-5.092),r(-50.829,-46.067),r(2.621,5.732),.081,1);
   }
   for(let j=0;j<13;j++)for(let s of [-1,1]){
     f.grove(s*r(4.675,5.166),-54.143-j*3.613,r(2.674,4.261),.103,1);
   }
   RoofMonuments.museum(K,-22.429,-62.371,g-.085);
   RoofMonuments.office(K,f.local(-28,-70,-PI*.5));
   continuation(K,f);
   north(K);
 }
 function north(K){
   const {r,group,pick,frame,M}=K;
   const n=frame(0,8,PI,g);
   group('淡水河・岸線');
   // Farmland and a broken river bank. Only a silver strip of the river is
   // visible beyond the tightly packed low roofs, as in the NTU postcard.
   n.floor(0,-.128,-104.338,173,29.92,T.grass,[.611,.716,.637],uvBox(0,0,29,7));
   const near=x=>-62.73+.188*x+1.42*sin(x*.169)+.75*sin(x*.316);
   const far=x=>-79.73+.087*x+1.71*sin(.249*x+.492);
   const strip=(fn,offset,col)=>{
     for(let i=-82;i<82;i+=2){
       let x=i+2,z=fn(i),u=fn(x);
       n.quad([i,.187,z],[x,.187,u],[x,.306,u+offset],[i,.306,z+offset],T.flat,col);
     }
   };
   strip(near,2.581,0x97885a);strip(far,-3.466,0x5e7859);
   for(let i=-82;i<82;i+=2){
     const x=i+2;
     n.quad([i,.147,near(i)+.263],[x,.147,near(x)+.263],[x,.147,far(x)-.448],[i,.147,far(i)-.448],T.flat,0x7899aa,70);
     for(let j=0;j<3;j++){
       const z=far(i)-3.791-5.22*j;
       n.floor(i,.068,z,2.016,5.47,T.grass,tint(pick([0x87a088,0x5c755a,0x889272]),1.21));
     }
     if(r()<.83)n.grove(i+r(-.64,.614),far(i)-r(1.1,6.94),r(1.254,4.43),.1,0);
     if(r()<.299){
       const d=far(i)-r(5.46,12.15),h=r(1.081,2.286);
       n.box(i,0,d,3.239,h,2.422,pick(walls));
       n.hip(i,h,d,3.463,2.521,.68,pick(roofColors),1.228,0);
       for(let side of [-1,1])n.pane(i+.741*side,h*.135,d+1.241,1.007,h*.726,2,[.88,.848,.841],M.bay);
       n.box(i,h-.061,d+1.239,3.437,.121,.164,0x73553a);
     }
     if(i%4===0){
       const woods=rng(i+92116);
       for(let j=0;j<4;j++)n.grove(i+woods(-2.76,2.13),far(i)-woods(8.637,15.106),woods(2.861,6.452),.154,0);
     }
     if(r()<.654)n.grove(i+r(-.671,.376),near(i)+r(1.32,3.771),r(1.36,3.233),.268,0);
   }
   // Battened sails in the exposed parts of the channel. A low, tapered
   // hull rests in the water instead of balancing on a rectangular base.
   for(let [x,z,scale,yaw] of [[-19.73,-80.12,.848,.257],[1.106,-72.218,1.151,-.341],[16.73,-68.938,.679,.473],[20.42,-66.119,.519,.154]]){
     const m=n.local(x,z,yaw),s=scale;
     m.floor(0,.169,1.338*s,5.728*s,6.47*s,T.flat,white,standardUV,76);
     for(let j of [-1,1]){
       const pt=t=>[s*t,.172+s*(.327+.071*t*t),j*.421*s*(1-t*t*.284)];
       for(let i=-2;i<2;i++){
         const a=i*.906,b=a+.906;
         m.quad([s*a,.116,pt(a)[2]*.693],[s*b,.116,pt(b)[2]*.693],pt(b),pt(a),T.flat,j<0?0x4a3930:0x734832);
         m.bar(pt(a),pt(b),.044,0x493b29,4,.047,T.flat,false);
       }
     }
     m.floor(0,.175+.302*s,0,2.987*s,.564*s,T.flat,0x664631);
     m.box(.911*s,.17+.27*s,0,.774*s,.23*s,.562*s,0x6f4d31);
     m.hip(.927*s,.163+.484*s,0,.921*s,.67*s,.16*s,0x5b4835,.367*s,0);
     m.post(.384*s,.261,0,3.911*s,.038,0x453223,5);
     const line=t=>[s*(.498-1.967*(1-.311*t*t)),.297+s*(.503+2.827*t+.374*t*t),.28*s*sin(t*PI)];
     const side=t=>[.453*s,.297+s*(.526+2.536*t),.01];
     for(let j=0;j<5;j++){
       const a=j/5,b=(j+1)/5;
       m.quad(line(a),side(a),side(b),line(b),T.flat,j%2?0xe3d2a7:0xcead73);
       m.bar(line(a),side(a),.028,0x70523a,4,.025,T.flat,false);
     }
     m.bar(line(1),[.384*s,.227+s*3.759,0],.023,0x5d4834,4,.018,T.flat,false);
     m.bar([.378*s,3.898*s,0],[s*1.677,.667,0],.018,0x423b30,3,.011,T.flat,false);
   }
   group('城西・屋根');
   // Houses along the bank are low. The second lanes have both shop houses
   // with attics and parapeted blocks. Dress their *sides* as well as fronts.
   const small=rng(83031),slate=[0x748788,0x887569,0x57686b,0x9a5540,0x7d5143,0x60656e];
   for(let i=0;i<5;i++)for(let j=0;j<24;j++){
     const X=(j-12)*5.65+small(-.26,.26),Z=near(X)+6.689+6.232*i+small(-.404,.413);
     if(Z>-29.623&&Math.abs(X)<32)continue;
     const m=n.local(X,Z,small(-.272,-.096)+(i===3?.095:0));
     const H=small(1.892,3.26)+.268*i-(i===0?.679:0),D=small(3.86,5.161),W=small(4.419,5.194);
     const main=pick(walls),tile=slate[Math.floor(small(0,slate.length))];
     const flat=i>1&&small()<.191,detail=i>=2&&Math.abs(X)<37;
     const wood=0x533d30;
     m.box(0,.053,0,W,H,D,main,T.ashlar,2.124);
     const front=m.local(0,D/2+.016),tone=tint(main,1.021);
     const k=flat?1:(i*j+j)%2===0?0:2,y=Math.max(.157,H-1.613);
     for(let l=-1;l<=1;l++)front.pane(l*W*.298,y,0,W*.294,Math.min(H-.147,1.492),k,tone,M.bay);
     for(let sign of [-1,1]){
       const side=m.local(sign*(W*.5+.011),0,sign*PI/2);
       if(i||j%2)for(let l of [-1,1])side.pane(l*D*.211,y+.139,.007,D*.262,Math.min(1.082,H*.603),k,tone,M.bay);
     }
     if(!flat){
       const h=small(.737,1.484),run=small()<.591?1.622:.128;
       m.hip(0,H+.088,0,W+.243,D+.327,h,tile,run,0,2.23);
       m.box(0,H+h+.048,0,W-2*run+.476,.126,.148,tint(tile,.671));
       front.box(0,H-.109,.117,W+.287,.189,.216,wood);
       if(detail){
         for(let sign of [-1,1]){
           m.box(sign*(W/2+.086),H-.011,0,.112,.118,D+.394,tint(tile,.69));
           m.box(sign*(W/2-run+.163),H+h+.079,0,.087,.197,.196,0x453f36);
         }
         if(i>2&&j%4===0){
           m.box(.543,H+.218,D*.214,.962,.761,1.283,0x84674f);
           m.pane(.543,H+.334,D*.214+.654,.754,.562,2);
           m.hip(.543,H+.936,D*.214,1.133,1.539,.369,tile,.079,0);
         }
         front.box(0,y,.054,W-.039,.116,.294,wood);
       }
     }else{
       m.box(0,H,0,W+.227,.151,D+.203,0xd5c3a0);
       m.floor(0,H+.157,0,W-.276,D-.103,T.ashlar,[.761,.784,.733],uvBox(0,0,2,3));
       for(const sign of [-1,1]){
         m.box(0,H+.139,sign*D*.487,W,.343,.148,main);
         m.box(sign*W*.495,H+.136,0,.134,.339,D,main);
       }
       m.box(-.854,H+.131,-.979,1.273,.825,1.12,tone,T.ashlar,1.761);
       m.box(-.854,H+.912,-.979,1.431,.117,1.274,tint(sand,.811));
       m.pane(-.854,H+.263,-.409,.736,.559,2);
       front.box(0,H+.151,0,2.326,.691,.111,main);
       front.box(0,H+.821,0,2.474,.121,.214,sand);
       front.box(0,H+.389,.113,1.977,.278,.06,0x765537);
     }
     if(small()<.434)m.grove(W*.507,D*.567,small(1.82,4.647),.033,detail?1:0);
     if((j+3*i)%8===0){
       m.box(1.591,H,-.68,.414,2.111,.418,0x9a664f,M.brick,1.54);
       m.box(1.591,H+2.036,-.68,.517,.146,.529,0x4c3b31);
     }
   }
   // Low long frontage on the left and light three-storey masonry beyond.
   // Deliberately avoid assigning undocumented names to individual lots.
   group('城西・官舍街');
   const q=n.local(-1,-.85,-.151);
   q.floor(0,.042,-18.768,79.9,3.681,80,[.82,.846,.896],uvBox(0,0,13,1));
   q.floor(-2.02,.057,-14.491,4.02,24.81,80,[.853,.908,.911],uvBox(0,0,1,5.1));
   for(let j=-5;j<=5;j++){
     const x=j*5.267+.36,z=-20.136;
     q.post(x,.053,z,2.437,.044,0x493f32,6);
     q.post(x,2.457,z,.272,.113,0xffdfab,6);
     q.lamp(x,2.573,z,.927,.077);
   }
   const low=q.local(-14,-24.39,-.024);
   low.box(0,0,0,18.54,4.81,6.48,0xb89573,T.ashlar,2.21);
   for(let h of [0,2.318,4.672])low.stone(0,h,0,18.73,.21,6.642);
   for(let h of [.291,2.534])for(let j=-6;j<=6;j++)low.pane(j*1.387,h,3.271,1.41,2.143,0,white,M.bay);
   low.hip(0,4.877,0,18.961,6.791,.988,0x78868a,2.041);
   for(let x of [-7.42,-3.51,.34,4.19,8.08]){
     low.box(x,5.081,.18,.546,1.028,.616,0x8d6d53);
     low.box(x,6.065,.18,.615,.134,.698,0x453b32);
   }
   const side=q.local(5.717,-26.58,.069);
   side.box(0,.016,0,7.664,6.471,5.114,0xd4cdb6);
   for(let y of [0,1.981,4.113])for(let i=-1;i<=1;i++)side.pane(i*2.451,y+.23,2.57,2.383,1.813,1,white,M.bay);
   for(let y of [4.121,6.312,6.716])side.stone(0,y,0,7.899,.17,5.414);
   for(let v of [-1,1]){
     side.box(0,6.712,v*2.538,7.731,.441,.151,0xbfb699);
     side.box(v*3.789,6.712,0,.143,.441,5.071,0xbfb699);
     const end=side.local(v*3.844,0,v*PI/2);
     for(let l of [-1,1])for(let y of [.217,2.24,4.331])end.pane(l*1.248,y,.015,2.252,1.764,1,white,M.bay);
   }
   side.box(-1.534,6.846,-.93,2.377,1.229,1.824,0xb1a481);
   side.box(-1.534,8.014,-.93,2.554,.114,1.976,0x897e69);
   side.pane(-1.534,7.021,.036,1.974,.826,2,[1.102,1.104,1.102],M.bay);
   for(let i=0;i<23;i++){
     const x=-32+i*2.94;
     if(Math.abs(x+1)<3.346)continue;
     q.grove(x,r(-21.42,-20.07),r(2.19,4.939),.081,1);
   }
   block(K,q,-29.76,-4.344,-16.17,-7.731,1);
   block(K,q,1.413,29.74,-16.341,-5.784,1);
   block(K,q,11.517,32.4,-29.013,-22.823,0);
   block(K,q,-23.31,-5.91,-6.336,1.63,0);
 }
 // A handful of cars pass below the railing. They share the avenue's axes.
 function motion(mesh,cam,t){
   const [ox,oz,a]=road,c=cos(a),s=sin(a);
   const q=(l,r,u,v,col,mode=0)=>mesh.quad(l,r,u,v,T.flat,col,mode);
   if(cam.look!==3){
     for(let j=0;j<5;j++){
       const dir=j%2?1:-1,X=dir*1.782,phase=(t*(j%2?1.82:2.27)+j*17.639)%92,Z=(dir===1?phase-92:-phase);
       const p=(x,y,z)=>[ox+(X+x)*c+(Z+z*dir)*s,g+y,oz-(X+x)*s+(Z+z*dir)*c];
       const col=[0x334346,0x5e3930,0x2a3333,0x685336,0x28313a][j];
       function box(y,z,w,h,d,col){
         const l=z-d,b=z+d;
         for(let k of [-1,1]){
           q(p(w*k,y,l),p(w*k,y,b),p(w*k,y+h,b),p(w*k,y+h,l),col);
           const u=z+k*d;
           q(p(-w,y,u),p(w,y,u),p(w,y+h,u),p(-w,y+h,u),col);
         }
         q(p(-w,y+h,b),p(w,y+h,b),p(w,y+h,l),p(-w,y+h,l),col);
       }
       box(.118,0,.364,.33,.918,col);
       box(.432,-.264,.353,.316,.523,0x536973);
       box(.724,-.265,.383,.109,.583,0x313434);
       for(let u of [-1,1]){
         box(.102,u*.613,.397,.188,.188,0x21201f);
         const x=u*.242;
         q(p(x-.05,.309,.937),p(x+.05,.309,.937),p(x+.05,.409,.937),p(x-.05,.409,.937),0xffdf95,65);
       }
       q(p(-.526,.062,1.083),p(.434,.062,1.083),p(.434,.062,-.928),p(-.526,.062,-.928),0x54483e);
     }
   }
   // Swifts bank and glide with separate elbow and wingtip motions.
   if(cam.dusk>.766)return;
   const sign=cam.look===3?-1:1;
   for(let j=0;j<9;j++){
     const k=j<5?0:1,i=j-k*5,v=t*(k?1.209:-1.567)+i*1.831;
     const x=sign*((v+(k?42:3)+1040)%164-82);
     const y=9.319+4.22*k+1.332*cos(.17*v+i*3.6)+.294*i;
     const z=sign*(-42.73-k*28-1.914*i-6.704*sin(v*.101));
     const beat=sin(t*9.772+i*3.147)*smooth(-.26,.21,cos(.866*t+i))*.871;
     const tilt=sin(t*.736+i)*.432,L=.334+.071*cos(i+5*k);
     const p=(r,h,d)=>[x+sign*L*(r*cos(tilt)-h*sin(tilt)),y+L*(r*sin(tilt)+h*cos(tilt)),z+d*L];
     for(let s of [-1,1]){
       const a=p(0,-.117,.103),b=p(s*.563,.195+beat*.427,0),c=p(s*.48,.357+beat*.545,.177),tip=p(s*1.144,.145+beat,-.181);
       q(a,b,c,p(0,.185,0),0x202a31,67);
       q(b,tip,tip,c,0x202a31,67);
     }
   }
 }
 // Depth-tested pools sit on the road, while the small light above each
 // globe is camera-facing. The leaves and nearby houses still eclipse them.
 function lights(mesh,cam,lamps){
   const lamp=[1.,.581,.213],amber=[.946,.49,.132];
   for(const {p,foot,size} of lamps){
     const {u,v,d}=cam.project(p);
     if(d<2||u<-.116||u>1.116||v<-.231||v>1.154)continue;
     const at=add(p,mul(cam.f,-.178)),x=mul(cam.right,.889*size),y=mul(cam.up,.889*size);
     mesh.quad(sub(sub(at,x),y),sub(add(at,x),y),add(add(at,x),y),add(sub(at,x),y),T.flat,lamp,74);
     const R=2.882*size,P=(a,b)=>[foot[0]+a*R,foot[1],foot[2]+b*R];
     mesh.quad(P(-1,1),P(1,1),P(1,-1),P(-1,-1),T.flat,amber,75);
   }
 }
 return {build,motion,lights};
})();
