'use strict';
// Each board validates moves, including saved moves, by replaying the same rules.
// Returning to a class resumes the ink on the desk, never yesterday's reward.
const LessonLab=(()=>{
 const {all:regular,subjects,terms,requests,groups}=Syllabus;
 // The lab can still load just the old syllabus. Use stable IDs, not lesson numbers.
 const practicals=typeof PracticalLessons==='undefined'?[]:PracticalLessons.courses;
 // Keep the 75 original album positions and numeric review cursors stable.
 // On the first pass all practicals still come before the ten regular volumes.
 const previous=[...practicals.slice(0,5),...regular];
 const all=[...previous,...practicals.slice(5)];
 const firstPass=[...practicals,...regular];
 const keys=new Set(all.map(q=>q.id)),byKey=new Map([...all,...requests].map(q=>[q.id,q]));
 const forGroup=k=>requests.filter(q=>q.group===k);
 const isTask=id=>!!byKey.get(id)?.group;
 const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const unique=a=>[...new Set(a)];
 const seq=n=>Array.from({length:n},(_,i)=>i);
 const nums=n=>String(n).padStart(2,'0');
 const sum=a=>a.reduce((s,n)=>s+n,0);
 const plan=q=>q.map?.join('')||'';
 const size=q=>q.map?.[0].length||0;
 const images=['店門','流籠','布櫃'], directions=['上樓','向右','下樓','向左'];
 const impress=a=>[a[4],(4-a[3])%4,a[2],(4-a[1])%4,a[0]];
 const forward=[0,0,1,1,2], homeward=[2,3,1,2,0];
 const marks=q=>[...plan(q)].reduce((v,c,i)=>('/\\'.includes(c)&&v.push(i),v),[]);
 function ray(q,a){
   const m=marks(q),w=size(q),steps=[[1,0],[0,1],[-1,0],[0,-1]];
   let [x,y,d]=q.source,hits=0;
   const cells=[],seen=new Set(),line=[[x-steps[d][0]*.5,y-steps[d][1]*.5]];
   while(x>=0&&x<w&&y>=0&&y<q.map.length){
     const i=y*w+x,stamp=i*4+d;
     cells.push(i);line.push([x,y]);
     if(seen.has(stamp))return {line,cells,hits,stop:'光兜回原處了。'};
     seen.add(stamp);
     const c=q.map[y][x];
     if(c==='G')return {line,cells,hits,ok:true};
     if(c==='#')return {line,cells,hits,stop:'光照在擋板上了。'};
     const j=m.indexOf(i);
     if(j!==-1){d=a[j]?(d^1):3-d;hits++;}
     x+=steps[d][0];y+=steps[d][1];
   }
   line.push([x-steps[d][0]*.5,y-steps[d][1]*.5]);
   return {line,cells,hits,stop:'光從邊緣跑出去了。'};
 }
 function walk(q,a){
   const p=plan(q),last=p[a.at(-1)],via=a.map(i=>p[i]).filter(c=>q.legend[c]).join('');
   const right=via===q.via,steps=a.length-1;
   return {via,steps,right,ok:last==='G'&&right&&steps===q.steps};
 }
 function trailAnswer(q){
   const w=size(q),p=plan(q);
   function step(a){
     const s=walk(q,a);if(s.ok)return a;
     if(p[a.at(-1)]==='G'||s.steps>=q.steps||!q.via.startsWith(s.via))return;
     for(const j of [1,-w,-1,w]){
       const b=a.at(-1)+j;
       if(adjacent(q,a,b)){
         const r=step([...a,b]);if(r)return r;
       }
     }
   }
   return step([p.indexOf('S')]);
 }
 function adjacent(q,a,i){
   const p=plan(q),last=a.at(-1),w=size(q);
   return i>=0&&i<p.length&&p[i]!=='#'&&p[last]!=='G'&&!a.includes(i)&&
     Math.abs(i%w-last%w)+Math.abs(Math.floor(i/w)-Math.floor(last/w))===1;
 }
 const total=(q,a)=>sum(a.map(i=>q.weights[i]));
 const runs=s=>(s.join('').match(/1+/g)||[]).map(v=>v.length).join(' ')||'0';
 const hintsFor=rows=>[...rows,...seq(rows[0].length).map(x=>rows.map(r=>r[x]))].map(runs);
 const pattern=q=>q.face.map(s=>Array.from(s,Number));
 const raster=(a,n)=>seq(n).map(y=>seq(n).map(x=>+a.includes(y*n+x)));
 const indexOfArt=face=>[...face.join('')].map((s,i)=>s==='1'?i:-1).filter(i=>i>=0);
 function unfold(q,a){
   const n=q.face.length,side=q.axes.includes('右'),up=q.axes.includes('下');
   const sample=x=>x<n?n-x-1:x-n;
   return seq(n*2).map(y=>seq(n*2).map(x=>{
     const v=sample(y),u=sample(x);
     return +a.includes((up?n-v-1:v)*n+(side?n-u-1:u));
   }));
 }
 function lamps(q,a){
   const bits=q.start||'0'.repeat(q.goal.length);
   return [...bits].map((s,i)=>String(a.reduce((v,k)=>v^(+q.toggles[k][i]),+s))).join('');
 }
 function pour(q,a,i,j){
   const b=a.slice(),n=Math.min(b[i],q.cups[j]-b[j]);
   if(!n||i===j)return null;
   b[i]-=n;b[j]+=n;return b;
 }
 function waterRoute(q){
   const start=initial(q),queue=[[start,[]]],seen=new Set([start.join()]);
   for(let h=0;h<queue.length;h++){
     const [a,path]=queue[h];
     if(solved(q,a))return path;
     for(let i=0;i<a.length;i++)for(let j=0;j<a.length;j++){
       const b=pour(q,a,i,j);if(!b||seen.has(b.join()))continue;
       seen.add(b.join());queue.push([b,[...path,[i,j]]]);
     }
   }
   return [];
 }
 // View a row of landmarks from a side of the model. A nearer tower hides a farther one.
 function vista(q,k){
   const dims=q.places.length,visible=new Map();
   q.places.forEach((row,y)=>[...row].forEach((c,x)=>{
     if(c==='.')return;
     const u=[dims-x-1,dims-y-1,x,y][k],v=[y,dims-x-1,dims-y-1,x][k];
     if(!visible.has(u)||visible.get(u).v>v)visible.set(u,{v,c,x,y});
   }));
   return [...visible].sort((a,b)=>a[0]-b[0]).map(e=>e[1]);
 }

 // Trace each edge exactly once. Branching at a junction is allowed.
 function road(q,a){
   return a.slice(1).map((v,j)=>q.edges.findIndex(e=>e.includes(v)&&e.includes(a[j])));
 }
 function route(q){
   const search=(a)=>{
     if(a.length===q.edges.length+1)return a;
     const used=road(q,a);
     for(const [i,[x,y]] of q.edges.entries()){
       if(used.includes(i)||x!==a.at(-1)&&y!==a.at(-1))continue;
       const best=search([...a,a.at(-1)===x?y:x]);if(best)return best;
     }
   };
   return search([q.from])||[];
 }
 const house=(i,j)=>Math.floor(i/4)===Math.floor(j/4)||i%4===j%4;
 const placed=(q,a)=>a.every((v,i)=>!v||a.every((n,j)=>i===j||!house(i,j)||n!==v));
 function latin(q){
   const answer=[],a=initial(q);
   function walk(i){
     if(answer.length>1)return;
     if(i===16){answer.push(a.slice());return;}
     if(a[i]){walk(i+1);return;}
     for(let n=1;n<=4;n++){
       a[i]=n;
       if(placed(q,a))walk(i+1);
     }
     a[i]=0;
   }
   walk(0);return answer;
 }
 function initial(q){
   if(q.type==='practical')return PracticalLessons.initial(q);
   switch(q.type){
    case 'press':return impress(forward);
    case 'ray':return marks(q).map(i=>+(plan(q)[i]==='\\'));
    case 'trail':return [plan(q).indexOf('S')];
    case 'rope':return [q.from];
    case 'latin':return Array.from(q.given,Number);
    case 'photo':return q.tiles.slice();
    case 'invite':case 'sort':case 'pair':return seq(q.labels.length);
    case 'pour':return q.volumes?.slice()||[q.cups[0],0,0];
    case 'shadow':case 'dials':return q.base.slice();
    default:return [];
   }
 }
 function solved(q,a){
   if(q.type==='practical')return PracticalLessons.solved(q,a);
   switch(q.type){
    case 'seal':return same(a,answer(q));
    case 'press':return same(impress(a),homeward);
    case 'ray':return !!ray(q,a).ok;
    case 'trail':return walk(q,a).ok;
    case 'rope':return a.length===q.edges.length+1&&valid(q,a);
    case 'latin':return !a.includes(0)&&placed(q,a);
    case 'photo':return a.every((n,i)=>n===i);
    case 'weigh':return total(q,a)===q.goal&&a.length===q.n;
    case 'fold':return same(unfold(q,a).flat(),unfold(q,indexOfArt(q.face)).flat());
    case 'ink':return same(hintsFor(pattern(q)),hintsFor(raster(a,q.face.length)));
    case 'lamps':return lamps(q,a)===q.goal;
    case 'pour':return q.target.every((v,i)=>v==null||a[i]===v);
    case 'shadow':return a.every((n,i)=>8*(i+1)/n===4);
    case 'dials':return a.every((v,i)=>(v+q.mod+q.delta[i])%q.mod===q.end[i]);
    default:return same(a,q.answer);
   }
 }
 function subset(q,n){
   for(let mask=0;mask<(1<<n);mask++){
     const a=seq(n).filter(i=>mask&(1<<i));if(solved(q,a))return a;
   }
   return [];
 }
 function answer(q){
   if(q.type==='practical')return PracticalLessons.demo(q).at(-1).a;
   switch(q.type){
    case 'seal':return indexOfArt(q.face.map(r=>[...r].reverse().join('')));
    case 'press':return impress(homeward);
    case 'ray':{
      const n=marks(q).length;
      for(let mask=0;mask<(1<<n);mask++){
        const a=seq(n).map(i=>(mask>>i)&1);if(solved(q,a))return a;
      }
      return [];
    }
    case 'trail':return trailAnswer(q)||[];
    case 'rope':return route(q);
    case 'latin':return latin(q)[0]||[];
    case 'photo':return seq(q.tiles.length);
    case 'weigh':return subset(q,q.weights.length);
    case 'lamps':return subset(q,q.toggles.length);
    case 'pour':return waterRoute(q).reduce((a,[i,j])=>pour(q,a,i,j),initial(q));
    case 'fold':case 'ink':return indexOfArt(q.face);
    case 'dials':return q.end.map((v,i)=>(v+q.mod-q.delta[i])%q.mod);
    default:return q.answer.slice();
   }
 }
 function bounds(q){
   if(q.type==='practical')return 11;
   switch(q.type){
    case 'press':return 5;
    case 'ray':return marks(q).length;
    case 'trail':return plan(q).length;
    case 'rope':return q.nodes.length;
    case 'photo':return q.tiles.length;
    case 'latin':return 16;
    case 'seal':case 'fold':case 'ink':return q.face.length**2;
    case 'view':return 4;
    case 'lamps':return q.toggles.length;
    case 'weigh':return q.weights.length;
    case 'pour':return q.cups.length;
    case 'shadow':case 'dials':return q.base.length;
    default:return q.labels.length;
   }
 }
 // Only accept small arrays of legal indices. No saved text is ever emitted as markup.
 function valid(q,a){
   if(q.type==='practical')return PracticalLessons.valid(q,a);
   const max=bounds(q),init=initial(q);
   if(!Array.isArray(a)||a.length>Math.max(5,max,q.edges?.length+1||0)||!a.every(Number.isSafeInteger)||a.some(n=>n<0))return false;
   const set=unique(a).length===a.length;
   switch(q.type){
    case 'press':return a.length===5&&a.every((n,i)=>n<(i%2?4:3))&&unique([a[0],a[2],a[4]]).length===3;
    case 'ray':return a.length===max&&a.every(n=>n<=1);
    case 'trail':return a[0]===init[0]&&a.every((n,i)=>!i||adjacent(q,a.slice(0,i),n));
    case 'rope':return a[0]===q.from&&a.every((n,i)=>n<max&&(!i||n!==a[i-1]))&&unique(road(q,a)).length===a.length-1&&!road(q,a).includes(-1);
    case 'latin':return a.length===16&&a.every((n,i)=>n<=4&&(!init[i]||init[i]===n));
    case 'photo':case 'invite':case 'sort':case 'pair':return a.length===max&&set&&a.every(n=>n<max);
    case 'pour':return a.length===max&&sum(a)===sum(init)&&a.every((n,i)=>n<=q.cups[i]);
    case 'shadow':return a.length===max&&a.every(n=>n>=1&&n<=7);
    case 'dials':return a.length===max&&a.every(n=>n<q.mod);
    default:return a.length<=limit(q)&&set&&a.every((n,i)=>n<max&&(!i||a[i-1]<n));
   }
 }
 function limit(q){
   return q.type==='view'?1:(q.type==='pick'||q.type==='river')?q.answer.length:q.type==='weigh'?q.n:bounds(q);
 }
 function move(q,a,i,p=-1){
   if(q.type==='practical')return {a:PracticalLessons.change(q,a,i),p:-1};
   if(!Number.isInteger(i)||i<0||i>=bounds(q))return {a,p};
   const b=a.slice(),change=(p=-1,message='')=>({a:b,p,message});
   switch(q.type){
    case 'press':
     if(i%2){b[i]=(b[i]+1)%4;return change();}
     // falls through
    case 'photo':case 'invite':case 'pair':case 'sort':case 'pour':
     if(p===i)return change();
     if(p===-1)return change(i);
     if(q.type==='pour'){
       const v=pour(q,b,p,i);
       return v?{a:v,p:-1}:{a,p:-1,message:'這一趟倒不出來。先看哪一壺還有空位。'};
     }
     [b[p],b[i]]=[b[i],b[p]];return change();
    case 'trail':{
      if(b.includes(i))return {a:b.slice(0,b.indexOf(i)+1),p:-1};
      if(!adjacent(q,b,i))return change(-1,'只能走到旁邊一格。點走過的格子，就能退回那裡。');
      b.push(i);return change();
    }
    case 'rope':{
      if(b.at(-1)===i)return change();
      if(!valid(q,[...b,i]))return change(-1,'這段走過了，或兩地沒有連線。按「上一步」可以退回。');
      b.push(i);return change();
    }
    case 'latin':
      if(q.given[i]==='0')b[i]=(b[i]+1)%5;
      return change();
    case 'ray':b[i]=1-b[i];return change();
    case 'shadow':b[i]=b[i]%7+1;return change();
    case 'dials':b[i]=(b[i]+1)%q.mod;return change();
    default:
     if(b.includes(i))b.splice(b.indexOf(i),1);
     else if(limit(q)===1)b.splice(0,b.length,i);
     else if(b.length===limit(q))return change(-1,'已挑滿了。再點一次，就能把選過的放回去。');
     else b.push(i);
     b.sort((a,b)=>a-b);return change();
   }
 }
 // v27 used one classroom list. IDs, never array indices, determine where an
 // old solution or a half-finished board belongs. Nothing is awarded on load.
 function restore(d){
   const old=Array.isArray(d?.seen)?unique(d.seen):[];
   const seen=old.filter(k=>keys.has(k));
   const done=unique([...(Array.isArray(d?.done)?d.done:[]),...old].filter(isTask));
   const oldCycle=practicals.length&&!seen.some(k=>byKey.get(k).type==='practical')&&regular.every(q=>seen.includes(q.id));
   const review=Number.isSafeInteger(d?.review)&&d.review>=0?d.review%all.length:0;
   const book={seen,review,done,jobs:{}};
   const interrupted=oldCycle?regular[review%regular.length]:beforeAddition(book)?previous[review]:null;
   function resume(s,group){
     const q=byKey.get(s?.id);
     if(!q||group&&q.group!==group)return;
     if(q.group?done.includes(q.id):seen.includes(q.id)&&next(book)!==q&&interrupted!==q)return;
     if(valid(q,s.a))stash(book,q,s.a,s.hint);
   }
   resume(d?.draft);
   for(const group of Object.keys(groups))resume(d?.jobs?.[group],group);
   return book;
 }
 function draftFor(book,q){
   const s=q.group?book.jobs[q.group]:book.draft;
   return s?.id===q.id?s:null;
 }
 function stash(book,q,a,hint){
   const saved={id:q.id,a:a.slice(),hint:[0,1,2,3].includes(hint)?hint:0};
   if(q.group)book.jobs[q.group]=saved;
   else book.draft=saved;
 }
 const beforeAddition=book=>book.seen.length===previous.length&&previous.every(q=>book.seen.includes(q.id));
 function next(book,skip=0){
   const left=firstPass.filter(q=>!book.seen.includes(q.id));
   // A returning pupil may have started a later lesson before new material was added.
   const active=byKey.get(book.draft?.id);
   let cursor=book.review;
   if(active&&left.length&&book.seen.includes(active.id)){
     if(!skip)return active; // Mid-review when new classes arrived.
     cursor=(cursor+1)%(beforeAddition(book)?previous.length:all.length);
     skip--;
   }
   const i=active?left.indexOf(active):-1;
   if(i>0)left.unshift(...left.splice(i,1));
   return left[skip]||all[(cursor+skip-left.length)%all.length];
 }
 function finish(book,q){
   if(next(book)!==q)return false;
   if(!book.seen.includes(q.id))book.seen.push(q.id);
   else book.review=(book.review+1)%(beforeAddition(book)?previous.length:all.length);
   delete book.draft;return true;
 }
 function current(book,group){
   const active=book.jobs[group]?.id;
   const left=forGroup(group).filter(q=>!book.done.includes(q.id));
   return left.find(q=>q.id===active)||left[0];
 }
 function complete(book,q){
   if(!q?.group||current(book,q.group)!==q)return false;
   book.done.push(q.id);delete book.jobs[q.group];return true;
 }
 const lessonName=q=>q.subject+'・'+q.title;
 const label=d=>lessonName(next(d.studies));
 return {all,subjects,terms,requests,groups,forGroup,draftFor,stash,current,complete,road,latin,house,byKey,seq,unique,nums,sum,same,images,directions,impress,forward,homeward,marks,ray,walk,total,runs,hintsFor,pattern,raster,indexOfArt,unfold,lamps,pour,waterRoute,vista,initial,solved,answer,valid,bounds,limit,move,plan,size,restore,next,finish,lessonName,label};
})();

