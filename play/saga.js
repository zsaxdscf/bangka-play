'use strict';
// A case lives inside an existing run. The four witnesses can be visited in
// any order. Save node names, never function references or combat objects.
const Saga=(()=>{
 const chapters=['','甘蔗錢','七點一刻的白鷺','臺北拳門','城內風雲','師徒決裂','艋舺拳路'];
 const nums='〇一二三四五六';
 const names=['艋舺','大稻埕','大龍峒','總督府','新公園','臺北橋','北二中','菊元百貨'];
 const leads=[
  ['cane','甘蔗攤','阿水伯翻出水旺親自蓋過的舊車單。白鷺腳下有一塊石頭。'],
  ['silk','茶行收條','阿綢看見掌櫃在新聞第一句時交錢。'],
  ['seal','白鷺印樣','真印一腳踏石，假印腳下有三道水波。'],
  ['pen','節目單','三處同步收聽，下午口琴後緊接新聞。'],
  ['ice','公園之約','阿坤也在換節目時付款，七點一刻再訂車。']
 ];
 // Chapter, district, local, short objective, notebook
 const nodes={
  idle:[1,0,null,'白鷺案與車輪戰','師父翻出水旺的領款收條。接下白鷺案，去向水旺求證。'],
  water:[2,0,'wang','石燈下找水旺','梁師父託我去問水旺，接送阿添的車錢，他究竟拿到沒有。'],
  cane:[2,0,'cane','問阿水伯','回甘蔗攤問阿水伯，找一張水旺親手蓋印的舊車單。'],
  trail:[2,1,'silk','找四處線索','茶行、印舖、總督府和新公園各有一條線索，先去哪裡都行。'],
  meet:[2,4,'runner','樹下會合','每天傍晚，假車伕都在新公園攬客。去放送亭會合。'],
  stand:[2,4,null,'護住水旺','假車伕要動手了。把一個打手掃倒，再扛起來砸向另一人。'],
  chase:[2,4,null,'攔截帳房','帳房往後門逃。追上他，攔住護衛。'],
  back:[3,0,'wang','回去看水旺','回龍山寺石燈籠下，問水旺那一頁帳的來歷。'],
  ferry:[3,5,'ferry','找艄公阿福','振興社在橋頭催繳船契。阿福伯的渡船，怎麼也上了那半張帳？'],
  dock:[3,5,null,'解圍救工友','長篙手守著橋頭，從側面繞過篙尖，救出搬運工。'],
  school:[3,2,'hand','拜訪石頭師兄','碼頭打手使出了拳館的手路。去保安宮前問個明白。'],
  spar:[3,2,null,'同門切磋','試接師兄的回身掃腿。單獨交手，注意他的收招空隙。'],
  press:[4,3,'pen','找陳筆查帳','手裡的紙殘缺不全。去總督府外找陳筆，他手上有舊報。'],
  wages:[4,1,'silk','和阿綢核工錢','帶帳頁回茶行。讓靠這雙手吃飯的人自己對一遍帳。'],
  tea:[4,1,null,'守住工錢簿','振興社來搶茶簿。先處理貼身快拳，再對付鐵肩。'],
  print:[4,3,'pen','決定怎麼刊登','將兩本帳帶回城內。由誰署名，交給你們決定。'],
  master:[5,0,'master','回廟埕見師父','振興社的印信，竟是梁師父用了十幾年的私章。回去問他。'],
  union:[5,5,'boat','去橋頭找阿婆','明早有人要按手印交出車牌。帶船家和工友一起回廟口。'],
  gate:[6,0,null,'廟口守住證人','街坊到齊了，別讓虎鬚陳趕散他們。曾幫過的人會來接應。'],
  duel:[6,0,null,'與師父對拳','梁師父要與你單獨過招。看清他落腳，再閃開回身一腿。'],
  judge:[6,0,'master','決定振興社去留','工錢已經討回。印章留在阿泉手裡，等他做最後的決定。'],
  ended:[6,0,null,'江湖後話','回訪各處的老朋友。可重看最後抉擇，或參加廟埕車輪戰。']
 };
 const endings=['','臺北霸主','俠義之路','浪子天涯'];
 const fights=['stand','chase','dock','spar','tea','gate','duel'];
 const cartEnd=19.622;
 const hints=['向阿水伯問車錢','幫阿綢揀茶','查白鷺印','找陳筆讀節目單','問賣冰的阿坤'];
 const bondNames=['阿滿的茶簍','木工學徒的眼力','三班船錢'];
 const r=()=>game.road;
 const step=()=>r()?.step||'idle';
 const active=()=>game.phase===7&&step()!=='idle'&&!Morning.active();
 const trailAt=i=>i>=1&&i<=4&&!(r().clues&(1<<i));
 const has=n=>!!(r().clues&(1<<n));
 const places=()=>[0,1,2,3,4].filter(has);
 const known=()=>[0,1,2].filter(n=>r().bonds&(1<<n));
 const count=()=>known().length;
 const insight=()=>r()?Math.max(0,places().length-1)+count():0;
 const heading=()=>active()?'第'+nums[nodes[step()][0]]+'回　'+chapters[nodes[step()][0]]:'第一回　甘蔗錢';
 const early=()=>['idle','water','cane','trail','meet','stand','chase','back'].includes(step());
 const date=()=>Almanac.date()+'　'+Almanac.period()+' '+Almanac.show(Almanac.now());
 function caption(save){
   const v=save?.step;
   if(!Object.hasOwn(nodes,v)||v==='idle')return '';
   if(v==='chase'&&save.chasing===true)return '第二回・繼續追車';
   return v==='ended'?'結局・'+(endings[save.ending]||'後話'):'第'+nums[nodes[v][0]]+'回・'+nodes[v][3];
 }
 function lighting(){Almanac.light();}
 function restore(data){
   const s=Object.hasOwn(nodes,data?.step)?data.step:'idle';
   const spots={};
   for(let i=0;i<names.length;i++){
     const q=data?.spots?.[i];
     if(Array.isArray(q)&&q.length===2&&q.every(Number.isFinite))spots[i]=q.slice();
   }
   game.road={step:s,spots,clues:(data?.clues|0)&31,seen:(data?.seen|1)&255,bonds:(data?.bonds|0)&7,
     branch:['protect','chase'].includes(data?.branch)?data.branch:'',press:['names','blank'].includes(data?.press)?data.press:'',
     ending:[1,2,3].includes(data?.ending)?data.ending:0,ends:(data?.ends|0)&7,tech:!!data?.tech,
     race:!!data?.race,selected:0};
   // Older saves only had the outcome. An explicit marker distinguishes
   // an interrupted countdown from a finished run, including a timeout.
   if(s==='chase'&&data?.chasing===true&&!r().race)r().chasing=true;
   if(s==='trail'&&places().length===5)r().step='meet';
   game.speakingTo=null;game.race=null;lighting();
 }
 function snapshot(){
   const {selected,...save}=r();return {...save,spots:{...save.spots}};
 }
 function enterZone(id){
   r().seen|=(1<<id);r().selected=0;
   lighting();
 }
 function node(){
   if(step()==='trail'){
     const i=[game.zone,r().selected,1,2,3,4].find(trailAt);
     if(i)return [2,i,leads[i][0],hints[i],nodes.trail[4]];
   }
   if(r().chasing&&!game.race)return [2,4,null,'繼續追車','點上方任務，從新公園後門重新起跑。'];
   return nodes[step()];
 }
 function objective(){
   if(Morning.active())return Morning.objective();
   if(!active())return [1,0,null,game.phase===7?'接下白鷺案':'回廟口',game.phase===7?nodes.idle[4]:'回艋舺接續「甘蔗錢」。也可直玩第二回，另存進度。'];
   return node();
 }
 function current(){
   if(game.race?.date)return {area:'放學後的約定',seal:'約',task:'跑到公園　'+Math.ceil(game.race.left)+' 秒',goal:game.race.target};
   if(game.race)return {area:'新公園・後門',seal:'追',task:'追車　'+Math.ceil(game.race.left)+' 秒',goal:game.race.target};
   const [ch,i,key,label]=node();
   if(step()==='ended')return {area:endings[r().ending]||'江湖後話',seal:'終',task:'後話與車輪戰',goal:null};
   if(game.battle)return {area:names[i],seal:nums[ch],task:label,goal:null};
   const here=i===game.zone,goal=here&&key?World.person(key):null;
   return {area:names[i]+(step()==='trail'?'　線索 '+places().length+'/5':'・第'+nums[ch]+'回'),seal:nums[ch],
      task:here?label:'前往'+names[i],goal};
 }
 function go(s){
   Almanac.beat(s);
   r().step=s;r().selected=0;Training.refresh();game.speakingTo=null;lighting();Routines.sync();World.cast();Story.save();
 }
 function begin(){
   if(Morning.active()){Interface.close();Morning.guide();return;}
   if(game.phase!==7||game.battle)return;
   Interface.close();
   if(step()==='idle'){
     if(game.zone)Story.changeZone(0,true);
     Story.explore();
     // Keep the end-of-chapter save until the player has heard the request.
     Morning.commission(()=>{go('water');guide();});return;
   }
   guide();
 }
 function locals(){
   if(game.battle||game.race)return [];
   if(game.zone)return Object.values(World.npcs()).filter(a=>a.local&&!a.offDuty).concat(Routines.guests());
   const visitors=Routines.guests();
   if(Morning.active())return [...Morning.locals(),...visitors];
   if(!active())return visitors;
   const f=World.npcs();
   return [...visitors,f.wang,f.clerk,f.friend,f.snow,...(['ended','duel'].includes(step())?[]:[f.master]),...(step()==='cane'?[f.cane]:[])];
 }
 function isLocal(a){return locals().includes(a);}
 function nearby(){
   if(game.race)return null;
   if(active()&&!game.battle){
     const goal=current().goal;
     if(goal&&dist(hero,goal)<2.08)return {kind:'local',o:goal,text:'談'};
   }
   if(game.zone||active()||Morning.active()||Routines.guests().length){
     const close=locals().filter(a=>dist(hero,a)<1.89).sort((a,b)=>dist(hero,a)-dist(hero,b))[0];
     if(close)return {kind:'local',o:close,text:'談'};
   }
   if((game.zone&&Math.abs(hero.x)>21.53)||(!game.zone&&Math.abs(hero.x)>30.52&&hero.z>28.18))
     return {kind:'exit',text:'行'};
   return null;
 }
 function walkTo(a){
   if(!a||game.battle||!hero.hp)return;
   if(a.offDuty&&Routines.listed(a.local)){Daybook.find(a.local);return;}
   if(game.mode!=='play')Interface.close();
   if(dist(hero,a)<1.976)Story.interact({kind:'local',o:a});
   else Story.walk(a,'meet');
 }
 function guide(){
   if(game.battle||game.mode!=='play')return;
   if(game.race){
     // Walk to the end of the lane. The cart moves past its current
     // coordinates while the player is still on the way there.
     const {date,target}=game.race;
     Story.walk(date?target:{x:cartEnd,z:target.z},'ground');return;
   }
   if(step()==='ended'){Evidence.after();return;}
   const [,id,,task]=node();
   if(id!==game.zone){City.open(id);return;}
   if(fights.includes(step())){fight();return;}
   const a=current().goal;
   if(a)walkTo(a);else notice(task);
 }
 // Only the three recollections share the broadcast. Repeating the deduction stays quiet.
 function sayLines(a,lines,done=()=>{},end='收起',radioLine=-1){
   game.speakingTo=a;
   const cast={泉:hero,桂:partner,旺:World.person('wang')||{name:'水旺',kind:'wang'},綢:{name:'阿綢',kind:'silk'},梁:{name:'梁師父',kind:'master'},筆:{name:'陳筆',kind:'pen'}};
   const parts=lines.map((line,i)=>[cast[line[0]]||a,line.slice(1),i===radioLine?'radio':null]);
   Interface.dialog(parts,()=>{game.speakingTo=null;done();},end,heading(),parts.some(([speaker])=>speaker.kind==='silk')?'silk':'');
 }
 function clue(i){
   if(!has(i)){r().clues|=1<<i;game.coins+=i===1?6:0;sound('pick');}
   go(places().length===5?'meet':'trail');
   const text=leads[i][1]+'　'+places().length+' / 5';
   announce(text);notice(places().length===5?'晚場快開始了，去新公園會合':'線索已收好。點上方任務看下一站',3);
 }
 function trail(a,key){
   if(key==='silk'){
    sayLines(a,['客你把腳挪一挪。','泉啊？','客你踩著的那簍茶，夠我跟妹妹吃兩頓。要問車錢？先幫我揀完，船可不等人。'],()=>{
     Evidence.tea(()=>sayLines(a,['客哎喲，拳頭這麼大，還挺會挑。口琴剛停，新聞第一句才唸半截，掌櫃就交了錢。','泉收條後頭怎麼有妳的名字？','客這一行是我六天的工錢。你翻過來，上頭寫「領訖」。','泉妳領到了？','客我倒想知道誰領了。你瞧，這筆鞋錢，上個月也扣過。'],()=>clue(1),'收下收條',0));
    },'幫阿綢揀茶');
   }else if(key==='seal'){
    sayLines(a,['客小弟，刻一個字兩錢，刻鳥另算。','泉這隻鳥，您還認得嗎？','客哎，水旺嘛。他說拉車拉一整天，總得讓那白鷺找塊石頭歇腳。來，找找哪一隻是他的。'],()=>{
     Evidence.seals(()=>sayLines(a,['客嗯，踩石頭這顆才對。踩水波那顆，是我徒弟照人家送來的圖刻的。','泉誰來拿的？','客沒看見臉。拿印的手纏著練拳用的布，這兒，繡了三道水波。跟你手上那條，倒是一對。'],()=>clue(2),'拓下印樣'));
    },'比對兩顆印');
   }else if(key==='pen'){
    sayLines(a,['客收條拿反啦。你也看上背面的數字了？','泉七、一、五。是車號嗎？','客車號我不曉得。七點一刻倒是放送的時辰。上回孩子們唱歌，我在茶行聽見了，家裡在廟口也聽見了。','客奇怪的是，有人來抄了三遍節目單。每一回，都只抄哪個時候換節目。'],()=>{
      Evidence.program(()=>clue(3));
    },'看抄下的節目單');
   }else if(key==='ice'){
    sayLines(a,['客你來得正好。拿著。','泉這一碗誰的？','客等車的第六個。冰都化成糖水了，還在等。你也是找白鷺車的？','泉嗯。你付錢的時候，聽見什麼了？','客口琴剛吹完，就換人報新聞。那人說七點一刻還來收錢。這一碗我留給他，請他洗洗臉。'],()=>clue(4),'記下見面時辰',4);
   }
 }
 function talk(a){
   if(game.battle||!isLocal(a))return;
   if(a.timetable||game.zone>=6){Routines.talk(a);return;}
   const key=Object.keys(World.npcs()).find(k=>World.person(k)===a);
   const s=step(),[,id,who]=node();
   if(!active()||game.zone!==id||key!==who){chat(a,key);return;}
   if(s==='meet')Almanac.beat('meet');
   const tell=(lines,fn,end,radioLine)=>sayLines(a,lines,fn,end,radioLine);
   if(s==='water')tell([
     ...(game.book.gift==='wang'?['客又來啦？你放心，那罐甘蔗汁我綁得好好的，一滴也沒漏。']:[]),
     '泉水旺哥，師父託我問你。這幾天載阿添哥去換藥，車班有沒有另外給你錢？',
     '客沒有啊。我自己要載他的，跟車班有什麼相干？',
     '泉振興社有張領款收條，說是車班先墊給你了。底下蓋的還是白鷺。',
     '客我連收條都沒見過。等一下，白鷺腳底下有沒有塊石頭？',
     '泉我只看見幾道彎彎的，像水波。',
     '客阿水伯以前雇過我的車。你去找他要張舊車單，比一比就知道。'
   ],()=>{go('cane');notice('去甘蔗攤，找水旺親手蓋過的車單。');},'回甘蔗攤');
   else if(s==='cane')tell([
     '泉阿伯，水旺哥以前開給您的車單，還留著嗎？',
     '客你又不是不知道，我什麼都捨不得丟。喏，這是上回請他去載冰的。',
     '泉白鷺踩在石頭上……師父那一張，腳底是水波。',
     '客你也見過？前些天有人拉著白鷺車來收訂金。我想讓阿桂歇半天，坐車去博物館看展覽，就訂了一趟。',
     '桂那天我在聽收音機。口琴才吹完，剛要報新聞，阿爸就叫我拿錢。',
     '客車倒沒來。我還想說，水旺這小子幾時放起人家的鴿子了？',
     '桂阿綢也說茶行碰過這種事。阿泉，幫我去問問她好嗎？'
   ],()=>{clue(0);notice('街圖上有四條線索，先查哪一條都行。',4);},'記下時辰',4);
   else if(s==='trail')trail(a,key);
   else if(s==='meet')tell(['客白鷺車！一人一張，先付錢。別擠，排好！','泉等一下！你那顆白鷺印，是誰讓你蓋的？','客有種你就去找水旺。他一個人幹的，你有證據說我也收過？',game.daily.radio===3?'旺你替春子聽過聲音吧。那回口琴停住，接的是什麼？':'旺阿泉，還記得收錢那天，口琴剛停的時候嗎？'],()=>Evidence.deduce(()=>ambush(a)),'攤開三張收條');
   else if(s==='back'){
    const took=r().branch==='chase';
    tell([...(took?['泉手借我看。','客慢點慢點，腫得連車把都握不住了。你追到的那半張紙，值得嗎？','泉……我不知道。上頭有阿綢，還有兩行我看不懂。']:['客要沒你攔那一下，我娘明天恐怕得自己走過橋了。','泉帳房跑了。','客阿桂看見他把一張帳撕了，趁他往後門跑，撿回了這半張。']),
    '客振興社，茶行、車班，明早橋頭收船……等一下，你看最下面。','泉「泉仔，布鞋一雙。」','客我認得。你頭一回穿它，怕踩髒了，站在水窪前頭等我背。','泉兩年了。師父說是他買的。','客你往下看。四月一雙，五月一雙，這個月又一雙。','泉……每回都從阿綢的工錢裡扣？'],()=>{go('ferry');heal();announce(Almanac.date()+'　臺北橋頭',2.23);notice(Bond.ready()?'記得你跟阿桂的約定嗎？到人物簿找她。':'去橋頭找阿福，也可以先回攤子找阿桂。',5);},'天亮再查');
   }else if(s==='ferry')tell(['客要過河？走橋不用半個錢。可我這條船，能一直撐到你外婆家那條巷子口。','泉阿福伯，振興社跟你買船？','客虎鬚陳說，只要按個手印，每月都有錢拿。來，識字的，替我找找，這張白紙哪裡寫了錢？',...(game.book.errands.boat===3?['客今仔日我答應過阿婆要洗碗。這兩隻手我得留著用。']:[]),'客……又來了。小弟，留神那支長篙！'],()=>launch('dock'),'把白紙收好');
   else if(s==='school')tell([game.book.errands.hand===3?'客凳子還好好的，這回可不能再怪凳子。上來吧。':'客我猜你會先去找師父。','泉師兄，橋頭那些人，使的怎麼是我們家的腿法？','客我教的。','泉……你知道他們拿去做什麼？','客等我知道時，他們早把學費付清了。你要去見師父，先學會躲這一腿。看我的腳。'],()=>launch('spar'),'看他退哪一腳');
   else if(s==='press')tell(['客這張紙我登不了。','泉我拿命搶回來的耶。','客帳房撕去的，偏偏是簽名那半邊。','泉只憑剩下的數目，還不成嗎？','客我說他扣工錢，他說都是工友自願捐的。我拿什麼回他？','客去年博覽會，工人來信說少領了三天工錢。我追到會場，沒人敢簽名。那天報紙登了兩版的彩旗。',game.party?'桂阿綢自己記了一本。帶兩本來，你就能登了吧？':'泉阿綢說她也有本帳。我去借。'],()=>go('wages'),'回大稻埕對帳');
   else if(s==='wages')tell(['客你看這行，六天的錢。我簽的。旁邊那個指頭印，你再瞧。','泉墨還很新。','客我這隻食指，十二歲就讓剪子咬掉半截。哪來這麼圓的指頭？',game.party?'桂阿綢，門外那個是鐵肩。妳先帶妹妹走，帳我來拿。':'客門外是鐵肩。阿滿，帶我妹走後門。阿泉，這本借你，記得還！'],()=>launch('tea'),'把帳簿護好');
   else if(s==='print'&&!game.book.confide)confession();
   else if(s==='print')tell([game.book.confide==='hide'?'客阿綢剛找過我。她問，鞋錢那一行怎麼讓人折到背面去了？':'客阿綢特地叮嚀我，鞋錢那一行也要印，一個字不能漏。','客稿我寫了兩份。一份有姓名，一份留白。','綢我的名字我自己簽。別人的，你得一個一個問。','客阿綢，明早茶行第一份報紙，是妳掌櫃自己拆的。妳想清楚了？',game.book.errands.silk===3?'綢你幫我排過飯盒上那兩個字。這回，也排那麼大。':'綢他認得我這雙手就夠久了。也讓他認一回我的字。'],()=>Evidence.publish(choice=>{
      r().press=choice;go('master');
      tell(['客再給你看一樣。帳頁合在一起，右下角那顆章總算拼全了。','泉……右上角缺一塊。','客你認得？','泉我拜師那天碰掉的。師父留著那個缺口，說往後我長多高，他都認得。'],()=>{},'回廟埕問個明白');
    }),'跟陳筆定稿');
   else if(s==='master')tell(['客左腳抬一下。唉，鞋底又開了。進來，我給你補兩針。','泉師父，您給我買過幾雙鞋？','客一雙啊。那天你娘帶你來，你兩隻腳都磨出了血。',game.book.confide==='hide'?'泉我剛還想把那一行藏起來。師父，咱們瞞了人家多久了？':game.book.confide?'泉阿綢替我付了兩年的鞋錢。一個月一雙。她問我，剩下的錢呢？':'泉我翻了帳。阿綢每個月都替我付一雙鞋錢。那剩下的錢呢？','客裡頭那鍋粥。小的喝完，還能再練一個時辰。','泉所以您一直蓋印？阿綢又沒說她要出。','客我停過一回。那晚有個孩子來敲門，拿個空碗，敲到他娘來拖他走。','泉那阿綢的妹妹，餓了要去敲誰的門？','客……你把她們都叫來吧。黃昏，我在廟口等。'],()=>{go('union');heal();},'去找橋頭船家');
   else if(s==='union')tell(['客要我們去跟梁師父討錢？你阿福伯那條命，當年是他從河裡撈起來的。','泉那您還去不去？','客去呀。欠他一條命的是我家阿福，船可有一半是我的。',game.party?'桂阿婆，船上那一疊是什麼？':'泉您包袱裡沉甸甸的是什麼？',r().bonds&4?'客印泥，還有你分過的那六錢。三班船伕說要親自拿給他看。':'客印泥。帳上那些指印，今天就請他們當面再按一遍。'],()=>{go('gate');heal();notice('天色轉暗了。進廟口前，還能找阿滿、學徒和阿婆幫忙。',3);},'回廟埕');
   else if(s==='judge')tell(['客帳在你手裡。社印也拿去吧。','泉往後拳館裡那些穿不起鞋的小的，怎麼辦？','客你進門頭一天，我也問過你師公這句話。如今輪到你了。',game.party?'桂阿泉，大家都在等。你慢慢想，我在這裡。':'泉師父，這次……我想先聽他們怎麼說。'],()=>Evidence.decision(finish),'接過社印');
   else chat(a,key);
 }
 function ambush(a){
   sayLines(a,['泉口琴停的那一刻，龍山寺、大稻埕、新公園，三個地方同時在收錢。','旺我要是跑得這麼快，早把車賣了。','客誰叫你們這時候回來！快把帳拿走！','泉水旺哥，小心後面！'],()=>{
    Evidence.branch(choice=>{
      r().branch=choice;
      if(choice==='protect'){launch('stand');return;}
      r().chasing=true;r().race=false;go('chase');startRace();
    });
   },'趕緊出手');
 }
 function startRace(){
   Interface.close();Story.stop();controls.reset();
   Story.explore();const wide=camera.panorama;Guide.resetLens();controls.setPanorama(false);
   game.glideWait=0;
   place(hero,-12.362,31.12,'right');if(game.party)place(partner,-13.5,32.36,'right');
   hero.aim=0;
   const target=Object.assign(actor('dealer',-4.44,31.118,'right',1.67),{name:'白鷺車',pulling:true});
   allCast.push(target);game.race={left:6.2,target,wide};
   announce('後門截車',.82);notice(layout.touch?'點任務追車，按「輕」縮短距離！':'按住 D 往右追，空白鍵加速！',3.5);updateLens(0,true);
 }
 function tick(dt){
   const race=game.race;if(!race)return;
   if(race.date){Bond.tick(dt);return;}
   const t=race.target,prev=t.x;
   t.x=Math.min(cartEnd,t.x+4.301*dt);WalkRig.update(t,t.x-prev,0,dt);streetAudio.wheel(t,prev);
   race.left-=dt;
   const caught=dist(hero,{x:t.x-1.723,z:t.z})<1.406;
   if(caught||race.left<=0){
     delete r().chasing;r().race=caught;game.race=null;World.cast();Story.stop();
     game.glide=hero.lift=0;controls.setPanorama(race.wide);
     place(hero,2.85,31.73,'left');if(game.party)place(partner,1.87,32.115,'right');
     if(r().race){game.special=100;sound('win');}
     Story.save();
     sayLines(hero,[r().race?'泉拿到了！只剩半張……糟了，後頭還有人。':'泉嘖，轉進巷子了。那頁紙還在持篙的手上！'],()=>fight(),'截住護衛');
   }
 }
 function heal(){
    hero.hp=hero.max;partner.hp=partner.max;game.special=Math.max(game.special,56);Story.save();
 }
 function bout(){
   if(!active()||!fights.includes(step()))return null;
   const friends=count();
   const fightsByName={
    stand:['樹下解圍','水旺，你的手還想不想拉車？',[['red',1.72,30.23,.62],['red',4.24,32.55,1.77],['big',4.8,29.26,1.29,103,'扁擔黃']]],
    chase:['後門截車','攔住穿黑衣的！',[['swift',1.93,31.66,.779,86,'快腳'],['pole',3.74,29.468,1.37,99],...(r().race?[]:[['red',4.936,33.05,1.97]])]],
    dock:['橋頭風波','過橋要先按指印！',[['pole',1.76,31.832,.65,113,'江仔篙'],['swift',3.865,29.187,1.14,81],['red',4.36,33.184,1.703,67]]],
    spar:['同門試手','注意我這半步！',[['lion',2.443,30.43,.973,215,'石頭師兄']]],
    tea:['茶簿爭奪','把茶簿扔出來，我就不進門！',[['big',2.97,31.75,.943,197,'鐵肩'],['swift',1.128,29.914,.438,89],['pole',4.258,33.05,1.621,93]]],
    gate:['廟口最後一陣','想領工錢？先過我這一關！',[['tiger',2.69,29.68,.73,312],['pole',3.81,27.512,1.502,104],...(friends>=2||r().press==='names'?[]:[['big',4.067,32.01,1.733,111]]),...(friends>=1?[]:[['red',.674,31.42,.971,65]])]],
    duel:['師徒對拳','出拳留三分。還記得嗎？',[['master',2.241,29.928,1.41,405]]]
   };
   const [name,line,foes]=fightsByName[step()];
   const inTemple=game.zone===0;
   return {name,line,foes,solo:step()==='duel'||step()==='spar',spawn:inTemple?[-2.526,29.24]:[-2.31,31.13],
    fence:inTemple?[-6.91,5.56,25.72,34.498]:[-6.88,6.812,27.078,35.778]};
 }
 function launch(s){go(s);fight();}
 function fight(retry=false){
   if(!active()||game.zone!==node()[1]||game.battle||game.race)return;
   if(r().chasing){startRace();return;}
   const match=bout();if(!match)return;
   if(step()==='gate'&&!retry)Almanac.beat('gate');
   if(step()==='gate'&&People.first({name:'虎鬚陳',kind:'tiger'},()=>fight(retry)))return;
   if(game.mode!=='play')Interface.close();
   if(step()==='duel'){
     hero.hp=hero.max;game.special=Math.max(game.special,count()===3?100:54);
   }else if(step()==='spar')hero.hp=hero.max;
   else if(step()==='gate'&&r().branch==='protect')game.special=100;
   else hero.hp=Math.max(hero.hp,Math.floor(hero.max*.64));
   if(!retry)Story.save();
   Story.clash(match);
   if(step()==='gate')notice(count()>=2?'街坊攔住兩人，虎鬚陳少了幫手。':r().press==='names'?'阿綢帶來見證人，鐵肩先溜了。':game.party?'阿桂替你擋住一邊，留意虎鬚陳的架勢。':'先打倒小嘍囉，再扛起來撞破虎鬚陳的架勢。',3.3);
   if(step()==='duel')notice('他退半步就會掃腿，趁收招時反擊。',3.14);
 }
 function won(){
   const s=step();game.party=game.book.invited;
   if(hero.hold)Brawl.release(hero);
   for(const who of [hero,partner]){
    const hp=who.hp;equip(who,who.name,1,who.max);who.hp=Math.min(who.max,Math.max(30,hp)+19);
   }
   Bond.stand(game.party);
   game.roam=true;game.glide=game.glideWait=0;game.combo=game.textTime=game.toastClock=0;
   if(s==='stand'||s==='chase'){
     go('back');
     sayLines(hero,s==='stand'?['旺嘶……你把我撲倒那一下，可比他那根扁擔還痛。','泉手呢？握得起來嗎？','旺捏你耳朵還行。走，回石燈那兒。阿桂剛捎話來，叫我帶你去看樣東西。']:['泉這半頁紙濕答答的。水旺哥呢？','泉地上這條白手巾，怎麼全是血？','泉……他明早還得載他娘過橋。'],()=>{announce('第三回　臺北拳門');notice('學會燕雙飛　到街圖・配招換腿法。',3);},'回艋舺');
   }else if(s==='dock'){
     go('school');
     sayLines(World.person('ferry'),[game.party?'桂那人退半步再勾腳，跟你師兄好像。':'客你看著那人腳底下，愣了好久。認得他？','泉他把篙扔了以後，那一腿我認得。師父明明說過，不許外傳。','客敢情你們家的功夫，已經比我這條船跑得遠了。'],()=>{notice('學會盤根腿　臺北橋的長篙試煉已可打聽。',4);},'去找石頭師兄');
   }else if(s==='spar'){
     r().tech=true;go('press');heal();
     sayLines(World.person('hand'),['客就是這樣。閃過去一落腳，回身出腿。你這個人啊，學什麼都快。','泉他們拿什麼跟你拜師？','客師父的帖子。振興社的人，一人一張。我去問過他，還記得他說什麼嗎？','泉「只管教拳，別管人家的飯碗。」','客你也聽過啊。拿半張帳去城裡找陳筆吧。這件事，你別跟我一樣裝聾。'],()=>{announce('第四回　城內風雲');notice('習得回瀾腿！移動中按「架」後接「腿」。',4);},'收下拳訣');
   }else if(s==='tea'){
     go('print');
     confession();
   }else if(s==='gate'){
     go('duel');heal();
     sayLines(World.person('master'),[game.party?'桂阿綢她們在點錢。我在這兒等你，別把鞋踢飛了。':'泉工錢點過了。師父，這一疊按了手印的白紙也得還。','梁你今仔日攔得住一個虎鬚陳。明天再來一個呢？','泉攔不住。總不能今天就讓他拿走。','梁你入門那天，我叫你閉上眼睛。再聽一回，聽見什麼？','泉……有人在哭。','梁嗯。當年是你，怕我不收。今天，是我怕你走。','梁你要接這件事，先陪我打一趟。打完，我當著大家的面交印。'],()=>fight(),'行禮，出拳');
   }else if(s==='duel'){
     go('judge');heal();
     notice('師父收拳了。最後，再和他說幾句。',3);
   }
 }
 function confession(){
   const a=World.person('silk')||World.person('pen')||hero;
   Evidence.confide(choice=>{
     game.book.confide=choice;game.book.confideWithGui=game.party;Story.save();
     const words=choice==='tell'?
      ['泉阿綢，帳上那個泉仔……是我。鞋，我還穿著。','綢每個月都買？你家是開鞋舖的啊？','泉兩年，就這一雙。我還妳……','綢別脫！磨成這樣，還我做什麼。替我問你師父，多的錢去哪了？']:
      ['泉這兒沾上水了。我先把這頁折好。','綢阿泉，你每次說謊都低頭看鞋。','泉……讓我先去問我師父。','綢好。別讓我也等上兩年。'];
     if(game.party)words.push(choice==='tell'?'桂走吧。你手在抖，書袋我替你拿。':'桂你要是怕，我陪你去。但那張紙，你自己展開。');
     sayLines(a,words,()=>notice(game.zone===3?'和陳筆商量怎麼登這筆帳。':'去城內，找陳筆把報樣定下來。',3),game.zone===3?'再問陳筆':'帶走兩本帳');
   });
 }
 function finish(n){
   r().ending=n;r().ends|=1<<(n-1);go('ended');heal();sound('win');Evidence.ending(n);
 }
 function chat(a,key){
   const id=game.zone,s=step(),friend=active();
   const street=[
    {
     wang:r().branch==='protect'?'上車啊，今天不用車錢。你護住了我的手，我載你一趟算什麼？':r().branch==='chase'?'阿桂說，那本帳上有好幾個我認得的名字。我的手不礙事，快去幫他們。':has(1)?'茶行那張也是水波？我拉車這麼久，頭一擺聽說自己還會分身。':'說好在石燈旁等，可東西兩座都叫石燈。下回乾脆舉個牌子。',
     master:friend&&nodes[s][0]>2?'拳能收回來，交出去的手印就難了。':'每日紮馬半個時辰。打完了人，也得有力氣把人扶起來。',
     snow:early()?'公學校的囡仔都在練唱。顧攤的阿婆，托我把收音機挪到巷子口。':'那回孩子們唱到第二句，隔壁阿婆說，喏，這個走音的是我孫。說著說著，手巾全溼了。',friend:early()?'橋上車子一輛接一輛，阿福伯照樣撐船。這幾天卻有人去量他的船有多長。':'阿福走到橋頭，把過河的工班數了一遍。「明天我還跟他們一塊兒出門。」',clerk:'米行也收過一張這樣的紙。放到燈下，紙背有一道暗紋。'
    },
    {
     silk:has(1)?'阿泉，茶簍裡還找到一個銅錢。你那天揀葉子，連口袋也倒空啦？':'手一停就少領工錢。講話儘管講，我這雙手可還得做事。',
     keeper:'洋行催的是裝船日子。茶梗多一點，退回來就是一整箱。',picker:'我和阿綢記了兩本簿，一本交給掌櫃，一本縫在竹簍底。',carrier:early()?'收音機擱在秤旁邊。掌櫃要聽行情，我們等著聽報時，一報就收工。':'有人算了半天，說上橋走一趟比僱船便宜。那得看扛著兩百斤茶的是誰。'
    },
    {
     seal:'正殿兩邊是兩班師傅對場的。陳應彬和郭塔，各有各的手路。',hand:r().tech?'記得！閃身一落腳就按「腿」，轉回來把人掃倒。':'問我哪一拳最強？腳底站不穩，練哪一拳都一樣。',
     apprentice:'我把印舖剩的一塊木頭剖開，裡面藏著一疊空收條。拿一張去，算我作證。',neighbour:'這條街叫四十四坎。我阿公小時候算過，算到一半跑去看戲，一輩子沒算完。'
    },
    {
     pen:r().press?'稿已經送出去了。等報紙印出來，我留頭一份給你。':'我跑腿送報，也替人謄寫。這兩門生意都怕下雨。',
     clerk:'放送局在新公園。你看見紅白相間的高塔，就走過頭啦。',teacher:'去年秋天，博覽會的第二會場就在新公園。班裡有個孩子把入場券夾在書裡，這學期還在用。',client:'想去菊元搭一趟流籠，車伕聽錯了，把我拉到總督府來。你說，兩個地方哪裡像了？'
    },
    {
     ice:early()?'有人專程來聽新聞。我娘只為了聽小朋友唱歌，從中午就守著那張長椅。':'昨暗收了攤，回到家我娘還在哼那一段歌。早知她這麼歡喜，再遠我也揹她來。',listener:'你看博物館前面，六根大柱子。風從臺階吹過來，比坐在我家窗前還涼。',
     runner:'有人一口氣訂了三輛車，還問，哪一段樂聲最響？我也覺得奇怪。',painter:early()?'我剛畫完一輛白鷺車，等我低下頭去蘸墨，轉眼又來了一輛。':'老師說我把同一輛車畫了三遍。你們昨暗也在場，快幫我說句公道話呀。'
    },
    {
     ferry:early()?'說是十點上岸按手印。只要船契還在我手上，最後一個要過河的，我也照載。':'船閒下來，還能載貨。怕的是上岸以後，連活都得問過振興社。',foreman:'人家一座橋接到三重埔。我們這兩頭工錢，怎麼也對不起來。',
     boat:early()?'這碗茶，替我送給那位老艄公。我嘴上罵他，心裡也怕這條船真要收起來了。':'那條船是我們兩人一塊掙來的。鐵橋是鐵橋，渡船照樣要撐。阿泉，喝碗茶吧。',mate:'篙子推水要用腰，光靠手勁，半趟就把自己累垮了。'
    }
   ];
   if(friend&&s==='ended'&&['wang','silk','ferry','hand','pen','ice'].includes(key)){
     const end=[
      [],
      ['梁師父走了。下個月車錢多少，大家都等你開口。','你替我討回了這一筆。下個月換誰來替我說話？','刻一顆新印？名字換了，規矩換了嗎？','社裡的通告我照登。下回有人寫信罵你，我也照登。','一個車班包下全場。我娘以後叫車，還要報你的名字？','現在碼頭的簿子上，第一行寫的是你的名字。'],
      ['阿水伯還是嘴硬，說敢坐我的車是看在你面上。他女兒笑了一路。','今仔日工錢是我們自己點的。我頭一回，敢把明天的活先推了，帶我娘去看展覽。','拳館留下來。往後誰來拜師，就讓他自己選要學哪一路。','名字太多，印了兩欄。這回每一個人都親自來校過字。','水旺載我娘去兜了一圈。你猜她說什麼？說橋那頭的冰比我甜！','渡船載貨，橋上載人。明天怎麼分工，我們自己商議。'],
      ['你要去淡水？最後這一趟，我載你到車站。',game.party?'我包了一小罐茶給阿桂。你路上要是想家，就叫她泡開。':'這一小罐焙茶你帶著。到了淡水，記得來信。','師父留了句話。回來時，還是先站那塊磚。','外頭要是看見好玩的新聞，寄一張明信片回來。','出了臺北，還有別處在聽這一場廣播。','船還在。你哪天想回家，招一下手就好。']
     ];
     sayLines(a,['客'+end[r().ending||2][id],...(key==='silk'&&game.book.confide?[game.book.confide==='tell'?'客鞋墊給你。你肯把帳攤開講，我也肯做雙給你。':'客下回有話，抬起頭來講。鞋尖又不會答你。']:[])]);return;
   }
   const bond=({picker:0,apprentice:1,boat:2})[key];
   const line=street[id][key]||'腳下的路看清楚，走得慢一點也沒關係。';
   if(friend&&bond!==undefined&&!(r().bonds&(1<<bond))){
     const asks=[
       ['客那包茶，簿子寫十兩。你掂掂。','泉我這雙拳頭哪有那麼準？','客所以給你秤啊。來，替我當一回掌櫃。'],
       ['客我不敢把木版拿出去。師父怕惹事，正找它去燒。','泉那就拓一份，留個底。','客你會？給你墨。手別往衣服上抹，師父看得出來。'],
       ['客這六錢你替我分。我一拿起錢，那三班船伕就開始吵。','泉怎麼知道誰該領多少？','客看簿子，右邊是該領的，左邊是實領的。欠誰就給誰。']
     ];
     const thanks=[
       ['客三兩呀！這樣少算十天，我妹妹一雙鞋就沒了。','泉我來替妳記。','客記我名字，廟埕我自己去。來，腰往這邊轉，扛茶簍時得這麼甩才甩得開。'],
       ['客墨蹭到袖口了。算啦。','泉我去跟你師父說，是我硬要你給的。','客用不著。我肯把木版帶去。到時候你可別說不認識我。'],
       ['客得，都領清了。阿福，去把前頭那幾個叫回來。','泉船還沒開呢。','客今仔日不開船。你帶我去廟口，我幫你把那幾張欠據攤開。']
     ];
     sayLines(a,asks[bond],()=>Handwork.play(['picker','apprentice','aunt'][bond],()=>{
       if(r().bonds&(1<<bond))return;
       r().bonds|=1<<bond;Story.save();
       sayLines(a,thanks[bond],()=>{sound('bell');announce('街坊來助　悟性 +1');notice(bond?'廟口有人接應了。':'武學可參悟「回身旋風腿」。',4);},'與他們約好');
     }),['拿起砝碼','把木版拓下來','分清船錢'][bond]);return;
   }
   const after=bond!==undefined&&r().bonds&(1<<bond)?['你看，秤上我縛了根紅線。這回他再想少算，我第一個看出來。','師父看見墨點，沒罵我。叫我拿套乾淨的衣服，上廟口作證。','三班的錢都分清，連最愛吵的那個都服氣。'][bond]:line;
   sayLines(a,['客'+after],()=>{People.note(a);});
 }
 return {nodes,leads,names,chat,chapters,nums,endings,bondNames,active,early,step,places,trailAt,insight,known,caption,heading,date,
   restore,snapshot,enterZone,current,objective,begin,locals,isLocal,nearby,walkTo,guide,talk,tick,bout,fight,won,finish};
})();
