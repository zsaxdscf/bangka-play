'use strict';
(()=>{
 const {T,V,PI,tau,sin,cos,sqrt,abs,pow,exp,mix,clamp,smooth,random,group,mesh,material,patch,grain,line,oval,label,surface,lathe,pipe,loop,block,ellipsoid,cylinder,panel,stamp,texture,weave,register}=Atelier;

 function sew(c,x1,y1,x2,y2,col,width,space=2){
   const l=Math.hypot(x1-x2,y1-y2),a=Math.atan2(y2-y1,x2-x1);
   for(let i=0;i<=l-space;i+=space*1.7){
     line(c,[[x1+i*cos(a),y1+i*sin(a)],[x1+(i+space)*cos(a),y1+(i+space)*sin(a)]],col,width);
   }
 }
 function blossom(c,x,y,r,hue){
   const rnd=random(833);
   c.save();c.translate(x,y);
   for(let i=0;i<5;i++){
     c.rotate(tau/5+.04);
     for(let j=0;j<38;j++){
       const q=j/37,s=sin(q*PI);
       const t=r*(.7+.23*sqrt(s)+.04*rnd());
       const a=(q-.5)*1.21;
       line(c,[[0,0],[r*.52*sin(a*.8),-r*.49],[t*sin(a),-t*cos(a)]],hue[j%hue.length],r*.032);
     }
   }
   oval(c,0,0,r*.15,r*.15,'#a05e27');
   for(let i=0;i<13;i++)oval(c,rnd()*r*.25-r*.125,rnd()*r*.24-r*.12,r*.033,r*.033,'#ffdf86');
   c.restore();
 }
 function embroidery(){
   return patch(1184,1088,(c,w,h)=>{
     const rnd=random(412);
     c.fillStyle='#e7a1ad';c.fillRect(0,0,w,h);
     for(let i=0;i<w;i+=2)line(c,[[i,0],[i,h]],i%4?'#fff7d628':'#6e43461c',1);
     for(let i=0;i<h;i+=3)line(c,[[0,i],[w,i]],'#fff6e626',1);
     for(let i=0;i<4;i++){
       const horiz=i%2===0,l=horiz?w:h;
       c.save();c.translate(i===1||i===2?w:0,i>=2?h:0);c.rotate(i*PI/2);
       c.fillStyle='#dc8699';c.fillRect(0,0,l,31);c.fillStyle='#f9b4bf';c.fillRect(0,0,l,27);
       line(c,[[0,2],[l,2]],'#ae656a',2);sew(c,1,23,l,23,'#b56064',1.8,5);
       c.restore();
     }
     const stems=[[[1016,934],[1011,900],[985,853],[961,824]],[[1013,902],[991,895],[934,861],[897,861]],
       [[1006,889],[1019,864],[1037,843],[1040,794]],[[979,884],[955,898],[920,903]]];
     for(const pts of stems){line(c,pts,'#915836',4.3);line(c,pts,'#fce2ab',2);}
     for(const [x,y,t,r]of [[968,865,-.8,14],[989,886,1,14],[937,891,-.6,11],[1038,839,-1,15],[1010,845,.68,16],[918,868,.21,10],[1023,910,.45,13]]){
       c.save();c.translate(x,y);c.rotate(t);
       for(let i=-9;i<=9;i++)line(c,[[i*r/10,2],[i*r/20,-r*1.6*sqrt(1-i*i/83)]],i%2?'#b78660':'#f2d8a6',1.7);
       c.restore();
     }
     blossom(c,969,822,30,['#1d4356','#548fa3','#12476b','#1f5b73']);
     for(const [x,y,r] of [[902,862,20],[1040,796,15],[950,897,10],[1024,880,14]])blossom(c,x,y,r,['#b65058','#ffd2c5','#d97981','#fce7c6']);
     grain(c,rnd,27);
   });
 }
 register('silk',root=>{
   const silk=material(0xebe6e5,.58,.06,{map:embroidery(),...weave(38,36,.018)});
   const coord=(u,v,t)=>{
     const a=PI*u,b=PI*v,d=1-t;
     const wrinkle=.15*sin(4*b+.5)*cos(7*a)+.08*cos(7*a+6*b)+.05*sin(12*b+2*a);
     const seam=x=>exp(-(((x-Math.round(x))/.061)**2));
     const y=.47*seam(4*u)-.19*seam(2*v)+.34*abs(sin(4*a))-.09;
     const fold=exp(-(((u-.22)/.095)**2))*(2.6+.9*sin(b*2+2))+
         exp(-(((u-.51+.025*v)/.14)**2))*1.64+exp(-(((u-.74-.043*v)/.08)**2))*(1.6+.68*cos(3*b));
     const edge=.29*sin(6*a)*pow(v,8)+.46*cos(5*b)*pow(abs(u-.5)*2,8);
     return [(u-.5)*(19.28-3.81*d)+(.25+.61*d)*cos(2.4*b+1)*sin(a)+.09*sin(7*b+3*a),
       wrinkle+.12*cos(4*a+3*b)+y*(.43+.32*d)+d*fold+edge*(.4+d),
       (v-.5)*17.84+.29*sin(2.5*a+3)+d*1.5*sin(1.68*a-.18)*sin(b+.92)+.12*cos(9*a)];
   };
   const cloth=surface(root,silk,108,88,(u,v)=>coord(u,v,0));
   const g=cloth.geometry,attr=g.attributes.position;
   const first=attr.array.slice(),delta=first.map((n,i)=>coord((Math.floor(i/3)%109)/108,Math.floor(i/(3*109))/88,1)[i%3]-n);
   return {view:[.93,-.41],alt:[1.46,0],set(t){
     for(let i=0;i<first.length;i++)attr.array[i]=first[i]+delta[i]*t;
     attr.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
   }};
 });
 // Fragment visible on 2003.003.0052 (front, back, cuff). The retail bolt is conjectural.
 function fruitPrint(){
   return patch(640,864,(c,w,h)=>{
     const r=random(51),blue='#214676';
     c.fillStyle='#eee8d4';c.fillRect(0,0,w,h);
     for(let i=0;i<w;i+=16){
       for(const [k,b,col] of [[0,3,blue],[4,1.5,'#4b6481'],[9,1,'#304b62'],[13,1,'#385069']])
         line(c,[[i+k,0],[i+k,h]],col,b);
     }
     function fruit(x,y,t){
       c.save();c.translate(x,y);c.rotate(t);
       line(c,[[-202,-211],[-17,-84],[67,-38],[142,24],[207,11]],blue,4);
       for(const [a,b,s]of [[-117,-152,-.13],[32,-55,.83],[-25,-86,-.25],[110,0,.26],[-61,-111,.67]]){
         c.save();c.translate(a,b);c.rotate(s);
         for(let i=0;i<3;i++){
           oval(c,0,-24,19,26,blue);line(c,[[0,-41],[0,0]],'#dcd8c7',2);
           for(let j=0;j<3;j++)line(c,[[-12,-19-j*7],[0,-12-j*7],[14,-19-j*7]],'#dcd8c7',1.2);
           c.rotate(.88);
         }
         c.restore();
       }
       for(const [a,b,rx,ry]of [[-6,-28,68,47],[19,3,74,54],[-33,10,73,67]]){
         const grad=c.createLinearGradient(a,b-ry*.6,a-6,b+ry);
         grad.addColorStop(0,blue);grad.addColorStop(.72,'#2b588a');grad.addColorStop(1,'#e2dabe');
         oval(c,a,b,rx,ry,grad);oval(c,a,b,rx,ry,blue,0,3);
       }
       for(let j=0;j<34;j++)oval(c,r()*119-69,r()*55-35,1+r()*2,4*r(),'#eee6cb98');
       c.restore();
     }
     for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
       fruit(116+i*w,142+j*h,.39);fruit(421+i*w,547+j*h,-.58);
     }
     grain(c,r,45);
   });
 }
 register('cloth',root=>{
   const blue=material(0xe6e5df,.91,0,{map:fruitPrint(),...weave(13,14,.035)});
   const edge=material(0xc7bc9d,.94),dark=material(0x7f785f,.88),thread=material(0xd5c6a3);
   const roll=group(root,0,3.65,-3.22);
   // Horizontal axis. Work from the tight spiral out to the length on the counter.
   const winding=(x,t)=>{
     const a=t*PI*19.32,r=1.49+t*2.08;
     return [x,r*cos(a),r*sin(a)];
   };
   for(const s of [-1,1]){
     const disc=cylinder(roll,edge,3.53,.062,s*9.97,0,0,80);disc.rotation.z=PI/2;
     const ring=cylinder(roll,dark,1.47,.127,10*s,0,0);ring.rotation.z=PI/2;
     const hole=cylinder(roll,material(0x473b29),.84,.135,10*s,0,0);hole.rotation.z=PI/2;
     pipe(roll,thread,Array.from({length:510},(_,i)=>winding(10.017*s,i/509)),.077,false,510,5);
     loop(roll,dark,a=>[10.014*s,3.53*cos(a),3.53*sin(a)],.025);
   }
   surface(roll,blue,16,100,(u,v)=>{
     const a=v*2*PI,r=3.57+.107*v;
     return [20*(u-.5),r*cos(a),r*sin(a),u*2.35,-1.91*v];
   });
   const sheet=surface(root,blue,55,62,(u,v)=>{
     const q=v*.52,a=q*PI*1.93,f=smooth((v-.76)*5),r=3.76;
     const z=-3.22+r*sin(a)*(1-f)+f*(v-.70)*5.6;
     return [20*(u-.5),3.65+r*cos(a)*(1-f)-f*3.48+.07*sin(u*18+v),z,u*2.35,-v];
   });
   // Lay a short tail out from the bottom of the roll with a gently curling hem.
   surface(root,blue,76,64,(u,v)=>[(u-.5)*20,
      .14+(.21+.24*sin(v*4))*sin(u*PI*4+v*2)*v+.22*sin(v*13+u*4)*v*v+1.03*pow(v,12)*(.65+.41*cos(u*11)),
      -3.05+v*13.62+.28*sin(u*6+.35)*v*v,u*2.35,1-1.19*v]);
   return {view:[.72,-.59]};
 });

 // Taishō cotton sash, The Met 1981.411.1. Model the repeated warp and
 // cut weft bands rather than putting a picture of a folded belt on a box.
 function checks(){
   return patch(768,840,(c,w,h)=>{
     const r=random(312);
     const hcols=['#161521','#988277','#cab092','#4e3c30','#7c655a','#1f1a18','#a59585','#3d3536'];
     for(let j=0;j<80;j++){
       for(let x=0;x<4;x++){
         const x0=x*192,k=(Math.floor(j/5)+(x%2?4:0))%8;
         c.fillStyle=hcols[k];c.fillRect(x0,j*h/80,192,h/80+1);
         c.fillStyle=k===0?'#143145':k===5?'#162733':'#3e5d6d';
         c.fillRect(x0+132,j*h/80,60,h/80+1);
       }
     }
     for(let y=0;y<h;y+=4){
       line(c,[[0,y],[w,y]],r()>.38?'#0d090cad':'#fef5d750',r()*1.7+1);
     }
     for(let i=0;i<w;i+=4){
       line(c,[[i,0],[i,h]],r()>.47?'#03020abd':'#d2d4ba64',1.7+r());
       for(let j=0;j<80;j++){
         const y=j*h/80+(i%8)*.9;
         line(c,[[i,y],[i+.1,y+4]],'#fbe1b057',1.9);
       }
     }
     grain(c,r,46);
   });
 }
 register('kimono',root=>{
   const cotton=material(0xffffff,.89,0,{map:checks(),...weave(22,38,.023)});
   const piping=material(0x27232b,.91);
   const path=[];
   // Seven long concertina folds, then a shorter turned end.
   for(let i=0;i<=6;i++){
     const side=i%2===0?1:-1;
     const z=(18.27-i*.17)*side;
     if(!i)path.push([.33,-18.27]);
     const y=.33+i*.86;
     path.push([y+.07,z-side*6.4],[y,z-side*1.2]);
     if(i<6)for(let j=0;j<=10;j++){
       const a=j*PI/10;
       path.push([y+.43-.43*cos(a),z+.44*side*sin(a)]);
     }
   }
   path.push([5.81,17.73],[6.4,17.45],[7.14,15],[7.34,10],[6.96,6.8]);
   const sweep=new T.CatmullRomCurve3(path.map(([y,z])=>new V(0,y,z)));
   const samples=sweep.getSpacedPoints(520);
   function p(u,i){
     const {y,z}=samples[i],k=i/520;
     return [(u-.5)*15.9+.47*sin(k*10-z*.029)+smooth((k-.936)/.064)*3.75,
       y+.13*sin(PI*3*u+.08*z)+.18*sin(PI*u)*cos(PI*4*k)+.03*sin(12*PI*u+.8*z),
       z+.19*cos(1.9*PI*u)+smooth((k-.94)/.06)*(u-.5)*4.1,u,k*16.23];
   }
   surface(root,cotton,27,520,(u,v,i,j)=>p(u,j));
   for(const s of [0,1])pipe(root,piping,samples.map((v,i)=>p(s,i).slice(0,3)),.097,false,600,5);
   const edge=material(0x64503d);
   for(let i=0;i<4;i++)pipe(root,edge,Array.from({length:36},(_,j)=>{
     const [x,y,z]=p(j/35,520);return [x,y+.058*i,z-.153*i];}),.091);
   return {view:[.67,1.03]};
 });
})();
