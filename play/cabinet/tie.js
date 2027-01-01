'use strict';
(()=>{
 const {T,V,PI,tau,sin,cos,sqrt,abs,pow,exp,mix,clamp,smooth,random,group,mesh,material,patch,grain,line,oval,label,surface,lathe,pipe,loop,block,ellipsoid,cylinder,panel,stamp,texture,weave,register}=Atelier;

 // The tie, paper holder and bag are three separately catalogued parts.
 const wine='#692c52',ink='#31261f',font='"Yu Mincho","PMingLiU","Songti TC",serif';
 const front=(group,w,h,x,y,z,tex,back=false)=>panel(group,material(0xffffff,.74,0,{map:tex}),w,h,x,y,z,0,back?PI:0);
 const stock=(c,w,h,col,wood=false)=>{
   const r=random(15);c.fillStyle=col;c.fillRect(0,0,w,h);
   for(let i=0;i<(wood?244:160);i++){
     const x=r()*w,y=r()*h;
     const stroke=wood?(i%2?'#9f48412b':'#ffe2ad5b'):'#9e6a4333';
     const a=Array.from({length:18},(_,i)=>[x+sin(y/25+i*.4)*(wood?2.2:.1),y+(wood?36:80)*(i-9)]);
     line(c,a,stroke,.3+r()*1.5);
   }
 };
 function bagSkin(reverse){
   return patch(390,990,(c,w,h)=>{
     stock(c,w,h,'#d69d84',true);
     if(reverse){
       const fold=[[133,157],[309,393],[391,233]];
       line(c,[[133,0],...fold],wine,3);
       line(c,[[306,357],[389,182]],wine,21);line(c,[[313,382],[389,224]],wine,9);
       c.save();c.translate(287,224);c.rotate(-.67);label(c,'〆',0,0,56,wine,font);c.restore();
       oval(c,119,460,70,49,'#a9331c',-.77);oval(c,119,460,65,44,'#edc488',-.77,3);
       c.save();c.translate(119,460);c.rotate(-.77);label(c,'榮',0,-13,29,'#ffe2aa',font);
       label(c,'8 . 1 . 12',0,13,19,'#ffe2aa',font);c.restore();
       Array.from('台北市榮町').forEach((a,i)=>label(c,a,w-30,805+26*i,19,wine,font));
     }else{
       line(c,[[0,244],[25,177],[w,177]],wine,22);line(c,[[0,282],[30,200],[w,200]],wine,9);
       oval(c,147,392,75,75,wine,0,13);
       label(c,'榮',147,398,115,wine,font);
       label(c,'菊',119,731,111,wine,font);label(c,'元',119,864,121,wine,font);label(c,'台 北 市 榮 町',122,952,23,wine,font);
     }
     grain(c,random(473),26);
   });
 }
 function folderSkin(back){
   return patch(404,1100,(c,w,h)=>{
     stock(c,w,h,'#e3c8a1');
     const color='#3d2922';
     if(!back){
       c.textBaseline='middle';c.textAlign='center';c.font='700 77px Georgia,serif';c.strokeStyle=color;c.lineWidth=3;
       c.strokeText('CRAVAT',201,224,314);
       label(c,'KIKUMOTO',202,945,48,color,'Arial');
     }else{
       oval(c,204,787,60,60,'#837970',0,6);
       label(c,'榮',204,790,81,'#837970',font);
     }
     grain(c,random(430),28);
   });
 }
 function jacquard(lining=false){
   return patch(448,640,(c,w,h)=>{
     c.fillStyle=lining?'#b49e84':'#1b181b';c.fillRect(0,0,w,h);
     const outline=lining?'#1a1817':'#70685c';
     for(let j=-1;j<82;j++)for(let i=-1;i<34;i++){
       const x=i*14+(j%2)*7,y=j*8;
       line(c,Array.from({length:7},(_,k)=>[x+5.23*sin(k*PI/3),y+5.1*cos(k*PI/3)]),outline,1.23);
     }
     for(let j=0;j<10;j++)for(let i=0;i<4;i++){
       const x=31+i*112+((j%2)*56),y=34+64*j;
       for(let k=0;k<5;k++)line(c,[[x-6-k*1.1,y-6+k*3],[x+9-k*.8,y+2+k*3]],['#8bb2c3','#a0bed3','#5884af'][k%3],2.5);
     }
     grain(c,random(83),19);
   });
 }
 register('tie',root=>{
   const bag=group(root),paper=group(root),tie=group(root);
   block(bag,material(0xba8770),11.2,.26+28.34,.47,0,0,0,.105);
   front(bag,11.09,28.53,0,0,.24,bagSkin(false));front(bag,11.09,28.53,0,0,-.24,bagSkin(true),true);
   block(paper,material(0xc5a577),10.7,29.9,.81,0,0,0,.13);
   front(paper,10.59,29.81,0,0,.41,folderSkin(false));front(paper,10.57,29.81,0,0,-.41,folderSkin(true),true);
   for(let i=0;i<5;i++)block(paper,material(i%2?0xe6c794:0x987258),.03,29.67,.127,-5.344,0,(i-2)*.126);
   const warp=material(0xd7ddeb,.52,.06,{map:jacquard(),...weave(16,43,.02)});
   const under=material(0xdbccc2,.75,0,{map:jacquard(true)});
   const trim=material(0x231e21,.72),thread=material(0x897864);
   const tab=patch(498,94,(c,w,h)=>{
     stock(c,w,h,'#eac9a3');
     line(c,[[41,7],[74,26],[74,68],[41,88],[8,68],[8,26]],'#671d1f',1,true);
     label(c,'榮',41,49,44,'#e7cdb1',font);
     label(c,'KIKUMOTO',277,36,47,ink,'Arial');
     label(c,'T A I H O K U',277,72,23,ink,'Arial');
     grain(c,random(13));
   });
   const knot=group(tie,0,0,.71);
   const pos=(u,v,back=0)=>{
     const t=u*2-1,x=t*4.75*(1-.34*v)+.31*sin(v*4);
     const y=-14.74+v*29.05+abs(t)*3.17*(1-v);
     const z=.47*cos(t*2.1)+.09*sin(t*7+v*2)+.21*cos(v*8)+.13*sin(y*.61)+.43*exp(-(((y-13)/2.4)**2));
     return [x,y,z-back,t*(1-.34*v)*.46+.46,(y+14.74)/16.55];
   };
   surface(knot,warp,48,98,(u,v)=>pos(u,v));
   surface(knot,under,48,32,(u,v)=>pos(u,v,.32));
   const selvedge=[];
   for(const s of [0,1]){
     surface(knot,warp,24,43,(u,v)=>{
       const x=s?(1-u*.507):u*.507;
       const a=pos(x,v,.34+.044*s);
       a[1]+=.05*u;a[2]-=.04*sin(u*PI);return a;
     });
     pipe(knot,trim,Array.from({length:55},(_,i)=>pos(s,i/54,.15)),.164);
     pipe(knot,trim,Array.from({length:25},(_,i)=>pos(.5+s*.005,i/24,.39)),.044);
   }
   pipe(knot,trim,Array.from({length:37},(_,i)=>pos(i/36,0,.14)),.16);
   pipe(knot,trim,Array.from({length:37},(_,i)=>pos(i/36,1,.14)),.154);
   const end=group(tie,.28,.09,-.63);end.rotation.z=.045;
   surface(end,warp,36,52,(u,v)=>{
     const x=2*u-1,y=-10.9+25.19*v+1.93*abs(x)*(1-v);
     return [x*(2.85+.23*v),y,.26*cos(v*8+x)+.08*cos(x*3),x*.28+.5,(y+13)/16.55];
   });
   const tag=group(end,0,-7.29,-.35);
   block(tag,material(0xdec4a1),4.99,.99,.095,0,0,0,.036);
   front(tag,4.9,.97,0,0,-.052,tab,true);
   for(let i=0;i<2;i++)pipe(tag,thread,[[-2.41,i-.48,-.057],[2.41,i-.48,-.057]],.018);
   const fold=group(tie,0,14.35,.22);
   surface(fold,warp,36,18,(u,v)=>[(u-.5)*6.2,.62*sin(PI*v),.76*cos(PI*v)+.36,u*.64,v*.12]);
   return {view:[.23,-.19],alt:[.17,.20],set(t){
     bag.position.set(9.38+2.36*t,0,-1.17);bag.rotation.z=-.095+.095*t;
     paper.position.set(-1.1+.93*t,.13,0);paper.rotation.z=.027*(1-t);
     tie.position.set(-8.93-2.61*t,0,1.21);tie.rotation.z=(1-t)*.142;
     tie.rotation.y=t*PI;
   }};
 });
})();
