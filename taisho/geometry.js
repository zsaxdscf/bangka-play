'use strict';
// Small reusable carpentry, masonry and planting primitives. Each town block
// can be culled independently, without a scene node for every brick and post.
// Every ward owns its collision rectangles, baked contact light and meshes.
// A second district can be prepared without touching the temple's walking grid.
function makeVillage(masks=1536,seed=27083,outdoors=true){
 let m;
 const parts=[],routes=[],solids=[],flowers=[],lightSpots=[];
 const rnd=rng(seed),localSeed=rng(8893),choice=arr=>arr[Math.floor(rnd(0,arr.length))];
 function group(name){
  m=new Mesh(name);parts.push(m);return m;
 }
 const scale=masks/128;
 const roadMap=canvas2d(masks,masks),ambient=canvas2d(masks,masks),vary=canvas2d(masks,masks);
 for(let ctx of [roadMap,ambient,vary]){
   ctx.fillStyle=ctx===roadMap?'#000':ctx===vary?'#c2c2c2':'#fff';
   ctx.fillRect(0,0,masks,masks);ctx.scale(scale,scale);ctx.translate(64,69);
 }
 function spot(ctx,x,z,w,d,col){
  ctx.save();ctx.translate(x,z);ctx.scale(w,d);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
 }
 if(outdoors)for(let i=0;i<2560;i++)spot(vary,rnd(-47,47),rnd(-63,52),rnd(.7,4),rnd(.7,4),choice(['#fff9','#0006','#0003','#fffa']));
 function shade(x,z,w,d,k=.65){spot(ambient,x,z,w,d,'rgba(0,0,0,'+k+')');}
 function pathMark(x0,x1,z0,z1,r=.42,join=false){
  const b=roadMap;
  if(join){b.save();b.globalCompositeOperation='lighten';}
  for(let i=5;i>=0;i--){
    b.fillStyle='rgb('+Array(3).fill(255-i*31).join(',')+')';b.beginPath();
    const q=i*.058;
    if(b.roundRect)b.roundRect(x0-q,z0-q,x1-x0+q*2,z1-z0+q*2,r);
    else b.rect(x0-q,z0-q,x1-x0+q*2,z1-z0+q*2);
    b.fill();
  }
  if(join)b.restore();
 }
 function way(x0,x1,z0,z1,draw=true,r=.42){
   routes.push({x0,x1,z0,z1});if(draw)pathMark(x0,x1,z0,z1,r);
 }
 function fenceOut(x0,x1,z0,z1){solids.push({x0,x1,z0,z1});}
 function accessible(x,z,padding=0){
   return routes.some(q=>x>=q.x0+padding&&x<=q.x1-padding&&z>=q.z0+padding&&z<=q.z1-padding)
    && !solids.some(q=>x>q.x0-padding&&x<q.x1+padding&&z>q.z0-padding&&z<q.z1+padding);
 }
 function soil(){
   const a=roadMap.getImageData(0,0,masks,masks),b=ambient.getImageData(0,0,masks,masks).data,d=vary.getImageData(0,0,masks,masks).data;
   for(let j=0;j<a.data.length;j+=4){a.data[j+1]=b[j];a.data[j+2]=d[j];}
   roadMap.putImageData(a,0,0);
   ambient.canvas.width=vary.canvas.width=1;
   return roadMap.canvas;
 }
 function block(x,y,z,w,h,d,id=T.flat,color=white,repeat=0){
   const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h,C=tint(color);
   const ux=repeat?w/repeat:1,uy=repeat?h/repeat:1,uz=repeat?d/repeat:1;
   const off=id===T.flat?0:localSeed(0,.65);
   const xy=uvBox(off,0,ux+off,uy),zy=uvBox(off,0,uz+off,uy);
   m.quad([a,y,r],[b,y,r],[b,t,r],[a,t,r],id,C,0,xy);
   m.quad([b,y,l],[a,y,l],[a,t,l],[b,t,l],id,C,0,xy);
   m.quad([b,y,r],[b,y,l],[b,t,l],[b,t,r],id,C,0,zy);
   m.quad([a,y,l],[a,y,r],[a,t,r],[a,t,l],id,C,0,zy);
   m.quad([a,t,r],[b,t,r],[b,t,l],[a,t,l],id,C,0,uvBox(0,off,ux,uz+off));
   if(y>.12)m.quad([a,y,l],[b,y,l],[b,y,r],[a,y,r],id,mul(C,.74),0,xy);
 }
 function panel(x,y,z,w,h,id,col=white,flag=0,uv=standardUV,yaw=0,lean=0){
  const u=[w/2*cos(yaw),0,-w/2*sin(yaw)],v=[-lean*sin(yaw),h,-lean*cos(yaw)];
  const o=[x,y,z],a=sub(o,u),b=add(o,u);
  m.quad(a,b,add(b,v),add(a,v),id,col,flag,uv);
 }
 function quad(a,b,c,d,...p){m.quad(a,b,c,d,...p);}
 function floor(x,y,z,w,d,id,C=white,uv=standardUV,flag=0){
  m.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],id,C,flag,uv,Y);
 }
 function ring(a,b,ra,rb,id=T.flat,col=white,N=9,lid=false,repeat=1){
   const axis=unit(sub(b,a)),ref=unit(cross(axis,Math.abs(axis[1])>.96?X:Y)),across=cross(axis,ref),C=tint(col);
   let prev=ref,U=0;
   for(let i=1;i<=N;i++){
     const v=i/N,t=TAU*v,n=add(mul(ref,cos(t)),mul(across,sin(t)));
     const p=add(a,mul(prev,ra)),q=add(a,mul(n,ra)),s=add(b,mul(n,rb)),r=add(b,mul(prev,rb));
     const uv=id===T.wood?[[1,U],[1,v],[0,v],[0,U]]:uvBox(U*repeat,0,v*repeat,1);
     m.quad(p,q,s,r,id,C,0,uv,[prev,n,n,prev]);
     if(lid)m.quad(r,s,b,b,id,C,0,uvBox(U,0,v,.5),axis);
     prev=n;U=v;
   }
 }
 function pole(x,y,z,h,r,id,C,N=10){
   ring([x,y,z],[x,y+h,z],r,r,id,C,N,true);
 }
 function timber(a,b,r,C=0x986031,n=6){ring(a,b,r,r,T.wood,tint(C,1.45),n);}
 function stone(x,y,z,w,h,d,k=1){block(x,y,z,w,h,d,T.stone,tint(0xe2e9ec,k),2.5);}
 function post(x,y,z,h,r=.146,red=false){
   const paint=red?[1.32,.57,.42]:[.78,.73,.63];
   shade(x,z,.69,.47,.62);
   pole(x,y,z,h,r,T.wood,paint,12);
   pole(x,y,z,.18,r*1.51,T.stone,0xaaa9ac);
   pole(x,y+.18,z,.09,r*1.27,T.stone,white);
   pole(x,y+h-.21,z,.19,r*1.14,T.wood,paint);
   if(red){
     for(let dy of [.27,.31,h-.18,h-.28])pole(x,y+dy,z,.03,r*1.06,T.flat,0xdfad54,12);
   }
 }
 function rail(x1,z1,x2,z2,height=.94,stonework=false,y=.005,span=1.32){
   const dx=x2-x1,dz=z2-z1,n=Math.ceil(Math.hypot(dx,dz)/span);
   const point=(u,h)=>[x1+dx*u,y+h,z1+dz*u];
   for(let i=0;i<=n;i++){
     let p=point(i/n,0),h=height+(stonework?0:rnd(-.071,.062));
     if(stonework){
       stone(p[0],p[1],p[2],.25,h,.25);
       stone(p[0],p[1]+h,p[2],.32,.13,.32,1.15);
     }else pole(...p,h,.078,T.wood,[1.35,1.58,1.33],6);
     shade(p[0],p[2],.34,.35,.6);
     if(i<n){
       if(!stonework)for(let j=1;j<6;j++){
         const s=(i+j/6)/n;
         timber(point(s,.1),point(s+.018/n,.68*height),.032,0xf6c48a,4);
       }
       for(let f of [.19,.69]){
         if(stonework){
           const c=point((i+.5)/n,f*h);
           stone(c[0],c[1],c[2],Math.abs(dx)/n+.13,.114,Math.abs(dz)/n+.13);
         }else timber(point(i/n,h*f),point((i+1)/n,h*f),.052,0xedc884,5);
       }
     }
   }
 }
 function pot(x,y,z,s=.5,ceramic=false){
  const levels=[0,.13,.54,.84,.93,1],width=[.24,.35,.43,.32,.37,.36];
  const color=ceramic?choice([0x6f8d95,0x536351,0x35495c]):choice([0x935532,0x975f43,0xac6c46,0x876048]);
  for(let i=0;i<levels.length-1;i++){
    const bright=i===4?1.23:i===3?.77:1;
    ring([x,y+s*levels[i],z],[x,y+s*levels[i+1],z],width[i]*s,width[i+1]*s,T.stone,tint(color,bright*1.47),9);
  }
  pole(x,y+s*.97,z,.021,.293*s,T.flat,0x3c2817,9);
  shade(x,z,s*.73,s*.61);
 }
 function stoneBase(x,z,w,d,h){
    for(let row=0;row<4;row++){
     const f=[1.06,.96,.9,1.04][row];
     stone(x,h*row/4,z,w*f,h*.25,d*f,[.73,1,.88,1.21][row]);
    }
    shade(x,z,w*1.2,d*.92);
 }
 function lamp(x,y,z,r=.66){
   const h=r*1.67;
   panel(x,y-h,z,r,h,T.lantern,white,F.hanging);
   lightSpots.push({x,y:y-h*.42,z});
 }
 function trough(x,z,w,d,h=.35){
   block(x,0,z,w,h,d,T.stone,0xaaaa9e,1.75);
   floor(x,h+.007,z,w-.25,d-.25,T.grass,0x8a9466,uvBox(0,0,w/2,d/2));
   const n=Math.ceil(Math.max(w,d)/.83);
   for(let j=0;j<n;j++){
    const off=(j+.5)/n-.5;
    for(let i of [-1,1]){
     const a=w>d?x+w*off:x+i*(w/2-.09),b=w>d?z+i*(d/2-.09):z+d*off;
     stone(a,0,b,w>d?w/n-.018:.2,h+rnd(.046,.112),w>d?.2:d/n-.018,rnd(.83,1.12));
     shade(a,b,.43,.34,.61);
    }
   }
   for(let i of [-1,1])stone(x+(w>d?i*(w/2-.09):0),.06,z+(w>d?0:i*(d/2-.09)),w>d?.2:w,h+.045,w>d?d-.38:.2);
 }
 function bush(x,z,s,y=0,id=T.fern){
  const wiggle=rnd(-.47,.47),mul0=rnd(.75,1.12);
  const c=mul([.94,1.05,.92],mul0);
  const h=s*(id===T.flowers?.74:.84);
  panel(x,y-.026,z,s,h,id,c,F.plant,rnd()<.5?standardUV:uvBox(1,0,0,1),wiggle,.14*h);
  panel(x+.08*s,y-.04,z-.13*s,s*.95,h*.82,id,mul(c,.9),F.plant,standardUV,wiggle+1.42,.28*h);
  if(y<.42)shade(x,z,s*.59,s*.48,id===T.flowers?.28:.49);
  if(s>1&&id===T.fern)flowers.push({x,y:y+h*.77,z});
 }
 function branch(x,y,z,s,angle,color,flip=false,tilt=.28){
   const v=[s*.5*cos(angle),0,-s*.5*sin(angle)],a=sub([x,y,z],v),b=add([x,y,z],v);
   const dy=[.08*s,s*.77,-s*tilt];
   const u=flip?uvBox(1,0,0,1):standardUV;
   m.quad(a,b,add(b,dy),add(a,dy),T.leaf,tint(color),F.leaf,u);
 }
 function bamboo(x,z,size=4,y=0){
   for(let i=0;i<3;i++){
    const w=rnd(.38,.54)*size,h=rnd(.79,1.23)*size,rot=(i-1)*.82;
    panel(x+rnd(-.39,.39),y-.05,z+rnd(-.33,.33),w,h,T.bamboo,tint(0xeffccc,rnd(.91,1.21)),1,
      rnd()<.5?standardUV:uvBox(1,0,0,1),rot,.3);
   }
   shade(x,z,1.28,1.13);
 }
 function tree(x,z,h=8,rich=1,y=0){
   const s=h/8;
   shade(x,z,2.58*s,2.38*s,.84);
   // A branched core, layered aerial roots and individual sprays around the canopy.
   ring([x,y-.2,z-.18*s],[x+.1*s,y+.58*h,z-.08],.41*s,.28*s,T.wood,0x735641,10,true);
   for(let i=0;i<3;i++){
    const t=i*2.33,p=[x+.12,y+.37*h,z-.18];
    const v=[x+sin(t)*s*2,y+.67*h,z+cos(t)*s*1.9];
    ring(p,v,.32*s,.098*s,T.wood,[.68,.68,.58],7);
   }
   panel(x,y-.15,z+.48*s,3.94*s,5.86*s,T.trunk,[1.12,1.12,1.13],0,standardUV,.13);
   panel(x,y-.15,z,3.34*s,5.38*s,T.trunk,[.74,.82,.85],0,uvBox(1,0,0,1),1.47);
   for(let i=0;i<(rich?11:6);i++){
    const t=TAU*i/6.8,u=i>6?.91:1.95;
    const a=x+sin(t)*u*s,b=z+cos(t)*u*s,k=y+s*(i>6?6.29:rnd(4.52,5.48)),w=s*rnd(2.41,3.67);
    panel(a,k-.5*s,b,w,w*.87,T.crown,tint(choice([0xc8dcab,0xafdbaa,0xf5ebad]),rnd(.74,1.18)),F.plant,
      i%2?uvBox(1,0,0,1):standardUV,rnd(-.89,.89),w*.3);
    if(rich){
     const L=rnd(1.55,2.76)*s;
     branch(a-.33*s,k-.49*s,b+.84*s,L,t,[1.04,.97,.76],i%2===1,.57);
     branch(a+.3*s,k+s,b+.13*s,L,t+1.12,[1.04,1.1,.83],false,.83);
    }
   }
   if(rich)for(let i=0;i<5;i++){
      const t=rnd(0,TAU);
      bush(x+sin(t)*.68*s,z+cos(t)*.62*s,rnd(.72,1.21),y);
   }
 }
 function nearGround(x,z,span=0){
  return routes.some(q=>x>=q.x0-span&&x<=q.x1+span&&z>=q.z0-span&&z<=q.z1+span);
 }
 return {parts,routes,solids,flowers,lightSpots,group,soil,pathMark,way,fenceOut,accessible,nearGround,rnd,choice,shade,
  block,panel,floor,quad,ring,pole,timber,stone,post,rail,pot,stoneBase,lamp,trough,bush,branch,bamboo,tree};
}
const Village=makeVillage();
// Consolidate nearby quads so both views need only a few small, visible tiles.
// Construction meshes can then be discarded. Retain the packed data for context restoration.
function spatialBatches(parts){
 const cells=new Map(),result=[];
 function bucket(a,i){
   const x=(a[i]+a[i+STRIDE*2])*.5,z=(a[i+2]+a[i+STRIDE*2+2])*.5;
   return Math.floor((x+3.45)/6.9)*128+Math.floor((z+3.45)/6.9);
 }
 for(const part of parts){
   if(!part.n)continue;
   if(['road','stream','天蔭'].includes(part.name)){result.push(part);continue;}
   const a=part.buffer;
   for(let b=0;b<part.n;b+=4){
      const key=bucket(a,b*STRIDE);
      cells.set(key,(cells.get(key)||0)+4);
   }
 }
 for(const [k,size] of cells){
   const m=new Mesh('街 '+k,size);cells.set(k,m);result.push(m);
 }
 for(const part of parts){
   if(['road','stream','天蔭'].includes(part.name))continue;
   const a=part.buffer;
   const building=part.panelIndex!==undefined?40+part.panelIndex:{'三川殿':20,'龍門廳':20,'虎門廳':20,'正殿':21,'後殿':22,'東護龍':23,'西護龍':23,'東鐘樓':23,'西鼓樓':23,'露店':24,'店屋':26,'公園':25,'南店':27,'蒲葵西':28,'蒲葵東':29,'外園西':30,'外園東':31,'園北樹':33,'園南樹':34,'桁架':36}[part.name];
   for(let j=0;j<part.n;j+=4){
     const b=j*STRIDE,m=cells.get(bucket(a,b)),v=m.n;
     m.buffer.set(a.subarray(b,b+STRIDE*4),v*STRIDE);
     if(building && (building===33||building===34||a[b+12]===0))for(let k=0;k<4;k++)m.buffer[(v+k)*STRIDE+12]=building;
     for(let i=b;i<b+STRIDE*4;i+=STRIDE)for(let k=0;k<3;k++){
       const u=a[i+k];
       if(u<m.lo[k])m.lo[k]=u;
       if(u>m.hi[k])m.hi[k]=u;
     }
     m.n+=4;m.tri(v,v+1,v+2);m.tri(v,v+2,v+3);
   }
 }
 parts.length=0;
 for(const m of result){
   m.bounds();m.half=add(mul(sub(m.hi,m.lo),.5),[.18,.06,.12]);
 }
 return result;
}
