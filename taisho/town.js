'use strict';
function shopSigns(){return Arcade.signs();}
function buildDistrict(){
 const {group,way,tree,bush,quad,floor,parts,soil}=Village;
 group('sky');
 const N=16,at=(u,h)=>[119*cos(u*TAU/N),h,119*sin(u*TAU/N)];
 for(let i=0;i<N;i++){
   quad(at(i,-4),at(i+1,-4),at(i+1,71),at(i,71),T.flat,white,16);
   quad(at(i,71),at(i+1,71),[0,71,0],[0,71,0],T.flat,white,16);
 }
 group('road');
 floor(0,-.009,-5,172,192,T.clayCourt,white,uvBox(0,0,20,20),F.land);
 way(-23.34,23.34,16.14,35.82);
 way(-32.068,32.068,27.18,35.706);
 way(-6.59,6.59,34.51,48.6);
 Village.pathMark(-47,47,-65,35.76);
 for(let s of [-1,1]){
   way(-23.07,23.07,38.81,41.751);
   way(s*17.19-1.753,s*17.19+1.753,32.191,47.96);

 }
 Village.pathMark(-80,80,13.23,35.41);
 Arcade.build();
 Precinct.build();
 return {parts:spatialBatches(parts),soil:soil()};
}
