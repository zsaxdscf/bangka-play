'use strict';
(()=>{
 const {T,V,PI,tau,sin,cos,sqrt,abs,pow,exp,mix,clamp,smooth,random,group,mesh,material,patch,grain,line,oval,label,surface,lathe,pipe,loop,block,ellipsoid,cylinder,panel,stamp,texture,weave,register}=Atelier;

 // Seikosha table clock, NMTH 2001.001.0440. Preserve the actual dial:
 // although the catalogue prose says Roman numerals, the scans show Arabic.
 register('watch',async root=>{
   const plate=i=>{
     const path='art/cabinet/watch-'+i+'.webp';
     return texture(typeof imageBank!=='undefined'&&imageBank[path]||path);
   };
   const [photo,rear,edge]=await Promise.all([plate(1),plate(4),plate(5)]);
   const rand=random(391);
   const patina=patch(512,512,(c,w,h)=>{
     c.fillStyle='#8a8476';c.fillRect(0,0,w,h);
     for(let j=0;j<9500;j++){
       const r=rand()**3*7+.22;oval(c,w*rand(),h*rand(),r,r*.75,j%3?'#524a3954':'#9ab8a785',rand()*PI);
     }
     grain(c,rand,48);
   });
   const pewter=material(0xdad7d0,.57,.52,{map:patina}),raised=material(0xbcb5a4,.43,.58),deep=material(0x5a5143,.58,.51);
   const bronze=material(0x957259,.54,.53),alloy=material(0xcda978,.46,.5),iron=material(0x413d39,.59,.3);
   const face=material(0xeeeae0,.5,.15,{map:photo});
   const read=(a,y)=>[.537+a*.0386,.570+(y-7.25)*.058];
   const side=new T.CatmullRomCurve3([[4.57,2.12],[4.99,3.23],[5.33,5.7],[5.22,7.73],[4.71,9.58],[3.68,11.37],[2.32,12.67],[1.04,13.55],[.001,14.02]].map(([x,y])=>new V(x,y,0)));
   const half=side.getSpacedPoints(52);
   const contour=half.map(p=>[p.x,p.y]).concat(half.slice(0,-1).reverse().map(p=>[-p.x,p.y]));
   const sh=new T.Shape(contour.map(([x,y])=>new T.Vector2(x,y)));
   sh.closePath();
   mesh(root,new T.ExtrudeGeometry(sh,{depth:4.25,bevelThickness:.075,bevelSize:.089,bevelSegments:2}),pewter,0,0,-2.12);
   surface(root,face,40,52,(u,v,i,j)=>{
     const {x,y}=half[j],a=(2*u-1)*x;
     return [a,y,2.212,...read(a,y)];
   });
   // The rear plate is photographed head-on. Only use its area inside
   // the metal case, preserving the patina around the winding mechanism.
   const tarnish=map=>material(0xffffff,.47,.21,{map,emissive:0xb9ad98,emissiveMap:map});
   const shell=tarnish(rear),flank=tarnish(edge);
   surface(root,shell,24,52,(u,v,i,j)=>{
     const {x,y}=half[j],a=(2*u-1)*x;
     return [a,y,-2.207,.497-a*.033,.604+(y-7.2)*.0494];
   });
   const border=contour.map(([x,y])=>[x,y,2.22]);
   for(const z of [2.23,-2.17])pipe(root,raised,border.map(([x,y])=>[x,y,z]),.072,false,104,7);
   for(const s of [-1,1]){
     const points=half.slice(2,-5).map(({x,y})=>[s*(x-.475),y,2.222]);
     points.push([-s*.58,13.11,2.222]);pipe(root,raised,points,.047,false,62);
   }
   // A continuous band of herringbone with the photographed central relief.
   for(const s of [-1,1]){
     surface(root,flank,10,52,(u,v,i,j)=>{
       const a=half[j],b=half[Math.max(j-1,0)],c=half[Math.min(j+1,52)];
       const d=.098/Math.max(.001,Math.hypot(c.y-b.y,c.x-b.x)),z=4.22*(u-.5);
       return [s*(a.x+d*(c.y-b.y)),a.y-d*(c.x-b.x),z,.504+.070*(u-.5)*2,.333+.549*v];
     });
     for(const z of [-1.45,1.45])pipe(root,raised,half.map(({x,y})=>[s*(x+.112),y,z]),.037,false,65,5);
   }
   const front=group(root,0,7.25,2.214);
   front.rotation.x=PI/2;
   const circle=(parent,r,h,y,m,steps=92)=>cylinder(parent,m,r,h,0,y,0,steps);
   lathe(front,deep,[[3.18,.1],[3.22,.38],[3.42,.56],[3.73,.55],[3.82,.43],[3.9,.14],[4.02,.08],[4.04,0]],112);
   for(const [r,y,t,mat]of [[4,.108,.091,raised],[3.85,.3,.08,pewter],[3.62,.538,.08,bronze],[3.32,.5,.08,alloy]])
     loop(front,mat,a=>[r*cos(a),y,r*sin(a)],t,112);
   const clockFace=material(0xffffff,.65,.04,{map:photo});
   lathe(front,clockFace,[[0,.379],[3.29,.379]],112,(a,r,h)=>{
     const x=r*sin(a),z=r*cos(a);
     return [x,h,z,.537+x*.0382,.571-z*.0574];
   });
   circle(front,.113,.13,.49,bronze,32);
   const glass=material(0xd8eeef,.19,.09,{transparent:true,opacity:.075,depthWrite:false,side:T.FrontSide});
   lathe(front,glass,[[3.37,.445],[2.86,.568],[2,.624],[1,.66],[0,.68]]);
   // Two winding apertures and an adjustment key, as seen in the rear view.
   const back=group(root,0,7.2,-2.21);back.rotation.x=-PI/2;
   circle(back,4.12,.46,.19,bronze);
   lathe(back,shell,[[4.1,.421],[3.57,.469],[3.29,.406],[3.23,.439],[2.756,.45],[2.7,.467],[0,.467]],102,(a,r,y)=>{
     const x=r*sin(a),z=r*cos(a);return [x,y,z,.497-x*.035,.604+z*.0527];
   });
   for(const [r,y,t,m]of [[4.06,.405,.081,bronze],[3.32,.442,.047,iron],[2.74,.456,.036,bronze]])
     loop(back,m,a=>[r*cos(a),y,r*sin(a)],t,96);
   for(const [x,z,r]of [[-1.42,.16,.272],[1.29,.19,.271],[0,-.071,.219],[.06,1.58,.34]]){
     cylinder(back,iron,r,.044,x,.481,z,24);
     loop(back,bronze,a=>[x+r*cos(a),.507,z+r*sin(a)],.034,26);
     if(r>.25)cylinder(back,bronze,r*.39,.245,x,.567,z,8);
   }
   cylinder(back,iron,.21,.73,.08,.82,1.58,16);
   cylinder(back,deep,.335,.272,.08,1.132,1.58,18);
   for(const [x,z,a]of [[2.63,1.91,.8],[-2.98,1.30,-.15],[.37,-3.13,.3]]){
     cylinder(back,iron,.148,.117,x,.492,z,20);
     block(back,raised,.239,.031,.031,x,.56,z).rotation.y=a;
   }
   // Plinth with a stepped foot and scalloped apron.
   block(root,deep,9.16,.48,4.75,0,1.911,0,.13);
   block(root,raised,10.17,.177,5.15,0,1.715,0,.081);
   block(root,pewter,10.82,.55,5.78,0,1.364,0,.143);
   block(root,raised,11.11,.185,5.92,0,1.064,0,.06);
   for(const s of [-1,1]){
     surface(root,pewter,62,8,(u,v)=>{
       const x=u*2-1,y=.28*(1-abs(sin(3*PI*x/2)))**3;
       return [x*(5.855-.38*v),mix(y,1.08,v),s*(3.3-.418*v)];
     });
     block(root,deep,11.38,.97,.12,0,.546,s*2.884,.045);
     block(root,pewter,.48,1.05,6.45,5.51*s,.55,0,.08).rotation.z=s*.21;
   }
   block(root,pewter,10.87,.31,5.84,0,.65,0,.11);
   block(root,raised,9.72,.12,.14,0,3.10,2.26,.04);
   return {view:[.23,-.51]};
 });
})();
