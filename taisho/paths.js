'use strict';
// All steering and tap destinations share the same metre-scale collision model.
function createPaths(world=Village,extended=false,indoors=false){
 const full=world===Village||extended;
 const step=.21,margin=.135,x0=indoors?-12:-37,z0=indoors?-7:full?-61:18;
 const W=indoors?115:355,H=indoors?68:full?548:148,N=W*H;
 const cells=new Uint8Array(N),space=new Uint8Array(N),points=[];
 const cost=new Float32Array(N),prev=new Int32Array(N),seen=new Uint8Array(N);
 const free=(x,z)=>world.accessible(x,z,margin);
 const position=i=>({x:x0+(i%W)*step,z:z0+Math.floor(i/W)*step});
 for(let i=0;i<N;i++){
   const {x,z}=position(i);
   if(!free(x,z))continue;
   cells[i]=1;
   space[i]=world.accessible(x,z,.37)?2:world.accessible(x,z,.23)?1:0;
   points.push(i);
 }
 // Test the whole segment against both boundaries and isolated obstacles.
 function clear(a,b,pad=margin){
   const n=Math.max(1,Math.ceil(dist(a,b)/.053));
   for(let q=0;q<=n;q++){
     if(!world.accessible(mix(a.x,b.x,q/n),mix(a.z,b.z,q/n),pad))return false;
   }
   return true;
 }
 function closest(x,z){
   const ix=Math.round((x-x0)/step),iz=Math.round((z-z0)/step);
   const i=ix+iz*W;
   if(ix>=0&&ix<W&&iz>=0&&iz<H&&cells[i])return i;
   let best=1e10,index=0;
   for(let j=0;j<points.length;j++){
     const v=points[j],dx=x0+(v%W)*step-x,dz=z0+Math.floor(v/W)*step-z;
     const d=dx*dx+dz*dz;
     if(d<best){best=d;index=v;}
   }
   return index;
 }
 function find(start,goal){
   if(!Number.isFinite(goal.x)||!Number.isFinite(goal.z))return null;
   const target=closest(goal.x,goal.z),origin=closest(start.x,start.z);
   const finish=free(goal.x,goal.z)?{x:goal.x,z:goal.z}:position(target);
   if(clear(start,finish))return [finish];
   const to=position(target),queue=[],value=[];
   function push(i){
     let j=queue.length;
     const x=i%W+((x0-to.x)/step),z=Math.floor(i/W)+(z0-to.z)/step;
     const score=cost[i]+Math.sqrt(x*x+z*z);
     while(j){
       const parent=(j-1)>>1;
       if(score>=value[parent])break;
       value[j]=value[parent];queue[j]=queue[parent];j=parent;
     }
     value[j]=score;queue[j]=i;
   }
   function pop(){
     const id=queue[0],k=queue.pop(),v=value.pop(),len=queue.length;
     if(len){
       let p=0;
       while(true){
          let child=p*2+1;
          if(child>=len)break;
          if(child+1<len&&value[child+1]<value[child])child++;
          if(v<=value[child])break;
          queue[p]=queue[child];value[p]=value[child];p=child;
       }
       queue[p]=k;value[p]=v;
     }
     return id;
   }
   seen.fill(0);cost.fill(Infinity);cost[origin]=0;prev[origin]=-1;push(origin);
   while(queue.length){
     const i=pop();
     if(i===target)break;
     if(seen[i])continue;
     seen[i]=1;
     for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++){
       const n=i+z*W+x;
       if(n<0||n>=N||seen[n]||!cells[n]||(x&&z&&(!cells[i+z*W]||!cells[i+x])))continue;
       const k=cost[i]+(x&&z?1.41421356:1)*(1+(2-space[n])*.38);
       if(k>=cost[n])continue;
       if((!space[i]||!space[n])&&!clear(position(i),position(n)))continue;
       cost[n]=k;prev[n]=i;push(n);
     }
   }
   if(!Number.isFinite(cost[target]))return null;
   const pointsBack=[finish];
   for(let at=target;at!==-1;at=prev[at])pointsBack.push(position(at));
   const path=[];
   // Pull a taut path through the cell chain, keeping a little distance from shop posts.
   let from=start,k=pointsBack.length;
   while(k>0){
     let best=k-1;
     for(let i=0;i<k-1;i++){
       if(!clear(from,pointsBack[i]))continue;
       const edge=dist(from,pointsBack[i]),end=pointsBack[i];
       if(edge>1.36&&!clear({x:mix(from.x,end.x,.16),z:mix(from.z,end.z,.16)},
           {x:mix(from.x,end.x,.84),z:mix(from.z,end.z,.84)},.16))continue;
       best=i;break;
     }
     if(!clear(from,pointsBack[best])){
       if(best===0)break;
       return null;
     }
     from=pointsBack[best];path.push(from);k=best;
   }
   return path;
 }
 // Small steps prevent a burst of lightness skill from passing through a pillar.
 function move(body,dx,dz){
   const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.052));
   dx/=count;dz/=count;
   for(let i=0;i<count;i++){
     if(free(body.x+dx,body.z+dz)){body.x+=dx;body.z+=dz;continue;}
     if(free(body.x+dx,body.z))body.x+=dx;
     if(free(body.x,body.z+dz))body.z+=dz;
   }
 }
 return {find,move,free,clear,closest,position};
}
