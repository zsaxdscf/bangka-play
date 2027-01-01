'use strict';
// The same local mesh is used in each vitrine and on the visitor's
// turntable. Coordinates in this file are relative to the object's base.
const Specimens=(()=>{
 const patina=0xb78440,ivory=0xf6dfac,bronze=0x734622,coal=0x231a17;
 const measures={
   tiger:[3.14,2.34,0,.07],map:[3.1,2.25,0,.08],
   spring:[2.20,1.32,-.29,.25],sulphur:[2.21,1.49,.42,.24],hat:[2.38,1.28,.34,.38],
   cup:[3.31,.63,.36,.54],basket:[1.89,1.92,-.34,.31],
   bird:[3.67,1.95,.26,.16],bear:[1.96,2.46,.37,.14]
 };
 function mount(world,id,at,k=1,fine=false){
   const {quad,ring}=world,r=rng(3275),[X,Y,Z]=at;
   const point=a=>[X+k*a[0],Y+k*a[1],Z+k*a[2]];
   const surface=(a,b,c,d,color,id=T.flat,mode=0,uv=standardUV,norm=null)=>quad(point(a),point(b),point(c),point(d),id,color,mode,uv,norm);
   function stem(a,b,ra,rb,color,id=T.flat,n=fine?12:7){
     ring(point(a),point(b),k*ra,k*rb,id,color,n,true);
   }
   function line(points,size,c,n=5){
     for(let i=1;i<points.length;i++)stem(points[i-1],points[i],size,size,c,T.flat,n);
   }
   // Ellipsoids with independent profile and tilt, not billboarded planes.
   function oval(x,y,z,w,h,d,color,tilt=0,N=fine?18:11,surfaceID=T.flat){
     const R=Math.max(4,Math.ceil(N*.55));
     const pos=(a,b,normal=false)=>{
       const t=a*TAU/N,p=(b/R-.5)*PI;
       const u=cos(p)*sin(t)*(normal?1/w:w),v=sin(p)*(normal?1/h:h);
       const t0=[u*cos(tilt)-v*sin(tilt),u*sin(tilt)+v*cos(tilt),cos(p)*cos(t)*(normal?1/d:d)];
       return normal?unit(t0):add([x,y,z],t0);
     };
     const stripe=i=>Array.from({length:N+1},(_,j)=>[pos(j,i),pos(j,i,true)]);
     let prev=stripe(0);
     for(let i=1;i<=R;i++){
       const next=stripe(i);
       for(let j=0;j<N;j++){
         const v=[prev[j],prev[j+1],next[j+1],next[j]];
         surface(...v.map(q=>q[0]),color,surfaceID,0,uvBox(j/N,1-i/R,(j+1)/N,1-(i-1)/R),v.map(q=>q[1]));
       }
       prev=next;
     }
   }
   function lathe(profile,N=32,round=true){
     const p=(i,j)=>{
       const a=TAU*j/N,[y,w]=profile[i];
       return [sin(a)*w,y,cos(a)*w];
     };
     for(let i=1;i<profile.length;i++){
       const [y,w,c,id,repeat=1]=profile[i],d=profile[i-1][1]-w,h=y-profile[i-1][0];
       const normal=j=>unit([h*sin(TAU*j/N),d,h*cos(TAU*j/N)]);
       for(let j=0;j<N;j++){
         const a=normal(j),b=normal(j+1);
         surface(p(i-1,j),p(i-1,j+1),p(i,j+1),p(i,j),c,id||T.flat,0,uvBox(repeat*j/N,0,repeat*(j+1)/N,1),round?[a,b,b,a]:null);
       }
     }
   }
   function scroll(tiger){
     const w=tiger?1.37:1.413,h=tiger?2.13:2.105,n=fine?42:20;
     for(const y of [.085,.095+h]){
       stem([-1.456,y,0],[1.456,y,0],.079,.079,0x643721,T.grain,13);
       for(const s of [-1,1])for(const [i,b,c] of [[1.442,.091,patina],[1.501,.076,coal],[1.549,.045,patina]]){
         stem([s*(i-.004),y,0],[s*(i+.048),y,0],b,b,c);
       }
     }
     function pt(t,up,z=0){return [(2*t-1)*w,.079+up*h+.016*cos(15*t),z+.034*sin(23*t)+.018*cos(8*t)];}
     for(let i=0;i<n;i++){
       const a=i/n,b=(i+1)/n;
       surface(pt(a,0),pt(b,0),pt(b,1),pt(a,1),white,tiger?T.tigerSilk:T.kangxi,62,uvBox(a,.004,b,.994));
       surface(pt(b,0,-.017),pt(a,0,-.017),pt(a,1,-.017),pt(b,1,-.017),tiger?0x265363:0xe5d5b4,T.grain);
     }
     for(let s of [0,1])stem(pt(s,0),pt(s,1),.012,.012,0xd9b678);
   }
   function rock(sulphur){
     // Use the same irregular outline for every layer of the spring crust.
     const n=fine?33:21;
     const outline=Array.from({length:n},(_,j)=>{
       const a=j*TAU/n;return [sin(a)*r(.87,1.116),sin(3*a)*.091+cos(a*5)*.042+r(-.05,.053),cos(a)*r(.54,.67)];
     });
     let prev;
     function seam(y,w,c){
       const next=outline.map(([x,b,z])=>[x*w*r(.99,1.023),y+b*Math.min(1,y*4),z*w]);
       if(prev)for(let j=0;j<n;j++){
         const u=(j+1)%n;
         surface(prev[j],prev[u],next[u],next[j],tint(c,r(.87,1.054)),T.marble);
       }
       prev=next;
     }
     seam(.01,.706);seam(.136,.92,0x403e38);seam(.34,1.02,sulphur?0x826b55:0x635753);
     if(sulphur){
       seam(.51,.672,0xac915a);seam(.55,0,0xb49750);
       // Needle-like sulphur clusters in radiating fans.
       for(let i=0;i<(fine?163:66);i++){
         const a=r(0,TAU),d=Math.sqrt(r()),q=sin(a)*d,w=cos(a)*d,x=q*.812,z=w*.495;
         const y=r(.37,.48),h=r(.31,1.15)*(1-.71*d*d),b=r(.037,.106);
         const end=[x+q*r(.04,.33)+r(-.131,.12),y+h,z+w*r(.07,.29)];
         const pigment=[0xf5bd17,0xfdd746,0xfbe742,0xe8b037,0xfde574][i%5];
         const neck=blend([x,y,z],end,.77);
         stem([x,y,z],neck,b,.67*b,pigment,T.flat,5);
         stem(neck,end,.67*b,.001,tint(pigment,1.15),T.flat,5);
       }
     }else{
       seam(.593,.956,0x625247);seam(.681,.947,0x957550);
       for(let i=0;i<16;i++)seam(.698+.022*i,.956-.011*i,[0xb58249,0xffe6a7,0xcbb187,0xebbd77,0x98724c,0xfce3a9][i%6]);
       seam(1.132,.59,0xe2cca3);seam(1.157,.001,0xc99d6c);
       for(let i=0;i<(fine?126:40);i++){
         const a=r(0,TAU),d=Math.sqrt(r()),x=sin(a)*d*.73,z=cos(a)*d*.494,w=r(.024,.127);
         const base=1.081+.09*sin(3*a)*d;
         stem([x,base,z],[x+.013,base+w*1.09,z-.025],w,w*r(.33,.95),[0xbe8e54,0xe6c586,0xd8af74,0xb5885c][i%4],T.marble,6);
       }
     }
   }
   function hat(){
     const gold=0xb77838,red=0x8d2f1e,green=0x244c3c;
     lathe([[.995,.026],[.073,1.153,0x976333,T.reed,4],[.11,1.195,green],[.149,1.18,red],
      [.179,1.132,ivory],[.192,1.116,green],[.983,.173,white,T.reed,5],
      [1.047,.116,red],[1.102,.076,ivory],[1.161,.084,green],[1.23,.003,gold]],fine?52:32);
     const sector=(j,u)=>[u*sin(TAU*j/64),1.14-.84*u,u*cos(TAU*j/64)];
     for(let i=0;i<64;i++){
       for(const [u,w,c] of [[.354,.024,green],[.396,.042,red],[.908,.04,green],[.981,.037,red],[1.044,.013,bronze]]){
         surface(sector(i,u),sector(i+1,u),sector(i+1,u+w),sector(i,u+w),c);
       }
       if(i%4)continue;
       for(let j=0;j<2;j++){
         const p=(a,u)=>{const [x,y,z]=sector(a,u);return [x,y+.003*j,z];};
         const s=j?.48:1,t=i+1.97;
         surface(p(t,.676-.217*s),p(t+1.89*s,.676),p(t,.676+.217*s),p(t-1.89*s,.676),j?ivory:i%8?red:green);
       }
     }
   }
   function basket(){
     lathe([[.012,0],[.024,.571,0x866041,T.reed,2],[.087,.594,bronze],[.33,.707,white,T.reed,4],
      [.388,.721,0x61452a],[.869,.821,white,T.reed,5],[.907,.831,bronze],[1.504,.759,white,T.reed,4],
      [1.54,.81,0x502717],[1.624,.812,0x936433],[1.666,.783,0xe3ab65],[1.665,.715,coal],
      [1.55,.717,0x805329],[.884,.761,0x916943,T.reed,4],[.048,.52,0x67472e,T.reed,4],[.049,0,0x5b4431]],fine?42:24);
     for(let i=0;i<12;i++){
       const a=TAU*i/12;
       line([[.583,.063],[.74,.41],[.838,.875],[.78,1.53],[.819,1.611]].map(([u,y])=>[u*sin(a),y,u*cos(a)]),.019,i%2?ivory:0x9e6434);
     }
     for(let d of [-1,1]){
       const p=t=>[d*(.47+.22*sin(PI*t)),.313+1.19*t,-.578-.499*sin(t*PI)];
       for(let j=0;j<18;j++){
         const a=p(j/18),b=p((j+1)/18);
         stem(a,b,.054,.053,j%3?0x9f6633:0xca9353,T.reed,6);
       }
     }
   }
   function cups(){
     const bore=[[-1,0],[0,1],[1,0],[0,-1]];
     for(const s of [-1,1]){
       let prev;
       for(let [y,w,c] of [[.04,.244],[.129,.431,0x70402b],[.483,.581,0x944e2c],[.52,.565,0xb87249],[.518,.449,0xc9874b],[.205,.312,0x66311d],[.18,.003,0x402019]]){
         const next=bore.map(([x,z])=>[.806*s+w*x*.91,y,w*.829*z]);
         if(prev)for(let j=0;j<4;j++){
           const u=(j+1)%4;
           surface(prev[j],prev[u],next[u],next[j],c,T.grain);
         }
         prev=next;
       }
       // Outboard handgrips, bevelled rim and a dark incision on each face.
       line([[1.24*s,.433,0],[1.537*s,.458,0],[1.619*s,.381,0],[1.507*s,.19,0],[1.157*s,.23,0]],.075,0x733918,8);
       for(let d of [-1,1])for(let side of [-1,1]){
         const p=(a,y)=>[.806*s+d*(.394+.349*(y-.1))*a,y,(.361+.351*(y-.1))*(1-a)*side];
         const q=[];
         for(let j=0;j<=26;j++)q.push(p(j/26,.307+sin(j*PI/6.5)*.077));
         line(q,.012,0x361a13,4);
         for(let a of [.25,.75])oval(...p(a,.311),.029,.032,.034,0xd7975c,0,6);
       }
     }
     stem([-.43,.295,0],[.43,.295,0],.112,.112,0x633018,T.grain,8);
     for(let i=-3;i<=3;i++)stem([i*.079-.017,.295,0],[i*.079+.016,.295,0],.12,.122,i%2?0xbd7448:0x432414,T.grain,8);
   }
   function bird(){
     const foot=0x756961,beak=0xd3c395,blue=0x182840,dark=0x141724;
     // Tail quills extend below the body. Each white bar follows its feather.
     for(let j=-3;j<=3;j++){
       const span=2.32-.167*Math.abs(j);
       const p=(t,d=0)=>[-.393+span*t,1.083-.676*t-.172*t*t+d+.023*j,.043*j+.028*j*t];
       const w=t=>.073*(1-.71*t**3);
       for(let i=0;i<36;i++){
         const a=i/36,b=(i+1)/36;
         surface(p(a,-w(a)),p(b,-w(b)),p(b,w(b)),p(a,w(a)),i%4===2?0xe8e6cf:j%2?0x253044:dark);
       }
       stem(p(0),p(1),.014,.002,dark);
     }
     for(const side of [-1,1]){
       const x=-.852+.144*side,z=side*.136;
       stem([x,.644,z],[x+.077,.39,z],.054,.033,foot);
       stem([x+.077,.392,z],[x-.032,.081,z],.034,.024,foot);
       for(let u=-1;u<2;u++){
         const to=[x-.25+.037*u*u,.049,z+u*.137];
         stem([x-.032,.086,z],to,.027,.015,foot);stem(to,[to[0]-.035,.021,to[2]],.016,.002,coal);
       }
       stem([x-.032,.08,z],[x+.137,.035,z],.021,.007,foot);
     }
     oval(-.821,.967,0,.711,.463,.339,blue,.026);
     oval(-1.256,1.28,0,.284,.492,.258,0x17304b,-.217);
     oval(-1.361,1.662,0,.273,.23,.224,0x142c46,-.08);
     for(let j=0;j<7;j++)stem([-1.372,1.827,0],[-1.061+j*.019,1.881-.043*j,.032*(j-3)],.044,.002,blue);
     stem([-1.542,1.612,0],[-1.835,1.552,0],.081,.014,beak);
     stem([-1.564,1.584,0],[-1.783,1.534,0],.049,.007,0x766657);
     for(const side of [-1,1]){
       const z=v=>side*v;
       oval(-1.413,1.663,z(.165),.209,.106,.08,0xbc251b,.074);
       oval(-1.328,1.61,z(.188),.103,.105,.052,0xb02622,.42,10);
       oval(-1.439,1.678,z(.244),.057,.059,.014,0xeab977,0,10);
       oval(-1.44,1.681,z(.255),.041,.045,.012,0x100f14,0,10);
       oval(-1.45,1.699,z(.267),.012,.012,.009,0xfdf5db,0,6);
       for(let j=0;j<6;j++){
         const y=1.426-j*.102;
         line([[-1.441+j*.018,y,z(.158)],[-1.312+j*.039,y-.062,z(.254)],[-1.099+j*.02,y-.017,z(.205)]],.011,j%2?0x2a5770:0x366380);
       }
       oval(-.705,1.021,z(.271),.579,.281,.135,0x1c304f,.024);
       // Overlapping flight feathers. The white bands wrap over the
       // shoulder instead of being buried inside the rounded wing.
       for(let n=0;n<7;n++){
         const x=-1.066+n*.032,y=1.199-n*.051,dx=1.012-.036*n;
         const p=(t,u)=>[x+t*dx,y-.104*t+u*(1-.39*t*t),
           z(.469-.015*n-.284*(t-.282)**2-.026*t+.008*u)];
         const stripe=[[0,.19,0x21384c],[.19,.354,0x183249],[.354,.436,0xf4ebd8],
           [.436,.55,0x213c56],[.55,.733,0x10223e],[.733,.83,0x1c334c],[.83,.918,0xeee7db],[.918,1,0x15243b]];
         for(const [a,b,c] of stripe){
           surface(p(a,-.042),p(b,-.042),p(b,.034),p(a,.034),tint(c,n%2?.85:1.08));
           if(fine)stem(p(a,.027),p(b,.027),.004,.004,0x627488,T.flat,4);
         }
       }
       for(let j=0;j<4;j++)for(let i=0;i<4;i++){
         const x=-1.163+.096*i+.031*j,y=1.229-.087*j,f=.389+.059*sin(i*.69)+.029*sin(j*.721);
         const q=(u,h)=>[x+u,y+h,z(f+u*.29)];
         surface(q(.033,-.041),q(.11,-.079),q(.09,.014),q(-.015,.021),j%2?0x183053:0x18324b);
         if(fine)line([q(.01,.025),q(.042,-.041),q(.114,-.077)],.006,0x517a96);
       }
     }
   }
   function bear(){
     const fur=0x29272b,deep=0x17181d,claw=0x937a52,light=0x484247,cream=0xe9dfca;
     oval(0,.927,-.086,.721,.891,.557,fur);
     oval(0,1.513,.016,.669,.588,.571,0x23242a);
     oval(0,1.974,.155,.572,.468,.532,0x2d2c2f,0,fine?29:15);
     for(let s of [-1,1]){
       oval(.419*s,2.261,.066,.204,.221,.138,deep);
       oval(.423*s,2.267,.149,.141,.146,.083,0x655448);
       oval(.422*s,2.252,.184,.099,.107,.05,0x242024);
       oval(.204*s,2.036,.643,.075,.064,.038,0x936d4e,0,12);
       oval(.201*s,2.037,.67,.052,.052,.034,0x0e0d11,0,11);
       oval(.188*s,2.055,.702,.014,.014,.013,white,0,7);
       oval(.49*s,.574,-.081,.298,.61,.381,fur,.17*s);
       oval(.522*s,.166,.265,.271,.171,.437,deep);
       oval(.714*s,1.211,.103,.25,.598,.272,deep,.242*s);
       oval(.685*s,.854,.364,.216,.253,.269,fur,.331*s);
       // Short relief strokes following the fall of the coat.
       for(let j=0;j<(fine?108:32);j++){
         const a=r(.06,2.99),b=r(-.911,.72),x=.658*sin(a)*s*cos(b),y=1.423+.72*sin(b),z=.537*cos(b)*cos(a);
         stem([x,y,z],[1.08*x,y-r(.091,.212),z*1.066],.061,.006,j%3?fur:light,T.flat,4);
       }
       // Chest blaze wraps into both shoulders, visible again from the side.
       const pt=(t,h)=>[s*(.003+.543*t),1.148+.381*t+.17*h,.615-.234*t*t+.02*h];
       for(let j=0;j<10;j++){
         const a=j/10,b=(j+1)/10;
         surface(pt(a,0),pt(b,0),pt(b,.95+.16*r()),pt(a,1),cream);
       }
       for(let i=-2;i<=2;i++){
         const x=.532*s+i*.071;
         stem([x,.151,.658-.024*i*i],[x,.076,.754-.018*i*i],.034,.003,claw,T.flat,5);
         stem([.682*s+i*.059,.801,.59],[.672*s+i*.061,.691,.63],.024,.002,claw,T.flat,5);
       }
     }
     oval(0,1.827,.648,.262,.203,.27,0x997759,-.018);
     oval(0,1.747,.737,.199,.092,.159,cream);
     oval(0,1.902,.864,.151,.087,.096,0x111115);
     line([[-.143,1.752,.838],[0,1.791,.906],[.143,1.752,.838]],.012,deep);
     stem([0,1.791,.907],[0,1.874,.924],.009,.011,deep);
   }
   ({tiger:()=>scroll(true),map:()=>scroll(false),spring:()=>rock(false),sulphur:()=>rock(true),
     hat,basket,cup:cups,bird,bear})[id]();
 }
 return {mount,measures};
})();
