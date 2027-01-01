'use strict';
// Longshan's principal halls. Lengths are scene coordinates, calibrated to the
// 1924 front elevation and the 1925 press photo. The shallow eave, cut ridge
// and sharply curling swallowtails are independent parts of the silhouette.
const HallRoofs=(()=>{
 const {quad,panel}=Village;
 const signs=[-1,1],clay=[.948,1.206,1.34],grey=[.898,1.04,1.07];
 const gateTile=[.815,.963,1.121];
 const gold=0xcfa866,edgeGold=0xeac37d,turquoise=0x506e6a;
 const plus=(p,y)=>[p[0],p[1]+y,p[2]];
 const curve=t=>.49*t*t+.286*t**4+.224*t**10;
 const crown=t=>.76*t*t+.24*t**6;
 // Extrude a moulding without flattening its canted side faces. The bent
 // ridge and its narrow glazed roll follow exactly the same control line.
 function trim(line,n,normal,half,low,high,mat,c,top,uvStart=.346,uvEnd=.647,rate=.528){
   const r=mul(normal,half);
   let p=line(0),s=0;
   for(let i=1;i<=n;i++){
     const q=line(i/n),v=s+rate*Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
     const a=plus(add(p,r),high),b=plus(add(q,r),high),d=plus(sub(p,r),high),e=plus(sub(q,r),high);
     const uv=uvBox(s,uvStart,v,uvEnd),h=low-high;
     quad(plus(a,h),plus(b,h),b,a,mat,c,0,uv,normal);
     quad(plus(e,h),plus(d,h),d,e,mat,c,0,uv,mul(normal,-1));
     quad(a,b,e,d,T.flat,top,0,standardUV,Y);
     if(i===1)quad(plus(d,h),plus(a,h),a,d,T.flat,top);
     if(i===n)quad(plus(b,h),plus(e,h),e,b,T.flat,top);
     p=q;s=v;
   }
 }
 // A clay fork with a narrowing section, a dark return and a bright rim.
 // It remains solid when seen from a side aisle or from above the court.
 function fork(root,dir,k,small=false){
   const side=[-dir[2],0,dir[0]],L=small?.87:1.04;
   function tine(len,height,width,distance,up,colour){
     const piece=(u,face)=>{
       const t=1-u;
       const p=add(root,mul(dir,k*(distance+len*(u+.17*u*t))));
       const a=plus(p,k*(up+height*(.27*u+.73*u*u)));
       const w=k*(.031+.969*t**1.135);
       const off=mul(side,.126*w);
       const edge=mul(dir,width*w*.34*u);
       const lo=add(a,edge),hi=plus(sub(a,edge),width*w);
       return [add(lo,mul(off,face)),add(hi,mul(off,face))];
     };
     let prev;
     for(let i=0;i<=8;i++){
       const now=[...piece(i/8,1),...piece(i/8,-1)];
       if(prev){
         const [a,b,c,d]=prev,[e,f,g,h]=now;
         quad(a,e,f,b,T.flat,colour,0,standardUV,side);
         quad(g,c,d,h,T.flat,colour,0,standardUV,mul(side,-1));
         quad(b,f,h,d,T.flat,edgeGold);
         quad(c,g,e,a,T.flat,0x6d4734);
       }
       prev=now;
     }
   }
   tine(.54*L,1.063*L,.233,-.127,-.08,0xa58854);
   tine(.245*L,.591*L,.136,-.147,.049,turquoise);
   if(!small)tine(.641,.608,.141,-.183,-.118,0x9a6740);
 }
 function finial(p,dir,size,main){
   fork(p,dir,size,!main);
   const face=dir[0]<0?uvBox(1,0,0,1):standardUV;
   // The original atlas supplies the cut porcelain scrollwork inside the fork.
   const q=plus(add(p,mul(dir,-.12*size)),-.071*size);
   panel(...q,size*.941,size*(main?1.202:1.013),T.tail,[1.026,.996,.961],0,face,Math.atan2(-dir[2],Math.abs(dir[0]))*Math.sign(dir[0]));
 }
 function ridge(line,half,k,style,outer=0){
   const seg=outer?12:32;
   trim(line,seg,Z,.186,-.119,.125*k,T.flat,turquoise,0xa69468);
   trim(line,seg,Z,.149,.083*k,.489*k,T.porcelain,[.871,.874,.836],gold);
   trim(line,seg,Z,.159,.486*k,.556*k,T.flat,gold,0xd8ad62);
   const dirs=outer?[outer]:signs;
   for(const s of dirs){
     const p=plus(line(outer?1:s<0?0:1),.46*k);
     finial(p,[s,0,0],1.077*k,true);
     if(style!=='porch'){
       // Keep the feet of the dragons seated on the upsweep.
       const w=(outer?1.91:2.74)*k;
       const u=outer?1-w*.61/half:.5+s*(.49-w*.302/half);
       const where=plus(line(u),.349*k);
       panel(...where,w,1.245*k,T.ridgeDragon,[1.01,.966,.93],0,s<0?standardUV:uvBox(1,0,0,1));
     }
   }
   if(!outer&&style!=='porch'){
     const c=plus(line(.5),.445*k);
     panel(...c,1.146*k,1.038*k,T.jewel,[1.05,.986,.943]);
   }
 }
 // Evaluate the normals on the actual surface. UV spacing follows metres
 // across each course, so tile channels do not fan out or twist at the hips.
 function face(at,axis,hue,span,depth,u0,u1,rows,columns,from=0,to=1,wood=true){
   const across=axis?2:0;
   const data=(u,v)=>{
     const p=at(u,v),q=.0007;
     const du=sub(at(Math.min(u1,u+q),v),at(Math.max(u0,u-q),v));
     const dv=sub(at(u,Math.min(to,v+q)),at(u,Math.max(from,v-q)));
     let normal=unit(cross(dv,du));if(normal[1]<0)normal=mul(normal,-1);
     return {p,n:normal,uv:[p[across]*.418+span*.003,(1-v)*depth*.5]};
   };
   let line;
   for(let j=0;j<=rows;j++){
     const q=[],v=mix(from,to,j/rows);
     for(let i=0;i<=columns;i++){
       const vertex=data(mix(u0,u1,i/columns),v);q.push(vertex);
       if(!j||!i)continue;
       const a=q[i-1],b=q[i],c=line[i],d=line[i-1];
       quad(a.p,b.p,c.p,d.p,hue===grey?T.panTile:T.clay,hue,0,[a.uv,b.uv,c.uv,d.uv],[a.n,b.n,c.n,d.n]);
       if(wood){
         const under=t=>plus(t.p,-.208);
         quad(under(b),under(a),under(d),under(c),T.wood,[1.13,.773,.557],0,[b.uv,a.uv,d.uv,c.uv],[0,-1,0]);
       }
     }
     line=q;
   }
 }
 // Tile mouths and a continuous red-gold painted purlin below the drip.
 function lip(at,start,end,out,w,hue,quality=1,apron=false){
   const seg=Math.max(8,2*Math.ceil(w*.836)),line=u=>at(mix(start,end,u),1);
   const gated=hue===gateTile,corner=gated&&!apron?.174/w:0;
   const follow=u=>sub(line(mix(corner,1-corner,u)),mul(out,.174));
   const fired=hue===clay,body=gated?0x40554e:fired?0x8b512b:0x4f5452;
   trim(line,seg,out,.066,gated?-.157:-.194,.022,T.flat,body,gated?0x819581:fired?0xc18042:0x747670);
   trim(follow,seg,out,.123,apron?-.225:gated?-.301:-.353,gated?-.134:-.166,T.flat,0x8c3120,0x5e331d);
   trim(follow,seg,out,.131,apron?-.217:gated?-.278:-.313,gated?-.159:-.208,T.lacquer,[1.258,1.153,.961],gold,.318,.4,.549);
   if(!quality)return;
   const right=out[0]?Z:X,count=Math.max(6,Math.round(w*4.18));
   const r=mul(right,w/count*.394);
   for(let i=0;i<count;i++){
     const u=(i+.5)/count,seat=line(u),p=add(seat,mul(out,.085)),q=plus(p,-.039);
     const l=sub(q,r),m=plus(q,.08),b=add(q,r);
     const left=add(plus(q,.051),mul(r,-.795)),right=add(plus(q,.051),mul(r,.795));
     quad(l,plus(q,-.087),b,right,T.flat,gated?0x467163:fired?0xbe7f4b:0x767775,0,standardUV,out);
     quad(l,right,m,left,T.flat,gated?0x70866c:fired?0xc58a52:0x85857c,0,standardUV,out);
     quad(l,m,plus(seat,.064),sub(seat,r),T.flat,gated?0xa47441:fired?0xdb9a57:0x9c9a8a,0,standardUV,Y);
     if(gated){
       // Glazed circular tile end and the little pendant beneath it.
       const f=add(plus(p,-.041),mul(out,.005)),dx=mul(r,.676),c=0x688173;
       const high=plus(f,.066),low=plus(f,-.069);
       const lt=sub(f,dx),rt=add(f,dx),cap=mul(dx,.608);
       quad(lt,rt,add(high,cap),sub(high,cap),T.flat,0x91a786,0,standardUV,out);
       quad(sub(low,cap),add(low,cap),rt,lt,T.flat,c,0,standardUV,out);
       const a=add(f,mul(out,.006)),d=mul(dx,.485);
       quad(sub(a,d),plus(a,-.032),add(a,d),plus(a,.032),T.flat,0xd7ae69,0,standardUV,out);
       continue;
     }
     if(quality>1){
       const a=add(plus(p,-.043),mul(out,.004)),hr=mul(r,.36);
       quad(sub(a,hr),plus(a,-.045),add(a,hr),plus(a,.045),T.flat,body,0,standardUV,out);
     }
   }
 }
 function seam(line,normal,k,n=12){
   trim(line,n,normal,.127*k,-.112,.235*k,T.porcelain,[.89,.858,.717],gold,.684,.965);
   trim(line,n,normal,.135*k,.224*k,.278*k,T.flat,0xb29154,0xc49752);
 }
 // Three broken sections of the front hall. A low end bay only sweeps at
 // its outer gable. The high middle roof overlaps its inner flashing.
 function gable({x=0,z,a,b,c,h,r,lift,curl,rank=1,hue=clay,single=0}){
   const width=v=>c+(a-c)*(.315*v+.685*v**3);
   const start=single?0:-1,steps=single?12:rank>.9?32:18;
   for(const f of signs){
     const at=(u,v)=>{
       const rise=h+r*(1-v)*(1-v*.359);
       const y=rise+lift*(1-v)*crown(u)+curl*v*curve(u);
       return [x+(single?single*mix(6.18,width(v),u):u*width(v)),y,z+f*b*v];
     };
     const span=single?a-6.18:2*a;
     face(at,0,hue,span,b,start,1,10,steps);
     lip(at,start,1,[0,0,f],span,hue,rank>.9?2:1);
     for(const s of single?[single]:signs){
       const along=v=>at(single?1:s,v);
       const out=[s,0,0],wallBase=h-.269,col=[.836,.558,.512];
       // Recess the painted gable under the verge. Close both bevels of
       // the eave instead of leaving a square wall hanging off its tip.
       function side(v){
         const p=along(v);
         const low=plus(p,-.207);
         const returnX=Math.min(width(v)-.123,c-.125+.165*v);
         const base=[x+s*returnX,wallBase,z+f*b*v];
         const inside=single?(returnX-6.18)/(width(v)-6.18):returnX/width(v);
         return [low,base,plus(at(single?inside:s*inside,v),-.254)];
       }
       for(let j=0;j<10;j++){
         const u=j/10,v=(j+1)/10;
         const [l,p,q]=side(u),[m,P,Q]=side(v),uv=uvBox(u*b*.44,0,v*b*.44,1);
         quad(p,P,Q,q,T.brick,col,0,uv,out);
         quad(l,m,Q,q,T.wood,[.74,.469,.359],0,uv,[0,-1,0]);
         quad(l,along(u),along(v),m,T.flat,0x743421,0,uv,out);
       }
       seam(along,out,rank,10);
       finial(plus(along(1),.233*rank),unit([s,0,f*.635]),.81*rank,false);
     }
   }
   const line=t=>{
     const u=single?t:t*2-1;
     return [x+(single?single*mix(6.18,c,u):u*c),h+r+lift*crown(u),z];
   };
   ridge(line,single?c-6.18:c,rank,'hall',single);
 }
 function entry(){
   for(const s of signs)gable({z:8.174,a:12.053,c:10.783,b:5.008,h:5.466,r:2.505,lift:.788,curl:.515,rank:.813,single:s});
   gable({z:8.174,a:8.329,c:6.642,b:5.825,h:6.51,r:3.037,lift:1.027,curl:.607,rank:1.09});
 }
 // Front pavilion of a dragon/tiger gate. The upper verge ends on the
 // half-hip. Below it each diagonal is shared by two adjacent tiled faces.
 // Lungshan quarterly 60, pp. 16–17, fig. 1, callouts 6–9.
 function portalRoof(x){
   const z=11.833,a=3.748,b=3.227,c=2.236,g=.307;
   const width=v=>c+(a-c)*Math.max(0,(v-g)/(1-g));
   const height=(u,v,f)=>5.187+1.036*(1-v)*(1-.326*v)
      +.437*crown(u)*(1-v)**2+(f<0?.112:.607)*curve(u)*v**2;
   const slope=f=>(u,v)=>[x+u*width(v),height(u,v,f),z+f*b*v];
   const flank=s=>(u,v)=>[x+s*width(v),height(u,v,u),z+u*b*v];
   for(const f of signs){
     const at=slope(f);
     face(at,0,gateTile,2*a,b,-1,1,4,18,0,g);
     face(at,0,gateTile,2*a,b,-1,1,7,18,g);
     lip(at,-1,1,[0,0,f],2*a,gateTile,f>0?2:0);
   }
   for(const s of signs){
     const at=flank(s),side=[s,0,0];
     face(at,1,gateTile,2*b,(a-c)/(1-g),-1,1,7,12,g);
     lip(at,-1,1,side,2*b,gateTile);
     for(const f of signs){
       const tile=slope(f),edge=t=>tile(s,g+(1-g)*t);
       const normal=unit([s*b*(1-g),0,-f*(a-c)]);
       seam(edge,normal,.724,7);
       trim(t=>plus(edge(t),-.171),7,normal,.094,-.081,.049,T.lacquer,[1.074,.969,.789],gold);
       // A small vermilion tympanum over the turned side eave.
       const rake=t=>tile(s,t*g);
       for(let j=0;j<6;j++){
         const u=j/6,v=(j+1)/6;
         quad(at(f*u,g),at(f*v,g),rake(v),rake(u),T.brick,[1.198,.801,.656],0,uvBox(u*.84,0,v*.84,1),side);
       }
       trim(t=>at(t*f,g),6,X,.075,-.067,.125,T.flat,turquoise,edgeGold);
       seam(rake,side,.738,6);
       if(f<0)continue;
       const q=plus(edge(1),.184),axis=unit([s,0,f*.91]);
       finial(q,axis,.733,false);
       // Close the junction of the two painted fascias under the hip.
       const tip=edge(1),cheek=unit([s,0,-f]);
       const joint=t=>add(plus(tip,-.24*(1-t)),mul(axis,-.388+.441*t));
       trim(joint,3,cheek,.116,-.278,.012,T.lacquer,[1.029,.947,.775],0xa6784d,.327,.499);
       panel(...plus(add(tip,mul(axis,.114)),-.294),.392,.616,T.tail,[1.072,.978,.953],0,s<0?uvBox(1,0,0,1):standardUV,-s*.785);
       // Curve a second, shorter branch back along each hip.
       const root=plus(edge(.621),.168);
       panel(...root,.574,.664,T.tail,[1.049,1.04,.948],0,s<0?uvBox(1,0,0,1):standardUV,-s*f*.628);
     }
   }
   const line=t=>slope(1)(t*2-1,0);
   ridge(line,c,.692,'porch');
   panel(...plus(line(.5),.311),.639,.556,T.jewel,[.968,.959,.977]);
 }
 // A continuous field of tiles carries the raised middle and two lower
 // lengths of the 三川脊. Its short rakes die into the tiles before the eave.
 function rearRoof(x){
   const z=6.347,b=3.014,a=5.965,c=3.03;
   // Extend only the hidden flashing, under the side roofs of 三川殿.
   const end=s=>s*x<0?6.481:a;
   const y=(u,v)=>5.243+1.6*(1-v)*(1-.262*v)+.138*curve(u/a);
   for(const f of signs){
     const at=(u,v)=>[x+u,y(u,v),z+f*b*v];
     const first=-end(-1),last=end(1);
     face(at,0,gateTile,last-first,b,first,last,10,26);
     lip(at,first,last,[0,0,f],last-first,gateTile,f<0?1:0);
     for(const s of signs){
       const side=[s,0,0],margin=v=>at(s*a,v);
       // A rounded 馬背 and a striped coping on the brick gable.
       const arch=t=>{
         const v=t*t;
         // Ease through a horizontal tangent at the top of the saddle.
         const lift=(.419+2.0192*v)*Math.exp(-67*v*v);
         return plus(margin(v),lift+.026);
       };
       for(let j=0;j<12;j++){
         const u=j/12,v=(j+1)/12,p=arch(u),q=arch(v);
         const low=t=>[t[0],4.728,t[2]],tile=(p,h)=>[p[2]*.43,1-(h-4.728)*.486];
         const uv=[tile(p,4.728),tile(q,4.728),tile(q,q[1]),tile(p,p[1])];
         quad(low(p),low(q),q,p,T.brick,[1.032,.688,.57],0,uv,side);
       }
       trim(arch,12,side,.135,-.132,.074,T.flat,0xd6c9a8,0x6a7e78);
       trim(arch,12,side,.148,.069,.146,T.flat,0x335763,0xa7aa82);
       trim(arch,12,side,.13,.134,.201,T.flat,0xbcc6a6,0xac9990);
       trim(arch,12,side,.117,.187,.263,T.flat,0x904328,0xc48654);
       const rake=t=>plus(at(s*(c+.119*t),t*.704),.047+.855*(1-t)**2);
       trim(rake,9,side,.132,-.107,.126,T.flat,0x576962,0xcfb383);
       trim(rake,9,side,.102,.116,.237,T.porcelain,[.858,.906,.958],edgeGold,.688,.964);
       // Seal the small triangular return just below each descending rake.
       for(let j=0;j<6;j++){
         const u=j/6,v=(j+1)/6,p=t=>at(s*(c+.119*t),t*.704);
         for(const d of signs){
           const move=q=>add(q,mul(side,.117*d));
           quad(move(p(u)),move(p(v)),move(rake(v)),move(rake(u)),T.flat,0x8b482c,0,standardUV,mul(side,d));
         }
       }
     }
   }
   for(const s of signs){
     const roll=t=>[x+s*mix(c-.09,a,t),6.946+.215*curve(t),z];
     trim(roll,8,Z,.147,-.207,.13,T.flat,0x577167,0x8d7759);
     trim(roll,8,Z,.125,.097,.284,T.porcelain,[.879,.922,.963],gold);
     trim(roll,8,Z,.134,.272,.332,T.flat,0xa47146,0xd4b072);
   }
   const line=t=>[x+c*(2*t-1),7.242+.51*crown(2*t-1),z];
   // The raised middle sits on a solid base, with no daylight beneath it.
   for(const f of signs){
     const dz=f*.154;
     for(let j=0;j<20;j++){
       const p=add(line(j/20),[0,0,dz]),q=add(line((j+1)/20),[0,0,dz]);
       const low=p=>[p[0],6.692,p[2]];
       quad(low(p),low(q),q,p,T.porcelain,[.763,.832,.845],0,uvBox(j*.154,.704,(j+1)*.154,.969),[0,0,f]);
     }
   }
   ridge(line,c,.731,'hall');
 }
 // Each side of the entrance has its own two-pitch roof running
 // north–south. A lobed stone fire wall caps it at the street, not a
 // miniature row of transverse swallowtails.
 function screenRoof(x,s){
   const ridgeX=x+s*4.465,start=8.528,end=13.868;
   for(const sign of signs){
     const out=sign*s,w=sign<0?1.158:x*s<0?2.027:1.527;
     const under=sign>0&&s*x<0;
     const at=(u,v)=>{
       const flashing=under?.498*v*(1-u**5):0;
       const width=under?w-.575*u**5:w;
       const gutter=sign<0?.121*v:0;
       return [ridgeX+out*width*v,4.827+.617*(1-v)*(1-.345*v)+.048*u**2+flashing-gutter,mix(start,end,u)];
     };
     face(at,1,gateTile,end-start,w,0,1,5,9);
     if(sign>0&&s*x>0)lip(at,0,1,[out,0,0],end-start,gateTile,1);
   }
   const ridge=t=>[ridgeX,5.445+.048*t*t,mix(start,end,t)];
   trim(ridge,8,X,.123,-.084,.142,T.porcelain,[.872,.804,.74],gold);
   trim(ridge,8,X,.132,.1,.171,T.flat,turquoise,0xcba975);
   stonePediment(x+s*4.367);
 }
 // The raised crown of the washed-stone gable turns back at the neck,
 // drops in two scrolls, then lifts again above a short row of tiles.
 // Lungshan quarterly 53, pp. 16–18, figs. 1, 2 and 4.
 function stonePediment(cx){
   const half=[[0,8],[8,9],[17,11],[25,15],[32,22],[29,38],[38,39],[45,43],
     [52,51],[61,51],[68,55],[75,61],[81,69],[91,69],[106,73],[122,78],
     [134,78],[141,76],[150,71],[158,62]];
   const profile=half.slice(1).reverse().map(([x,y])=>[-x,y]).concat(half);
   const n=profile.length-1;
   const point=([x,y])=>[cx+x*.01,5.996-y*.01,14.063];
   const uv=([x,y])=>[(x+160)/320,y/132];
   const back=p=>[p[0],p[1],13.752];
   // Fan the cap down from a narrow base so the undercut at the neck
   // stays inside the polygon on both sides. Texture coordinates stay planar.
   const foot=([x,y])=>[y<=38?Math.sign(x)*(y-8)*.267:x,128];
   for(let j=0;j<n;j++){
     const a=profile[j],b=profile[j+1],p=point(a),q=point(b);
     const l=point(foot(a)),r=point(foot(b));
     quad(l,r,q,p,T.gateStone,[.848,.893,.931],0,[uv(foot(a)),uv(foot(b)),uv(b),uv(a)],Z);
     quad(back(r),back(l),back(p),back(q),T.ashlar,[.786,.791,.738],0,standardUV,[0,0,-1]);
     if(!j||j===n-1){
       const bottom=j?r:l,top=j?q:p;
       quad(bottom,back(bottom),back(top),top,T.ashlar,[.952,.945,.903]);
     }
   }
   const edge=t=>point(profile[Math.round(n*t)]);
   trim(t=>add(edge(t),[0,0,-.147]),n,Z,.173,-.04,.024,T.flat,0x847e72,0xd8cfb7);
   trim(t=>add(edge(t),[0,-.071,-.004]),n,Z,.049,-.018,.018,T.flat,0xc5bfab,0xe4dac3);
   // A shallow projecting drip separates the gable and the stone pier.
   const apron=(u,v)=>[cx+1.62*u,4.853-.196*v+.048*curve(u),13.989+.422*v];
   face(apron,0,gateTile,3.24,.46,-1,1,2,10);
   lip(apron,-1,1,Z,3.24,gateTile,1,true);
 }
 function wing(x){
   rearRoof(x);
   for(const s of signs)screenRoof(x,s);
   portalRoof(x);
 }
 // A four-sided collar (lower roof) and a gable-on-hip (upper roof) use
 // the very same front and end corners. No hidden, full-pitched roof under
 // the clerestory. The diagonals meet at the same 3D point at every row.
 function hall(z,upper){
   const a=upper?9.498:11.787,b=upper?8.568:11.408;
   const c=upper?6.834:7.362,g=upper?.534:0;
   const h=upper?9.318:6.723,r=upper?3.81:1.397;
   const width=v=>c+(a-c)*Math.max(0,(v-g)/(1-g));
   const depth=v=>upper?b*v:mix(7.105,b,v);
   const elevation=v=>h+r*(1-v)*(1-.352*v);
   const lift=v=>upper?1.155*(1-v)**2+1.085*v**2:.057+.979*v**2;
   const high=(u,v)=>elevation(v)+lift(v)*mix(crown(u),curve(u),v);
   const faces=f=>(u,v)=>[u*width(v),high(u,v),z+f*depth(v)];
   const ends=s=>(u,v)=>[s*width(v),high(u,v),z+u*depth(v)];
   const rows=upper?7:9;
   for(const f of signs){
     const at=faces(f);
     if(upper)face(at,0,grey,a*2,b,-1,1,7,32,0,g,true);
     face(at,0,grey,a*2,upper?b:b-7.105,-1,1,rows,32,g);
     lip(at,-1,1,[0,0,f],a*2,grey,2);
     if(!upper){
       const curb=t=>at(t*2-1,0);
       trim(curb,24,Z,.116,-.096,.242,T.porcelain,[.795,.859,.723],0xb99761);
     }
   }
   for(const s of signs){
     const at=ends(s);
     face(at,1,grey,b*2,(a-c)/(1-g),-1,1,rows,32,g);
     lip(at,-1,1,[s,0,0],b*2,grey);
     if(!upper)trim(t=>at(t*2-1,0),24,X,.116,-.096,.242,T.porcelain,[.795,.859,.723],0xb99761);
     for(const f of signs){
       const line=t=>faces(f)(s,mix(g,1,t));
       // Slender diagonal eave purlin and two nested corner brackets.
       const under=t=>plus(line(t),-.217);
       const low=upper?.17:.34;
       trim(t=>under(mix(low,.978,t)),9,unit([s*.696,0,-f*.718]),upper?.114:.143,-.213,.017,T.lacquer,[.955,.928,.866],0xb48539);
       if(!upper){
         Mason.brackets(s*9.58,6.427,z+f*9.348,1.393);
         Mason.brackets(s*9.844,6.72,z+f*9.561,1.048);
       }
       const side=unit([s*(depth(1)-depth(g)),0,-f*(a-c)]);
       seam(line,side,upper?.955:.845,rows);
       finial(plus(line(1),upper?.232:.193),unit([s,0,f]),upper?.964:1.01,false);
       if(!upper)continue;
       // Vertical, tile-edged gable above the side slope of the upper hall.
       const rake=t=>faces(f)(s,t*g);
       for(let j=0;j<16;j++){
         const u=j/16,v=(j+1)/16;
         quad(at(f*u,g),at(f*v,g),rake(v),rake(u),T.brick,[.951,.706,.609],0,uvBox(u*1.81,0,v*1.81,1),[s,0,0]);
       }
       seam(rake,[s,0,0],1.04,14);
       trim(t=>at(t*f,g),16,X,.112,-.094,.221,T.porcelain,[.86,.821,.694],gold);
       // Underside of the half-hip where it extends past the corner posts.
       const e=at(f*.92,.875),corner=[s*7.44,9.052,z+f*7.25];
       Village.ring(corner,plus(e,-.236),.142,.08,T.wood,[1.13,.633,.471],6);
       finial(plus(rake(1),.168),unit([s*.41,0,f]),.738,false);
     }
   }
   if(upper)ridge(t=>faces(1)(t*2-1,0),c,1.089,'hall');
 }
 return {entry,wing,hall};
})();
