'use strict';
// Building-local (front = +Z) drawing tools. The ward grid is oblique to the
// lookout, so a cornice, a window and its shadow must share a true depth.
function RoofKit(w){
 const M=RoofMaterials,slate=0x858983,iron=0x273536;
 const {group,quad:q,ring,shade}=w,lamps=[];
 const r=rng(19360910),pick=a=>a[Math.floor(r(0,a.length))];
 function frame(ox=0,oz=0,theta=0,y0=0){
   const c=cos(theta),s=sin(theta);
   const at=(x,y,z)=>[ox+x*c+z*s,y+y0,oz+z*c-x*s];
   const pt=p=>at(...p);
   function local(x,z,a=0,y=0){
     const t=at(x,y,z);return frame(t[0],t[2],theta+a,t[1]);
   }
   const quad=(a,b,c,d,...rest)=>q(pt(a),pt(b),pt(c),pt(d),...rest);
   function panel(x,y,z,width,height,id,C=white,flag=0,uv=standardUV,slope=0){
     const u=width*.5;
     q(at(x-u,y,z),at(x+u,y,z),at(x+u,y+height,z-slope),at(x-u,y+height,z-slope),id,C,flag,uv);
   }
   const pane=(x,y,z,a,h,i=0,col=white,id=M.sash,mode=18)=>panel(x,y,z,a,h,id,col,mode,M.pane(i));
   const floor=(x,y,z,a,d,id=T.flat,C=white,uv=standardUV,flag=0)=>{
     const l=x-a/2,h=x+a/2,f=z+d/2,b=z-d/2;
     q(at(l,y,f),at(h,y,f),at(h,y,b),at(l,y,b),id,C,flag,uv,Y);
   };
   function box(x,y,z,a,h,d,C,id=T.flat,t=0,flag=0,under=false){
     const l=x-a/2,u=x+a/2,f=z+d/2,b=z-d/2,k=y+h;
     const L=at(l,y,f),R=at(u,y,f),A=at(l,y,b),B=at(u,y,b);
     const U=at(l,k,f),V=at(u,k,f),S=at(l,k,b),T0=at(u,k,b);
     const across=t?uvBox(0,0,a/t,h/t):standardUV,along=t?uvBox(0,0,d/t,h/t):standardUV;
     q(L,R,V,U,id,C,flag,across);
     q(R,B,T0,V,id,C,flag,along);q(A,L,U,S,id,C,flag,along);q(B,A,S,T0,id,C,flag,across);
     q(U,V,T0,S,id,C,flag,t?uvBox(0,0,a/t,d/t):standardUV,Y);
     if(under)q(A,B,R,L,id,tint(C,.76),flag,across);
   }
   const bar=(a,b,R,C,N=7,R1=R,id=T.flat,cap=true)=>ring(pt(a),pt(b),R,R1,id,C,N,cap);
   const post=(x,y,z,h,R,C,N=10,R1=R,id=T.flat,cap=true)=>bar([x,y,z],[x,y+h,z],R,C,N,R1,id,cap);
   const stone=(x,y,z,a,h,d,C=0xe4d4b6)=>box(x,y,z,a,h,d,C,T.marble,2.4);
   const disc=(x,y,z,R,C,n=20,h=.04)=>bar([x,y,z-h],[x,y,z],R,C,n);
   // A full hipped roof, or gable when run=0. Both slopes get battens and
   // their own UV axes. Ridge tiles are laid above the field tile courses.
   function hip(x,y,z,W,D,h,col=slate,run=Math.min(W/2,D*.42),detail=1,step=2.38,id=M.tiles){
     const a=W/2,b=D/2,L=a-run,cd=tint(col,.73);
     const top=y+h;
     const eave=tint(col,.58),len=Math.hypot(b,h),t=Math.hypot(run,h);
     if(detail)box(x,y-.072,z,W,.075,D,eave);
     for(let side of [-1,1]){
       const A=[x-side*a,y,z+side*b],B=[x+side*a,y,z+side*b];
       const C=[x+side*L,top,z],E=[x-side*L,top,z];
       const uv=[[0,len/step],[W/step,len/step],[(a+L)/step,0],[run/step,0]];
       quad(A,B,C,E,id,col,0,uv);
       quad(B,[x+side*a,y,z-side*b],C,C,id,run===0?cd:col,0,[[0,t/step],[D/step,t/step],[b/step,0],[b/step,0]]);
       if(detail){
         box(x,y-.043,z+side*b,W+.035,.064,.051,cd);
         if(run>0)for(let end of [-1,1])bar([x+side*L,top+.016,z],[x+side*a,y+.02,z+end*b],.048,tint(col,.84),5,.049,T.flat,false);
       }
     }
     if(detail&&L>.052)box(x,top-.027,z,2*L+.093,.143,.126,cd);
   }
   function dome(x,y,z,base,h,col,n=24,steps=7,ribs=0,metal=0x9fa28a){
     const p=(a,t,k=1)=>[x+base*k*cos(t)*sin(a),y+h*sin(t),z+base*k*cos(t)*cos(a)];
     const norm=(a,t)=>unit([sin(a+theta)*cos(t),base*sin(t)/h,cos(a+theta)*cos(t)]);
     for(let i=0;i<n;i++){
       const a=i*TAU/n,b=(i+1)*TAU/n;
       for(let j=0;j<steps;j++){
         const t=j/steps*PI/2,u=(j+1)/steps*PI/2;
         quad(p(a,t),p(b,t),p(b,u),p(a,u),T.flat,tint(col,1-.035*(i%2)),69,standardUV,[norm(a,t),norm(b,t),norm(b,u),norm(a,u)]);
         if(ribs&&i%ribs===0)bar(p(a,t,1.008),p(a,u,1.008),base*.008,metal,4,base*.008,T.flat,false);
       }
     }
   }
   function arch(x,y,z,span,rise,thickness,col,n=11){
     const p=(a,h)=>[x+(span*.5+h)*cos(a),y+(rise+h)*sin(a),z];
     for(let i=0;i<n;i++){
       const a=i*PI/n,b=(i+1)*PI/n;
       quad(p(a,0),p(a,thickness),p(b,thickness),p(b,0),T.flat,col);
     }
   }
   // A low bough made of crossed banks. The upper sprays shade the denser
   // side facing the street. No trunk geometry behind distant masonry.
   function grove(x,z,h,y,rich=1,col=pick([0x94a66b,0x88ab8a,0xb7b767,0x8aa471,0x769688])){
     const p=at(x,y,z);
     if(rich>0){
       bar([x,y,z],[x+h*.03,y+.67*h,z],h*.04,0x473b31,6,h*.018,T.flat,false);
       if(p[1]>=-.1)shade(p[0],p[2],h*.44,h*.41);
     }
     if(!rich)box(x,y,z,h*.073,.641*h,h*.066,0x544639);
     const count=rich===0?3:rich===1?7:10;
     for(let j=0;j<count;j++){
       const a=j*2.31,inner=j===count-1,k=inner?0:r(.116,.29);
       const u=x+h*k*cos(a),v=z+h*k*sin(a);
       const width=h*(inner?.73:r(.43,.681));
       const t=at(u,y+h*(inner?.58:r(.28,.49)),v);
       const tone=tint(col,(inner?1.36:.905+r(-.23,.19))*(rich===0?.94:1));
       w.panel(...t,width,width*.693,T.crown,tone,1,j%2?standardUV:uvBox(1,0,0,1),r(-.94,.94)+(p[2]>10?PI:0),width*r(.16,.41));
     }
   }
   // Arc each frond and let its paired leaflets fall away from the rib.
   // The entire crown uses consistent normals and the same world-space breeze.
   function palm(x,z,h,y,s=1){
     const b=[x+.03*h,y+.91*h,z];
     bar([x,y,z],b,.093*s,0xaa9578,8,.069*s,T.wood,false);
     post(b[0],b[1]-.68*s,z,.725*s,.108*s,0x91a45b,7,.083*s);
     for(let j=0;j<5;j++)post(b[0]-.029*s,b[1]-(.72+.24*j)*s,z,.046*s,.079*s,0x7a674c,6,.071*s,T.flat,false);
     for(let i=0;i<11;i++){
       const a=i*2.4,k=s*r(1.18,1.93),d=s*r(.221,.437),fall=s*r(.183,.841);
       const c=pick([0x779d4a,0x46723c,0x8aa652,0x638a53]),width=r(.162,.212),lift=s*r(.56,.84)*(i/5-1);
       const leaf=(t,u=0,drop=0)=>[b[0]+k*t*cos(a)-u*sin(a),b[1]+d*4*t*(1-t)+(lift-fall)*t*t-drop,z+k*t*sin(a)+u*cos(a)];
       const n=unit([sin(theta+a)*.28,1,cos(theta+a)*.28]);
       const count=s<.79?4:6;
       for(let j=0;j<count;j++){
         const t=j/count,u=(j+1)/count,w=width*k*(.32+.68*sin(t*PI));
         const col=tint(c,.84+.36*t),p=leaf(t),q=leaf(u);
         for(let side of [-1,1]){
           const R=leaf(u+.069,w*side*.815,w*.554),L=leaf(t+.076,w*side,w*.647);
           quad(p,q,R,L,T.flat,[col,col,tint(col,1.2),tint(col,.771)],73,standardUV,n);
         }
       }
     }
   }
   function lamp(x,y,z,size=1,floor=.094){
     lamps.push({p:at(x,y,z),foot:at(x,floor,z),size});
   }
   return {at,pt,local,quad,panel,pane,box,bar,post,stone,floor,disc,hip,dome,arch,grove,palm,lamp};
 }
 // Batches cover a terrace section or a city block. Splitting each roof into
 // the walking map's 6.9 m cells would cost hundreds of draws on a phone.
 function finish(){
   // Build from the horizon inwards, draw the deck before its occluded city.
   const parts=w.parts.filter(m=>m.n>0).reverse();
   for(let m of parts){
     m.buffer=m.buffer.slice(0,STRIDE*m.n);m.index=m.index.slice(0,m.m);
     m.bounds();m.half=add(mul(sub(m.hi,m.lo),.5),[.24,.13,.25]);
   }
   return parts;
 }
 return {w,group,shade,frame,r,pick,iron,M,finish,lamps};
}
