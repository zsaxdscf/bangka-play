'use strict';
(()=>{
 const {T,V,PI,tau,sin,cos,sqrt,abs,pow,exp,mix,clamp,smooth,random,group,mesh,material,patch,grain,line,oval,label,surface,lathe,pipe,loop,block,ellipsoid,cylinder,panel,stamp,texture,weave,register}=Atelier;

 register('game',async root=>{
   const tex=await texture(Kiku.uri('board'));
   const face=material(0xe2d4c3,.92,0,{map:tex});
   const raw=patch(784,512,(c,w,h)=>{
     c.fillStyle='#cfb890';c.fillRect(0,0,w,h);
     const r=random(63);grain(c,r,25);
     for(let j=0;j<800;j++){
       const a=w*r(),b=h*r();line(c,[[a,b],[a+7*r(),b+3*r()]],j%2?'#a5866345':'#ffe9b654',r()*.84);
     }
   });
   const back=material(0xf6ebdb,.97,0,{map:raw});
   const coord=(u,v,k=0)=>{
     const x=2*u-1,z=2*v-1;
     const crease=.09*cos(u*8*PI)+.21*(1-abs(sin(4*u*PI)))**7;
     const y=.18+crease+.072*sin(v*9+u*14)+.044*cos(u*33+v*11)+.16*cos(v*9)*sin(u*3)+
       pow(abs(x),12)*(.53+.31*sin(v*9))+.19*z*z+2*pow(1-u,5)*pow(v,6)+.52*pow(v,14)+.056*cos(45*v+u);
     return [x*12.1,y-.045*k,z*8.29,.012+u*.974,.979-v*.906];
   };
   surface(root,face,118,75,(u,v)=>coord(u,v,0));
   surface(root,back,118,75,(u,v)=>coord(u,v,1));
   for(const edge of [0,1])for(const side of [0,1]){
     surface(root,back,96,1,(u,v)=>side?coord(edge,u,v):coord(u,edge,v));
   }
   // Game pieces belong to the children in the story and are removable.
   const props=group(root);
   for(const [i,[u,v,col]]of [[.754,.845,0x624333],[.921,.72,0x2f5049]].entries()){
     const [x,y,z]=coord(u,v),b=group(props,x,y+.026,z),resin=material(col,.4);
     b.rotation.x=(i-.5)*.22;b.rotation.z=(i-.5)*.17;
     lathe(b,resin,[[0,.027],[.51,.026],[.67,.055],[.716,.12],[.677,.22],[.59,.256],[.52,.19],[.46,.12],[0,.12]],40);
     const hole=material(0x1f1715,.89);
     for(let j=0;j<4;j++){
       const a=PI*(j*.5+.25);cylinder(b,hole,.083,.015,.24*cos(a),.125,.24*sin(a),12);
     }
   }
   const die=group(props,-7.89,1.13,4.83);
   die.rotation.y=-.53;die.rotation.x=-.076;
   block(die,material(0xe6d5af,.5),1.55,1.55,1.55,0,0,0,.174);
   const red=material(0xaf231a),black=material(0x301e16);
   const pips=[[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[-1,1],[1,-1],[1,1]]];
   pips.push([...pips[3],[0,0]],[...pips[3],[-1,0],[1,0]]);
   const turns=[[-PI/2,0],[0,0],[0,PI/2],[0,-PI/2],[0,PI],[PI/2,0]];
   for(const [i,pts]of pips.entries()){
     const f=group(die);f.rotation.set(...turns[i],0);
     for(const [x,y]of pts)ellipsoid(f,i?black:red,x*.373,y*.373,.776,i?.103:.19,i?.103:.19,.015,14);
   }
   return {view:[.933,-.19],alt:[1.52,0],set(t){props.visible=t<.9;props.position.y=1.45*t;props.scale.y=1-t*.25;}};
 });
})();
