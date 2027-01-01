'use strict';
// Permanently owned forms are recorded by id. Only the one-time import uses
// the old stamp thresholds. Browsing the city never bypasses a story beat.
const Training=(()=>{
 const b=()=>game.book;
 const chapter=()=>game.phase===7?(Saga.nodes[Saga.step()]?.[0]||1):1;
 const reached=n=>chapter()>=n;
 const pastBridge=()=>reached(4)||['school','spar'].includes(Saga.step());
 const routes={
   fist1:['完成第一回・甘蔗錢',()=>game.phase===7,'main'],
   fist2:['臺北橋・長篙封街',()=>b().wins.includes(1),'trial',1],
   kick1:['新公園・解圍或截車',()=>reached(3),'main'],
   kick2:['臺北橋・救下工友',pastBridge,'main'],
   guard1:['替水旺的娘留座',()=>b().errands.wang===3,'person','wang'],
   guard2:['修好師兄的木凳',()=>b().errands.hand===3,'person','hand'],
   ult1:['新公園・追風試步',()=>b().wins.includes(0),'trial',0],
   ult2:['大龍峒・金獅壓陣',()=>b().wins.includes(2),'trial',2]
 };
 const secrets={
   rush:['第一回・突破公園的包圍',()=>game.phase>=4&&game.phase<8,'main'],
   wheel:['大稻埕・替阿滿秤茶',()=>!!(game.road.bonds&1),'person','picker'],
   counter:['學會回瀾腿，替阿河師兄敲鐘鼓',()=>game.road.tech&&b().paid.includes('bell'),'job',2],
   flurry:['核對工錢後，替阿綢拼出名字',()=>reached(4)&&['print','master','union','gate','duel','judge','ended'].includes(Saga.step())&&b().errands.silk===3,'person','silk']
 };
 function restore(data){
   const old=!Array.isArray(data?.forms);
   b().forms=Object.keys(routes).filter(k=>{
     if(!old)return data.forms.includes(k);
     const [,,track,n]=Dojo.catalog[k.slice(0,-1)][+k.at(-1)];
     return track==='wins'?b().wins.includes(n-1):b()[track].length>=n;
   });
   refresh(false);
 }
 function refresh(sync=true){
   const gained=[];
   for(const [k,[,test]] of Object.entries(routes)){
     if(!b().forms.includes(k)&&test()){
       b().forms.push(k);gained.push(Dojo.catalog[k.slice(0,-1)][+k.at(-1)][0]);
     }
   }
   if(!b().known.includes('rush')&&secrets.rush[1]()){
     b().known.push('rush');gained.push('闖步靠肩');
     if(!b().equipped)b().equipped='rush';
     if(sync)for(const set of b().sets)if(!set.art)set.art='rush';
   }
   if(sync)Dojo.sync();
   return gained;
 }
 function go(target){
   if(!target)return;
   const [hint,,kind,arg]=target;
   if(kind==='trial'){Book.open('trials',arg);return;}
   if(!Guide.safe()||game.race){Interface.close();notice(hint||'交手結束再去打聽。',3);return;}
   if(kind==='job'&&!b().paid.includes('bell')){Book.open('jobs',arg);return;}
   if(kind==='person'&&!(arg==='silk'&&b().errands.silk===3)){
     if(arg==='picker'&&Saga.active()){Errands.witness(arg);return;}
     if((arg==='picker'||arg==='hand'||arg==='silk')&&!Saga.active()||arg==='wang'&&!game.phase){
       Interface.close();notice(arg==='wang'?'先打贏廟口第一戰，再到石燈下找水旺。':'第二回再來打聽。先接著辦主線。',3.5);return;
     }
     if(People.seen(arg)){Book.open('people',arg);return;}
     People.find(arg);return;
   }
   Interface.close();Story.walkGoal();
 }
 const knows=k=>b().known.includes(k);
 const canStudy=k=>knows(k)||!!secrets[k]?.[1]();
 function source(k){
   if(k==='counter'&&!b().paid.includes('bell'))return '艋舺・聽阿河師兄敲鐘鼓';
   if(k==='counter'&&!game.road.tech)return '第三回・跟石頭師兄學回瀾腿';
   if(k==='flurry')return b().errands.silk===3?'第四回・守住茶行工錢簿':'大稻埕・阿綢想找自己的名字';
   if(k==='wheel'&&!Saga.active())return '第二回起・大稻埕茶行';
   return secrets[k][0];
 }
 // A lead keeps the unearned technique a surprise until its teacher is found.
 function rumor(k){
   if(canStudy(k))return null;
   if(k==='wheel'&&!People.seen('picker'))return ['茶簍裡的腿法','茶行有個姑娘，扛著一簍茶也能從人堆裡轉出來。'];
   if(k==='counter'&&!b().paid.includes('bell'))return ['鐘聲裡的掌法','阿河師兄常帶孩子們敲鼓。鼓聲停的那一下，他的手也跟著動。'];
   if(k==='flurry'&&b().errands.silk!==3)return ['排字人的快手','有個女孩想把名字排進報紙裡。她揀茶的手，快得數不清。'];
   return null;
 }
 function trialHint(i){
   if(b().wins.includes(i))return '';
   if(i===0&&!(game.road.clues&16))return '第二回，先在新公園問出訂車的時辰';
   if(i===1&&!pastBridge())return '第三回，先在臺北橋救出搬運工';
   if(i===2&&!reached(5))return '第五回，先決定工錢簿如何見報';
   if(i&&!b().wins.includes(i-1))return '先過「'+Guide.trials[i-1].name+'」';
   return '';
 }
 function shopHint(kind){
   if(kind==='life'&&game.phase<2)return '先問阿桂';
   if(kind==='guard'){
     if(!reached(2))return '第二回起';
     if(game.zone!==2)return '去大龍峒';
   }
   if(kind==='damage'){
     if(!pastBridge())return '橋頭解圍後';
     if(game.zone!==1&&game.zone!==5)return '茶行或橋頭';
   }
   return '';
 }
 return {chapter,restore,refresh,routes,secrets,go,canStudy,source,rumor,trialHint,shopHint};
})();
