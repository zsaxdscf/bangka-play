'use strict';
const Mason=(()=>{
 const {shade,block,ring,pole,panel,quad,floor,fenceOut,lightSpots,bush,pot,choice}=Village;
 const crimson=[1.45,.53,.49],oxblood=[1.02,.475,.34],umber=[.66,.568,.51],ink=[.29,.37,.38];
 const steel=[.717,.802,.846],paper=[1.059,1.025,.922],cloud=[1.02,1.034,1.027];
 function stone(x,y,z,w,h,d,k=1,col=cloud){block(x,y,z,w,h,d,T.ashlar,tint(col,k),1.56);}
 function keep(x,z,w,d=w){
   fenceOut(x-w/2,x+w/2,z-d/2,z+d/2);
 }
 function landing(x,y,z,w,d,k=1,mat=T.graniteRoad){
   stone(x,-.06,z,w,y+.045,d,k*.85);
   stone(x,y-.113,z,w+.045,.095,d+.045,k);
   floor(x,y,z,w,d,mat,tint(cloud,.95*k),uvBox(0,0,w/3.6,d/3.6));
   shade(x,z,w*.69,d*.78,.44);
 }
 function staircases(){
   for(const r of Stairs.runs){
     let side=Math.abs(r.direction)===2,k=Math.sign(r.direction);
     for(let i=0;i<r.n-1;i++){
       const t=(i+.5)*r.d*k,y=mix(r.y1,r.y0,(i+1)/r.n);
       const x=r.x+(side?t:0),z=r.z+(side?0:t),w=side?r.d:r.w,d=side?r.w:r.d;
       stone(x,-.025,z,w,y+.022,d,.796);
       stone(x,y-.036,z,w+(side?.045:0),.037,d+(side?0:.045),1.04);
     }
     if(r.w<9)shade(r.x,r.z,r.w*.9,1.7,.31);
   }
 }
 function pillar(x,z,y,h,style='red',r=.214,guard=true){
   const bronze=style==='bronze',pale=style==='dragon'||style==='rock',ornate=bronze||style==='dragon';
   const col=pale?[.87,.912,.926]:style==='ink'?umber:bronze?[.74,.856,.81]:crimson;
   const shell=bronze?T.bronze:pale?T.ashlar:T.wood;
   const colors=bronze?ink:pale?cloud:steel;
   shade(x,z,r*3.9,r*3.37,.78);
   if(guard)keep(x,z,r*2+.265);
   pole(x,y,z,h,r*(ornate?.891:1),shell,col,12);
   for(const [at,ht,rad,tone] of [[0,.135,1.49,.76],[.132,.184,1.22,.98],[.314,.086,1.35,1.14],[.4,.083,1.04,.91],
      [h-.5,.098,1.23,1.13],[h-.42,.28,1.31,.91],[h-.14,.133,1.69,1.04]]){
     pole(x,y+at,z,ht,r*rad,T.ashlar,mul(colors,tone),8);
   }
   if(!pale)for(let j of [.472,h-.41,h-.17])pole(x,y+j,z,.033,1.146*r,T.flat,bronze?0x877453:0xcc9951,8);
   if(ornate){
     const tex=bronze?T.copperColumn:T.stoneColumn;
     const w=r*4.53;
     // The carved surface wraps all four faces around a shaded polygonal core.
     for(let dir=0;dir<4;dir++){
       let a=PI*.5*dir;
       panel(x+sin(a)*r*.714,y+.071,z+cos(a)*r*.714,w,h-.149,tex,
         bronze?[.85,.94,.873]:[1.07,1.098,1.14],0,(x<0)!==(dir>1)?standardUV:uvBox(1,0,0,1),a);
     }
   }
   if(h>=3.39)brackets(x,y+h,z,Math.min(1.82,r*6.2));
 }
 function brackets(x,y,z,w){
   block(x,y-.205,z,w*.645,.196,w*.33,T.wood,oxblood);
   block(x,y-.014,z,w*.437,.151,w*.852,T.wood,crimson);
   for(const a of [0,PI,PI/2,-PI/2]){
     panel(x+sin(a)*.18*w,y-.55*w,z+cos(a)*.18*w,w,w*.73,T.bracket,white,0,standardUV,a);
   }
 }
 function beam(x,y,z,w,h=.47,axis=false,mat=T.lacquer,band=0){
   const yaw=axis?PI/2:0;
   block(x,y,z,axis?.37:w,h,axis?w:.37,T.wood,mat===T.porcelain?umber:crimson);
   for(let s of [-1,1]){
     const front=s*.191;
     panel(x+(axis?front:0),y+.025,z+(axis?0:front),w,h-.04,mat,[1.05,1.01,.99],0,
       uvBox(.014,(band+.03)/3,Math.max(1,Math.round(w/(h*3.98)))-.017,(band+.978)/3),yaw+(s<0?PI:0));
   }
 }
 function opening(x,z,y,w,h,mat=T.octagon,axis=false){
   const yaw=axis?PI/2:0,wide=mat===T.octagon?.755:.611;
   const W=w*wide,H=Math.min(h*.61,W*1.07),bottom=y+h*.29;
   function wall(dx,dy,width,height,d,tex,k){
     block(x+(axis?0:dx),y+dy,z,axis?d:width,height,axis?width:d,tex,k,1.8);
   }
   wall(0,0,w,h,.5,T.ashlar,[.935,.945,.886]);
   wall(0,0,w,.225,.637,T.ashlar,steel);
   wall(0,.229,w,.113,.572,T.ashlar,cloud);
   wall(0,h-.371,w,.283,.648,T.ashlar,steel);
   wall(0,h-.112,w,.118,.74,T.ashlar,cloud);
   for(const s of [-1,1]){
     const dx=w*.45*s;
     block(x+(axis?0:dx),y+.312,z+(axis?dx:0),axis?.61:.161,h-.619,axis?.161:.61,T.ashlar,steel);
     const face=(p,w,h,mat,uv,depth=.263)=>panel(x+(axis?s*depth:0),p,z+(axis?0:s*depth),w,h,mat,
       [1.001,1.025,1.04],0,uv||standardUV,yaw+(s===1?0:PI));
     face(bottom,W,H,mat);
     face(y+.394,w*.78,bottom-y-.476,T.relief);
     face(y+h-.29,w*.83,.168,T.porcelain,uvBox(0,.723,1,.971),.33);
   }
 }
 function gate(x,y,z,w,h,c=0x97af9c,light=true,axis=false){
   function plank(u,p,w,h,d,col){
     block(x+(axis?0:u),y+p,z+(axis?u:0),axis?d:w,h,axis?w:d,T.flat,col);
   }
   const count=Math.max(8,Math.round(w/.154));
   const bright=light?0xefe8c5:0x96632f;
   for(const p of [.093,h-.17])plank(0,p,w,.061,.108,c);
   for(let j=1;j<count;j++){
     const u=w*(j/count-.5),peak=h+((j%2)===0?.038:0);
     const d=.018;
     let Xc=x+(axis?0:u),Zc=z+(axis?u:0);
     const layer=(y0,y1,r,color)=>{
       const plane=(a,b)=>quad([Xc-a,y+y0,Zc-b],[Xc+a,y+y0,Zc+b],[Xc+a,y+y1,Zc+b],[Xc-a,y+y1,Zc-b],T.flat,color);
       plane(r,0);plane(0,-r);
     };
     layer(0,peak,d,c);layer(peak-.078,peak+.019,.023,bright);
   }
   const segments=Math.ceil(w/2.46);
   for(let i=0;i<=segments;i++){
     let off=w*(i/segments-.5);
     plank(off,0,.105,h+.067,.105,light?0x98372a:0x422a23);
     plank(off,h+.062,.128,.108,.128,bright);
   }
 }
 function lowRail(x1,z1,x2,z2,y=0,fancy=false){
   const w=Math.hypot(x1-x2,z1-z2),dx=(x2-x1)/w,dz=(z2-z1)/w;
   const n=Math.ceil(w/(fancy?2.98:6.5)),hh=fancy?.83:.79;
   const line=(w0,h,h0,k)=>stone((x1+x2)*.5,h+y,(z1+z2)*.5,
     Math.abs(dx)*w+Math.abs(dz)*w0,h0,Math.abs(dz)*w+Math.abs(dx)*w0,k);
   line(.337,0,.134,.89);line(.292,hh-.032,.136,1.12);
   const smallN=Math.ceil(w/n/(fancy?.456:.873));
   for(let i=0;i<=n*smallN;i++){
     const f=i/(n*smallN),x=mix(x1,x2,f),z=mix(z1,z2,f);
     if(i%smallN===0){
       stone(x,y,z,.367,hh+.168,.367);
       stone(x,y+hh+.156,z,.417,.087,.417,1.112);
       ring([x,y+hh+.24,z],[x,y+hh+.441,z],.162,.081,T.ashlar,cloud,8,true);
       shade(x,z,.528,.462,.48);
     }else if(fancy){
       ring([x,y+.12,z],[x,y+.354,z],.076,.156,T.ashlar,cloud,6);
       ring([x,y+.354,z],[x,y+.80,z],.158,.074,T.ashlar,cloud,6);
     }else stone(x,y+.132,z,.219,hh-.13,.219,.949);
   }
   keep((x1+x2)*.5,(z1+z2)*.5,Math.abs(x1-x2)+.482,Math.abs(z1-z2)+.482);
 }
 function toro(x,z){
   // One of two lanterns at the ends of the forecourt rail.
   const col=[.84,.886,.94],warm=[1.024,1.052,1.068];
   const turn=(a,b,r,R,k=1,n=8)=>ring([x,a,z],[x,b,z],r,R,T.ashlar,mul(col,k),n,true);
   shade(x,z,1.82,1.65,.81);keep(x,z,1.63);
   stone(x,-.036,z,1.489,.31,1.489,.93,col);stone(x,.267,z,1.09,.358,1.09,1,col);
   stone(x,.622,z,1.123,.106,1.123,1.05,col);
   turn(.72,.91,.532,.332,1.066);turn(.91,1.014,.349,.349,.918);turn(.989,1.654,.277,.277,1.06);
   turn(1.65,1.73,.312,.332);turn(1.728,1.886,.337,.551,.82);
   turn(1.876,2.04,.564,.679);turn(2.04,2.147,.685,.685,1.18);
   turn(2.138,2.256,.559,.559,.86);
   pole(x,2.244,z,.647,.299,T.flat,0x382925,8);
   for(let j=0;j<4;j++){
     const yaw=j*PI*.5,a=sin(yaw),b=cos(yaw);
     stone(x+(a+b)*.332,2.198,z+(a-b)*.332,.147,.722,.147,1.045,col);
     panel(x+a*.329,2.211,z+b*.329,.498,.671,T.pierced,[.71,.74,.76],0,standardUV,yaw);
     panel(x+a*.344,2.243,z+b*.344,.31,.442,T.flat,0x312724,0,standardUV,yaw);
   }
   turn(2.833,2.932,.558,.584,.93);
   const radii=[.959,.932,.742,.501,.312,.189],heights=[2.923,3.048,3.111,3.211,3.344,3.393];
   function cap(j,i,t){
     const a=j*PI*.5,dx=cos(a),dz=sin(a),r=radii[i];
     return [x+(dx-dz*t)*r*.81,heights[i]+.102*(1-i/5)*t*t,z+(dz+dx*t)*r*.81];
   }
   for(let j=0;j<4;j++)for(let i=0;i<5;i++)for(let t=0;t<4;t++){
      const l=t*.5-1,r=l+.5;
      quad(cap(j,i,l),cap(j,i,r),cap(j,i+1,r),cap(j,i+1,l),T.ashlar,i?warm:steel,0,standardUV,unit([cos(j*PI*.5)*.45,1,sin(j*PI*.5)*.45]));
   }
   turn(3.34,3.442,.279,.292,1.16);
   turn(3.433,3.62,.201,.274,.91);
   turn(3.61,3.735,.274,.177,1.1);
   turn(3.728,3.967,.177,.029,1.23);
 }
 function incense(x,y,z,s=1){
   const turn=(a,b,r,R,k=1)=>ring([x,y+s*a,z],[x,y+s*b,z],s*r,s*R,T.bronze,mul([.676,.731,.691],k),16,true);
   for(const dx of [-1,1])for(const dz of [-1,1])pole(x+dx*.326*s,y,z+dz*.317*s,.361*s,.095*s,T.bronze,ink,7);
   turn(.21,.39,.457,.602);turn(.39,.798,.602,.621);turn(.798,.889,.645,.67,1.24);
   turn(.886,1.085,.674,.559);turn(1.082,1.147,.559,.599,1.21);
   // Pierced drum and a domed cover with a small rim, like the one by
   // the moon terrace in the dated photo album (2002.007.0009.0070).
   turn(1.14,1.211,.584,.523,.866);turn(1.181,1.369,.472,.456,.503);
   const point=(t,r,l)=>[x+s*cos(t)*r,y+l*s,z+s*sin(t)*r];
   for(let j=0;j<20;j++){
     const p=j*TAU/20,a=point(p,.53,1.181),b=point(p,.527,1.375);
     ring(a,b,.032*s,.032*s,T.bronze,cloud,5);
     ring(a,point(p+PI/20,.531,1.316),.012*s,.012*s,T.flat,0xa38559,4);
     ring(b,point(p-PI/20,.531,1.228),.012*s,.012*s,T.flat,0x987846,4);
   }
   turn(1.342,1.387,.579,.603,1.17);turn(1.381,1.448,.573,.546,1.01);
   turn(1.447,1.596,.546,.392,.981);turn(1.59,1.661,.392,.191,1.04);
   turn(1.66,1.684,.196,.087,1.19);turn(1.68,1.766,.083,.146,.83);
   turn(1.764,1.836,.146,.05,1.13);
   for(let d of [-1,1]){
     const at=x+.65*d*s;
     ring([at-d*.14*s,y+.57*s,z],[at+.123*d*s,y+1.04*s,z],.062*s,.079*s,T.bronze,cloud,7);
     ring([at+.123*d*s,y+1.04*s,z],[at+.27*d*s,y+1.19*s,z],.079*s,.031*s,T.bronze,cloud,7,true);
   }
   shade(x,z,s*1.1,s*.91,.93);keep(x,z,1.496*s,1.203*s);
 }
 function bonsai(x,y,z,h=1.18){
   if(h>1.18){
      panel(x,y,z,h*1.03,h,T.bonsai,[.906,.93,.865]);
      panel(x,y,z,h*.808,h,T.bonsai,[.874,.911,.826],0,standardUV,1.48);
      shade(x,z,h*.613,h*.509,.73);keep(x,z,h*.624);return;
   }
   pot(x,y,z,h*.59,true);
   pole(x,y+h*.418,z,h*.45,.039*h,T.wood,umber,6);
   bush(x,z,h*.96,y+h*.583,T.fern);
   keep(x,z,.649*h);
 }
 function shrine(x,y,z,w,h){
   block(x,y,z-.21,w,h,.34,T.wood,umber);
   panel(x,y,z,w,h,T.altar,[1.23,1.11,.828]);
   for(let s of [-1,1]){
     let q=x+s*(w*.5-.135);
     pillar(q,z+.138,y,h,'red',.161,false);
     lightSpots.push({x:x+s*w*.254,y:y+h*.49,z:z+.022});
   }
   block(x,y,z+.66,w*.7,.942,.98,T.wood,crimson);
   panel(x,y+.094,z+1.154,w*.67,.74,T.lacquer,white,0,uvBox(0,.34,2,.661));
   block(x,y+.913,z+.64,w*.74,.102,1.19,T.wood,oxblood);
   for(let s of [-1,1]){
     pole(x+s*w*.204,y+1.004,z+.74,.401,.049,T.flat,0xcd2821,8);
     pole(x+s*w*.204,y+1.406,z+.74,.064,.026,T.flat,0xffda71,6);
     pot(x+s*w*.272,y+1.014,z+.41,.429,true);
   }
   keep(x,z+.5,w,2.18);
 }
 return {stone,keep,landing,staircases,pillar,brackets,beam,opening,gate,lowRail,toro,incense,bonsai,shrine,crimson,oxblood,umber,ink,steel,paper,cloud};
})();
