'use strict';
// Optional conversations are tied to a particular moment, not a point counter.
// A later response can refer back to the player's own answer.
const Keepsakes=(()=>{
 const r=()=>game.road,b=()=>game.book;
 const later=()=>Saga.active()&&Saga.objective()[0]>=3;
 const earned=k=>b().errands[k]===3;
 // Earlier saves can already be past the tea ledger. Let the letter stand
 // on its own in those runs, without assigning a choice the player never made.
 function letter(){
   const saw=b().confideWithGui;
   let start='昨晚寫壞了六張信紙。第七張寫得最好看，我反倒不敢交了。';
   if(b().confide==='tell')start=saw?'在茶行，我替你拿書袋，還以為你手在抖。後來才發現是我在抖。你敢開口，我連封信都不敢交。':'阿綢說你紅著臉把帳攤開了。教教我好不好？我手裡這封信，三天了還沒交出去。';
   if(b().confide==='hide')start=saw?'你把那行帳折起來，我一看就懂了。你瞧，這封信我也折了好多回。':'阿綢說你把帳折起來了。我聽了還笑你。結果呢，這封信我也藏了三天。';
   return [start,'妳寫給誰的？','阿爸。我想跟雪枝先生念書，就每天下午一個時辰。','妳不是才學會寫兩個字？','你以為我每天跑去送你上學，真的只送到門口啊？'];
 }
 const story=[
  ['page','gui',()=>earned('gui'),'放學後的約定',
    ['課本看完，你得收我多少學費？','妳打算拿什麼來換？','我只剩兩樣值錢的。一雙會打繩結的手，還有一雙跑得比你快的腳。'],
    ['我教她念書，她教我把繩結打得牢。','我們約好放學後的第一件事，是再跑一場。'],
    [['教我打繩結','好。你把繩子拿過來。這次我慢一點，等你跟上。'],['陪我再跑一場','好呀！從石燈到公園，回頭等人的算輸。']]],
  ['exam','gui',()=>Bond.ready(),'第一堂課',
    null,'那天她學會了寫「泉」，我把「桂」練了整整一頁。'],
  ['letter','gui',()=>Bond.unlocked()&&(!!b().confide||Training.chapter()>=5),'沒交出去的信',
    letter,
    ['她說好親手遞信，我在旁邊替她削一車甘蔗。','阿桂把信放進錢袋。我答應在攤子陪她等回音。'],
    [['妳親手交，我替妳顧攤','那你先學會削甘蔗。上回削完，還沒我小指頭粗。'],['放進那個錢袋，我陪妳等','就壓在毛毛蟲底下。……又跟你學壞了，那明明是甘蔗。']]],
  ['answer','gui',()=>!!b().echoes.letter&&!!r().ending,'信的背面',
    ()=>[b().echoes.letter===1?'你走以後，我阿爸問我，你那一車甘蔗怎麼只賣了三根。':'他看見信了。把錢袋翻來翻去，問我是不是得再買個書袋。','然後呢？','他在信的背面算，少個人顧攤，一個月少賺多少。','……他說不行？','他最後寫了一句，「放學帶兩枝筆回來。也教阿爸寫自己的名。」'],
    '阿水伯算完少賺的錢，在紙背留了一句話。他也想學寫字。'],
  ['palm','uncle',()=>earned('gui'),'一雙手',
    ['阿桂昨晚把書放在膝上，還當我沒看見。','她怕耽誤了攤子。','你叫她安心念。阿伯這雙手，一個人也頂得住。'],
    '阿伯願意自己守攤，讓阿桂留點時間念書。'],
  ['ride','wang',()=>earned('wang')&&later(),'回家的車聲',
    ()=>r().branch==='protect'?['昨晚你擋在我前頭，我第一個想到的是我娘。','她要是等不到車聲，一定會出來找。','是啊。我只教過她聽我的車。下回，也教她聽你的腳步。']:['手上的腫消了。你一直瞧，倒叫我不好意思。','那天我去追車，沒能趕回來。','我也看過那本帳。裡頭好些人，都是靠這雙手才有飯吃。'],
    '我們坐在車轅上，談起公園那一晚。'],
  ['chalk','master',()=>r().tech&&!r().press,'磚縫裡的粉筆灰',
    ['石頭把回瀾腿教給你了？','他說我退那半步，跟師父一模一樣。','你小時候站不住，我用粉筆在這裡畫線。下了雨，你自己拿炭補過。'],
    '師父還記得我拿炭筆補的那條線。'],
  ['homework','hand',()=>r().tech&&earned('hand'),'留半步',
    ['師父說那一腿不許外傳。你知道我為什麼還教你嗎？','怕我再輸給別人？','怕哪天師父再問，這門功夫還有誰記得，我只說得出自己的名字。'],
    '師兄想把拳傳下去，哪怕有人不肯。'],
  ['byline','silk',()=>!!r().press&&earned('silk'),'名字旁邊',
    ()=>r().press==='names'?['報樣印好了。你瞧，我的名字後頭還有一整排人。','我記得妳第一次看自己名字印出來的樣子。','那回是怕別人拿錯飯盒。這回，是怕人家不知道我們也做過工。']:['你替我們把那一欄留白了。','妳會不會怪我？','我自己寫了一份，放在茶簍底下。要叫人看那一天，由我自己拿出來。'],
    '我們再一次說起，把名字印在紙上是什麼滋味。'],
  ['hat','pen',()=>!!r().press&&earned('pen'),'漏掉的人',
    ['你可還記得那張公園的速寫？畫到紙邊那雙木屐。','有人掉了帽子。','我這回沒漏掉站在人群最後頭的人。你幫我看一遍，還少了誰？'],
    '陳筆讓我替他讀了一遍稿子。'],
  ['empty','boat',()=>later()&&earned('boat'),'船上的位子',
    ['上回你來送碗那天，阿福把我那邊的船板也釘牢了。','阿婆也要出船？','當年一把篙、一個人，可是我先教他站的。'],
    '原來阿婆才是教阿福撐篙的人。'],
  ['pole','ferry',()=>later()&&earned('boat'),'水面之下',
    ['來，接著。握上面一點。','篙子在動！','是河底的石子。記住這一下。水再深，只要手上還聽得見，就找得到岸。'],
    '我第一次從竹篙上，聽見了河底的石子。'],
  ['box','picker',()=>!!(r().bonds&1),'竹簍裡的帳',
    ['我把那本簿子縫牢了。針腳朝裡，看不出來。','妳不怕？','怕。可今天揀一斤茶，明天就該有一斤的錢。這個我算得清。'],
    '阿滿怕得手心出汗，還是把簿子縫好了。'],
  ['grain','apprentice',()=>!!(r().bonds&2),'木頭也有脾氣',
    ['刻印的料不能只挑紋路好看的。','那還要看什麼？','看它吃不吃水。你肯聽，我就把師父教的都講給你。'],
    '他把印材浸了水，教我看木頭的紋理。'],
  ['mark','seal',()=>!!(r().clues&4),'白鷺的腳',
    ['這顆刻壞的，你拿去。','咦，鳥腳底下空了一塊。','水旺還沒說要加石頭以前，我以為這隻鳥是要飛的。原來他是要回家。'],
    '在印舖看見了第一隻還沒落腳的白鷺。'],
  ['bench','ice',()=>earned('wang'),'挪開冰桶之後',
    ['兩個阿娘一見面，從早講到暗。','喇叭那麼大聲，聽得清楚嗎？','哪有人在聽喇叭！現在我每天得搬兩張椅子。'],
    '阿坤現在每天都搬兩張椅子出來。'],
  ['count','runner',()=>later(),'車班的規矩',
    ['從前沒這本簿子，我拿石頭排。來一輛，就擺一顆。','那不是誰都能往前挪？','石頭排在地上，人人看得見。簿子拿在我手上，反倒只剩我看得見。'],
    '管事把從前排車用的小石子翻給我看。'],
  ['dust','monk',()=>b().paid.includes('hall'),'月臺上的沙',
    ['你上回說，拿照片就能知道屋簷有多高。','我比的是兩層屋簷。','可這些腳印，照片上看不見。你又跑了好遠的路吧？'],
    '師父指著沙印，問我這幾天走了多遠。'],
  ['steam','spring',()=>b().paid.includes('bag'),'兩邊的石燈',
    ['水旺跟雪枝總算碰到面了。','以後我叫他們約在妳這兒。','兩個人都來問路，兩個人都買了碗杏仁茶。說起來，還欠你一碗。'],
    '阿春婆說，以後碰頭都約在她的點心攤。'],
  ['tigerstep','river',()=>b().paid.includes('bell'),'下一步',
    ['我聽了半天，沒聽見你的腳步。','那就是我練成了？','是我耳背啦。來，再繞一圈，這次換你聽我。'],
    '繞過鐘樓，我們交換了練步子的訣竅。'],
  ['old','rice',()=>b().paid.includes('album'),'相紙之外',
    ['三張都收齊，還少一張。','還有哪個角度？','少一張你們站在廟前的。哪天有空，換我替你照。'],
    '許掌櫃說下回該把我們也收進相簿。']
 ];
 const restore=data=>Object.fromEntries(story.filter(([key,,,,,choices])=>data?.[key]===1||choices&&data?.[key]===2).map(([key])=>[key,data[key]]));
 const memories=k=>story.filter(([key,who])=>who===k&&b().echoes[key]).map(([key,,,,,text])=>{
   if(key==='exam'&&!b().outing)return '她把「泉」字寫得比我還好看。';
   return Array.isArray(text)?text[b().echoes[key]-1]:text;
 });
 const next=k=>story.find(([key,who,ready])=>who===k&&!b().echoes[key]&&ready());
 function speak(k,a){
   const s=next(k);if(!s)return false;
   if(s[0]==='exam')return Bond.date();
   const [key,,,title,script,,choices]=s;
   const theme=k==='gui'||k==='silk'?k:'';
   const lines=typeof script==='function'?script():script;
   const save=n=>{
     b().echoes[key]=n;game.speakingTo=null;People.note(a);Story.save();
     notice(key==='page'?Bond.text():'人物簿添了一段回憶　・　'+title,4);sound('pick');
   };
   game.speakingTo=a;
   Interface.dialog(lines.map((l,i)=>[i%2?hero:a,l]),()=>{
     if(!choices){save(1);return;}
     Interface.state('favour','<section class="paper smallbox errandChoice" role="dialog" aria-label="'+title+'"><small>阿泉　／　'+title+'</small><h2>'+(key==='letter'?'這封信，怎麼交？':'那麼，說好了。')+'</h2><p>'+(key==='letter'?'信紙被她折成了細細一條，剛好放得進掌心。':'她把手往我面前一伸，等我和她勾小指。')+'</p><footer>'+choices.map(([choice],i)=>'<button type="button" data-pact="'+i+'" '+(i?'':'data-primary')+'>'+choice+'</button>').join('')+'</footer></section>',theme);
     for(const el of byId('layer').querySelectorAll('[data-pact]'))el.onclick=()=>{
       const n=Number(el.dataset.pact);
       Interface.dialog([[hero,choices[n][0]+'。'],[a,choices[n][1]]],()=>save(n+1),'一言為定',title,theme);
     };
   },choices?'跟她約定':'記在心上',title,theme);
   return true;
 }
 return {restore,memories,next,speak};
})();
