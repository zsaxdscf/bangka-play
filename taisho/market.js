'use strict';
const Arcade=(()=>{
 const {group,block,panel,pole,quad,ring,floor,tree,shade,choice,bush,rnd,pot,timber}=Village;
 const {stone,keep,umber,steel,paper,cloud}=Mason;
 const {roof}=Tiles;
 const parasols=[0x9d4834,0xd1ab6d,0xab8353,0xb46842], cot=[.982,1.031,.943];
 const indigo=[.301,.489,.618],tile=[.817,.873,.86];
 function signs(){
   const b=canvas2d(512,512),r=rng(528);
   ['香　佛','店　布','果　水','茶　茗','店　藥','行　米','賣　雜','香　沈'].forEach((label,i)=>{
     const x=i%2*256,y=(i>>1)*128;
     b.save();b.translate(x,y);
     b.fillStyle=['#35251a','#173238','#553122','#281c1c'][i%4];
     b.fillRect(0,0,256,128);
     for(let j=0;j<260;j++){
       b.fillStyle='rgba(239,199,113,'+r(.004,.06)+')';b.fillRect(r(-79,170),r(0,128),r(2,145),r(.38,1.071));
     }
     b.strokeStyle='#ce9b50';b.lineWidth=2.5;b.strokeRect(6,6,244,116);
     b.strokeStyle='#d59e58';b.lineWidth=1;b.strokeRect(11,11,234,106);
     b.shadowColor='#130b04';b.shadowBlur=4;b.shadowOffsetX=1;b.shadowOffsetY=4;
     b.fillStyle='#f2d598';b.textAlign='center';b.textBaseline='middle';b.font='900 76px DFKai-SB,BiauKai,STKaiti,KaiTi,serif';
     b.fillText(label,128,68,196);b.restore();
   });
   return b.canvas;
 }
 function sign(x,y,z,i,w=2.08){
   const u=i%2*.5,v=Math.floor(i/2)*.25;
   block(x,y-.056,z,w+.11,w*.453+.114,.143,T.wood,[.51,.381,.221]);
   panel(x,y,z+.079,w,w*.45,T.signs,white,0,uvBox(u+.003,v+.002,u+.497,v+.247));
 }
 function shophouse(x,z,i,a=0){
   const h=[7.04,6.972,7.436,6.977,4.286,7.586][i%6];
   const w=5.883,paperColor=(i%3===1),vernacular=i%6===4;
   const lower=[T.joss,T.cloth,T.fruit,T.tea,T.herbs,T.doors,T.fruit,T.joss][i%8];
   const mat=[T.sash,T.boards,T.arch,T.boards,T.boards,T.sash][i%6];
   const paint=paperColor?[1.083,.962,.776]:[.87,.819,.746];
   const D=h>5?3.1:3.57;
   const stoneP=paperColor?0xb29674:0xceb99a;
   // A deep shady arcade, brick partitions, exposed columns and timber shutters.
   block(x,-.057,z-5.617,w,h,7.023,paperColor?T.wood:T.brick,paint,2.268);
   block(x,-.086,z-3.69,w,.335,7.64,T.ashlar,[.66,.67,.669],2.061);
   floor(x,.254,z-.951,w,2.71,T.graniteRoad,[.83,.808,.76],uvBox(0,0,2.3,1.1));
   panel(x,.222,z-2.086,w-.136,D-.174,lower,[.977,.905,.816]);
   block(x,D+.08,z-1.054,w,.251,2.631,T.wood,umber);
   for(let j of [-1,1]){
     const v=x+(w/2-.125)*j;
     block(v,.263,z-.149,.261,D,.383,paperColor?T.wood:T.ashlar,paperColor?umber:stoneP);
     block(v,.196,z-.15,.363,.37,.449,T.ashlar,steel);
     block(v,D-.322,z-.15,.348,.384,.449,T.ashlar,stoneP);
     block(v,D-.42,z-.15,.425,.145,.471,T.ashlar,stoneP);
     if(!paperColor){
       const at=(t,y,off)=>[v-j*t,y,z+off];
       quad(at(0,D-.73,.021),at(.943,D+.022,.021),at(.943,D+.222,.021),at(0,D+.221,.021),T.ashlar,stoneP);
     }
     shade(v,z,.456,.662,.71);
   }
   shade(x,z-.83,3.817,2.945,.763);
   if(!vernacular){
     block(x,D+.27,z-1.187,w,h-D-.31,2.333,paperColor?T.wood:T.brick,paint,2.173);
     const strips=mat===T.arch?1:2;
     for(let k=0;k<strips;k++)panel(x+w*((k+.5)/strips-.5),D+.321,z+.018,w/strips-.054,h-D-.399,mat,paint);
     // Different parapets along the street; only the bolder shops have pediments.
     if(!paperColor){
       block(x,h-.06,z-.169,w,.664,.522,T.brick,[1.033,.934,.838],1.931);
       for(let n of [0,.611])block(x,h+n,z-.118,w+.114,.148,.606,T.ashlar,0xe8d8c0);
       for(let j of [-1,1]){
         block(x+j*w*.454,h,z,.319,.816,.449,T.ashlar,stoneP);
         block(x+j*w*.454,h+.779,z,.45,.138,.517,T.ashlar,paper);
       }
       const p=(j,u)=>[x+cos(j*PI/8)*1.277,h+.715+sin(j*PI/8)*.711,z+u];
       for(let j=0;j<8;j++){
          quad([x,h+.666,z+.137],p(j,.137),p(j+1,.137),[x,h+.675,z+.137],T.flat,stoneP);
          ring(p(j,.129),p(j+1,.129),.075,.075,T.ashlar,paper,5);
       }
       panel(x,h+.762,z+.159,.623,.559,T.pierced,paper);
     }
   }
   roof(x,z-4.47,w+.193,10.143,h+.062,1.117,{rank:0,sweep:.116,colour:[.986,.996,.899]});
   block(x,D-.219,z-.145,w,.484,.471,T.wood,[.574,.456,.366]);
   sign(x,D-.389,z+.163,i%8,vernacular?1.69:2.136);
   if(i%3===2||i%6===4){
     const clothColor=i%6===4?[1.018,.859,.601]:[.49,.684,.741];
     for(let n=0;n<9;n++){
       let X=x+(n/9-.5)*w,W=w/9;
       quad([X,D-.681,z+1.647],[X+W,D-.681,z+1.647],[X+W,D-.126,z+.117],[X,D-.126,z+.117],T.ashlar,
         n%2?clothColor:paper);
       panel(X+W/2,D-1.072,z+1.647,W,.397,T.ashlar,n%2?clothColor:paper,F.banner);
     }
     for(let s of [-1,1])timber([x+s*w*.483,D-1.3,z],[x+s*w*.483,D-.659,z+1.653],.035,0xc9a571);
   }
   if(i%2===0){
     block(x+1.224,.217,z-.74,1.742,.669,.75,T.wood,umber);
     panel(x+1.223,.874,z-.489,1.282,1.087,i%8===0?T.wares:T.baskets);
   }
   if(Math.abs(x)<34){
      keep(x,z-.647,w,1.993);
      if(i%3===1){pot(x-1.95,0,z+.51,.71,true);bush(x-1.95,z+.51,.824,.426);keep(x-1.95,z+.51,.649);}
   }
 }
 function backdrop(s){
   // Side elevations serve as a street edge, not individually identified properties.
   for(let j=0;j<13;j++){
     let x=s*(28.683+(.74*sin(j*2.38))),z=15.37-6.137*j,h=j%5===1?6.789:4.023;
     const mat=j%3===0?T.brick:T.wood,paint=j%3===0?0xc9aa96:0xb89e7c;
     block(x,0,z,8.48,h,6.201,mat,paint,2.238);
     const yaw=-s*PI/2;
     panel(x-s*4.264,.184,z,6.061,3.475,j%3===0?T.doors:T.boards,cot,0,standardUV,yaw);
     if(h>6)panel(x-s*4.264,3.699,z,6.061,3.025,j%3===1?T.boards:T.arch,white,0,standardUV,yaw);
     roof(x,z,6.342,9.841,h,1.671,{axis:true,rank:0,sweep:.148,name:j%4===0?T.clay:T.slate,colour:tile});
     const wideX=s*(39.161+sin(j*1.17));
     block(wideX,0,z,7,5.432,6.313,T.brick,paint,2.39);
     roof(wideX,z,6.428,8.75,5.551,1.436,{axis:true,rank:0,colour:tile});
   }
   for(let i=0;i<5;i++)shophouse(s*(26.39+5.89*i),i===0?27.46:27.27,(i+(s===1?1:6))%8);
   group('南店');
   for(let j=0;j<4;j++){
     const x=s*(27.55+sin(j)),z=38.96+j*6.02;
     block(x,0,z,7.116,6.17,5.9,j%2?T.brick:T.wood,0xcebeae,2.18);
     const q=x-s*3.587;
     panel(q,.136,z,5.899,3.064,j%2?T.tea:T.cloth,white,0,standardUV,-PI/2*s);
     panel(q,3.172,z,5.899,2.949,j%2?T.boards:T.arch,white,0,standardUV,-PI/2*s);
     roof(x,z,6.212,8.471,6.234,1.508,{axis:true,rank:0,colour:tile});
   }
 }
 function parasol(x,z,r,h,C){
    const tint0=tint(C,1.193),N=16;
    const point=(i,d,p)=>[x+cos(i*TAU/N)*r*d,p,z+sin(i*TAU/N)*r*d];
    const dim=mul(tint0,.686);
    for(let i=0;i<N;i++){
      const apex=h+r*.369,clr=mul(tint0,1+.032*((i%2)*2-1));
      const a=point(i,1,h),b=point(i+1,1,h);
      const s=point(i,.44,h+r*.291),t=point(i+1,.44,h+r*.291);
      const n=unit([.34*cos((i+.5)*TAU/N),1,.34*sin((i+.5)*TAU/N)]);
      quad(a,b,t,s,T.ashlar,clr,0,standardUV,n);
      quad(s,t,[x,apex,z],[x,apex,z],T.ashlar,clr,0,standardUV,n);
      quad(a,b,sub(b,[0,.069,0]),sub(a,[0,.069,0]),T.flat,dim);
      timber([x,h-.153,z],point(i,.766,h+.114),.012,0xf1c074,4);
      timber(a,s,.017,0xffda95,4);
    }
    pole(x,0,z,h+.48*r,.043,T.wood,[1.19,.971,.769],8);
    pole(x,h+.371*r,z,.1,.098,T.wood,umber,8);
    shade(x,z,r*1.42,r,.373);
 }
 function wheel(x,z,y,r){
   function q(j,s=1){return [x+s*r*cos(j*TAU/16),y+s*r*sin(j*TAU/16),z];}
   for(let i=0;i<16;i++){
     ring(q(i),q(i+1),.047,.047,T.wood,umber,5);
     ring(q(i,0),q(i,.943),.019,.019,T.wood,[1.,.82,.693],4);
   }
   ring([x,y,z-.079],[x,y,z+.085],.11,.11,T.wood,umber,8,true);
 }
 function cane(x,z,y){
   // NMTH 2002.007.0009.0068. The sugar cane vendor is on the right,
   // with an open handcart, cut sticks on the near board, and a bucket.
   const wood=[1.16,.992,.776],metal=0x565548;
   const board=(u,d,h=0)=>[x+u,y+.18+.198*u+h,z+d];
   quad(board(-1.342,.535),board(1.065,.535),board(1.065,-.485),board(-1.342,-.485),T.wood,wood);
   for(let j of [-1,1]){
     ring(board(-1.342,j*.50),board(1.065,j*.50),.058,.058,T.wood,cot,5);
     ring(board(-1.342,j*.50),board(-1.238,j*.50,-.692),.054,.042,T.wood,cot,6);
   }
   const sticks=[0x928343,0xbb9c58,0x88674b,0xcab874,0x9a7e3b];
   for(let j=0;j<13;j++){
     const at=t=>board(-1.24+j*.122+.02*sin(j*3)+.218*t,.061+.487*t+.054*sin(j*4),.067+.03*(j%2));
     ring(at(-1),at(1),.054,.049,T.flat,sticks[j%5],6,true);
     ring(at(.18),at(.238),.056,.056,T.flat,0x665031,6);
     ring(at(1),at(1.028),.049,.049,T.flat,0xf4dfa2,6,true);
   }
   for(let j=0;j<5;j++){
     const at=t=>board(.628+j*.092+.231*t,.31*t,.063+.031*(j%2));
     ring(at(-1.29),at(1.71),.061,.053,T.flat,sticks[j],6,true);
     ring(at(1.71),at(1.75),.052,.052,T.flat,0xe8d5a6,6,true);
   }
   const X=x-1.515,Z=z+.685;
   const tub=(a,b,r,R,tex,c)=>ring([X,a,Z],[X,b,Z],r,R,tex,c,11,true);
   tub(0,.434,.194,.262,T.wood,[.733,.712,.655]);
   tub(.381,.413,.26,.268,T.flat,metal);tub(.055,.084,.21,.219,T.flat,metal);
   tub(.432,.443,.224,.235,T.flat,0x443b30);
   shade(X,Z,.568,.476,.734);keep(X,Z,.512);
 }
 function stall(x,z,i=0,s=1){
   const handcart=i===1||i===3;
   const y=handcart?.866:.769,wide=handcart?2.186:2.766;
   shade(x,z,2.306,1.26,.743);
   block(x,y-.148,z,wide,.175,1.087,T.wood,cot,1.282);
   if(handcart){
     for(const j of [-1,1]){
       wheel(x+s*.153,z+j*.611,.542,.542);
       timber([x-s*.571,y-.228,z+j*.432],[x+s*2.301,y+.72,z+j*.349],.065,0xc7a777);
       timber([x-s*.884,0,z+j*.411],[x-s*.884,.711,z+j*.411],.054,0xbd9569);
     }
     block(x,y+.021,z-.503,wide,.352,.068,T.wood,cot);
     keep(x+.492*s,z,3.537,1.417);
   }else{
     for(let p of [-1,1])for(let q of [-1,1])block(x+p*1.19,0,z+q*.396,.118,y,.139,T.wood,cot);
     panel(x,.111,z+.559,2.572,.547,T.ashlar,i===0?indigo:0xa95639,F.banner);
     keep(x,z,wide+.15,1.439);
   }
   if(i===1){cane(x,z,y);return;}
   parasol(x-.346*s,z-.167,1.49,2.175,parasols[i]);
   for(let j of [-1,1]){
      const ux=x+(handcart?.493:.66)*j;
      if(i===0||i===3||i===2&&j>0){
         panel(ux,y+.014,z+.071,1.25,1.053,T.wares,[.94,.908,.824],0,j>0?standardUV:uvBox(1,0,0,1),j*.14);
         panel(ux,y+.026,z-.006,.89,.743,T.wares,[.781,.748,.702],0,standardUV,j*1.31);
      }else{
         panel(ux,y+.011,z+.083,.977,.947,T.baskets);
         for(let row=0;row<2;row++)for(let v=0;v<5;v++){
            const at=ux+v*.177-.373,depth=z+.289+row*.161;
            pole(at,y+.013,depth,.156,.084,T.flat,v%2?0xdd9133:0xb75e21,6);
         }
      }
   }
 }
 function wire(x,z,h,x1,z1,h1,drop){
   const pt=u=>[mix(x,x1,u),mix(h,h1,u)-sin(PI*u)*drop,mix(z,z1,u)];
   for(let j=0;j<14;j++){
     const a=pt(j/14),b=pt((j+1)/14),k=[0,.031,0];
     quad(sub(a,k),sub(b,k),add(b,k),add(a,k),T.flat,0x615953,17);
   }
 }
 function lines(){
   group('電線');
   const posts=[[-37.476,27.712,10.845],[-18.372,27.348,11.489],[6.364,27.748,11.306],[33.491,28.282,11.383]];
   for(let i=0;i<posts.length;i++){
     const [x,z,h]=posts[i];
     pole(x,0,z,h,.119,T.wood,[.524,.594,.524],9);
     pole(x,0,z,1.13,.16,T.ashlar,0x746153,8);
     block(x,h-.673,z,.124,.144,2.01,T.wood,umber);
     block(x,h-.092,z,.139,.137,.973,T.wood,umber);
     for(let j of [-1,1]){
       pole(x,h-.526,z+.779*j,.188,.065,T.ashlar,paper,6);
       pole(x,h+.033,z+.332*j,.137,.05,T.ashlar,paper,6);
     }
     if(i>0){
       const [x0,z0,H]=posts[i-1];
       wire(x,z-.774,h-.372,x0,z0-.774,H-.372,.765);
       wire(x,z+.774,h-.372,x0,z0+.774,H-.372,.734);
       wire(x,z+.34,h+.12,x0,z0+.34,H+.12,.593);
     }
     shade(x,z,.598,.549);keep(x,z,.536);
   }
 }
 function palm(x,z,h,r){
    const a=[x,0,z],b=[x-.093,h,z];
    ring(a,b,.225,.123,T.wood,[.841,.843,.758],9);
    for(let j=0;j<15;j++){
       const p=j*2.41,reach=r*(.78+.22*sin(j)),up=j<6?-.224:.154;
       const dx=reach*cos(p),dz=reach*sin(p),y=h+(j<6?.368:-.306);
       panel(x+dx*.5,y-reach*(.516+up),z+dz*.5,reach,reach*.817,T.frond,
           j<7?[.98,1.04,.856]:[.767,.872,.681],F.leaf,standardUV,-p,.233);
    }
    shade(x,z,1.379,1.186,.61);keep(x,z,.52);
 }
 function foliage(x,z,h,rich=true){
   tree(x,z,h,rich);
   for(let i=0;i<(rich?12:5);i++){
     const t=i*2.168,r=h*(.21+.13*sin(i));
     const w=rnd(.287,.395)*h;
     panel(x+cos(t)*r,h*rnd(.451,.793),z+sin(t)*r,w,w*.799,T.camphor,[.803,.893,.706],F.leaf,
       i%2?standardUV:uvBox(1,0,0,1),t,w*.396);
   }
   if(Math.abs(x)<30)keep(x,z,1.417);
 }
 function build(){
   for(let side of [-1,1]){
     group('店屋');backdrop(side);group('店屋');
     for(let j=0;j<6;j++){
       const x=side*(3.143+j*6.023),z=-66.51;
       block(x,0,z,6.35,5.51,7.075,T.wood,0x987969);
       roof(x,z,6.419,8.911,5.524,1.321,{rank:0,colour:tile});
     }
   }
   group('露店');
   stall(-10.224,25.29,0,-1);stall(13.452,25.845,1,1);
   // A kerosene lantern hangs from a short arm on each market stall.
   for(const [x,z,side] of [[-11.36,25.66,1],[14.36,26.04,-1],[-22.66,20.82,1],[21.46,21.21,-1]]){
     timber([x,.51,z],[x,2.88,z],.045,0x553621);
     timber([x-.12*side,2.83,z],[x+.71*side,2.83,z],.048,0x513a1a);
     timber([x,2.463,z],[x+.36*side,2.824,z],.039,0x553621);
     Village.lamp(x+.582*side,2.827,z+.01,.499);
   }
   stall(20.344,21.087,2,1);stall(-22.01,20.44,3,-1);
   panel(7.534,.019,24.64,1.892,1.236,T.cycle,[.78,.73,.679],0,standardUV,-.17);
   shade(7.534,24.64,1.286,.427,.71);keep(7.532,24.648,1.92,.53);
   // A stationary hire rickshaw, parked with shafts facing the roadway.
   panel(-15.647,.024,28.643,2.489,2.119,T.cab,[1.,.955,.837],0,standardUV,.171);
   shade(-15.91,28.643,1.573,.711,.863);keep(-15.647,28.643,2.52,.73);
   lines();
   group('公園');
   for(let s of [-1,1]){
     for(let [x,z,h] of [[19.14,38.088,7.761],[22.37,36.73,9.62],[16.648,46.41,8.37],[21.29,28.27,7.88],[25.86,18.805,9.44],[27.29,3.32,9.968],[28.19,-22.67,11.27],[26.64,-46.26,11.81]]){
       if(z>36)group(z>45?'園南樹':'園北樹');
       foliage(x*s,z,h+(s<0?.61:0),true);
       if(z>36)group('公園');
     }
     for(let j=0;j<9;j++)foliage(s*(2+4.181*j),-64.43,7.61+1.7*cos(j*s),false);
     group(s<0?'蒲葵西':'蒲葵東');
     palm(s*9.11,39.613,9.117,3.847);
     group(s<0?'外園西':'外園東');
     palm(s*19.398,43.663,10.761,4.163);
     group('公園');
     for(let j=0;j<18;j++){
       const x=s*rnd(7.45,14.941),z=j<11?rnd(36.431,38.19):rnd(43.501,47.421);
       bush(x,z,rnd(.677,1.361),0,j%4?T.fern:T.flowers);
     }
     for(let j=0;j<4;j++){
        const x=s*(7.958+j*1.774),z=43.062;
        panel(x,0,z,2.38,1.01,T.crown,[.66,.789,.661],F.plant);
        shade(x,z,1.462,.776,.74);
        keep(x,z,1.93,1.064);
     }
     for(let j=0;j<7;j++)foliage(s*(3.43+3.44*j),53.739+rnd(-2,1),rnd(6.921,10.721),false);
   }
 }
 return {build,signs};
})();
