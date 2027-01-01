'use strict';
// Solid props are streamed in the actor pass, so both fighter and prop
// can pass behind street furniture. Their shadows stay on the walking plane.
const StreetProps=(()=>{
 function draw(mesh,disc,cam){
   function object(kind,x,y,z,yaw,roll=0,pitch=0,open=0){
     const cy=cos(yaw),sy=sin(yaw),cr=cos(roll),sr=sin(roll),cp=cos(pitch),sp=sin(pitch);
     const p=(a,b,c)=>{
       const f=cr*a-sr*b,k=sr*a+cr*b;
       return [x+f*cy-(sp*k+cp*c)*sy,y+cp*k-sp*c,z+f*sy+(sp*k+cp*c)*cy];
     };
     function box(a,b,c,w,h,d,col){
       const u=w/2,v=h/2,r=d/2;
       let base=t=>[p(a-u,b+t*v,c+r),p(a+u,b+t*v,c+r),p(a+u,b+t*v,c-r),p(a-u,b+t*v,c-r)];
       const B=base(-1),U=base(1),C=rgb(col);
       for(let j=0;j<4;j++){
         let n=(j+1)%4;
         mesh.quad(B[j],B[n],U[n],U[j],T.flat,mul(C,j%2?.73:.93),32);
       }
       mesh.quad(...U,T.flat,mul(C,1.042),32);mesh.quad(...B.reverse(),T.flat,mul(C,.66),32);
     }
     if(kind==='board'||kind==='display'){
       const sign=kind==='board';
       for(const s of [-1,1])box(.36*s,.5,0,.07,1,.07,0x70462a);
       box(0,1,0,1.2,.73,.092,0x622e1c);box(0,1,.05,1.11,.64,.03,0xf8d593);
       box(0,1.41,0,1.36,.084,.25,0x383c31);
       if(sign){
         box(0,1,.084,.78,.071,.02,0x9d321c);
         for(let i=0;i<5;i++)box(.41-.036*i,1,.09,.038,.084+.063*i,.02,0x9d321c);
       }else{
         for(let k=0;k<2;k++)for(let i=0;i<7;i++)box((i-3)*.128,1.29-.187*k-Math.abs(i-3)*.028,.09,.134,.062,.02,0x22604b);
         for(let s=-1;s<=1;s++)box(s*.29,.862,.091,.038,.229,.02,0x973e29);
       }
     }else if(kind==='tea'){
       // The two boat owners now sit down to tea together.
       for(const s of [-1,1])box(.32*s,.242,0,.092,.48,.376,0x75432a);
       for(let j=-1;j<=1;j++)box(0,.515,j*.205,1.16,.098,.2,0xb8733e);
       for(const side of [-1,1]){
         const at=(i,r,h)=>p(side*.254+cos(i*TAU/12)*r,h,sin(i*TAU/12)*r);
         for(let i=0;i<12;i++){
           const q=(h,r,top,w,c)=>mesh.quad(at(i,r,h),at(i+1,r,h),at(i+1,w,top),at(i,w,top),T.flat,c,32);
           q(.566,.081,.609,.083,0x375370);q(.609,.083,.704,.171,0xf6edd1);
           q(.704,.171,.733,.183,0x224b82);q(.733,.183,.737,.158,0xfcf8e6);
           q(.737,.158,.718,.149,0xc9cbba);
           q(.718,.149,.718,0,0x995526);
         }
       }
     }else if(kind==='lunch'||kind==='bag'||kind==='papers'){
       const cloth=kind==='bag',notes=kind==='papers';
       for(const s of [-1,1])box(.23*s,.318,0,.075,.636,.24,0x653c22);
       box(0,.67,0,.946,.083,.52,0xb87132);
       box(0,.784,0,.59,.155,.376,cloth?0x315546:notes?0xa76537:0xa44029);
       box(0,.875,0,.63,.047,.394,cloth?0x6e9977:notes?0xffda90:0x71301d);
       if(cloth){
         for(let s of [-1,1])box(.19*s,.974,0,.04,.26,.05,0xdeab62);
         box(0,1.119,0,.42,.045,.055,0xe3ac53);
       }
       box(0,.793,.194,.3,.104,.01,0xffe9b7);
       for(let i=-1;i<=1;i++)box(i*.072,.792,.206,.042,.07,.01,0x802c1b);
     }else if(kind==='bench'){
        for(let s of [-1,1]){
          for(let r of [-1,1])box(.47*s,.207,.122*r,.085,.412,.078,0x8b4622);
          box(.47*s,.19,0,.083,.059,.342,0xc97731);
          box(.47*s,.336,0,.152,.113,.335,0x68391c);
        }
        box(0,.292,0,.92,.07,.064,0xaf5922);
        box(0,.418,0,1.324,.089,.386,0x8d471f);
        for(let s of [-1,1]){
          box(0,.467,.093*s,1.346,.047,.18,0xdd9344);
          box(0,.439,.197*s,1.328,.022,.021,0xf5bf74);
          box(.47*s,.489,0,.044,.014,.04,0x41241c);
        }
     }else if(kind==='crate'){
        box(0,.297,0,.666,.554,.543,0x5c2817);
        for(let s of [-1,1]){
          for(let t of [-1,1])box(.318*s,.298,.262*t,.068,.594,.076,0xd09547);
          for(let j=0;j<3;j++){
             box(0,.11+.182*j,.279*s,.628,.15,.036,0xad6938);
             box(.342*s,.111+.182*j,0,.036,.152,.524,0x94451f);
          }
          box(0,.565,.275*s,.69,.077,.069,0xe9ad67);
          box(.335*s,.558,0,.065,.094,.627,0xd98d42);
          box(0,.287,s*.308,.36,.20,.018,0xffcc74);
          box(0,.287,s*.321,.122,.126,.02,0xb82f1c);
        }
        for(let j=-1;j<=1;j++)box(0,.567,.151*j,.619,.047,.148,0xcf8b3f);
     }else if(kind==='cane'){
        box(0,.056,0,1.546,.099,.117,game.gear?0x84813c:0x605321);
        box(0,.098,0,1.553,.044,.088,game.gear?0xe1dc76:0xb7b143);
        for(let j=-2;j<=2;j++){
           box(j*.30,.058,0,.047,.137,.142,0x614738);
           box(j*.30+.027,.057,0,.024,.135,.143,0xd7b057);
        }
        for(let s of [-1,1])box(s*.766,.056,0,.049,.106,.123,0xffdd83);
        box(-.403,.057,0,.166,.134,.146,0xad3724);
     }else if(kind==='umbrella'){
        // A bamboo shaft and lacquered paper go through the same mesh and lighting pass as the bench.
        const ribs=16,hub=.108,wide=.112+.586*open;
        box(-.04,hub,0,1.48,.043,.043,0x754226);
        box(-.646,hub,0,.284,.071,.07,0xf2b351);
        box(-.754,hub,0,.067,.084,.084,0x813122);
        box(.683,hub,0,.105,.065,.067,0xffc061);
        const ring=(i,s,rod=0)=>{
          const a=TAU*i/ribs,r=(wide+(i%2?.005:0))*s;
          return p(.645-(1.112-.82*open)*s*(.73+.27*s)-rod,hub+cos(a)*r,sin(a)*r);
        };
        for(let i=0;i<ribs;i++){
          for(const [inner,outer,col] of [[0,.18,0xe4a340],[.18,.74,i%2?0xce3724:0xb52619],
               [.74,.81,0xfcb650],[.81,.95,0xdf4223],[.95,1,0x8f1b19]]){
            const a=ring(i,inner),b=ring(i+1,inner),c=ring(i+1,outer),d=ring(i,outer);
            const color=mul(rgb(col),.85+.15*cos(TAU*(i+.5)/ribs));
            mesh.quad(a,b,c,d,T.flat,color,32);
            mesh.quad(d,c,b,a,T.flat,mul(color,.69),32);
          }
          if(open>.015){
            const a=ring(i,.10,.035),b=ring(i+.13,.10,.035),c=ring(i+.07,1,.016),d=ring(i,1,.016);
            mesh.quad(d,c,b,a,T.flat,rgb(0xf2bb70),32);
          }
        }
     }else if(kind==='coin'){
        const coin=(i,r,s)=>p(r*cos(i*PI/6),r*sin(i*PI/6),s*.024);
        for(let i=0;i<12;i++){
          const a=coin(i,.118,1),b=coin(i+1,.118,1);
          mesh.quad(a,coin(i,.118,-1),coin(i+1,.118,-1),b,T.flat,0xad5b26,32);
          for(let s of [-1,1])mesh.quad(coin(i,.118,s),coin(i+1,.118,s),coin(i+1,.042,s),coin(i,.042,s),T.flat,0xffce46,32);
        }
     }
   }
   if(!game.battle&&game.book){
     const b=game.book,e=b.errands;
     const show=(kind,x,z,yaw=0)=>{
       if(dist({x,z},hero)>16)return;
       const y=heightAt(x,z);object(kind,x,y,z,yaw);disc([x,y+.014,z],1.22,.6,.59);
     };
     if(!game.zone){
       if(b.paid.includes('bag'))show('board',-10.12,26.61,-.1);
       if(b.paid.includes('hall'))show('display',-3.58,-7.85,.04);
       if(b.paid.includes('album'))show('papers',14.98,17.06);
       if(b.paid.includes('bell'))show('board',-17.88,16.66,.18);
       if(e.gui>=2&&!game.party)show('bag',12.47,26.83);
     }
     if(game.zone===4&&e.wang>=2){show('bench',-12.16,26.93,.06);show('bench',-13.64,26.83,.09);show('crate',-9.68,26.41);}
     if(game.zone===1&&e.silk===3)show('lunch',2.87,26.84);
     if(game.zone===2&&e.hand===3)show('bench',8.44,27.03,-.19);
     if(game.zone===3&&e.pen===3)show('papers',7.63,26.77);
     if(game.zone===5&&e.boat===3)show('tea',-9.79,26.73);
   }
   if(game.roam)return;
   for(const o of items)if(!o.gone){
     if(dist(o,hero)>24)continue;
     object(o.kind,o.x,o.y,o.z,o.yaw);
     disc([o.x,o.y+.016,o.z],o.kind==='crate'?1.1:1.91,o.kind==='cane'||o.kind==='umbrella'?.42:.84,.66);
   }
   for(const d of drops)object('coin',d.x,d.y,d.z,d.t*9);
   if(hero.hold&&!hero.hold.who){
     const kind=hero.hold.kind,angle=hero.motion.heading;
     const t=hero.act?.key==='throw'?smooth(.04,.158,hero.act.t):0;
     let u=kind==='bench'?.28*sin(angle):angle,r=t*.8,x=.177,y=1.588-t*.56;
     if(kind==='bench'&&hero.act?.bench){
        const a=hero.act,slam=a.key==='benchSlam';
        const reach=slam?smooth(a.hit-.145,a.hit,a.t):smooth(.075,a.hit,a.t)*(1-smooth(a.hit+.04,a.total-.09,a.t));
        x+=reach*(slam?.84:.83);y+=slam?.16-1.14*reach:-.67*reach;r+=reach*(slam?1.05:.29);
        u+=sin(angle)*.46*reach;
     }else if(kind==='cane'){
        const A=hero.act,f=A?.key==='staff'?smooth(.031,A.hit,A.t)*(1-smooth(A.hit+.023,A.total,A.t)):0;
        r=mix(.998,.036,f);y=1.341-.223*f;x=.53+.55*f;
        u+=.54*sin(f*PI);
     }
     const pose=game.gear?.pose(hero);
     if(pose){
        object(kind,hero.x+pose.x*cos(angle)-pose.z*sin(angle),hero.motion.level+pose.y+hero.lift,
          hero.z+pose.x*sin(angle)+pose.z*cos(angle),angle+pose.turn,pose.roll,0,pose.open);
     }else object(kind,hero.x+x*cos(angle),hero.motion.level+y+hero.lift,hero.z+x*sin(angle),u,r);
   }
   for(const a of shots)if(!a.o.who){
     object(a.o.kind,a.x,a.y,a.z,a.angle,a.spin);
     disc([a.x,heightAt(a.x,a.z)+.022,a.z],1.14,.58,.44);
   }
 }
 // The cart is rigid to the shafts. Wheel rotation is travelled arc / radius,
 // so pausing or slowing the chase never makes a wheel skid in place.
 function cart(mesh,disc,t=game.race.target){
   const x=t.x-1.697,z=t.z;
   const turn=-x/.546,bob=.016*sin(3*turn);
   const p=(u,y,w)=>[x+u,y,z+w];
   const face=(a,b,c,d,col)=>mesh.quad(a,b,c,d,T.flat,col,32);
   const wood=0x6f321d,ebony=0x271c1b,trim=0xca8f47,red=t.service?0x215953:0x9a2a20;
   function rod(a,b,r,col,part=5){
     const axis=unit(sub(b,a)),u=mul(unit(cross(axis,Math.abs(axis[1])>.85?X:Y)),r),v=cross(axis,u);
     const at=(a,i)=>add(a,add(mul(u,cos(TAU*i/part)),mul(v,sin(TAU*i/part))));
     for(let i=0;i<part;i++)face(at(a,i),at(a,i+1),at(b,i+1),at(b,i),col);
   }
   rod(p(0,.55,-.72),p(0,.55,.72),.057,trim,8);
   for(const s of [-1,1]){
     const wheel=(j,r,w=0)=>p(r*cos(turn+TAU*j/28),.554+r*sin(turn+TAU*j/28),(.615+w)*s);
     for(let j=0;j<28;j++){
       face(wheel(j,.555,.035),wheel(j+1,.555,.035),wheel(j+1,.488,.035),wheel(j,.488,.035),ebony);
       face(wheel(j,.554,.035),wheel(j+1,.554,.035),wheel(j+1,.554,-.035),wheel(j,.554,-.035),0x47372a);
       if(j%2===0)rod(wheel(j,.064),wheel(j,.504),.012,trim,4);
     }
     rod(wheel(0,0,-.083),wheel(0,0,.09),.082,0xaa4f29,9);
     const side=s*.45;
     const q=(u,y)=>p(u,y+bob,side);
     rod(q(-.43,.69),p(1.936,.788,.294*s),.036,wood,6);
     rod(p(1.411,.768,.322*s),p(1.934,.789,.293*s),.043,0xad7f43);
     face(q(-.417,.586),q(.434,.553),q(.414,1.022),q(-.503,1.087),red);
     rod(q(-.463,1.093),q(.452,1.022),.034,trim);
     for(const u of [-.3,.34])rod(q(-.363,.956),q(u,1.91),.028,ebony);
     const hood=i=>q(-.137+.59*cos(i*PI/9),1.587+.472*sin(i*PI/9));
     for(let j=0;j<9;j++){
       const a=hood(j),b=hood(j+1);
       rod(a,b,.018,trim);
       if(s===1)face(a,b,sub(b,[0,0,.9]),sub(a,[0,0,.9]),j%3?0x232733:0x44312a);
       if(j>4)face(a,b,q(-.388,1.079),q(-.38,1.078),0x342323);
     }
     face(q(-.712,1.58),q(-.506,1.099),q(-.369,.626),q(-.358,.632),ebony);
   }
   for(const [u,y,v,k,col] of [[-.718,1.59,-.429,.608,ebony],[-.42,.882,.426,.882,0xd14429],[.43,.853,.53,.379,red],[.526,.382,.824,.377,wood]]){
     face(p(u,y+bob,-.45),p(u,y+bob,.45),p(v,k+bob,.45),p(v,k+bob,-.45),col);
   }
   // A tied ledger lies on the seat.
   if(!t.service){
     face(p(-.044,1.016,-.21),p(.321,1.016,-.21),p(.321,1.016,.25),p(-.044,1.016,.25),0xe9d1a3);
     rod(p(.144,1.036,-.21),p(.144,1.036,.25),.022,red);
   }
   disc(p(-.31,.021,-.24),3.04,1.8,.76);disc(p(.682,.023,0),2.55,.685,.42);
 }
 return {draw,cart};
})();
