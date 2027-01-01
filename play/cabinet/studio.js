'use strict';
// Geometry and lighting shared by the individual object studies. Model units are
// local to each study. They are normalised as a group, never on individual axes.
const Atelier=(()=>{
 const T=window.THREE, V=T.Vector3,PI=Math.PI,tau=PI*2,{sin,cos,sqrt,abs,pow,exp}=Math;
 const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
 const smooth=t=>(t=clamp(t),t*t*(3-2*t));
 const random=seed=>()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const studies=new Map(),register=(name,fn)=>studies.set(name,fn);
 function group(parent,x=0,y=0,z=0){
   const o=new T.Group();if(parent)parent.add(o);o.position.set(x,y,z);return o;
 }
 const material=(color,roughness=.65,metalness=0,extra={})=>new T.MeshStandardMaterial({
   color,roughness,metalness,side:T.DoubleSide,...extra
 });
 function mesh(parent,geo,mat,x=0,y=0,z=0){
   const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;
   parent.add(o);return o;
 }
 function patch(w,h,draw,bump=false){
   const c=document.createElement('canvas');c.width=w;c.height=h;
   draw(c.getContext('2d'),w,h);
   const tex=new T.CanvasTexture(c);
   if(!bump)tex.colorSpace=T.SRGBColorSpace;
   tex.anisotropy=4;tex.wrapS=tex.wrapT=T.RepeatWrapping;
   return tex;
 }
 function grain(c,rand,strength=12,step=1){
   const {width:w,height:h}=c.canvas,d=c.getImageData(0,0,w,h);
   for(let i=0;i<d.data.length;i+=4*step){
     const t=(rand()+rand()-1)*strength;
     d.data[i]+=t;d.data[i+1]+=t;d.data[i+2]+=t;
   }
   c.putImageData(d,0,0);
 }
 function label(c,s,x,y,size,color='#302523',font='serif',weight=700,alignment='center'){
   c.fillStyle=color;c.textBaseline='middle';c.textAlign=alignment;
   c.font=weight+' '+size+'px '+font;c.fillText(s,x,y);
 }
 function line(c,pts,col,w=1,fill=false){
   c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.lineJoin='round';c.lineCap='round';
   if(fill){c.closePath();c.fillStyle=col;c.fill();}else{c.strokeStyle=col;c.lineWidth=w;c.stroke();}
 }
 function oval(c,x,y,r,s,color,a=0,w=0){
   c.beginPath();c.ellipse(x,y,r,s,a,0,tau);
   if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke();}else{c.fillStyle=color;c.fill();}
 }
 // Generated two-sided surfaces, including rolled rims and full hollow interiors.
 // The first axis advances around the object, the second along its profile.
 function surface(parent,mat,n,m,point,wrap=false){
   const g=new T.BufferGeometry(),p=[],uv=[],ix=[],stride=n+1;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     const u=i/n,v=j/m,pt=point(u,v,i,j);
     p.push(pt[0],pt[1],pt[2]);uv.push(pt[3]??u,pt[4]??(1-v));
     if(j<m&&i<n){
       const a=j*stride+i,b=a+1,d=a+stride;
       ix.push(a,b,d,d,b,d+1);
     }
   }
   g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.computeVertexNormals();
   if(wrap){
     const norm=g.attributes.normal,a=new V(),b=new V();
     for(let j=0;j<=m;j++){
       const i=j*stride;a.fromBufferAttribute(norm,i);b.fromBufferAttribute(norm,i+n);
       a.add(b).normalize();norm.setXYZ(i,a.x,a.y,a.z);norm.setXYZ(i+n,a.x,a.y,a.z);
     }
   }
   return mesh(parent,g,mat);
 }
 function lathe(parent,mat,profile,n=96,shape=null){
   return surface(parent,mat,n,profile.length-1,(u,v,i,j)=>{
     const [r,y,t]=profile[j],a=u*tau;
     const pt=shape?shape(a,r,y,j,v):[r*sin(a),y,r*cos(a)];
     return [pt[0],pt[1],pt[2],pt[3]??u,pt[4]??t??v];
   },true);
 }
 function pipe(parent,mat,pts,r=.015,closed=false,segments=0,sides=7){
   const bs=pts.map(p=>new V(...p));
   const curve=new T.CatmullRomCurve3(bs,closed);
   return mesh(parent,new T.TubeGeometry(curve,segments||Math.max(12,bs.length*2),r,sides,closed),mat);
 }
 function loop(parent,mat,fn,r,n=80,s=6){
   return pipe(parent,mat,Array.from({length:n},(_,i)=>fn(tau*i/n,i/n)),r,true,n,s);
 }
 function block(p,mat,w,h,d,x=0,y=0,z=0,r=0){
   const div=r?6:1,g=new T.BoxGeometry(w,h,d,div,div,div);
   if(r){
     const a=g.attributes.position,norm=g.attributes.normal;
     const v=new V(),k=new V(),lo=[w/2-r,h/2-r,d/2-r];
     for(let i=0;i<a.count;i++){
       v.fromBufferAttribute(a,i);
       for(let j=0;j<3;j++){
         const t=v.getComponent(j),s=Math.sign(t);
         if(abs(t)>lo[j]*.01)v.setComponent(j,s*(abs(t)>lo[j]+r*.98?lo[j]+r:abs(t)>(lo[j]+r)*.49?lo[j]+r*.45:lo[j]));
         k.setComponent(j,clamp(v.getComponent(j),-lo[j],lo[j]));
       }
       v.sub(k).normalize();norm.setXYZ(i,v.x,v.y,v.z);
       v.multiplyScalar(r).add(k);a.setXYZ(i,v.x,v.y,v.z);
     }
   }
   return mesh(p,g,mat,x,y,z);
 }
 function ellipsoid(p,mat,x,y,z,rx,ry,rz,n=22){
   const obj=mesh(p,new T.SphereGeometry(1,n,Math.max(6,n>>1)),mat,x,y,z);
   obj.scale.set(rx,ry,rz);return obj;
 }
 function cylinder(p,mat,r,h,x=0,y=0,z=0,n=48,rt=r){
   return mesh(p,new T.CylinderGeometry(rt,r,h,n),mat,x,y,z);
 }
 function panel(p,mat,w,h,x,y,z,rx=0,ry=0,rz=0){
   const o=mesh(p,new T.PlaneGeometry(w,h),mat,x,y,z);
   o.rotation.set(rx,ry,rz);o.castShadow=false;return o;
 }
 function stamp(p,geo,mat,items,shadows=true){
   const pack=new T.InstancedMesh(geo,mat,items.length),o=new T.Object3D();
   pack.castShadow=shadows;pack.receiveShadow=true;
   items.forEach(([x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,color],i)=>{
     o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.updateMatrix();
     pack.setMatrixAt(i,o.matrix);if(color!=null)pack.setColorAt(i,new T.Color(color));
   });
   p.add(pack);return pack;
 }
 function texture(url){
   return new Promise((ok,no)=>new T.TextureLoader().load(url,t=>{
     t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;ok(t);
   },undefined,no));
 }
 // A woven height field is kept separate from the printed or dyed surface.
 function weave(scaleX=18,scaleY=scaleX,depth=.007){
   const bumpMap=patch(128,128,(c,w,h)=>{
     const r=random(567);c.fillStyle='#777';c.fillRect(0,0,w,h);
     for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){
       const b=((x+y)/8)%2;
       oval(c,x+4,y+4,b?3.5:4,b?4:3.5,'#bfbfbf');oval(c,x+4,y+4,b?1:4,b?4:1,'#ebebeb');
     }
     grain(c,r,36);
   },true);
   bumpMap.repeat.set(scaleX,scaleY);return {bumpMap,bumpScale:depth};
 }
 // Warm overhead card, cool high window, narrow rim and a dark reflector.
 // The environment belongs to this one inspection canvas, not the street.
 function softbox(){
   const w=256,h=128,pixels=new Uint16Array(w*h*4);
   for(let i=0;i<w*h;i++){
     const a=(i%w/w-.5)*tau,b=(Math.floor(i/w)/h-.5)*PI,y=sin(b),x=cos(a)*cos(b),z=sin(a)*cos(b);
     const d=y<0?.08+.13*(1+y):.22+.52*y;
     const win=(x<-.45&&abs(z-.32)<.26&&y>-.2&&y<.91)?3.8:0;
     const bounce=(x>.41&&abs(z+.42)<.105&&y>.01)?4.7:0;
     const sky=(abs(x)<.4&&abs(z)<.29&&y>.7)?3.4:0;
     const light=d+win+bounce+sky;
     for(let k=0;k<3;k++)pixels[4*i+k]=T.DataUtils.toHalfFloat(light*(1+(1-k)*(win?.046:bounce?-.09:.055)));
     pixels[4*i+3]=15360;
   }
   const tex=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.HalfFloatType);
   tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true;return tex;
 }
 let studio=null,releaseTimer;
 function create(){
   const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});
   const canvas=renderer.domElement;
   renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.1,25);
   camera.position.set(0,0,5);camera.lookAt(0,0,0);
   const env=renderer.capabilities.isWebGL2?softbox():null;scene.environment=env;
   scene.add(new T.HemisphereLight(0xfff3de,0xd5b6a2,env?.45:1.14));
   const light=(col,i,x,y,z)=>{
     const l=new T.DirectionalLight(col,i);l.position.set(x,y,z);scene.add(l);return l;
   };
   const main=light(0xfff9f1,1.65,-3.4,5.5,3.6);main.castShadow=true;
   main.shadow.mapSize.set(1024,1024);main.shadow.bias=-.00019;main.shadow.normalBias=.0035;
   Object.assign(main.shadow.camera,{left:-1.9,right:1.9,bottom:-1.9,top:1.9,near:3,far:12});
   main.shadow.camera.updateProjectionMatrix();
   light(0xdcecff,.61,4.7,2.1,2.7);light(0xffeada,1.12,1.2,2.9,-4);
   const stand=group(scene);
   return {renderer,scene,camera,canvas,stand,dispose(){
     env?.dispose();main.shadow.dispose();renderer.dispose();renderer.forceContextLoss();
   }};
 }
 function recycle(root){
   const garbage=new Set();
   root.traverse(o=>{
     if(o.geometry)garbage.add(o.geometry);
     if(o.isInstancedMesh)garbage.add(o);
     if(o.material)for(const m of [].concat(o.material)){
       if(garbage.has(m))continue;
       garbage.add(m);for(const v of Object.values(m))if(v?.isTexture)garbage.add(v);
     }
   });
   garbage.forEach(o=>o.dispose());root.removeFromParent();
 }

 // Sample the shape in object coordinates when it changes. Fitting to the
 // projected silhouette keeps thin paper visible even with a portrait viewport.
 function envelope(root){
   const v=new V(),points=[],matrix=new T.Matrix4(),inst=new T.Matrix4();
   root.updateMatrixWorld(true);
   root.traverseVisible(o=>{
     const pos=o.geometry?.attributes.position;if(!pos)return;
     const count=o.isInstancedMesh?o.count:1;
     const step=Math.max(1,Math.ceil(pos.count*count/2050));
     for(let k=0;k<count;k+=Math.max(1,Math.ceil(count/140))){
       matrix.copy(o.matrixWorld);
       if(o.isInstancedMesh){o.getMatrixAt(k,inst);matrix.multiply(inst);}
       for(let i=0;i<pos.count;i+=Math.min(step,Math.max(1,pos.count>>2))){
         v.fromBufferAttribute(pos,i).applyMatrix4(matrix);points.push(v.x,v.y,v.z);
       }
     }
   });
   return points;
 }
 function releaseLater(){
   clearTimeout(releaseTimer);
   releaseTimer=setTimeout(()=>{
     if(studio&&!studio.canvas.isConnected){studio.dispose();studio=null;}
   },45000);
 }
 async function present(slot,id,options={}){
   const fn=studies.get(id);
   if(!fn)throw Error('Missing study '+id);
   clearTimeout(releaseTimer);
   const root=group(null);
   let model;
   try{model=await fn(root,options);}catch(e){recycle(root);throw e;}
   if(!slot.isConnected){recycle(root);releaseLater();return;}
   if(!studio)try{studio=create();}catch(e){recycle(root);throw e;}
   const {renderer,scene,camera,canvas,stand}=studio;
   const pivot=group(stand),bounds=new T.Box3(),center=new V(),size=new V();
   pivot.add(root);
   let yaw=0,pitch=0,zoom=1,dx=0,dy=0,points=[],frame=0,last=0,dead=false;
   let open=0,goal=0,wide=0,tall=0,spinning=false,part=null;
   const first=model?.view||[.42,-.48],arc=1/Math.tan(camera.fov*PI/360);
   canvas.setAttribute('aria-hidden','true');
   function measure(){
     stand.rotation.set(0,0,0);stand.position.set(0,0,0);
     pivot.position.set(0,0,0);pivot.scale.setScalar(1);
     stand.updateMatrixWorld(true);bounds.setFromObject(model.frame?.()||root,true);bounds.getSize(size);bounds.getCenter(center);
     const k=2/Math.max(size.x,size.y,size.z,.01);
     pivot.scale.setScalar(k);pivot.position.copy(center).multiplyScalar(-k);
     points=envelope(pivot);
   }
   function paint(){
     if(dead||!slot.isConnected)return;
     const w=slot.clientWidth,h=slot.clientHeight;if(!w||!h)return;
     if(w!==wide||h!==tall){
       wide=w;tall=h;
       const res=Math.min(2.35,Math.max(devicePixelRatio,1.35),1800/Math.max(w,h),Math.sqrt(2400000/(w*h)));
       renderer.setSize(Math.ceil(w*res),Math.ceil(h*res),false);
     }
     stand.rotation.set(pitch,yaw,0,'XYZ');stand.position.set(0,0,0);
     stand.updateMatrix();
     const m=stand.matrix.elements;
     let x0=1e4,x1=-1e4,y0=1e4,y1=-1e4;
     for(let i=0;i<points.length;i+=3){
       const x=points[i],y=points[i+1],z=points[i+2],a=arc/(5-x*m[2]-y*m[6]-z*m[10]);
       const u=(m[0]*x+m[4]*y+m[8]*z)*a,v=(m[1]*x+m[5]*y+m[9]*z)*a;
       if(u<x0)x0=u;if(u>x1)x1=u;if(v<y0)y0=v;if(v>y1)y1=v;
     }
     const aspect=w/h;
     // Guard against extreme magnification at the edge of a sheet of paper.
     const fit=Math.min(1.84*aspect/Math.max(.43,x1-x0),1.76/Math.max(.54,y1-y0),2.2);
     camera.aspect=aspect;camera.zoom=fit*zoom;
     camera.updateProjectionMatrix();
     camera.projectionMatrix.elements[8]=(x0+x1)*.5*camera.zoom/aspect-2*dx;
     camera.projectionMatrix.elements[9]=(y0+y1)*.5*camera.zoom+2*dy;
     camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
     renderer.render(scene,camera);
   }
   const report=()=>options.change?.({zoom,spinning,open:!!goal,pitch,yaw,part});
   function tick(now){
     frame=0;
     if(dead||!slot.isConnected)return;
     const dt=last?Math.min(.06,(now-last)/1000):1/60;last=now;
     if(spinning)yaw+=dt*.56;
     if(goal!==open){
       open+=clamp(goal-open,-dt*2.1,dt*2.1);
       if(abs(goal-open)<.0001)open=goal;
       model.set(smooth(open));measure();
     }
     paint();
     if((spinning||goal!==open)&&!frame)frame=requestAnimationFrame(tick);
   }
   function render(){if(!dead&&!frame)frame=requestAnimationFrame(tick);}
   function stop(){spinning=false;}
   function scale(value,x=.5,y=.5,panX=0,panY=0){
     const prev=zoom;zoom=clamp(value,.7,3.25);
     dx=(dx-(x-.5))*zoom/prev+(x-.5)+panX;dy=(dy-(y-.5))*zoom/prev+(y-.5)+panY;
     const b=Math.max(0,(zoom-1)*.43);dx=clamp(dx,-b,b);dy=clamp(dy,-b,b);
   }
   function pose(a,b,k=1){
     stop();pitch=a;yaw=b;dx=dy=0;scale(k);report();render();
   }
   function rotate(x,y){
     stop();yaw+=x;pitch+=y;render();report();
   }
   function magnify(k,...focus){stop();scale(zoom*k,...focus);render();report();}
   // A catalogue photograph may show a cup or plate separately, or the
   // reverse of a folded textile. Keep the whole object one reset away.
   function study(a,b,alternate=false,choice=null){
     part=choice;model.choose?.(part);
     goal=open=alternate?1:0;model.set?.(open);measure();pose(a,b);
   }
   function split(instant=false){
     if(part){reset();return;}
     if(!model.set)return;
     goal=1-goal;stop();dx=dy=0;zoom=1;
     [pitch,yaw]=goal&&model.alt?model.alt:first;
     if(model.snap||instant||matchMedia('(prefers-reduced-motion: reduce)').matches){
       open=goal;model.set(open);measure();
     }
     report();render();
   }
   function reset(){
     if(part||open){part=null;model.choose?.(null);model.set?.(0);measure();}
     goal=open=0;
     pose(...first);
   }
   function spin(){spinning=!spinning;render();report();}
   const observer=new ResizeObserver(render);
   const lost=e=>{
     e.preventDefault();if(dead)return;
     close();studio?.dispose();studio=null;options.lost?.();
   };
   function close(){
     if(dead)return;dead=true;observer.disconnect();cancelAnimationFrame(frame);
     canvas.removeEventListener('webglcontextlost',lost);canvas.remove();recycle(pivot);renderer.renderLists.dispose();
     releaseLater();
   }
   try{
     if(model?.set)model.set(0);
     measure();[pitch,yaw]=first;
     canvas.addEventListener('webglcontextlost',lost);
     slot.append(canvas);observer.observe(slot);paint();report();
   }catch(e){close();throw e;}
   return {rotate,magnify,spin,reset,pose,study,split,close,paint,view:first,
      snapshot(){paint();return canvas.toDataURL('image/png');},
      get stats(){return {vertices:points.length/3,triangles:renderer.info.render.triangles,draws:renderer.info.render.calls};}};
 }
 return {present,register,T,V,PI,tau,sin,cos,sqrt,abs,pow,exp,mix,clamp,smooth,random,group,mesh,material,patch,grain,
   line,oval,label,surface,lathe,pipe,loop,block,ellipsoid,cylinder,panel,stamp,texture,weave};
})();
