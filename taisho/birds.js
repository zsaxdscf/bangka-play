'use strict';
// Small house sparrows peck between the flagstones and startle when someone runs by.
const sparrows=(()=>{
 const r=rng(31333),flock=[];
 for(const [x,z,n] of [[2.7,28.17,3],[-5.32,18.49,2],[2.11,-4.8,3],[-14.34,-7.49,2],[7.87,19.88,3]]){
   for(let i=0;i<n;i++){
    const u=x+i*.52+r(-.08,.12),v=z+r(-.61,.43);
    flock.push({u,v,x:u,z:v,y:0,heading:r(-3,3),k:r(.81,1.16),phase:r(0,12),t:-1,wait:0,drift:0});
   }
 }
 let lastSong=-4;
 function advanceBirds(dt){
   for(const a of flock){
     const dx=a.u-hero.x,dz=a.v-hero.z,d=Math.hypot(dx,dz);
     a.phase+=dt;
     if(a.wait>0){a.wait-=dt;continue;}
     if(a.t>3){
       if(d>10){a.t=-1;a.x=a.u;a.z=a.v;a.y=0;}
       continue;
     }
     if(a.t<0){
       a.y=Math.max(0,sin(a.phase*4.7)-.74)*.26;
       a.x=a.u+.106*sin(a.phase*2.35);a.z=a.v+.047*sin(a.phase*.81);
       if(d<(game.dash>0?3.37:2.16)*a.k){
         a.t=0;a.heading=Math.atan2(dz,dx)+r(-.41,.41);a.drift=r(-.79,.79);
         if(seconds-lastSong>3.44){streetAudio.play('bird',a);lastSong=seconds;}
       }
     }else{
       a.t+=dt;
       const travel=(3.38+.43*a.k)*dt;
       a.heading+=a.drift*dt;
       a.x+=travel*cos(a.heading);a.z+=travel*sin(a.heading);
       a.y+=dt*(3.56+.37*sin(16.8*a.t));
       if(a.t>3)a.wait=r(7,13);
     }
   }
 }
 function drawBirds(mesh,disc,cam){
   for(const a of flock){
     if(a.t>3||Math.abs(a.x-cam.x)>19||Math.abs(a.z-cam.z)>17)continue;
     const {x,y,z,k,phase:t}=a,flying=a.t>=0,c=cos(a.heading),s=sin(a.heading);
     const peck=flying?0:.085*Math.pow(Math.max(0,cos(t*5.1)),6);
     function p(f,h,w=0){return [x+(c*f-s*w)*k,y+h*k,z+(s*f+c*w)*k];}
     function facet(A,B,C,D,col,dir=Y){
       mesh.quad(A,B,C,D,T.flat,col,F.solid,standardUV,dir);
     }
     const tail=p(-.253,flying?.066:.17),neck=p(.087,.17-peck),beak=p(.199,.194-peck*1.38);
     const flap=flying?sin(a.t*37):0;
     for(let m of [-1,1]){
       const hip=p(-.081,.115,.057*m),shoulder=p(.063,.15,m*.057);
       facet(p(-.16,.14),hip,shoulder,neck,0x835f3d);
       facet(hip,p(-.033,.038),p(.084,.074),shoulder,0xcdad81);
       facet(tail,p(-.23,.14,m*.046),hip,p(-.109,.15),0x402d1d);
       const crown=p(.079,.256-peck),cheek=p(.132,.22-peck*1.3,.051*m);
       facet(neck,shoulder,cheek,crown,0x553c2a);
       facet(crown,cheek,beak,p(.14,.243-peck),0x67401d);
       facet(cheek,p(.071,.109-peck*.55),beak,beak,0xe2d1ad);
       facet(p(.116,.199-peck,.047*m),p(.145,.206-peck,.049*m),p(.141,.173-peck,.05*m),p(.116,.18-peck,.048*m),0x1f1916);
       if(flying){
         const wing=p(-.032,.148+flap*.124,.22*m),tip=p(-.211,.157+flap*.29,.355*m);
         facet(hip,shoulder,wing,p(-.139,.13+flap*.12,.193*m),0x936949);
         facet(p(-.139,.13+flap*.12,.193*m),wing,tip,p(-.236,.148+flap*.24,.278*m),0x463f38);
       }else{
         facet(hip,p(-.023,.186,m*.059),shoulder,p(-.11,.104,.041*m),0x56402c);
         facet(p(-.026,.071,m*.028),p(.002,.001,.034*m),p(.042,.001,m*.036),p(-.012,.06,.034*m),0x835a37);
       }
     }
     if(y<2.87)disc([x-y*.85,.038,z-y*.54],.47,.27,.66*(1-y/3.1));
   }
 }
 return {advanceBirds,drawBirds};
})();
