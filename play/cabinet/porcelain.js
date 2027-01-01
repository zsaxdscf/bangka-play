'use strict';
(()=>{
 const {T,V,PI,tau,sin,cos,sqrt,abs,pow,exp,mix,clamp,smooth,random,group,mesh,material,patch,grain,line,oval,label,surface,lathe,pipe,loop,block,ellipsoid,cylinder,panel,stamp,texture,weave,register}=Atelier;

 const photo=k=>{
   const path='art/cabinet/'+k+'.webp';
   return texture(typeof imageBank!=='undefined'&&imageBank[path]||path);
 };
 const porcelain=()=>material(0xf0ede5,.247,.03);
 const brass=()=>material(0xb67736,.3,.61);
 function slip(){
   const map=patch(1776,330,(c,w,h)=>{
     const r=random(38);
     c.fillStyle='#efeee4';c.fillRect(0,0,w,h);
     for(const [y,t]of [[44,12],[75,9],[215,9],[243,10]]){
       const pts=Array.from({length:125},(_,i)=>[i*w/124,y+sin(tau*i/62)*3+r()*1.2]);
       line(c,pts,'#5379a1',t);
       line(c,pts,'#1939778b',t*.6);
     }
     for(let i=0;i<9;i++){
       const a=i*w/9;
       for(const s of [-1,1]){
         const pts=Array.from({length:10},(_,j)=>[a+75*s*(2*j/9-1)+r()*2,57+j*22+2*r()]);
         for(const off of [0,w]){
           const p=pts.map(([x,y])=>[x+off,y]);line(c,p,'#173675a5',16);
           line(c,p.map(([x,y])=>[x+r()*4,y]),'#1037759b',8);
         }
       }
     }
     grain(c,r,8);
   });
   return material(0xfbfdfd,.245,.025,{map});
 }
 register('bowl',async root=>{
   // The inside is UV projected from plate 2 of 2003.006.0248 (Public Domain Mark).
   const outside=slip(),inside=material(0xffffff,.32,.02,{map:await photo('bowl-2')});
   const white=porcelain(),raw=material(0xc6ae82,.82);
   lathe(root,white,[[.01,.35],[1.3,.32],[2.31,.27],[2.49,.23],[2.58,.06],[2.92,.06],[2.95,.25],[2.91,.57],[3.02,.92],[3.22,1.04]]);
   lathe(root,raw,[[2.54,.07],[2.56,.022],[2.84,.016],[2.93,.074],[2.94,.14]]);
   lathe(root,outside,[[3.2,1.03,0],[3.73,1.22,.06],[4.34,1.49,.15],[4.96,1.84,.24],
     [5.53,2.29,.34],[6.04,2.87,.46],[6.49,3.52,.59],[6.87,4.25,.72],[7.13,4.92,.85],[7.34,5.5,.94],[7.4,5.79,1]]);
   lathe(root,white,[[7.4,5.79],[7.406,5.91],[7.351,5.99],[7.24,6.02],[7.14,5.95],[7.1,5.81]]);
   lathe(root,inside,[[7.1,5.82],[6.9,5.09],[6.61,4.3],[6.25,3.59],[5.87,3.00],[5.21,2.38],[4.4,1.87],[3.45,1.55],[2.46,1.4],[1.2,1.36],[0,1.35]],112,(a,r,y)=>{
     const x=r*sin(a),z=r*cos(a);
     return [x,y,z,.498+.24*x/7.1,.498-.348*z/7.1];
   });
   return {view:[.59,-.35]};
 });
 // A painted chrysanthemum border reconstructed around the curved cup body.
 function blossoms(){
   return patch(1728,466,(c,w,h)=>{
     const r=random(3217),brown='#49231b';
     c.fillStyle='#e6cab0';c.fillRect(0,0,w,h);
     for(let i=0;i<w;i+=14)for(let j=0;j<h;j+=15)oval(c,i+7*(j%2),j,1+r(),1.7,'#84492d');
     function chrysanthemum(x,y,rad,color,n=16){
       c.save();c.translate(x,y);c.scale(rad,rad);
       for(let ring=0;ring<2;ring++){
         for(let k=0;k<n;k++){
           c.rotate(tau/n);
           const col=ring===0?color[0]:color[1];
           oval(c,0,-.59,.185,.448,col,0);
           oval(c,0,-.59,.185,.448,brown,0,.027);
           line(c,[[0,-.45],[.032,-.92]],'#ffdfaf',.019);
         }
         c.scale(.65,.65);c.rotate(.093);
       }
       oval(c,0,0,.88,.88,'#bc5734');
       for(let i=0;i<24;i++)oval(c,.78*sin(i),.78*cos(i),.073,.073,'#f4c55c');
       c.restore();
     }
     const colors=[['#d55277','#ee7892'],['#f4e2cd','#d2c8cd'],['#cd6736','#9ec4ce'],['#aac9b7','#eff5c7']];
     for(let i=0;i<8;i++){
       const x=i*216+108,y=(i%2)*60;
       chrysanthemum(x,185-y,i%2?74:110,colors[i%3]);
       chrysanthemum(x,338+y,i%2?78:49,colors[(i+3)%4],i%2?15:7);
       for(const s of [-1,1])for(const j of [0,1]){
         c.save();c.translate(x+(95-18*j)*s,108+j*247);c.rotate(i*.7+j);
         c.strokeStyle=brown;c.lineWidth=11;c.beginPath();c.arc(0,0,33,.1,4.5);c.stroke();
         oval(c,-32,-16,14,28,brown,.7);oval(c,-32,-16,8,20,'#84552b',.7);c.restore();
       }
     }
     grain(c,r,20);
   });
 }
 register('cup',async root=>{
   const white=porcelain(),gold=brass(),crimson=material(0x9b3626,.35,.22);
   const bloom=material(0xf8f4ea,.29,.04,{map:blossoms()});
   const rim=(a,r,y)=>{
     const f=r>4.5?pow((r-4.5)/1.75,1.3):0;
     const t=r-.077*f*(1+cos(12*a));return [sin(a)*t,y-f*.052*cos(12*a),cos(a)*t];
   };
   const saucer=group(root);
   const face=material(0xffffff,.36,.09,{map:await photo('cup-3')});
   lathe(saucer,white,[[0,.35],[2.61,.35],[3.1,.32],[3.17,.065],[3.3,.025],[3.45,.044],[3.54,.33],[3.8,.46],[4.46,.67],[5.07,1.00],[5.71,1.47],[6.02,1.84],[6.23,2.13]],128,rim);
   lathe(saucer,gold,[[6.18,2.03],[6.25,2.15],[6.21,2.22],[6.09,2.19],[5.99,2.09]],128,rim);
   lathe(saucer,face,[[6.09,2.195],[5.89,1.96],[5.32,1.51],[4.79,1.19],[4.43,1.01],[3.76,.827],[3.35,.83],[2.51,.77],[1.4,.747],[0,.742]],128,(a,r,y)=>{
     const [x,v,z]=rim(a,r,y);return [x,v,z,.504+.344*x/6.08,.544-.232*z/6.08];
   });
   cylinder(saucer,crimson,.33,.023,0,.338,0);
   const mug=group(root,0,.78,0),base=brass();
   const petals=(a,r,y)=>{
     const s=smooth((y-4.11)/2),q=r-(1+cos(10*a))*.035*s;return [sin(a)*q,y-.032*s*cos(10*a),cos(a)*q];
   };
   lathe(mug,gold,[[0,.11],[1.01,.1],[1.46,.02],[1.74,.02],[1.82,.1],[1.78,.26],[1.67,.43],[1.57,.59],[1.62,.76],[1.78,.89]]);
   for(const [r,y]of [[1.76,.13],[1.65,.57]])loop(mug,crimson,a=>[r*sin(a),y,r*cos(a)],.044,72);
   lathe(mug,bloom,[[1.68,.806,0],[2.04,1.1,.1],[2.47,1.62,.21],[2.77,2.19,.335],[3.04,2.97,.49],[3.21,3.76,.64],[3.32,4.65,.8],[3.38,5.48,1]],112,petals);
   lathe(mug,gold,[[2.93,2.52],[2.99,2.65],[3.154,3.24],[3.12,3.26]],112);
   lathe(mug,base,[[3.36,5.26],[3.402,5.31],[3.42,5.99],[3.37,6.095],[3.25,6.105],[3.21,6.055]],112,petals);
   lathe(mug,white,[[3.227,6.06],[3.18,5.60],[3.12,4.69],[2.98,3.72],[2.8,2.98],[2.51,2.17],[2.0,1.55],[1.36,1.18],[.66,1.091],[0,1.076]],112,petals);
   for(const [r,y] of [[3.407,5.33],[3.34,6.08]])loop(mug,crimson,a=>petals(a,r,y),.039,128);
   const handle=[[3.28,5.29,0],[3.67,5.97,0],[4.5,6.01,0],[5.03,5.45,0],[4.88,4.44,0],[4.06,3.5,0],[2.91,2.63,0]];
   pipe(mug,gold,handle,.18,false,54,14);
   for(const s of [-1,1])pipe(mug,crimson,handle.map(([x,y])=>[x,y,s*.153]),.041,false,51,6);
   cylinder(mug,crimson,.98,.068,0,.09,0);
   for(let j=0;j<32;j++){
     const a=tau*j/32;
     const o=ellipsoid(mug,base,.8*sin(a),.051,.8*cos(a),.037,.013,.11,8);o.rotation.y=a;
   }
   cylinder(mug,gold,.56,.071,0,.05,0);
   return {view:[.54,-.53],alt:[.86,-.11],
     set(t){mug.position.set(10.07*t,.78+t*1.37,.16*t);},
     choose(part){mug.visible=part!=='saucer';saucer.visible=part!=='mug';},
     frame:()=>!saucer.visible?mug:!mug.visible?saucer:root};
 });
})();
