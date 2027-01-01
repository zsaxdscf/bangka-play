'use strict';
// Character art for 北二中. Coordinates here are two pixels to one pool
// unit, with the shoulder line at (0,0). No game state or random draws.
const PoolCast=(()=>{
 const {sin,cos,round,min,max,floor,PI}=Math;
 const outline='#14152b',night='#261c30',ivory='#fff7d6',ice='#b9fcf3';
 const roster=[
   // Cap from shadow to sun, wool kit, skin, hair and iris. Order matches
   // the school roll — Ah Chuan, Ching-po, Takahashi, Hai-ming, Naoya.
   ['87311e c45515 fb9f12 ffd338 fff398','101a3a 1d3463 254d99 387bd1 69c5ef','863834 c25b39 ec8953 ffb875 ffda94 fff1bd','361f28 643433 965439','7e3d25'],
   ['692133 a42431 e23b30 ff7241 ffb669','351934 721f39 af2e41 e54643 ff8860','853435 ba543b eb8057 ffb376 ffda9c fff2c5','43212c 723132 b85537','9b3929'],
   ['391e57 582596 8244c6 b277ef f1c4ff','211e48 423169 654499 906ccc d5b7ff','84363d b65643 e88761 ffbf8b ffe0ac fff3c4','26223b 37345a 65618c','414a74'],
   ['10323a 0b5a4a 118857 39bb70 8cef96','111f39 0f384a 106062 179180 67dcac','702b2b a04130 cf613e eb8c55 ffbc73 ffe09a','241f2d 383040 625064','55322e'],
   ['742335 b4292d e84f34 ff8452 ffc493','301e36 73233c b03439 e65438 ff9764','803639 b35a38 eb8b4d ffb773 ffda96 fff3c0','362434 573033 854634','713728']
 ].map(([cap,kit,skin,hair,iris],n)=>{
   const colors=s=>s.split(' ').map(x=>'#'+x);
   return {n,cap:colors(cap),kit:colors(kit),skin:colors(skin),hair:colors(hair),iris:'#'+iris};
 });
 function who(p){return roster[p.i?(p.look===PoolMatch.friend?4:1+PoolMatch.rivals.indexOf(p.look)):0];}

 // Hard-edged scanlines for pixel clusters. Heads are painted once per
 // expression and shared by the live sprites and the two score portraits.
 function sheet(w,h){
   const el=document.createElement('canvas');el.width=w;el.height=h;
   const g=el.getContext('2d');g.imageSmoothingEnabled=false;return g;
 }
 function tools(g){
   function block(c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h));}
   function oval(c,x,y,a,b=a){
     x=round(x);y=round(y);b=round(b);
     g.fillStyle=c;
     for(let i=-b;i<=b;i++){
       const half=round(a*Math.sqrt(1-i*i/((b+.32)*(b+.32))));
       g.fillRect(x-half,y+i,half*2+1,1);
     }
   }
   function shape(c,...xy){
     let top=1e3,bottom=-1e3;
     for(let i=1;i<xy.length;i+=2){top=min(top,xy[i]);bottom=max(bottom,xy[i]);}
     g.fillStyle=c;
     const hits=[];
     for(let y=Math.ceil(top);y<bottom;y++){
       hits.length=0;
       for(let j=xy.length-2,i=0;i<xy.length;j=i,i+=2){
         const a=xy[i+1],b=xy[j+1];
         if((a<=y&&b>y)||(b<=y&&a>y))hits.push(round(xy[i]+(xy[j]-xy[i])*(y-a)/(b-a)));
       }
       if(hits.length>2)hits.sort((a,b)=>a-b);
       for(let k=1;k<hits.length;k+=2){
         const a=hits[k-1],b=hits[k];g.fillRect(min(a,b),y,max(1,Math.abs(b-a)),1);
       }
     }
   }
   function stroke(c,d,...xy){
     g.fillStyle=c;
     for(let i=2;i<xy.length;i+=2){
       const x=xy[i-2],y=xy[i-1],a=xy[i]-x,b=xy[i+1]-y;
       const n=max(1,Math.ceil(max(Math.abs(a),Math.abs(b))));
       for(let j=0;j<=n;j++)g.fillRect(round(x+j*a/n)-floor(d/2),round(y+j*b/n)-floor(d/2),d,d);
     }
   }
   return {block,oval,shape,stroke};
 }

 const masks=new Map();
 function portrait(a,mood){
   const key=a.n+':'+mood;
   if(masks.has(key))return masks.get(key);
   const g=sheet(56,52),{shape:P,stroke:L,oval:O,block:B}=tools(g);
   const {n,cap:c,hair:h,skin:s}=a;
   const captain=n===3,friend=n===4,bold=n===1,quiet=n===2;
   const pained=mood==='hit',won=mood==='win'||mood==='respect',tired=mood==='gasp',clench=mood==='effort';
   const ready=mood==='ready'||mood==='grin',spent=mood==='spent',blink=mood==='blink'||spent;
   const d=outline;
   // The open ear and temple overlap a different nape silhouette on each cap.
   P(d,6,18, 43,13, 46,23, 46,29, 49,32, 47,35, 46,35,
      46,39, ...(captain?[46,45,42,48,27,48,17,43]:bold?[46,42,41,46,33,47,23,46,15,42]:quiet?[41,44,36,48,33,48,17,42]:[42,44,37,47,30,47,18,43]),
      13,39,...(friend||bold||captain?[7,37,4,32,4,22]:[10,40,11,37,5,38,7,34,2,33,4,30,1,25,5,26]));
   P(h[0],6,20,22,23,19,39,15,36,12,37,12,34,8,35,9,32,5,31,8,29,5,26);
   P(h[1],6,26,15,28,13,34,9,34,11,32,7,31,10,30);
   if(!captain&&!bold&&!friend){
     P(d,13,31,20,31,22,45,16,41,13,42,14,39,9,42,10,36);
     P(h[0],14,37,18,34,19,41,16,38,13,40);
   }
   // Cheek, chin, nose and cast shadow under the cap.
   if(bold){
     P(s[1],14,35,44,32,44,42,39,45,24,44,15,40);
     P(s[3],18,31,44,35,44,41,39,43,27,43,22,40);
   }
   if(captain){
     P(s[0],18,36,44,35,44,44,41,46,28,46,19,42);
     P(s[2],25,36,44,35,44,42,41,45,32,45);
     P(h[0],5,21,11,20,9,32,6,33,6,28);
   }
   P(s[0],13,18,42,16,44,22,44,30,47,32,45,34,44,34,44,39,40,43,36,45,30,45,18,40,14,35);
   P(s[2],15,18,42,18,44,22,44,30,47,32,44,34,44,39,40,43,34,44,25,41,19,38,16,33);
   P(s[3],19,18,42,18,43,24,43,30,46,32,43,33,43,39,40,42,32,43,24,39,21,34);
   P(s[4],21,19,42,17,43,22,38,26,39,31,42,33,38,35,41,39,37,42,32,41,25,37,23,31);
   P(s[3],21,26,33,26,33,31,29,34,24,34,21,32);
   P(s[1],15,16,42,15,43,20,37,19,36,23,33,20,28,23,29,20,24,23,20,27,17,27);
   P(s[2],20,18,34,19,34,20,27,21,21,24);
   B(s[5],32,40,5,1);
   P(s[2],37,28,39,29,41,32,39,34,35,33,38,32);
   B(s[1],37,33,3);B(s[5],38,30,2,2);B(s[4],40,31,2);
   O(d,13,31,6,6);O(s[1],13,31,5,5);O(s[3],13,30,4,4);
   B(s[5],11,27,4);B(s[4],10,28,2,3);B(s[0],12,30,3,3);
   B(s[2],11,31,3,2);B(s[3],14,32,3,3);B(s[4],13,34,3);
   if(captain){
     P(s[1],18,35,26,40,32,43,38,44,31,45,23,42);
     B(s[2],41,20,2,2);B(s[4],27,36,3);
   }
   if(bold){
     // A plaster with two vents, visible in profile.
     P(s[1],19,35,27,31,31,35,22,41);
     P('#fff8d9',19,35,27,31,30,35,22,40);
     B('#c48555',23,35,1);B('#c48555',26,33,1);B('#fffad2',21,35,2);
   }else if(friend){
     for(const [x,y] of [[22,33],[26,34],[24,35],[29,33],[31,35],[41,33],[43,32]])B(s[1],x,y);
   }else{
     B(s[2],23,33,4,1);B(s[2],27,32,3,1);B(s[4],24,32,3);
     if(!captain)B('#ffac74',25,34,4);
   }
   function eye(x,far){
     const w=far?7:(bold||captain)?11:12;
     const hard=(captain||clench)&&!won,soft=(ready||won)&&!captain&&!quiet;
     const top=quiet?26:hard?25:bold&&ready&&!far?23:24;
     // 阿泉的下眼瞼上提一格，保留上眼線、眉形與視線方向。
     const bottom=(quiet?29:hard?30:friend?32:31)-(n===0?1:0);
     const lid=far?x-1:x+1;
     if(blink||pained||won){
       if(won)L(d,2,x,28,x+2,26,x+w-3,25,x+w-1,27);
       else if(pained)L(d,2,x+(far?w:0),25,x+(far?0:w),28,x+(far?w-1:1),31);
       else L(d,2,x,27,x+3,29,x+w-4,29,x+w-1,28);
     }else if(bold&&mood==='ready'&&far){
       L(d,2,x,28,x+3,26,x+w-2,26);
     }else{
       P(s[1],x-1,top+1,x+w-1,top-1,x+w,bottom-1,x+w-2,bottom+1,x+3,bottom+1);
       P('#fffbe2',x,top,x+w-1,top,x+w,bottom-1,x+w-2,bottom,x+2,bottom,x,bottom-2);
       B('#e6e3c8',x+1,top,w-2);
       const u=x+w-(far?4:6);
       B(d,u-1,top,far?4:6,bottom-top);
       B(a.iris,u,top+1,far?3:4,bottom-top-1);
       B(d,u+1,top+1,far?2:3,max(1,bottom-top-2));
       if(!quiet){B(captain?'#ad542f':'#cc6935',u,bottom-1,far?2:3);B('#fff',u+1,top+1,far?1:2,hard?1:2);}
       else B('#fffee3',u+1,top+1,2);
       L(d,2,x+(far?0:-1),top+1,x+1,top,x+w-2,top,x+w,top+(far?0:1));
       if(!far){B(d,lid-2,top,3);B(h[0],x+1,bottom,3);B(s[2],x,bottom-1,1);B(s[1],x,top+1);}
     }
     if(won){
       L(h[0],2,x,22,x+3,20,x+w-1,21);
     }else if(tired||spent){
       L(h[0],2,x,far?20:22,x+w-1,far?22:19);
     }else{
       const i=far?x:x-2,k=far?x+w:x+w+1;
       const a=soft?19:18,b=soft?21:quiet?23:22;
       P(d,i,far?b-1:a,k,far?a:b-1,k,far?a+3:b+2,i,far?b+2:a+2);
       if(captain||clench)L(d,2,i+1,far?b:a+2,k-1,far?a+2:b);
       if(!far&&!quiet&&!(bold&&ready))L(s[4],1,i+4,top-2,k-2,top-2);
       if(captain&&!far)L(s[3],1,i+4,18,i+6,23);
     }
   }
   eye(bold||friend?21:22,false);eye(38,true);
   // Mouth shapes are readable at one centimetre on a phone.
   if(spent){
     L(night,2,30,39,33,37,38,37,40,38);B(s[1],31,39,2);
     B('#e3feff',21,30,2,4);B('#69b0ce',21,33,2,2);
   }else if(won||pained||tired){
     const l=won?26:pained?28:31;
     P(night,l,35,41,35,40,40,38,42,l+4,42,l+1,39);
     if(!tired)B(ivory,l+2,36,39-l,2);
     B('#cd3d3e',l+4,39,35-l,2);B('#ff8365',l+5,39,34-l,1);
   }else if(ready&&bold){
     P(night,27,34,32,36,42,35,38,41,33,41,30,39);
     P(ivory,29,36,40,36,38,38,31,38);
     B('#fd886d',33,39,4);
   }else if(clench||(ready&&friend)){
     P(night,27,35,40,35,41,38,39,40,33,40,29,38);
     P(ivory,29,36,39,36,40,38,37,39,32,38);
     B('#bf6b4c',30,37,2);B('#bf6b4c',38,37,2);
   }else if(ready&&!captain){
     L(h[0],1,29,36,32,37,37,37,40,35);B(s[0],31,37,6);B(s[5],33,38,4);
   }else{
     L(s[0],1,30,38,33,37,39,37,40,38);
     B(night,32,37,7);B(s[5],34,39,4);
   }
   // Swept fringe, cropped temples, or unruly locks peeking below the band.
   if(n===0){
     P(d,6,18,38,14,35,20,31,23,32,18,26,22,27,19,20,26,21,31,16,28,15,25,10,26);
     P(h[0],8,18,33,16,26,20,27,18,18,24,19,28,16,25,10,24);
     P(h[1],10,18,22,16,17,21,11,23,14,20);
     L(h[2],1,10,21,17,19);L(h[1],1,21,20,25,18);
     P(d,4,18,10,18,10,25,3,29,0,27,4,25,1,24);
     P(h[1],6,19,10,19,7,25,3,26,6,23,4,23);
     P(d,9,34,14,37,20,41,15,43,16,40,10,42,11,39,5,40,8,37);
     L(h[1],1,10,36,13,38,11,39);
   }else if(quiet){
     P(d,5,14,37,14,34,19,26,24,28,20,18,29,19,33,15,28,14,24,9,26);
     P(h[0],8,16,33,16,23,21,25,18,17,26,14,23,10,24);
     P(h[1],6,19,24,16,17,22,15,20,8,23);L(h[2],1,10,20,17,18);
   }else if(captain){
     P(d,4,17,21,14,18,20,19,30,15,25,9,26,7,29);
     B(h[1],11,18,4,5);B(h[0],14,19,3,5);B(h[2],10,21,3);
   }else if(bold){
     P(d,6,15,35,14,35,19,29,17,25,20,24,18,22,20,19,20,17,25,14,22,9,26,5,24);
     P(h[1],7,20,18,16,16,21,8,24);B(h[2],8,20,3);
     B(h[0],6,28,2,4);B(h[1],7,27);B(h[1],10,24);
   }else{
     P(d,5,14,29,14,34,19,26,17,22,21,22,18,17,23,18,27,14,25,10,25,6,29);
     P(h[0],8,17,24,16,18,20,13,24,9,24);B(h[1],11,19,6,2);B(h[2],12,19,3);
   }
   if(mood==='respect'){
     // The captain takes off his cap when he gives the last leg to Ah Chuan.
     P(d,4,27,1,20,4,20,2,14,6,14,7,8,13,9,14,5,20,6,24,2,29,5,36,3,37,7,44,5,43,10,48,12,45,15,47,21,41,19,40,16,34,18,31,16,27,19,26,16,19,21,15,25,10,24);
     P(h[0],6,23,4,16,10,16,8,11,16,12,16,7,21,9,24,5,29,8,35,6,33,10,42,8,39,12,44,13,42,16,36,14,34,16,26,14,21,17,16,16,12,21);
     P(h[1],9,17,10,13,15,14,18,10,23,11,25,7,29,10,36,9,34,12,24,12,18,14,12,15);
     L(h[2],1,8,18,12,15,13,17,21,13);B(h[2],21,10,3);B(h[2],28,9,3);
     B('#c2f5ff',7,23,2,2);B('#c2f5ff',44,16,1,2);
     masks.set(key,g.canvas);return g.canvas;
   }
   // Curved knit panels and different team insignia.
   P(d,3,18,4,12,6,8,11,4,17,2,26,1,35,2,41,5,45,9,47,14,47,18,35,17,23,18,12,21,4,23);
   P(c[0],5,17,6,12,8,9,13,5,19,4,29,3,37,5,42,8,45,13,45,16,28,16,14,19,5,21);
   P(c[1],7,15,9,10,14,6,24,3,34,4,41,7,45,13,31,14,14,17,7,20);
   P(c[2],9,14,12,8,19,5,27,3,36,5,41,8,44,13,25,13,14,16);
   P(c[3],14,12,17,7,23,4,32,4,39,7,43,12,32,11,21,13);
   P(c[4],19,8,23,5,31,5,36,7,28,7,25,9);
   L(c[4],1,9,10,14,6,21,4);B(ivory,14,7,3);B(ivory,19,5,3);
   if(friend){
     P('#d69b82',8,14,11,9,17,5,27,3,36,5,41,8,45,13,20,15,11,17);
     P(ivory,14,12,16,7,24,4,34,4,40,7,43,11,29,11,17,14);
     O(ivory,33,9,9,4);O(c[2],33,9,4,3);
     L(ivory,1,10,14,16,9,22,7);
   }else if(bold){
     P(c[0],16,5,22,3,17,8,13,17,9,18,11,11);
     P(ivory,17,5,23,3,18,8,15,15,11,16,13,10);
     P('#ffd385',8,18,29,13,45,13,45,15,29,15,8,20);
   }else if(quiet){
     L('#e9cbff',2,6,16,22,11,33,10,44,10);
     L(ivory,1,7,18,22,13,33,12,44,12);
     B(c[4],10,11,3,2);B(ivory,13,10,2);
   }else{
     L(c[1],1,13,16,15,10,19,6,24,3);
     L(c[4],1,14,15,16,10,21,5);
     L('#b7a482',3,6,19,21,15,32,14,44,14);
     L(ivory,2,8,18,22,15,32,14,44,14);
     if(captain){
       P('#124343',6,14,14,7,23,13,20,16,14,12,8,17);
       L(ivory,2,7,14,14,9,21,13);L('#e0b457',1,10,14,14,11,17,13);
       P('#754022',33,4,35,8,39,8,36,11,37,15,33,13,29,15,30,11,27,8,31,8);
       P('#ffdb59',33,5,35,8,38,8,35,10,36,13,33,12,30,13,31,10,29,8,32,8);
       B(ivory,32,8,2,2);
     }else{
       // Ah Chuan's five-petal school pin, sewn to the yellow cloth.
       O('#8d321e',34,10,6,5);O('#e64129',34,10,5,4);
       for(const [x,y] of [[34,7],[31,9],[37,9],[32,12],[36,12]])B(ivory,x-1,y-1,2,2);
       B('#ffce35',33,9,2,2);
     }
   }
   B('#fffce9',8,14,2,2);B(c[4],7,16,1,2);B(s[5],21,30);B('#fff6cc',23,31);
   masks.set(key,g.canvas);
   return g.canvas;
 }
 // Model each pose from the same shoulder and hip joints. A limb has a
 // tapered silhouette, a separate knuckle/foot and a strip of pool light.
 function limb(pen,a,start,joint,end,far,leg){
   const {oval:O,shape:P}=pen,s=a.skin;
   const r0=leg?6:5,r1=leg?4.6:4,r2=leg?3.6:3.65;
   const [x,y]=joint;
   function link([x,y],[u,v],r,q,color,bias=0){
     const length=Math.hypot(u-x,v-y)||1;
     const h=(y-v)/length,k=(u-x)/length;
     const lo=bias>0?bias:0,up=min(bias,0);
     P(color,x-h*(r-lo),y-k*(r-lo),x+h*(r+up),y+k*(r+up),
          u+h*(q+up),v+k*(q+up),u-h*(q-lo),v-k*(q-lo));
   }
   // Continuous exterior first so the elbow is never cut by a black seam.
   function layer(color,pad){
     const u=r0+pad,v=r1+pad,w=r2+pad;
     link(start,joint,u,v,color);link(joint,end,v,w,color);
     O(color,...start,u,round(u));O(color,x,y,v,round(v));O(color,...end,w,round(w));
   }
   layer(outline,1.65);layer(s[0],0);
   const shade=s[far?1:2],lit=s[far?2:3],rim=s[far?3:4];
   const fold=(start[0]-x)*(end[0]-x)+(start[1]-y)*(end[1]-y)>4;
   const shift=([u,v],j=1)=>[u-j*.55,v-j];
   const a0=shift(start),a1=shift(joint),a2=shift(end);
   link(a0,a1,r0-1,r1-.72,shade);link(a1,a2,r1-1,r2-.6,shade);
   O(shade,...a0,r0-1);O(shade,...a1,r1-1);
   const middle=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
   const sh=shift(start,1.7),arm=shift(middle(start,joint,.66),1.35);
   link(sh,arm,r0-2,r1-2,lit);O(lit,...sh,r0-2);
   if(!leg&&fold){
     // Foreshortened guard. The nearer wrist crosses over the upper arm.
     link(middle(joint,end,.26),end,r1+1,r2+1,outline);
     link(joint,end,r1-.1,r2-.1,s[0]);
     link(a1,a2,r1-1.1,r2-.6,shade);
   }
   link(shift(middle(joint,end,.13),1.4),shift(end,1.3),r1-1.5,r2-2,lit);
   O(rim,...shift(start,r0-1.9),2,1);
   link(shift(middle(joint,end,.15),2.5),shift(middle(joint,end,.69),2.5),1,.8,rim);
   if(!far){
     O(s[4],x-1,y-2,2,1);O(ice,x+1,y+round(r1)-1,1,0);
     if(!leg&&!fold)O(s[5],...shift(start,3),1,0);
   }
 }

 function extremity(pen,a,[x,y],angle,kind,far){
   const s=a.skin,d=outline;
   const shade=s[far?1:2],color=s[far?2:3],light=s[far?3:4];
   const c=cos(angle),b=sin(angle);
   const path=(color,...pts)=>{
     for(let i=0;i<pts.length;i+=2){
       const u=pts[i],v=pts[i+1];pts[i]=x+c*u-b*v;pts[i+1]=y+b*u+c*v;
     }
     pen.shape(color,...pts);
   };
   if(kind==='foot'){
     path(d,-5,-2, -1,-6, 6,-4, 10,-1, 11,3, 8,6, -4,6,-6,3);
     path(s[0],-4,-2,0,-5,6,-2,9,0,9,3,7,4,-3,4,-4,2);
     path(shade,-4,-1,-1,-4,6,-2,9,0,8,3,-3,2);
     path(color,-4,-1,-1,-4,5,-2,8,0,3,1,-3,1);
     path(light,-1,-3,3,-3,6,-1,0,-1);
     path(s[0],6,1,7,1,7,3,6,3);
   }else if(kind==='open'){
     path(d,-5,-4, 1,-4,4,-7,8,-7,8,-4,13,-3,15,-1,14,2,8,5,-3,5,-5,3);
     path(s[0],-4,-3,3,-3,5,-5,7,-5,5,-2,12,-2,13,1,7,3,-3,3);
     path(shade,-5,-2,4,-3,11,-2,13,0,5,2,-4,1);
     path(color,-4,-2,3,-2,10,-1,11,0,1,1,-5,1);
     path(light,0,-2,8,-2,10,-1,1,0);
     path(s[0],5,0,12,0,11,1,5,1);
   }else if(kind==='grip'){
     path(d,-4,-4,-1,-6,4,-10,7,-9,7,-7,12,-6,14,-3,10,-2,13,0,12,3,9,5,1,6,-4,4);
     path(s[0],-4,-3,0,-4,4,-8,6,-8,5,-5,11,-5,11,-3,5,-2,10,0,9,3,2,4,-4,2);
     path(shade,-5,-3,-1,-3,4,-8,5,-7,3,-4,10,-5,11,-3,5,-2,6,1,1,2,-3,1);
     path(color,-5,-3,0,-3,4,-7,3,-4,8,-5,8,-3,4,-2,0,1,-4,1);
     path(light,0,-2,4,-5,2,-2);path(s[2],5,0,11,0,9,2,5,2);
   }else{
     // Squared knuckle silhouette, thumb folds over the curled fingers.
     path(d,-7,-2,-5,-7,-2,-8,5,-8,9,-5,9,3,6,7,-2,7,-7,3);
     path(s[0],-6,-3,-4,-6,-1,-6,4,-6,7,-4,7,3,5,5,-2,5,-6,2);
     path(shade,-6,-3,-4,-6,4,-6,7,-4,7,1,2,2,-1,4,-4,3);
     path(color,-6,-2,-4,-6,4,-6,7,-4,6,0,-1,0,-4,2);
     path(light,-4,-5,-2,-6,4,-6,6,-4,2,-4,1,-2,-4,-2);
     path(s[0],-4,0,1,-1,4,1,4,3,1,4,0,2,-4,2);
     path(color,-4,0,0,0,3,2,0,3,-4,2);
     path(s[1],4,-3,5,-3,5,1,4,1);
     path(light,-4,0,-1,0,0,1,-4,1);
     if(!far){path(s[5],-3,-5,1,-5,1,-3,-3,-3);path(s[1],2,-6,3,-6,3,-4,2,-4);}
   }
 }
 function jersey(pen,a,origin,hip,wide){
   const [x,y]=origin,[dx,dy]=[hip[0]-x,hip[1]-y],len=Math.hypot(dx,dy)||1;
   const {skin:s,kit:k,cap:c,n}=a;
   const scale=wide?1.11:1;
   const at=(i,j)=>[x+i*scale*dy/len+dx*j/21,y-i*scale*dx/len+dy*j/21];
   function paint(){
     const P=(color,...v)=>{
       for(let i=0;i<v.length;i+=2){const [x,y]=at(v[i],v[i+1]);v[i]=x;v[i+1]=y;}
       pen.shape(color,...v);
     };
     P(outline,-15,2,-11,-3,-5,-5,7,-5,15,0,14,9,12,16,13,27,3,29,0,27,-3,29,-14,28,-13,16);
     P(k[0],-13,2,-10,-2,8,-2,13,1,10,16,11,25,3,27,-3,25,-12,26,-11,15);
     P(k[1],-10,2,9,0,12,2,10,16,11,24,4,25,1,22,-2,25,-8,24);
     P(k[2],-5,2,9,0,11,2,9,16,11,23,4,23,0,20,-4,23,-7,23);
     P(k[3],-1,3,8,3,10,9,6,13,1,12,-5,9);
     P(k[3],3,17,8,16,9,19,5,20);
     P(k[3],-11,7,-9,8,-9,23,-11,24);
     P(k[4],-11,13,-10,13,-10,18,-11,18);
     P(s[0],-7,-5,7,-5,9,4,5,8,-1,8,-6,3);
     P(s[2],-6,-2,7,-3,8,4,5,7,0,7,-5,3);
     P(s[3],-2,2,6,0,7,4,4,6,1,6);
     P(s[4],0,4,6,3,4,5);
     P(ivory,-8,-2,-6,0,-4,4,1,7,6,6,9,1,10,2,8,7,5,9,0,9,-6,6);
     P(k[4],-11,0,-9,-1,-8,6,-11,10);
     P(k[3],10,1,12,2,11,6);
     P('#aaa6a0',-11,14,-5,13,11,13,11,17,-10,18);
     P(ivory,-7,13,11,13,10,17,-7,17);
     P(c[2],-6,15,10,15,10,17,-6,17);
     if(n===3||n===2)P(ivory,-6,19,10,18,10,20,-6,21);
     if(n===0||n===3){
       P('#785332',3,9,8,9,8,12,6,14,3,12);
       P('#ffda66',4,9,8,9,8,11,6,13,4,11);
       P(ivory,5,9,7,9,7,11,5,11);
     }
     P(k[0],-2,24,2,21,6,25,2,24,0,26);
     P(k[4],-10,24,-3,24,-3,25,-10,26);
   }
   return {at,paint};
 }
 function gesture(m,p,t){
   const {pose,life,anim}=p;
   const taking=m.hold?.b===p,grip=m.hold?.a===p,perch=grip&&m.hold.perch;
   const rank=m.result&&(p.i?-1:1)*m.result.win;
   const race=m.race&&!p.time&&(m.phase==='live'||m.coast&&m.phase==='finish');
   const tilt=p.vy>23&&p.y>=0&&Math.abs(p.vx)<48;
   const fast=(race||Math.abs(p.vx)>32||p.stroke>0)&&(!m.result||race);
   let k;
   if(m.phase==='ready')k='ready';
   else if(m.result&&!race)k=rank>0?'win':rank<0?'loss':'float';
   else if(pose==='hit'||p.hurt>0)k='hit';
   else if(taking)k='caught';
   else if(grip)k=pose==='jab'?'pummel':perch?'perch':'grip';
   else if(p.dash>0||pose==='torpedo')k='dart';
   else if(pose)k=pose;
   else if(p.time)k='wall';
   else if(p.tell>0)k='guard';
   else if(p.y<0)k='leap';
   else if(tilt&&!m.race)k='dive';
   else if(fast)k='crawl';
   else k='float';
   let mood='focus';
   if(k==='win')mood='win';
   else if(k==='ready')mood=p.look===PoolMatch.rivals[0]&&(t%3.4)>.56?'grin':'ready';
   else if(k==='hit'||k==='caught')mood='hit';
   else if(k==='loss')mood=p.look===PoolMatch.rivals[2]&&m.phase==='done'?'respect':'spent';
   else if(k==='breath'||p.air<15)mood='gasp';
   else if(['jab','pummel','throw','fly','kick','dart','grip','perch'].includes(k))mood='effort';
   if((k==='float'||k==='ready')&&(t+1.4*p.i)%3.4>3.28)mood='blink';
   const progress=life?max(0,min(1,1-anim/life)):0;
   const periodic=['ready','float','guard','grip','perch','caught','dive','win','loss','wall','dart','crawl'];
   const loop=k==='crawl'||k==='dart'||k==='dive'?p.cycle:k==='caught'?t*20:t*4.5+p.i*2;
   const frame=periodic.includes(k)?(round(loop*12/PI)%24+24)%24:round(progress*12);
   return {k,mood,frame};
 }
 const players=[];
 function sprite(m,p,t){
   const a=who(p),{n}=a;
   const {k,mood,frame}=gesture(m,p,t);
   // Cache only the two visible bodies. The reusable frames stay below
   // the cost of a full atlas on low-memory phones.
   const key=n+'-'+k+'-'+mood+'-'+frame;
   const slot=players[p.i]||(players[p.i]={g:sheet(144,134)});
   if(slot.key===key)return slot.g.canvas;
   const g=slot.g;slot.key=key;
   g.clearRect(0,0,144,134);g.save();g.translate(72,67);
   const pen=tools(g),{shape:P,stroke:L,block:B}=pen;
   const phase=frame*PI/12,u=frame/12,w=sin(phase),q=cos(phase);
   const bob=round(1.5*w),flick=round(3*sin(2*phase));
   const kick=k==='kick',swoop=k==='fly',jab=k==='jab'||k==='pummel';
   const dash=k==='dart',crawl=k==='crawl',breath=k==='breath';
   const caught=k==='caught',hurt=k==='hit',down=k==='loss';
   const horizontal=dash||crawl||breath;
   const burst=peak=>u<peak?sin(1.571*u/peak):u<.52?1:max(0,cos(1.571*(u-.52)/.48));
   // Contact frames line up with the existing .067 s jab and .101 s kick.
   const fire=(k==='pummel'?1-u:burst(jab?.25:.29)),recoil=1-u;
   let shoulder=[0,4+bob],hip=[-2,24],head=[1,-19+bob],roll=0;
   if(horizontal){
     shoulder=[6,2+bob];hip=[-16,6-bob];head=[18,-10+bob];roll=.105;
     if(breath){shoulder=[4,4];hip=[-14,12];head=[13,-15-round(w*3)];roll=-.17;}
     if(dash){shoulder=[8,1];hip=[-15,3];head=[21,-6];roll=.23;}
   }else if(k==='dive'){shoulder=[3,2];hip=[-16,-9];head=[18,12];roll=.55;}
   else if(jab){
     shoulder=[2+6*fire,3];hip=[-5,22];head=[2+5*fire,-19];roll=.058;
   }else if(kick){
     shoulder=[-8*fire,3];hip=[1+5*fire,21-6*fire];head=[-2-10*fire,-18];roll=-.12;
   }else if(k==='leap'){
     shoulder=[-3,3];hip=[0,23-round(w*4)];head=[-1,-19];roll=-.12+.26*u;
   }else if(swoop){
     shoulder=[-7,1];hip=[6,16];head=[-13,-18];roll=.14;
   }else if(hurt||caught){
     shoulder=[-5,6];hip=[2,25];head=[-7-(hurt?8*recoil:bob),-14-(caught?bob:2)];
     roll=hurt?-.34*recoil:.11*w;
   }else if(k==='guard'){
     shoulder=[1,7];hip=[-6,25];head=[3,-14];roll=.11;
   }else if(k==='throw'){
     shoulder=[-1+7*fire,4];hip=[-6,24];head=[6*fire,-18];roll=-.25*fire;
   }else if(k==='grip'||k==='perch'||k==='reach'){
     shoulder=[4,2];hip=[-4,22];head=[1,-20];roll=.083;
   }else if(mood==='respect'){head=[1,-18];roll=-.09;}
   else if(down){head=[4,-13];shoulder=[1,8];hip=[-4,26];roll=.19;}
   else if(k==='win'){head=[0,-21+bob];roll=-.1;}
   else if(k==='ready'){
     if(n===1){head=[5,-18+bob];shoulder=[3,4+bob];hip=[-4,24];roll=.07;}
     if(n===2){head=[4,-18+bob];shoulder=[2,4+bob];roll=.08;}
     if(n===3){head=[-1,-20+bob];hip=[-2,25];roll=-.06;}
     if(n===4){head=[1,-18+bob];roll=-.09;}
   }
   const body=jersey(pen,a,shoulder,hip,n===3);
   function leg(far){
     const dir=far?1:-1,base=body.at(5*dir,21);
     const [x,y]=base;
     let knee=[x+dir*5+flick*.68,y+11+dir*bob],heel=[x+dir*4+flick-5,y+20+dir*flick];
     let angle=.61+dir*.35+.14*q;
     if(horizontal||k==='dive'){
       const rise=dir*(6+4*sin(phase*2)),dy=dir*(7+10*sin(phase*2-.73));
       if(k==='dive'){
         knee=[x-10,y-7+rise*.55];heel=[x-17,y-16+dy*.5];angle=4+dir*.28;
       }else{
         knee=[x-12,y+rise*.64];heel=[x-24,y+(dash?dy*.36:dy*.72)];angle=PI-.27-dir*.27*w;
       }
     }else if(kick||swoop){
       const v=swoop?min(1,.6+u*3):fire;
       if(far){
         knee=[x-5,y+17];heel=[x-19,y+22];angle=2.43;
       }else{
         knee=[x+13+v*9,y-13+v*(swoop?17:6)];
         heel=[x+13+v*28,y+1+v*(swoop?12:-16)];angle=swoop?.6:-.68;
       }
     }else if(k==='leap'||k==='perch'){
       const gather=k==='leap'?round(6*sin(u*PI)):5;
       knee=[x+9+5*dir,y+9+dir*5-gather];heel=[x-5+7*dir,y+18+dir*6-gather*2];angle=.86+dir*.63;
     }else if(hurt||caught){
       knee=[x+8+4*dir,y+8];heel=[x+12+14*dir+flick,y+16+flick*dir];angle=1.1-.42*dir;
     }else if(jab||k==='throw'||k==='grip'||k==='guard'){
       knee=[x+6*dir,y+9];heel=[x+9*dir-8,y+17-3*dir];angle=1.02-dir*.54;
     }else if(k==='ready'&&n===2&&!far){
       knee=[x+5,y+9];heel=[x-6,y+17+flick];angle=2.05;
     }
     limb(pen,a,base,knee,heel,far,true);
     extremity(pen,a,heel,angle,'foot',far);
   }
   function arm(far){
     const dir=far?1:-1,[x,y]=shoulder;
     let root=body.at(dir*11,3);
     let elbow=far?[20,14+bob]:[-20,16+bob],hand=far?[28,1+flick]:[-4,8+bob];
     let angle=far?-.35:-.75,kind='fist';
     if(k==='ready'){
       if(n===1){
         elbow=far?[22,11]:[-20,15];hand=far?[31,-4+bob]:[-4,3+bob];
       }else if(n===2){
         elbow=far?[20,16]:[-20,18];hand=far?[31,5+bob]:[-7,8+bob];kind='grip';angle=-.42;
       }else if(n===3){
         elbow=far?[20,15]:[-18,17];hand=far?[5,11+bob]:[4,10+bob];angle=far?PI:.1;
       }else if(n===4){
         hand=far?[29,-6+bob]:[-16,19+bob];elbow=far?[19,12+bob]:[-20,12];kind='open';angle=far?-1.66+q*.2:.64;
       }else{
         elbow=far?[22,12+bob]:[-22,15+bob];hand=far?[29,-4+bob]:[-4,7+bob];
       }
     }else if(k==='float'&&n){
       if(n===1){hand=far?[27,-1+flick]:[-8,3-bob];elbow=far?[20,13]:[-22,16];}
       if(n===2){hand=far?[28,7+bob]:[-6,10+bob];kind='grip';angle=-.38;}
       if(n===3){hand=far?[27,1+bob]:[-13,1+bob];elbow=far?[21,14]:[-23,14];}
     }else if(dash||crawl||breath){
       const f=(frame+(far?12:0))%24/2;
       // Elbow leads the recovery while the hand catches and pulls below.
       const poses=[[21,0,40,0],[21,7,36,13],[14,14,21,25],[5,15,3,30],
         [-6,14,-16,25],[-14,7,-30,14],[-15,-2,-31,3],[-10,-14,-24,-7],
         [-3,-20,-16,-23],[10,-21,4,-35],[21,-16,31,-30],[24,-6,38,-15]];
       const index=floor(f),l=poses[index],r=poses[(index+1)%12];
       const [ex,ey,hx,hy]=l.map((v,i)=>round(v+(r[i]-v)*(f-index)));
       root=[x-3,y+(far?-3:4)];elbow=[x+ex,y+ey];hand=[x+hx,y+hy];kind='open';
       if(dash){elbow=[27,3*dir+2];hand=[44,2*dir+1];}
       if(breath){elbow=far?[21,7]:[-3,17];hand=far?[35,2]:[-16,22];}
       angle=Math.atan2(hand[1]-elbow[1],hand[0]-elbow[0]);
     }else if(k==='dive'){
       root=[x,y+6*dir];elbow=far?[21,13+bob]:[-7,15];hand=far?[38,23+flick]:[5,29+flick];kind='open';angle=far?.91:1.18;
     }else if(hurt||caught){
       elbow=[x+dir*17,y+7];hand=[x+dir*27,y-5+flick*dir];
       angle=far?-.62:3.97;kind=caught?'grip':'open';
     }else if(k==='win'){
       elbow=[dir*22,1+bob];hand=[dir*29,-15+flick];angle=far?-.83:4.02;
       if(n===1&&!far){elbow=[-19,17];hand=[-9,9];angle=-.8;}
       if(n===2&&far){elbow=[21,14];hand=[13,19];angle=1.68;}
       if(n===3){
         if(far){elbow=[21,16];hand=[13,22];angle=1.21;}
         else{elbow=[-26,-9];hand=[-31,-29+bob];angle=-1.84;}
       }
       if(n===4){kind='open';angle=far?-1.23:-1.98;}
     }else if(down){
       elbow=[dir*17,y+8];hand=[dir*22,y+15];angle=far?.7:2.3;kind='open';
       if(n===1&&!far){elbow=[-10,20];hand=[5,8];angle=-.5;}
       if(n===2&&!far){elbow=[-21,10];hand=[-18,-4];angle=-1.1;}
       if(mood==='respect'&&!far){
         elbow=[-18,15];hand=[-25,5];kind='fist';angle=-2;
         // Star and chevron identify the green cap after the bout.
         P(outline,-46,1,-44,-7,-39,-12,-30,-13,-24,-10,-20,-4,-21,4,-32,8,-43,7);
         P(a.cap[1],-44,1,-42,-6,-38,-10,-32,-11,-25,-8,-23,-5,-24,2,-33,6,-42,5);
         P(a.cap[3],-43,-2,-40,-8,-35,-10,-29,-9,-26,-6,-28,-3,-38,0);
         L(ivory,2,-43,2,-32,1,-25,-2);L('#ffde60',2,-36,-7,-34,-2,-38,-5,-32,-5,-36,-2);
       }
     }else if(k==='guard'){
       elbow=far?[17,10]:[-18,13];hand=far?[24,-3+bob]:[-14,1+bob];angle=-1.24;
     }else if(k==='wall'){
       elbow=far?[19,12]:[-13,11];hand=far?[30,0]:[1,6];kind='grip';angle=0;
     }else if(jab){
       if(far){elbow=[19,15];hand=[28,10];}
       else{
         root=[x-6+fire*6,y+3];elbow=[x-14+fire*35,17-14*fire];
         hand=[x-3+fire*(k==='pummel'?24:45),5-7*fire];angle=-.76+.61*fire;
       }
     }else if(k==='grip'||k==='throw'||k==='reach'||k==='perch'){
       const t=k==='throw'?fire:0;
       const j=k==='perch'?15:0;
       elbow=far?[20,3+j-12*t]:[6,14+j-8*t];hand=far?[32,-3+j-14*t]:[26,8+j-18*t];kind='grip';angle=-.32-.5*t;
     }else if(k==='leap'||kick||swoop){
       elbow=far?[12,14]:[-22,6];hand=far?[22,0]:[-30,-6];angle=far?-1.1:-2.46;
       if(k==='leap'){
         elbow=far?[17,12-12*w]:[-21,1+15*w];
         hand=far?[25,-1-16*w]:[-29,-12+13*w];
       }
       if(swoop){elbow=[x+dir*16,9];hand=[x+dir*22,-5];}
     }
     limb(pen,a,root,elbow,hand,far,false);
     extremity(pen,a,hand,angle,kind,far);
   }
   leg(true);arm(true);
   if(!kick&&!swoop)leg(false);
   body.paint();
   if(kick||swoop)leg(false);
   const [hx,hy]=head;
   if(n===0){
     const j=hx-19,v=hy-4;
     P(outline,j+2,v-4,j-9,v-5,j-18,v-2+flick,j-15,v+1+flick,j-19,v+5+flick,j-11,v+3+flick,j-7,v+6,j+4,v+4);
     P('#ba232d',j-1,v-2,j-8,v-3,j-15,v-1+flick,j-12,v+1+flick,j-15,v+3+flick,j-10,v+1+flick,j-7,v+4,j+1,v+2);
     L('#ff7342',2,j-14,v+flick,j-8,v-2,j-3,v);B('#ffd384',j-7,v-3,3,1);
   }
   const faceInFront=(horizontal&&!breath&&(dash||sin(phase)<-.16))||(down&&n!==1&&n!==2)||k==='throw';
   if(faceInFront)arm(false);
   g.save();g.translate(round(hx),round(hy));if(roll)g.rotate(roll);
   g.drawImage(portrait(a,mood),-25,-24);g.restore();
   if(!faceInFront)arm(false);
   g.restore();return g.canvas;
 }
 function draw(g,m,p,x,y,t,scale){
   const cell=sprite(m,p,t);
   g.save();g.translate(round(x),round(y));
   // During selection both swimmers face each other even on the race tab.
   g.scale((m.phase==='ready'&&p.i?-1:p.face)*scale*.5,scale*.5);
   if(p.inv>0&&(floor(p.inv*18)&1))g.globalAlpha=.82;
   g.imageSmoothingEnabled=false;g.drawImage(cell,-72,-67);g.restore();
 }

 // An inward-facing bust for the two life bars. Redraw only on a change
 // of expression, independently of movement and contacts in the pool.
 const displayed=new WeakMap();
 function badge(canvas,m,p){
   if(!canvas)return;
   const a=who(p),mood=gesture(m,p,m.clock).mood,key=a.n+':'+mood;
   if(displayed.get(canvas)===key)return;
   displayed.set(canvas,key);
   const g=canvas.getContext('2d');g.save();g.imageSmoothingEnabled=false;
   g.clearRect(0,0,62,56);
   if(p.i){g.translate(62,0);g.scale(-1,1);}
   const {shape:P,block:B}=tools(g);
   P(a.kit[0],0,0,61,0,48,56,0,56);
   P(a.kit[1],1,1,56,1,2,45);
   P(a.kit[2],1,24,1,20,24,1,32,1);
   P(a.cap[2],59,0,61,0,48,56,46,56);
   P(outline,0,56,9,45,19,40,40,42,45,56);
   P(a.kit[2],3,56,10,47,17,44,39,45,43,56);
   P(a.kit[4],6,55,11,48,16,46,20,46,15,50,10,55);
   P(ivory,21,46,41,47,40,53,34,56,30,56);
   P(a.skin[1],22,44,37,44,39,51,34,54,31,54);
   if(!p.i){
     P(outline,16,22,1,17,3,23,0,27,11,27);
     P('#e43827',13,22,3,19,6,23,3,25,10,25);
   }
   g.drawImage(portrait(a,mood),4,1);
   B(ivory,4,6,1,3);B(ivory,3,7,3);
   g.restore();
 }
 return {draw,badge,portrait:(i,mood)=>portrait(roster[i],mood)};
})();
