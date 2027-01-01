'use strict';
// Created on the first trip upstairs. No remote textures, even for the night view.
const RoofMaterials=(()=>{
 const deck=91,inlay=92,ceramic=93,tiles=94,sash=95,bay=96,trim=97,weather=98,brick=99;
 const region=(x,y,w,h)=>uvBox((x+1)/512,(y+1)/512,(x+w-1)/512,(y+h-1)/512);
 const pane=i=>region(i%2*256,Math.floor(i/2)*256,256,256);
 const border=region(0,0,512,75),canvas=region(0,80,512,149),valance=region(0,230,512,58);
 const marquee=region(0,292,512,102),face=region(0,397,224,115),arabesque=region(224,397,288,115);
 function paint(send){
   const c=canvas2d(512,512),r=rng(19351203),sz=512;
   const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
   const ring=(x,y,R,f,b=0)=>{c.beginPath();c.arc(x,y,R,0,TAU);if(b){c.lineWidth=b;c.strokeStyle=f;c.stroke()}else{c.fillStyle=f;c.fill()}};
   const poly=(f,...p)=>{c.fillStyle=f;c.beginPath();c.moveTo(...p[0]);for(const pt of p.slice(1))c.lineTo(...pt);c.closePath();c.fill()};
   const gradient=(x,y,u,v,...colors)=>{
     const g=c.createLinearGradient(x,y,u,v);
     colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g;
   };
   function grain(w=44){
     const im=c.getImageData(0,0,sz,sz),a=im.data;
     for(let i=0;i<a.length;i+=4){
       const n=r(-w,w)*r(.15,1);
       a[i]+=n;a[i+1]+=n;a[i+2]+=n;
     }
     c.putImageData(im,0,0);
   }
   function finish(layer,amount=12){
     if(amount)grain(amount);
     send(layer,c.canvas);
     c.clearRect(0,0,sz,sz);
   }
   // Fired octagonal pavers, narrow buff joints and small corner tesserae.
   rect(0,0,512,512,'#86725e');
   for(let j=0;j<8;j++)for(let i=0;i<8;i++){
     const x=i*64,y=j*64,u=x+64,v=y+64,n=r(8,10);
     const light=r(59,69);
     poly('hsl('+r(22,31)+' '+r(26,39)+'% '+light+'%)',[x+n,y+1],[u-n,y+1],[u-1,y+n],[u-1,v-n],[u-n,v-1],[x+n,v-1],[x+1,v-n],[x+1,y+n]);
     rect(x+n,y+1,64-2*n,1.5,'#fae3b985');rect(x+1,y+n,1,64-2*n,'#fff0ca78');rect(x+n,v-3,64-n*2,2,'#603e3851');
     for(let k=0;k<15;k++)ring(x+r(4,60),y+r(4,60),r(.3,1.6),r()<.5?'#411b1138':'#fffacd57');
     for(let X of [x,u])for(let Y of [y,v])poly('#504c42',[X,Y-7],[X+7,Y],[X,Y+7],[X-7,Y]);
   }
   finish(deck,27);
   // An inlaid wind rose. Its sixteen points line up with the border courses.
   const dark='#294e4c',black='#353c39',white='#f4e4b8',clay='#a34e39',oat='#d4ae71';
   for(let [n,f] of [[254,black],[250,oat],[246,dark],[238,white],[235,clay],[214,black],[209,oat],[206,dark],[192,black],[188,'#ecd5a1']])ring(256,256,n,f);
   c.save();c.translate(256,256);
   for(let i=0;i<64;i++){
     const k=i%4===0;
     poly(i%2===0?white:oat,[-10,232],[0,216],[10,232]);
     if(i%2===0)poly(oat,[-3,203],[0,195],[3,203]);
     if(k){
       const h=i%8===0?183:147;
       poly(i%8===0?dark:clay,[-24,65],[0,h],[0,22]);
       poly(i%8===0?'#517971':'#bd764b',[24,65],[0,h],[0,22]);
       poly(black,[-24,66],[-13,19],[0,24]);
       poly(black,[24,66],[13,19],[0,24]);
     }
     c.rotate(TAU/64);
   }
   c.restore();
   for(let [s,f] of [[45,black],[41,white],[37,clay],[14,oat]])ring(256,256,s,f);
   c.save();c.globalCompositeOperation='source-atop';
   for(let j=0;j<512;j+=8){rect(0,j,512,1,'#49403254');rect(j,0,1,512,'#4940324c')}
   c.restore();finish(inlay,29);
   // Small glazed facing tiles on the headhouse.
   rect(0,0,512,512,'#846548');
   for(let j=0;j<16;j++)for(let i=0;i<32;i++){
     const x=i*16,y=j*32;
     rect(x+.66,y+1,14.8,30.2,'hsl('+r(26,35)+' '+r(33,46)+'% '+r(53,65)+'%)');
     rect(x+1,y+2,1,28,'#f8db9a83');rect(x+2,y+1,12,1,'#ffedc79f');
     for(let k=0;k<4;k++)rect(x+r(2,15),y+1,1,r(4,27),'#73461c24');
   }
   finish(ceramic,19);
   // Half-round tiles. U runs parallel to the eaves, V runs down the slope.
   for(let j=0;j<14;j++)for(let i=0;i<16;i++){
     const x=i*32,y=j*512/14,h=512/14;
     rect(x,y,32,h+1,gradient(x,y,x+32,y,'#393e40','#a8a79f','#888c8c','#6b6f71','#45494d','#9b9ea0','#ccc9be','#65676a','#393e40'));
     rect(x,y,32,h,gradient(x,y,x,y+h,'#0b11194a','transparent','#fff4da26'));
     rect(x,y,32,h,'rgba(30,21,17,'+r(0,.24)+')');
     rect(x,y,32,2,'#11192985');rect(x,y+h-2,29,1.5,'#e6daba95');
   }
   finish(tiles,30);
   // Four window types: deep sash, fanlight, low arcade and long café window.
   function opening(i){
     c.save();c.translate(i%2*256,Math.floor(i/2)*256);
     const round=i===1||i===2,top=i===2?77:106;
     const cut=(margin,fill)=>{
       c.beginPath();
       if(round)c.ellipse(128,top,126-margin,top-margin,0,PI,TAU);
       else{c.moveTo(margin,margin);c.lineTo(256-margin,margin)}
       c.lineTo(255-margin,255-margin);c.lineTo(margin,255-margin);c.closePath();c.fillStyle=fill;c.fill();
     };
     cut(1,'#332e28');cut(5,'#af9b78');cut(10,'#201f21');cut(17,gradient(0,18,0,247,'#182835','#587389','#344954','#293745','#1c2632'));c.clip();
     for(let j=0;j<14;j++)rect(j*20,r(138,207),24,102,'#191f2f70');
     for(let j=0;j<6;j++)rect(r(12,230),26,r(2,27),202,'#afc5d41b');
     if(round){
       for(let j=0;j<9;j++){
         const a=j*PI/8;
         poly('#b3966c',[127,top-3],[129,top+3],[128+119*cos(a)+3,top-(top-6)*sin(a)],[128+119*cos(a)-3,top-(top-6)*sin(a)]);
       }
       ring(128,top,19,'#443c31');rect(0,top,256,10,'#312c29');rect(0,top+6,256,3,'#b2a286');
     }else{
       for(let s of [-1,1]){
         c.save();c.translate(128,0);c.scale(s,1);
         for(let j=0;j<9;j++)poly(j%2?'#d7bb9396':'#b0947179',[j*11+4,60],[j*11+19,60],[109,231-j*17],[104,249-j*13]);
         c.restore();
       }
       rect(0,59,256,10,'#2a2622');rect(0,59,256,2,'#f0ddb6');
     }
     for(let x=0;x<250;x+=i===3?42.5:85){rect(x-5,5,10,247,'#1e2425');rect(x-4,6,3,235,'#bba681')}
     rect(0,174,256,6,'#241c16');rect(0,176,256,2,'#b6a689');
     c.restore();
   }
   for(let i=0;i<4;i++)opening(i);finish(sash,7);
   // Repeated single bays are tinted and cut to the particular eave width.
   for(let i=0;i<4;i++){
     c.save();c.translate(i%2*256,Math.floor(i/2)*256);
     rect(0,0,256,256,gradient(0,0,0,256,'#968778','#f8eeda','#e1d9c6','#aca397'));
     const floor=i===3;
     rect(6,0,7,255,'#beb5a4');rect(14,0,6,255,'#817669');rect(233,0,17,255,'#fff5db');
     if(i===2){
       rect(18,21,220,213,'#33302a');
       for(let j=0;j<4;j++){
         const x=24+j*52;
         rect(x,28,46,197,gradient(x,28,x,225,'#253447','#677a83','#1b222b'));
         rect(x,83,47,8,'#3f332b');rect(x+3,138,39,6,'#605449');
       }
     }else for(let j=0;j<(floor?1:2);j++){
       const x=floor?129:74+108*j,u=floor?96:44;
       rect(x-u-7,19,2*u+14,201,'#fff0d2');
       rect(x-u-2,25,2*u+5,190,'#817565');
       rect(x-u,30,2*u,179,gradient(x,30,x,212,'#1c2832','#4b606f','#2c3742','#1d2736'));
       if(i===1||floor){
         rect(x-u,26,2*u,53,'#dfd4c1');ring(x,78,u*.99,'#2d3840');rect(x-u,77,2*u,9,'#1a1f25');
       }
       for(let q=floor?-1:0;q<=(floor?1:0);q++)rect(x-4+q*43,49,7,163,'#b8ac98');
       rect(x-u,115,2*u,6,'#a6947d');
     }
     if(i===1||i===2){
       rect(16,160,224,8,'#312c28');rect(16,159,224,3,'#d0c7b1');
       for(let x=23;x<238;x+=15)rect(x,168,5,44,'#332e2b');
     }
     rect(14,210,222,8,'#fff4dc');rect(14,218,222,11,'#625745');
     for(let j=0;j<19;j++)rect(19+r(0,208),228,1.7,r(2,22),'#45352433');
     c.restore();
   }
   finish(bay,11);
   rect(0,0,512,75,dark);
   for(const y of [3,65]){rect(0,y,512,6,oat);rect(0,y,512,2,white)}
   for(let i=0;i<8;i++){
     const x=32+i*64;
     poly(white,[x-32,37],[x,11],[x+32,37],[x,63]);
     poly(clay,[x-26,37],[x,17],[x+26,37],[x,57]);
     poly(white,[x-15,37],[x,24],[x+15,37],[x,50]);
     for(let j=-1;j<=1;j+=2)poly(oat,[x+16,37+j*25],[x+32,37+j*25],[x+32,37+j*12]);
   }
   for(let j=0;j<16;j++){
     let x=16+j*32,f=j%2?'#e8d5a4':'#315653',shade=j%2?'#b29d79':'#193b37';
     rect(x-16,79,32,154,gradient(x,80,x,228,shade,f,f,f));
     rect(x-16,228,32,32,shade);ring(x,260,16,shade);rect(x-16,231,32,27,f);ring(x,258,16,f);rect(x-16,230,32,4,'#1e28254b');
   }
   rect(0,292,512,102,'#1e3b37');c.lineWidth=2;c.strokeStyle=oat;c.strokeRect(8,298,496,90);
   c.font='bold 61px "DFKai-SB","Noto Serif TC",serif';c.textAlign='center';c.textBaseline='middle';
   c.fillStyle='#f8d997';c.fillText('臺　望　展　上　屋',256,347,454);
   rect(0,397,224,115,'#5a3224');c.strokeRect(5,403,214,104);c.fillStyle='#ffdb9d';c.font='bold 53px "DFKai-SB","Noto Serif TC",serif';c.fillText('室 茶 喫',111,457,193);
   rect(224,397,288,115,dark);
   for(let j=0;j<7;j++){const x=244+j*41;for(let i=0;i<5;i++){const a=i*PI/4;poly(oat,[x,500],[x+28*cos(a)-3,495-69*sin(a)],[x+27*cos(a)+3,492-82*sin(a)])}ring(x,497,6,clay)}
   finish(trim,14);
   // Periodic noise, packed once instead of calculating every octave per pixel.
   const img=c.createImageData(sz,sz);
   for(let channel=0;channel<3;channel++){
     const field=new Float32Array(sz*sz);let strength=.53;
     for(let n=channel===0?5:channel===1?11:29;n<480;n*=2){
       const values=Float32Array.from({length:n*n},()=>r(-1,1));
       for(let j=0;j<512;j++){
         const v=j*n/512,y=Math.floor(v),f=ease(v-y),a=y*n,b=((y+1)%n)*n;
         for(let i=0;i<512;i++){
           const u=i*n/512,x=Math.floor(u),xp=(x+1)%n,h=ease(u-x);
           field[j*512+i]+=strength*mix(mix(values[a+x],values[a+xp],h),mix(values[b+x],values[b+xp],h),f);
         }
       }
       strength*=.584;
     }
     for(let i=0;i<field.length;i++){img.data[4*i+channel]=128+field[i]*166;img.data[4*i+3]=255}
   }
   c.putImageData(img,0,0);finish(weather,0);
   rect(0,0,512,512,'#a68168');
   for(let i=0;i<24;i++)for(let j=-1;j<12;j++){
     const x=(j+(i%2)*.5)*512/12,y=i*512/24;
     rect(x+1,y+.71,41.2,19.6,'hsl('+r(7,17)+' '+r(39,48)+'% '+r(35,46)+'%)');rect(x+2,y+1,40,1.33,'#ecb98a4a');
   }
   finish(brick,27);
 }
 return {deck,inlay,ceramic,tiles,sash,bay,trim,weather,brick,pane,border,canvas,valance,marquee,face,arabesque,paint};
})();
