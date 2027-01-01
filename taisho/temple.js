'use strict';
const Precinct=(()=>{
 const {group,block,panel,pole,quad,ring,shade,floor,way,fenceOut}=Village;
 const {stone,keep,landing,staircases,pillar,brackets,beam,opening,gate,lowRail,toro,incense,bonsai,shrine,crimson,oxblood,umber,ink,steel,paper,cloud}=Mason;
 const {roof,pavilion}=Tiles;
 function court(){
  group('廟埕');
  // The 1924 photograph in fig. 2-2 shows a continuous central balustrade.
  // Its apparent width puts the lanterns near the side gates. The openings
  // outside these stones are inferred for access, not surveyed positions.
  lowRail(-BOOK.lamp,BOOK.fence,BOOK.lamp,BOOK.fence,0);
  for(const s of [-1,1]){
    toro(s*BOOK.lamp,BOOK.fence);
  }
  floor(0,.002,16,46.26,15.97,T.graniteRoad,[.85,.854,.842],uvBox(0,0,11.6,3.996));
  floor(0,.001,-22,46.28,60,T.graniteRoad,[.762,.79,.81],uvBox(0,0,14.1,18.32));
  for(let s of [-1,1]){
    stone(s*3.27,-.036,18.69,.23,.043,10.63,.81);
    stone(s*11.88,-.04,-20.15,.172,.05,47.06,.89);
  }
  for(const r of Stairs.pads)landing((r.x0+r.x1)/2,r.y,(r.z0+r.z1)/2,r.x1-r.x0,r.z1-r.z0,r.y>1?1.02:.966);
  staircases();
  // Low cheek stones close the risers at the open sides of the main stairs.
  for(const r of Stairs.runs){
    if(r.y1<1)continue;
    const axis=Math.abs(r.direction)===2,L=(r.n-1)*r.d;
    for(const s of [-1,1]){
      const f=s*(r.w/2+.028),u=L*.488*Math.sign(r.direction);
      keep(r.x+(axis?u:f),r.z+(axis?f:u),axis?L+.106:.152,axis?.152:L+.106);
      for(let i=0;i<r.n-1;i++){
        const d=r.d*(i+.5)*Math.sign(r.direction);
        stone(r.x+(axis?d:f),0,r.z+(axis?f:d),axis?r.d:.14,r.y1*(r.n-i-.63)/r.n,axis?.14:r.d,.947);
      }
    }
  }
  // Central entrance is visually open behind the fence. Pedestrians use the
  // projecting side halls, aligning with the openings in the period photos.
  way(-21.66,21.66,15.16,25,false);
  way(-10.46,10.46,11.973,16.66,false);
  way(-15.98,15.98,-44.26,5.34,false);
  way(-19.09,19.09,4.057,10.96,false);
  way(-15.57,15.57,-47.4,-43.15,false);
  way(-5.98,5.98,-16.5,-8.42,false);
  for(const s of [-1,1]){
    way(s*17.1-2.667,s*17.1+2.667,8.47,16.45,false);
  }
  for(const s of [-1,1]){
    lowRail(s*10.31,-15.79,s*7.05,-15.79,1.05,true);
    lowRail(s*3.45,-15.74,s*3.45,-11.746,1.05,true);
    lowRail(s*3.45,-11.74,s*1.732,-11.74,1.05,true);
    lowRail(s*10.34,-19.59,s*10.34,-36,1.05,true);
    lowRail(s*10.34,-36,s*2.23,-36,1.05,true);
    lowRail(s*10.34,-15.79,s*10.34,-16.78,1.05,true);
    keep(s*3.49,-13.23,.18,3.02);
    for(let i=0;i<3;i++)bonsai(s*(2.68+i*.996),0,-10.832-.24*i,1.07+.236*cos(i*4));
    bonsai(s*8.61,0,-15.02,1.47);
  }
  incense(0,1.05,-12.668,1.238);
 }
 function caisson(x,z,y,r){
    // The entrance's octagonal well. Eight sides of four interlocked brackets
    // in each ring; a geometric reconstruction rather than a measured carving.
    const at=(j,n,r,h,turn=0)=>[x+r*sin((j+turn)*TAU/n),y+h,z+r*cos((j+turn)*TAU/n)];
    for(let k=0;k<6;k++){
      const R=r*(1-k*.145),h=k*.181;
      for(let j=0;j<8;j++){
        const L=at(j,8,R,h),Q=at(j+1,8,R,h);
        quad(L,Q,add(Q,[0,.19,0]),add(L,[0,.19,0]),T.lacquer,[1.28,1.15,.86],0,uvBox(0,.339,2,.649));
        let V=at(j,8,Math.max(.02,R-r*.163),.18+h),W=at(j+1,8,Math.max(.02,R-r*.163),.18+h);
        quad(L,Q,W,V,k%2?T.porcelain:T.lacquer,[1.283,1.147,.83],0,uvBox(0,.012,1.861,.325));
        for(let l=0;l<4;l++){
          const u=l/4,v=(l+.51)/4;
          const p=blend(L,Q,u),q=blend(V,W,v);
          const a=add(p,[0,-.056,0]),b=add(q,[0,-.083,0]);
          ring(a,b,.076,.056,T.flat,k%2?0xb17633:0xb53725,5,true);
          if(k<4)ring(add(blend(L,Q,v),[0,-.044,0]),add(blend(V,W,u),[0,-.083,0]),.051,.043,T.flat,k%2?0x5f887e:0xc89233,4);
        }
      }
    }
    pole(x,y+.975,z,.14,.616,T.bronze,white,16);
    ring([x,y+.889,z],[x,y+.991,z],.24,.427,T.flat,0xc8a150,12,true);
 }
 function portico(){
   group('三川殿');
   const y=.51;
   gate(0,.617,11.65,22.4,1.85);
   stone(0,y,11.635,22.4,.122,.417,.748);
   keep(0,11.63,22.58,.546);
   for(let row of [4.72,7.51,10.9])for(let s of [-1,1]){
     pillar(s*3.31,row,y,5.18,row>10?'bronze':'red',row>10?.338:.255);
     pillar(s*6.62,row,y,row<5?4.866:5.22,'rock',.245);
   }
   // Eaves break three times across the main elevation. The center is
   // three open bays under the tallest ridge, the outside two have octagons.
   for(let z of [4.72,10.86]){
     beam(0,5.442,z,14.87,.56,false,T.lacquer,1);
     beam(0,5.991,z,13.19,.51,false,T.lacquer,0);
     for(let i=-3;i<=3;i++)brackets(i*2.012,6.36,z,.927);
   }
   block(0,6.335,8.11,13.122,.442,7.78,T.wood,oxblood,2);
   beam(0,5.83,12.421,12.342,.546,false,T.lacquer,0);
   beam(0,5.41,12.383,12.338,.428,false,T.lacquer,1);
   for(let j=-5;j<=5;j++)brackets(j*1.12,6.41,12.02,1.044);
   for(let j of [-5.579,-3.31,3.31,5.579]){
     beam(j,5.72,8.12,8.537,.502,true);
     block(j,5.28,8.31,.309,.446,7.66,T.wood,oxblood);
     brackets(j,5.91,11.684,1.626);
   }
   caisson(0,7.809,5.063,3.272);
   for(let s of [-1,1]){
     pillar(s*1.773,6.352,.512,4.907,'red',.209);
     beam(s*4.43,4.55,6.352,5.21,.456,false,T.porcelain,0);
     panel(s*5.914,.929,7.043,1.214,3.714,T.screen);
     keep(s*5.914,7.013,1.197,.463);
     // Merits chest and the numbered drawers for divination slips.
     block(s*8.894,.5,8.317,2.981,1.983,.944,T.wood,oxblood);
     for(let j=0;j<2;j++)panel(s*8.894,.615,7.823+j*.98,2.89,1.773,T.herbs,
          [.891,.863,.73],0,uvBox(.404,.268,.987,.732),j?0:PI);
     keep(s*8.894,8.317,3.15,1.137);
   }
   for(let s of [-1,1]){
     const x=s*9.145;
     opening(x,11.14,y,4.77,4.704);
     keep(x,11.038,4.734,.673);
     for(let z of [4.72,9.57])pillar(x+s*1.79,z,y,z>9?3.873:4.23,'rock',.232);
     beam(x,4.848,11.31,4.822,.347,false,T.porcelain,1);
     block(x-.498*s,5.09,8,3.893,.444,7.49,T.wood,crimson,2);
     beam(x-.287*s,4.627,4.64,4.858,.444);
   }
   // The three slightly separated heights of the eleven-bay elevation.
   // A surviving orange-yellow 三川殿 tile, 艋舺龍山寺 quarterly 33, p.16.
   HallRoofs.entry();
   for(let s of [-1,1]){
     const x=17.1*s;
     group(s>0?'龍門廳':'虎門廳');
     for(let zj of [5.096,7.261,12.314]){
       for(let j of [-1,1])pillar(x+j*2.83,zj,y,4.086,zj>10?'rock':'red',.212);
     }
     for(let j of [-1,1]){
       const q=x+4.367*j;
       opening(q,13.67,.16,3.16,4.36,T.pierced);
       stone(q,0,13.67,3.2,.509,.64,.88);
       keep(q,13.64,3.244,.85);
       beam(q,4.45,13.67,3.145,.39,false,T.porcelain,0);
       brackets(x+j*2.566,5.023,13.547,.957);
     }
     // Gray tunnel returns into the open, timbered hall behind the stone piers.
     for(let k of [-1,1]){
        block(x+2.698*k,.502,11.905,.489,3.69,2.947,T.wood,crimson,2.47);
        panel(x+2.7*k,.826,13.423,.496,3.273,T.lacquer);
        keep(x+2.708*k,11.905,.5,2.987);
     }
     for(const k of [-1,1]){
       const u=x+k*2.03;
       pillar(u,11.681,.51,3.663,'red',.191);
       panel(x+k*2.22,.534,11.037,.857,3.476,T.screen);
       panel(x+k*2.435,.651,11.809,2.851,3.316,T.screen,[.85,.84,.76],0,standardUV,-PI*.5*k);
       block(x+k*2.218,.52,11.01,.94,3.441,.223,T.wood,oxblood);
       keep(x+k*2.218,11,.97,.41);
     }
     // The transverse end wall is seen through the opening when approaching.
     opening(s*19.889,4.09,.512,5.812,3.981,T.pierced);
     keep(s*19.889,4.09,5.81,.655);
     panel(x+s*5.503,.55,9.12,8.031,3.845,T.doors,white,0,uvBox(0,0,2,1),-PI*.5*s);
     beam(x,3.832,11.727,5.228,.398,false,T.lacquer,1);
     beam(x,4.024,12.778,5.949,.526,false,T.lacquer,s>0?0:2);
     beam(x,4.525,12.762,6.482,.534,false,T.porcelain,1);
     for(const z of [5.29,9.49,12.38])beam(x,4.387,z,11.198,.397);
     stone(s*22.912,0,9.182,.452,4.774,10.293,.857);
     stone(s*11.59,0,11.672,.584,4.721,4.511,.948);
     // Keep the soffit below the valleys between the four roof masses.
     block(x,4.785,9.082,11.39,.114,8.569,T.wood,oxblood,2);
     for(let k of [0,1,2]){
       let q=x+(k-1)*1.548;
       brackets(q,5.032,13.056,.972);
     }
     // The axial passage and both three-bay facades keep their original footprint.
     HallRoofs.wing(x);
     shade(x,11.37,4.32,5.76,.482);
   }
 }
 function bell(s){
   const x=19.604*s,z=BOOK.bell;
   group(s>0?'東鐘樓':'西鼓樓');
   const mat=0x6c675c;
   stone(x,3.61,z,6.536,.466,7.162,1.053);
   block(x,4.061,z,6.312,.107,7.19,T.flat,mat);
   for(let j=0;j<6;j++){
     const a=j*PI/3;
     const px=x+2.381*cos(a),pz=z+2.381*sin(a);
     pillar(px,pz,4.04,3.767,'red',.186,false);
     let q=a+PI/6;
     panel(x+2.048*cos(q),4.15,z+2.048*sin(q),2.361,2.84,T.doors,[.82,.795,.684],0,standardUV,PI/2-q);
     panel(x+2.108*cos(q),7.078,z+2.108*sin(q),2.416,.53,T.lacquer,white,0,uvBox(0,.65,1,.972),PI/2-q);
   }
   for(let k of [-1,1]){
     for(let j=-3;j<=3;j++){
       panel(x+k*3.132,4.166,z+j*.963,.941,.7,T.pierced,white,0,standardUV,k*PI/2);
       panel(x+j*.89,4.166,z+k*3.375,.916,.689,T.pierced,white);
     }
     stone(x+k*3.129,4.841,z,.24,.163,7.061);
     stone(x,4.841,z+k*3.389,6.455,.16,.25);
     stone(x+k*3.129,4.125,z,.218,.137,7.061);
     stone(x,4.125,z+k*3.389,6.455,.137,.21);
     for(let j of [-3.377,0,3.377])stone(x+k*3.129,4.06,z+j,.275,1.012,.275);
   }
   pavilion(x,z,7.565,3.956,1.71,1.262);
   pillar(x,z,7.904,1.712,'ink',.91,false);
   pavilion(x,z,8.926,3.091,.18,2.047,true);
   ring([x,10.937,z],[x,11.122,z],.291,.397,T.bronze,[.871,.816,.587],10,true);
   ring([x,11.11,z],[x,11.354,z],.32,.177,T.ashlar,[1.19,1,.72],9,true);
   ring([x,11.338,z],[x,11.858,z],.154,.025,T.flat,0xbb9061,9,true);
 }
 function galleries(){
   for(let s of [-1,1]){
     const x=s*19.72;
     group(s>0?'東護龍':'西護龍');
     const len=48.68;
     stone(22.96*s,0,-20.46,.384,4.559,len,.942);
     stone(x,0,-20.46,6.688,.211,len,.814);
     opening(s*19.776,3.782,.226,6.59,3.737,T.octagon);
     for(let i=0;i<14;i++){
       const z=2.182-i*3.474;
       const doors=[1,4,7,8,11,13].includes(i);
       const gatehouse=i<4||i>=12;
       const q=(gatehouse?16.61:17.88)*s;
       if(doors){
         panel(q,.216,z,3.39,3.27,i===1?T.doors:T.screen,[.84,.814,.82],0,standardUV,-PI/2*s);
         stone(q,3.48,z,.32,.322,3.49);
       }else{
         opening(q,z,.236,3.49,3.574,i%3?T.pierced:T.octagon,true);
       }
       if(i===0||i>=4&&i<13)pillar(16.671*s,z+1.742,.21,3.784,'rock',.169,false);
     }
     beam(16.501*s,3.716,-20.46,48.685,.36,true,T.lacquer,1);
     block(x,3.907,-20.374,6.56,.136,48.676,T.wood,umber,2);
     roof(x,-20.267,49.56,8.301,4.067,1.253,{axis:true,rank:0,sweep:.224});
     for(const end of [-37.24,-11.176]){
       roof(x,end,7.84,7.66,4.456,1.622,{rank:3,axis:true,sweep:.458,hip:.82});
     }
     bell(s);
   }
 }
 function sanctuary(){
   group('正殿');
   const y=1.05,z=-25.884;
   // First and last rows of six, two side peristyles, inner gold posts.
   for(let i of [-9.33,-6.468,-3.285,3.285,6.468,9.33]){
      pillar(i,-16.82,y,4.983,'dragon',.296);
      pillar(i,-35.016,y,4.983,'rock',.24);
   }
   for(let s of [-1,1]){
     for(let i=0;i<6;i++)pillar(s*9.375,-19.34-i*2.61,y,5.04,'rock',.24);
     for(let i=0;i<4;i++)pillar(s*6.885,-19.274-i*4.219,y,7.358,i?'rock':'dragon',.257,false);
     for(let i=0;i<3;i++)pillar(s*3.285,-19.337-i*5.995,y,7.543,'red',.26,false);
     stone(s*6.782,y,-26.694,.335,4.756,13.67,.901);
     for(let j=0;j<4;j++)panel(s*6.966,y+.978,-21.56-3.409*j,3.386,3.244,
         j===1?T.octagon:T.relief,cloud,0,standardUV,PI/2*s);
     panel(s*4.976,y,-19.514,3.327,4.49,T.screen);
     keep(s*5.352,-19.565,3.212,.394);
     beam(9.331*s,5.656,z,18.741,.579,true,T.lacquer,0);
     beam(6.846*s,8.401,z,14.713,.644,true,T.porcelain,1);
     for(const rz of [-16.881,-35.112]){
       // The golden apron is suspended between the row of stone dragons.
       brackets(s*4.911,6.269,rz,1.165);
       brackets(s*7.826,6.269,rz,1.165);
     }
   }
   stone(0,y,-33.179,13.88,4.926,.379,.807);
   for(let i=-2;i<=2;i++)panel(i*2.68,y+.92,-33.393,2.64,3.23,T.relief,cloud,0,standardUV,PI);
   keep(0,-27.284,14.056,12.62);
   shrine(0,y,-23.612,5.421,4.352);
   for(let s of [-1,1]){
     block(s*4.685,y,-23.868,3.98,5.036,.375,T.wood,oxblood);
     panel(s*4.685,y,-23.66,4.046,4.915,T.screen,[.752,.657,.606]);
     panel(s*4.829,y,-19.895,3.711,4.415,T.doors);
   }
   // Five bays sheltered by a secondary skirt, the larger main roof rises above it.
   for(const rz of [-16.8,-35])beam(0,5.863,rz,19.91,.652,false,T.lacquer,2);
   block(0,6.32,z,19.518,.342,18.77,T.wood,oxblood,2);
   HallRoofs.hall(z,false);
   // The short clerestory between the two ridges in the 1925 newspaper view.
   block(0,7.892,z,14.884,1.563,14.328,T.wood,oxblood,3);
   for(let rz of [-18.664,-33.104])beam(0,8.743,rz,15.054,.386,false,T.porcelain,0);
   for(let s of [-1,1]){
     beam(0,8.254,z+s*7.242,14.944,.389,false,T.lacquer,1);
     beam(s*7.443,8.293,z,14.517,.367,true,T.lacquer,1);
     for(let i=-5;i<=5;i++){
       brackets(i*1.395,9.267,z+s*7.213,1.196);
       if(Math.abs(i)<5)brackets(s*7.41,9.205,z+i*1.414,1.16);
     }
   }
   HallRoofs.hall(z,true);
   shade(0,-25.55,14.86,15.36,.671);
 }
 const gateCream=[1.55,1.489,1.244];
 function rayDoor(x,z,w,h,y){
   for(let s of [-1,1]){
     const u=x+s*w*.5;
     block(u,y,z,.184,h+.061,.173,T.ashlar,gateCream);
     block(u,y+h-.198,z,.264,.243,.23,T.ashlar,cloud);
   }
   const r=w*.5;
   for(let j=0;j<13;j++){
     const a=PI*j/12;
     const at=t=>[x+cos(t)*r,y+h+sin(t)*r*.622,z];
     if(j<12)ring(at(a),at(PI*(j+1)/12),.056,.056,T.ashlar,gateCream,6);
     ring([x+cos(a)*.231,y+h+sin(a)*.153,z],at(a),.039,.039,T.ashlar,gateCream,5);
   }
   block(x,y+h-.043,z,w,.115,.131,T.ashlar,gateCream);
   block(x,y+h-.208,z,w,.082,.108,T.ashlar,gateCream);
 }
 // The heights of the two pierced bands follow NMTH 2001.008.0330.
 function grille(x,z,w,h){
   const y=.406,slat=(a,b)=>block(x,y+a,z,w,b,.105,T.ashlar,gateCream);
   slat(0,.126);slat(.753,.257);slat(h-.374,.284);
   for(let i=0,n=Math.ceil(w/.254);i<=n;i++){
     const X=x+w*(i/n-.5);
     block(X,y,z,.069,h-.357,.081,T.ashlar,gateCream);
     if(i%2===0)block(X,y,z,.119,h,.121,T.ashlar,gateCream);
     if(i===n)break;
     for(let v of [.884,h-.231]){
       const A=[X+w/n*.5,y+v,z+.057];
       ring(A,add(A,[0,0,.017]),.063,.077,T.flat,0x624a38,6,true);
     }
   }
 }
 function rear(){
   group('後殿');
   for(let i=-1;i<=1;i++){
     const x=i*16.978,k=i===0?1:0,w=k?21.456:12.381;
     const h=k?6.206:5.343;
     block(x,.364,-54.92,w,h,8.611,T.wood,umber,1.89);
     shrine(x,.363,-50.427,k?6.559:4.414,k?4.73:4.222);
     for(let s of [-1,1]){
       const span=(w-5.831)/2;
       panel(x+s*(2.873+span*.5),.37,-48.614,span,4.687,T.screen,[.797,.709,.651],0,uvBox(0,0,Math.max(1,Math.round(span/2.28)),1));
       pillar(x+s*(k?3.58:2.805),-45.611,.36,h-.592,k?'dragon':'rock',.287);
       if(k)pillar(x+s*7.921,-45.611,.36,h-.592,'rock',.242);
       for(let j of [0,1])grille(x+s*(k?(j?8.74:2.995):(j?4.789:1.992)),-47.632,k?(j?3.76:2.774):(j?2.66:1.446),2.394);
     }
     rayDoor(x,-47.632,k?3.531:2.541,2.626,.384);
     if(k)for(let s of [-1,1])rayDoor(x+5.618*s,-47.632,2.381,2.374,.384);
     beam(x,h-.432,-45.606,w,.494,false,T.lacquer,1);
     block(x,h-.12,-51.864,w,.422,13.247,T.wood,oxblood,3);
     if(k){
       block(x,h+.203,-52.17,w-1.912,2.196,11.156,T.wood,umber);
       for(let j=-11;j<=11;j++)panel(x+j*.815,h+.858,-46.508,.815,.974,T.pierced,cloud);
       beam(x,h+1.704,-46.516,w-2.13,.392,false,T.lacquer,2);
       roof(x,-52.212,w-.437,13.412,h+2.162,2.493,{rank:2,sweep:1.22,hip:1.498});
       roof(x,-51.513,w+1.09,15.386,h+.067,1.655,{rank:1,sweep:.847,hip:1.547});
     }else roof(x,-51.79,w+.837,16.215,h+.293,2.483,{rank:1,sweep:.841,hip:1.271});
   }
   for(const s of [-1,1])opening(s*10.52,-45.62,.352,1.383,5.31,T.relief);
   keep(0,-48.681,46,2.485);
   shade(0,-47.52,19,6.173,.68);
 }
 function build(){court();portico();galleries();sanctuary();rear();}
 return {build};
})();
