'use strict';
(()=>{
 const {T,V,PI,tau,sin,cos,sqrt,abs,pow,exp,mix,clamp,smooth,random,group,mesh,material,patch,grain,line,oval,label,surface,lathe,pipe,loop,block,ellipsoid,cylinder,panel,stamp,texture,weave,register}=Atelier;

 // NMTH 2012.023.0020 (later example, 1945–65), seven views. Dimensions in cm.
 // A single continuous woven shell. Its hollow is real, not a cap closing the brim.
 register('hat',root=>{
   const rand=random(84317);
   function rush(bump){
     return patch(512,512,(c,w,h)=>{
       const p=c.createImageData(w,h),a=p.data;
       for(let j=0;j<h;j++)for(let i=0;i<w;i++){
         const k=(j*w+i)*4,x=i/16+.07*sin(j*tau/h*2),y=j/24*1.125+.04*cos(i*tau/w*3);
         const t=y+.12*sin(x*PI*.5+y*PI*.5),u=x+t*.68,v=x-t*.85;
         const plait=sin(PI*u)*sin(PI*v);
         const side=plait>0?u:v;
         const flute=abs(sin(side*PI)),fibre=sin(side*PI*6)*.046+sin(side*PI*10)*.05;
         const tone=.57+.32*flute+.16*abs(plait)+.084*sin(t*tau)+fibre+rand()*.11-.055;
         const fleck=cos(PI*x/4+PI*y/3)*.027+.035*cos(PI*y*2/3);
         if(bump)a[k]=a[k+1]=a[k+2]=clamp((tone-.5)*1.7)*250;
         else{
           const val=tone+fleck;
           a[k]=229*val;a[k+1]=176*val;a[k+2]=115*val;
         }
         a[k+3]=255;
       }
       c.putImageData(p,0,0);
     },bump);
   }
   const straw=material(0xd7cac3,.73,0,{map:rush(false),bumpMap:rush(true),bumpScale:.13,vertexColors:true});
   const radial=(a,r,z,y)=>[sin(a)*r,y,cos(a)*z];
   function brim(a,v,under=false){
     const x=sin(a),c=cos(a);
     const r=8.83+v*6.27+.10*sin(a*4+.4)*v;
     const z=10+v*5.8+.095*sin(a*3-.5)*v;
     // One distinct upsweep runs across the rear-left portion of the brim.
     const lifted=2.92*exp(5.95*(cos(a-2.76)-1));
     const y=.15-.31*sin(v*2.5)+pow(v,2.18)*(.40+lifted+.47*pow(Math.max(0,c),6)+
       .5*pow(x,4)-.21*sin(a*3)+.14*cos(7*a));
     return radial(a,r,z,y-(under?.14:0));
   }
   const border=material(0xb67b43,.79),piping=material(0xdfaf72,.71);
   function tint(o,fn){
     const a=o.geometry.attributes.uv,n=a.count,colors=[];
     for(let i=0;i<n;i++){const t=fn(a.getX(i),a.getY(i),i);colors.push(t,t,t);}
     o.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   }
   for(let k=0;k<2;k++){
     const sheet=surface(root,straw,144,20,(u,v)=>[...brim(u*tau,v,k),u*15,v*2.7],true);
     tint(sheet,(u,v)=>(k?.72:1)*(.55+.43*smooth(v/.82)-.08*sin(u*2.4+.5)*sin(u*.86)));
   }
   loop(root,border,a=>brim(a,1,true),.062,144);
   loop(root,piping,a=>brim(a,1),.071,144);
   function band(a,t,dr=.245){
     const y=.21+t*2.89+.114*cos(2*a-.8)+.092*sin(a*4)-t*1.08*exp(13*(cos(a-1.598)-1));
     const ripple=.037*cos(5*a+t*3)+.026*sin(14*a-4*t)+.02*cos(a*9+t*8);
     return radial(a,8.87-.06*t+ripple+dr,10.04-.02*t+ripple+dr,y);
   }
   function crown(a,v){
     const c=cos(a),s=sin(a),front=Math.max(0,c),tip=pow(front,37),dip=exp(-(((c-.8)/.23)**2));
     const top=9.84+.36*tip-.68*dip-.20*cos(3*a)+.13*s;
     const bend=.065*cos(3*a-.3);
     function rim(){
       const r=6.88+bend-1.59*dip+.25*tip;
       return [r*s,top,(7.39-.96*dip+2.38*tip)*c-.85];
     }
     if(v<=.64){
       const q=v/.64,f=smooth((q-.27)/.73),g=smooth((q-.79)/.21);
       const [rx,ry,rz]=rim();
       const w=.053*sin(a*6+q)*sin(q*PI);
       return [mix((8.87-.36*q+w)*s,rx,.73*f+.27*g)+.14*f*(1-g)*s,
         mix(.04,ry,1-(1-q)**1.2),mix((10-.24*q+w)*c,rz,.73*f+.27*g)+.23*f*(1-g)*c];
     }
     const q=(v-.64)/.36,[rx,ry,rz]=rim(),t=.003+.997*(1-q);
     return [rx*t,mix(ry,7.98+.23*q+.04*sin(q*PI*4),smooth(q/.34)),mix(-1.27,rz,t)];
   }
   const head=surface(root,straw,144,68,(u,v)=>[...crown(tau*u,v),u*11,v*6.65],true);
   tint(head,(u,t)=>.91+.09*smooth(t/2)-.17*smooth((t-4.3)/.7)+.12*smooth((t-5.3)/.68));
   const inside=material(0x291b17,.72);
   surface(root,inside,112,6,(u,v)=>band(tau*u,v*.87,-.25),true);
   loop(root,inside,a=>radial(a,8.77,9.94,.077),.106,120);
   const ribbon=material(0x512e2b,.625,.11,{...weave(26,2,.035)});
   surface(root,ribbon,144,20,(u,v)=>band(u*tau,v),true);
   surface(root,ribbon,120,2,(u,v)=>{
     const [x,y,z]=band(u*tau,1);return [x*(1-v*.083),y-.08*v,z*(1-v*.083)];
   },true);
   const edge=material(0x261415,.8);
   for(const t of [0,1])loop(root,edge,a=>band(a,t,.26),.032,128);
   // A pinched silk bow and overlapping ends on the wearer's left.
   for(const side of [-1,1]){
     surface(root,ribbon,46,16,(u,v)=>{
       const a=PI*.5+.035+side*(.03+u*.44),h=(v-.5)*(.67+u*.23);
       return band(a,.414+h+.045*u,.56+.24*sin(u*PI)+.114*cos(v*4.9*PI)*(1-u*.68));
     });
     pipe(root,edge,[0,.25,.5,.75,1].map(v=>band(PI*.5+.035+side*.47,.48+(v-.5)*.9,.52)),.024);
   }
   surface(root,ribbon,24,16,(u,v)=>band(PI*.5+.035+.178*(u-.5),.047+v*.825,.809+.064*sin(u*PI)),false);
   return {view:[.635,.96]};
 });
})();
