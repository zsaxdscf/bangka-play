'use strict';
// The HUD projects points with cameraBasis.project. Keep the same basis and
// lens for both renderers, with a 0.42 m near plane and a 208 m far plane.
const Projection=(()=>{
 function camera(out,cam){
   const {right,up,f,eye,lens}=cam;
   for(let i=0;i<4;i++){
     const j=4*i;
     const x=i===3?-dot(eye,right):right[i];
     const y=i===3?-dot(eye,up):up[i];
     const z=i===3?-dot(eye,f):f[i];
     out[j]=x*lens[0];out[j+1]=y*lens[1];
     out[j+2]=z*1.00404663-(i===3?.84169959:0);
     out[j+3]=z;
   }
   return out;
 }
 function sun(solar,east,north,roof){
   const out=new Float32Array(16);
   const center=roof?[0,-1,-12]:[0,3,-6],extent=roof?[94,86,-112]:[61,53,-71];
   for(const [i,axis] of [east,north,solar].entries()){
     for(let k=0;k<3;k++)out[4*k+i]=axis[k]/extent[i];
     out[12+i]=-dot(center,axis)/extent[i];
   }
   out[15]=1;
   return out;
 }
 // In compatibility mode the GPU receives clip coordinates directly. Keep
 // w intact so clipping, perspective-correct textures and depth still work.
 function clip(input,n,M,out,first=0){
   for(let i=first*4,end=n*4;i<end;i+=4){
     const x=input[i],y=input[i+1],z=input[i+2];
     out[i]=M[0]*x+M[4]*y+M[8]*z+M[12];
     out[i+1]=M[1]*x+M[5]*y+M[9]*z+M[13];
     out[i+2]=M[2]*x+M[6]*y+M[10]*z+M[14];
     out[i+3]=M[3]*x+M[7]*y+M[11]*z+M[15];
   }
   return out;
 }
 // World positions are a tightly packed vec4 stream with no UV or tag
 // fields. Only explicitly animated vertices change after the initial copy.
 function pack(mesh,points,info,moving){
   const a=mesh.buffer;
   // Pack the flexible tips together. Preserve the original draw order,
   // including the two triangles of every sign and transparent card.
   const Index=mesh.n<=65535?Uint16Array:Uint32Array;
   let order=null;
   if(moving){
     for(let i=0,v=0;i<mesh.n;i++,v+=STRIDE){
       const t=a[v+12];
       if((t===1&&a[v+7]!==1)||((t===2||t===3)&&a[v+7]!==0)||
          t===11||t===71||(t===73&&a[v+1]>.58))moving.push(i);
     }
     if(moving.length){
       order=new Index(mesh.n);
       let live=0,fixed=moving.length;
       for(let i=0;i<mesh.n;i++)order[i]=moving[live]===i?live++:fixed++;
     }
   }
   for(let i=0,v=0;i<mesh.n;i++,v+=STRIDE){
     const to=order?order[i]:i,j=to*4,k=to*10;
     points[j]=a[v];points[j+1]=a[v+1];points[j+2]=a[v+2];points[j+3]=1;
     for(let c=0;c<10;c++)info[k+c]=a[v+c+3];
   }
   if(!moving)return mesh.index;
   const index=new Index(mesh.m);
   for(let i=0;i<mesh.m;i++)index[i]=order?order[mesh.index[i]]:mesh.index[i];
   return index;
 }
 function wind(mesh,points,moving,time){
   const a=mesh.buffer;
   for(let k=0;k<moving.length;k++){
     const i=moving[k],v=i*STRIDE,j=k*4;
     const x=a[v],y=a[v+1],z=a[v+2],mode=a[v+12];
     if(mode===73){
       const h=Math.max(0,y-.58);
       const X=x+.018*sin(2.34*time+x+.76*z)*h;
       points[j]=X;points[j+2]=z+.013*cos(2.87*time+.62*X+.33*z)*h;
     }else if(mode===71){
       const s=sin(time*2.98+x*5.6+z*2.1);
       points[j+2]=z+.077*s;points[j+1]=y+.046*s;
     }else{
       const strength=mode===1?(y>=2?.069:.022):mode===11?.09:.055;
       const wave=sin(time*1.45+z*.79+x*.61)+.42*sin(time*2.87+x*1.35);
       const t=mode===1||mode===11?1-a[v+7]:a[v+7];
       points[j]=x+strength*wave*t;
       points[j+2]=z+strength*.54*sin(time*2.35+x*.4+y)*t;
       if(mode===11)points[j+1]=y+strength*.43*wave;
     }
   }
 }
 return {camera,sun,clip,pack,wind};
})();
