'use strict';
// Short, touch-friendly activities. Changes stay local until the player
// hands over the finished work. Back and reload leave the job available.
const Handwork=(()=>{
 const svg=(v,w=320,h=146)=>'<svg class="workArt" aria-hidden="true" viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg">'+v+'</svg>';
 const p=(d,col='#ffe29a',sw=3,extra='')=>'<path d="'+d+'" fill="none" stroke="'+col+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+sw+'" '+extra+'/>';
 const rect=(x,y,w,h,c,r=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const txt=(x,y,s,f=18,c='#fff1ca')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+f+'" fill="'+c+'" font-weight="bold">'+s+'</text>';
 const key=(k,label,cl='',attrs='')=>'<button type="button" data-piece="'+k+'" class="'+cl+'" '+attrs+'>'+label+'</button>';
 const loc=(k,x,y,label,cl,extra='')=>key(k,label,'dot '+cl,'style="left:'+x+'%;top:'+y+'%" '+extra);
 const row=(html,cl='')=>'<div class="taskRow '+cl+'">'+html+'</div>';
 const pack=(title,owner,guide,deliver,reward,draw,act,complete)=>({title,owner,guide,deliver,reward,draw,act,complete});
 function thread(){
   let at=0;
   const holes=[[13,72],[27,33],[42,69],[57,30],[72,66],[87,26]];
   return pack('補好書袋','阿水伯　／　綠線','背帶都快脫了。從左下角起，沿著舊針孔一上一下，把兩塊布縫在一起。','拉緊收針','新背帶縫牢了。阿伯在袋角多繡了一片小葉子。',
    ()=>'<div class="workCanvas cloth">'+svg('<path d="M0 0H320V59L0 82Z" fill="#a46239"/><path d="M0 82L320 59V146H0Z" fill="#7d462e"/>'+p('M0 11L320 2M0 143L320 130','#ffce91a6',1.6,'stroke-dasharray="5 5"')+p('M0 82L320 59','#3b231f',4)+
     [0,1].map(i=>{const pts=holes.slice(0,i?at:6).map(([x,y])=>x*3.2+' '+y*1.46);return pts.length>1?p('M'+pts.join('L'),i?'#c5ec87':'#fbdc99ab',i?6:2.4,i?'':'stroke-dasharray="4 6"'):'';}).join(''))+
     holes.map(([x,y],i)=>loc(i,x,y,'<span>'+(i<at?'✓':i+1)+'</span>',i<at?'used':i===at?'next':'','aria-label="第'+(i+1)+'個針孔"')).join('')+'</div>',
    i=>{if(+i!==at)return '從發亮的孔穿過去，別讓線在背面打成一團。';at++;return at===3?'到一半了。阿桂小時候天天背著它來找你。':'';},()=>at===holes.length);
 }
 function knot(){
   let stage=0;
   const right=['left','under','right','both'];
   const instruction=['兩頭交叉。綠線在左，把它壓過金線。','用綠線從底下繞回來，穿進中間的圈。','這次換右邊那頭壓過去，免得結滑開。','留個掛水壺的圈，再把兩頭一起拉緊。'];
   return pack('把繩結留給我','阿桂　／　赴約','照著阿桂的手勢，替書袋打一個結。','掛好水壺','他走了幾步，水壺沒再撞著膝蓋。她低頭笑了。',
     ()=>svg(p(stage<3?'M18 88Q120 89 151 60C206 24 219 110 163 93Q130 82 87 18':'M18 68H142C214 68 174 112 150 87L95 13','#e9af53',10)+p(stage===0?'M302 90L171 91Q143 92 127 74L79 23':stage===1?'M302 88L179 81Q119 85 179 47L232 16':'M302 82L153 71C111 64 119 22 163 54S193 111 242 30','#91d4a9',9)+(stage>=2?p('M117 43L151 60','#e9af53',10):'')+txt(160,133,instruction[stage]||'妳看，這次不會散了。',13.1),320,145)+
      row(key('left','左壓右')+key('right','右壓左')+key('under','穿過圈')+key('both','一起拉')),
     v=>{if(right[stage]!==v)return '等一下，照圖上的口訣再試一次。';stage++;},()=>stage===4);
 }
 function seats(){
   // The chairs start beside the footpath. The tree shades the first row,
   // the route from the street runs up the last column.
   let picked=-1,grid=['冰桶','　','車道','凳甲','攤車','凳乙','　','　','路口'];
   const fixed=i=>[2,4,8].includes(i);
   const ok=()=>grid[0].startsWith('凳')&&grid[1].startsWith('凳')&&grid[5]==='　';
   return pack('樹蔭下，坐兩個人','阿坤　／　新公園','點物件，再點另一格交換。兩張凳都放上排樹蔭裡，右邊三格得留給水旺的車。','招呼她們坐','冰桶挪到攤邊，兩位母親有了鄰座。阿坤教你側身讓車的掠影步。回去告訴水旺！',
    ()=>'<div class="workGrid">'+grid.map((s,i)=>key(i,'<small>'+(i<2?'樹蔭':i%3===2?'車道':'攤邊')+'</small><b>'+(s==='　'?'空':s)+'</b>',(picked===i?'selected ':fixed(i)?'fixed ':s.startsWith('凳')&&i<2?'good ':'')+(i%3===2?'road':''),'aria-pressed="'+(i===picked)+'"')).join('')+'</div>',
    k=>{const i=+k;if(fixed(i))return '攤車和出入口不能挪。試試右邊那張凳子。';
       if(picked===-1){if(grid[i]==='　')return '先點凳子或冰桶。';picked=i;return '拿起'+grid[i]+'，點另一格放下。';}
       [grid[picked],grid[i]]=[grid[i],grid[picked]];picked=-1;
       return grid[5]!=='　'?'路口還卡著東西，留條直路給車子。':'車子過得去了。';},ok);
 }
 function route(){
   const names=['學堂','香鋪','封路','石燈','封路','茶攤','藥房','路口','戲臺','封路','封路','水溝'];
   let path=[0];
   const wall=[2,4,9,10,11];
   return pack('把雪枝帶回來','阿春婆　／　廟口','廟埕前頭正在搭戲臺。從學堂一路點相鄰格，帶雪枝經過茶攤，到東邊的石燈找水旺。','領她上車','雪枝終於趕上車。阿春婆在茶攤立了塊「等車請往東燈」的小牌子。',
     ()=>'<div class="workGrid routeGrid">'+names.map((s,i)=>key(i,(path.includes(i)?(path.indexOf(i)+1)+' ':'')+s,path.includes(i)?'good':wall.includes(i)?'fixed':i===3?'selected':'')).join('')+'</div>',
     k=>{const i=+k,last=path.at(-1);if(path.includes(i)){path.length=path.indexOf(i)+1;return '回頭走幾步也行。';}
        if(wall.includes(i))return '這裡走不通，得繞一下。';
        if(Math.abs((i%4)-(last%4))+Math.abs((i>>2)-(last>>2))!==1)return '沿著街道走，每次只過一個路口。';
        path.push(i);return i===5?'阿春婆朝你指了指東邊。看看藥房那條巷子！':'';},()=>path.at(-1)===3);
 }
 function type(){
   let composed=[];
   const letters=['綢','稠','阿','綾','周','河'];
   return pack('飯盒上的名字','陳筆　／　廢報樣','從報樣挑出「阿」「綢」，先後放上字盤。她說綢是絲綢的綢，左邊有一絞絲。','上墨，壓印','兩個小字印在乾淨的紙上，剛好能貼在飯盒的蓋子上。',
     ()=>'<div class="typeTray">'+[0,1].map(i=>'<b>'+(composed[i]||'・')+'</b>').join('')+'</div>'+row(letters.map((l,i)=>key(i,l,composed.includes(l)?'setType':'')).join(''),'typeRow'),
     k=>{const c=letters[+k];if(c!==['阿','綢'][composed.length])return composed.length?'稠是濃的意思。阿綢的綢，左邊是「糸」。':'她平常都怎麼叫自己？先找耳朵旁的「阿」。';
       composed.push(c);return '第一個字排好了。還缺一個。';},()=>composed.length===2);
 }
 function scales(){
   let used=[];const weights=[1,2,4,8],value=()=>used.reduce((q,v)=>q+v,0);
   const draw=()=>{
     const deg=(value()-13)*-1.2;
     return svg(p('M161 43V125M131 128H191','#e1b372',7)+
       '<g transform="rotate('+deg+' 160 43)">'+p('M49 43H271','#efbc72',6)+
       [56,264].map((x,i)=>p('M'+x+' 43l-41 57h82Z','#d9b373',2)+rect(x-40,99,80,7,'#d09f5c')+txt(x,90,(i?13:value())+' 兩',17)).join('')+circle(160,43,8,'#ffefa4')+'</g>'+txt(56,17,'放砝碼',14)+txt(264,17,'這一包茶',14),320,142)+
       row(weights.map(n=>key(n,n+' 兩',used.includes(n)?'selected':'','aria-pressed="'+used.includes(n)+'"')).join(''));
   };
   return pack('少記的三兩','阿滿　／　大稻埕','簿上只寫十兩。把砝碼放上左盤，跟右邊的茶秤平。再點一次可拿掉。','補上短少的工錢','十三兩。阿滿把少算的三兩補上，答應帶同伴來廟口作證。',
     draw,k=>{if(used.includes(+k))used=used.filter(x=>x!==+k);else used.push(+k);return value()>13?'砝碼太重了。拿掉幾兩試試？':'左盤還輕，再添一點。';},()=>value()===13);
 }
 function repairs(){
   let mode=1,hits=0;
   const draw=()=>{
     const offsets=[0,-26,26];
     return svg(rect(72,89,174,12,'#e9be79')+rect(72,96,174,9,'#9a4c30')+rect(98,105,20,29,'#c07946')+rect(204,105,20,29,'#c07946')+
       rect(145,89,30,16,'#2c3021')+p('M145 86V105H175V86','#ffe3a5',1.3,'stroke-dasharray="4 3"')+
       '<g transform="translate('+offsets[mode]+' '+hits*11+')">'+p('M160 63V28','#ffd682',16)+p('M151 49L158 77H164L169 49Z','#e7a452',2,'style="fill:#e7a452"')+p('M160 17H218','#c88444',6)+rect(143,5,34,21,'#a95d3e')+'</g>'+
       txt(263,57,hits+'／3',15),320,144)+row(key('l','左移')+key('hit','敲入','brassHit')+key('r','右移'));
   };
   return pack('練腳步的木凳','木工學徒　／　四十四坎','把木楔移到凳面的榫眼正上方，對準後敲三下。先別讓小師弟踩上去。','送回修好的凳子','凳腳壓實了。學徒抓著兩頭用力搖，笑說總算能交差了。',draw,
     k=>{if(k==='hit'){if(mode!==0)return '還差一點，木楔會劈到凳板。';hits++;sound('hammer');return ['','頭一下，先咬住榫眼。','再一下，凳腳穩了。'][hits];}
       if(hits)return '木楔咬住了，直接敲到底。';
       mode=k==='l'?(mode===2?0:1):(mode===1?0:2);return mode===0?'正好對準。敲進去吧！':'還沒對正。';},()=>hits===3);
 }
 function cuppa(){
   let turn=2,full=false;
   return pack('替阿福斟茶','船家的阿婆　／　渡船頭','阿福坐在下方。把碗沿的紅色缺口轉到最遠那一邊，再替他斟滿。','把茶遞過去','他接過碗，習慣地把缺口又轉回自己這一邊。「她怕我割著，我也怕她啊。」',
     ()=>svg('<g transform="rotate('+(turn*90)+' 160 65)">'+circle(160,65,57,'#d7c297')+circle(160,65,51,'#557f7c')+circle(160,65,47,full?'#ae6627':'#f3e2bf')+p('M147 10L160 24L173 10','#dc4626',6)+'<path d="M147 9L160 22L173 9Z" fill="#133934"/></g>'+txt(160,71,full?'茶':'空',18,full?'#fff3d0':'#83562c')+txt(160,143,'阿福坐這裡',13),320,145)+
       row(key('l','向左轉')+key('fill','斟茶','brassHit')+key('r','向右轉')),
     k=>{if(k==='fill'){if(turn!==0)return '再轉一點，讓缺口離他嘴邊遠些。';full=true;sound('pour');return;}
        turn=(turn+(k==='l'?3:1))%4;return turn===0?'這一邊是光滑的。可以斟茶了。':'看著紅色的缺口，再轉一點。';},()=>full);
 }
 const thumb=id=>{const src='taisho/archive/thumb-'+id+'.webp';return typeof imageBank!=='undefined'?imageBank[src]:src;};
 function order(photo){
   let order=[];
   const titles=photo?['後殿','前殿','正殿']:['木屐','草帽','布鞋'];
   const drawings=[p('M16 45Q35 6 45 19T38 68Q17 93 16 45M44 56Q66 19 75 51T59 89Q43 87 44 56','#513b2d',6)+p('M19 32l12 10 11-15M48 60l11 9 15-12','#88381d'),
   p('M13 60Q41 37 78 59Q43 84 13 60M26 53Q41 7 67 54M19 24H52M5 36H30','#663727',5),
   p('M18 34Q20 12 38 24Q51 42 32 61Q12 59 18 34M47 56Q70 22 77 60Q69 85 55 89Q40 84 47 56','#43362d',7)+p('M18 50L39 29M46 79L76 54','#ac512c',4)];
   const captions=photo?['先放廟口迎人的那一張。','第二張，跨過三川殿看重簷。','最後是有半輪日頭的那扇門。']:['風先吹走了什麼？','布鞋的腳印壓在木屐印上。誰先去追？','最後，誰跑上去把帽子攔下來？'];
   const draw=()=>'<div class="scraps">'+titles.map((title,i)=>key(i,(photo?'<img draggable="false" src="'+thumb(['rear','oldfront','main'][i])+'" alt="'+title+'">':svg(drawings[i],92,98))+'<b>'+(order.includes(i)?['壹','貳','參'][order.indexOf(i)]+'　':'')+title+'</b>',order.includes(i)?'placed':'' )).join('')+'</div><div class="workCaption">'+(captions[order.length]||'排好了　'+order.map(i=>titles[i]).join(' ・ '))+'</div>';
   return pack(photo?'三進留影':'被風吹走的帽子',photo?'許掌櫃　／　龍門':'寫生的女學生　／　新公園',
    photo?'許掌櫃要寄相簿給離鄉的女兒。照從廟口往裡走的順序，逐張點選裝訂。':'三張速寫讓風吹亂了。讀圖下的提示，照事情發生的順序選出來。',
    photo?'裝訂相簿':'謄到稿紙上',photo?'翻開第一頁就像剛走進廟裡。許掌櫃把相簿包好，趕在郵差來前封了口。':'木屐先追，布鞋幫忙撿回帽子。陳筆這回有故事可以寫了。',draw,
    k=>{if(+k!==[1,photo?2:0,photo?0:2][order.length])return photo?'先想想，從廟埕進去，眼前是哪一座殿？':'先吹走草帽，才有人跑。腳印被蓋住的先到。';order.push(+k);},()=>order.length===3);
 }
 function plaster(){
   let offset=-2,high=1;
   const bottom=(x,y,c,extra='')=>'<g transform="translate('+x+' '+y+')" '+extra+'>'+p('M-97 65Q0 99 97 65L70 82Q0 103-70 82Z',c,5)+[-57,-23,23,57].map(j=>rect(j-3,88,6,42,c)).join('')+p('M-80 130H80',c)+'</g>';
   return pack('替老香客補一張圖','知客師父　／　正殿月臺','圖上只剩上層屋簷。沿著虛線把下簷移回去，讓屋脊對準正中的紅記號。','把圖掛起來','兩層屋簷接上了。師父把圖掛在石階下，走不上月臺的人也看得見。',
    ()=>svg(p('M160 6V138','#d5835a',1.4,'stroke-dasharray="4 5"')+p('M87 25Q155 56 233 25L207 44Q160 57 113 44Z','#eac07c',6)+p('M111 44V73M209 44V73','#eac07c',5)+bottom(160,0,'#fff4d9','opacity=".38" stroke-dasharray="4 3"')+bottom(160+offset*15,high*12,'#95dfce')+circle(160,9,4,'#f5774b'),320,148)+
     row(['左','上','下','右'].map((n,i)=>key(i,'往'+n)).join('')),
    k=>{offset=clamp(offset+[-1,0,0,1][+k],-3,3);high=clamp(high+[0,-1,1,0][+k],-2,1);
       return offset?'把正中那根線當準，往'+(offset<0?'右':'左')+'移。':high?'對齊了。再往'+(high<0?'下':'上')+'挪挪。':'';},()=>!offset&&!high);
 }
 function signal(){
   let taps=[];const goal=[0,1,1,0,1],names=['鐘','鼓'];
   return pack('一聲鐘，兩道門','阿河師兄　／　虎門','阿琴在後殿帶孩子們排練。照牆上的暗號敲鐘打鼓，通知她虎門外的人都到齊了。','讓大家進場','後殿傳來兩聲短鼓。阿琴帶孩子們從虎門出來，沒有人走散。',
     ()=>svg(goal.map((v,i)=>circle(48+i*56,33,21,i<taps.length?'#9cd1ad':'#ecd093')+txt(48+i*56,39,names[v],17,'#3c3123')).join('')+
       p('M43 128Q59 119 56 94Q74 70 94 94Q91 121 108 128ZM76 85V72','#efcd81',5)+circle(76,134,5,'#efcd81')+
       circle(240,106,33,'#b86140')+circle(240,106,27,'#e3bc79')+circle(240,106,21,'#a44c37')+p('M228 127L218 139M252 127L261 139','#e9b371',4)+txt(160,113,taps.length+' / 5',15),320,149)+
       row(key(0,'敲鐘')+key(1,'打鼓')),
     k=>{sound(+k?'drum':'gong');if(+k!==goal[taps.length]){taps=[];return '阿琴在另一頭搖手。再照暗號從頭來。';}taps.push(+k);if(taps.length===goal.length)sound('reply');return '那邊聽到了！';},()=>taps.length===goal.length);
 }
 function imprint(){
   let angle=1,ink=false;
   return pack('拼回白鷺的腳','木工學徒　／　印舖','把右邊的木版轉到和左邊印樣同一方向，蘸墨拓下底部缺掉的水波。','收好拓樣','兩道刻痕完全合上了。學徒願意拿著木版，到廟口認那個冒名的印。',()=>
    '<div class="stampPair"><div>'+Evidence.mark(true)+'</div><div style="transform:rotate('+(90*angle)+'deg);color:'+(ink?'#eaaf72':'#faf0c6')+'">'+Evidence.mark(true)+'</div></div>'+
    row(key('turn','轉木版')+key('ink',ink?'已蘸墨':'蘸墨',ink?'selected':'')+key('press','拓印')),
    k=>{if(k==='ink'){ink=true;return '墨要薄，刻痕才看得清。';}if(k==='turn'){angle=(angle+1)%4;return '留意鳥嘴的朝向。';}
      if(angle)return '印歪了，讓鳥嘴朝左，水波朝下。';
      if(!ink)return '紙還是白的。先蘸墨！';angle=4;},()=>angle===4);
 }
 function ledger(){
   const paid=[4,6,2],due=[7,8,3],add=[0,0,0];let cash=6;
   return pack('分清船錢','船家的阿婆　／　臺北橋','振興社少算了三班的工錢。點名字把剩下的六錢分回去，每點一次補一錢。','還清三班工錢','三班都拿足了工錢。阿婆攤開渡船簿，答應陪你去廟口。',
    ()=>'<div class="dockTill"><strong>尚餘　'+cash+' 錢</strong>'+paid.map((v,i)=>key(i,'<span>'+['早班','午班','夜班'][i]+'</span><b>已得 '+(v+add[i])+' ／ 應得 '+due[i]+'</b><i>'+(v+add[i]===due[i]?'已清':'補一錢')+'</i>',v+add[i]===due[i]?'good':'')).join('')+'</div>',
    k=>{if(paid[k]+add[k]===due[k])return '這一班點清了，再看另外兩班。';add[k]++;cash--;sound('pick');},()=>cash===0);
 }
 const actions={gui:thread,knot,wang:seats,silk:type,hand:repairs,boat:cuppa,pen:()=>order(false),
    bag:route,hall:plaster,bell:signal,album:()=>order(true),picker:scales,apprentice:imprint,aunt:ledger};
 function play(id,success,cancel=()=>{Interface.close();notice('進度留在上一步，隨時可以再來。',3);}){
   if(!Object.hasOwn(actions,id)||game.battle||game.race)return false;
   let job=actions[id](),paid=false;
   Story.stop();
   Interface.state('handwork','<section class="folio benchWork" role="dialog" aria-label="'+job.title+'"><div class="sideWork"><small>'+job.owner+'</small><h2>'+job.title+'</h2><p>'+job.guide+'</p><div id="workHint" role="status">動手試試，隨時可以重來。</div></div><div id="workPanel"></div><footer><button id="workBack" class="leafBtn" type="button">稍後再來</button><button class="leafBtn" id="workReset" type="button">重來</button><span id="workSeal">未竟</span><button id="workConfirm" class="leafBtn filled" type="button" disabled>'+job.deliver+'</button></footer></section>',id==='knot'||id==='gui'?'gui':id==='silk'?'silk':'');
   const panel=byId('workPanel'),confirm=byId('workConfirm'),hint=byId('workHint');
   const draw=(focus='')=>{
     panel.innerHTML=job.draw();
     const finished=job.complete();
     confirm.disabled=!finished;byId('workSeal').textContent=finished?'辦妥':'未竟';
     byId('workSeal').classList.toggle('finished',finished);
     const ins=panel.querySelectorAll('[data-piece]');
     for(const el of ins){
       el.disabled=finished;
       el.onclick=()=>{
         if(job.complete()||game.mode!=='handwork')return;
         const key=el.dataset.piece,tip=job.act(key);
         const ok=job.complete();
         hint.textContent=ok?job.reward:tip||'好，接著來。';
         if(id==='boat'){if(key!=='fill')sound('cup');else if(!ok)sound('ui');}
         else if(id==='hand'){if(key!=='hit')sound('ui');}
         else if(id==='apprentice')sound(ok?'stamp':key==='ink'?'thread':'ui');
         else if(id!=='bell'&&id!=='aunt'){
           const cue={gui:'thread',knot:'thread',picker:'weight',album:'page',pen:'page',hall:'page',silk:'ui'};
           sound(cue[id]||'ui');
         }
         draw(key);
       };
     }
     if(finished){confirm.setAttribute('data-primary','');confirm.focus({preventScroll:true});}
     else {confirm.removeAttribute('data-primary');(panel.querySelector('[data-piece="'+focus+'"]')||ins[0])?.focus({preventScroll:true});}
   };
   byId('workBack').onclick=()=>{if(paid)return;paid=true;Interface.close();cancel();};
   byId('workReset').onclick=()=>{job=actions[id]();hint.textContent='慢慢來，這回從頭試。';draw();};
   confirm.onclick=()=>{if(!paid&&job.complete()&&game.mode==='handwork'){paid=true;if(id==='silk')sound('stamp');if(id==='album')sound('wrap');Interface.close();success();}};
   draw();return true;
 }
 return {play};
})();
