'use strict';
// The root is advanced by the collision controller. Contacts live in world space.
// Local coordinates for the wardrobe and limb rig use 128 units per actor height.
const WalkRig=(()=>{
 const bearing={right:0,downRight:PI/4,down:PI/2,downLeft:3*PI/4,
   left:PI,upLeft:-3*PI/4,up:-PI/2,upRight:-PI/4};
 const names=Object.keys(bearing);
 const wrap=a=>Math.atan2(sin(a),cos(a));
 const cycle=v=>v-Math.floor(v);
 const approach=(v,w,limit)=>v+clamp(w-v,-limit,limit);
 function make(a){
   const heading=bearing[a.face]||0;
   const m=a.motion={
     heading,look:heading,want:heading,bank:0,
     cycle:.268,power:0,speed:0,run:0,stride:1.22,level:a.y,atRest:1,
     dash:0,push:0,land:0,coast:0,glide:0,lead:1,age:0,contacts:0,turning:0,slope:0,
     feet:[-1,1].map(side=>({side,contact:false,x:a.x,z:a.z,
        y:a.y,angle:heading,tilt:0,lift:0,weight:1,phase:0,driftX:0,driftZ:0,unpin:false,rest:null}))
   };
   for(const ft of m.feet)step(a,ft,0,0);
   return a;
 }
 function turn(a,dx,dz){
   if(Math.abs(dx)+Math.abs(dz)<1e-5)return;
   a.motion.want=Math.atan2(dz,dx);
   a.face=names[(Math.round(a.motion.want/(PI/4))+8)%8];
 }
 function aim(a,face){turn(a,cos(bearing[face]),sin(bearing[face]));}
 function steps(x,z){return indoorFloor.active?Number(indoorFloor.steps(x,z)):Crossing.active?0:Stairs.at(x,z,false,true);}
 function setGround(x,z){return heightAt(x,z,true);}
 // Finish the interrupted stride with a small gathering step. The supporting
 // foot waits while the raised boot lands, then releases its weight.
 function collect(m){
   const support=m.feet[0].lift<m.feet[1].lift?0:1;
   for(let i=0;i<2;i++){
     const f=m.feet[i];
     f.rest={x:f.x,z:f.z,lift:f.lift,angle:f.angle,tilt:f.tilt,
        delay:i===support?.09:0,duration:i===support?.143:.106};
     f.unpin=false;f.contact=false;f.driftX=f.driftZ=0;
   }
 }
 // Capture the step in the runner's local frame. A moving runner brings the
 // swinging knee through. Consecutive standing bounds switch the lead foot.
 function launch(a,dx,dz){
   const m=a.motion,c=cos(m.heading),s=sin(m.heading),scale=128/a.h;
   m.lead=m.power>.28?(cycle(m.cycle-.338)<.5?1:-1):-m.lead;
   for(const ft of m.feet){
     const x=(ft.x-a.x+dx)*scale,z=(ft.z-a.z+dz)*scale;
     ft.launch={f:x*c+z*s,l:z*c-x*s,h:ft.lift,tilt:ft.tilt};
   }
 }
 function step(a,ft,dt,angleStep){
   const m=a.motion,side=ft.side,hero=a.kind==='hero',r=m.run;
   const u=cycle(m.cycle+(side===1?0:.5)),oldPhase=ft.phase;
   ft.phase=u;
   const stance=.59-r*.252;
   const lifting=clamp((u-stance)/(1-stance),0,1);
   const swing=sin(PI*lifting);
   const s=m.stride,scale=a.h/128;
   const groundTravel=Math.min(.755,stance*s);
   // A foot remains still through weight acceptance, then swings to the next
   // contact. The derivative of this curve matches the planted foot at both ends.
   const fore=groundTravel*(.474-.046*r)-s*u+s*ease(lifting);
   const idle=side===1?-3.6:4.1;
   let f=mix(idle,fore/scale,m.power),sideways=side*(mix(hero?8.4:7.3,5.6-r*1.19,m.power)+swing*.81);
   const heelUp=smooth(stance-(.118+r*.017),stance,u);
   const heelIn=1-smooth(0,.081,u);
   let tilt=heelIn*(.195-.133*r)-heelUp*(.44+.23*r);
   let h=0;
   if(u>stance){
     const t=lifting;
     tilt=(-.44-.23*r)*(1-smooth(.20,.74,t))-(.22+.21*r)*sin(TAU*t)*(1-smooth(.31,.66,t))
         +(.195-.133*r)*smooth(.54,.91,t);
     h=(4.51+10.64*r+4.62*m.slope)*swing*(1+.45*r*(1-t));
   }
   h*=m.power;tilt*=m.power;
   if(m.atRest>0&&!m.push){f=idle;sideways=side*(hero?8.4:7.3);h=tilt=0;}
   if(m.push){
     const b=ft.launch,t=m.glide,front=side===m.lead;
     const reach=smooth(.44,.88,t),sweep=smooth(.09,.62,t);
     const drive=smooth(0,front?.33:.235,t),land=smooth(.88,1,t);
     // Fold the heel under the leading knee, then reach down with the ball
     // of the foot. The rear boot trails the hip and swings on through.
     const fore=front?5+23*reach: -31-7*sweep;
     const high=front?22*(1-smooth(.48,.91,t)):11.6*smooth(.095,.46,t)+4*sweep;
     const toe=front?-.61+.74*reach:-.69-.47*sweep;
     f=mix(mix(b.f,fore,drive),f,land);
     sideways=mix(mix(b.l,side*(front?6.4:8.1),drive),sideways,land);
     h=mix(mix(b.h,high,drive),h,land);
     tilt=mix(mix(b.tilt,toe,drive),tilt,land);
   }
   const heading=m.heading;
   const targetYaw=heading+side*(.055+.10*(1-m.power));
   const x=a.x+scale*(cos(heading)*f-sin(heading)*sideways);
   const z=a.z+scale*(sin(heading)*f+cos(heading)*sideways);
   const resting=m.atRest>0&&!m.push;
   const active=!resting&&m.push===0;
   const stancePhase=active&&u<stance;
   const touch=oldPhase-u>.5&&stancePhase;
   const turn=Math.abs(wrap(ft.angle-targetYaw));
   const error=Math.hypot(ft.x-x,ft.z-z);
   if(!stancePhase||touch)ft.unpin=false;
   const pinned=stancePhase&&ft.contact&&!touch;
   // Lift to pivot on hard turns. Never pull the planted ankle backwards to
   // compensate for a change in the length of the next step.
   if(pinned&&(turn>.57||Math.abs(angleStep)>.166||error>.152))ft.unpin=true;
   const airborne=active&&(!stancePhase||ft.unpin);
   if(!resting)ft.rest=null;
   if(resting&&ft.rest){
     const b=ft.rest,t=clamp((m.atRest-b.delay)/b.duration,0,1),v=ease(t);
     const arc=clamp(Math.hypot(x-b.x,z-b.z)/scale*.25,0,4.7);
     ft.x=mix(b.x,x,v);ft.z=mix(b.z,z,v);
     ft.angle=b.angle+wrap(targetYaw-b.angle)*v;
     h=(1-v)*b.lift+arc*sin(PI*t);tilt=b.tilt*(1-v);
     if(t>=1)ft.rest=null;
   }else if(airborne){
     const pivot=ft.unpin||Math.abs(angleStep)>.108;
     if(ft.contact){
       ft.driftX=ft.x-x;ft.driftZ=ft.z-z;
     }
     const correction=Math.exp(-dt*(pivot?20:14))*(1-smooth(.56,.97,lifting));
     ft.driftX*=correction;ft.driftZ*=correction;
     const dx=x+ft.driftX-ft.x,dz=z+ft.driftZ-ft.z;
     const gain=Math.min(1,dt*(pivot?4.93:6.95)/Math.max(.0001,Math.hypot(dx,dz)));
     ft.x+=gain*dx;ft.z+=gain*dz;
     ft.angle+=clamp(wrap(targetYaw-ft.angle),-dt*15,dt*15);
     if(pivot)h=Math.max(h,Math.min(4,error/scale*.72));
   }else if(!pinned){
     ft.x=x;ft.z=z;ft.angle=targetYaw;
     ft.driftX=ft.driftZ=0;
   }
   ft.contact=stancePhase&&!ft.unpin;
   if(active){
     h=approach(ft.lift,h,dt*173);
     tilt=approach(ft.tilt,tilt,dt*8.3);
   }
   ft.weight=(1-smooth(.18,3.2,h))*(1-m.dash);
   if(touch){
     m.contacts++;
     if(hero&&m.speed>.43&&!m.land)streetAudio.play('step',a,'',.76+.31*r);
   }
   // Over the temple stairs, clear the nosing in flight. Sample the exact
   // tread height at touchdown, never the smoothed height of the torso.
   const surface=heightAt(ft.x,ft.z);
   if(h>.01&&steps(ft.x,ft.z)>.01&&!m.push){
     const ramp=setGround(ft.x,ft.z-.11);
     const airborneY=mix(surface,Math.max(surface-.025,ramp),smooth(.06,2.5,h));
     ft.y=approach(ft.y,airborneY,dt*2.21);
   }else ft.y=surface;
   ft.lift=h;ft.tilt=tilt;
 }
 function update(a,dx,dz,dt,burst=false,steering){
   // Switching dialogue lines or resuming a tab redraws with no elapsed time.
   // Keep the last pose. Dividing the turn by zero poisons every later joint.
   if(!Number.isFinite(dt)||dt<=0)return;
   const m=a.motion;
   const travel=Math.hypot(dx,dz),speed=travel/dt;
   if(burst&&!m.push)launch(a,dx,dz);
   const moving=travel>1e-5&&!burst;
   if(steering!==undefined&&!burst)turn(a,cos(steering),sin(steering));
   else if(travel>1e-5)turn(a,dx,dz);
   const old=m.heading;
   // The eyes lead the shoulders a little when changing direction.
   const delta=wrap(m.want-m.heading);
   const cap=burst?32:19;
   m.heading=wrap(m.heading+clamp(delta*(1-Math.exp(-dt*(burst?42:24))),-cap*dt,cap*dt));
   m.look=wrap(m.look+clamp(wrap(m.want-m.look)*(1-Math.exp(-dt*34)),-27*dt,27*dt));
   const angleStep=wrap(m.heading-old);
   m.turning=mix(m.turning,angleStep/dt,1-Math.exp(-dt*17));
   m.bank=mix(m.bank,clamp(m.turning*.071,-.8,.8),1-Math.exp(-dt*12));
   m.level=mix(m.level,setGround(a.x,a.z),1-Math.exp(-dt*27));
   m.speed=mix(m.speed,moving?speed:0,1-Math.exp(-dt*22));
   m.run=mix(m.run,smooth(1.60,2.53,m.speed),1-Math.exp(-dt*18));
   m.age+=dt;
   m.slope=steps(a.x,a.z)*smooth(.21,.75,Math.abs(a.z< -16&&Math.abs(a.x)>9.4?cos(m.heading):sin(m.heading)));
   if(burst){
     const t=a.phase;
     m.atRest=0;m.land=0;m.glide=t;
     m.dash=smooth(0,.235,t)*(1-smooth(.71,1,t));
     m.push=smooth(0,.24,t)*(1-smooth(.64,1,t));
     // Match both legs to the first contact of a run, so a held direction
     // continues the same stride and a released direction gathers to rest.
     if(t>.3)m.cycle=m.lead===1?0:.5;
     m.power=mix(m.power,1,smooth(.56,.91,t));
     m.run=mix(m.run,1,smooth(.56,.91,t));
     m.speed=mix(m.speed,4.43,smooth(.56,.91,t));m.stride=2.04;
   }else if(moving){
     if(m.atRest>.18)m.cycle=.268;
     m.atRest=0;
     m.power=approach(m.power,clamp(.36+m.speed*1.12,.41,1),dt*7.62);
     const natural=(.693+.413*m.speed)*(a.h/1.62);
     m.stride=clamp(mix(natural,.823,m.slope),.73,2.04);
     m.cycle=cycle(m.cycle+travel/m.stride);
   }else{
     const pivot=m.atRest>.32&&Math.abs(delta)>.47;
     if(!burst&&(m.atRest===0||pivot)){
       collect(m);m.atRest=0;
     }
     m.atRest+=dt;
     m.power=approach(m.power,0,dt*6.34);
   }
   if(!burst){
     if(m.push>0)m.land=1;
     m.dash=m.push=m.glide=0;
     m.land=Math.max(0,m.land-dt*6.18);
   }
   m.coast=mix(m.coast,burst?1:m.power*(.46+.54*m.run),1-Math.exp(-dt*(burst?17:8.7)));
   for(const ft of m.feet)step(a,ft,dt,angleStep);
   a.walk=m.cycle;
   a.action=burst?'dash':m.power>.027?'walk':'idle';
 }
 // Capture the exact pose for an afterimage without retaining a live reference.
 function echo(a){
   return {...a,motion:{...a.motion,feet:a.motion.feet.map(f=>({...f}))},life:.158};
 }
 return {make,turn,aim,update,echo,bearing,wrap,steps};
})();
