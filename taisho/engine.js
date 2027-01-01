'use strict';
const imageFile=src=>new Promise((resolve,reject)=>{
 const im=new Image();im.onload=()=>resolve(im);
 im.onerror=()=>reject(new Error('找不到街景圖檔 '+src.slice(0,35)));im.src=src;
});
function graphics(screen,textures,soil,parts,low){
 const gl=screen.getContext('webgl2',{antialias:false,alpha:false,premultipliedAlpha:false,depth:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL2');
 const G=gl,atlasSize=low?256:384;
 function program(v,f,name){
  const p=gl.createProgram();
  function shader(type,source){
   const obj=gl.createShader(type);gl.shaderSource(obj,source);gl.compileShader(obj);gl.attachShader(p,obj);return obj;
  }
  const a=shader(G.VERTEX_SHADER,v),b=shader(G.FRAGMENT_SHADER,f);
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,G.LINK_STATUS)){
    throw Error(name+' '+gl.getShaderInfoLog(a)+' '+gl.getShaderInfoLog(b)+' '+gl.getProgramInfoLog(p));
  }
  gl.deleteShader(a);gl.deleteShader(b);
  const u={};
  for(let i=0;i<gl.getProgramParameter(p,G.ACTIVE_UNIFORMS);i++){
    const key=gl.getActiveUniform(p,i).name;u[key]=gl.getUniformLocation(p,key);
  }
  return {p,u};
 }
 let cpu=new URLSearchParams(location.search).get('compat')==='1';
 const sun=program(GLSL.shadowVert,GLSL.shadowFrag,'light'),post=program(GLSL.postVertex,GLSL.postFragment,'lens');
 function setup(unit,filter,mode=G.CLAMP_TO_EDGE,target=G.TEXTURE_2D){
   const tex=gl.createTexture();
   gl.activeTexture(G.TEXTURE0+unit);gl.bindTexture(target,tex);
   gl.texParameteri(target,G.TEXTURE_WRAP_S,mode);gl.texParameteri(target,G.TEXTURE_WRAP_T,mode);
   gl.texParameteri(target,G.TEXTURE_MIN_FILTER,filter);gl.texParameteri(target,G.TEXTURE_MAG_FILTER,filter===G.NEAREST?G.NEAREST:G.LINEAR);
   return tex;
 }
 setup(0,G.LINEAR_MIPMAP_LINEAR,G.REPEAT,G.TEXTURE_2D_ARRAY);
 gl.texStorage3D(G.TEXTURE_2D_ARRAY,9,G.RGBA8,atlasSize,atlasSize,Finishes.layers);
 const subtex=canvas2d(atlasSize,atlasSize);
 function upload(i,image,sx=0,sy=0,tile=image.width){
   subtex.clearRect(0,0,atlasSize,atlasSize);
   subtex.drawImage(image,sx,sy,tile,tile,0,0,atlasSize,atlasSize);
   gl.texSubImage3D(G.TEXTURE_2D_ARRAY,0,0,0,i,atlasSize,atlasSize,1,G.RGBA,G.UNSIGNED_BYTE,subtex.canvas);
 }
 for(const [start,im,cols] of [[0,0,4],[12,1,4],[26,3,4],[38,4,3],[44,5,3],[50,6,3]]){
   const image=textures[im],tile=image.width/cols;
   for(let i=0;i<cols*(image.height/tile);i++)upload(start+i,image,(i%cols)*tile,Math.floor(i/cols)*tile,tile);
 }
 upload(24,shopSigns());
 upload(56,Wards.boards(0));upload(57,Wards.boards(1));upload(58,Crossing.plaque());
 upload(T.gateStone,Finishes.gateStone());
 ShowaStreets.paint(upload,textures[11]);
 subtex.fillStyle='#fff';subtex.fillRect(0,0,atlasSize,atlasSize);
 gl.texSubImage3D(G.TEXTURE_2D_ARRAY,0,0,0,25,atlasSize,atlasSize,1,G.RGBA,G.UNSIGNED_BYTE,subtex.canvas);
 gl.generateMipmap(G.TEXTURE_2D_ARRAY);
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
 if(aniso)gl.texParameterf(G.TEXTURE_2D_ARRAY,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(low?2:4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 setup(1,G.LINEAR);gl.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,soil);
 let shadowSize=Math.min(gl.getParameter(G.MAX_TEXTURE_SIZE),low?2048:3584);
 const shade=setup(2,G.LINEAR);
 gl.texImage2D(G.TEXTURE_2D,0,G.DEPTH_COMPONENT24,shadowSize,shadowSize,0,G.DEPTH_COMPONENT,G.UNSIGNED_INT,null);
 gl.texParameteri(G.TEXTURE_2D,G.TEXTURE_COMPARE_MODE,G.COMPARE_REF_TO_TEXTURE);
 gl.texParameteri(G.TEXTURE_2D,G.TEXTURE_COMPARE_FUNC,G.LEQUAL);
 const shadowTarget=gl.createFramebuffer();gl.bindFramebuffer(G.FRAMEBUFFER,shadowTarget);
 gl.framebufferTexture2D(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.TEXTURE_2D,shade,0);
 gl.drawBuffers([G.NONE]);gl.readBuffer(G.NONE);
 const complete=()=>gl.checkFramebufferStatus(G.FRAMEBUFFER)===G.FRAMEBUFFER_COMPLETE;
 // Texture size limits are not a guarantee of available GPU memory.
 while(!complete()){
  if(gl.isContextLost()||shadowSize<=1024)throw Error('Shadow framebuffer unavailable');
  shadowSize=shadowSize>2048?2048:1024;
  gl.texImage2D(G.TEXTURE_2D,0,G.DEPTH_COMPONENT24,shadowSize,shadowSize,0,G.DEPTH_COMPONENT,G.UNSIGNED_INT,null);
 }

 // Live actor slots are permanent. Each afterimage receives its own slot on
 // creation so a later footfall cannot overwrite an unfinished light trail.
 const actors=setup(3,G.LINEAR);
 const {W:slotW,H:slotH}=Costume,cols=6,rows=6;
 const sheetW=slotW*cols,sheetH=slotH*rows;
 gl.texImage2D(G.TEXTURE_2D,0,G.RGBA,sheetW,sheetH,0,G.RGBA,G.UNSIGNED_BYTE,null);
 const cel=document.createElement('canvas');cel.width=slotW;cel.height=slotH;
 const art=cel.getContext('2d',{willReadFrequently:true});
 art.imageSmoothingEnabled=true;art.imageSmoothingQuality='high';
 const shadeCel=Costume.artist(art,textures[2]);
 const slots=Array.from({length:cols*rows},(_,id)=>{
   const x=id%cols*slotW,y=Math.floor(id/cols)*slotH;
   return {x,y,uv:uvBox(x/sheetW,y/sheetH,(x+slotW)/sheetW,(y+slotH)/sheetH),
      age:-1,yaw:100,pitch:100,owner:null};
 });
 const echoSlots=new WeakMap();
 let nextEcho=0;
 function frame(a,cam){
   let i=a.openingIndex??allCast.indexOf(a);
   if(i<0){
     if(!echoSlots.has(a))echoSlots.set(a,allCast.length+(nextEcho++)%(slots.length-allCast.length));
     i=echoSlots.get(a);
   }
   const cell=slots[i],m=a.motion;
   const active=a.combat>0||a.flat>0||a.act||a.hold||a.daze>0||a.down>0||a.blink>0||m.atRest<.26||m.dash>0||Math.abs(m.turning)>.12||m.land>0;
   const rate=active?(a===hero?0:1/36):(a===hero?1/16:1/9);
   if(cell.owner===m&&((i>=allCast.length)||(
      m.age-cell.age<rate-.0001&&Math.abs(cam.yaw-cell.yaw)<.018&&Math.abs(cam.pitch-cell.pitch)<.013)))return cell.uv;
   shadeCel(a,cam);
   gl.activeTexture(G.TEXTURE3);
   gl.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
   gl.texSubImage2D(G.TEXTURE_2D,0,cell.x,cell.y,G.RGBA,G.UNSIGNED_BYTE,cel);
   gl.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
   cell.age=m.age;cell.yaw=cam.yaw;cell.pitch=cam.pitch;cell.owner=m;
   return cell.uv;
 }
 const film=setup(4,G.LINEAR_MIPMAP_LINEAR),patch=setup(5,G.LINEAR);
 const target=gl.createFramebuffer(),depth=gl.createRenderbuffer(),cut=gl.createFramebuffer(),cutDepth=gl.createRenderbuffer();
 let w=0,h=0,dim=0;
 function surface(unit,texture,fb,db,W,H){
  gl.activeTexture(G.TEXTURE0+unit);
  gl.texImage2D(G.TEXTURE_2D,0,G.RGBA8,W,H,0,G.RGBA,G.UNSIGNED_BYTE,null);
  gl.bindFramebuffer(G.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,texture,0);
  gl.bindRenderbuffer(G.RENDERBUFFER,db);
  gl.renderbufferStorage(G.RENDERBUFFER,G.DEPTH_COMPONENT24,W,H);
  gl.framebufferRenderbuffer(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.RENDERBUFFER,db);
  return complete();
 }
 const limit=Math.min(gl.getParameter(G.MAX_TEXTURE_SIZE),gl.getParameter(G.MAX_RENDERBUFFER_SIZE));
 function resize(W,H){
  const scale=Math.min(1,limit/Math.max(W,H,1));
  W=Math.max(1,Math.round(W*scale));H=Math.max(1,Math.round(H*scale));
  if(w===W&&h===H)return w;
  // Keep the aspect ratio and only commit the new display size once
  // both render targets are usable. No extra allocations in normal play.
  for(let i=0;i<3&&!gl.isContextLost();i++){
   const size=Math.ceil(H*.84);
   if(surface(4,film,target,depth,W,H)&&surface(5,patch,cut,cutDepth,size,size)){
    screen.width=w=W;screen.height=h=H;dim=size;
    return w;
   }
   W=Math.max(1,Math.round(W*.75));H=Math.max(1,Math.round(H*.75));
  }
  throw Error('Framebuffer unavailable');
 }
 let verts=0,triangles=0,drawCalls=0;
 const clipFromWorld=new Float32Array(16),previousView=new Float32Array(16);
 let generation=0;
 function cameraMatrix(cam){
   Projection.camera(clipFromWorld,cam);
   if(!cpu)gl.uniformMatrix4fv(scene.u.clipFromWorld,false,clipFromWorld);
   else for(let i=0;i<16;i++)if(previousView[i]!==clipFromWorld[i]){
     previousView.set(clipFromWorld);generation++;break;
   }
 }
 function lower(mesh,dynamic=false){
   const arr=gl.createVertexArray(),v=gl.createBuffer(),ind=gl.createBuffer();
   const world=gl.createBuffer(),projected=cpu?gl.createBuffer():null;
   gl.bindVertexArray(arr);
   gl.bindBuffer(G.ELEMENT_ARRAY_BUFFER,ind);
   function attribute(id,buffer,count,step=0,off=0){
     gl.bindBuffer(G.ARRAY_BUFFER,buffer);
     gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,count,G.FLOAT,false,step*4,off*4);
   }
   attribute(0,world,4);
   attribute(1,v,3,10);attribute(2,v,2,10,3);
   attribute(3,v,3,10,5);attribute(4,v,2,10,8);
   if(cpu)attribute(5,projected,4);
   let points,info,clip,moving=dynamic?null:[],stamp=-1,windTime=-1;
   let capacity=-1,indexType=G.UNSIGNED_INT;
   function sync(){
     if(!mesh.n)return;
     gl.bindVertexArray(arr);
     if(capacity<mesh.n){
       capacity=dynamic?mesh.buffer.length/STRIDE:mesh.n;
       points=new Float32Array(capacity*4);
       info=new Float32Array(capacity*10);
       if(cpu){
         clip=new Float32Array(capacity*4);
         gl.bindBuffer(G.ARRAY_BUFFER,projected);
         gl.bufferData(G.ARRAY_BUFFER,clip.byteLength,G.DYNAMIC_DRAW);
       }
     }
     const index=Projection.pack(mesh,points,info,moving);
     indexType=index.BYTES_PER_ELEMENT===2?G.UNSIGNED_SHORT:G.UNSIGNED_INT;
     const usage=dynamic?G.STREAM_DRAW:G.STATIC_DRAW;
     gl.bindBuffer(G.ARRAY_BUFFER,v);
     gl.bufferData(G.ARRAY_BUFFER,info,usage,0,mesh.n*10);
     gl.bindBuffer(G.ARRAY_BUFFER,world);
     gl.bufferData(G.ARRAY_BUFFER,points,moving?.length?G.DYNAMIC_DRAW:usage,0,mesh.n*4);
     gl.bufferData(G.ELEMENT_ARRAY_BUFFER,index,usage,0,mesh.m);
     if(!dynamic){
       info=null;
       if(moving.length){
         moving=Uint32Array.from(moving);
       }else{
         moving=null;
         if(!cpu)points=null;
       }
     }
     stamp=-1;
   }
   function update(buffer,data,count){
     gl.bindBuffer(G.ARRAY_BUFFER,buffer);
     gl.bufferSubData(G.ARRAY_BUFFER,0,data,0,count*4);
   }
   function prepare(time){
     if(!mesh.n)return;
     const animated=moving&&time!==windTime;
     if(animated){
       Projection.wind(mesh,points,moving,time);
       update(world,points,moving.length);
       windTime=time;
     }
     if(cpu&&(stamp!==generation||animated)){
       const count=stamp!==generation?mesh.n:moving.length;
       Projection.clip(points,count,clipFromWorld,clip);
       update(projected,clip,count);
       stamp=generation;
     }
   }
   if(!dynamic){sync();verts+=mesh.n;triangles+=mesh.m/3;}
   return {mesh,prepare,draw(){
     if(!mesh.m)return;
     gl.bindVertexArray(arr);gl.drawElements(G.TRIANGLES,mesh.m,indexType,0);drawCalls++;
   },sync,dispose(){
     gl.deleteVertexArray(arr);gl.deleteBuffer(v);gl.deleteBuffer(ind);
     gl.deleteBuffer(world);if(projected)gl.deleteBuffer(projected);
   }};
 }
 function sceneProgram(){
   const job=program(GLSL.vertex(cpu),GLSL.mainFrag,cpu?'clip':'street');
   gl.useProgram(job.p);
   const u=job.u;
   gl.uniform1i(u.atlas,0);gl.uniform1i(u.soil,1);gl.uniform1i(u.shadowMap,2);
   gl.uniform1i(u.figures,3);gl.uniform1f(u.texel,1/shadowSize);
   return job;
 }
 // Check real rasterized positions, not only the GL error flag. The lift
 // badge, both department signs, visitors, and roof span very different
 // depths. Draw their test marks into a private target before frame one.
 function checkProjection(){
   const W=224,H=80,samples=[];
   if(!surface(4,film,target,depth,W,2*H))return false;
   gl.useProgram(scene.p);
   gl.uniform1i(scene.u.checkProjection,1);
   gl.clearColor(0,0,0,1);gl.enable(G.DEPTH_TEST);
   gl.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);
   const test=(row,cam,markers)=>{
     const mesh=new Mesh('probe',markers.length*4);
     for(const [i,[x,y,z,id,mode]] of markers.entries()){
       const a=[x,y,z],{u,v,d}=cam.project(a);
       const s=9*d/(H*cam.lens[1]),dx=mul(cam.right,s),dy=mul(cam.up,s);
       const c=[(i+1)&1,(i+1)>>1&1,(i+1)>>2&1];
       mesh.quad(sub(sub(a,dx),dy),sub(add(a,dx),dy),add(add(a,dx),dy),add(sub(a,dx),dy),id,c,mode);
       samples.push([Math.floor(u*W),row*H+Math.floor((1-v)*H),c]);
     }
     gl.viewport(0,row*H,W,H);cameraMatrix(cam);
     const batch=lower(mesh);batch.prepare(0);batch.draw();batch.dispose();
   };
   test(0,cameraBasis(0,-.073,0,.329,20.379,W/H,1.216,1.758),[
     [0,4.853,-4.129,76,19],[-5.992,4.38,-4.061,90,19],[5.992,4.38,-4.061,90,19],
     [0,.9,3.03,25,5],[-4.3,.8,1.32,25,5],[6,1,4.862,25,0]
   ]);
   test(1,cameraBasis(0,-.292,0,.156,18.89,W/H,.969,3.104),[
     [-10.824,2,-1.034,25,0],[0,.54,-4.114,25,0],[10.3,3.4,-1.5,25,19],
     [6.532,1.2,4.889,25,73],[-6.532,1.2,4.889,25,1],[0,6,-64,25,16]
   ]);
   gl.uniform1i(scene.u.checkProjection,0);
   const data=new Uint8Array(W*H*2*4);
   gl.readPixels(0,0,W,H*2,G.RGBA,G.UNSIGNED_BYTE,data);
   for(const [x,y,c] of samples){
     for(const d of [-7,-2,0,2,7]){
       const i=4*(y*W+x+d);
       for(let k=0;k<3;k++)if(Math.abs(data[i+k]-(Math.abs(d)>4?0:255*c[k]))>24)return false;
     }
   }
   return true;
 }
 let scene;
 try{scene=sceneProgram();}catch(error){
   if(cpu||gl.isContextLost())throw error;
   cpu=true;scene=sceneProgram();
 }
 let aligned=checkProjection();
 if(!aligned&&!cpu&&!gl.isContextLost()){
   gl.deleteProgram(scene.p);cpu=true;scene=sceneProgram();
   aligned=checkProjection();
 }
 gl.bindFramebuffer(G.FRAMEBUFFER,null);
 verts=triangles=drawCalls=0;
 let baked=parts.filter(m=>m.n>0).map(m=>lower(m.bounds()));
 const sprites=new Mesh(),mist=new Mesh(),under=new Mesh();
 const people=lower(sprites,true),particles=lower(mist,true),shadows=lower(under,true);
 let lastSun=-1,roofSun=false,stretch=[-.764,0,-.792];
 function pointSun(time,roof=false){
   // The shadow pass only changes twice per in-game hour. Keep the shadow
   // atlas and actor silhouettes aligned, even after a time skip.
   const slot=time<294||time>=1155?0:Math.round(time/30);
   if(slot===lastSun&&roof===roofSun)return false;
   lastSun=slot;roofSun=roof;
   const angle=(slot*30-720)/435*1.54;
   const dir=slot===0?[.43,1.27,.66]:roof?[1.286*sin(angle),.312+1.194*cos(angle),.687*cos(angle)-.251]:slot===31?[.81,1.06,.84]:
     [1.22*sin(angle),.49+.84*cos(angle),.607+.261*cos(angle)];
   const solar=unit(dir),east=unit(cross(Y,solar)),north=cross(solar,east);
   stretch=[-dir[0]/dir[1],0,-dir[2]/dir[1]];
   const light=Projection.sun(solar,east,north,roof);
   for(const job of [sun,scene]){
     gl.useProgram(job.p);
     gl.uniformMatrix4fv(job.u.sunFromWorld,false,light);
     gl.uniform1i(job.u.atlas,0);
   }
   gl.uniform3fv(scene.u.solar,solar);
   return true;
 }
 pointSun(Almanac.min());
 gl.useProgram(post.p);gl.uniform1i(post.u.film,4);gl.uniform1i(post.u.beneath,5);
 function bake(){
  gl.bindFramebuffer(G.FRAMEBUFFER,shadowTarget);gl.viewport(0,0,shadowSize,shadowSize);
  gl.enable(G.DEPTH_TEST);gl.enable(G.POLYGON_OFFSET_FILL);gl.polygonOffset(1.35,2.);
  gl.clear(G.DEPTH_BUFFER_BIT);gl.useProgram(sun.p);
  for(const part of baked)if(part.mesh.name!=='road'&&part.mesh.name!=='sky')part.draw();
  gl.disable(G.POLYGON_OFFSET_FILL);
 }
 bake();
 // Reuse this context, surface targets and actor atlas. Only the active
 // neighbourhood needs GPU buffers and a sun map, even on a long round trip.
 let furnishings=false,canePrint=false;
 let rooftopMaterials=false;
 function show(world){
   if(parts===world.parts)return;
   // Defer the decorative work until the player first crosses a threshold.
   let uploaded=false;
   if(world.interior&&!furnishings){
     gl.activeTexture(G.TEXTURE0);
     Finishes.paint(upload,textures[9]);
     uploaded=true;
     furnishings=true;
   }
   if(world.cane&&!canePrint){
     gl.activeTexture(G.TEXTURE0);
     upload(T.canePrint,CaneRooms.print());
     uploaded=canePrint=true;
   }
   if(world.terrace&&!rooftopMaterials){
     gl.activeTexture(G.TEXTURE0);
     RoofMaterials.paint(upload);
     uploaded=true;
     rooftopMaterials=true;
   }
   if(uploaded)gl.generateMipmap(G.TEXTURE_2D_ARRAY);
   for(const b of baked)b.dispose();
   verts=triangles=0;parts=world.parts;
   gl.activeTexture(G.TEXTURE1);
   gl.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,world.soil);
   baked=parts.filter(m=>m.n>0).map(m=>lower(m.bounds()));
   if(roofSun!==!!world.terrace)pointSun(Almanac.min(),!!world.terrace);
   bake();
 }
 function transparent(call){
   gl.enable(G.BLEND);gl.blendFuncSeparate(G.SRC_ALPHA,G.ONE_MINUS_SRC_ALPHA,G.ZERO,G.ONE);
   gl.depthMask(false);call.draw();gl.depthMask(true);gl.disable(G.BLEND);
 }
 const lampCoords=new Float32Array(12);
 function paint(cam,hero,seconds,fill,fStop=1,friend=null,attention=0){
   const dayview=cam.cinema||game.mode==='welcome'||(cam.framed&&cam.plate>0);
   const outside=!cam.indoor||cam.indoor===6;
   const streetLight=outside||cam.indoor===7||cam.indoor===8;
   const time=dayview||!streetLight?930:Almanac.min();
   if(pointSun(time,!!cam.terrace))bake();
   cam.castDirection=stretch;
   drawCalls=0;
   sprites.reset();under.reset();mist.reset();
   fill(sprites,under,mist,frame);
   for(const item of [people,particles,shadows])item.sync();
   const u=scene.u;
   gl.bindFramebuffer(G.FRAMEBUFFER,target);gl.viewport(0,0,w,h);
   gl.clearColor(.78,.83,.86,1);gl.enable(G.DEPTH_TEST);gl.depthFunc(G.LEQUAL);gl.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);
   gl.useProgram(scene.p);
   cameraMatrix(cam);gl.uniform3fv(u.eye,cam.eye);
   const at=[hero.x,hero.y,hero.z],p=cam.project(at);
   gl.uniform3fv(u.hero,at);
   gl.uniform1f(u.focus,cam.focus||p.d);
   gl.uniform1f(u.clearAt,p.d);gl.uniform1f(u.fStop,fStop);
   gl.uniform1f(u.sight,cam.sight||0);gl.uniform1i(u.walking,cam.framed||cam.indoor?0:1);
   gl.uniform1i(u.interior,cam.indoor||0);
   gl.uniform1i(u.terrace,cam.terrace?1:0);
   gl.uniform1i(u.outskirts,!cam.indoor&&!cam.framed&&game.zone?1:0);
   gl.uniform1i(u.riverFront,cam.riverView||(cam.ward||!cam.framed)&&game.zone===5?1:0);
   const twilight=dayview?0:(cam.indoor&&!outside?.19*game.evening:game.evening)||0;
   gl.uniform3f(u.sunTint,dayview?0:game.sunrise||0,dayview?0:game.sunset||0,(game.zone===6?Almanac.school():Almanac.shop())?1:0);
   gl.uniform1f(u.twilight,twilight);
   if(u.roomClock)gl.uniform2f(u.roomClock,game.dial||0,dayview?0:game.evening||0);
   if(twilight){
     const range=l=>(l.x-hero.x)**2+(l.z-hero.z)**2;
     const lamps=(cam.indoor?[]:district.lamps).filter(p=>(!p.business||Almanac.shop())&&p.y<7.5).sort((a,b)=>range(a)-range(b));
     lampCoords.fill(900);
     // Each street standard has several globes. Reserve a pool for each
     // separate patch of ground so a single lamp cannot take all four.
     let n=0;
     for(const l of lamps){
       let near=false;
       for(let j=0;j<n;j++){
         if((lampCoords[j*3]-l.x)**2+(lampCoords[j*3+2]-l.z)**2<5.76){near=true;break;}
       }
       if(near)continue;
       lampCoords[3*n]=l.x;lampCoords[3*n+1]=l.y;lampCoords[3*n+2]=l.z;
       if(++n===4)break;
     }
     gl.uniform3fv(u['streetLights[0]'],lampCoords);
   }
   gl.uniform1i(u.hallPlate,cam.hallPlate?1:0);
   const phase=seconds%2048;
   gl.uniform1f(u.time,phase);
   const sees=cam.frustum();
   const visible=baked.filter(b=>b.mesh.name!=='天蔭'&&sees(b.mesh));
   gl.uniform1i(u.reveal,0);
   // Both the main and the cutaway pass share this frame's positions.
   const breeze=low?Math.floor(phase*30)/30:phase;
   for(const part of visible){part.prepare(breeze);part.draw();}
   people.prepare(phase);shadows.prepare(phase);particles.prepare(phase);
   transparent(shadows);people.draw();transparent(particles);
   gl.invalidateFramebuffer(G.FRAMEBUFFER,[G.DEPTH_ATTACHMENT]);
   // The foreground must clear both faces during a conversation. Project the
   // actual figure height so zooming in never hides the hat behind branches.
   const center=a=>{
     const q=cam.project([a.x,a.motion.level,a.z]);
     const px=.5*h*cam.lens[1]/q.d;
     return [w*q.u,h*(1-q.v)+px*(.508*a.h+a.lift),px*a.h];
   };
   const theatre=!!cam.framed;
   const A=theatre?[w*.5,h*.5,0]:center(hero),B=friend&&!theatre?blend(A,center(friend),attention):A;
   const sx=Math.abs(A[0]-B[0]),sy=Math.abs(A[1]-B[1]);
   const inner=Math.max(h*.101,Math.max(A[2],B[2])*.68);
   const outer=Math.max(1,Math.min((dim-Math.max(sx,sy))*.5-3,inner+h*.153));
   const x=Math.round((A[0]+B[0]-dim)*.5),y=Math.round((A[1]+B[1]-dim)*.5);
   const left=Math.max(0,Math.floor((dim-sx)*.5-outer)-2);
   const bottom=Math.max(0,Math.floor((dim-sy)*.5-outer)-2);
   const seesCut=cam.frustum((x+left)*2/w-1,(x+dim-left)*2/w-1,(y+bottom)*2/h-1,(y+dim-bottom)*2/h-1);
   if(!theatre){gl.bindFramebuffer(G.FRAMEBUFFER,cut);gl.viewport(-x,-y,w,h);
   gl.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);
   gl.enable(G.SCISSOR_TEST);gl.scissor(left,bottom,dim-2*left,dim-2*bottom);
   gl.uniform1i(u.reveal,1);
   for(const part of visible)if(seesCut(part.mesh))part.draw();
   transparent(shadows);people.draw();transparent(particles);
   gl.disable(G.SCISSOR_TEST);
   gl.invalidateFramebuffer(G.FRAMEBUFFER,[G.DEPTH_ATTACHMENT]);}
   gl.bindFramebuffer(G.FRAMEBUFFER,null);gl.activeTexture(G.TEXTURE4);gl.generateMipmap(G.TEXTURE_2D);
   gl.viewport(0,0,w,h);
   gl.disable(G.DEPTH_TEST);gl.bindVertexArray(null);
   gl.useProgram(post.p);gl.uniform2f(post.u.size,w,h);gl.uniform3f(post.u.patchUV,x,y,dim);
   gl.uniform4f(post.u.clearLine,A[0],A[1],B[0]-A[0],B[1]-A[1]);
   gl.uniform2f(post.u.fadeRadii,theatre?-2:Math.min(outer-h*.046,inner),theatre?-1:outer);
   gl.uniform1f(post.u.plate,cam.plate||0);
   gl.uniform1f(post.u.dusk,twilight);
   gl.uniform1i(post.u.terracePost,cam.terrace?1:0);
   gl.drawArrays(G.TRIANGLES,0,3);
 }
 return {show,paint,resize,get stats(){return {verts,triangles,drawCalls,w,h,cpu,aligned,error:gl.getError()}}};
}
