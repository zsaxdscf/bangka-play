'use strict';
// A conversation unlocks a favour. Every favour has one person to visit and a
// return conversation. Rewards are derived from unique, finished stories.
const Errands=(()=>{
 const work=[
  ['gui','uncle','一小截綠線',
   ['阿泉，幫我個忙，先說好，可別笑喔。','我哪次笑過妳？……好啦，我不笑。','我阿爸在穿針，從中午穿到現在。你幫他一把。就說你路過，別提我。'],
   ['來得正好，穿過去……這丫頭又派你來了？','我路過。阿伯，這書袋怎麼還在？','她以前老愛背著，送你上學，再自己背回來。你把背帶縫好，替我還她。'],
   ['我以為他早就拿去擦桌子了。','我把背帶放長了兩寸。不曉得夠不夠。','剛好。……阿泉，明天我還能去送你上學嗎？這次，你借我一本書放裡頭。'],
   '阿桂背起我們補好的書袋，向我借了第一本課本。','你借我的那頁，角上畫著一顆腫得老大的拳頭。原來你上課也不乖。'],
  ['wang','ice','一張靠前的椅子',
   ['我娘聽人家說公園裡有人唱歌，包袱都收好了。','聽歌要帶什麼包袱？','她帶了自己的小板凳！我那台車可放不下。你去問問阿坤，能不能給她留個位？'],
   ['替你娘……喔，水旺他娘。讓她跟我娘坐啊。','擋著車道，水旺要怎麼把車拉進來？','那你幫個手。咱倆把冰桶挪開，兩張凳子都擺在樹底下。'],
   ['我娘連板凳都綁在車上了，繩子還打了死結。','快拆，阿坤那兒已經兩張了。再搬一張去，可以開桌打牌啦。','你來幫我拉這一頭。腳讓開，對，像剛才挪冰桶那樣，斜斜跨過去。'],
   '我和阿坤替水旺的母親留了位子。','從前我一下工就跑回家。現在她比我還晚回去。'],
  ['silk','pen','寫自己的名字',
   ['阿泉，你家裡有舊報紙嗎？有個字，我找好幾天了。','哪個字？','我的綢。你要是去城裡，能不能請陳筆替我找找？連那個阿字也要。'],
   ['找「阿綢」？哪家大戶的千金？','茶行裡的。她只說要這兩個字。','這兒有疊沒用的報樣。你挑給我，別挑了碗稠粥回去喔。'],
   ['原來我的名字排出來，跟掌櫃的一樣大。','妳想貼在哪？','飯盒上。那幾個老是拿錯我的。明天再吃掉我的滷蛋，我就連盒帶人一起秤。'],
   '我們替阿綢在廢報樣上拼出她的名字。','盒蓋一合，兩個字剛好在正中央。你看，多好看。'],
  ['hand','apprentice','練拳的木凳',
   ['幫我把這張木凳搬出去。我手一鬆，那群小的又要爬上來。','這隻腳怎麼短了半寸？','我站上去就散了。還好先踩的是我。找學徒討塊木頭補一補，別讓師父看見我摔的樣子。'],
   ['你師兄又摔了？','……你怎麼知道？','他每次摔完都叫人來修凳子。來，扶好，這一回你自己敲。'],
   ['我先踩。你離我遠點，免得我摔到你身上。','師兄，別光顧著看腳，腰挺起來。','你倒教起我來了？手拿來。站穩了，我教你怎麼把一拳穩穩接住。'],
   '我送回木楔，師兄搶著第一個踩上修好的凳子。','今天小師弟一口氣走完了，沒摔。你也上來試兩步？'],
  ['boat','ferry','缺口的茶碗',
   ['阿福的茶又擱涼了。看他站在岸邊，一步也不肯過來。','我替妳端過去。','這一面有個缺口，朝外端，免得割了他的嘴。'],
   ['這碗怎麼還留著？頭一年買船，窮得連碗都要共一隻。','阿婆叫我斟滿一點，還特地提醒我那個缺口。','你慢慢倒。替我跟她講，今仔日我洗碗。'],
   ['他說什麼？你再講一遍。','他說，今仔日他洗碗。','幾十年了，等的就是這一句。阿泉，這碗茶你也喝。'],
   '我替阿婆送了一碗茶，換來阿福一句洗碗的承諾。','阿福洗的碗排得一板一眼，跟綁船一樣仔細。'],
  ['pen','painter','紙角的速寫',
   ['我寫過好幾回新公園。編輯說，怎麼每回樹下都空空的？','把人也寫進去呢？','你去問問寫生的女學生，人在動的時候，先畫哪裡？'],
   ['先畫腳。看，這頂帽子一飛，四隻腳一起追。','我能抄一份給陳筆嗎？','好呀。風也把我的稿子吹亂了。你先替我排一排。'],
   ['一雙木屐，一雙布鞋……這兩個人是在跳舞？','他們在追一頂被風吹走的帽子。','好，今天就從這頂帽子寫起。'],
   '我們幫陳筆找到一個寫街頭小事的開頭。','今天稿子裡有你一雙鞋。別怕，我沒把破洞寫進去。']
 ];
 const actions={gui:'縫書袋',wang:'挪凳子',silk:'排字',hand:'修木凳',boat:'斟茶',pen:'排速寫'};
 const entries=()=>game.book.errands;
 const job=k=>work.find(w=>w[0]===k);
 const status=k=>entries()[k]||0;
 const restore=data=>Object.fromEntries(work.map(([k])=>[k,[1,2,3].includes(data?.[k])?data[k]:0]));
 const total=()=>work.filter(([k])=>status(k)===3).length;
 const delivery=k=>work.find(([giver,dest])=>dest===k&&status(giver)===1);
 const pending=k=>!!delivery(k)||status(k)===2;
 const memories=k=>work.filter(([g,d])=>status(g)===3&&(k===g||k===d)).map(w=>w[6]);
 const eligible=k=>{
   if(Morning.active()||game.battle||!job(k)||status(k))return false;
   if(k==='gui')return game.phase===7;
   if(k==='wang')return game.phase>0&&game.phase<8;
   return game.phase===7&&Saga.active();
 };
 function task(k){
   const w=job(k),n=status(k);
   if(!w||n===0||n===3)return null;
   const target=n===1?w[1]:k,p=Portraits.index[target];
   return {target,hint:w[2]+'　／　'+(n===1?Saga.names[p.zone]+'找'+p.name+actions[k]:'回去找'+p.name+'說說結果')};
 }
 const hint=k=>Keepsakes.next(k)?'想和你聊聊「'+Keepsakes.next(k)[3]+'」。':eligible(k)?game.book.chats.includes(k)?'有件小事想託你。':'多聊兩句，聽聽近況。':status(k)===3?'幫過的忙，對方還記得。':'再聊聊，也許有新鮮事。';
 const colour={
   gui:['你還記得我小時候不肯跟你跑步嗎？','怕輸給我？','你跑輸要哭，我還得分你半根甘蔗。麻煩得很。'],
   wang:['我娘坐我的車，從來只肯坐最邊上。','怕壓壞你這寶貝車？','她說留半個位子給我。她總當我還小。'],
   uncle:['今天削甘蔗的是左手。','我還跟師父說是右手。','右手讓阿桂貼了藥。師父也真是，這麼遠還看得出來。'],
   master:['阿泉，今天聽清楚幾種聲音？','車輪、削甘蔗的刀，還有阿桂在喊我。','還少一個。你剛才一路跑來，自己喘成什麼樣子？'],
   silk:['我和阿滿比過，看誰一把挑出的梗最多。','誰贏？','笑得手一直抖。那天的工錢，兩個人都少了。'],
   hand:['你這雙鞋，還沒換？','師兄當年也穿過這種。','我那是省錢。你鞋底有洞，別拿我當藉口。'],
   pen:['名字裡有個筆，人人就找我寫信。','你不喜歡？','情書最難。寫得好，人家下次就不來了。'],
   ice:['我娘一聽孩子唱歌，手指頭就跟著打拍子。','你也會唱嗎？','我只會刨冰。你聽這個節拍，跟她一模一樣。'],
   boat:['阿福說我茶泡得太濃。','那他怎麼一天要喝三碗？','那就得去問他了。'],
   ferry:['你要我帶你過河？','想學你這一手撐篙。','那先學站著不動。船在走，腳底得聽水聲。'],
   seal:['刻壞一筆怎麼辦？這話人人來問。','換顆印石？','磨平了重來。我這手功夫，就是這麼磨出來的。'],
   picker:['阿綢揀茶比我快，我打繩結比她快。','合起來就什麼也不怕。','你來試試。一整簍茶不能讓一片葉掉出去。'],
   apprentice:['我師父叫我削了十天的木釘。','沒教你做大件的？','今天我才看出來，我做的木釘，正用在大門上。']
 };
 function returnVisit(k){
   const r=game.road,b=game.book;
   if(k==='gui'){
     if(b.echoes.answer)return ['阿爸學會寫「水」了。今天攤子每一個紙袋上都有一個。','阿水伯寫得怎麼樣？','比你強。他到現在都還沒把「桂」寫錯過。'];
     if(b.echoes.letter)return [b.echoes.letter===1?'那把削甘蔗的刀我磨好了，留給你。':'阿爸剛摸了一下錢袋。我連大氣都沒敢喘。','要我陪妳嗎？','陪我走一小段就好。長一點也可以。'];
     if(b.outing==='knot')return ['別動。你書袋上這個結……','我知道，鬆了。','沒鬆。我只是想看看，那天我教你的，你是不是真記住了。'];
     if(b.outing==='late')return ['明天還跑不跑？','我得先瞧瞧妳書袋裡裝了幾本。','這次只有一本。最厚的那本。'];
     if(b.outing==='win')return ['我想好下回比什麼了。','再跑一趟？','比誰先把字寫好。你那個「桂」字，怎麼右邊老少一橫？'];
     if(b.echoes.page)return [b.echoes.page===2?'先說好，明天不許穿木屐跟我跑。':'你去辦你的事，明早我還在這裡等你。','我要是忘了呢？','我有你家的鑰匙嗎？沒有嘛。我就去敲窗。'];
   }
   if(k==='wang'&&r.branch==='chase')return ['別盯著我這隻手啦。','還疼嗎？','今天我娘伸手扶我上車。我上回讓她扶，是六歲的時候吧。'];
   if(k==='wang'&&r.branch==='protect')return ['上車啊，我替你省點腳力。','我身上沒帶車錢。','那天替我攔棍子，也沒見你先問我收錢。'];
   if(k==='silk'&&b.confide)return [b.confide==='tell'?'你跟我說實話的那天，我差點笑出來。':'你折起來那頁，我自己攤開看了。','妳生氣嗎？','氣啊。尤其想到，你們拳館那麼多人，竟沒一個會補鞋的。腳伸過來。'];
   if(k==='pen'&&r.press)return [r.press==='names'?'阿綢來了三回，說名字要再大一點。':'報上沒登名字，人家反倒一直來問。','你怎麼回他們？','我說我是來送報的。你看我手上這一大疊，可沒騙他。'];
   if(k==='hand'&&r.tech)return ['剛才那一腿，落腳時響了一下。','隔這麼遠都聽得到？','聽不到啦。我腳趾給你踩著了。'];
   if(k==='boat'&&r.ending)return ['阿福說，明早他還要出船。','那妳呢？','我比他早一班。'];
 }
 const after=k=>colour[k]?.[0]||Portraits.index[k]?.quote;
 const tune=k=>k==='gui'||k==='silk'?k:'';
 function converse(k,a){
   const speak=(lines,done=()=>{},end='告辭',title='街坊閒談')=>{
     game.speakingTo=a;
     Interface.dialog(lines.map((line,i)=>[i%2?hero:a,line]),()=>{
       game.speakingTo=null;People.note(a);done();
     },end,title,title==='街坊閒談'?'':tune(k));
   };
   const w=delivery(k);
   if(w){
     speak(w[4],()=>Handwork.play(w[0],()=>{
        if(status(w[0])!==1)return;
        entries()[w[0]]=2;Story.save();sound('pick');Book.open('people',w[0]);
      },()=>Book.open('people',w[0])),actions[w[0]],w[2]);return;
   }
   const mine=job(k);
   if(status(k)===2){
     speak(mine[5],()=>{entries()[k]=3;game.coins+=4;const gained=Training.refresh();Story.save();sound('win');announce(gained.length?'學會　'+gained.join('、'):'交情加深');notice((k==='gui'?'再找阿桂約好放學的事':mine[2])+'　悟性 +1　錢 +4',4.2);},'記下這段交情',mine[2]);return;
   }
   if(status(k)===1){
     speak([['記住啦，路過。千萬別說是我派你去的。','問阿坤。就說要坐兩位阿娘，樹底下最好。','阿綢，絲線那個綢。拜託陳筆別拿錯字。','那張木凳先別坐，等學徒把木楔敲進去。','阿福在船邊等。茶碗那個缺口，別忘了朝外。','寫生的姑娘就在新公園。她談起畫來，手也會跟著動。'][work.indexOf(mine)]],()=>Book.open('people',k),'翻閱人物簿',mine[2]);return;
   }
   if(status(k)===3){speak(returnVisit(k)||[mine[7]],()=>{},'下回再聊',mine[2]);return;}
   if(game.book.chats.includes(k)&&eligible(k)){offer(k,a);return;}
   if(Smalltalk.has(k)){
     speak(Smalltalk.get(k),()=>Smalltalk.visit(k),'下回再聊');return;
   }
   const lines=colour[k]||[Portraits.index[k].quote];
   speak(lines,()=>{if(eligible(k))offer(k,a);},eligible(k)?'再聊兩句':'下次再聊');
 }
 function offer(k,a){
   const w=job(k),p=Portraits.index[w[1]];
   Interface.state('favour','<section class="paper smallbox errandChoice" role="dialog" aria-label="街坊託付"><small>'+a.name+'　／　街坊託付</small><h2>'+w[2]+'</h2><p>「'+w[3][0]+'」</p><p class="errandHint">去'+Saga.names[p.zone]+'找'+p.name+'　／　悟性 +1　錢 +4</p><footer><button type="button" id="deferFavour">改天再來</button><button type="button" data-primary id="acceptFavour">答應幫忙</button></footer></section>',tune(k));
   byId('deferFavour').onclick=()=>{Interface.close();notice('想接下託付時，在街圖的人物簿找'+a.name+'。',3.6);};
   byId('acceptFavour').onclick=()=>{
     game.speakingTo=a;
     Interface.dialog([[hero,w[3][1]],[a,w[3][2]]],()=>{
       game.speakingTo=null;entries()[k]=1;Story.save();sound('pick');Book.open('people',k);
     },'記下託付',w[2],tune(k));
   };
 }
 function board(){
    const extra=[['picker','秤清茶葉','補記工錢'],['apprentice','一方木印','拓出證據'],['boat','三班船錢','補足船錢']];
    const rows=work.map(w=>[w[0],w[2],actions[w[0]]]).concat(extra);
    const cards=rows.map(([k,title,op],i)=>{
      const p=Portraits.index[k],witness=i>=6,complete=witness?!!(game.road.bonds&(1<<(i-6))):status(k)===3;
      const open=!Morning.active()&&(witness?Saga.active():status(k)||eligible(k));
      const mark=complete?'辦妥':!open?(k==='wang'&&!game.phase?'第一戰後':k==='gui'||k==='wang'?'第一回後':'第二回起'):witness?op:status(k)===2?'回報':status(k)===1?op:'去聊聊';
      return '<button type="button" data-aid="'+i+'" '+(open&&Guide.safe()?'':'disabled')+' class="'+(complete?'aided':'')+'"><small>'+Saga.names[p.zone]+'　'+p.name+'</small><b>'+title+'</b><i>'+mark+'</i></button>';
    }).join('');
    Interface.state('aid','<section class="folio taskList" role="dialog" aria-label="街坊的託付"><header><h2>各地託付</h2><p>前六件交朋友，末三件為白鷺案找證人。</p></header><div>'+cards+'</div><footer><span>'+(Guide.safe()?'找街坊聊聊，對方有難處才會拜託你。':'等交手結束再出發。')+'</span><button type="button" class="leafBtn" id="aidClose" data-primary>回委託</button></footer></section>');
    byId('aidClose').onclick=()=>Book.open('jobs');
    for(const el of byId('layer').querySelectorAll('[data-aid]'))el.onclick=()=>{
      const i=+el.dataset.aid,k=rows[i][0];
      if(i>=6){witness(k);return;}
      if(k==='gui'&&status(k)===3){Book.open('people','gui');return;}
      People.find(task(k)?.target||k);
    };
 }
 function witness(k){
   if(!Saga.active()||!Guide.safe()||game.race)return;
   Interface.close();const z=Portraits.index[k].zone;
   if(game.zone!==z&&!Story.changeZone(z,true))return;
   Saga.walkTo(World.person(k));
 }
 const hasWork=()=>work.some(([k])=>status(k)===1||status(k)===2);
 const hasStory=k=>!!colour[k]||!!job(k)||Smalltalk.has(k)||pending(k);
 return {board,witness,restore,total,hasWork,hasStory,memories,pending,task,hint,after,converse};
})();
