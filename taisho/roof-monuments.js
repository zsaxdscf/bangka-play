'use strict';
// Oblique reductions for the view from Sakaechō. The plan and the distance
// between landmarks are compressed, not a measured reconstruction.
const RoofMonuments=(()=>{
 const cream=0xe8d9bb,sand=0xc2ae90,ivory=0xffedcf,bronze=0x517d74,ink=0x403b31;
 function gable(f,x,y,z,w,h,color,rim,medal=false){
   const {quad,box,disc,bar}=f;
   function field(a,b,q,d,c){
     const t=[x,y+b+d,z+q];
     quad([x-a,y+d,z+q],[x+a,y+d,z+q],t,t,T.flat,c);
   }
   field(w/2,h,0,0,color);
   field(w*.395,h*.64,.021,.102,tint(color,.76));
   for(const s of [-1,1]){
     bar([x,y+h,z+.038],[x+s*(w*.5+.066),y,z+.038],.081,cream,5);
     bar([x,y+h+.093,z],[x+s*(w*.5+.084),y+.089,z],.054,rim,5);
   }
   if(medal){
     disc(x,y+h*.353,z+.098,h*.228,cream,18);
     disc(x,y+h*.353,z+.106,h*.173,0xa48554,18);
     for(let s of [-1,1])for(let i=0;i<5;i++){
       const X=x+s*(.45+i*.25);
       bar([X,y+.184,z+.055],[X+s*.16,y+.379+sin(i*.65)*.13,z+.071],.059,cream,4);
     }
   }
   box(x,y-.088,z,w+.14,.107,.17,rim);
 }
 function museum(K,x,z,g){
   const {frame,group,r,pick}=K;
   group('新公園・列柱廊');
   const m=frame(x,z,-.226,g),{box,stone,hip,post,floor,dome}=m;
   floor(0,.028,0,39,25,T.grass,[.78,.85,.76],uvBox(0,0,12,9));
   floor(0,.052,8.95,34,2.06,T.road,[1.06,1,.88],uvBox(0,0,16,1));
   floor(0,.078,10.11,5.25,6.74,T.road,[.97,.93,.84],uvBox(0,0,2,3));
   stone(0,0,0,29.32,1.53,8.17,0xad9980);
   box(0,1.47,0,28.86,6.04,7.22,cream,T.ashlar,2.15);
   box(0,1.68,3.65,28.532,5.59,.107,0x4b483d);
   for(let s of [-1,1]){
     hip(9.34*s,7.51,0,10.42,7.52,.79,0x747d73,2.11,1,2.01);
     for(let j=0;j<6;j++){
       const u=s*(4.98+j*1.46);
       m.pane(u,1.92,3.715,1.135,5.29,3,[.76,.76,.76]);
       stone(u,4.27,3.921,1.4,.46,.47,sand);
       if(j<5)stone(u+.736*s,1.67,4.112,.34,5.281,.48);
       for(let h of [2.11,4.25])for(let k=-2;k<=2;k++)stone(u+.221*k,h-.31,4.158,.064,.396,.071);
     }
     for(const h of [1.44,2.104,4.26,6.993,7.562])stone(s*9.6,h,4.118,10.562,h===4.26?.346:.166,.65);
   }
   stone(0,.06,0,8.56,8.02,9.2);
   stone(0,7.96,0,8.94,.223,9.524,sand);
   stone(0,8.172,0,8.34,.46,9.07,cream);
   function portico(f,w,n,h=7.3,hero=false){
     const {box,stone,post,pane}=f;
     const d=hero?.957:.656;
     stone(0,.21,-.712,w-.071,1.36,1.93,sand);
     box(0,1.59,-d,w-.531,h-1.87,.119,0x584f3c);
     for(let j=0;j<n-1;j++)pane((j-(n-2)/2)*(w-.743)/(n-1),1.64,-d+.067,w/(n-1)*.734,h-2.46,0,[.68,.71,.71]);
     for(let j=0;j<n;j++){
       const X=(j-(n-1)/2)*(w-.741)/(n-1);
       post(X,1.51,0,.248,.361,sand);
       post(X,1.754,0,h-2.168,.256,cream,10,.206,T.marble,false);
       for(let [a,b,c] of [[.27,.296,.312],[.365,.25,.239]])post(X,h-a-.1,0,.1,b,cream,9,c);
       stone(X,h-.231,0,.649,.22,.623,ivory);
       for(let sign of [-1,1])f.disc(X+sign*.198,h-.291,.251,.081,sand,7);
     }
     for(let [dy,a,b,C] of [[0,.18,.046,sand],[.158,.403,0,cream],[.52,.095,.07,ink],[.614,.157,.19,ivory]])stone(0,h+dy,-.47,w+a*2,a,1.81+b,C);
     for(let j=0;j<23;j++)stone((j-11)*w/24,h+.491,.428,.119,.13,.143,cream);
     gable(f,0,h+.786,.443,w+.31,w*.17,cream,bronze,hero);
     // Ridge of the portico returns into the central drum.
     const a=w*.5+.106;
     for(let sign of [-1,1])f.quad([sign*a,h+.768,.36],[sign*a,h+.768,-2],[0,h+.768+w*.17,-2],[0,h+.768+w*.17,.36],T.flat,0x667469);
   }
   portico(m.local(0,5.75),8.57,6,7.18,true);
   for(let i=0;i<10;i++)stone(0,.124+i*.147,7.789-i*.161,8.15,.151,.233,sand);
   for(let s of [-1,1]){
     stone(s*13.691,1.536,0,2.533,6.138,8.54);
     portico(m.local(13.083*s,4.632),4.331,4,6.882);
     portico(m.local(15.535*s,0,s*PI/2),8.791,6,6.982);
   }
   group('新公園・穹頂');
   post(0,8.491,0,1.697,3.494,sand,32);
   for(let j=0;j<24;j++){
     const a=j*TAU/24,f=m.local(3.51*sin(a),3.51*cos(a),a);
     f.pane(0,8.819,0,.675,1.192,0,[.68,.79,.87]);
     f.stone(.46,8.72,-.011,.125,1.37,.192);
   }
   for(let [y,rad] of [[8.609,3.704],[9.955,3.62],[10.174,3.726]])post(0,y,0,.172,rad,cream,32);
   dome(0,10.272,0,3.537,3.26,bronze,32,8,2,0x88a792);
   post(0,13.45,0,.149,.521,0x445f53,16);
   post(0,13.592,0,.332,.298,cream);
   post(0,13.903,0,.257,.491,bronze,12,.046);
   post(0,14.137,0,.214,.042,0xb78f53,6);
   group('新公園・椰林');
   for(let s of [-1,1]){
     for(let x of [3.628,11.754]){
       const X=s*x;
       post(X,.018,9.42,2.432,.065,ink,7,.047);
       post(X,.018,9.42,.353,.124,bronze,7,.091);
       post(X,2.423,9.42,.287,.157,ivory,8,.118);
       m.panel(X,2.431,9.549,.184,.233,T.flat,ivory,65);
       m.lamp(X,2.561,9.416,.969);
     }
     for(let j=0;j<4;j++)m.palm(s*(4.51+j*2.56),8.05+r(-.71,.55),r(6.69,8.61),.07,r(.71,1.08));
     for(let i=0;i<14;i++)m.grove(s*r(15.81,21.91),r(-7.53,12.151),r(4.242,9.751),0,1);
     for(let j=0;j<12;j++)m.grove(s*r(3,17.93),r(11.4,15.46),r(2.458,6.57),0,1,pick([0x97ae61,0x9ec17d,0xbcc481,0x57856d]));
   }
 }
 function office(K,a){
   // View from the town side. The tower is on the east wing of a double
   // courtyard. The entrance has its pre-1945 dome and the roof is slate.
   const {group,M,r}=K;
   const {box,post,stone,dome,hip}=a;
   const C=0xe5d4b7,red=0xb05339,slate=0x727e7e,wall=(f,x,y,z,w,h,d)=>f.box(x,y,z,w,h,d,[1.24,1.21,1.15],M.brick,2.19);
   group('總督府・北翼');
   a.floor(0,.047,-9,47.6,33,T.grass,[.74,.84,.749],uvBox(0,0,11,8));
   a.floor(0,.088,3.83,8.434,6.798,T.road,white,uvBox(0,0,4,3));
   function wing(f,w,n,porch=true){
     const {pane,box,stone,hip,arch}=f;
     wall(f,0,.071,-2.16,w,7.66,4.32);
     stone(0,.13,-2.093,w+.046,1.242,4.49,sand);
     for(let [h,d] of [[1.392,.1],[3.232,.104],[4.51,.124],[5.91,.15],[6.14,.098],[7.247,.099],[7.571,.254]]){
       stone(0,h,-2.11,w+.06,d,4.515,C);
     }
     const dx=w/n;
     for(let i=0;i<n;i++){
       const u=(i+.5)*dx-w/2;
       for(let j=0;j<4;j++)pane(u,.439+1.451*j,.012,.73*dx,1.049,j===3?2:0,[.773,.84,.91]);
       pane(u,6.39,.022,dx*.614,.816,1);
       if(porch){
         box(u,1.456,.139,.816*dx,3.684,.132,0x462f27);
         pane(u,4.753,.108,.903*dx,1.223,2,[.661,.752,.86]);
         arch(u,5.26,.279,dx*.932,.674,.108,C);
         for(let sign of [-1,1]){
           const X=u+sign*dx*.491;
           stone(X,1.411,.146,.103,3.88,.292,C);
           stone(X,5.142,.162,.165,.158,.351,C);
         }
         for(let y of [1.623,3.121,4.531])stone(u,y,.182,dx,.144,.29,C);
       }else{
         for(let h of [2.861,4.344,5.773])stone(u,h,.066,.82*dx,.078,.127,C);
         arch(u,5.266,.137,dx*.762,.594,.129,C,9);
         for(let side of [-1,1]){
           const X=u+side*dx*.388;
           stone(X,1.454,.065,.105,3.837,.149,C);
           stone(X,5.197,.097,.152,.105,.218,C);
         }
       }
     }
     hip(0,7.812,-2.142,w+.11,4.456,1.318,slate,1.051,1,2.471);
     for(let j of [-1,1]){
       const u=j*w*.241;
       box(u,8.91,-2.06,.349,.574,.476,0x766157);
       stone(u,9.471,-2.06,.393,.101,.517,sand);
     }
   }
   for(let s of [-1,1]){
     wing(a.local(s*8.99,0),12.796,7);
     wing(a.local(s*17.015,-10.74,s*PI*.5),16.77,10,false);
     wing(a.local(s*8.341,-21.46,PI),13.91,9,false);
   }
   wing(a.local(-2.12,-10.713,-PI*.5),14.31,7,false);
   function corner(f,wide,h,cap=true){
     const {box,stone,hip}=f;
     wall(f,0,.092,0,wide,h,wide);
     for(let y of [1.512,1.84,3.916,4.557,5.87,h-1.18,h-.292,h])stone(0,y,0,wide+.151,y===h?.21:.133,wide+.151,C);
     for(let side of [0,PI/2,-PI/2]){
       const b=f.local(wide*.5*sin(side),wide*.5*cos(side),side);
       for(let j=-1;j<=1;j++){
         const X=j*wide*.226;
         for(let k=0;k<3;k++)b.pane(X,2.053+k*(h-3.42)/3,.015,wide*.181,(h-3.11)/3-.12,k===2?1:0);
       }
       for(let s of [-1,1])b.stone(s*wide*.424,2.051,.058,wide*.079,h-2.04,.187,C);
       if(cap)gable(b,0,h-.707,.173,wide*.877,.879,cream,ink,true);
     }
     if(cap){
       stone(0,h+.144,0,wide*.998,.478,wide*.998);
       for(let i of [0,PI/2,PI]){
         const b=f.local(wide*.504*sin(i),wide*.504*cos(i),i);
         for(let j=-2;j<=2;j++)b.pane(j*.571,h+.197,.012,.38,.343,2);
       }
       stone(0,h+.654,0,wide*1.027,.141,wide*1.027);
       hip(0,h+.793,0,wide+.12,wide+.12,1.107,0x7e8d89,wide*.506,1,1.496);
       f.post(0,h+1.85,0,.357,.065,ink,6,.021);
     }else{
       hip(0,h+.205,0,wide+.073,wide+.073,.779,slate,wide*.176);
       stone(0,h+.94,0,wide*.675,.155,wide*.675);
     }
   }
   for(let s of [-1,1])for(let d of [0,1])corner(a.local(15.402*s,d?-20.034:-1.251,s<0?-1.57:0),3.797,8.466);
   group('總督府・中央塔');
   wall(a,0,.064,-.953,6.251,9.082,3.63);
   for(let y of [1.63,3.72,5.59,7.102,8.188,9.057])stone(0,y,-.953,6.379,.152,3.889);
   for(let j=-2;j<=2;j++)for(let y of [4.194,6.211,7.63])a.pane(j*.947,y,.932,.766,1.328,1);
   for(let s of [-1,1]){
     corner(a.local(s*3.334,-.146),1.987,9.121,false);
     post(1.651*s,0,1.25,6.714,.551,red,12);
     for(let h of [1,3.494,4.228,4.506,6.523])post(1.651*s,h,1.25,.16,.59,C,12);
     dome(1.651*s,6.645,1.25,.569,.595,0x9b9683,12,4,3);
   }
   stone(0,.117,1.559,3.142,3.776,2.241,sand);
   a.pane(0,.377,2.688,1.697,2.971,1,[.67,.74,.797]);
   a.arch(0,2.305,2.744,1.93,1.161,.186,C);
   for(let x of [-1.402,1.402])post(x,.322,2.717,3.145,.164,cream);
   stone(0,3.688,1.441,3.41,.231,2.963);
   dome(0,3.893,1.676,1.556,1.121,0x828c85,16,5,2);
   const t=a.local(0,-1.008);
   wall(t,0,8.849,0,2.99,9.651,3.253);
   for(let i=0;i<4;i++){
     const yaw=i*PI/2,d=i%2?1.495:1.627,U=i%2?1.627:1.495;
     const f=t.local(d*sin(yaw),d*cos(yaw),yaw);
     for(let j of [-1,1]){
       const X=U*j;
       f.stone(X*.943,9.21,.003,.162,8.819,.179,C);
       for(let j=0;j<7;j++){
         const h=14.223+j*.619;
         f.stone(X*.906,h,.076,.339,.238,.199,C);
         f.stone(X*.723,h+.268,.121,.237,.191,.147,C);
       }
       f.stone(X*.764,9.233,.033,.067,5.918,.065,C);
     }
     for(let j=0;j<3;j++){
       const y=9.688+j*1.717;
       f.pane(0,y,.036,.69,.96,0,[.728,.735,.819]);
       for(let s of [-1,1])f.stone(s*.387,y+.011,.055,.082,.942,.093,C);
       f.stone(0,y-.021,.109,.787,.091,.142,C);
       f.stone(0,y+.948,.117,.847,.117,.176,C);
     }
     f.panel(0,15.418,.036,U*1.86,3.23,T.flat,0x4d372e);
     for(let j=-1;j<=1;j++){
       f.pane(j*.794,15.741,.051,.683,2.717,1,[.798,.864,.89]);
       f.arch(j*.794,18.077,.192,.691,.356,.072,cream,7);
     }
     for(let j=-1.5;j<2;j++){
       const X=j*.79;
       f.post(X,15.573,.192,2.696,.079,C,8);
       for(let h of [15.507,17.99,18.41])f.stone(X,h,.19,.256,.151,.304,ivory);
     }
     for(let j=-1;j<=1;j++)f.pane(j*.762,18.908,.018,.44,.481,2);
   }
   for(let [h,w,d] of [[9.24,3.234,.119],[14.935,3.173,.12],[15.226,3.437,.16],[15.508,3.473,.137],[18.506,3.562,.209],[18.829,3.401,.145],[19.469,3.567,.176]])t.stone(0,h,0,w,d,w+.173);
   wall(t,0,18.612,0,2.965,.974,3.233);
   t.hip(0,19.625,0,3.438,3.529,1.272,0x566969,1.719,1,1.7);
   for(let s of [-1,1])for(let u of [-1,1]){
     const x=s*1.394,z=u*1.533;
     t.stone(x,14.89,z,.353,4.852,.367);
     for(let y of [16.16,16.79,17.42,18.86,19.516])t.box(x,y,z,.375,.143,.382,red);
     t.post(x,19.638,z,.611,.217,0x687268,8,.043);
     t.post(x,20.21,z,.294,.027,ink,5);
   }
   t.post(0,20.719,0,1.675,.037,ink,7,.02);
   group('官廳街・綠帶');
   for(let j=0;j<14;j++){
     a.grove(18.662+r(0,1.664),-22.404+j*1.92,r(3.18,6.83),0);
     if(j<6)for(let s of [-1,1])a.palm(s*(3.8+j*2.09),3.065,r(4.278,6.87),0,.72);
   }
 }
 return {office,museum};
})();
