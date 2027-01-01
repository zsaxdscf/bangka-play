'use strict';
// The directory combines staff recollections with contemporary press accounts.
// The album separates local evidence from examples elsewhere in Taiwan or Japan.
const Emporium=(()=>{
 const A=Almanac;
 const goods=Array.from({length:7},(_,i)=>Kiku.counters.slice(i*2,i*2+2).map(c=>c.name));
 goods[3][1]='布料櫃';
 goods.push(['望遠景','聽街聲']);
 function hint(room){
   const n=game.daily.floors.toString(2).replaceAll('0','').length;
   return room==='kRoof'?'向城內眺望　・　找找看，誰聽得見地上的叫賣？':
     '點櫃檯看貨　・　搭流籠換樓　・　遊覽印 '+n+' / 8　・　'+game.coins+' 錢';
 }
 const V=Visits,levels=V.floors,close=()=>Interiors.showRoom();
 const nameOf=room=>V.level(levels.indexOf(room));
 const ordinary=['lookAround','繼續逛',close];
 const cost=i=>Kiku.counters[i].price-Number(game.daily.floors===255);
 const shoes=()=>game.roam&&!game.battle&&!game.race&&!!(game.daily?.bags&2);
 function waitFor(k,room,fn){
   if(Routines.inside(room).includes(k))return false;
   const chiyo=k==='chiyo',t=chiyo?A.next(855):A.min()<795?A.next(795):A.next(600);
   V.message('菊元百貨店　／　'+A.show(A.now()),chiyo?'千代在五樓用餐':A.min()>=1170?'澄江去街口送貨了':'澄江在食堂歇腳',
     (chiyo?'代班的小姐接過門把。「她兩點一刻回來。趁這時候，先上樓逛逛？」':'櫃檯上壓著一本布樣簿。「對布樣請等我回來。」底下端端正正地署著名。')+
      '<br>回來的時間是'+A.relative(t)+'。',
      [ordinary,['waitForClerk','等到'+A.relative(t),()=>{V.waitTo(room,t);fn();},true]]);
   return true;
 }
 function sign(miss=false){
   const d=game.daily;
   if(!A.shop()||d.map!==2)return;
   if(waitFor('chiyo','k1',()=>sign()))return;
   V.meet('chiyo',()=>{
     const marks=['菊','元','榮'];
     V.panel('一樓　／　石井千代','哪一個是菊元的圓店徽？',
       '<p>'+(miss?'千代摘下手套，指著門楣笑了。「這裡是榮町。店外頭比人還高的那個字，再看一眼。」':'「要畫給不識字的阿嬤看？把紅圓圈裡的字描下來。你看，外牆跟流籠頂上，都是同一個。」')+'</p>'+
       '<div class="signPick">'+marks.map((s,i)=>'<button type="button" data-mark="'+i+'" aria-label="圓圈裡的'+s+'">'+School.icon(0).replace('榮',s)+'</button>').join('')+'</div>',
       [['lookSign','回一樓看店徽',close]],'shopSign');
     for(const btn of document.querySelectorAll('[data-mark]'))btn.onclick=()=>{
       if(d.map!==2)return;
       if(btn.dataset.mark!=='2'){sound('ui');sign(true);return;}
       d.map=3;Story.save();sound('stamp');
       V.message('沒有字的地圖　／　3・6','紙上添了一圈紅',
        '「流籠兩個字，她可能也看不懂。那就畫我的白手套好啦。」<br>千代舉起手，彎下一根指頭。「要選布，請把四顆鈕畫在手心，照著數就行。」',
        [ordinary,['pickFloor','搭流籠',()=>lift('k1'),true]],'chiyo');
     };
   });
 }
 function lift(room){
   const d=game.daily,i=levels.indexOf(room);
   if(!A.shop()){V.time(room);return;}
   const plan=d.map===2&&room==='k1',toward=d.map===3,match=d.map===4;
   const rows=levels.map((id,j)=>{
      const mark=!!(d.floors&(1<<j)),spot=i===j,goal=(plan?false:d.map===2?j===0:(toward||match)&&j===3);
      return '<button type="button" data-floor="'+id+'" class="'+(spot?'current':goal?'destination':'')+'"'+(spot?' aria-current="true"':'')+'>'+
       '<b>'+(j<7?j+1:'屋')+'</b><span>'+V.names[j]+'</span><i>'+(spot?'本層':goal?'委託':mark?'印':'')+'</i></button>';
   }).join('');
   const c=toward&&room==='k4'?'回一樓，搭流籠記下手套':plan?'請教千代，畫下圓店徽':toward?'白手套畫四個鈕，選四樓':match?'澄江在四樓布料櫃':d.floors===255?'八枚遊覽印集滿，選購少一錢':'每層一枚遊覽印，集滿八枚享折扣';
   const actions=[['storeBook','購物簿',()=>receipt(room)]];
   if(toward&&room==='k4')actions.push(['firstStop','回一樓',()=>ride(room,'k1'),true]);
   else if(plan)actions.push(['signTask','認店徽',()=>sign(),true]);
   else if(match&&room==='k4')actions.push(['compareNow','找澄江',()=>cloth(),true]);
   else actions.push(['exitShop','回街上',Interiors.leave]);
   V.panel('菊元百貨店　／　'+A.show(A.now()),'流籠　・　'+nameOf(room),
     '<div class="liftBoard">'+rows+'</div>',actions,'elevator');
   byId('storeBook').insertAdjacentHTML('beforebegin','<span class="clerkHint">'+c+'</span>');
   for(const btn of document.querySelectorAll('[data-floor]'))btn.onclick=()=>{
      const id=btn.dataset.floor;
      if(id===room){close();return;}
      ride(room,id);
   };
 }
 function ride(room,to){
   if(!A.shop()){V.time(room);return;}
   const d=game.daily,prior=d.floors,draw=d.map===3&&to==='k4';
   if(draw)d.map=4;
   const diff=levels.indexOf(to)-levels.indexOf(room);
   sound('latch');Interiors.visit(to);
   const full=d.floors===255&&prior!==255;
   if(draw){
     V.message('沒有字的地圖　／　4・6','叮！四樓到了',
       '喀、喀、喀。鐵門外的樓層一個個往下沉。我畫下千代的白手套，在掌心點了四顆鈕。<br>右邊的布料櫃攤著一排小方布。文火要我找的，是藍綠底的白菱花。'+(full?'<br>遊覽印集滿，選購少一錢。':''),
       [ordinary,['matchNow','去對布樣',()=>cloth(),true]]);return;
   }
   if(full){sound('stamp');receipt(to,true);return;}
   const pane=byId('indoors');
   if(!pane||window.frameStepper||reduced())return;
   const layer=document.createElement('div');
   layer.className='liftGate';layer.setAttribute('aria-hidden','true');
   layer.innerHTML='<i></i><b>'+(diff>0?'▲ ':'▼ ')+nameOf(to)+'</b><i></i>';pane.append(layer);
   layer.onanimationend=e=>{if(e.target===layer)layer.remove();};
 }
 function cloth(miss=false){
   const d=game.daily;
   if(!A.shop()||d.map!==4)return;
   if(waitFor('sumie','k4',()=>cloth()))return;
   V.meet('sumie',()=>{
     const swatches=['胭脂白菱','青綠白菱','青綠金條'];
     V.panel('菊元四樓　／　中村澄江','把阿嬤的袖口對上去',
       '<p>'+(miss?'「要是把這兩塊縫在一塊兒，阿嬤一眼就看出來囉。對著窗，看底色，也看花。」':'「阿嬤托人帶了截舊袖口。你幫我看看，哪一匹布跟它是同一個花色？」')+'</p>'+
       '<div class="matchSamples"><span>'+School.icon(2)+'<b>舊袖口</b></span><i>→</i>'+
        swatches.map((c,j)=>'<button type="button" data-cloth="'+j+'"><em></em>'+c+'</button>').join('')+'</div>',
       [ordinary],'shopSign');
     for(const btn of document.querySelectorAll('[data-cloth]'))btn.onclick=()=>{
       if(d.map!==4)return;
       if(btn.dataset.cloth!=='1'){sound('ui');cloth(true);return;}
       d.map=5;d.errandDay=A.day();Story.save();sound('stamp');
       const t=A.next(480,true,1440*A.day()+1439);
       V.message('沒有字的地圖　／　5・6','一針，一線',
         '「把真的布縫上去，她一摸就知道。」<br>澄江俐落地鎖了邊。「『很合』用臺語怎麼講？我想等她來了，自己跟她說。」<br>等下一個上課日，把圖拿回教室。',
         [ordinary,['deliverMap',A.relative(t)+' 回教室',()=>{Interiors.leave();Daybook.go(6,'classroom','wenhuo',t);},true]],'sumie');
     };
   });
 }
 // Preserve the old receipt, including the old shoe perk. Only the names on
 // old purchases survive. Opening a plate is always free, on any floor.
 const legacy=['菊花糖','帆布鞋','燕子絲巾','藺草小袋','咖哩飯','鐵皮小車','青花飯碗'];
 function album(room,index=14,back=close){
   Interiors.screen('<div id="prints"></div>','activity');
   KikuReader.mount(byId('prints'),{index,back,backText:back===close?'繼續逛':'回購物簿',flip:()=>sound('page')});
   dirty=true;
 }
 // Collection ownership comes from the same two masks already saved with
 // this playthrough. No global second inventory and no one-time migration.
 function collection(room=null,index=undefined,book=false){
   const inShop=room!==null;
   const back=inShop?book?()=>receipt(room):close:Interface.pause;
   if(inShop)Interiors.screen('<div id="prints"></div>','activity');
   else Interface.state('pause','<div id="prints"></div>');
   Cabinet.mount(byId('prints'),{back,index,legacy,daily:()=>game.daily,flip:()=>sound('page'),
     backText:book?'回購物簿':inShop?'繼續逛':'回選單'});
   sound('page');dirty=true;
 }
 function receipt(room,full=false){
   const d=game.daily;
   const items=Kiku.counters.slice(0,14).map((c,j)=>{
     const bit=1<<c.floor,got=(c.side?d.parcels:d.bags)&bit,old=!c.side&&(d.vintage&bit);
     const name=old?legacy[c.floor]:c.name;
     const text=V.level(c.floor)+' '+name+(old?' 舊藏':got?' 已購入':' 尚未買')+(got?'，翻看立體收藏':'，看'+c.name+'圖錄');
     return '<button type="button" data-item="'+j+'" class="'+(got?'owned':'')+'" aria-label="'+text+'">'+
       (old?'<span class="oldItem">舊藏</span>':KikuReader.thumb(j))+'<b>'+name+'</b></button>';
   }).join('');
   const seals=levels.map((l,j)=>'<b class="'+(d.floors&(1<<j)?'collected':'')+'">'+(j===7?'屋上':j+1+'階')+'</b>').join('');
   V.panel('菊元百貨店　／　現有 '+game.coins+' 錢',full?'集滿八枚遊覽印！':'阿泉的購物簿',
     '<div class="orderGrid">'+items+'</div><div class="floorChops">'+seals+'</div><p>'+
     (d.floors===255?'八枚集滿，每樣少一錢。':'逛七層和屋頂，集滿八印每樣少一錢。')+
     (d.vintage?'　舊藏保留原有效果。':shoes()?'　已穿上短筒鞋。':'　點已購品可看模型。')+'</p>',
     [ordinary,['openCabinet','收藏庫',()=>collection(room,undefined,true)],['readAlbum','全館圖錄',()=>album(room,14,()=>receipt(room))],['liftAgain','搭流籠',()=>lift(room),true]],'receipt');
   KikuReader.art(document.querySelector('.orderGrid'));
   for(const el of document.querySelectorAll('[data-item]'))el.onclick=()=>{
     const j=Number(el.dataset.item);
     if(CabinetItems.owned(d,CabinetItems.items[j]))collection(room,j,true);
     else album(room,j,()=>receipt(room));
   };
 }
 function counter(i,room,side=0){
   const index=i*2+side,meal=i===4,bit=1<<i,key=side?'parcels':'bags',d=game.daily;
   const till=()=>{
     const extras=[];
     if(side&&meal&&A.min()<1110)extras.push(['waitDusk','坐到 18:30',()=>V.waitTo(room,A.next(1110))]);
     if(side&&i===5)extras.push(['viewWatch','對時',()=>V.time(room)]);
     if(side&&i===3&&Routines.inside(room).includes('sumie'))extras.push(['askClerk','問澄江',()=>talk('sumie',room)]);
     const price=cost(index);
     return {bought:meal?d.ate===A.day():!!(d[key]&bit),vintage:!side&&(d.vintage&bit)?legacy[i]:null,
       balance:game.coins,discount:d.floors===255,ok:game.coins>=price,price,meal,extras};
   };
   const pay=()=>{
     const {price,ok,bought}=till();
     if(bought||!ok||!A.shop()||d!==game.daily||game.mode!=='interior'||Interiors.snapshot().room!==room)return false;
     game.coins-=price;d[key]|=bit;
     if(meal){hero.hp=hero.max;game.special=100;d.ate=A.day();}
     sound('coin');Story.save();return true;
   };
   Interiors.screen('<div id="prints"></div>','activity');
   Cabinet.mount(byId('prints'),{index,back:close,flip:()=>sound('page'),book:()=>receipt(room),legacy,daily:()=>game.daily,till,pay});
   sound('page');dirty=true;
 }
 function east(i,room){
   if(i===3&&game.daily.map===4){cloth();return;}
   if(i===3&&game.daily.map===3){lift(room);return;}
   counter(i,room,1);
 }
 function talk(k,room){
   if(!A.shop()){V.time(room);return;}
   const d=game.daily;
   if(k==='haruko'){School.listen();return;}
   if(k==='chiyo'&&room==='k1'&&d.map===2){sign();return;}
   if(k==='sumie'&&room==='k4'&&d.map===4){cloth();return;}
   const lines={
     murakami:'「這杯牛奶明明只裝到八分滿，怎麼能算一杯？……別把筷子收起來，老師今天不出題。」',
     chiyo:room==='k5'?'「噓，這一刻我是來吃飯的客人。我站了一上午，還是坐下來才覺得腳是自己的。」':
       d.map===6?'「你阿嬤？原來是文火的阿嬤呀。她來的時候，先跟我比了四根手指頭。」':
       d.map===3?'「四樓，手套上四個鈕。流籠一停，抬腳以前記得先看看地板。」':'「上へ参ります。往上囉！頭一回搭嗎？站我旁邊，看著鐵門就不暈了。上去再下來，兩趟都不用錢。」',
     sumie:room==='k5'?'「在大阪，午飯吃得快，一下就吃光了。到臺北才學會喝熱茶，等風從窗子那邊過來。」':
       d.map===6?'「今天我說『真合』，阿嬤聽懂了。她還替我把『合』下面的記音，改了兩筆。」':
       '「這一排布，客人摸到第三匹總要停一下。你也試試，這樣的手感，臺語怎麼說？」'
   };
   V.say(k,lines[k],Portraits.index[k].name,[ordinary,['takeLift','搭流籠',()=>lift(room),true]]);
 }
 function act(id,room){
   const i=levels.indexOf(room);
   if(id==='lift'){lift(room);return;}
   if(i===7){if(id==='west')Interiors.skyline();else School.listen();return;}
   if(id==='west')counter(i,room);else east(i,room);
 }
 return {goods,hint,lift,act,talk,shoes,album,collection};
})();
