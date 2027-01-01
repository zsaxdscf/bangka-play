'use strict';
// Neighbourhood vignettes, not cadastral plans. Each plays at the same metre
// scale as the temple and has an unobstructed fighting lane near its centre.
const Wards=(()=>{
 const places=[
  ['艋舺','龍山寺町','龍山寺','廟埕石燈、甘蔗攤與拳館'],
  ['大稻埕','永樂町','茶行亭仔腳','揀茶竹篩排到亭仔腳外頭'],
  ['大龍峒','保安宮前','四十四坎','廟前的刻印攤，匠師在等客'],
  ['總督府','城內','總督府前','報販與車伕聚在紅白塔樓外'],
  ['新公園','臺北新公園','博物館前','走過博物館的石階，聽一段放送亭的廣播'],
  ['臺北橋','大稻埕河岸','橋頭棧埠','從大稻埕渡過淡水河，橋的那頭是三重埔'],
  ['北二中','幸町','臺北第二中學校','上課、游泳，也幫文火找一條通往菊元的路'],
  ['菊元百貨','榮町','菊元百貨店','搭流籠逛七層賣場，到屋頂看城內街景']
 ];
 const labels=[['茶行','茶莊','布行','藥房','振興社','印舖','米行','報紙'],['保安宮','放送','旅館','寫真','冰菓','拳館','行李','渡船']];
 function boards(index){
  const c=canvas2d(512,512),r=rng(176);
  labels[index].forEach((name,i)=>{
    c.save();c.translate((i%2)*256,(i>>1)*128);
    c.fillStyle=['#152d2c','#56261f','#22314a','#643221','#392b25','#73281c','#33332a','#272719'][i];c.fillRect(0,0,256,128);
    for(let j=0;j<114;j++){c.fillStyle='rgba(248,193,98,'+r(.012,.08)+')';c.fillRect(r(-32,246),r(0,128),r(7,159),r(.3,2));}
    c.strokeStyle='#dbac61';c.lineWidth=3;c.strokeRect(5,6,246,116);c.lineWidth=1;c.strokeRect(11,12,234,104);
    c.textAlign='center';c.textBaseline='middle';c.font='bold 86px DFKai-SB,STKaiti,KaiTi,serif';c.fillStyle='#ffe4a0';
    c.shadowColor='#1e1006';c.shadowBlur=2;c.shadowOffsetY=3;
    c.fillText([...name].reverse().join(name.length===2?' ':''),128,68,212);c.restore();
  });return c.canvas;
 }
 function make(id){
  const world=makeVillage(896,4631+id*193);
  const {group,block:B,panel:P,floor,ring,pole,quad,way,pathMark,fenceOut,post,tree,shade,bush,pot,bamboo,stone,rail,lamp,rnd:r}=world;
  const {roof}=tileBuilder(world);
  const brass=0xd3a154,ivory=[1.142,1.035,.874],bone=0xcbb897,ink=0x303338,iron=0x314544,rose=0x932d1c,red=[1.21,.815,.67],oak=[1.1,.82,.67];
  const beam=(a,b,w,col=iron,n=5)=>ring(a,b,w,w,T.flat,col,n,true);
  const floorTone=id===4?[1.028,.985,.877]:id===3?[.848,.889,.907]:id===5?[.878,.876,.91]:[1.014,.986,.933];
  function box(x,y,z,w,h,d,c){B(x,y,z,w,h,d,T.flat,c);}
  function stonework(x,y,z,w,h,d,t=ivory){B(x,y,z,w,h,d,T.ashlar,t,2);}
  function ban(x,y,z,label,w=2.56){
   const u=(label%2)*.5,v=((label>>1)%4)*.25,h=w*(label===8?.357:.423);
   B(x,y-.06,z,w+.136,h+.12,.178,T.wood,0x563928);
   P(x,y,z+.098,w,h,56+(label>>3),white,0,uvBox(u+.004,v+.004,u+.496,v+.246));
  }
  function arch(x,y,z,span,rise,thick,C,N=12){
   const p=(i,k)=>[x+(span*.5+k)*cos(i*PI/N),y+(rise+k)*sin(i*PI/N),z];
   for(let i=0;i<N;i++){
     quad(p(i,0),p(i,thick),p(i+1,thick),p(i+1,0),T.ashlar,C,0,standardUV,Z);
     quad(p(i,0),p(i+1,0),add(p(i+1,0),[0,0,-.32]),add(p(i,0),[0,0,-.32]),T.ashlar,C);
   }
  }
  function basket(x,z,sz=.54,y=0){
   ring([x,y,z],[x,y+.61*sz,z],sz*.78,sz,T.wood,[1.73,1.56,1.05],12,true,4);
   for(let j=0;j<3;j++)pole(x,y+sz*(.077+j*.248),z,sz*.059,sz*(.83+.104*j),T.flat,j===2?0xffce81:0x926138,12);
   pole(x,y+sz*.615,z,.017,sz*.957,T.grass,[.45,.52,.27],13);
   shade(x,z,sz*1.4,sz*1.17);
  }
  function bench(x,z,d=2.14,y=.48){
   B(x,y,z,d,.126,.547,T.wood,oak,1.37);
   for(const s of [-1,1])B(x+s*d*.389,0,z,.122,y,.41,T.wood,0x91745a);
   shade(x,z,d*.66,.54);
  }
  function poleLight(x,z,gas=false){
   const c=gas?iron:0x553d29,h=gas?3.72:5.63;
   pole(x,0,z,h,.09,T.flat,c,8);
   for(const [y,w,d] of [[0,.28,.19],[.18,.189,.52],[.68,.145,.1],[h-.23,.133,.16]])pole(x,y,z,d,w,T.flat,c,8);
   if(gas){
    ring([x,h,z],[x,h+.57,z],.167,.27,T.flat,0xffedb7,6,true);
    for(const i of [-1,1])beam([x+.154*i,h,z+.12],[x+.259*i,h+.58,z+.12],.021,c);
    ring([x,h+.57,z],[x,h+.765,z],.352,.03,T.flat,c,6);
    pole(x,h+.73,z,.112,.04,T.flat,c);
    world.lightSpots.push({x,y:h+.303,z});
   }else{
    for(let j=0;j<2;j++){
     box(x,h-.659*j,z,1.19,.095,.12,c);
     for(const s of [-1,1])pole(x+s*.469,h-.659*j,z,.14,.055,T.ashlar,ivory);
    }
   }
   shade(x,z,.6,.53);
  }
  function wire(a,b,y,z,sag){
    const pt=t=>[mix(a,b,t),y-sag*4*t*(1-t),z];
    for(let i=0;i<12;i++)beam(pt(i/12),pt((i+1)/12),.018,ink,4);
  }
  function booth(x,z,color,sign,mat=T.wares){
   for(const s of [-1,1])post(x+s*1.36,0,z-.44,2.62,.058);
   for(let j=0;j<9;j++){
    const X=x-1.565+j*.348,c=j%2?ivory:color;
    quad([X,2.08,z+.33],[X+.35,2.08,z+.33],[X+.35,2.7,z-1.54],[X,2.7,z-1.54],T.ashlar,c);
    P(X+.175,1.824,z+.34,.35,.273,T.ashlar,c,F.banner);
   }
   B(x,0,z-.39,2.81,.77,.88,T.wood,[1.06,.93,.79],1.28);
   P(x,.747,z-.414,2.524,1.527,mat);
   ban(x,.11,z+.116,sign,1.272);shade(x,z-.23,2.4,1.433);
  }
  function lineShops(x,z,i,deluxe=false,sign=-1){
   const w=5.84,plaster=i%3===0,style=i%4,height=plaster?7.1:6.33+.45*(i%3);
   const skin=plaster?T.ashlar:T.brick,cl=plaster?[1.09,.966,.805]:[1.14,.923,.804];
   const timber=style===2,front=timber?T.boards:i%2?T.arch:T.sash;
   B(x,-.1,z-5.31,w,height,7.21,skin,cl,2.35);
   B(x,3.16,z-.98,w,height-3.12,2.04,skin,cl,2.04);
   stonework(x,0,z-1.06,w,.209,2.708,[.694,.68,.635]);
   P(x,.215,z-1.675,w-.17,2.967,deluxe&&sign<0?T.tea:[T.joss,T.doors,T.cloth,T.herbs,T.tea,T.fruit][i%6],[1.06,.966,.87]);
   B(x,3.02,z-.72,w,.22,2.09,T.wood,0x775c41);
   for(let s of [-1,1]){
     const a=x+s*(w/2-.124);
     B(a,.12,z,.247,3.23,.377,T.brick,cl,1.15);
     for(const b of [.13,2.41,2.57,3.29])stonework(a,b,z,.361,b===.13?.47:.126,.514);
     stonework(a,3.26,z,.197,height-3.26,.213);
     shade(a,z,.55,.48);
   }
   for(let j=0;j<3;j++){
    const at=x+(j-1)*1.75;
    P(at,3.692,z+.073,1.532,2.178,front,timber?ivory:[.78,.84,.788]);
    stonework(at,3.608,z+.088,1.75,.105,.25);
    if(!timber){
     arch(at,5.467,z+.137,1.481,.534,.105,ivory);
     stonework(at,5.951,z+.137,.219,.318,.203);
    }
   }
   if(!timber)arch(x,2.427,z+.245,w-.563,.799,.172,ivory,18);
   stonework(x,3.195,z,w+.025,.18,.515);
   for(const p of [-.168,.063,.29])stonework(x,height+p,z,w+.033,.131,.54);
   const peaks=style===3?3:1;
   for(let j=0;j<peaks;j++){
    const t=x+(j-(peaks-1)*.5)*1.55,b=peaks===1?2.97:1.48;
    const p=a=>[t+b*.5*cos(a),height+.322+.802*sin(a),z+.079];
    for(let i=0;i<12;i++){
      const v=p(i*PI/12),u=p((i+1)*PI/12);
      quad([t,height+.33,z+.079],v,u,[t,height+.33,z+.079],skin,cl,0,standardUV,Z);
      beam(v,u,.101,bone);
    }
    P(t,height+.341,z+.131,.664,.647,T.pierced,ivory);
   }
   for(let s of [-1,1]){
    stonework(x+s*2.48,height,z,.35,.66,.526);
    pole(x+s*2.48,height+.65,z,.168,.253,T.ashlar,ivory);
   }
   roof(x,z-4.69,w-.015,8.99,height-.32,1.45,{rank:0,sweep:.08,colour:[.69,.75,.746]});
   ban(x,2.533,z+.357,sign>=0?sign:deluxe?0:[6,1,2,3,1,4,7,6][i%8],deluxe?2.718:2.167);
   if(timber||deluxe){
     // Roll-down sun blinds cut to differing lengths along the arcade.
     const h=deluxe?.599:.849;
     for(let s of [-1,1]){
       const a=x+s*1.862,z0=z+.266;
       B(a,2.97-h,z0,1.112,h,.033,T.wood,[1.44,1.21,.851]);
       for(let i=0;i<=8;i++)box(a,2.97-h*i/8,z0+.024,1.127,.019,.026,0x6f4428);
       for(const k of [-1,1])box(a+k*.43,2.97-h,z0+.04,.027,h,.037,0x303b33);
     }
   }
   if(deluxe||i%3===2){
    for(const s of [-1,1])lamp(x+s*1.953,3.03,z+.502,.522);
   }
   if(i%3===0||deluxe){
    bench(x+1,z-.512,2.023,.71);
    for(let j=0;j<3;j++)basket(x+.355+j*.638,z-.434,.303,.83);
    pot(x-1.946,0,z+.315,.624,true);bush(x-1.946,z+.315,.92,.46);
   }
   shade(x,z-.383,4,2.98,.798);
  }
  function garden(x,z,w,h,big=1){
   const count=Math.ceil(w*.625);
   for(let j=0;j<count;j++){
     const a=x+w*((j+.49)/count-.5),q=z+r(-.36,.341);
     bush(a,q,r(.67,1.56),0,j%3?T.fern:T.flowers);
     bush(a+r(-.55,.55),q-.66,r(.88,2.03));
   }
   for(let i=0;i<Math.ceil(w/5);i++)tree(x+w*((i+.49)/Math.ceil(w/5)-.5),z-1.35,r(.83,1.21)*h,big);
  }
  function royalPalm(x,z,h){
   ring([x,-.075,z],[x+.08,h,z],.191,.114,T.wood,[.811,.826,.756],9);
   ring([x+.08,h-.65,z],[x+.09,h+.05,z],.144,.173,T.flat,0x6c824d,8,true);
   for(let j=0;j<14;j++){
     const a=j*2.397,sz=3.24+.411*sin(j),cx=cos(a),cz=sin(a);
     P(x+cx*sz*.5,h-sz*(j<6?.256:.649),z+cz*sz*.5,sz,sz*.799,T.frond,
       j<6?[.89,1.12,.84]:[.661,.881,.622],F.leaf,standardUV,-a,.196);
   }
   shade(x,z,1.41,1.36,.71);
  }
  function oldStreet(){
   group('茶莊');
   way(-1.68,1.34,24.134,27.16,false);
   for(let i=0;i<11;i++)lineShops((i-5)*5.85,23.961+.122*(i%3),i+2,i===5);
   for(let i=0;i<2;i++){
     const x=-4.21+6.11*i;
     for(let j=0;j<3;j++){
       const v=x+j*.98;
       basket(v,24.81,.412);basket(v,24.81,.396,.278);
     }
   }
   for(let j=0;j<9;j++)basket(7.01+j%4*.852,23.83+Math.floor(j/4)*.759,.414);
   P(9.8,.082,25.13,2.62,1.674,T.cycle);
   P(-12.4,.034,25.596,3.037,1.927,T.cab);
   booth(15.3,25.3,[.296,.513,.554],2,T.cloth);
   booth(-17.38,25.213,[1.28,.532,.384],4,T.fruit);
   // Arcades behind the fighting lane, laundry and wires under the eaves.
   for(let i=0;i<4;i++){
    const x=-21.66+14.36*i;
    poleLight(x,25.7);
    if(i)for(let j=0;j<2;j++)wire(x-14.36,x,5.701-j*.662,25.667,.637+j*.27);
   }
   pathMark(-31,31,18,40.11);paving(-28.6,28.6,24.65,27.03);
   for(const e of [27.05,36.812]){
    for(let j=-21;j<21;j++)stonework(j*1.196,.003,e,1.17,.031,.316,[.81,.785,.732]);
    for(let j=-7;j<=7;j++){
     B(j*3.42,.003,e+.266,.536,.014,.185,T.flat,0x423b34);
     for(let i=-2;i<=2;i++)box(j*3.42+i*.098,.018,e+.264,.053,.008,.176,0x967863);
    }
   }
   paving(-26,26,36.98,39.7);
   // Low tea-drying frames on the near pavement, outside the walking strip.
   for(const [x,z,n] of [[-11.33,38.93,4],[-1.32,39.59,3],[10.43,38.89,4]]){
     bench(x,z,n*1.14,.56);
     for(let j=0;j<n;j++){
       const X=x+(j+.5-n*.5)*1.142;
       basket(X,z,.535,.681);
       if(j===0&&x<0)basket(X,z,.525,1.012);
     }
     if(n>3){pot(x-2.86,0,z,.87,true);bush(x-2.86,z,1.21,.62);}
   }
   for(const s of [-1,1]){
     garden(s*19.87,43.52,9.807,7.15,1);
     tree(s*24.345,30.81,9);
     for(let j=0;j<6;j++)basket(s*(12.77+.89*(j%3)),39+j%2*.56,.404);
     poleLight(s*16.61,40.51,true);
   }
  }
  function paving(left,right,a,b){
   floor((left+right)*.5,.004,(a+b)*.5,right-left,b-a,T.graniteRoad,[.925,.889,.793],uvBox(0,0,(right-left)/3.17,(b-a)/3.17));
  }
  function shrine(){
   group('保安宮前');
   pathMark(-26,26,13,37.71);
   for(let side of [-1,1]){
     for(let i=0;i<3;i++)lineShops(side*(18.18+i*5.85),21.42,side<0?i:i+3);
     garden(14.961*side,22.163,5.57,8.47,1);
     bamboo(side*13.64,21.79,6.132);
   }
   paving(-14.42,14.42,14.55,26.38);
   paving(-3.67,3.67,26.38,37.713);
   for(const s of [-1,1])for(let j=0;j<10;j++)stonework(s*3.76,.004,26.961+j*1.134,.18,.026,1.12,[.957,.901,.816]);
   // A double eave, two flanking returns and separate bracket colours
   // either side of the centre line evoke the opposing carpenters' work.
   for(const f of [-1,0,1]){
    const central=f===0,x=f*9.71,z=central?16.683:18.713,w=central?12.32:6.89,d=central?7.24:6.56,h=central?4.959:4.06;
    for(let i=0;i<4;i++)stonework(x,i*.158,z+1.06,w+1.21-.26*i,.164,d+1.72-.522*i,[.785,.826,.787]);
    B(x,.635,z-1.61,w,h-1.11,d-2.75,T.brick,[1.19,.869,.748],1.696);
    const bays=central?3:2;
    for(let j=0;j<bays;j++){
     const center=x+w*((j+.5)/bays-.5);
     P(center,.662,z+.711,w/bays-.1,3.276,central?T.doors:T.screen,[1.1,.965,.76]);
     if(central)P(center,.776,z+.813,w/bays-.615,2.991,T.joss,[1.16,1.02,.9]);
    }
    for(let j=0;j<=bays;j++){
      const u=x+w*(j/bays-.5),v=z+d*.5-.77;
      post(u,.615,v,h-.398,.188,true);
      P(u,.674,v+.184,.768,h-1.17,central&&j>0&&j<3?T.stoneColumn:T.copperColumn);
      P(u,h-1.03,v+.354,1.63,.922,T.bracket,u<0?ivory:[.981,1.149,1.14]);
      if(j<bays)lamp(u+.667,h-.536,v+.461,.478);
    }
    B(x,h-.51,z+d*.5-.79,w+.62,.464,.554,T.lacquer,white,1.2);
    roof(x,z,w+1.445,d+1.26,h,1.726,{hip:central?1.6:1.345,rank:central?1:3,sweep:central?.87:.559,colour:[1.16,.942,.76]});
    shade(x,z+2.2,w*.75,4.87,.8);
   }
   B(0,6.21,16.3,8.415,1.39,4,T.wood,oak);
   for(let j=-2;j<=2;j++)P(j*1.92,6.11,18.46,1.646,1.07,T.bracket);
   roof(0,16.3,11.526,7.38,7.49,1.983,{rank:2,hip:1.53,sweep:.91,teal:true,colour:[1.129,.897,.706]});
   ban(0,3.39,19.886,8,3.041);
   for(const s of [-1,1]){
    stone(s*4.32,0,22.627,1.17,.708,1.161);
    P(s*4.32,.693,22.73,1.647,1.581,T.lion,white,0,s===1?uvBox(1,0,0,1):standardUV);
    for(let j=0;j<2;j++)poleLight(s*(7.8+12.297*j),24.131,true);
    garden(s*17.3,41.674,16,7,1);
   }
   P(0,.045,22.55,2.944,2.827,T.burner);
   for(const side of [-1,1]){
     rail(side*4.107,38.797,side*16.16,38.797,.693,true,0,1.87);
     for(let i=0;i<3;i++){
       const x=side*(4.622+i*3.774);
       pot(x,0,39.64,.694);bush(x,39.64,1.341,.539,i?T.fern:T.flowers);
     }
     for(const dx of [2.661,5.187])lamp(side*dx,4.151,20.236,.674);
   }
   booth(-11.136,25.321,[.665,.423,.283],5);
   booth(12.164,25.213,[.32,.478,.449],13,T.boards);
  }
  // A generalised, compressed elevation. The modern red-and-white tower
  // is separate from the older broadcasting site brought up in dialogue.
  function bureau(){
   group('總督府前');
   const brick=[1.226,.797,.69],trim=[1.368,1.312,1.171];
   function wing(x,z,w,h,bays,n,cap=true){
    B(x,-.15,z-4,w,h+.141,8,T.brick,brick,1.98);
    stonework(x,-.1,z-3.895,w+.21,.969,8.226,[.812,.82,.768]);
    stonework(x,h-.12,z-3.872,w+.43,.43,8.579,trim);
    stonework(x,h+.36,z-3.889,w+.29,.223,8.339,trim);
    for(const s of [-1,1]){
     const u=x+s*(w/2-.276);
     for(let j=0;j<h/.573-1;j++)stonework(u,j*.573,z,.527,j%3===1?.219:.114,.393,trim);
    }
    const rise=(h-1.04)/n;
    for(let i=0;i<n;i++){
     const y=.716+i*rise;
     for(const off of [0,rise*.51])stonework(x,y+off,z+.047,w,.167,.175,trim);
     for(let j=0;j<bays;j++){
      const a=x+(j+.5-bays/2)*(w-1.34)/bays,span=(w-1.26)/bays*.623;
      box(a,y+.248,z+.14,span+.16,rise*.747,.058,0xecdcc6);
      P(a,y+.277,z+.181,span,rise*.695,T.sash,[.472,.527,.518]);
      if(i===0||i===n-1)arch(a,y+rise*.869,z+.204,span+.044,rise*.114,.116,trim,7);
      stonework(a,y+.141,z+.196,span+.417,.108,.238,trim);
     }
    }
    if(cap)roof(x,z-4,w+.514,8.27,h+.694,1.417,{hip:3.84,sweep:0,rank:0,body:false,name:T.slate,colour:[.482,.555,.629]});
   }
   for(const s of [-1,1]){
    wing(s*15.3,1.6,23.6,11.54,12,5);
    wing(s*26.134,4.021,7.8,13.15,4,5);
    wing(s*5.011,3.753,4.8,12.33,2,5);
    // Recessed arcades on the two long wings, visible across three storeys.
    const x=s*14.831;
    for(let j=0;j<=7;j++){
      const cx=x+(j-3.5)*2.125;
      stonework(cx,.932,2.612,.317,8.236,.676,trim);
      for(let y of [.916,3.17,5.896,8.446])stonework(cx,y,2.612,.48,.223,.779,trim);
      if(j<7){
        arch(cx+1.0625,8.679,2.986,1.866,.86,.191,trim,9);
        for(let k=0;k<5;k++)box(cx+.276+k*.389,5.671,2.754,.057,.486,.084,0xc0af90);
      }
    }
    for(const [y,h] of [[.615,.455],[3.32,.18],[5.472,.266],[6.088,.171],[9.672,.493],[10.212,.232]]){
      stonework(x,y,2.432,15.257,h,1.18,trim);
    }
    for(let i=0;i<2;i++){
      const ax=s*(7.417+i*14.738);
      stonework(ax,.462,3.136,.31,10.179,.719,trim);
      pole(ax,10.47,3.136,.726,.207,T.ashlar,trim);
    }
   }
   wing(0,4.927,6.62,12.852,3,5,false);
   wing(0,3.481,4.63,18.64,2,7,false);
   for(let i of [-1,1])for(let j of [-1,1]){
    stonework(i*2.097,12.463,-.397+j*3.869,.47,7.908,.506,trim);
    pole(i*2.097,20.31,-.397+j*3.869,.715,.197,T.ashlar,trim);
   }
   for(const y of [13.29,17.136,18.904,20.048])stonework(0,y,-.382,5.178,.235,8.31,trim);
   for(const s of [-1,1]){
     stonework(s*1.895,12.981,3.731,.401,7.747,.477,trim);
     for(let i=0;i<5;i++)stonework(s*1.895,17.239+i*.692,3.742,.57,.145,.674,trim);
     box(s*.979,13.24,3.802,.813,4.074,.101,0x281e1c);
     for(const a of [-1,1])stonework(s*.979+a*.468,13.24,3.937,.142,4.131,.199,trim);
   }
   for(const x of [-1.31,0,1.31])P(x,18.94,3.661,.772,1.019,T.boards);
   roof(0,-.334,4.731,7.735,20.356,2.557,{hip:2.266,sweep:0,rank:0,body:false,name:T.slate,colour:[.478,.506,.564]});
   pole(0,22.7,0,2.745,.054,T.flat,iron);
   stonework(0,4.73,5.346,8.55,.531,3.14,trim);
   for(let i=-1;i<=1;i++)arch(i*2.59,2.743,6.942,2.195,1.804,.301,trim);
   for(let x of [-3.887,-1.299,1.299,3.887])stonework(x,0,6.815,.53,3.005,.643,trim);
   for(let s of [-1,1]){
     for(let j=0;j<5;j++)tree(s*(6.923+j*6.4),r(7.5,11.78),r(2.873,3.617),1);
     for(let j=0;j<4;j++){
      const x=s*(5.2+7.747*j);
      poleLight(x+(s===1?2.95:-1.72),18.357,true);
      rail(x,18.75,x+s*7.666,18.75,.924,true,0,2.55);
      for(let n=0;n<9;n++)bush(x+s*n*.85,17.54,.95);
     }
     garden(s*21.451,42.6,14.1,9.1);
     tree(s*16.87,24.53,7.96);
     P(s*11.28,.037,25.264,2.392,1.684,s===1?T.cycle:T.cab);
   }
   way(-5.114,5.114,21.021,27.61);
   pathMark(-4.4,4.4,4,41);
   pathMark(-32,32,20.792,38.8);
   paving(-30.11,30.11,21.15,27.18);
   paving(-30.11,30.11,36.67,39.98);
   for(let s of [-1,1])for(let j=0;j<15;j++){
     const x=s*(.848+1.695*j);
     for(let d of [27.177,36.675])stonework(x,.008,d,1.67,.051,.32,[.928,.891,.821]);
   }
   booth(14.917,25.1,[.393,.518,.525],7,T.boards);
   for(const s of [-1,1]){
     for(let i=0;i<6;i++){
       const x=s*(5.92+2.317*i);
       stonework(x,.01,39.922,2.265,.254,.56,[.861,.83,.791]);
       for(const dz of [40.05,40.41])bush(x+r(-.68,.68),dz,1.117,.138);
     }
     poleLight(s*20.94,25.35,true);
   }
  }
  function park(){
   group('博物館');
   const pale=[1.243,1.223,1.108],copper=[.89,1.012,.913];
   B(0,.13,5.16,31.2,6.92,9.01,T.ashlar,pale,2.11);
   for(const s of [-1,1]){
    const x=11.663*s;
    for(let i=0;i<4;i++){
     P(s*(8.17+i*2.04),1.522,9.688,1.403,4.713,T.sash,[.627,.698,.713]);
     stonework(s*(8.17+i*2.04),1.353,9.69,1.756,.207,.319);
    }
    stonework(x,6.631,9.746,8.374,.823,.662,pale);
    roof(s*11,5.15,9.43,9.65,7.417,1.137,{rank:0,hip:3.735,colour:copper,sweep:0});
    stonework(x,1.09,10.07,8.06,.415,1.21,pale);
    stonework(x,3.972,10.021,8.06,.22,.95,pale);
    for(let j=0;j<5;j++){
      const a=s*(7.881+j*1.918);
      stonework(a,1.418,10.483,.456,5.408,.513,pale);
      stonework(a,6.471,10.484,.65,.284,.739,pale);
      if(j<4)for(let k=0;k<5;k++)stonework(a+s*(.347+k*.303),4.08,10.39,.063,.387,.061,pale);
    }
    stonework(s*16.94,.009,5.678,5.346,7.81,10.914,pale);
    for(let j=0;j<3;j++)P(s*16.94+(j-1)*1.352,1.626,11.164,1.176,5.283,T.sash,[.514,.518,.48]);
    for(let j=0;j<4;j++){
     const a=s*16.94+(j-1.5)*1.499;
     pole(a,1.463,11.91,5.717,.285,T.ashlar,pale,10);
     stonework(a,6.965,11.917,.732,.357,.763,pale);
    }
    for(const y of [1.12,7.286,7.825])stonework(s*16.94,y,11.482,5.444,.359,1.795,pale);
    for(const d of [-1,1]){
      const u=s*16.94;
      quad([u,8.032,12.214],[u+d*2.734,8.032,12.214],[u,9.13,12.214],[u,9.13,12.214],T.ashlar,ivory,0,standardUV,Z);
      beam([u+d*2.776,8.068,12.371],[u,9.171,12.371],.113,0xebdfc1);
    }
   }
   // Fluted portico and triangulated pediment in front of the drum.
   for(let i=0;i<9;i++)stonework(0,i*.172,13.44-i*.211,14.663-.126*i,.183,6.5-.195*i,pale);
   P(0,1.524,9.706,9.771,5.66,T.doors,[.5,.536,.511]);
   for(let j=0;j<6;j++){
    const x=(j-2.5)*2.217,z=13.21;
    stonework(x,1.488,z,1.113,.42,1.121,pale);
    ring([x,1.811,z],[x,7.583,z],.493,.372,T.ashlar,pale,18,true);
    for(let n=0;n<10;n++){
     const v=n*PI/9;
     beam([x+.498*cos(v),1.879,z+.498*sin(v)],[x+.384*cos(v),7.549,z+.384*sin(v)],.018,0xcfc7b5,4);
    }
    for(const [y,w,h] of [[1.835,.562,.131],[7.208,.469,.128],[7.425,.58,.216]])pole(x,y,z,h,w,T.ashlar,pale,16);
    stonework(x,7.556,z,1.27,.305,1.271,pale);
   }
   stonework(0,7.828,11.74,13.943,1.337,5.023,pale);
   for(let j=-9;j<=9;j++)stonework(j*.711,8.103,14.29,.245,.758,.167,[.938,.918,.846]);
   for(let s of [-1,1]){
    quad([0,9.106,14.019],[s*7.095,9.106,14.019],[0,11.907,14.019],[0,11.907,14.019],T.ashlar,ivory,0,standardUV,Z);
    beam([s*7.163,9.054,14.149],[0,11.963,14.149],.202,0xe8d9b3,7);
    quad([0,11.972,14.013],[s*7.145,9.064,14.013],[s*7.145,9.064,4.63],[0,11.972,4.63],T.slate,copper,0,uvBox(0,0,3.44,3.74),Y);
   }
   for(let i=0;i<3;i++)stonework(0,11.124+i*.343,6.381,10.371-i*.483,.369,8.382-i*.137,pale);
   for(let j=-3;j<=3;j++)P(j*1.372,9.13,10.441,.68,1.276,T.sash,[.513,.49,.471]);
   ring([0,10.086,14.028],[0,10.086,14.24],.71,.701,T.ashlar,[1.063,.966,.846],19,true);
   ring([0,10.086,14.241],[0,10.086,14.34],.446,.471,T.ashlar,pale,19,true);
   const drum=5.83;
   pole(0,6.781,drum,4.762,4.989,T.ashlar,pale,24);
   for(const y of [10.993,11.53])pole(0,y,drum,.276,5.151,T.ashlar,pale,24);
   const fn=(a,v)=>[4.93*cos(a)*cos(v),11.747+4.351*sin(v),drum+4.93*sin(a)*cos(v)];
   for(let j=0;j<20;j++){
     const a=TAU*j/20,b=a+TAU/20;
     P(cos(a)*5,8.416,drum+5*sin(a),.766,2.31,T.sash,[.58,.642,.6],0,standardUV,PI/2-a);
     for(let k=0;k<7;k++){
       const m=k*PI/14,p=m+PI/14;
       quad(fn(a,m),fn(b,m),fn(b,p),fn(a,p),T.slate,copper,0,standardUV,unit([cos(a)*cos(m),sin(m),sin(a)*cos(m)]));
       beam(fn(a,m),fn(a,p),.056,0x788e81);
       beam(fn(a,m),fn(b,m),.032,0x858f83);
     }
   }
   pole(0,15.983,drum,.537,.7,T.flat,0x476e67);pole(0,16.49,drum,.79,.089,T.flat,0xd5b36a);
   pathMark(-3.648,3.648,16.37,44.892);
   pathMark(-30,30,28.11,34.716,.43,true);
   // Round the junction where the worn cross-path joins the museum walk.
   for(let i=0;i<7;i++){
     const dx=6.353-i*.433,dz=3.32+.076*i*i;
     pathMark(-dx,dx,31.408-dz,31.408+dz,.91,true);
   }
   way(-4,4,16.84,27.1,false);
   paving(-3.64,3.64,16.55,25.31);
   for(let s of [-1,1]){
    garden(s*19.718,18.478,19.86,9.71);
    garden(s*14.652,24.168,9.381,7.968);
    garden(s*19.126,46.17,14.97,8.641);
    poleLight(s*4.79,22.959,true);
    royalPalm(s*7.293,19.254,10.822);
    royalPalm(s*11.43,16.51,9.089);
    for(let i=0;i<2;i++){
     bench(s*(9.24+9.51*i),25.47,2.622);
     B(s*(9.24+9.51*i),.748,25.176,2.62,.375,.073,T.wood,oak);
     for(let j of [-1,1])box(s*(9.24+9.51*i)+j,.37,25.144,.086,.719,.061,iron);
    }
    for(let j=0;j<14;j++)bush(s*(4+j*1.26),38.996,.89+r(.089,.713),0,j%4?T.fern:T.flowers);
    for(let j=0;j<22;j++){
      const x=s*(3.84+j*.903);
      bush(x,38.966+r(.034,.74),.86+r(.08,.556),0,j%3?T.flowers:T.fern);
    }
    rail(s*3.98,38.61,s*17.039,38.61,.596,false,.016,2.399);
   }
   tree(-7.691,24.311,8.479);booth(-12.1,25.536,[.891,.439,.284],12,T.fruit);
   // The 1934 radio pavilion. The speaker openings face four ways.
   // Stone base, bronze screens and a small swept copper roof.
   const x=7.079,z=24.675,grey=[1.181,1.078,.969],metal=0x627364;
   group('臺北放送局・放送亭');
   pole(x,.005,z,.012,1.431,T.ashlar,[.884,.82,.766],24);
   pole(x,.015,z,.018,1.091,T.brick,[.895,.883,.845],20);
   stonework(x,.026,z,1.142,.103,1.142,grey);
   stonework(x,.124,z,1.02,.192,1.02,grey);
   stonework(x,.31,z,.917,1.291,.917,grey);
   for(const y of [.408,1.52,1.642])stonework(x,y,z,y===.408?.938:1.011,.074,y===.408?.938:1.011,grey);
   stonework(x,1.683,z,1.341,.117,1.341,grey);
   stonework(x,1.794,z,1.118,.112,1.118,grey);
   box(x,1.907,z,.852,.717,.852,0x162323);
   for(const s of [-1,1]){
     for(const j of [-1,1])stonework(x+s*.429,1.899,z+j*.429,.162,.807,.162,grey);
     for(const a of [-.297,-.158,0,.158,.297]){
       box(x+a,1.926,z+s*.434,.035,.674,.035,metal);
       box(x+s*.434,1.926,z+a,.035,.674,.035,metal);
       box(x,2.261+a,z+s*.443,.68,.039,.041,metal);
       box(x+s*.443,2.261+a,z,.041,.039,.68,metal);
     }
     const b=z+s*.466;
     for(const j of [-1,1]){
       beam([x,1.409,b],[x+j*.121,1.229,b],.017,metal);
       beam([x+j*.121,1.229,b],[x+j*.121,.766,b],.017,metal);
       beam([x+j*.121,.766,b],[x,.591,b],.017,metal);
     }
   }
   stonework(x,2.601,z,1.184,.143,1.184,grey);
   for(let i=0;i<4;i++){
     const pt=(u,v,h)=>[x+u*cos(i*PI/2)+v*sin(i*PI/2),h,z-u*sin(i*PI/2)+v*cos(i*PI/2)];
     for(let j=0;j<6;j++){
       const a=j/3-1,b=a+1/3;
       const e=u=>pt(.958*u,.958,2.824+.186*u**4);
       const mid=u=>pt(.48*u,.481,2.955+.059*u**4);
       quad(e(a),e(b),mid(b),mid(a),T.panTile,[.622,.801,.763]);
       quad(mid(a),mid(b),pt(.04,.04,3.251),pt(-.04,.04,3.251),T.panTile,[.637,.805,.758]);
       beam(e(a),e(b),.049,metal);beam(e(a),mid(a),.024,metal);
     }
   }
   pole(x,3.126,z,.253,.139,T.flat,metal,8);pole(x,3.34,z,.122,.054,T.flat,brass);
   shade(x,z,1.665,1.112);
  }
  function quay(){
   Crossing.build(world,roof,poleLight,booth,basket);
   group('棧埠');
   const tide=Crossing.water+.688; // Mast base measured from the gunwale.
   function boat(x,z,d,sail){
    const at=(t,y,s)=>[x+d*t,y+Crossing.water+.028+Math.pow(Math.abs(t)*2,4)*.491*d*.136,z+s*(.366+.082*d)*(1-2.722*t*t)];
    for(let j=-5;j<5;j++)for(let s of [-1,1]){
     const a=j*.1,b=a+.1;
     quad(at(a,-.16,s),at(b,-.16,s),at(b,.685,s),at(a,.685,s),T.wood,[.764,.671,.521]);
     beam(at(a,.28,s),at(b,.28,s),.04,0x513528);
     beam(at(a,.69,s),at(b,.69,s),.034,0xd4aa69);
     quad(at(a,.364,s),at(b,.364,s),at(b,.364,0),at(a,.364,0),T.wood);
    }
    for(const t of [-.5,.5]){
     quad(at(t,-.16,-1),at(t,-.16,1),at(t,.684,1),at(t,.684,-1),T.wood,[.782,.703,.581]);
     beam(at(t,.687,-1),at(t,.687,1),.047,0xcb9452);
    }
    for(let j=-3;j<=3;j+=2)beam(at(j*.11,.466,-1),at(j*.11,.466,1),.091,0x986746);
    if(sail){
     const h=d*.777;
     pole(x-.2,tide,z,h,.077,T.wood,oak);
     const p=(j,t)=>[x-.234+(t-.248)*d*(.41-.093*j/6),tide+.724+(h-.914)*j/6+.336*t,z+.367*sin(t*PI)];
     for(let j=0;j<6;j++){
      for(let l=0;l<5;l++){
       const a=p(j,l/5),b=p(j,(l+1)/5);
       quad(a,b,p(j+1,(l+1)/5),p(j+1,l/5),T.ashlar,j%2?[1.21,1.106,.891]:[1.18,1.021,.836]);
       beam(add(a,[0,0,.026]),add(b,[0,0,.026]),.035,0x745030);
      }
      for(const c of [0,.238,1])beam(add(p(j,c),[0,0,.032]),add(p(j+1,c),[0,0,.032]),.027,0x6a4424);
     }
     beam(p(6,0),p(6,1),.044,0x6e512e);
     for(const side of [-1,1])beam([x-.2,h+tide,z],at(side*.417,.62,1),.024,0x563821);
    }else{
     for(let i=0;i<6;i++){
      const q=(j,t)=>[x+d*(t*.369-.111),tide+.08+.89*sin(j*PI/6),z+.84*cos(j*PI/6)];
      quad(q(i,0),q(i,1),q(i+1,1),q(i+1,0),T.wood,[1.136,1.177,1.131]);
      for(let k=0;k<4;k++)beam(q(i,k/3),q(i+1,k/3),.041,0x493722);
     }
    }
   }
   for(const args of Crossing.boats)boat(...args);
   pathMark(-34,34,18,43.61);
   B(0,Crossing.water-.2,22.22,173,.12-Crossing.water,1.307,T.stone,white,2);
   for(let j=-30;j<30;j++){
    const x=j*.992;
    B(x,-.122,23.893,.975,.128,3.827,T.wood,[.876,.844,.812],1.79);
    if(j%4===0&&(j<=4||j>=16)){
     pole(x,Crossing.water-.2,22.227,.873-Crossing.water,.172,T.wood,oak,10);
     for(let k=0;k<3;k++)pole(x,.343+.044*k,22.227,.04,.184,T.flat,0xd6b376);
     beam([x,.412,22.227],[x+1.984,.119,22.227],.033,0xb2945a);
     beam([x+1.984,.119,22.227],[x+3.968,.412,22.227],.033,0xb2945a);
    }
   }
   for(const s of [-1,1]){
    for(let i=0;i<6;i++){
     const x=s*((s>0?5.065:7.832)+(i%3)*1.039);
     B(x,Math.floor(i/3)*.832,23.374,1.021,.815,.928,T.wood,[.978,.928,.821]);
     for(let j of [-1,1])box(x+j*.383,Math.floor(i/3)*.832,23.851,.057,.816,.064,0x5f4a35);
    }
    poleLight(s>0?18.87:-16.817,24.009,true);
    if(s<0)for(let i=0;i<4;i++)basket(s*(4.331+i*.845),24.227,.432);
    for(let i=0;i<3;i++){
      B(s*27.64,0,22+i*7,9.51,5.97,6.94,T.brick,white,2.617);
      roof(s*27.64,22+i*7,10.06,7.19,5.962,1.548,{rank:0,sweep:.16});
      P(s*22.876,.02,22+i*7,5.84,4.44,T.boards,ivory,0,standardUV,-s*PI/2);
    }
    tree(s*20.946,25.379,7.351);
    for(let j=0;j<6;j++)basket(s*(8.17+j*.91),38.962,.523);
    for(let j=0;j<3;j++){
      const x=s*(5.22+j*.898);
      B(x,.027,39.409,.891,.745,.823,T.wood,[.878,.793,.665]);
      for(let a of [-1,1])box(x+a*.291,.023,39.41,.052,.767,.837,0x73522f);
      if(j===1)for(let k=0;k<3;k++)pole(x,.78+k*.072,39.41,.058,.374,T.flat,0xb18651,15);
    }
    for(let j=0;j<3;j++){
      const x=s*(8.48+j*1.392);
      pole(x,0,39.382,1.177,.603,T.wood,[.988,.866,.731],12);
      for(const h of [.069,.328,.891,1.08])pole(x,h,39.382,.062,.627,T.flat,iron,12);
    }
    tree(s*19.89,40.895,9.27);
   }
   booth(-15,24.91,[.588,.701,.715],15);P(16.07,.008,24.84,3.591,2.284,T.cab);
   way(-14.19,14.19,22.76,28.132,false);
   fenceOut(-10.84,-4,22.338,24.89);fenceOut(4,7.76,22.338,24.89);
  }
  group('sky');
  const at=(i,y)=>[106*cos(i*TAU/16),y,106*sin(i*TAU/16)];
  for(let i=0;i<16;i++){
   quad(at(i,-6),at(i+1,-6),at(i+1,72),at(i,72),T.flat,white,16);
   quad(at(i,72),at(i+1,72),[0,72,0],[0,72,0],T.flat,white,16);
  }
  group('road');
  floor(0,-.009,id===5?71.05:0,173,id===5?97.984:182,T.clayCourt,floorTone,uvBox(0,0,20,20),F.land);
  way(-22.65,22.65,26.16,38.273,false);
  if(id===1)oldStreet();
  if(id===2)shrine();
  if(id===3)bureau();
  if(id===4)park();
  if(id===5)quay();
  if(id>=6)ShowaStreets.build(id,world,{box,stonework,beam,arch,bench,poleLight,wire,booth,lineShops,garden,royalPalm,roof,ban});
  group('街畔');
  if(id!==5)for(let s of [-1,1]){
    for(let j=0;j<8;j++){
      const x=s*(27.34+1.9*sin(j*3.64)),z=6.367*j-5.67;
      if(id===3||id===4||id===6){
        const X=s*24.917;
        if(z>17||id===4){
         tree(x,z,r(7.247,10.62),0);
         if(j%2===0)bamboo(X,z-.263,4.292);
         for(let i=0;i<5;i++)bush(X,z+1.16*i,1.647,0,i%3?T.fern:T.flowers);
        }
      }else if(z<18.5||id!==7&&z>25.91){
        const h=r(4.717,6.211);
        B(x,0,z,6.37,h,6.357,T.brick,0x956f56,1.839);
        roof(x,z,7.38,6.633,h-.038,1.526,{rank:0});
        P(x-s*3.21,0,z,5.862,4.3,T.doors,ivory,0,standardUV,-s*PI/2);
      }
      if(j%2)tree(s*30,z,9,0);
    }
    for(let i=0;i<5;i++)garden(s*(i*5.1+3.447),-7.67,5.22,8.31,0);
  }
  for(let s of [-1,1]){
   for(let i=0;i<6;i++)bush(s*(8.688+i*2.86),39.761,1.337,0,i%3?T.fern:T.flowers);
   for(let i=0;i<5;i++){
    let x=s*(3.341+i*6.466);
    B(x,-.09,71.22,6.46,5.725,7.71,T.brick,[.899,.799,.681],2.669);
    P(x,0,67.355,6.37,4.86,i%3?T.boards:T.sash,[.837,.843,.778],0,standardUV,PI);
    roof(x,71.23,6.55,8.907,5.64,1.276,{rank:0,sweep:.092});
   }
  }
  return {parts:spatialBatches(world.parts),paths:createPaths(world,id===5),soil:world.soil(),lamps:world.lightSpots,id};
 }
 return {places,make,boards};
})();
