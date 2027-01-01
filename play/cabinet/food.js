'use strict';
(()=>{
 const {T,V,PI,tau,sin,cos,sqrt,abs,pow,exp,mix,clamp,smooth,random,group,mesh,material,patch,grain,line,oval,label,surface,lathe,pipe,loop,block,ellipsoid,cylinder,panel,stamp,texture,weave,register}=Atelier;

 // These dishes are interpretations. References for vessels, period recipes,
 // food advertisements and the dining room are catalogued separately.
 function rice(root,x,y,z,w,d,h,num,rand){
   const pal=[0xfcf1d5,0xebe4d5,0xe4d8c6,0xfdf5e2,0xe4d5b8];
   const grains=[],shell=material(0xd7c9ab,.75),grainMat=material(0xe8dac5,.52);
   function mound(a,q){
     const wave=1+.019*cos(a*4-q)+.021*sin(a*9+q)+.03*sin(a*2);
     const u=sin(q*PI*.5);
     return [x+w*sin(a)*u*wave,y+h*pow(Math.max(0,cos(q*PI*.5)),.87)+.092*sin(6*a)*u,z+d*cos(a)*u*wave];
   }
   surface(root,shell,54,14,(u,v)=>mound(u*tau,v),true);
   for(let i=0;i<num;i++){
     const a=i*2.39997+rand()*.073,q=Math.acos(1-(i+rand())/num)*2/PI;
     let [a1,b,c]=mound(a,q);
     const k=.75+.39*rand(),t=rand()*PI;
     const side=sin(q*.85),j=side*sin(a-t),l=side*cos(a-t);
     grains.push([a1,b+.048*rand(),c,k*.159,k*.134,k*(.289+.081*rand()),l,t,-j,pal[Math.floor(rand()*pal.length)]]);
   }
   stamp(root,new T.IcosahedronGeometry(1,0),grainMat,grains);
 }
 function ovalPlate(root){
   const raw=material(0xc9c9bf,.34,.68),rim=material(0xd5d9d7,.25,.79);
   const wall=[[0,.10],[7.97,.10],[9.53,.13],[10.36,.34],[11.18,1.19],[12.35,1.97],[12.96,2.12],[14.64,2.45],[15.71,2.58],
     [15.94,2.48],[16,2.63],[15.99,2.75],[15.89,2.9],[15.66,2.82],[14.67,2.69],[13.06,2.35],
     [12.46,2.2],[11.33,1.49],[10.21,.62],[9.67,.38],[9.43,.32],[0,.32]];
   lathe(root,raw,wall,132,(a,r,y)=>[r*sin(a),y,.741*r*cos(a)]);
   loop(root,rim,a=>[15.89*sin(a),2.798,11.78*cos(a)],.117,144);
   loop(root,rim,a=>[12.5*sin(a),2.2,9.262*cos(a)],.046,143);
 }
 function brine(root,x,y,z,rand){
   const g=group(root,x,y,z),palette=[0x97321b,0xb42617,0xcb3922,0xc32318,0xc43c29];
   const pieces=[];
   for(let i=0;i<58;i++){
     const a=rand()*tau,r=sqrt(rand());
     pieces.push([sin(a)*r*1.84,1.11*(1-r*r)+rand()*.54,cos(a)*1.19*r,.23,.162,.46+rand()*.21,rand()-.38,rand()*tau,rand()-.55,palette[i%5]]);
   }
   stamp(g,new T.DodecahedronGeometry(.92,0),material(0xffebdf,.27),pieces);
 }
 function spice(rand){
   const bumpMap=patch(384,384,(c,w,h)=>{
     c.fillStyle='#888';c.fillRect(0,0,w,h);
     for(let j=0;j<3550;j++)oval(c,w*rand(),h*rand(),rand()*3+.6,rand()*2+.41,'#50402072');
     grain(c,rand,47);
   },true);bumpMap.repeat.set(3,3);
   return {bumpMap,bumpScale:.069};
 }
 function chunk(){
   const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,n=g.attributes.normal;
   const signPow=(a,b)=>Math.sign(a)*pow(abs(a),b);
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.077*sin(6*x+2*z)*sin(y*6+z)-.054*cos(2*x-4*y+z);
     p.setXYZ(i,k*signPow(x,.73),k*signPow(y,.65),k*signPow(z,.61));
     const normal=new V(signPow(x,1.47)+.133*sin(y*4),signPow(y,1.68)+.171*cos(z*6),signPow(z,1.75)+.157*sin(x*9)).normalize();
     n.setXYZ(i,normal.x,normal.y,normal.z);
   }
   return g;
 }
 register('curry',root=>{
   const rand=random(51726);
   ovalPlate(root);
   const filling=group(root);
   const liquid=material(0x994d12,.338,0,spice(rand));
   const pool=group(filling);
   surface(pool,liquid,116,32,(u,v)=>{
     const a=tau*u,r=(11.84+.028*sin(9*a))*v,x=r*sin(a),z=r*.741*cos(a);
     return [x,1.784+.069*pow(v,16)+.064*v*sin(18*a+v*11)+.045*sin(x*2.2)*cos(z*1.74),z,x*.065,z*.086];
   },true);
   rice(filling,4.48,1.42,-1.14,5.92,5.4,3.68,985,rand);
   const meats=[0x7a3e17,0x834213,0x994611,0xdf6a18,0xc6641d,0xbf7419,0xdca03f,0xd98e29];
   const pieces=[],oil=[],chunks=[[-8,-2.48,0],[-5.48,-4.31,2],[-1.5,-4.97,4],[-6.9,.88,5],[-3.4,-.51,1],[-3.5,3.5,2],[-.13,2.14,3],[1.18,4.46,6],[-1.14,5.19,3],[-8.55,2.65,1],[-5.75,4.37,7],[-.4,-1.53,5],[-2.22,-2.67,5],[-4.77,1.51,0]];
   for(let i=0;i<chunks.length;i++){
     const [x,z,k]=chunks[i],scale=.8+rand()*.54;
     pieces.push([x,1.84+rand()*.34,z,(k<3?1.49:1.12)*scale,.674*scale,scale*.952,rand()*.72,rand()*4,rand()-.4,meats[k]]);
   }
   for(let j=0;j<152;j++){
     const a=rand()*tau,q=sqrt(rand())*10.8,x=sin(a)*q,z=cos(a)*q*.74;
     if(x>0&&z<2.9)continue;
     oil.push([x,1.796+rand()*.088,z,.13+rand()*.17,.049,.068+rand()*.19,0,rand()*PI,0,[0x964118,0x6b3219,0xb35815,0xbd732c][j%4]]);
   }
   stamp(filling,chunk(),material(0xffdea0,.238,0,spice(rand)),pieces);
   stamp(filling,new T.IcosahedronGeometry(1,0),material(0xfff1c9,.34),oil,false);
   brine(filling,6.52,1.94,4.69,rand);
   return {view:[.925,.265],alt:[1.22,-.02],snap:true,set(t){filling.visible=t<.5;}};
 });
 function gilded(root){
   // Diameter and double line after the gold-lined plate in the Taiwan Historica collection.
   const white=material(0xdcd8d0,.275),gold=material(0xba873b,.243,.63);
   lathe(root,white,[[0,.36],[4.62,.33],[4.94,.32],[5,.053],[5.26,.018],[5.37,.08],[5.44,.38],
     [6.11,.52],[6.92,.82],[7.8,1.22],[8.95,1.71],[9.126,1.78],[9.15,1.869],[9.018,1.91],
     [8.53,1.794],[8.07,1.57],[7.35,1.22],[6.53,.903],[5.8,.734],[5.29,.647],[4.1,.582],[0,.56]],112);
   for(const [r,y,b] of [[8.981,1.907,.065],[8.52,1.791,.023]])
     loop(root,gold,a=>[r*sin(a),y,r*cos(a)],b,112);
   // The catalogue records the inscription, but not its original lettering.
   const mark=patch(448,96,(c,w,h)=>label(c,'MADE IN JAPAN',w*.5,h*.51,44,'#3b594cbb','serif',600));
   panel(root,material(0xffffff,.64,0,{map:mark,transparent:true,depthWrite:false}),3.24,.7,0,.319,0,PI/2);
 }
 function cabbage(root,x,y,z,rand){
   const colours=[0xd6dda5,0xc9d98f,0xc3d683,0x9eaf63,0xcfc779,0xe7e5b4];
   const g=group(root,x,y,z);
   ellipsoid(g,material(0xabb977,.83),0,1.21,0,3.86,.88,2.17);
   const positions=[],rgb=[],index=[];
   for(let i=0;i<280;i++){
     const a=tau*rand(),d=(rand()-.5)*2.04,t=rand()*tau,arc=.77+rand()*.82;
     const color=new T.Color(colours[i%colours.length]);
     const l=(.46+.59*rand()),height=1.92+.93*rand(),s=rand()*3,wide=.057+rand()*.057;
     for(let k=0;k<=12;k++){
       const q=k/6-1,b=q*arc;
       const px=cos(a)*q*l*4.47+sin(a)*d*1.75+.29*sin(s+4*q),
         pz=sin(a)*q*l*2.68-cos(a)*d*1.139+.16*cos(q*6+t),
         py=height*(1-(px*px/22+pz*pz/7.44)*.674)+.17*sin(s+q*7)+.094*cos(q*16+t);
       const j=positions.length/3;
       for(const sign of [-1,1]){
         positions.push(px+sign*wide*sin(a),Math.max(.11,py)+sign*wide*cos(t+b),pz-sign*wide*cos(a));
         rgb.push(color.r,color.g,color.b);
       }
       if(k)index.push(j-2,j-1,j,j-1,j+1,j);
     }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(index);geo.computeVertexNormals();
   mesh(g,geo,material(0xfffff8,.8,0,{vertexColors:true}));
 }

 function cutlets(g,rand){
   const meat=material(0xeec49d,.79),brown=material(0x99400f,.65,0,spice(rand)),sauce=material(0x622311,.19);
   const crumbs=[],colours=[0x9f4714,0xcb7124,0xc57725,0xda8d2f,0x883312,0xbe5f18,0xeea947];
   const cuts=[[1.62,3.27],[1.87,4.48],[1.93,5.04],[1.91,4.79],[1.73,4.38],[1.63,3.41]];
   let last=-5.64;
   for(const [i,[w,d]]of cuts.entries()){
     const x=last+w*.5;last+=w+.113;
     const slice=group(g,x,1.81+.206*Math.cos(i*2.3),1.49+sin(i*1.47)*.23);
     slice.rotation.set((i%3-1)*.074,-.051*sin(i),i===0?.257:i===5?-.23:-.042);
     block(slice,brown,w,1.774,d,0,0,0,.32);
     block(slice,meat,w+.008,1.035,d-.601,0,0,0,.153);
     for(const sign of [-1,1])for(let j=0;j<52;j++){
       const xx=rand()*2-1,yy=rand()*2-1;
       const p=new V((w/2-.17)*xx,.724*yy,sign*(d*.5+.021-.151*xx*xx)).applyEuler(slice.rotation).add(slice.position);
       crumbs.push([...p.toArray(),.117,.097,.099+rand()*.12,rand(),rand(),rand(),colours[j%7]]);
     }
     for(let j=0;j<241;j++){
       const xx=rand()*2-1,zz=rand()*2-1;
       const p=new V(xx*(w/2-.033),.908+rand()*.095-.128*(xx**8+zz**12),zz*(d*.5-.075)).applyEuler(slice.rotation).add(slice.position);
       crumbs.push([...p.toArray(),.053+rand()*.11,.085+rand()*.07,.056+rand()*.145,rand()*PI,rand()*PI,rand()*PI,colours[j%7]]);
     }
     for(let j=0;j<2;j++){
       const a=Array.from({length:17},(_,k)=>{
         const u=k/16-.5;
         return [u*(w-.11),1.073-.216*pow(abs(u)*2,5)+.018*sin(k*4),.19-.68*j+.223*cos((x+u*w)*2.5)+.17*sin(x)-sin(i*1.47)*.23];
       });
       pipe(slice,sauce,a,.095+.059*rand(),false,21);
     }
   }
   stamp(g,new T.IcosahedronGeometry(1,0),material(0xfff6dd,.67),crumbs);
 }
 register('lunch',root=>{
   const rand=random(6700),plate=group(root,-5.84,0,-1.37);
   const meat=group(plate);
   gilded(plate);cabbage(meat,-.43,1.073,-2.714,rand);cutlets(meat,rand);
   const bowl=group(root,8.34,.04,2.54),glaze=material(0xe8e9dc,.26);
   lathe(bowl,glaze,[[0,.36],[1.78,.26],[1.86,.03],[2.12,.02],[2.19,.77],[2.94,.95],[3.69,1.51],[4.28,2.24],[4.84,3],[5.27,4],[5.46,4.77],[5.46,4.94],[5.37,5],[5.23,4.94],[5,4.08],[4.74,3.54],[4.2,2.5],[2.5,1.22],[0,1.16]]);
   const indigo=material(0x285687,.25);
   for(const [r,y,d]of [[5.413,4.52,.048],[5.346,4.27,.036],[4.11,2.015,.041],[2.18,.65,.046]])loop(bowl,indigo,a=>[r*cos(a),y,r*sin(a)],d);
   rice(bowl,0,4.1,0,4.98,4.98,2.02,690,rand);
   return {view:[.69,.27],alt:[1.27,-.08],snap:true,set(t){bowl.visible=meat.visible=t<.5;},
     frame:()=>bowl.visible?root:plate};
 });
})();
