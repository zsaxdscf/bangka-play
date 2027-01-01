'use strict';
// The illustrated plan and positions are shared with the 1925 walking edition.
const StreetChart=(()=>{
 const X=x=>220+x*5.173,Z=z=>198.1+z*3.053;
 function draw(ink){
    const c=ink.getContext('2d');c.scale(2,2);
    const moss='#6e8164',wash='#405549',brown='#765339',red='#9e4b30',rice='#f4e4bd';
    const r=rng(3232),tile='#536558';
    function box(x0,x1,z0,z1,color){
      c.fillStyle=color;c.fillRect(X(x0),Z(z0),X(x1)-X(x0),Z(z1)-Z(z0));
    }
    function stroke(pts,col,w=1.2){
      c.strokeStyle=col;c.lineWidth=w;c.beginPath();
      pts.forEach(([x,z],i)=>i?c.lineTo(X(x),Z(z)):c.moveTo(X(x),Z(z)));c.stroke();
    }
    function roof(x,z,w,d,hue=tile){
      box(x-w/2+.39,x+w/2+.54,z-d/2+.749,z+d/2+.921,'#72533855');
      box(x-w/2,x+w/2,z-d/2,z+d/2,hue);
      for(let s of [-1,1]){
        let t=z+s*d*.5;
        for(let i=1;i<w*1.65;i++)stroke([[x-w*.5+i/1.65,z],[x-w*.5+i/1.65,t]],'#eee1af55',.61);
        stroke([[x-w*.5-.209,t+s*.461],[x-w*.391,t],[x+w*.391,t],[x+w*.5+.209,t+s*.461]],brown,1.5);
        for(let q of [-1,1])stroke([[x+q*w*.442,z],[x+q*w*.5,t]],'#e6c787',1.13);
      }
      stroke([[x-w*.45,z],[x+w*.45,z]],'#d8bc83',1.7);
    }
    function text(v,x,y,k=12,col=wash){
      c.textAlign='center';c.fillStyle=col;c.font='bold '+k+'px DFKai-SB,BiauKai,"Songti TC",serif';c.fillText(v,x,y);
    }
    c.fillStyle='#dbc796';c.fillRect(0,0,440,358);
    c.fillStyle='#f2e4bd';c.fillRect(1.5,1.5,437,355);
    for(let i=0;i<1800;i++){
      c.fillStyle='rgba(79,51,24,'+r(.016,.073)+')';c.fillRect(r(2,436),r(2,354),r(.5,3.4),r(.547,1.673));
    }
    box(-23.17,23.17,-59.761,24.281,'#e2cd9d');
    for(let s of [-1,1]){
      for(let j=0;j<13;j++){
        let u=-58+j*6.257;
        for(let k of [26.822,36.44])roof(s*k,u,5.851,5.531);
      }
      box(16.007*s,23.22*s,-45.061,5.602,tile);
      for(let j=0;j<4;j++)stroke([[s*(17+j*1.738),-45],[s*(17+j*1.738),2.7]],'#ebd59f7d',.71);
      for(let j=0;j<14;j++)stroke([[s*16.027,-44+j*3.37],[s*23.221,-44+j*3.37]],'#24352de4',1.49);
      for(let j=0;j<3;j++)roof(s*(26.344+j*5.962),24.337,5.632,6.794);
      box(s*23.539,s*39.73,35.14,50.81,'#d0be93');
      stroke([[s*BOOK.lamp,BOOK.fence],[0,BOOK.fence]],brown,1.44);
      stroke([[s*6.266,36.433],[s*22.44,36.433]],moss,1.1);
      for(let j=0;j<23;j++){
        c.beginPath();c.fillStyle=choiceFor(j);
        c.arc(X(s*r(8.347,22.34)),Z(r(37.7,48.814)),r(3,7),0,TAU);c.fill();
      }
      function choiceFor(j){return ['#81906194','#8b934e88','#647f5984'][j%3];}
      roof(s*16.89,-51.81,12.771,14.13);
      roof(s*17.211,9.548,12.024,11.516);
      roof(s*9.186,8.347,5.821,9.816,'#a4562f');
      c.beginPath();
      for(let j=0;j<7;j++){
        const a=TAU*j/6;
        c.lineTo(X(s*19.549)+cos(a)*17,Z(-3.236)+sin(a)*13);
      }
      c.fillStyle='#614430';c.fill();c.strokeStyle='#ac834e';c.lineWidth=2;c.stroke();
    }
    roof(0,-51.39,20.728,16.246);roof(0,8.15,15.401,10.246,'#b56732');
    box(-10.76,10.76,-36.376,-15.6,'#c4af82');
    box(-3.419,3.419,-16.16,-11.655,brown);
    roof(0,-25.817,21.42,20.07);roof(0,-25.817,16.361,14.29);
    for(let i=0;i<4;i++)stroke([[-1.604,-11.66+i*.467],[1.604,-11.66+i*.467]],brown,.72);
    stroke([[-40,28.3],[40,28.3]],'#a584539a');stroke([[-40,35.172],[40,35.172]],'#a584539a');
    for(let i of [-1,1]){
      c.beginPath();c.arc(X(i*BOOK.lamp),Z(BOOK.fence),4.478,0,TAU);c.fillStyle=brown;c.fill();
    }
    c.fillStyle=rice;c.fillRect(5,5,32,62);
    text('北',21,23,13);c.fillStyle=red;c.beginPath();
    c.moveTo(21,26);c.lineTo(15,52);c.lineTo(21,48);c.lineTo(27,52);c.fill();
    text('西',52,292);text('東',389,292);
    text('後　庭',X(-8.12),Z(-39.361),11,brown);
    text('正　殿',220,Z(-24.182),13,rice);
    text('前庭',X(-8.46),Z(-3.095),11,brown);
    text('公　園',220,Z(48.19),11,moss);
    text('格局示意',390,346,11,brown);
 }
 return {draw,X,Z};
})();
