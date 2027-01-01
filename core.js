'use strict';
// Right-handed world. X is east, Y is height and Z is south. Metres.
const PI=Math.PI, TAU=PI*2, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt;
const clamp=(x,a,b)=>Math.min(Math.max(x,a),b),mix=(a,b,f)=>a+(b-a)*f;
const ease=u=>(u=clamp(u,0,1),u*u*(3-2*u));
const smooth=(a,b,x)=>ease((x-a)/(b-a));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function rng(seed){
  return (a=0,b=1)=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return a+(b-a)*(seed/4294967296);
  };
}
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const blend=(a,b,t)=>add(mul(a,1-t),mul(b,t));
const unit=a=>mul(a,1/(Math.hypot(...a)||1));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const Y=[0,1,0], X=[1,0,0], Z=[0,0,1];
const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const tint=(h,k=1)=>mul(typeof h==='number'?rgb(h):h,k);
const white=[1,1,1];
const T={road:0,brick:1,grass:2,wood:3,slate:4,clay:5,stone:6,carved:7,herbs:8,altar:9,doors:10,tea:11,
 bamboo:12,trunk:13,crown:14,fern:15,flowers:16,leaf:17,lion:18,dragon:19,burner:20,baskets:21,lantern:22,flag:23,
 signs:24,flat:25};
const F={solid:0,plant:1,banner:2,hanging:3,water:4,person:5,land:6,mist:7,pollen:8,shadow:9,cast:10,
 leaf:11,wake:12,glimmer:13,glow:14,trail:15};
const standardUV=[[0,1],[1,1],[1,0],[0,0]];
function canvas2d(w,h){
 const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d',{willReadFrequently:false});
}
function ortho(x,y,z,height,width){return {x,y,z,height,width};}
const tilePixels=512;
function signCanvas(){
 const b=canvas2d(tilePixels,tilePixels);
 const g=b.createLinearGradient(0,0,512,0);
 g.addColorStop(0,'#190f0a');g.addColorStop(.5,'#442012');g.addColorStop(1,'#180d0c');
 b.fillStyle=g;b.fillRect(0,0,512,512);
 function centered(str,x,y,s,w=500,ink='#ffe2a3'){
   b.save();b.font='800 '+s+'px "DFKai-SB","BiauKai","STKaiti","KaiTi",serif';b.textAlign='center';b.textBaseline='middle';
   b.shadowColor='#100906';b.shadowOffsetX=2;b.shadowOffsetY=5;b.shadowBlur=5;
   b.fillStyle=ink;b.fillText(str,x,y,w);b.restore();
 }
 const r=rng(30);
 for(let y=0;y<512;y++){
   b.fillStyle='rgba(225,166,86,'+r(.01,.11)+')';b.fillRect(0,y,512,r(.2,1.1));
 }
 ['寺  山  龍','堂  安  永','號  春  益','渡　義'].forEach((s,i)=>{
   b.strokeStyle='#e6ac53'; b.lineWidth=5;b.strokeRect(8,7+i*128,496,114);
   b.strokeStyle='#a15d2e';b.lineWidth=2;b.strokeRect(16,15+i*128,480,98);
   for(let x of [27,485])for(let y of [26,102]){
     b.fillStyle='#c68b40';b.fillRect(x-6,y-6+i*128,12,12);
   }
   centered(s,256,i*128+66,91,393,i===0?'#ffdb83':'#ffe5a2');
 });
 return b.canvas;
}
// Mesh batches are assembled once. Only actors and small effects stream each frame.
const STRIDE=13;
class Mesh{
 constructor(name='part',cap=1024){
  this.name=name;this.buffer=new Float32Array(cap*STRIDE);this.index=new Uint32Array(cap*3);
  this.reset();
 }
 reset(){
  this.n=0;this.m=0;this.lo=[1e6,1e6,1e6];this.hi=[-1e6,-1e6,-1e6];
 }
 grow(prop){
  const a=this[prop],next=new a.constructor(a.length*2);next.set(a);this[prop]=next;
 }
 vertex(p,n,uv,col,id,flag){
  const off=this.n*STRIDE;
  if(off+STRIDE>this.buffer.length)this.grow('buffer');
  const a=this.buffer;
  for(let k=0;k<3;k++){
   a[off+k]=p[k]; a[off+3+k]=n[k]; a[off+8+k]=col[k];
   this.lo[k]=Math.min(this.lo[k],p[k]);this.hi[k]=Math.max(this.hi[k],p[k]);
  }
  a[off+6]=uv[0];a[off+7]=uv[1];a[off+11]=id;a[off+12]=flag;
  return this.n++;
 }
 tri(a,b,c){
  if(this.m+3>this.index.length)this.grow('index');
  this.index[this.m++]=a;this.index[this.m++]=b;this.index[this.m++]=c;
 }
 quad(a,b,c,d,id=T.flat,col=white,flag=F.solid,uv=standardUV,norm=null){
  const n=norm||unit(cross(sub(b,a),sub(d,a)));
  const base=this.n;
  const C=typeof col==='number'?rgb(col):col;
  const points=[a,b,c,d],multi=typeof C[0]!=='number',vary=typeof n[0]!=='number';
  for(let i=0;i<4;i++)this.vertex(points[i],vary?n[i]:n,uv[i],multi?C[i]:C,id,flag);
  this.tri(base,base+1,base+2);this.tri(base,base+2,base+3);
 }
 bounds(){
  this.mid=blend(this.lo,this.hi,.5);this.radius=Math.hypot(...sub(this.hi,this.mid));return this;
 }
}
function uvBox(u0=0,v0=0,u1=1,v1=1){
 return [[u0,v1],[u1,v1],[u1,v0],[u0,v0]];
}
function cameraBasis(x,z,yaw,pitch,distance,aspect,zoom,height=0){
 const f=[-sin(yaw)*cos(pitch),-sin(pitch),-cos(yaw)*cos(pitch)];
 const right=[cos(yaw),0,-sin(yaw)],up=cross(right,f);
 const center=[x,height,z],eye=sub(center,mul(f,distance));
 const lens=[(distance/6.25)*zoom/aspect,(distance/6.25)*zoom];
 return {x,z,center,eye,f,right,up,lens,yaw,pitch,distance,aspect,
  project(p){
    const v=sub(p,eye),d=dot(f,v);
    return {u:.5+.5*lens[0]*dot(v,right)/d,v:.5-.5*lens[1]*dot(v,up)/d,d};
  },
  ground(u,v,y=0){
    const r=add(f,add(mul(right,(u*2-1)/lens[0]),mul(up,(1-v*2)/lens[1])));
    const p=add(eye,mul(r,(y-eye[1])/r[1]));
    return {x:p[0],z:p[2]};
  },
  frustum(x0=-1,x1=1,y0=-1,y1=1){
    const planes=[
     sub(mul(right,lens[0]),mul(f,x0)),sub(mul(f,x1),mul(right,lens[0])),
     sub(mul(up,lens[1]),mul(f,y0)),sub(mul(f,y1),mul(up,lens[1])),f
    ].map(n=>[n,n.map(Math.abs),dot(n,eye)]);
    return m=>{
     for(let i=0;i<5;i++){
       const p=planes[i];
       if(dot(p[0],m.mid)+dot(p[1],m.half)<p[2])return false;
     }
     return true;
    };
  }
 };
}
