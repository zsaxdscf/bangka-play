'use strict';
(()=>{
 const {T,V,PI,tau,sin,cos,sqrt,abs,pow,exp,mix,clamp,smooth,random,group,mesh,material,patch,grain,line,oval,label,surface,lathe,pipe,loop,block,ellipsoid,cylinder,panel,stamp,texture,weave,register}=Atelier;

 // Low lace-up silhouette in the Asahi advertisement, with the men’s oxfords
 // M.76.170.29a–b and the NMTH Lin leather shoes as construction references.
 register('shoes',root=>{
   const rand=random(309);
   const pores=patch(256,256,(c,w,h)=>{
     c.fillStyle='#8f8f8f';c.fillRect(0,0,w,h);grain(c,rand,56);
     for(let j=0;j<870;j++)oval(c,w*rand(),h*rand(),1+rand(),.7,'#3b3b3b85',rand()*2);
   },true);pores.repeat.set(6,18);
   const leather=material(0x19191d,.347,.14,{bumpMap:pores,bumpScale:.006});
   const inner=material(0x75452c,.87),welt=material(0x231b19,.56),sole=material(0x402f24,.82),thread=material(0x56483a,.66);
   const waxed=material(0x1f1e20,.82),dark=material(0x0d0b0b,.64),ring=material(0x524638,.51,.32);
   const table=[
     [0,.08,2.75,9.05],[.013,1.74,2.78,9.42],[.038,2.66,2.81,9.351],[.082,3.24,2.84,9.214],
     [.16,3.46,2.87,9.04],[.27,3.3,2.77,8.38],[.34,3.18,2.44,8.46],[.39,3.26,2,8.35],
     [.49,3.78,1.24,6.71],[.59,4.27,.77,5.13],[.69,4.69,.7,4.18],[.79,4.56,.71,3.614],
     [.875,3.96,.84,3.39],[.935,3.1,1.06,3.06],[.979,1.99,1.31,2.71],[.996,.89,1.57,2.22],[1,.026,1.73,1.77]];
   function shape(t){
     let i=0;while(i<table.length-2&&t>table[i+1][0])i++;
     const p=table[i-1]||table[i],a=table[i],b=table[i+1],q=table[i+2]||b,k=(t-a[0])/(b[0]-a[0]);
     const v=j=>{
       const l=(b[j]-p[j])*(b[0]-a[0])/(b[0]-p[0]),r=(q[j]-a[j])*(b[0]-a[0])/(q[0]-a[0]);
       return mix(a[j],b[j],smooth(k))+k*(1-k)*(l*(1-k)-r*k);
     };
     return [v(1),v(2),v(3),-13.5+t*27,.35*sin(PI*t)-.53*exp(-(((t-.87)/.19)**2))];
   }
   const shoes=[];
   for(const sign of [-1,1]){
     const shoe=group(root);shoes.push(shoe);
     const flare=t=>t<=.029||t>=.354?0:(.87-.52*t)*pow(sin(PI*(t-.029)/.325),.58);
     function upper(t,a,s,dy=0){
       const [w,b,h,z,x]=shape(t),k=sin(a);
       const crease=.091*sin(136*t+7*k*k+sign*2.3*s*k)*exp(-(((t-.716)/.066)**2));
       const y=mix(h,b,pow(k,2.27)*.56+.44*(1-pow(cos(a),.61)))+crease*.93*(1-k*k);
       return [x+s*w*k*(1-.15*cos(a)*(.98-.56*t)),y+dy,z];
     }
     const row=(t,s)=>upper(t,flare(t),s);
     for(const s of [-1,1]){
       surface(shoe,leather,22,106,(u,t)=>upper(t,mix(flare(t),PI*.5,u),s));
       surface(shoe,inner,44,15,(u,v)=>{
         const t=.029+u*.325,[x,y,z]=row(t,s);
         return [x*(1-.091*v),mix(y,shape(t)[1]+.138,v),z];
       });
       pipe(shoe,welt,Array.from({length:54},(_,j)=>row(.029+j*.325/53,s)),.099,false,66);
       const cap=Array.from({length:39},(_,j)=>{
         const f=j/38,t=.32+f*.309;
         const a=(1-f**2.1)*.63+.19;
         const pt=upper(t,a,s,.054);pt[0]+=.031*s;return pt;
       });
       pipe(shoe,dark,cap,.046);pipe(shoe,thread,cap.map(([x,y,z])=>[x+.019*s,y-.022,z-.136]),.028);
       const vamp=Array.from({length:35},(_,j)=>upper(.633-.076*(j/34)**1.6,PI*.492*j/34,s,.024));
       pipe(shoe,welt,vamp,.043);
       const solePt=(t,v,extra=0)=>{
         const [w,b,,z,x]=shape(t);
         return [x+s*w*(1.003+.035*v)+s*extra,b-v*.702*(1-.41*t),z];
       };
       surface(shoe,welt,110,5,(u,v)=>solePt(u,v));
       for(const [v,mat,r] of [[.03,welt,.106],[.225,thread,.026],[.94,dark,.069]]){
         pipe(shoe,mat,Array.from({length:128},(_,j)=>solePt(j/127,v,.004)),r,false,130,5);
       }
       surface(shoe,welt,45,4,(u,v)=>{
         const [x,y,z]=solePt(.009+u*.239,.96);
         return [mix(x,x*.91,v),mix(y,.07,v),z+.11*v];
       });
       surface(shoe,dark,45,3,(u,v)=>{
         const [x,,z]=solePt(.009+u*.239,.98);return [x*(.92+v*.02),.05+v*.274,z+.11];});
     }
     for(const [i,mat] of [inner,sole,dark].entries()){
       surface(shoe,mat,13,78,(u,v)=>{
         const [w,b,,z,x]=shape(i===2?.009+v*.239:v);
         const dx=(u*2-1);
         return [x+dx*w*[.928,1.038,.954][i],i===0?b+.19+.32*dx**4:i===1?b-.697*(1-.41*v):.051,z+(i===2?.11:0)];
       });
     }
     for(const t of [.009,.248]){
       const [w,b,,z,x]=shape(t);
       block(shoe,welt,w*1.95,b-.695,.23,x,b*.5-.332,z+.095,.041);
     }
     const seam=[];
     for(let j=0;j<5;j++){
       const t=.385+.053*j;
       const [w,,h,z,x]=shape(t),r=.921+.093*cos(j);
       seam.push([x,h+.027,z]);
       const both=[];
       for(const s of [-1,1]){
         const pt=upper(t,Math.asin(r/(w*.9)),s,.063);
         const g=group(shoe,...pt);g.rotation.x=.467;g.rotation.z=-s*.32;
         cylinder(g,ring,.184,.074,0,0,0,20);
         cylinder(g,dark,.128,.09,0,0,0,18);
         both.push(pt);
       }
       pipe(shoe,waxed,[both[0],[x-.54,h+.109,z-.058],[x+.04,h+.156,z+.012],[x+.45,h+.12,z+.059],both[1]],.132,false,17,7);
     }
     pipe(shoe,dark,seam,.056);
     const bow=group(shoe,.07,8.62,-3.67);
     for(const s of [-1,1]){
       pipe(bow,waxed,[[0,0,0],[s*1.33,.64,-.58],[s*2.83,1.06,-1.05],[s*3.72,.64,-.22],[s*3.27,.36,.28],[s*2.14,.37,.17],[0,.05,.06]],.118,false,28);
       pipe(bow,waxed,[[0,.018,.012],[s*.98,.29,.71],[s*2.94,-.13,1.42],[s*3.71,-1.28,2.16]],.113);
     }
     ellipsoid(bow,waxed,0,.18,0,.36,.29,.448);
   }
   return {view:[.467,-.87],alt:[.19,-1.39],set(t){
      shoes[0].position.set(-5.38,0,-1.5*t);shoes[0].rotation.y=-.089;
      shoes[1].position.set(5.38+.97*t+7.5*sin(t*PI),0,1.43*t);shoes[1].rotation.y=.089+3.065*t;
   }};
 });
})();
