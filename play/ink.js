'use strict';
// Project transient paint, hit marks and intent onto the live camera.
const Ink=(()=>{
 const c=inkCanvas.getContext('2d'),cream='#fff1c3',black='#231814',red='#b72d18';
 const face='"DFKai-SB","STKaiti","KaiTi","Kaiti TC","Noto Serif TC",serif';
 const ui='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
 let cam,W,H,near=[];
 const P=(a,h=0,x=0,z=0)=>{
    const v=cam.project([a.x+x,(a.y||0)+h,a.z+z]);
    return {x:v.u*W,y:v.v*H,k:H*.5*cam.lens[1]/v.d,d:v.d};
 };
 function printed(s,x,y,k,fill,edge=black,font=face,w=3){
   c.font='900 '+k+'px '+font;c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
   if(edge){c.strokeStyle=edge;c.lineWidth=w;c.strokeText(s,x,y);}
   c.fillStyle=fill;c.fillText(s,x,y);
 }
 function path(points,fill,line=null,size=1.5){
   c.beginPath();c.moveTo(...points[0]);
   for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
   c.closePath();
   if(fill){c.fillStyle=fill;c.fill();}
   if(line){c.strokeStyle=line;c.lineWidth=size;c.stroke();}
 }
 function box(x,y,w,h,r,col,stroke=null){
   c.beginPath();
   if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
   c.fillStyle=col;c.fill();
   if(stroke){c.lineWidth=1.25;c.strokeStyle=stroke;c.stroke();}
 }
 function ellipse(x,y,w,h,col,l=1.7,from=0,to=TAU){
   c.beginPath();c.ellipse(x,y,w,h,0,from,to);
   c.strokeStyle=col;c.lineWidth=l;c.stroke();
 }
 function hint(a,y,label,color=cream){
    const p=P(a,0),v=p.y-p.k*y;
    if(p.d<1||p.x<-15||p.x>W+15||v<5||v>H-15)return;
    const center=clamp(p.x,51,W-51);
    const w=label.length*12+13;
    // The destination pin, then the closest readable street signs take priority.
    if(near.some(([x,y0,rx,ry])=>Math.abs(center-x)<rx+w/2+4&&Math.abs(v-2-y0)<ry+13))return;
    near.push([center,v-2,w/2,10]);
    box(center-w/2,v-12,w,20,3,'#1d1915d7','#d5ac6d');
    printed(label,center,v-2,11.5,color,null,ui);
 }
 function markers(){
   const heroPoint=P(hero);
   near.length=0;
   const pins=game.battle?Brawl.seek(hero):Story.current().goal;
   const target=pins?P(pins):null;
   let pinX,pinY;
   if(pins){
     pinX=clamp(target.x,68,W-68);
     pinY=clamp(target.y-target.k*(pins.h||0)-29,83,H-69);
     if(pinX<196||pinX>W-196)pinY=clamp(pinY,128,H-186);
     if(!game.battle&&Math.abs(pinX-W*.5)<121&&game.bannerClock>0)pinY=Math.max(131,pinY);
     if(!game.battle)near.push([pinX,pinY,Math.max(41,24+(pins.name?.length||0)*7),17]);
   }
   if(!game.battle)near.push([heroPoint.x,heroPoint.y-heroPoint.k*hero.h*.74,10,heroPoint.k*hero.h*.36]);
   if(hero.hp>0&&!hero.gripped){
     const p=heroPoint,hit=hero.act?.key==='dodge';
     ellipse(p.x,p.y+1,p.k*.388,p.k*.138,'#331a0a78',2.5);
     ellipse(p.x,p.y+1,p.k*.388,p.k*.138,hit?'#ffffc9':'#f9d77c',1.18);
     path([[p.x-4.6,p.y+p.k*.14+3.8],[p.x+4.6,p.y+p.k*.14+3.8],[p.x,p.y+p.k*.14+.3]],'#ffe79e','#6b4310',.87);
   }
   for(const f of enemies){
     if(f.gone||f.hp<=0||f.gripped)continue;
     const p=P(f),h=p.k*(f.h+f.lift),y=p.y-h*(1-.61*f.flat)-9,x=p.x,w=(f.kind==='hou'||f.kind==='tiger')?62:f.kind==='big'?42:37;
     if(p.d<1||x<0||x>W||y<0||y>H)continue;
     const school=f.school;
     const warn=f.act&&(f.act.t<f.act.hit||f.act.wave&&f.act.t<f.act.hit+.245);
     box(x-w/2-1,y-3,w+2,5.6,1.2,'#28120fe6',warn?'#ffe798':'#411f14d6');
     box(x-w/2,y-2,w*f.hp/f.max,3.6,.7,warn?'#ffd168':'#ef5131');
     if(warn){
       const r=Math.min(1,f.act.t/f.act.hit);
       const q=f.act;
       const alert=q.counter?'反擊':{ram:'衝',smash:'砸',roar:'震地',pounce:'飛撲',thrust:'直刺',staffSweep:'橫掃',scythe:'掃腿'}[q.key];
       if(alert){
          const angle=q.angle,span=({ram:.57,pounce:.74,thrust:.63,staffSweep:3.82,roar:TAU,scythe:4.52})[q.key]||2.8;
          const rays=[];
          for(let i=0;i<2;i++)for(let j=0;j<=30;j++){
            const s=j/30;
            const reach=q.range+(q.remaining??q.step??0);
            const t=i?(q.wave?0:.31):reach,k=angle+(s-.5)*span*(i?-1:1);
            const loc=P(f,0,cos(k)*t,sin(k)*t);
            rays.push([loc.x,loc.y]);
          }
          path(rays,'rgba(225,58,20,'+(.13+.19*r)+')',r>.69?'#fff196':'#ffc089b8',q.wave?2:1.33);
          if(q.wave&&r<1){
            const fill=[];
            for(let i=0;i<=32;i++){
              const k=i*TAU/32,loc=P(f,0,cos(k)*q.range*r,sin(k)*q.range*r);
              fill.push([loc.x,loc.y]);
            }
            path(fill,'#f5532128','#ffb58acc',1.42);
          }
          printed(alert,x+26,y-21,12.5,'#ffe793','#49180d',ui,3.2);
       }
       c.save();c.translate(x,y-20);c.scale(.84+.34*r,.84+.34*r);
       path([[0,-14],[10,-1],[0,14],[-10,-1]],'#bf2916','#ffd294');
       printed('!',0,-.5,19,'#fff3bc',null,ui);c.restore();
     }else if(school?.guard>0){
       const bars=school.bars;
       for(let i=0;i<bars;i++)box(x-bars*6+i*12,y-10,10,4,1,'#65e3ff','#043651');
       printed('鐵架',x,y-21,13.4,'#a0f8ff','#06354a',ui,3.5);
     }else if(school?.opening>.14&&!f.down)printed(school.label&&school.opening>.76?school.label:'破綻',x,y-14,13,'#fff69b','#673710',ui,3.4);
     else if(f.guard>0)printed('架',x,y-14,14,'#b0ebee',black);
     else if(!f.down&&['hou','tiger','big','swift','pole','lion','master'].includes(f.kind)&&(!game.textTime||game.voice?.a!==f)&&dist(hero,f)>2.26)printed(f.name,x,y-11,11.6,cream,black,ui,2.7);
   }
   if(game.party&&!partner.gone&&partner.hp){
     const p=P(partner);
     ellipse(p.x,p.y,p.k*.39,p.k*.131,'#63eacc',1.45);
     if(dist(hero,partner)>1.74&&!(game.voice?.a===partner&&game.textTime>0)&&
        !enemies.some(b=>b.hp>0&&dist(b,partner)<1.84))hint(partner,partner.h+.335,'阿桂','#90f5d0');
   }
   if(!game.battle&&!game.zone)for(const s of stations){
     if(!game.roam&&(Guide.done(s.id)||s.id==='park'||s.id==='market'||s.id==='street'))continue;
     if(dist(hero,s)>6.33||dist(hero,s)<1.85||game.goal?.point===s)continue;
     const who=guides[s.npc]||s;
     if(Saga.isLocal(who))continue;
     hint(who,(who.h||1.34)+.45,(Guide.done(s.id)?'':'◇ ')+Guide.name(s.id));
   }
   const grab=game.roam?null:Brawl.nearby()?.o;
   for(const a of game.roam?[]:items){
     if(a.gone||dist(hero,a)>6.75)continue;
     const k=a.kind==='cane'?.176:a.kind==='umbrella'?.26:a.kind==='crate'?.716:.616;
     const p=P(a,k);
     const pulse=Math.pow((1+cos(seconds*3.57+a.x))/2,2);
     c.save();c.translate(p.x,p.y-3*pulse);c.scale(.662+pulse*.646,.662+pulse*.646);
     path([[0,-7],[1.46,-1.65],[6.71,0],[1.54,1.85],[0,7],[-1.46,1.44],[-6.64,0],[-1.51,-1.63]],'#ffefa9','#8c532a',.89);c.restore();
     if(!game.gear&&grab===a&&!game.started)hint(a,k+.58,a.name);
   }
   if(game.route.length){
     let pos=hero;
     for(const to of game.route){
       const length=dist(pos,to);
       for(let i=.39;i<length;i+=.49){
          const pt={x:mix(pos.x,to.x,i/length),z:mix(pos.z,to.z,i/length)};pt.y=heightAt(pt.x,pt.z);
          const p=P(pt,.016);if(p.d<1)continue;
          ellipse(p.x,p.y,2.27,1.02,'#ffe592b3',1.76);
       }
       pos=to;
     }
     const t=P({x:pos.x,z:pos.z,y:heightAt(pos.x,pos.z)},.02);
     if(t.d>1)ellipse(t.x,t.y,13,5,'#ffd999dc',1.62);
   }
   if(!game.battle){
     const goal=Story.current().goal;
     const door=Interiors.door();
     if(door&&!game.auto&&dist(hero,door)<(game.zone>=6?5:25))hint(door,door.sign,'◇ '+door.label,'#ffebac');
     if(game.zone===5&&!game.auto&&hero.z>Crossing.near+4.4&&hero.x<Crossing.x-4.45)
       hint({x:Crossing.x,z:Crossing.near,y:Crossing.deck},2.65,'臺北橋　往三重埔','#ffebac');
     for(const v of Saga.locals())if(v!==goal&&dist(hero,v)<9.74&&dist(hero,v)>1.36&&(!game.textTime||game.voice?.a!==v))hint(v,v.h+.44,v.name,'#ffe1a0');
     for(const s of Story.stalls())if(dist(hero,s.a)<6.68&&s.a!==goal&&(!game.textTime||game.voice?.a!==s.a)&&dist(hero,s.a)>1.16)hint(s.a,s.a.h+.43,s.short);
   }
   const marker=byId('waypoint');
   const goal=pins,pt=target;
   marker.hidden=true;
   if(goal){
     const out=pt.x<37||pt.x>W-43||pt.y<103||pt.y>H+(game.battle?12:-22)||pt.d<2;
     if(!game.battle||out){
       const x=pinX,y=pinY;
       const angle=out?Math.atan2((pt.y-heroPoint.y),pt.x-heroPoint.x):PI/2;
       marker.hidden=false;marker.style.left=x+'em';marker.style.top=y+'em';
       const str=out?game.battle?'對手':Math.max(1,Math.round(dist(goal,hero)))+' 步':goal.name||Story.current().area;
       if(marker.dataset.last!==str){marker.dataset.last=str;marker.innerHTML='<i></i><b>'+str+'</b>';}
       marker.firstChild.style.transform='rotate('+angle+'rad)';
       if(!out&&!game.battle)ellipse(pt.x,pt.y,Math.max(13,pt.k*.46),Math.max(4,pt.k*.154),'#ffd466',2.3);
     }
   }
 }
 function trail(a){
   const A=a.act;if(!A||a.gripped)return;
   if(A.key==='counter'){
     const p=P(a),r=p.k*(.63+.099*sin(A.t*17));
     ellipse(p.x,p.y-p.k*.87,r,r*1.22,'#c5fff5',2,A.t*11,A.t*11+5.62);
     return;
   }
   const sp=['special','wheel','roar','scythe'].includes(A.key);
   const span=sp?.421:A.key==='storm'?.689:A.key==='twin'?.391:A.key==='flurry'?.46:.188;
   if(A.t<A.hit-.075||A.t>A.hit+span||!A.damage||A.key==='quake')return;
   const p=P(a),k=p.k,leg=['kick','heel','sweep','fly','pounce','wheel','scythe','twin'].includes(A.key),staff=['staff','staffSweep','thrust'].includes(A.key);
   const f=clamp((A.t-A.hit+.075)/(sp?.495:.263),0,1),dir=cos(A.angle)<0?-1:1;
   c.save();
   c.translate(p.x,p.y-(a.lift+(A.key==='sweep'||A.key==='scythe'?.31:leg?.862:1.07))*k);
   c.scale(k*dir,k);
   if(['flurry','thrust','rush','riposte','sting','whip','peck','flashPalm','storm','breaker'].includes(A.key)){
     const flurry=A.key==='flurry',storm=A.key==='storm',swift=storm||['sting','whip','peck','flashPalm'].includes(A.key);
     const color=A.key==='thrust'?'#ffb26a':swift||A.key==='riposte'?'#adffff':'#ffe895';
     for(let j=0;j<(storm?4:flurry?3:1);j++){
       const t=clamp((A.t-A.hit+.075-j*(storm?.155:.13))/.235,0,1),y=storm?(j-1.5)*.172:flurry?(j-1)*.202:0;
       const u=.87*t,v=(A.key==='thrust'?1.45:storm?1.04:.69)+u;
       c.globalAlpha=sin(t*PI);path([[u,y-.016],[u+.34,y-.078],[v,y],[u+.34,y+.052]],color);
       if(storm)ellipse(.43,y,.92,.206,'#e4fff1',.028,-1.22+t*2.6,1.93+t*2.6);
     }
     c.restore();return;
   }
   if(A.key==='twin'){
     for(let j=0;j<2;j++){
       const v=clamp((A.t-A.hit+.056-j*.18)/.196,0,1);
       c.globalAlpha=sin(PI*v);
       ellipse(.08,j?-.18:.15,.96,.58,'#bcffed',.067,.11-1.02*v,1.18-.83*v);
     }
     c.restore();return;
   }
   c.globalAlpha=.79*sin(PI*f);
   const top=[],bottom=[];
   const radius=sp?1.87:staff?1.55:leg?.99:.862;
   for(let j=0;j<=24;j++){
     const u=j/24,theta=sp?(f*.85+u*.89)*TAU:(u+f*.88-1.01)*(staff?2.51:1.68);
     const x=radius*cos(theta),y=radius*sin(theta)*(sp?.35:leg?-.762:.53);
     const l=Math.pow(sin(u*PI),.88)*(.07+.069*f);
     top.push([x,y]);bottom.unshift([x*(1-l),y*(1-l)]);
   }
   path([...top,...bottom],a.team===1?sp?'#fff9c4':'#fff0b8':'#ffac63');
   if(sp){
     ellipse(0,0,1.59,.486,'#ffb637',.04,f*TAU,f*TAU+3.86);
     for(let i=0;i<4;i++){
       const u=TAU*(f*1.51+i*.25),h=.16*i-.33;
       ellipse(0,h,1.61+.067*i,.483+.022*i,i%2?'#ffae35':'#fff9b7',.021+.009*i,u,u+2.11);
       const l=1.7*cos(u+2.11),v=.49*sin(u+2.11)+h;
       path([[l-.048,v],[l,v-.085],[l+.049,v],[l,v+.082]],cream);
     }
   }
   c.restore();
 }


 function drawFx(v){
   const p=P(v),t=v.t/v.time;
   if(p.d<.5)return;
   c.save();
   c.translate(p.x,p.y);
   c.globalAlpha=1-smooth(.62,1,t);
   if(v.type==='hit'||v.type==='crit'||v.type==='guard'||v.type==='glint'){
     const block=v.type==='guard',crit=v.type==='crit',glint=v.type==='glint';
     const r=crit?35:glint?11:21;
     const ink=block?'#99efff':crit?'#ff722c':'#ffce6c';
     const random=rng(v.n*523);
     for(let i=0;i<12;i++){
       const a=i*TAU/12+random(-.13,.13),u=cos(a),s=sin(a),spike=r*random(.61,1.54);
       const d=spike*t*1.44,g=spike*(.56+t*1.06),l=(1-t)*(crit?4.7:2.64);
       path([[u*d,s*d],[u*(d+l)-s*l,s*(d+l)+u*l],[u*g,s*g],[u*(d+l)+s*l,s*(d+l)-u*l]],i%2?ink:cream);
     }
     if(t<.6){
       const n=r*(1-t*1.66);
       path([[-n,0],[-n*.24,-.21*n],[0,-n],[.14*n,-.17*n],[n,0],[.2*n,.12*n],[0,n],[-.13*n,.16*n]],'#fffced');
     }
     if(block)ellipse(0,0,8+t*13,12+t*19,'#cafffa',2);
     if(v.text)printed(v.text,9,-24-t*18,18,cream,'#37312e');
   }else if(v.type==='shock'){
     const radius=(.68+2.58*(1-(1-t)**3))*p.k;
     for(let j=0;j<3;j++){
       const r=radius*(1-j*.12);
       ellipse(0,0,r,r*.365,j===1?'#ffffdb':'#f5b431',(1-t)*(j===0?4.54:2.27));
     }
     for(let j=0;j<23;j++){
       const angle=j*TAU/23,s=sin(angle),u=cos(angle),x=u*radius,y=s*radius*.365;
       const h=p.k*(.23+.16*cos(angle*8))*sin(t*PI);
       path([[x-3,y],[x+u*h,y-h],[x+3,y]],'#ffce67');
     }
   }else if(v.type==='burst'){
     const radius=clamp(t*1.3,0,1)*p.k*2.13;
     ellipse(0,0,radius,radius*.42,'#ffdd87',3.4*(1-t));
     for(let i=0;i<19;i++){
       const a=i*TAU/19+t*.346,l=radius*(1.17+.165*cos(i*14));
       path([[cos(a)*radius,sin(a)*radius*.55],[cos(a-.049)*l,sin(a-.049)*l*.52],[cos(a-.079)*l*.88,sin(a-.079)*l*.51]],'#ffec9e');
     }
   }else if(v.type==='dust'||v.type==='break'){
     const random=rng(v.n*817),splinter=v.type==='break';
     for(let i=0;i<12;i++){
       const x=random(-1,1)*(9+36*t),y=-sin(t*PI)*random(6,splinter?37:16)+t*6;
       if(splinter){
         c.fillStyle=i%2?'#e5a661':'#7e401c';c.fillRect(x,y,7.4*(1-t),3.45);
       }else{
         c.beginPath();c.ellipse(x,y,3+5*t,1.8+2.4*t,0,0,TAU);c.fillStyle='#f4dbaf59';c.fill();
       }
     }
   }else if(v.type==='number'){
     c.translate(v.dx*15*(.74+t),-t*20-Math.sin(t*PI)*17);
     const k=1+.32*(1-smooth(0,.29,t));c.scale(k,k);c.rotate(-.129);
     printed(v.text,0,0,+v.text>23?23:18,v.dx===-2?'#ff8972':+v.text>23?'#ffd35f':'#ffefca','#4c211a','Georgia,serif',3.8);
   }else if(v.type==='move'){
     c.rotate(-.074);
     printed(v.text,0,-19-21*t,26,'#ffe08a','#542714',face,4.3);
   }
   c.restore();
 }
 function speech(){
   if(game.textTime<=0||!game.voice)return;
   const {a,line}=game.voice;if(a.gone||a.down||a.daze>0||a.act)return;
   const p=P(a);
   c.font='700 13.2px '+ui;
   let w=c.measureText(line).width+24,x=clamp(p.x,w/2+7,W-w/2-7),y=clamp(p.y-p.k*a.h-49,89,H-107);
   if(game.bannerClock>0&&Math.abs(y-H*.23)<42&&Math.abs(x-W*.5)<w*.5+game.banner.length*14.2+32)return;
   if(p.d<=1||p.x<0||p.x>W)return;
   c.save();
   c.globalAlpha=smooth(0,.24,game.textTime);
   c.shadowColor='#27160a53';c.shadowBlur=8;c.shadowOffsetY=4;
   box(x-w/2,y-15,w,31,6,'#fff1ce','#422919');
   c.shadowColor='transparent';
   path([[x-10,y+14.6],[x-3,y+24.1],[x+5,y+14.6]],'#fff1ce');
   printed(line,x,y,13.2,'#34231d',null,ui);
   c.restore();
 }
 function draw(lens){
   cam=lens;W=layout.w/layout.r;H=layout.h/layout.r;
   c.setTransform(inkCanvas.width/W,0,0,inkCanvas.height/H,0,0);
   c.clearRect(0,0,W,H);
   if(game.mode!=='play'||game.quiet)return;
   if(game.hurt>0&&!game.reduced){
     const v=c.createRadialGradient(W/2,H/2,H*.22,W/2,H/2,W*.565);
     v.addColorStop(0,'#a4140500');v.addColorStop(1,'rgba(196,30,13,'+game.hurt*1.66+')');
     c.fillStyle=v;c.fillRect(0,0,W,H);
   }
   markers();
   for(const a of [hero,partner,...enemies])trail(a);
   for(const d of flashes)drawFx(d);
   speech();
 }
 return {draw};
})();