// The little raised woodcuts are also used as ink stamps on the route sheet.
const Classroom=(()=>{
 const L=LessonLab;
 const {all,subjects,terms,nums,seq}=L;
 const one=(sel,root=document)=>root.querySelector(sel);
 const icon=(g,view='0 0 80 72',attr='')=>'<svg viewBox="'+view+'" aria-hidden="true" '+attr+'>'+g+'</svg>';
 const lines=(d,w=2.8)=>'<path d="'+d+'" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+w+'"/>';
 const solid=d=>'<path d="'+d+'" fill="currentColor"/>';
 const chord=(x,y,r,atts='fill="currentColor"')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+atts+'/>';
 const woodcuts="<svg width=\"0\" height=\"0\" aria-hidden=\"true\" style=\"position:absolute;overflow:hidden\">\n<defs>\n<g id=\"block-store\">\n <g stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n <path d=\"M4 71h80M8 68V31l29-10h24l16 10v37M4 31l31-12h27l19 12M7 35l30-10h23l17 10M13 25v-8L32 10h9m13 0h6l12 8v8M16 14V9M70 15V9M36 26v42m24-42v42M9 59l28-3h22l18 3M36 68h24M43 68V58h10v10M48 58v10\"/>\n <path d=\"M39 4h19M47 6v-4M16 22l20-7h4m16 0h4l8 5M11 52l23-4m29 0 12 5M10 42l24-7m29 1 12 7\" stroke-width=\"1.5\"/>\n <circle cx=\"48\" cy=\"11\" r=\"8.5\" stroke-width=\"2.8\"/><path d=\"M44 8l1 1 1-2m4 0 1 2 1-1m-9 3h10m-8 4 3-3 3 3m-3-3v4\" stroke-width=\"1.45\"/>\n </g>\n <path fill=\"currentColor\" d=\"M12 37l5-2v6l-5 1zm8-3 5-2v6l-5 2zm8-3 5-2v7l-5 1zM12 46l5-1v6l-5 1zm8-2 5-1v6l-5 1zm8-2 5-1v6l-5 1zM40 29h4v6h-4zm6 0h4v6h-4zm6 0h4v6h-4zM40 38h4v7h-4zm6 0h4v7h-4zm6 0h4v7h-4zM40 48h4v5h-4zm6 0h4v5h-4zm6 0h4v5h-4zM63 30l4 2v6l-4-2zm7 4 4 2v6l-4-2zm-7 6 4 2v7l-4-2zm7 4 4 2v6l-4-2zM12 61l8-1v8h-8zm12-1 8-1v9h-8zm40-1 9 2v7h-9z\"/>\n</g>\n<g id=\"block-lift\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n <path d=\"M13 70h62M16 67V20h56v47M21 67V25h46v42M44 26v41M18 16h52M25 16c6-18 32-18 38 0M33 16a11.5 11.5 0 0 1 22 0M44 15l6-7\"/>\n <path d=\"M23 28l18 18-18 18m18-36L23 46l18 18M47 28l18 18-18 18m18-36L47 46l18 18M23 46V28m18 18v18M47 46V28m18 18v18\" stroke-width=\"2.1\"/>\n <path d=\"M77 37h6v15h-6zM80 41v1m0 5v1M9 20h67M28 12l-2-2m12-3-1-3m19 6 2-2\" stroke-width=\"2\"/>\n</g>\n<g id=\"block-cloth\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n <path d=\"M11 60V26c0-7 19-7 19 0v33M30 59V14c0-7 20-7 20 0v16m0-2 8-12c3-5 21 4 18 10L61 51\" stroke-width=\"3\"/>\n <path d=\"M11 26c0 6 19 6 19 0m0-12c0 6 20 6 20 0M58 16c-2 5 14 14 18 10M16 26h9M36 14h8m20 5 6 3M16 33v23m5-24v23m4-21v19M55 23l15 11m-3 4L53 28M35 24l5-3 5 3-5 4z\" stroke-width=\"2\"/>\n <path d=\"M6 69h77M9 64h70v5H9zm24-1V37c0-9 24-10 24 0v25m-24-25c0 7 24 8 24 0M40 37h10m7 2c2 5 6 6 11 6l10 14c-14 1-17-6-21-8\" stroke-width=\"3\"/>\n <path d=\"M45 46l3 4 5 1-4 4v5l-4-3-5 3v-5l-4-4 5-1z\" fill=\"currentColor\" stroke=\"none\"/>\n</g>\n<g id=\"block-arrow\" fill=\"currentColor\"><path d=\"M7 33h41V18c0-3 2-4 5-2l29 20a3 3 0 0 1 0 5L53 61q-5 3-5-2V44H7l6-6z\"/></g>\n</defs></svg>";
 const figure={
  store:'<use href="#block-store"/>',lift:'<use href="#block-lift"/>',cloth:'<use href="#block-cloth"/>',
  school:lines('M4 65H76M8 61V30L33 20V14H47V20L72 30V61M6 34H31M49 34H74M30 61V29L40 20L50 29V61M36 64V49H44V64M36 36h8m-4-4v8m0-18V4h13l-4 3 4 3H41')+solid('M11 38h6v8h-6zm10 0h6v8h-6zm32 0h6v8h-6zm10 0h6v8h-6zM11 50h6v9h-6zm10 0h6v9h-6zm32 0h6v9h-6zm10 0h6v9h-6z'),
  pool:lines('M6 47q8-8 17 0t17 0 17 0 17 0M6 58q8-8 17 0t17 0 17 0 17 0M22 40V17a6 6 0 0 0-12 0v4m33 18V17a6 6 0 0 0-12 0v4M22 26h21m-21 9h21M56 15v18m-6-9 12-1M58 6v4M67 14l3-5'),
  temple:lines('M5 63H75M11 59V39m9 20V40m40 19V40m9 19V39M4 36q15 1 25-15h22q10 16 25 15M4 32q3 10 15 10h42q12 0 15-10M26 60V43m28 17V43M19 24Q35 22 40 5q5 17 21 19M13 14q0 10 13 10m41-10q0 10-13 10M33 61V47h14v14M40 48v12M8 35h62'),
  bridge:lines('M2 53h76M5 47h70M8 45V26h64v19M6 25l12-10h44l12 10M8 27l10 17 11-17 11 17 11-17 11 17 10-17M16 55v9m47-9v9m-57 3h66M2 61h9m12 0h32m14 0h9'),
  clock:lines('M6 66h68M14 63V31h15V13h5V6h12v7h5v18h15v32M25 63V27h30v36M33 64V47h14v17M39 31v5l5 3M13 38h9m-9 9h9m36 0h9m-9-9h9')+chord(40,36,7,'stroke="currentColor" stroke-width="2.5" fill="none"'),
  museum:lines('M7 61h66M2 66h76M9 34h62L40 22zm7 6h48M16 43v13m10-13v13m28-13v13m10-13v13M35 57V44h10v13M20 28a20 20 0 0 1 40 0M31 22Q36 1 40 9q7 1 10 13M40 3v18'),
  tree:lines('M5 63h70M32 61l5-18-11-13m18 32-2-21 10-11M30 46Q4 52 9 32q-10-15 12-18Q25 2 39 9q17-11 21 5 18-1 12 14 9 22-21 21M41 33l-2-13'),
  bird:lines('M40 43L17 19m23 24V6m0 37 23-26M40 43l1 17',5)+lines('M40 6l-1-4m23 15 4-4m-49 6-4-4',1.8),
  web:solid('M40 46L12 17Q31 32 40 5q5 24 27 12z')+lines('M40 46V62m0-20V7m1 38 25-28M12 17l28 28',4),
  hoof:solid('M37 12Q9 23 16 52q4 10 21 5zm6 0q28 11 21 40-4 10-21 5z'),
  paw:[[-21,1],[-8,-12],[8,-12],[21,1]].map(([x,y])=>chord(40+x,27+y,6)).join('')+solid('M19 51Q40 18 61 51q3 16-21 8Q16 68 19 51'),
  feather:lines('M12 64 57 22M21 48Q20 13 69 7q4 45-40 46M35 34l1-15m9 7 3-12m-2 24 17-8m-32 16 17-4'),
  leaf:lines('M10 66 59 21M20 55Q0 16 68 6q6 64-48 49M32 43l-4-20m16 9 1-16m-2 20h16M29 48l23-1'),
  boat:lines('M5 46h70L62 58H18zm35-39v35M12 40h23V13zm33 0h21L45 19zM7 65q9-7 18 0t17 0 17 0 16 0'),
  poolcap:lines('M9 48A31 31 0 0 1 71 48Zm0 6h62M27 38q1-27 14-21m12 21q-1-27-14-21M37 27h6m-3-3v6'),
  book:lines('M39 22Q27 11 6 16v40q19-4 33 6 16-10 35-6V16Q53 11 39 22zm1 2v37M13 24l18 3M13 32l18 3M13 40l18 3m17-16 18-3m-18 11 18-3m-18 11 18-3'),
  box:lines('M6 25 40 9l34 16-34 16zM7 26v25l33 14 33-14V26M40 41v23M23 18l34 14v26M23 57V33l34-15'),
  sun:chord(40,36,15,'stroke="currentColor" stroke-width="4" fill="none"')+seq(8).map(i=>'<g transform="rotate('+i*45+' 40 36)">'+lines('M40 4v9',4)+'</g>').join(''),
  shell:lines('M40 60C-10 6 63-6 65 30c3 33-44 25-37 2 5-14 25-9 20 1q-3 8-8 0M16 39l-9 20h34l20 4 12-14-8-12'),
  wing:lines('M40 50Q2 57 6 9q23 3 34 27Q51 12 74 9q6 51-34 41zm0 12V30m-6 13L16 23m30 20 18-20M33 51q-6 19-16 8-5-7 2-12m28 4q6 19 16 8 5-7-2-12M37 31l-5-15m11 15 5-15')
 };
 figure.bird2='<g transform="rotate(121 40 36)">'+figure.bird+'</g>';
 const stamp=(key,transform='')=>icon('<g transform="'+transform+'">'+figure[key]+'</g>',key==='store'||key==='lift'||key==='cloth'?'0 0 88 76':'0 0 80 72');
 const head=(s,v='')=>'<div class="dkHead"><b>'+s+'</b><span>'+v+'</span></div>';
 const tag=(id,name,cls='')=>'<button type="button" id="'+id+'" class="'+cls+'">'+name+'</button>';
 const cap=s=>'<span class="dkCap">'+s+'</span>';
 const action=(idx,body,label,selected=false,css='')=>'<button class="dkKey '+css+'" type="button" data-piece="'+idx+'" aria-label="'+label+'" aria-pressed="'+selected+'">'+body+'</button>';
 const readText=a=>a.map((n,i)=>(i%2?L.directions:L.images)[n]).join('、');
 function press(s){
   function row(a,paper){
     return '<div class="dkStrip '+(paper?'dkPaper':'dkTimber')+'">'+a.map((v,i)=>{
       const arrow=i%2,name=(arrow?L.directions:L.images)[v];
       const mark=arrow?icon('<use href="#block-arrow" transform="rotate('+((v-1)*90)+' 44 38)"/>','0 0 88 76'):stamp(['store','lift','cloth'][v],paper?'':'translate(88 0) scale(-1 1)');
       return '<div class="'+(arrow?'turn':'')+'">'+(paper?mark:action(i,mark,name+(arrow?'，旋轉':'，互換圖塊'),s.p===i))+cap(!paper&&arrow?'旋轉':name)+'</div>';
     }).join('')+'</div>';
   }
   return '<div class="dkPrint">'+head('去程印樣','從左往右讀')+row(L.forward,true)+
     head(s.proof?'回程試印':'回程木版',s.proof?'紙上所見':'左右翻印')+row(s.proof?L.impress(s.a):s.a,s.proof)+'</div>';
 }
 const egret=solid('M13 47q5-9 24-12l14-7q3-5-9-9Q36 6 57 5l18 3-17 3q-11 2-8 6 23 12-4 25-8 10-34 9l-7 5z')+lines('M32 50l-4 16h8m5-18 6 18h9',2.8);
 function ray(s){
   const {q,a}=s,{line,ok,hits}=L.ray(q,a),w=L.size(q),h=q.map.length;
   const mirror=L.marks(q),trace=line.map(([x,y])=>(x+.5)*60+','+(y+.5)*60).join(' ');
   const svg=icon('<polyline class="lightBeam" points="'+trace+'"/>','0 0 '+60*w+' '+60*h,'class="dkBeam" preserveAspectRatio="none"');
   return '<div class="dkMapWrap">'+head(q.light||'窗邊的日光',ok?'照到了！':'反射 '+hits+' 次')+
   '<div class="dkBoard ray" style="--cols:'+w+';--rows:'+h+'">'+[...L.plan(q)].map((c,i)=>{
     const n=mirror.indexOf(i),src=q.source[1]*w+q.source[0]===i;
     if(n!==-1)return action(n,'<i class="rod '+(a[n]?'slope':'')+'"></i>','第'+(n+1)+'面鏡，向右'+(a[n]?'下':'上')+'斜，轉向',false,'dkMirror');
     return '<div class="'+(c==='#'?'dkCrate':c==='G'?'dkBird'+(ok?' glowing':''):src?'dkSun':'')+'">'+(c==='G'?q.targetIcon?stamp(q.targetIcon):icon(egret):src?stamp('sun'):'')+'</div>';
   }).join('')+svg+'</div></div>';
 }
 function trail(s){
   const {q,a}=s,{via,steps}=L.walk(q,a),w=L.size(q),h=q.map.length;
   const path=a.map(i=>(i%w+.5)*60+','+(Math.floor(i/w)+.5)*60).join(' ');
   const svg=icon('<polyline class="dkWay" points="'+path+'"/>','0 0 '+60*w+' '+60*h,'class="dkBeam" preserveAspectRatio="none"');
   return '<div class="dkMapWrap">'+head(q.mapTitle||'街路略圖　上北下南',steps+' / '+q.steps+' 步')+
    '<div class="dkBoard trail" style="--cols:'+w+';--rows:'+h+'">'+[...L.plan(q)].map((c,i)=>{
      if(c==='#')return '<span class="dkWall">'+(q.wall||'牆')+'</span>';
      const v=q.legend[c]||(c==='S'?'起':c==='G'?'終':'');
      const n=a.indexOf(i);
      return action(i,'<i>'+(v||((n>0)?n:''))+'</i>',(v||'空地')+'，第'+(Math.floor(i/w)+1)+'列第'+(i%w+1)+'行',n>=0,(v?'dkSite ':'')+(i===a.at(-1)?'isHere':''));
    }).join('')+svg+'</div></div>';
 }
 function pressMarks(s){
   const {a,q}=s,open=s.proof;
   const grid=(r,click,cls='')=>'<div class="dkPixels '+cls+'" style="--n:'+r.length+'">'+r.flat().map((v,i)=>click?action(i,'','第'+(Math.floor(i/r.length)+1)+'列，第'+(i%r.length+1)+'格',!!v):'<span class="'+(v?'punch':'')+'"></span>').join('')+'</div>';
   const n=q.face.length;
   if(q.type==='seal'){
     const imprint=L.raster(a,n).map(r=>r.reverse());
     return '<div class="dkFolds dkSeal"><section>'+head('紙上原樣')+grid(L.pattern(q),false)+'</section><section>'+
       head(open?'試印結果':'刻印面')+(open?grid(imprint,false):grid(L.raster(a,n),true,'dkFolded'))+'</section></div>';
   }
   return '<div class="dkFolds"><section>'+head('原樣')+grid(L.unfold(q,L.indexOfArt(q.face)),false)+'</section><section>'+
    head(open?'攤開的紙':'折好的紙')+(open?grid(L.unfold(q,a),false):grid(L.raster(a,n),true,'dkFolded'))+'</section></div>';
 }
 function ink(s){
   const {q,a}=s,n=q.face.length,clues=L.hintsFor(L.pattern(q)),r=L.raster(a,n),actual=L.hintsFor(r);
   const chip=i=>'<span class="'+(actual[i]===clues[i]?'done':'')+'">'+clues[i]+'</span>';
   return '<div class="dkMapWrap">'+head(q.caption||'方格印樣','數字表示連續塗幾格')+'<div class="dkNonogram" style="--n:'+n+'"><i></i>'+seq(n).map(i=>chip(i+n)).join('')+
   r.map((row,y)=>chip(y)+row.map((n1,x)=>action(y*n+x,'','第'+(y+1)+'列，第'+(x+1)+'格',!!n1)).join('')).join('')+'</div></div>';
 }
 const landmarks={A:['clock','鐘'],B:['tree','樹'],C:['museum','館'],D:['store','店'],E:['temple','廟']};
 const sides=['北','東','南','西'];
 function view(s){
   const {q,a}=s,n=q.places.length;
   const target=L.vista(q,q.answer[0]);
   return '<div class="dkLook"><section>'+head('街角模型','上北下南')+'<div class="skyGrid" style="--n:'+n+'">'+
    [...q.places.join('')].map(c=>'<span>'+(c==='.'?'':stamp(landmarks[c][0])+'<b>'+landmarks[c][1]+'</b>')+'</span>').join('')+'</div></section><section>'+
    head(q.clues||'相片從左至右')+'<div class="cityPhoto">'+target.map(o=>'<div>'+stamp(landmarks[o.c][0])+cap(landmarks[o.c][1])+'</div>').join('')+
   '</div><div class="sidePick">'+sides.map((v,j)=>action(j,v+'側','站在'+v+'側向對面看',a.includes(j))).join('')+'</div></section></div>';
 }
 function weigh(s){
   const {q,a}=s,now=L.total(q,a),u=q.unit;
   const sign=Math.sign(now-q.goal)*6;
   function pan(x,y,v){return '<g transform="translate('+x+' '+y+')">'+lines('M0 0 -34 55H34Z',1.6)+solid('M-39 55q9 22 39 20 30 2 39-20z')+'<text y="48" fill="currentColor" text-anchor="middle" font-size="17" font-weight="700">'+v+'</text></g>';}
   return '<div class="dkWeights">'+head(q.caption||'砝碼匣','已選 '+a.length+' / '+q.n+' 顆')+icon(
    solid('M138 111l17-94h10l17 94zm-12 0h68v7h-68z')+lines('M50 '+(22-sign*2)+'L270 '+(22+sign*2),5)+pan(50,22-sign*2,sign&&q.load?q.load:q.goal+u)+pan(270,22+sign*2,now+u)+chord(160,22,7),'0 0 320 122','class="dkScale"')+
    '<div class="dkSet">'+q.weights.map((v,i)=>action(i,'<b>'+v+'</b><small>'+u+'</small>',v+u,a.includes(i))).join('')+'</div></div>';
 }
 function labels(s){
   const {q,a,p}=s,pair=q.type==='pair',order=q.type==='sort',list=pair||order?a:L.seq(q.labels.length);
   const cols=pair?1:order||q.icons&&list.length<=5?list.length:list.length>=6?3:2;
   return '<div class="dkCards">'+head(q.caption||(pair?'對照表':order?'由左排到右':'線索簿'),pair||order?(p<0?'選兩張對調':'再點一張互換'):'已選 '+a.length+' / '+q.answer.length)+
   '<div class="dkList '+q.type+(q.icons?' illustrated':'')+'" style="--count:'+cols+'">'+list.map((n,i)=>{
     const item=q.labels[n],ico=q.icons?.[n];
     const art=ico?(ico.includes('.')?'<img src="'+(typeof imageBank==='undefined'?ico:imageBank[ico])+'" draggable="false" alt="">':stamp(ico)):'';
     const content=art+'<strong>'+item+'</strong>';
     const caption=pair?q.left[i]:order?'第 '+(i+1)+' 張':'';
     return '<div>'+(caption?cap(caption):'')+action(i,content,caption+' '+item,(pair||order)?p===i:a.includes(n))+'</div>';
   }).join('')+'</div></div>';
 }
 function pour(s){
   const {a,p,q}=s;
   return '<div class="dkCards">'+head(q.caption||'量水壺','每次倒到滿，或倒光')+
     '<div class="dkJugs">'+q.cups.map((v,i)=>action(i,'<b>'+('甲乙丙丁'[i])+' · '+v+' 格</b><div class="jar" style="--v:'+v+';--max:'+Math.max(...q.cups)+'"><i style="height:'+100*a[i]/v+'%"></i><strong>'+a[i]+'</strong></div>'+cap('目標 '+(q.target[i]??'不限')),'壺'+(i+1)+'，現有'+a[i]+'格，容量'+v,p===i)).join('')+'</div></div>';
 }
 function lamps(s){
   const {a,q}=s;
   function row(bits,small=false){return '<div class="dkDots '+(small?'tiny':'')+'">'+[...bits].map(c=>'<i class="dot'+c+'"></i>').join('')+'</div>';}
   return '<div class="dkCards dkLights">'+head(q.caption||'窗格燈號','實心為亮')+'<div class="sigRow">目標'+row(q.goal)+'</div><div class="sigRow">現在'+row(L.lamps(q,a))+'</div><div class="dkSet">'+
     q.toggles.map((v,i)=>action(i,'<b>'+('甲乙丙丁戊己庚'[i])+'</b>'+row(v,true),'切換'+[...v].flatMap((c,j)=>+c?[j+1]:[]).join('、')+'格',a.includes(i))).join('')+'</div></div>';
 }
 function dials(s){
   const {a,q}=s;
   return '<div class="dkCards">'+head(q.caption||'四面轉盤','點一下，進一格')+'<div class="dkDials">'+a.map((v,i)=>{
     const marks=q.faces||seq(q.mod),d=q.delta[i];
     return '<section>'+cap(q.tags[i])+action(i,'<b>'+marks[v]+'</b>',q.tags[i]+marks[v])+'<span>'+(d>=0?'＋':'−')+Math.abs(d)+'</span><b>'+marks[q.end[i]]+'</b></section>';
   }).join('')+'</div></div>';
 }

 function photo(s){
   const {q,a,p}=s,file='taisho/archive/port-'+q.photo+'.jpg',src=typeof imageBank==='undefined'?file:imageBank[file],n=q.tiles.length/2;
   return '<div class="dkMapWrap">'+head(q.caption,'舊照拼片')+'<div class="dkPhoto" style="--n:'+n+'">'+a.map((v,i)=>
     action(i,'<img draggable="false" alt="" style="left:-'+(v%n*100)+'%;top:-'+(Math.floor(v/n)*100)+'%" src="'+src+'">','照片第 '+(i+1)+' 格',p===i)).join('')+'</div></div>';
 }
 function rope(s){
   const {a,q}=s,r=L.road(q,a);
   const bars=q.edges.map(([m,n],j)=>{
     const [x,y]=q.nodes[m],[x1,y1]=q.nodes[n];
     return '<line x1="'+x+'" y1="'+y+'" x2="'+x1+'" y2="'+y1+'" class="'+(r.includes(j)?'passed':'fresh')+'"/>';
   }).join('');
   return '<div class="dkMapWrap">'+head(q.caption||'一筆接完',r.length+' / '+q.edges.length+' 段')+'<div class="dkRoad">'+icon(bars,'0 0 100 100','preserveAspectRatio="none"')+
     q.nodes.map(([x,y,t],i)=>'<div style="left:'+x+'%;top:'+y+'%">'+action(i,t,'路口'+t,i===a.at(-1))+'</div>').join('')+'</div></div>';
 }
 function latin(s){
   const {a,q}=s;
   return '<div class="dkMapWrap">'+head(q.caption||'四方格',q.items.join('　'))+'<div class="dkLatin">'+a.map((n,i)=>{
     const v=n?q.items[n-1]:'',frozen=+q.given[i],bad=n&&a.some((v1,j)=>j!==i&&v1===n&&L.house(i,j));
     return frozen?'<span>'+v+'</span>':action(i,v||'·','第'+(Math.floor(i/4)+1)+'列第'+(i%4+1)+'格 '+(v||'空'),false,bad?'clash':'');
   }).join('')+'</div></div>';
 }
 function invite(s){
   const {a,p,q,proof}=s,tokens=proof?a.slice().reverse():a;
   return '<div class="dkCards letter">'+head(proof?'印好的請帖':'印刷所的木盤',proof?'從左往右讀':'下方是字模正面')+'<div class="dkLetter '+(proof?'sent':'tray')+'">'+
     tokens.map((n,i)=>proof?'<strong>'+q.labels[n]+'</strong>':'<div>'+action(i,'<b>'+q.labels[n]+'</b>',q.labels[n],i===p)+cap(q.labels[n])+'</div>').join('')+'</div>'+
      '<div class="dkLetterArt">'+icon(lines('M3 31h39C40 56 6 56 3 31zm10 22h19M8 31q6-10 11-4 6-9 15 2M16 19c-7-7 5-10 0-17M24 18c-7-7 6-11 0-17M27 29 42 4M32 30 47 7'),'0 0 50 60').repeat(2)+'</div></div>';
 }

 function river(s){
   const spots=[[18,10],[18,42],[37,62],[62,43],[80,58],[80,91]];
   const course='M-2 52H199Q230 52 230 82V117Q230 144 262 144H502';
   const ink=icon('<path d="'+course+'" fill="none" stroke="#497d75" stroke-width="29"/><path d="'+course+'" fill="none" stroke="#83b2ad" stroke-width="23"/><g color="#1a5049">'+
    lines('M12 52h45m-13-8 13 8-13 8M133 52h54m-13-8 13 8-13 8m56 18v39m-8-12 8 12 8-12M289 144h50m-13-8 13 8-13 8M442 144h48m-13-8 13 8-13 8',4)+
    '</g>','0 0 500 200','class="dkStream" preserveAspectRatio="none"');
   return '<div class="dkMapWrap">'+head('渡口略圖　上北下南','已選 '+s.a.length+' / 3')+'<div class="dkRiver">'+ink+
    spots.map(([x,y],i)=>'<div style="top:'+y+'%;left:'+x+'%">'+action(i,s.q.labels[i],s.q.labels[i]+'渡口',s.a.includes(i))+'</div>').join('')+'</div></div>';
 }
 function shadow(s){
   return '<div class="dkCards">'+head(s.q.caption,'橫線高四格')+'<div class="dkStages">'+s.a.map((v,i)=>{
     const x=8+16*v,h=(i+1)*16,h2=h*8/v;
     return action(i,cap('布偶高 '+(i+1)+' 格')+icon(
       '<g color="#705a3a">'+lines('M8 107H144 M136 1V107',2)+seq(7).map(t=>lines('M'+(24+t*16)+' 108v5',2)).join('')+'</g>'+
       '<path d="M8 107L136 '+(107-h2)+'V107Z" fill="#edba4a" opacity=".42"/>'+
       '<g color="#844c1b">'+lines('M8 107L136 '+(107-h2),1.65)+'</g>'+
       '<path d="M8 43H149" stroke="#bf3523" fill="none" stroke-width="2" stroke-dasharray="5 3"/>'+
       '<g color="'+(h2===64?'#00805c':'#433025')+'">'+lines('M136 106V'+(107-h2),8)+'</g>'+
       '<g color="#1b5d50">'+chord(x,107-h+4,4)+lines('M'+x+' '+(107-h+8)+'V104m-4-1h8',5)+'</g>'+
       '<circle cx="8" cy="107" r="6" fill="#e5a334" stroke="#804615" stroke-width="1.5"/>','0 0 152 119')+cap('離燈 '+v+' 格'+(h2===64?' ✓':'')),'第'+(i+1)+'臺，距離燈'+v+'格，影子'+(h2===64?'正好':h2>64?'太高':'太矮'));
   }).join('')+'</div></div>';
 }
 const boards={river,shadow,invite,photo,rope,latin,press,ray,trail,view,seal:pressMarks,fold:pressMarks,ink,sort:labels,pair:labels,pick:labels,pour,weigh,lamps,dials};


 const ops={
   seal:'點右側方格刻印，刻好按「試印」。點第二次可擦掉。',
   river:'選三個渡口，再點一下可取消。',shadow:'點布偶往右移一格。到最右邊後會回到第一格。',
   invite:'點兩個字互換，排好後左右翻印。',rope:'點相連的地點。每條線只走一次，路口可以重訪。',photo:'點兩塊對調，拼回整張老照片。',latin:'灰格固定。連點白格換圖，第五下清空。',
   press:'點兩塊圖對調，點箭頭旋轉。',ray:'點鏡子，改變反射方向。',trail:'上下左右走，每格一次。點舊格可退回。',view:'點選攝影者所在的一側。',fold:'在折好的紙上點孔，再攤開對照。',ink:'點格上色。同一行兩段之間至少空一格。',sort:'先點一張，再點另一張對調。',pair:'左欄不動。點右欄兩張互換。',pick:'點選線索，再點一次可放回。',pour:'先點要倒的壺，再點接水的壺。',weigh:'點砝碼放上秤，再點一次取下。',lamps:'小圖的實心格會一起亮暗互換。',dials:'點上排轉盤，讓它按規則轉到下排。'
 };
 function failed(s){
   const {a,q}=s;
   if(q.type==='practical')return q.error(q.board.unpack(a));
   if(q.type==='press'){
     const r=L.impress(a);
     if(L.same(r,L.forward))return '阿嬤「咦？我才買好布，怎麼又要我買一趟？」';
     if(r[0]!==2)return '文火「阿嬤的布已經包好了。第一格應該從哪裡出發？」';
     if(r[2]!==1)return '文火「從四樓回店門，得先搭流籠。」';
     return r[1]!==3?'往布櫃走是向右。回頭要往哪裡走？':'流籠停在四樓。最後一段該往哪個方向？';
   }
   if(q.type==='ray')return L.ray(q,a).stop+'跟著金線找最後那面鏡。';
   if(q.type==='trail'){
     const r=L.walk(q,a);
     if(!q.via.startsWith(r.via))return '經過的地標順序變了，退回岔路再看看。';
     if(L.plan(q)[a.at(-1)]!=='G')return '還沒走到終點。沿著相鄰的格子走到「終」。';
     return !r.right?'抵達了，可是一路上漏了要去的地方。':'走了 '+r.steps+' 步。規定是 '+q.steps+' 步，再找找別的轉角。';
   }
   if(q.type==='river')return a.length!==3?'三段河道各挑一處。':'跟著箭頭轉身，別把自己的右手固定在地圖上。';
   if(q.type==='shadow')return '有 '+a.filter((n,i)=>8*(i+1)/n===4).length+' 個影子碰到紅線。從光源往布偶頭頂連一條線看看。';
   if(q.type==='invite')return '這張紙的字序還沒排好。印在最後的字要擺在木版最左端。';
   if(q.type==='rope')return '還剩 '+(q.edges.length-a.length+1)+' 段。別把通往終點的最後一條路先用掉。';
   if(q.type==='latin')return a.includes(0)?'白格還有空的。'+q.tips[0]:'有圖案在同一排出現兩次。先看標紅的格子。';
   if(q.type==='photo')return '有 '+a.filter((v,i)=>i!==v).length+' 片接錯。'+q.tips[0];
   if(q.type==='weigh'){
     const diff=L.total(q,a)-q.goal;
     if(diff&&q.load)return (diff>0?'砝碼這邊太重。':'砝碼這邊還太輕。')+q.tips[0];
     return diff?'右邊'+(diff>0?'多':'少')+'了 '+Math.abs(diff)+q.unit+'。換一顆試試看。':'秤平了，數一數用了幾顆。';
   }
   if(q.type==='pair'||q.type==='sort'){
     const count=a.filter((v,i)=>v===q.answer[i]).length;
     return count?'有 '+count+' 張擺對了。再讀一次線索，看看哪兩張還能換。':'每一張都得換位。'+q.tips[0];
   }
   if(q.type==='pick')return a.length<q.answer.length?'還要再挑 '+(q.answer.length-a.length)+' 張。':'有一條線索說不通。'+q.tips[0];
   if(q.type==='seal'){
     const issue=L.raster(a,q.face.length).findIndex((r,j)=>r.reverse().join('')!==q.face[j]);
     return '看試印的第 '+(issue+1)+' 行。把印面左右反過來，跟左圖再比一次。';
   }
   if(q.type==='fold')return '先看兩邊花樣在哪裡分岔。靠摺線的孔，攤開也會靠著摺線。';
   if(q.type==='view')return a.length?'站在'+sides[a[0]]+'側，由左至右看見'+L.vista(q,a[0]).map(v=>landmarks[v.c][1]).join('、')+'。跟相片再比一次。':'挑一個能拍到這個景的方向。';
   if(q.type==='pour')return '壺身上的數是現在的水量。'+q.tips[0];
   if(q.type==='ink')return '還有數字沒蓋上綠色。看看那一行的連續色塊。';
   return q.tips[0];
 }
 function movesFor(q){
   if(q.type==='practical')return PracticalLessons.demo(q);
   const goal=L.answer(q),frames=[{a:L.initial(q),p:-1,what:'從原來的擺法開始。'}];
   function tap(i,what){
     const a=frames.at(-1),b=L.move(q,a.a,i,a.p);
     frames.push({...b,what,i});
   }
   if(q.type==='invite'||q.type==='photo'||q.type==='press'||q.type==='sort'||q.type==='pair'){
     for(let i=0;i<goal.length;i++){
       if(q.type==='press'&&i%2)continue;
       const a=frames.at(-1).a;
       if(goal[i]===a[i])continue;
       const other=a.findIndex((v,k)=>v===goal[i]&&(q.type!=='press'||k%2===0));
       const name=q.type==='press'?L.images:q.type==='photo'?seq(q.tiles.length).map((_,j)=>'底片 '+(j+1)):q.labels;
       tap(i,q.type==='photo'?'先看第 '+(i+1)+' 格。':'先選「'+name[a[i]]+'」。');tap(other,q.type==='photo'?'跟第 '+(other+1)+' 格對調。':'跟「'+name[a[other]]+'」互換。');
     }
     if(q.type==='press')for(const i of [1,3])while(frames.at(-1).a[i]!==goal[i])tap(i,'轉動第 '+(i+1)+' 格的箭頭。');
   }else if(q.type==='pour'){
     for(const [i,j] of L.waterRoute(q)){tap(i,'從「'+('甲乙丙丁'[i])+'」壺倒出。');tap(j,'倒進「'+('甲乙丙丁'[j])+'」壺。');}
   }else if(q.type==='rope'){
     for(const i of goal.slice(1))tap(i,'沿線走到「'+q.nodes[i][2]+'」。');
   }else if(q.type==='latin'){
     for(let i=0;i<goal.length;i++){
       const a=frames.at(-1);
       if(!a.a[i]){const b=a.a.slice();b[i]=goal[i];frames.push({a:b,p:-1,i,what:'第 '+(Math.floor(i/4)+1)+' 列，第 '+(i%4+1)+' 格放「'+q.items[goal[i]-1]+'」。'});}
     }
   }else if(q.type==='trail'){
     for(const i of goal.slice(1)){
       const diff=i-frames.at(-1).a.at(-1);
       tap(i,'向'+(diff===1?'右':diff===-1?'左':diff>0?'下':'上')+'走一步。');
     }
   }else if(q.type==='shadow'||q.type==='dials'||q.type==='ray'){
     for(let i=0;i<goal.length;i++)while(frames.at(-1).a[i]!==goal[i])tap(i,(q.type==='shadow'?'移動第 ':'轉動第 ')+(i+1)+(q.type==='ray'?' 面鏡子。':q.type==='shadow'?' 個布偶的位置。':' 個轉盤。'));
   }else{
     const n=q.face?.length;
     for(const i of goal)tap(i,q.type==='view'?'站在'+sides[i]+'側。':n?'第 '+(Math.floor(i/n)+1)+' 列，第 '+(i%n+1)+' 格。':q.type==='weigh'?'放上 '+q.weights[i]+q.unit+'。':q.type==='lamps'?'按下「'+('甲乙丙丁戊己庚'[i])+'」。':'選「'+q.labels[i]+'」。');
   }
   if(['invite','press','fold','seal'].includes(q.type))frames.push({a:goal,p:-1,proof:true,what:q.type!=='fold'?'翻印紙樣，從左往右看。':'攤開紙樣，檢查摺線兩側。'});
   return frames;
 }
 const name=q=>q.type==='practical'?(q.key==='sakura'?'課外加題':'特別課　'+(PracticalLessons.courses.indexOf(q)+1)+' / '+PracticalLessons.courses.length):'第'+('一二三四五六七八九十'[q.volume])+'冊　'+terms[q.volume];
 const shell=(header,body,actions,cls='')=>'<div class="dkShade">'+woodcuts+'<section class="dkSheet '+cls+'" role="dialog" aria-modal="true" aria-labelledby="dkTitle">'+
   '<header>'+header+'</header>'+body+'<footer>'+actions+'</footer></section></div>';
 const heading=(tagline,title,buttons)=>'<div><small>'+tagline+'</small><h2 id="dkTitle">'+title+'</h2></div><nav>'+buttons+'</nav>';
 function bind(id,fn){const el=byId(id);if(el)el.onclick=fn;}
 function showGroup(html){
   if(Interiors.active())Interiors.screen(html,'activity');
   else Interface.state('almanac','<section id="indoors" class="room-activity">'+html+'</section>');
   dirty=true;
 }
 function speakerCard(q){
   const who=q.group?q.who:'murakami',speaker=q.group?Portraits.index[who].name:'村上老師';
   return '<div class="dkSpeaker">'+Portraits.art(who,'dkFace')+'<div><b>'+speaker+'</b><span>'+q.line+'</span></div></div>';
 }
 // Practice is deliberately separate from attendance and can resume within
 // the same tab. Reloading a direct link must never consume a story draft.
 function freeDraft(q){
   try{
     const saved=JSON.parse(sessionStorage.getItem('bangka.exercise.'+q.id));
     if(saved&&L.valid(q,saved.a)&&[0,1,2,3].includes(saved.hint))return saved;
   }catch{}
   return null;
 }
 function lesson(q,onPass,exit,free=false){
   const hands=q.type==='practical',backLabel=game.fieldDay?'先去泳池':free?'回選題':!onPass?'回謎題簿':'回教室';
   const cutting=()=>hands&&q.key==='poolplan'&&!s.a[8];
   const book=game.daily.studies,practice=!onPass,draft=free?freeDraft(q):practice?null:L.draftFor(book,q),task=L.groups[q.group];
   const s={q,a:draft?.a.slice()||L.initial(q),p:-1,hint:draft?.hint||0,page:draft?.hint||0,showHint:!!draft?.hint,history:[],proof:false,err:'',win:false,show:null,frame:0};
   let paid=null;
   const reviewing=book.seen.includes(q.id);
   const main=()=>byId('dkLesson');
   const save=()=>{
     if(free&&!s.win){try{sessionStorage.setItem('bangka.exercise.'+q.id,JSON.stringify({a:s.a,hint:s.hint}));}catch{}}
     if(practice||s.win)return;
     L.stash(book,q,s.a,s.hint);Story.save();
   };
   const actText=()=>cutting()?'沿線剪開':q.action||(q.type==='seal'?'試印':q.type==='fold'?'攤開紙樣':q.type==='ray'?'檢查光路':q.type==='trail'?'走這條路':'交卷');
   function open(){
     const trail=task?'街坊委託　／　'+task.place+'・'+Portraits.index[q.who].name:'北二中課堂　／　村上老師　'+q.subject+'　'+(reviewing?'溫習':name(q));
     const header=heading(free?'自由練習　／　'+q.activity+'　不計點名':(practice?'複習　':'')+trail,q.title,
       tag('activityClose',task&&!practice?'回委託':backLabel));
     const body='<main id="dkLesson"><aside>'+speakerCard(q)+'<div class="dkRule">'+q.rule+'</div><div class="dkNote" role="status" aria-live="polite"></div></aside><div class="dkDesk"><div class="dkField"></div><div class="dkOp"></div></div></main>';
     showGroup(shell(header,body,'','dkExercise'+(task?' dkRequest':hands?' dkHand':'')));
     Portraits.paint(task?q.who:'murakami');
     bind('activityClose',()=>{if(s.show){s.show=null;render();}else if(s.win&&paid)paid();else exit();});
     main().closest('.dkSheet').addEventListener('keydown',e=>{if(e.key===' '&&e.target.closest('button'))e.stopPropagation();});
     render();
   }
   function inform(){
     const el=one('.dkNote',main()),caption=one('.dkOp',main());
     const state=s.show?s.show[s.frame]:s;
     const last=s.show&&s.frame===s.show.length-1;
     const key=s.show?'demo':s.win?'win':s.err?'miss':s.showHint?'hint':'';
     el.dataset.tone=key;
     const closeNote=()=>{s.showHint=false;s.err='';inform();};
     const dismissible=key==='miss'||key==='hint';
     el.onclick=dismissible?closeNote:null;
     el.onkeydown=dismissible?e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();closeNote();}}:null;
     el.setAttribute('role',dismissible?'button':'status');
     el.tabIndex=dismissible?0:-1;
     el.innerHTML=key==='demo'?'<b>推演 '+s.frame+' / '+(s.show.length-1)+'</b>'+(last?q.why:state.what):
       s.win?'<b>'+(task?'辦妥了':'解開了')+'</b>'+q.why:s.err?s.err:s.showHint?'<b>提示 '+s.page+' / 3</b>'+q.tips[s.page-1]:
       s.p!==-1?(q.type==='pour'?'選好出水的壺了。再點一壺接水。':'再選一塊對調。重點同一塊就能取消。'):
       '';
     const seatCount=hands&&q.key==='clock'?one('.ticket-status',main())?.textContent.split('　')[0]:'';
     caption.textContent=s.show?(last?'這是示範，回到桌前可繼續原來那一局。':hands?'推演不會改動你的解法。':state.what):
       s.win?(practice?(free?'練習完成，回選題可以試別題。':'複習完成，不計點名和謝禮。'):paid?.badge||'已點名'):(s.proof?'這是試樣。回到原稿可以繼續調整。':dismissible?'點提示文字可再看'+(task?'委託內容':'老師的說明')+'。':seatCount?seatCount+'　·　拖曳紙條或點左右鍵。':hands?(q.key==='poolplan'&&!cutting()?'用箭頭移動淺色那片，橘叉表示重疊。':q.help):ops[q.type]);
   }
   function doMove(i){
     if(s.show||s.win||s.proof||!main()?.isConnected)return;
     const v=L.move(q,s.a,i,s.p);
     if(!L.same(v.a,s.a)){
       s.history.push(s.a);if(s.history.length>80)s.history.shift();
     }
     s.p=v.p;s.a=v.a;s.err=v.message||'';s.showHint=false;
     save();sound('pick');render((hands?'[data-move="':'[data-piece="')+i+'"]');
   }
   function render(focus='',flip=false){
     const root=main();if(!root)return;
     const sheet=root.closest('.dkSheet'),el=one('.dkField',root),footer=one('footer',sheet);
     const state=s.show?{q,...s.show[s.frame]}:s;
     sheet.dataset.state=s.show?'demo':s.win?'win':'work';
     el.dataset.kind=q.type;
     if(hands)PracticalLessons.paint(el,q,state.a,s.show?s.frame===s.show.length-1:s.win,s.win||s.show?null:doMove);
     else el.innerHTML=boards[q.type](state);
     if(flip&&el.animate&&!reduced()&&!window.frameStepper)el.animate([{opacity:.25,transform:'perspective(750px) rotateY(-71deg)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
     inform();
     for(const b of el.querySelectorAll('[data-piece]')){
       const i=+b.dataset.piece;
       if(s.show&&i===state.i)b.classList.add('traced');
       if(s.show||s.win||s.proof)b.disabled=true;
       else b.onclick=()=>doMove(i);
     }
     if(s.show){
       footer.innerHTML=tag('dkLeaveDemo',s.win?'回解答':'換我試')+'<span></span>'+tag('dkPrev','上一步')+tag('dkNext',s.frame===s.show.length-1?'回到桌前':'下一步','dkGo');
       bind('dkLeaveDemo',()=>{s.show=null;render('#dkDemo');});
       bind('dkPrev',()=>{s.frame--;render('#dkPrev');});byId('dkPrev').disabled=!s.frame;
       bind('dkNext',()=>{if(s.frame<s.show.length-1)s.frame++;else s.show=null;render(s.show?'#dkNext':'#dkDemo');});
     }else{
       const demo=tag('dkDemo','看推演');
       footer.innerHTML=s.win?demo+'<span></span>'+tag('dkEnd',practice?backLabel:task?'看後續':'下課','dkGo'):
         tag('dkHint',s.hint===3?'翻提示':'提示 '+s.hint+' / 3')+(practice||s.hint===3?demo:'')+'<span></span>'+
         (s.proof?'':tag('dkUndo','上一步')+tag('dkClear','重來'))+tag('dkCheck',s.proof?(q.type==='seal'?'修改印面':q.type!=='fold'?'回到木版':'重新摺好'):actText(),'dkGo');
       bind('dkDemo',()=>{s.show=movesFor(q);s.frame=0;render('#dkNext');});
       bind('dkEnd',()=>paid?paid():exit());
       bind('dkClear',()=>{
         if(!L.same(s.a,L.initial(q)))s.history.push(s.a);
         s.a=L.initial(q);s.p=-1;s.err='';s.showHint=false;save();render('#dkClear');
       });
       bind('dkUndo',()=>{
         if(s.p!==-1)s.p=-1;else if(s.history.length)s.a=s.history.pop();
         s.err='';s.showHint=false;save();render('#dkUndo');
       });
       if(byId('dkUndo'))byId('dkUndo').disabled=s.p<0&&!s.history.length;
       bind('dkHint',()=>{s.page=s.page%3+1;s.hint=Math.max(s.hint,s.page);s.showHint=true;s.err='';s.p=-1;save();render('#dkHint');});
       bind('dkCheck',()=>{
         if(s.win||s.show||!root.isConnected)return;
         s.p=-1;s.showHint=false;s.err='';
         if(cutting()){doMove('preview');return;}
         if(s.proof){s.proof=false;render('#dkCheck',true);return;}
         s.proof=['invite','press','fold','seal'].includes(q.type);
         if(L.solved(q,s.a)){
           s.win=true;
           if(free)try{sessionStorage.removeItem('bangka.exercise.'+q.id);}catch{}
           if(onPass){
             paid=onPass(q);
             if(!paid){exit();return;}
             open();return;
           }
           sound('win');
         }else{s.err=failed(s);sound('ui');}
         render(s.win?'#dkEnd':'#dkCheck',s.proof);
       });
     }
     if(focus&&document.documentElement.matches(':focus-within')===false&&window.matchMedia('(pointer:fine)').matches){
       const f=one(focus,sheet);if(f&&!f.disabled)f.focus({preventScroll:true});
     }
   }
   open();
 }
 function practiceMenu(back,key=''){
   const again=()=>practiceMenu(back);
   const play=q=>lesson(q,null,again,true);
   const chosen=PracticalLessons.menu.find(q=>q.key===key||q.id===key);
   if(chosen){play(chosen);return;}
   const headRow=heading('北二中　／　課堂謎題','自由練習',tag('activityClose',Story.practice?'去北二中':'返回'));
   const body='<main class="hwList">'+PracticalLessons.defs+PracticalLessons.menu.map(q=>
     '<button type="button" data-practice="'+q.key+'">'+PracticalLessons.stamp(q)+
     '<span><small>'+(q.key==='sakura'?'加題':q.subject)+'　·　'+q.activity+'</small><b>'+q.title+'</b></span></button>').join('')+'</main>';
   showGroup(shell(headRow,body,'<strong>練習不計點名或獎勵</strong><span>未完成的練習會留在這個分頁。</span>','hwChoice'));
   bind('activityClose',back);
   for(const b of document.querySelectorAll('[data-practice]'))b.onclick=()=>play(PracticalLessons.menu.find(q=>q.key===b.dataset.practice));
 }
 function register(room,start,swim){
   const d=game.daily,book=d.studies,q=L.next(book),today=d.lastClass===Almanac.day(),back=()=>Interiors.showRoom();
   const badge=book.draft?'接著解':book.seen.length===all.length?'溫習':today?'下一堂':'這一堂';
   const pending=n=>L.next(book,n);
   const headRow=heading('幸町　／　臺北第二中學校　　'+Almanac.date()+' '+Almanac.show(Almanac.now()),'二年級課表',tag('dkTasks','街坊委託')+tag('activityClose','返回'));
   const body='<main class="dkTimetable"><aside>'+Portraits.art('murakami','dkMaster')+'<strong>已點名 '+d.schoolDays+' 次</strong>'+
      '<span>週一至週六　08:00–12:00<br>每天一堂，前三堂修完得悟性。<br>水泳部　13:30–16:00'+(d.strokes?'<br>練習完成 '+d.strokes+' 次':'')+'</span></aside>'+
     '<section>'+head(book.seen.length===all.length?'全課修畢　自由溫習':name(q),book.seen.length+' / '+all.length+' 題')+
     seq(3).map(j=>'<div class="dkRow '+(!j?'today':'')+'"><span>'+(!j?badge:'第 '+(d.schoolDays+j+1)+' 堂')+'</span><b>'+pending(j).subject+'</b><strong>'+pending(j).title+'</strong></div>').join('')+
     '<small>老師出題，解完點名。街坊委託另計。</small></section></main>';
   showGroup(shell(headRow,body,tag('switchUniform',d.uniform?'換便服':'換制服')+tag('goSwim','水泳部')+'<span></span>'+tag('dkFree','自由練習')+tag('dkBook','謎題簿')+tag('nextLesson',today?'下回上課':book.draft?'繼續解題':'去上課','dkGo')));
   bind('activityClose',back);
   bind('dkTasks',()=>Requests.board(()=>register(room,start,swim)));bind('nextLesson',start);bind('goSwim',swim);
   bind('switchUniform',()=>{d.uniform=!d.uniform;Interiors.visit(room,Interiors.snapshot());Story.save();});
   bind('dkFree',()=>practiceMenu(()=>register(room,start,swim)));
   bind('dkBook',()=>album(()=>register(room,start,swim)));
 }
 function album(back,n=-1,tasks=false){
   const book=game.daily.studies,ids=tasks?book.done:book.seen,items=tasks?L.requests:all;
   const courses=tasks?Object.keys(L.groups):subjects,part=q=>tasks?q?.group:q?.subject;
   if(n<0)n=Math.max(0,courses.indexOf(part(L.byKey.get(ids.at(-1)))));
   const qs=items.filter(q=>part(q)===courses[n]),done=q=>ids.includes(q.id);
   const top=heading((tasks?'街坊委託':'北二中課堂')+'　／　已解 '+ids.length+' 題，共 '+items.length+' 題','阿泉的謎題簿',
     (tasks?'':tag('dkFree','自由練習'))+tag('dkSwitch',tasks?'課堂題':'委託題')+tag('activityClose','返回'));
   const content='<main class="dkAlbum"><nav>'+courses.map((t,i)=>'<button type="button" data-course="'+i+'" aria-pressed="'+(i===n)+'">'+(tasks?Requests.short(t):t)+'<small>'+items.filter(q=>part(q)===t&&done(q)).length+'</small></button>').join('')+
   '</nav><div class="'+(qs.length>10?'dkLongList':'')+'">'+qs.map((q,i)=>'<button type="button" data-replay="'+q.id+'" '+(done(q)?'':'disabled')+'><b>'+nums(i+1)+'</b>'+q.title+(done(q)?'<span>已解</span>':'')+'</button>').join('')+'</div></main>';
   const prefix=tasks?L.groups[courses[n]].title:subjects[n];
   showGroup(shell(top,content,'<strong>'+prefix+'　'+qs.filter(done).length+' / '+qs.length+'</strong><span>重玩不計點名和謝禮。</span>'+(tasks?tag('dkTaskBoard','看委託','dkGo'):''),'dkBound'+(tasks?' dkRequest dkJobAlbum':'')));
   bind('activityClose',back);
   bind('dkFree',()=>practiceMenu(()=>album(back,n)));
   bind('dkSwitch',()=>album(back,-1,!tasks));
   bind('dkTaskBoard',()=>Requests.board(()=>album(back,n,tasks),courses[n]));
   for(const b of document.querySelectorAll('[data-course]'))b.onclick=()=>album(back,+b.dataset.course,tasks);
   for(const b of document.querySelectorAll('[data-replay]')){
     const q=L.byKey.get(b.dataset.replay);if(done(q))b.onclick=()=>lesson(q,null,()=>album(back,n,tasks));
   }
 }
 return {register,album,practiceMenu,lesson,movesFor,shell,heading,tag,bind,showGroup};
})();
