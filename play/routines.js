'use strict';
// An entry is [from, until, district, activity, x, z, interior?].
// Real neighbours, map directions, dialogue and indoor casting use the same table.
const Routines=(()=>{
 const A=Almanac;
 const tables={
  wenhuo:[
   [360,420,0,'替家裡送印樣',-5.8,29.4],
   [420,480,6,'校門口借橡皮擦',-3.3,25.7],
   [480,720,6,'在後排畫圖',-3.95,1.65,'classroom'],
   [720,810,6,'在樹蔭下吃便當',-10.6,24.92],
   [810,900,6,'補畫校園平面圖',-3.95,1.65,'classroom'],
   [900,1020,6,'校門口等人',-3.2,27.1],
   [1020,1140,7,'描菊元的櫥窗',-4.8,26.7],
   [1140,1260,0,'在燈下校圖',-4.52,27.64]],
  naoya:[
   [350,421,4,'繞著池畔晨跑',-6.3,25.9],
   [421,480,6,'操場晨練',8,26.9],
   [480,720,6,'坐在阿泉隔壁',4.38,.19,'classroom'],
   [720,810,6,'在門口找便當',-15.3,27.2],
   [810,960,6,'水泳部練習',5.3,1.97,'pool'],
   [960,1020,6,'等同學一起走',5.9,26.36],
   [1020,1150,4,'在公園練投',8.9,25.56],
   [1150,1230,7,'看櫥窗裡的鞋',5.79,27.07]],
  murakami:[
   [365,435,3,'在府前讀報',-6.7,27.3],
   [435,480,6,'在校門口點名',2.7,25.75],
   [480,720,6,'在黑板前授課',-1.97,-2.38,'classroom'],
   [720,785,6,'沿校舍散步',9.34,23.4],
   [785,970,6,'留校批改作業',-1.97,-2.38,'classroom'],
   [970,1065,4,'去博物館前看書',-4.96,21.18],
   [1065,1160,7,'在食堂吃晚飯',4.32,1.47,'k5']],
  chiyo:[
   [465,545,4,'在新公園等朋友',-2.6,25.11],
   [545,600,7,'到正門準備開店',2.2,25.3],
   [600,810,7,'在一樓迎客',-2.15,-1.32,'k1'],
   [810,855,7,'在食堂歇腳',-3.74,1.31,'k5'],
   [855,1200,7,'在一樓開流籠',-2.15,-1.32,'k1'],
   [1200,1270,7,'在門口等末班車',5.07,28.6],
   [1270,1320,3,'在府前散步',4.5,27.2]],
  sumie:[
   [440,540,1,'向布行取樣',4.52,27.72],
   [540,600,7,'在騎樓下理貨',-4.09,25.2],
   [600,735,7,'在四樓剪布',3.96,-1.15,'k4'],
   [735,795,7,'吃午飯',4.32,1.47,'k5'],
   [795,1170,7,'在四樓對布樣',3.96,-1.15,'k4'],
   [1170,1230,7,'去街口送貨',-6.34,27.37],
   [1230,1290,1,'在茶街結帳',-6.78,27.85]],
  haruko:[
   [335,425,5,'聽渡口喊船',-7.31,26.81],
   [425,545,2,'訪木工師傅',-5.6,27.32],
   [545,660,6,'到校門口聽鐘',-6.27,24.8],
   [660,840,7,'上屋頂聽街聲',3.98,-1.1,'kRoof'],
   [840,1030,3,'向報販問消息',-7.78,27.85],
   [1030,1230,4,'在放送亭聽廣播',2.55,26.09],
   [1230,1300,0,'記下廟口的叫賣聲',6.77,27.13]]
 };
 const sundays={
  wenhuo:[[420,690,0,'在廟口畫石燈',-4.85,27.7],[690,960,1,'去茶街送印樣',-5.8,28.8],[960,1120,7,'看新櫥窗',3.6,28.2],[1120,1245,0,'給阿嬤買糖',-3.4,27.2]],
  naoya:[[405,680,4,'在公園練投',-6.7,26.3],[680,1035,5,'到橋邊看船',-7.23,28.5],[1035,1180,7,'挑選球具',5.37,27.64]],
  murakami:[[460,745,4,'逛公園散心',5.113,24.887],[745,925,7,'在食堂吃飯',-4.25,-.3,'k5'],[925,1110,2,'在廟前訪友',6.42,26.54]],
  haruko:tables.haruko.map(row=>row[2]===6?[545,660,1,'訪茶行工人',-4.85,26.8]:row)
 };
 const ids=Object.keys(tables),has=k=>Object.hasOwn(tables,k);
 // Local appointments take priority over closing time. A witness stays
 // for a booked meeting, otherwise an empty entry means they have gone home.
 const locals={
   silk:[
    [374,521,1,'提早來領茶簍',-4.12,26.79],[521,718,1,'和掌櫃核對秤單',-6.29,27.75],
    [718,796,1,'和阿滿分便當',7.971,28.37],[796,1033,1,'在亭仔腳揀茶',1.69,26.72],
    [1033,1177,1,'等領今日工錢',-1.8,26.55],[1177,1235,1,'替妹妹帶點心',-4.26,26.77]],
   hand:[
    [330,540,2,'在廟前練腿',4.74,28.03],[540,700,2,'給學徒拆招',-.38,28],
    [700,804,2,'到廟邊吃麵',12.4,27.66],[804,1039,2,'在拳館前教拳',9.78,26.844],
    [1039,1150,2,'教小徒弟站樁',7.2,27.29],[1150,1290,2,'收拾沙袋',4.2,26.91]],
   pen:[
    [393,571,3,'發晨報',-2.43,27.12],[571,716,3,'等辦公的人出來',-6.21,27.737],
    [716,805,3,'邊吃飯邊改稿',4.3,28.96],[805,1004,3,'替人寫信',8.76,26.828],
    [1004,1123,3,'在街口派晚報',11.31,28.4],[1123,1260,3,'替工人讀報',3.34,26.89]],
   ice:[
    [497,665,4,'到路口抬冰塊',-5.01,27.33],[665,810,4,'替學生刨冰',-13.04,27.2],
    [810,1024,4,'在樹蔭下賣冰',-10.841,26.868],[1024,1164,4,'替聽眾留座',-8.46,27.27],
    [1164,1284,4,'聽放送收碗',-7.21,28.26]],
   ferry:[
    [297,478,5,'撐第一班船',-3.2,24.98],[478,689,5,'在岸邊繫船',-4.52,26.98],
    [689,801,5,'在岸邊喝茶',-5.61,26.74],[801,1061,5,'招呼渡船客',-2.416,24.51],
    [1061,1183,5,'送工友過河',1.81,25.79],[1183,1259,5,'收篙等阿婆',-4.21,28.22]],
   boat:[
    [339,609,5,'給頭班船送茶',-9.3,27.73],[609,694,5,'買菜回碼頭',-6.989,27.213],
    [694,791,5,'給工友盛飯',-14.79,27.15],[791,1025,5,'在碼頭看攤',-11.21,26.925],
    [1025,1169,5,'清點船錢',-7.38,27.5],[1169,1259,5,'等阿福回家',-10.1,27.57]]
 };
 const regulars=Object.keys(locals),listed=k=>has(k)||Object.hasOwn(locals,k);
 const waitingFor=(k,d)=>d===A.day()&&Saga.active()&&Saga.objective()[2]===k;
 function plan(k,d=A.day()){
   if(!listed(k))return [];
   if(has(k))return A.sun(d)&&sundays[k]||tables[k];
   const rows=locals[k];
   if(!waitingFor(k,d))return rows;
   const [first,last]=[rows[0],rows.at(-1)],zone=first[2];
   return [[0,first[0],zone,'留在街口等你',...first.slice(4)],...rows,[last[1],1440,zone,'約好等你',...last.slice(4)]];
 }
 const at=(k,t=A.now())=>plan(k,A.day(t)).find(a=>a[0]<=A.min(t)&&a[1]>A.min(t));
 const home=k=>Portraits.index[k]?.zone??0;
 function next(k,from=A.now()){
   if(!listed(k))return null;
   for(let d=A.day(from);d<=A.day(from)+2;d++)for(const row of plan(k,d)){
     const t=1440*d+row[0];if(t>from)return {t,row};
   }
 }
 const placeOf=k=>at(k)?.[2]??next(k)?.row[2]??home(k);
 const inside=room=>ids.filter(k=>at(k)?.[6]===room);
 const describe=row=>row?Saga.names[row[2]]+'・'+row[3]:'已返家';
 const hint=k=>{const row=at(k);if(row)return describe(row);const q=next(k);return q?'休息中，'+A.relative(q.t)+' 在'+Saga.names[q.row[2]]:'休息中';};
 let guests=[],where={},lastZone=-1,lastClock='';
 // Original witnesses stay reachable. They change stations within their
 // district and keep all of their plot, trading and delivery interactions.
 const shifts={
   // morning, lunch, early evening, after dark. The afternoon keeps the
   // familiar meeting place. Coordinates are absolute in that district.
   keeper:[[-3.7,27.15],[-11.51,27.84],[-6,26.68],[-2.55,25.7]],
   picker:[[13,27.24],[3.41,27.49],[10.31,27.78],[4.27,26.23]],
   carrier:[[-12.4,26.83],[-7.33,28.37],[-13.6,28.48],[-15.22,27.18]],
   seal:[[-5.4,26.84],[-8.06,28.14],[-13.28,26.86],[-10.96,27.39]],
   apprentice:[[3.63,27.32],[-6.94,27.49],[-4.76,28.55],[.28,27.33]],
   neighbour:[[11.45,27.4],[15.2,28.1],[12.6,27.42],[13.6,26.91]],
   clerk:[[-1.5,25.6],[-8.42,27.4],[-6.93,26.87],[-10.36,27.91]],
   teacher:[[-9.4,27.66],[-15.25,27.1],[-12.7,27.1],[-14.21,28.3]],
   client:[[5.28,26.76],[8.8,28.05],[14.85,27.72],[12.69,27.01]],
   runner:[[-3.72,26.94],[-2.16,25.88],[-1.54,24.4],[-1.54,24.4]],
   listener:[[8.6,26.25],[9.92,28.36],[4.94,26.76],[6.54,27.14]],
   painter:[[4.66,25.22],[5.6,26.18],[-4.55,27.84],[11.34,28.87]],
   foreman:[[6.76,27.6],[11.47,27.78],[10.3,28.04],[12.03,27.2]],
   mate:[[2.42,26.3],[8.2,27.16],[5.13,27.68],[7.2,26.99]],
   janitor:[[-3.82,25.05],[-12.96,26.8],[-4.5,26.48],[-3.07,26.45]],
   news:[[2.8,26.61],[9.4,27.66],[7.76,27.19],[-11.44,27.13]]
 };
 function destination(x,z){
   const p=game.paths;
   return p.free(x,z)?{x,z}:p.position(p.closest(x,z));
 }
 function station(a,x,z,jump){
   const b=destination(x,z);
   if(!jump&&a.station?.x===b.x&&a.station?.z===b.z)return;
   a.station=b;
   if(jump){a.x=b.x;a.z=b.z;a.y=heightAt(b.x,b.z);a.errand=[];WalkRig.update(a,0,0,1/60);return;}
   a.errand=dist(a,b)>.08?game.paths.find(a,b)||[]:[];
 }
 function motion(a,dt){
   if(a.offDuty)return;
   const q=a.errand?.[0];
   if(!q||game.goal?.point===a||game.race||game.battle||dist(hero,a)<1.84){WalkRig.update(a,0,0,dt);return;}
   const d=dist(a,q),f=Math.min(1,dt*(a.h>1.6?1.42:1.16)/Math.max(.0001,d)),dx=(q.x-a.x)*f,dz=(q.z-a.z)*f;
   a.x+=dx;a.z+=dz;a.y=heightAt(a.x,a.z);WalkRig.update(a,dx,dz,dt);
   if(d<.02||f>=1)a.errand.shift();
 }
 function sync(force=false){
   if(!game.daily||!game.paths)return;
   const zone=game.zone,m=A.min(),shift=m<330?3:m<660?0:m<810?1:m<1020?4:m<1160?2:3;
   const traffic=m<323||m>=1320?1:m<400||m>=1190?2:m<470||m>=1110?4:8;
   const clock=zone+'|'+shift+'|'+traffic+'|'+ids.concat(regulars).map(k=>at(k)?.[0]).join(':');
   if(!force&&(clock===lastClock||game.auto||game.battle||game.race))return;
   const teleport=force||lastZone!==zone;
   lastClock=clock;lastZone=zone;
   hero.uniform=zone===6&&game.daily.uniform;
   let i=0;
   for(const w of World.walkers())w.who.offDuty=++i>traffic||zone===6&&(A.sun()||!A.school())&&i<3;
   for(const a of World.locals()){
     if(a.name==='街坊')a.offDuty=traffic<=2||zone===6&&(A.sun()||!A.school()||A.classTime());
     if(Object.hasOwn(locals,a.local)){
       const row=at(a.local);
       a.offDuty=!row;
       if(row){a.activity=row[3];station(a,row[4],row[5],teleport);}
       else a.errand=[];
       continue;
     }
     const stations=shifts[a.local];
     if(!stations)continue;
     a.perch??=[a.x,a.z];
     const [x,z]=stations[shift]||a.perch;
     station(a,x,z,teleport);
   }
   const arrivals={};
   for(const k of ids){
     const row=at(k);
     if(!row||row[2]!==zone||row[6])continue;
     const [, , ,activity,x,z]=row,p=Portraits.index[k],spot=destination(x,z);
     let a=!teleport&&where[k];
     if(!a)a=Object.assign(actor(p.kind,spot.x,spot.z,x>0?'downLeft':'downRight',k==='murakami'?1.77:k==='chiyo'?1.616:1.667),
       {name:p.name,local:k,spectator:true,timetable:k});
     station(a,x,z,teleport);
     a.activity=activity;arrivals[k]=a;
   }
   where=arrivals;guests=Object.values(where);
   if(!game.battle&&!game.race)World.cast();
 }

 function voice(k){const p=Portraits.index[k];return lookup(k)||{name:p.name,kind:p.kind,timetable:k};}
 function mark(k){
   if(!has(k)){const a=World.person(k);if(a)People.note(a);return;}
   game.daily.met|=1<<ids.indexOf(k);People.note(voice(k));Story.remember();
 }
 const insight=()=>Number(game.daily?.map===6)*2+Number(game.daily?.radio===3)+Number(game.daily?.strokes>0)+Number(game.daily?.lesson===7);
 function memories(k){
   const d=game.daily,list=[];
   if(!has(k)||!d)return list;
   if(d.met&(1<<ids.indexOf(k)))list.push({
    wenhuo:'文火想把第一張地圖留給阿嬤。',naoya:'直也想去水泳部，卻不敢把臉浸到水裡。',
    murakami:'村上老師說，圖上的一公分，得有人拿腳量過才算數。',sumie:'澄江用布樣簿學臺語，也教我看染色的深淺。',
    chiyo:'千代替搭流籠的孩子找了一個不怕暈的位置。',haruko:'春子在找一個閉上眼也認得出的臺北。'}[k]);
   if(d.map>=2&&['wenhuo','murakami'].includes(k))list.push('我和文火試印了回程圖，約好去菊元認路。');
   if(d.map>=4&&k==='chiyo')list.push('千代教我們用白手套和四顆鈕釦畫出流籠。');
   if(d.map>=5&&k==='sumie')list.push('我們在窗下對過布樣，她替圖角縫了一塊真布。');
   if(d.map===6&&['wenhuo','murakami','chiyo','sumie'].includes(k))list.push('阿嬤照著圖找到四樓，還自己走回了家。');
   if(k==='naoya'&&d.strokes)list.push('我們一起游完二十五公尺。直也自己鬆開了池邊。');
   if(k==='haruko'&&d.radio===3)list.push('我在新公園聽見那個熟悉的響聲進了節目。');
   return list;
 }
 function talk(a){
   const k=a.timetable||a.local,d=game.daily,row=at(k),z=game.zone,m=A.min();
   game.speakingTo=a;
   if(k==='haruko'&&(!d.radio||d.radio===2&&z===4)){School.broadcast(a);return;}
   const words={
    janitor:A.sun()?'星期日，我也得進去澆花呀。你明天八點再來。':!A.school()?'校門上鎖了。別翻牆，我有鑰匙也不能放你進去。':
       A.classTime()?'老師已經拿著點名簿進去了。快把書包背好，還不趕緊跑？':'泳池在校舍後頭。你先進教室換好衣服，當心池畔滑。',
    news:m<600?'我從六樓的窗戶數下來，第一扇亮燈的，就是準備開門的小姐。':A.shop()?'報紙！今天的報紙！哎，你去菊元？幫我瞧瞧六樓那只錶賣掉了沒？':'都打烊了，櫥窗裡那兩個還在海水浴場乘涼。',
    wenhuo:d.map===6?'阿嬤把那張圖拿到街坊那兒去。再來跟我要的時候，說要印二十張！':z===7?'你看這玻璃，能映出對面幾棟樓？等會兒我得畫給阿嬤認。':z===1?'這一疊茶標，茶行說印得太淡。我拿張紙給你，聞聞看，連紙都有茶味。':z===0?m<720?'這一疊都是印歪的。別丟，背面還可以畫。':'阿嬤說，街上招牌晚上才點燈，怎麼她白天看也一樣眼花？':d.map>=2?'流籠是怎麼開門的？咱們去一樓問問千代，省得我畫錯。':'阿嬤在榮町繞了三圈。日文招牌她看不懂，又怕開口問。我想在圖背後，替她畫條回家的路。',
    naoya:z===7?'你看櫥窗那張廣告，連鞋底都畫了。我只想知道，下過雨跑壘會不會滑。':z===5?'你看船頭過橋影的時候，船夫把篙換了一隻手。左撇子也能撐船嗎？':z===4?(m<540?'早啊！還沒人來，正好從這棵樹跑到圓頂，再跑回來。':'從前在神戶，球一飛出去，先得看好坡底的水溝在哪兒。'):d.strokes?'這回沒再喝一肚子水。說好了，下次換我數拍子。':m>=960?'今天又沒敢鬆手。下回到泳池，你站到我看得見的地方好不好？':'我一離開池邊，就忘了怎麼呼吸。你能不能陪我下一趟水？',
    murakami:z===3?'報紙上的數字，印得再端正也得自己算一遍。':z===4?'從這兒望過去，電線桿像不像尺上的刻度？':z===2?'你瞧這兩邊的屋簷。乍看一樣長，細看，師傅們各自留了一手。':m<480?'早啊。書包裡總算有尺了？別再拿橡皮擦當尺用。':'十二點了。鉛筆先放下，該吃飯了。',
    chiyo:z===4?'等人最怕站錯門。你看，公園就有好幾個口，流籠卻只有那一扇。':m<600?'開店前，我試過每一層的門。少一聲喀噠，都得叫人來看。':z===3?'走路真好，想拐彎就拐彎。站在流籠裡，一整天只有上和下。':'一天說了幾百回「往上」，剛才人家問路，我也說往上。你可別笑。',
    sumie:z===1?(m<600?'「較軟咧」是說軟一點吧？那「閣較軟咧」要多軟？你摸摸看。':'帳上少一塊布。原來我剪了一小片，夾在生字本裡忘了記。'):m>=1170?'送件衣料給隔壁的婆婆。她走得慢，今天我走給她。':'四樓燈光太黃。我把布拿到外頭，客人才瞧得出是藍是黑。',
    haruko:d.radio===3?'今天有人寫信來，說他在收音機裡聽見了自己每天上工的路。':d.radio===2?'你已經記下來啦？先別念給我聽。傍晚五點十分，到新公園的放送亭說給大家聽。':z===4?'我傍晚到這裡聽效果。你先上菊元的屋頂，聽聽看哪個聲音最有意思。':'站在菊元屋頂，風會把城裡的聲音一層層送上來。替我記一個，好嗎？'
   };
   const line=words[k]||'今天天色不錯。';
   const extra=k==='wenhuo'&&d.map<2?'那說好了。到教室後排來找我，咱倆一起試印。':k==='naoya'&&!d.strokes?'好。'+A.relative(A.next(810,true))+'，池邊見。':'';
   Interface.dialog([[a,line],...(extra?[[hero,extra]]:[])],()=>{
     game.speakingTo=null;mark(k);
     if(k==='wenhuo'&&!d.map){d.map=1;Story.save();notice('文火的委託　去教室後排找他試印',4);}
   },'回到街上',row?.[3]||'街坊閒談');
 }
 const lookup=k=>where[k];
 return {ids,has,regulars,listed,at,next,plan,describe,hint,placeOf,inside,sync,motion,guests:()=>guests,lookup,talk,voice,mark,memories,insight};
})();
