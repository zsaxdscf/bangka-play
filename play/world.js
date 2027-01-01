'use strict';
// Zone 0 is the intact temple. Keep it available to the independent photo
// camera while reusing a single active outlying scene on mobile.
const World=(()=>{
 let home,away=null,folk=[],moving=[],lookup={};
 const water=guides[2],uncle=residents[3];
 const homes=extras.slice();
 const master=Object.assign(actor('master',-3.02,26.74,'downRight',1.837),{name:'梁師父',spectator:true});
 const lead=[
  [],
  [['silk','silk','阿綢',1.69,26.72],['keeper','dealer','林掌櫃',-9.68,26.83],['picker','clothier','阿滿',7.314,26.916],['carrier','porter','茶行腳夫',-16.34,27.58]],
  [['seal','dealer','刻印師傅',-10.073,26.97],['hand','boxer','石頭師兄',9.78,26.844],['apprentice','porter','木工學徒',-1.747,26.67],['neighbour','teacher','林先生娘',16.25,27.36]],
  [['pen','pen','陳筆',8.76,26.828],['clerk','dealer','書記員',-4.39,24.812],['teacher','teacher','林老師',-13.847,27.15],['client','clothier','等車的客人',14.06,26.871]],
  [['ice','porter','賣冰的阿坤',-10.841,26.868],['listener','teacher','阿雪',4.94,26.757],['runner','dealer','車班管事',-1.544,24.413],['painter','clothier','寫生的女學生',13.295,27.574]],
  [['ferry','porter','艄公阿福',-2.416,24.51],['foreman','dealer','工頭',14.71,26.793],['boat','elder','船家的阿婆',-11.21,26.925],['mate','boxer','阿川',6.78,26.758]],
  [['janitor','dealer','校工林伯',-7.63,27.13]],
  [['news','porter','報童阿平',-8.74,27.27]]
 ];
 const vendors=[
  [],['涼茶','油飯','貨棧練拳'],['青草茶','米食攤','保安宮拳館'],['茶水','飯攤','拳館分班'],['冰菓攤','點心攤','公園練拳'],['苦茶','碼頭小館','工班切磋'],['麥茶攤','便當攤','校外練習場'],['汽水攤','西點攤','榮町練習場']
 ];
 const sellers=[[],['王嬸','葉嫂','蔡師傅'],['花婆','月娘','郭師傅'],['湯婆','玉琴','高教頭'],['阿梅婆','金枝','松仔師'],['蕃薯嬸','秀蘭','海哥'],['鄭婆婆','小桃','石井教練'],['松本婆婆','阿蕊','田中師傅']];
 const bystanders=[
   [],
   [['clothier',5.61,25.78,'upRight'],['porter',-10.99,25.75,'upLeft'],['elder',6.226,25.71,'upRight']],
   [['elder',1.04,23.27,'upLeft'],['clothier',1.58,23.66,'upLeft']],
   [['dealer',-1.86,21.724,'up'],['teacher',-2.58,22.101,'upRight']],
   [['clothier',5.562,27.31,'upRight'],['elder',6.138,27.56,'up'],['porter',7.262,26.764,'upLeft'],['teacher',7.647,27.932,'upLeft'],['dealer',5.913,28.478,'up']],
   [['porter',3.695,23.97,'left'],['boxer',-6.278,25.634,'upLeft']],
   [['wenhuo',-12.46,23.17,'upRight'],['naoya',-11.28,23.32,'upLeft']],
   [['teacher',5.9,25.69,'upRight'],['clothier',7.1,25.33,'upLeft'],['elder',-5.65,25.66,'upRight']]
 ];
 const entry=[[-1.85,29.75],[-5.82,32.86],[1.828,33.43],[-2.971,34.37],[1.574,33.453],[-4.011,32.226],[-2.09,32.71],[-.71,34.8]];
 const props=[[],[['bench',-3.1,29.17],['crate',3.82,31.682],['cane',1.73,34.216]], [['cane',-2.835,32.316],['bench',4.197,29.649],['crate',1.12,34.387]], [['crate',-3.038,28.965],['bench',3.991,34.39],['cane',.837,30.227]], [['cane',-1.89,32.051],['crate',4.83,28.93],['bench',-3.465,28.593]], [['crate',2.88,28.871],['crate',-3.88,33.87],['cane',.838,32.833]],[['bench',9.23,29.29],['crate',-16.3,28.87]],[['bench',-12.3,29.42],['crate',15.77,30.28]]];
 function prepare(start,paths){
   home=Object.assign(start,{id:0,paths,lamps:Village.lightSpots});
   water.kind='wang';water.name='水旺';residents[4].name='知客師父';residents[5].name='阿琴';
   guides[0].name='雪枝';guides[3].name='許掌櫃';guides[6].name='阿河師兄';
   game.zone=0;setup(0);
 }
 const newActor=(kind,name,x,z,face=x>0?'downLeft':'downRight')=>Object.assign(actor(kind,x,z,face,kind==='silk'?1.614:kind==='elder'?1.557:1.683),{name,spectator:true});
 function setup(id){
   if(!id){
     folk=[...residents,master];moving=walkers;
     lookup={wang:water,cane:uncle,master,clerk:guides[3],friend:guides[6],snow:guides[0]};
     extras.splice(0,extras.length,...homes);
     return;
   }
   lookup={};folk=[];moving=[];
   for(let [key,k,n,x,z] of lead[id]){
     const a=newActor(k,n,x,z);
     a.local=key;folk.push(a);lookup[key]=a;
   }
   for(const [i,role,x,z] of [[0,'elder',-19.157,27.316],[1,'clothier',19.44,27.117],[2,'boxer',14.421,36.287]]){
     const a=newActor(role,sellers[id][i],x,z);
     a.stall=i;folk.push(a);lookup['stall'+i]=a;
   }
   for(const [kind,x,z,face] of bystanders[id])folk.push(newActor(kind,'街坊',x,z,face));
   for(let i=0;i<5;i++){
     if(i===4&&(id===1||id===3||id===7)){
       const z=id===1?29.31:28.93;
       const who=Object.assign(newActor('porter','車伕',id===1?-11.21:6.447,z,'right'),{service:true,pulling:true});
       moving.push({who,route:[[26.85,z]],idle:0,speed:1.66,next:0,loop:true});
       continue;
     }
     const z=[id===4?29.27:27.76,36.953,id===1?28.32:30.48,35.715,31.623][i],s=i%2?1:-1;
     const x=s*(17-i*3.271),kind=id===6&&i<2?(i?'wenhuo':'naoya'):[id===5?'porter':'dealer','clothier','elder',id===2?'boxer':'porter','teacher'][i];
     const who=newActor(kind,'行人',x,z,'right');
     moving.push({who,route:[[x,z],[-s*19.36,z],[-s*12.046,z+.72],[-x*.75,z+.143]],idle:.34*i,speed:0,next:1});
   }
   if(id===5){
     const {x,near,far}=Crossing;
     for(const s of [-1,1]){
       const z=far-(s>0?10.37:7.16),a=x+s*10.25,b=x-s*10.25;
       const who=newActor(s>0?'elder':'clothier','行人',a,z,s>0?'left':'right');
       moving.push({who,route:[[a,z],[b,z-.35]],idle:.37,speed:0,next:1});
     }
       const a=x+1.924,z=near-11.4;
       const who=newActor('porter','腳夫',a,z,'up');
       moving.push({who,route:[[a,near+6.52],[a,far-6.8]],idle:0,speed:0,next:1});
   }
   extras.splice(0,extras.length,...folk,...moving.map(w=>w.who),hero,partner);
 }
 function cast(){
   allCast.splice(0,allCast.length,...extras.filter(a=>!game.zone||a!==partner||game.party),...Routines.guests());
   if(!game.zone&&!game.battle)allCast.push(...Morning.extras());
   if(!game.zone&&(Morning.active()||game.phase===7&&game.road?.step!=='idle'&&game.road?.step!=='ended'&&game.road?.step!=='duel'))allCast.push(master);
 }
 function mount(id){
   if(id===0)district=home;
   else{
     if(!away||away.id!==id)away=Wards.make(id);
     district=away;
   }
   Crossing.active=id===5;
   if(game.zone!==id)setup(id);
   game.paths=district.paths;game.zone=id;cast();
   screen3.setAttribute('aria-label',Wards.places[id][0]+'・'+Wards.places[id][2]+'。拖曳或方向鍵移動，E 互動，T 臺北市街圖。');
 }
 function stores(original){
   if(!game.zone)return original;
   return original.map((s,i)=>({...s,a:lookup['stall'+i],name:vendors[game.zone][i],short:vendors[game.zone][i],
    title:['歇一下再趕路，先喝杯茶。','吃飽才有力氣，趁熱吃。','出拳留三分，別讓人牽著走。'][i]}));
 }
 function lens(){
   const id=game.zone;
   if(id===7){
     const close=1-smooth(23.36,35,hero.z),k=smooth(19.2,23.4,hero.z);
     // Keep the raised sign below the quest ribbon on a wide phone.
     const phone=clamp((camera.aspect-1.63)/.74,0,1);
     return {x:hero.x+hero.vx*.092,z:hero.z-.65,y:mix(3.89,6.18+.69*close,k),pitch:mix(.086,-.123-.222*close-.018*phone,k),distance:13.58,
       zoom:(.613-.161*close-.014*phone+.145*smooth(4,14,Math.abs(hero.x)))*clamp(camera.aspect/1.78,.83,1)};
   }
   if(id===5){
     const a=(1-smooth(23,31,hero.z))*(1-smooth(3.51,8.47,Math.abs(hero.x-Crossing.x)));
     const b=smooth(Crossing.far-7,Crossing.far+3,hero.z);
     const level=Crossing.height(hero.x,hero.z);
     return {x:hero.x+hero.vx*.128,z:hero.z-mix(2.38,1.52,a),
       y:mix(1.937,1.334+level,a),pitch:mix(.316,.512,a*b),distance:mix(18.3,14.71,a),
       zoom:mix(.846,.982,a)*clamp(camera.aspect/1.72,.815,1.042)};
   }
   const view=[null,[.168,15.22,2.68,.865,2.12,8.72,23.99],[.137,14.45,2.805,.852,2.11,11.28,16.18],[.065,10.22,3.12,.768,.91,25.4,0],[.109,11.7,3.04,.82,1.55,17.28,5.57],null,[.156,16.82,2.81,.89,2.1,11.48,16.14]][id];
   const [pitch,distance,y,max,leadZ,crown,front]=view;
   const x=hero.x+hero.vx*.121,z=hero.z-leadZ;
   const v=cameraBasis(x,z,0,pitch,distance,camera.aspect,1,y).project([0,crown,front]).v;
   const fit=(.331+.095*smooth(5.3,13,Math.abs(hero.x)))/Math.max(.08,.5-v);
   const zoom=Math.min(max*clamp(camera.aspect/1.72,.805,1.04),Math.max(.591,fit));
   return {x,z,y,pitch,distance,zoom};
 }
 return {prepare,mount,cast,stores,lens,entry,props,temple:()=>home,locals:()=>folk,walkers:()=>moving,
  npcs:()=>lookup,person:key=>lookup[key]||Routines.lookup(key),places:Wards.places};
})();
