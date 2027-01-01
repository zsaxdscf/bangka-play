'use strict';
// Minnan roof sections in local [along ridge, height, across ridge] coordinates.
// The eave, gable, ridge batten, ceramic band and rounded tile ends all sample
// the same swept surface. There is no camera-facing roof or photo background.
function tileBuilder(world){
 const {panel,quad,ring,block,floor}=world;
 const dark=0x33242a, glaze=0xcaa460;
 function roof(x,z,w,d,eaves,rise,o={}){
   const {axis=false,rank=1,sweep=rank===0?.13:.63,hip=0,colour=[.9,1.007,1.03],
    name=T.panTile,vertical=.23,flourish=true,inset=0,teal=false,body=true}=o;
   const a=w*.5,b=d*.5;
   const spot=(u,y,v)=>axis?[x+v,y,z-u]:[x+u,y,z+v];
   const yaw=axis?PI/2:0;
   const crown=rank===2?1.14:rank===1?.76:rank===3?.49:.16;
   const baseK=.61,cut=clamp(hip/b,0,1);
   function pt(t,v,dir,bias=0){
     let extension=hip===0?0:Math.max(0,(v-.33)*1.493);
     if(cut>.84||hip>=3.51)extension=v;
     const half=a-hip*(1-extension)-inset*(1-v);
     const tip=Math.abs(t);
     const curl=sweep*((.48+v*.12)*Math.pow(tip,2.61)+(.48+.21*(1-v))*Math.pow(tip,10));
     const y=eaves+rise*(1-v)*(1-baseK*v)+curl+bias;
     return spot(t*half,y,v*dir*b);
   }
   const segment=Math.min(24,Math.max(8,Math.ceil(w/(rank===0?3.5:1.42))*2));
   const slices=rank===0?4:6;
   const hue=tint(colour),ochre=name===T.clay;
   const deco=rank>0,eta=deco?crown:.1;
   // A shallow closed band with four visible faces, sampled along each curve.
   function edge(A,B,endVec,y0,y1,mat,color,uv,C,cover=true){
     const L=add(A,endVec),R=add(B,endVec),U=[0,y1,0],D=[0,y0,0];
     quad(add(L,D),add(R,D),add(R,U),add(L,U),mat,color,0,uv);
     let I=sub(A,endVec),J=sub(B,endVec);
     if(cover)quad(add(J,D),add(I,D),add(I,U),add(J,U),mat,color,0,uv);
     if(cover)quad(add(L,U),add(R,U),add(J,U),add(I,U),T.flat,C,0,standardUV,Y);
   }
   for(const s of [1,-1]){
     for(let i=0;i<segment;i++){
       const u=2*i/segment-1,v=2*(i+1)/segment-1;
       let p0=pt(u,0,s),q0=pt(v,0,s);
       for(let j=0;j<slices;j++){
          const k=(j+1)/slices;
          const p=pt(u,k,s),q=pt(v,k,s);
          const uv=uvBox(i/segment*w*.51,j/slices*b*.53,(i+1)/segment*w*.51,k*b*.53);
          const n=mul(unit(cross(sub(q,p),sub(p0,p))),s);
          quad(p,q,q0,p0,name,hue,0,uv,n);
          p0=p;q0=q;
       }
       const post=axis?[s*.035,0,0]:[0,0,s*.035];
       const darkUnder=deco?0x50221a:0x3e271a;
       const e0=pt(u,1,s),e1=pt(v,1,s),um=uvBox(i*w/segment*.5,.24,(i+1)*w/segment*.5,.35);
       if(s>0)edge(e0,e1,post,-vertical,.036,T.flat,ochre?0x975425:teal?0x4a726f:0x55585a,um,0x6a675e,false);
       else edge(e1,e0,post,-vertical,.036,T.flat,ochre?0x8e4e27:0x495054,um,0x6a675e,false);
       const inside=axis?[s*.17,0,0]:[0,0,s*.17];
       const L=sub(e0,inside),R=sub(e1,inside);
       const start=s>0?L:R,end=s>0?R:L;
       edge(start,end,post,-vertical-.137,-vertical+.06,T.flat,deco?0x963523:darkUnder,um,0xa54a25,false);
       if(deco)edge(start,end,mul(post,1.14),-vertical-.113,-vertical-.011,
         T.lacquer,[1.11,.97,.85],uvBox(i*w/segment*.59,.295,(i+1)*w/segment*.59,.385),glaze,false);
       // Warm soffit under the projecting eaves.
       const down=[0,vertical,0],depth=rank===0?.63:.56;
       quad(sub(e1,down),sub(e0,down),sub(pt(u,depth,s),down),sub(pt(v,depth,s),down),
          T.wood,deco?[1.19,.83,.67]:[.66,.52,.4],0,uvBox(i*w/segment*.48,0,(i+1)*w/segment*.48,1),[0,-1,0]);
     }
     if(rank===1||rank===2){
       // Half-round caps make a fine tooth line against the sky.
       const count=Math.max(12,Math.round(w*5.1));
       for(let i=0;i<count;i++){
         let u=(i+.5)/count*2-1;
         const v=pt(u,1,s,-.034),e=axis?[s*.108,0,0]:[0,0,s*.108];
         const P=add(v,e);
         const normal=axis?[s,0,0]:[0,0,s],R=axis?[0,0,-.087]:[.087,0,0];
         const top=(k,q)=>add(P,add(mul(R,k),[0,q,0]));
         quad(top(-1,-.012),top(0,-.101),top(1,-.012),top(0,.083),
             T.ashlar,ochre?[1.064,.641,.327]:[.52,.56,.549],0,standardUV,normal);
         quad(top(-.89,-.014),top(0,.069),add(v,[0,.077,0]),sub(v,R),
             T.flat,ochre?0xd48d43:0x656c6a,0,standardUV,Y);
       }
     }
   }
   // Raised ridge spine, then the pair of swept end walls with tiled side hips.
   for(let i=0;i<segment;i++){
     let s=i/segment*2-1,t=(i+1)/segment*2-1;
     const L=pt(s,0,1),R=pt(t,0,1);
     const h=deco?.29*crown+.09:.105,dx=axis?[.17,0,0]:[0,0,.17];
     edge(L,R,dx,-.099,h,deco?T.porcelain:T.flat,deco?[1.06,.89,.63]:0x777971,
       uvBox(w*i/segment*.58,.337,w*(i+1)/segment*.58,.636),deco?0xb1965f:0x767574);
     if(deco)edge(L,R,mul(dx,1.14),h-.016,h+.061,T.flat,0xc9a259,standardUV,0xf6d785);
   }
   for(let s of [-1,1])for(const f of [-1,1]){
     let prior=pt(s,0,f);
     for(let j=0;j<slices;j++){
       const lo=j/slices,hi=(j+1)/slices,next=pt(s,hi,f);
       const ridgeP=spot(s*(a-hip-inset),eaves-.09,b*lo*f),ridgeQ=spot(s*(a-hip-inset),eaves-.09,b*hi*f);
       if(body){
        const out=axis?[0,0,-s]:[s,0,0];
        const uv=uvBox(lo*b*.48,0,hi*b*.48,1);
        if(hip<=.05){
          const a0=spot(s*(a-inset*(1-lo)),eaves-.156,b*lo*f),a1=spot(s*(a-inset*(1-hi)),eaves-.156,b*hi*f);
          quad(a0,a1,next,prior,T.brick,deco?[.92,.703,.643]:[.8,.74,.63],0,uv,out);
        }else{
          // The sloping hip is a fan between the actual two end seams. An
          // exposed gable exists only above the fan on a half-hipped roof.
          const top=(hip>=3.51||cut>.84)?0:2/slices;
          function sidePt(v,u,under=0){
             const p=pt(s,v,f);
             const U=v==top&&v==0?1:Math.abs(u);
             return spot(s*(a-hip*(1-(top?Math.max(0,(v-.33)*1.493):v))-inset*(1-v)),
                 p[1]-sweep*(.48+.48+.12*v+.21*(1-v))*(1-Math.pow(U,3.73))*v+under,b*f*u*v);
          }
          if(lo<top-.001){
             let p=sidePt(top,lo/top),q=sidePt(top,hi/top);
             quad(p,q,next,prior,T.brick,[.89,.592,.521],0,uv,out);
          }else{
            const n=unit(add(mul(out,.52),Y));
            const steps=rank===0?2:5;
            for(let k=0;k<steps;k++){
               const u=k/steps,v=(k+1)/steps;
               const uv=[ [u*hi*b*.51,hi*hip*.54],[v*hi*b*.51,hi*hip*.54],
                 [v*lo*b*.51,lo*hip*.54],[u*lo*b*.51,lo*hip*.54] ];
               quad(sidePt(hi,u),sidePt(hi,v),sidePt(lo,v),sidePt(lo,u),name,hue,0,uv,n);
               if(j===slices-1){
                 quad(sidePt(1,u,-.259),sidePt(1,v,-.259),sidePt(1,v),sidePt(1,u),T.flat,0x545453,0,standardUV,out);
                 quad(sidePt(1,u,-.387),sidePt(1,v,-.387),sidePt(1,v,-.257),sidePt(1,u,-.257),T.lacquer,white,0,uvBox(u*2,.333,v*2,.673),out);
               }
               if(hi>.48)quad(sidePt(hi,u,-.223),sidePt(hi,v,-.223),sidePt(lo,v,-.223),sidePt(lo,u,-.223),T.wood,[.58,.42,.31],0,uv,[0,-1,0]);
            }
          }
        }
       }
       const l=(s*f>0)?next:prior,r=(s*f>0)?prior:next;
       const wall=axis?[0,0,-s*.135]:[s*.135,0,0];
       const scale=deco?crown:.33,dy=.26*scale*(1+.79*(1-hi));
       edge(l,r,wall,-.131,dy,deco?T.porcelain:T.flat,deco?[1.29,.98,.66]:0x787d79,
          uvBox(lo*b*.51,.687,hi*b*.51,.97),deco?0xd5a75c:0x8d8880);
       if(deco)edge(l,r,mul(wall,1.06),dy-.023,dy+.065,T.flat,teal?0x52908b:0xcc9948,standardUV,0xf6d590);
       prior=next;
     }
     if(deco&&flourish){
       const dir=s===1?standardUV:uvBox(1,0,0,1);
       panel(...pt(s,1,f,.08),.91*eta,1.16*eta,T.tail,white,0,dir,yaw+f*s*.47);
     }
   }
   if(!deco)return;
   const dragonW=Math.min(w*.332,3.39*crown);
   if(flourish)for(const s of [-1,1]){
     const mirror=s<0?standardUV:uvBox(1,0,0,1);
     const L=pt(s,0,1,.2*eta);
     panel(...L,eta*1.04,eta*1.61,T.tail,white,0,s>0?standardUV:uvBox(1,0,0,1),yaw);
     if(w>=5.5&&rank!==3){
       const p=pt(s*(1-dragonW/w-.038),0,1,.205*crown);
       panel(...p,dragonW,1.44*crown,T.ridgeDragon,[1.03,.96,.87],0,mirror,yaw);
     }
   }
   if(rank!==3&&flourish)panel(...pt(0,0,1,.24*crown),1.02*eta,1.09*eta,T.jewel,white,0,standardUV,yaw);
 }
 // Hexagonal pagoda cap on the two side galleries, not a separate tower.
 function pavilion(x,z,base,radius,top,h,crown=false){
   const M=6,step=TAU/M,levels=crown?5:4,rails=6;
   for(let i=0;i<M;i++){
     const t0=i*step,t1=(i+1)*step;
     function at(u,v,y=0){
       let r=mix(top,radius,v),lift=crown?.353:.60;
       let H=h*(crown?Math.pow(Math.max(0,1-v*v),.651):(1-v)*(1-v*.61));
       const U=mix(cos(t0),cos(t1),u),V=mix(sin(t0),sin(t1),u);
       if(crown)r*=1-.24*v*(1-v);
       return [x+r*U,base+H+lift*Math.pow(Math.abs(u*2-1),3.67)*v*v+y,z+r*V];
     }
     for(let j=0;j<levels;j++)for(let k=0;k<rails;k++){
       const a=k/rails,b=(k+1)/rails,c=j/levels,d=(j+1)/levels;
       const n=unit([cos(t0+.5*step)*.52,1,sin(t0+.5*step)*.52]);
       quad(at(a,d),at(b,d),at(b,c),at(a,c),T.panTile,[.92,1.,.99],0,
         uvBox(a*radius*.57,c*.95,b*radius*.57,d*.95),n);
     }
     for(let k=0;k<rails;k++){
       const a=k/rails,b=(k+1)/rails;
       quad(at(b,1,-.244),at(a,1,-.244),at(a,1),at(b,1),T.lacquer,white,0,uvBox(a*2,.32,b*2,.57));
       quad(at(a,1,-.21),at(b,1,-.21),at(b,.24,-h-.20),at(a,.24,-h-.20),T.wood,[1.,.63,.4]);
     }
     for(let k=0;k<levels;k++){
       const a=k/levels,b=(k+1)/levels;
       ring(at(0,a,.018),at(0,b,.018),.098,.095,T.ashlar,[.96,.815,.65],5);
       if(crown)for(let j=1;j<8;j++){
         ring(at(j/8,a,.042),at(j/8,b,.042),.028+.029*a,.029+.029*b,T.flat,0x8c8e82,4);
       }
     }
     const lev=at(0,1,.015);
     panel(...lev,.64,.92,T.tail,white,0,cos(t0)>0?standardUV:uvBox(1,0,0,1),-t0);
   }
 }
 return {roof,pavilion};
}
const Tiles=tileBuilder(Village);
