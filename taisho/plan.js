'use strict';
// 1925. South (+z) is the public park. Positions are design estimates in metres.
// A 308 × 496 drawing guides the proportions, not an assertion of surveyed lengths.
// Outer walls ±23.1. At the gate recess use x=±17.1. The central fence is closed.
//          x = .15 * (drawing x - 183), z = .15 * (drawing y - 456)
Object.assign(T,{
 clayCourt:26,graniteRoad:27,panTile:28,ashlar:29,octagon:30,pierced:31,relief:32,screen:33,
 lacquer:34,porcelain:35,bronze:36,glaze:37,ridgeDragon:38,tail:39,jewel:40,copperColumn:41,stoneColumn:42,bracket:43,
 sash:44,boards:45,arch:46,joss:47,cloth:48,fruit:49,frond:50,camphor:51,bonsai:52,cab:53,cycle:54,wares:55
});
const BOOK={
 hill:-59.15, rear:-44.7, main:-25.65, court:-6, front:8.4, wing:9.45, entry:13.5,
 shoulder:17.1, bell:-3.15, fence:24.05, lamp:14.75, lane:31.15
};
const Stairs=(()=>{
 // Each landing is a rectangle, the step masks extend out from an edge.
 // Geometry, walking, shadows, tap routing and the tiny soles all share this list.
 const pads=[],runs=[];
 function pad(x0,x1,z0,z1,y){pads.push({x0,x1,z0,z1,y});}
 function add(x,z,w,n,d,y0,y1,direction=1){
   runs.push({x,z,w,n,d,y0,y1,direction});
 }
 // Entrance and gateway plinth. Descend once into the front court.
 pad(-23.1,23.1,3.75,11.67,.51);
 pad(-23.1,-10.75,11.67,14.18,.51);
 pad(10.75,23.1,11.67,14.18,.51);
 for(const side of [-1,1])add(side*17.1,14.18,5.67,3,.39,0,.51);
 add(0,11.67,5.44,3,.39,0,.51);
 add(0,3.75,32.4,3,.39,0,.51,-1);
 // Five-bay main hall raised above a forecourt with a projecting worship terrace.
 pad(-10.35,10.35,-36,-15.75,1.05);
 pad(-3.54,3.54,-15.75,-11.7,1.05);
 for(const side of [-1,1]){
   add(side*5.22,-15.75,2.96,6,.365,0,1.05);
   add(side*10.35,-18.18,2.34,6,.34,0,1.05,side*2);
 }
 add(0,-11.7,3.13,6,.365,0,1.05);
 add(0,-36,3.86,6,.365,0,1.05,-1);
 // Back hall portico
 pad(-23.1,23.1,-59.16,-44.7,.36);
 add(0,-44.7,31.32,2,.365,0,.36);
 function at(x,z,soft=false,zone=false){
   for(let i=0;i<runs.length;i++){
     const r=runs[i],lateral=Math.abs(r.direction)===2;
     const cross=Math.abs(lateral?z-r.z:x-r.x);
     if(cross>r.w*.5+(zone?.37:0))continue;
     const offset=(lateral?x-r.x:z-r.z)*Math.sign(r.direction);
     const hi=r.n*r.d;
     if(zone){
       if(offset<-.96||offset>hi+1.14)continue;
       return smooth(-.96,-.05,offset)*(1-smooth(hi+.1,hi+1.14,offset));
     }
     if(offset<0||offset>hi)continue;
     const t=soft?clamp(offset/r.d-.5,0,r.n):Math.min(r.n,Math.floor(offset/r.d)+1);
     return mix(r.y1,r.y0,t/r.n);
   }
   if(!zone)for(let b of pads)if(x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)return b.y;
   return 0;
 }
 return {at,pads,runs};
})();
// Interior motion uses its own floor instead of sampling the temple steps.
const indoorFloor={
 active:false,level:'',
 steps(x,z){
   return (this.level==='lobby'&&Math.abs(x)<2.238&&z<-.715)||
     (this.level==='landing'&&Math.abs(x)<3.031&&z>2.825);
 },
 at(x,z,soft){
   if(!this.steps(x,z))return 0;
   const up=this.level==='lobby';
   // Match stair nosings in InteriorSets. Smooth only the centre of mass.
   const run=up?(-1.035-z)/.284:(z-3.216)/.311;
   return (up?.188:-.166)*clamp(soft?run+.5:Math.floor(run)+1,0,up?15:12);
 }
};
function heightAt(x,z,soft=false){return indoorFloor.active?indoorFloor.at(x,z,soft):Crossing.active?Crossing.height(x,z):Stairs.at(x,z,soft);}
