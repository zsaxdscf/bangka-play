'use strict';
// Checkpoints are conversations, never animation frames. The numeric phases
// still belong to combat, training, the old save slots and free exploration.
const Morning=(()=>{
 const extra=(kind,name,x,z,h=1.67,f='downLeft')=>Object.assign(actor(kind,x,z,f,h),{name,spectator:true});
 const hou=extra('hou','赤猴仔',14.07,27.92,1.804,'upRight');
 const lads=[extra('red','赤巾仔',11.20,28.61,1.66,'right'),extra('red','赤巾仔',16.94,27.64)];
 const tiger=extra('tiger','虎鬚陳',-26.6,29.5,1.934,'downRight');
 const sao=extra('sao','阿添嫂',25.82,28.42,1.596);
 const thiam={name:'阿添',kind:'thiam'};
 const uncle=residents[3],wang=guides[2],master=()=>World.person('master');
 const parts={
   // phase, place, task, notebook, speaker
   hands:[0,'廟埕的聲音','去甘蔗攤找阿桂','放學了。阿桂在廟埕東邊的甘蔗攤，喊我過去搭把手。',()=>partner],
   uncle:[0,'甘蔗攤','問阿水伯要送什麼','水旺幫忙推過車。阿水伯有樣東西託我帶給他。',()=>uncle],
   drink:[0,'石燈籠','帶甘蔗汁給水旺','水旺在甘蔗攤西邊的石燈籠下等客。趁冰還沒化，送過去吧。',()=>wang],
   collect:[0,'甘蔗攤','回攤子看看','阿桂喊得很急。三個綁紅頭巾的人圍住了甘蔗攤。',()=>hou],
   west:[6,'西街亭仔腳','聽虎鬚陳說話','赤猴仔已經倒下了。亭仔腳下，有人喊住了他。',()=>tiger],
   visit:[6,'布店後巷','跟阿桂去探望阿添','錢袋還了。阿桂想親口問阿添有沒有收到醫藥錢。帶甘蔗汁到東邊布店，阿添嫂在門口。',()=>sao],
   eggs:[6,'石燈籠','把雞蛋轉交水旺','阿添確實收到了醫藥錢。水旺天天白跑一趟，阿添嫂託我帶一籃雞蛋給他。',()=>wang],
   master:[6,'拳館','陪阿桂去找梁師父','水旺替阿添拉車，沒收半分錢。去廟埕找主持振興社的梁師父，問能不能替他補點車錢。',master],
   ledger:[6,'拳館','看師父翻出的收條','師父說振興社已經付過這筆車錢。他正在翻找收條。',master],
   rejoin:[7,'前情・甘蔗錢','去甘蔗攤找阿桂','剛從西街追回進貨錢。阿桂和我去探望了腿傷的阿添，還有件事得問師父。',()=>partner]
 };
 const cast={collect:[hou,...lads],west:[tiger,hou],visit:[sao]},none=[],westGuard=[hou];
 const stage=()=>game.book?.preface;
 const active=()=>!game.battle&&parts[stage()]?.[0]===game.phase;
 const escorting=()=>!game.zone&&game.phase===6&&active()&&stage()!=='west';
 const extras=()=>!game.zone&&!game.battle?(game.phase===4&&!game.roam?westGuard:active()&&cast[stage()]||none):none;
 const goal=()=>parts[stage()]?.[4]();
 const current=()=>({area:parts[stage()][1],seal:stage()==='rejoin'?'貳':'壹',task:game.zone?'回艋舺找街坊':parts[stage()][2],goal:game.zone?null:goal()});
 const objective=()=>[stage()==='rejoin'?2:1,0,null,parts[stage()][2],parts[stage()][3]];
 const caption=d=>{
   const part=parts[d?.book?.preface];
   return part&&part[0]===d.phase?(d.phase===7?'白鷺案・前情':'第一回・'+part[2]):'';
 };
 const locals=()=>[...new Set([goal(),partner,wang,uncle,master()])].filter(Boolean);
 const route=k=>active()&&!game.zone&&Portraits.id(goal())===k;
 function restore(data){
   game.book.preface=Object.hasOwn(parts,data?.preface)?data.preface:'';
   game.book.gift=['gui','wang'].includes(data?.gift)?data.gift:'';
   game.book.eggs=['mother','return'].includes(data?.eggs)?data.eggs:'';
   game.book.caneDone=!!data?.caneDone;
 }
 function sync(){
   CaneRooms.exit();
   if(stage()&&!active())game.book.preface='';
   if(game.zone)return;
   hou.purse=game.phase>=4;hou.bent=stage()==='west';
   if(stage()==='collect')place(hou,14.07,27.92,'upRight');
   if(game.phase===4)place(hou,-23.3,31.64,'right');
   if(stage()==='west'){place(tiger,-26.6,29.5,'downRight');place(hou,-27.84,29.97,'right');}
   if(escorting())Bond.stand(true);
   World.cast();
 }
 function start(){
   Interface.close();
   game.book.preface=Story.direct?'rejoin':'hands';game.party=false;
   if(game.zone)Story.changeZone(0,true);
   Story.explore();
   place(hero,6.78,29.49,'upRight');hero.aim=hero.motion.want;
   place(partner,11.2,26.74,'downLeft');partner.aim=partner.motion.want;
   World.cast();Guide.resetLens();updateLens(0,true);
   Story.save();notice('點上方任務帶路，靠近街坊也能按「談」',4.7);
 }
 function guide(){
   if(game.zone)Story.changeZone(0,true);
   Saga.walkTo(goal());
 }
 function proceed(next,note){
   game.book.preface=next;game.speakingTo=null;
   World.cast();Story.save();if(note)notice(note,3.35);
 }
 function purse(taken){hou.purse=taken;}
 function scene(a,lines,done,end,title='第一回　甘蔗錢'){
   game.speakingTo=a;
   Interface.dialog(lines,()=>{game.speakingTo=null;done();},end,title);
 }
 // Give a conversation a clear line of sight even when the last corner of
 // the route lands at the other character's feet, or the player jumped in.
 function stand(a,x,z,face){
   if(!game.paths.free(x,z))return;
   place(a,x,z,face);a.aim=a.motion.want;
   a.vx=a.vz=0;a.stance=0;
   if(a===partner){a.seeking=0;a.travel=[];}
 }
 function hands(){
   scene(partner,[
     [partner,'你抓這頭。我數到三就拉緊。一、二……哎！'],
     [hero,'手給我看。又讓甘蔗刺到了？'],
     [partner,'針啦。昨晚替阿爸繡錢袋，打了個瞌睡。'],
     [hero,'妳去打結，我來拉。……這上頭繡的是什麼？','bag'],
     [partner,'甘蔗啊。看不出來？','bag'],
     [hero,'再添兩隻眼睛，就會爬了。','bag'],
     [partner,'好啊，那你顧著這條毛毛蟲。明天一車甘蔗都靠牠買呢。'],
     [hero,'等等。妳那隻手拉得動嗎？'],
     [partner,'早綁好了。去，阿爸找你。']
   ],()=>proceed('uncle','阿水伯就在攤子另一頭。'),'去找阿水伯','廟埕　捆甘蔗');
 }
 function gift(){
   CanePaper.choose('juice','多的一杯，留給誰？','阿水伯又塞了一杯到我手裡。杯壁上全是水珠，冰還沒化。',[
     ['forGui','留給阿桂',()=>scene(uncle,[
       [hero,'阿伯，那杯先擱冰上。阿桂忙到現在，沒喝過一口水。'],
       [partner,'你小聲點。我就在旁邊。'],
       [hero,'那妳喝不喝？'],
       [partner,'喝啦。你回來以前，我替你留半杯。']
     ],()=>{game.book.gift='gui';proceed('drink','趁冰還沒化，送到石燈籠。');},'端好甘蔗汁','甘蔗攤　第二杯')],
     ['forWang','請水旺帶給娘',()=>scene(uncle,[
       [hero,'阿伯，借個罐子好嗎？我想請水旺哥帶回去給他娘。'],
       [uncle,'她怕冰，這罐我另外榨。'],
       [partner,'拿去。蓋子我旋緊了。上回你那本算術，翻一頁黏一頁。'],
       [hero,'妳怎麼知道？'],
       [partner,'……我就借來看了兩頁。快去啦！']
     ],()=>{game.book.gift='wang';proceed('drink','一杯一罐，帶到石燈籠。');},'接好罐子','甘蔗攤　第二杯')]
   ]);
 }
 function deliver(){
   const mother=game.book.gift==='wang';
   scene(wang,[
     [hero,mother?'水旺哥！這杯阿水伯請的。這一罐，給你娘。':'水旺哥！阿水伯請的。說你上回推車推得一身汗。'],
     [wang,mother?'還替我娘留的？她昨晚才唸你。說那個扒飯用湯匙的小鬼，怎麼都不來了。':'你沒自己喝？……喔，攤子邊那個，怎麼拿著兩根吸管？'],
     [hero,mother?'用湯匙才扒得快嘛。':'你喝你的啦。'],
     [hero,'又吱呀一聲。你這車輪還不上油啊？','axle'],
     [wang,'上過一回。那天我都到家了，我娘還摸著牆，摸到巷口去等我。'],
     [hero,'她沒聽見你回來？'],
     [wang,'嗯。她眼睛看不見。這車一響，隔兩條巷子，她就曉得該多擺雙筷子了。'],
     [hero,'那就讓它響。'],
     [partner,'阿泉！快回來！'],
     [wang,'那幾個赤巾仔怎麼又來了？你去，我看著這邊。']
   ],()=>{place(hou,14.07,27.92,'upRight');proceed('collect','阿桂在喊你。回甘蔗攤看看。');},'回頭看看','石燈籠　車輪聲');
 }
 function collect(){
   stand(hero,12.72,28.21,'right');stand(partner,11.59,27.45,'right');
   stand(uncle,15.45,26.95,'downLeft');
   scene(hou,[
     [hou,'阿水伯，阿添摔斷了腿，沒法子拉車。醫藥錢，你這攤還沒出。'],
     [uncle,'前幾天不是才拿過？梁師傅替振興社來收的，我親手交給他。'],
     [hou,'前幾天是看醫生。今仔日是吃飯。'],
     [partner,'那明天呢？明天是不是還要替他買雙鞋？'],
     [hou,'妳這丫頭，嘴倒是挺利的。'],
     [uncle,'阿添真缺米，我自己送去。你休想再收一趟。'],
     [hou,'好啊，那我自己拿。','snatch'],
     [partner,'放手！那是明早買甘蔗的錢！','bag'],
     [hero,'赤猴仔！把袋子放下！'],
     [hou,'你們兩個，把這小子攔住！']
   ],()=>{
     Bond.stand();place(uncle,15.4,26.86,'downLeft');proceed('','攔住廟埕裡的赤巾仔！');Story.resumeStory();
   },'追出去','甘蔗攤　又來收錢');
 }
 function direction(){
   scene(partner,[
     [partner,'手拿來。……怎麼紅成這樣！'],
     [hero,'沒破皮。妳看見赤猴仔往哪兒去了？'],
     [partner,'公園！人擠人，我差點看丟了。還好那只袋子就掛在他腰上。','bag'],
     [hero,'妳那條毛毛蟲，這下可幫上忙了。'],
     [partner,game.book.gift==='gui'?'甘蔗！……你留的那杯，還有一半。喝了再追。':'是甘蔗！……哎，等等。你光顧著給人家送，自己一口也沒喝。來，喝一口。'],
     [hero,'幫我看著阿伯。我走公園那條近路。'],
     [partner,'鞋帶，阿泉！綁緊了再跑！']
   ],()=>{
     game.phase=2;game.party=false;partner.aim=partner.motion.want;partner.travel=[];
     hero.hp=hero.max;game.special=100;game.roam=false;
     announce('寺前公園');notice('體力和氣已回滿。按「絕」突圍。',3.42);sound('win');Story.save();
   },'往公園追');
 }
 function faceOff(fight){
   hero.act=null;hero.vx=hero.vz=hero.guard=0;
   if(!allCast.includes(hou)){place(hou,-23.3,31.64,'right');World.cast();}
   scene(hou,[
     [hou,'跑得挺快。你說哪個袋子是你的？'],
     [hero,'左邊那只，繡綠線的。'],
     [hou,'這隻蟲？','bag'],
     [hero,'甘蔗啦！','bag']
   ],fight,'討回本錢','西街　亭仔腳');
 }
 function westStreet(){
   // Save before the encounter. A reload here never repeats the boss or the drops.
   if(hero.hold)Brawl.release(hero);
   hero.act=null;hero.vx=hero.vz=hero.guard=0;
   place(tiger,-26.6,29.5,'downRight');
   game.bannerClock=game.textTime=game.toastClock=0;
   proceed('west');witness();
 }
 function witness(){
   // Stage the defeated ruffian as a bystander. Neither man is a live foe.
   const left=hero.x<-26?-1:1;
   stand(hero,tiger.x+1.88*left,tiger.z+.43,left>0?'left':'right');
   stand(hou,tiger.x-1.23*left,tiger.z+.31,left>0?'right':'left');
   hou.bent=true;hou.purse=true;
   scene(tiger,[
     [tiger,'赤猴仔，還不把手鬆開。'],
     [hou,'陳哥，我只是替阿添……'],
     [tiger,'我叫你把手鬆開。','release'],
     [hero,'你就是虎鬚陳？'],
     [tiger,'這一記靠肩，梁師傅教的吧？小時候看你打拳，還搆不著那個沙包。'],
     [hero,'他還教過我，不准伸手拿別人的東西。'],
     [tiger,'……嗯。回去替我問他好。'],
     [hero,'袋口還綁得好好的。先拿回去，免得阿桂等急了。','bag']
   ],()=>{
     game.roam=false;proceed('','進貨錢拿回來了。去甘蔗攤找阿水伯。');
     announce('奪回甘蔗錢');
   },'收好錢袋','西街　虎鬚陳');
 }
 function returnBag(){
   stand(partner,12.97,27.49,'right');stand(hero,14.21,27.37,'right');
   scene(uncle,[
     [hero,'阿伯，您數數看。','bag'],
     [uncle,'一、二……夠，剛剛好。明早那車甘蔗，買得起了。','coin'],
     [partner,'阿泉，你知不知道阿添哥住哪裡？'],
     [hero,'妳還要去揍他？'],
     [partner,'人家腿都斷了！我是想問看看，咱們上次給的錢，他到底有沒有拿到。'],
     [uncle,'東邊布店後頭。他要是沒拿到，回來跟我講。'],
     [partner,'阿爸，借我個罐子。總不能空手去吧？'],
     [uncle,'早就裝好了。兩個人去，路上不准偷喝。']
   ],()=>{
     game.book.preface='visit';game.party=false;game.roam=true;
     Bond.stand(true);Guide.resetLens();World.cast();Story.save();
     notice('提好甘蔗汁，跟阿桂去東邊布店。',3.64);
   },'帶上甘蔗汁','甘蔗攤　明早的本錢');
 }
 function visit(){
   stand(hero,24.51,28.82,'right');stand(partner,23.38,28.58,'right');
   scene(sao,[
     [sao,'阿桂？正好，快進來。阿添，你猜誰來了？'],
     [partner,'嫂子，甘蔗汁。阿爸說，這一罐全給阿添哥。']
   ],()=>{
     CaneRooms.enter('home');
     scene(sao,[
       [thiam,'唉唷，總算有一碗不用捏著鼻子喝的。'],
       [partner,'阿添哥，醫生還讓你天天去換藥？'],
       [thiam,'嗯。你們湊的醫藥錢，梁師傅送來了。替我謝謝妳阿爸。'],
       [partner,'有拿到就好。今天赤猴仔又去攤子收了一遍，說是你吃飯的錢。'],
       [thiam,'我什麼時候叫他去收錢了？這幾天連他人影都沒見著。'],
       [sao,'家裡還有米。你們可別再掏錢了。倒是阿泉，回去能替我把這籃蛋拿給水旺嗎？'],
       [hero,'水旺哥？妳明天自己拿給他，還新鮮些。'],
       [sao,'我拿給他，他又要拿回來了。這幾天載你阿添哥去換藥，耽誤他多少生意，一個錢也不肯收。'],
       [thiam,'昨天我把錢塞在車墊底下，今早一穿鞋……硌得我腳疼。'],
       [partner,'他塞回你鞋裡啦？'],
       [thiam,'還知道挑我能穿的那一隻。']
     ],()=>{
       CaneRooms.exit();proceed('eggs','把阿添嫂的雞蛋帶給石燈籠下的水旺。');
     },'接過蛋籃','布店後巷　阿添家');
   },'進屋探病','布店後巷');
 }
 function eggs(){
   stand(hero,10.76,26.65,'left');stand(partner,11.88,27.07,'left');
   scene(wang,[
     [hero,'水旺哥，阿添嫂託我帶給你的。','eggs'],
     [wang,'我就知道她要使這招。拿回去，讓阿添補補。'],
     [partner,'好啊，你早上能把錢藏進他鞋裡，這一籃你打算往哪兒塞？']
   ],()=>{
     CanePaper.choose('eggs','怎麼讓水旺收下？','他兩手往背後一藏，連籃子都不肯碰。',[
       ['forMa','說是帶給他娘的',()=>accept('mother',[
         [hero,'我帶去給你娘好了。她蒸的蛋，面上連個小洞都沒有。'],
         [wang,game.book.gift==='wang'?'一罐甘蔗汁，還有一籃蛋。你今晚是想來我家吃幾碗飯？':'原來你還惦記我娘的蒸蛋。好啦，給我。']
       ])],
       ['faceSao','請他明早自己還',()=>accept('return',[
         [hero,'好，明早你自己還她。我就跟她說，水旺嫌這籃蛋不好。'],
         [wang,'欸！我哪有嫌？……拿來拿來。她一罵，整條巷子都聽得見。']
       ])]
     ]);
   },'想個辦法','石燈籠　一籃雞蛋');
 }
 function accept(choice,lines){
   scene(wang,[...lines,
     [partner,'水旺哥，天天送他去換藥，不就少跑好幾趟生意？'],
     [wang,'以前我娘生病，也是阿添天天來接。問他車錢多少，他老說「下回再算」。'],
     [hero,'後來呢？'],
     [wang,'哪有後來？等了這麼多年，總算輪到我拉他了。'],
     [partner,'……阿泉，陪我去找梁師傅。'],
     [hero,'為了赤猴仔？'],
     [partner,'嗯。還有水旺哥的事。我想跟師傅商量商量。']
   ],()=>{
     game.book.eggs=choice;proceed('master','雞蛋交到水旺手裡了。陪阿桂回拳館。');
   },'去找師父','石燈籠　下回再算');
 }
 function office(){
   stand(hero,-1.64,26.88,'left');stand(partner,-.57,26.62,'left');
   scene(master(),[
     [master(),'阿泉，怎麼把手藏起來了？又跟人打架？'],
     [hero,'師父，赤猴仔拿阿添哥的名頭，挨攤收錢。還搶走阿水伯的錢袋。'],
     [partner,'錢追回來了。阿添哥說，他根本沒叫人來。'],
     [master(),'好，我會去問。你那隻手，進來給我看看。']
   ],()=>{
     CaneRooms.enter('hall');
     scene(master(),[
       [master(),'指頭動一動。……還好。阿桂，替我把那罐藥酒拿來。'],
       [partner,'這罐？梁師傅，大家湊的醫藥錢，還有剩嗎？'],
       [master(),'怎麼？阿添還缺多少？'],
       [partner,'不是啦。水旺哥每天載他去看醫生，都沒收車錢。想說要是還有剩，多少補貼他一點。'],
       [master(),'……沒收車錢？'],
       [partner,'阿添嫂親口說的呀。'],
       [hero,'我們剛替她送了籃雞蛋，勸了半天，水旺哥才肯收。'],
       [master(),'奇怪了。前幾天，社裡才把這筆錢付出去。','latch']
     ],()=>{
       proceed('ledger');receipt();
     },'看看師父翻出的收條','拳館　振興社');
   },'跟師父進去','廟埕　梁師父');
 }
 function receipt(){
   CanePaper.receipt(()=>{
     if(game.phase!==6||stage()!=='ledger')return;
     CaneRooms.exit();game.phase=7;game.book.preface='';game.book.caneDone=true;
     game.roam=false;game.party=false;Bond.stand();World.cast();Training.refresh();
     hero.hp=hero.max;partner.hp=partner.max;game.coins+=15;
     Story.save();sound('win');Interface.victory();
   });
 }
 function commission(next){
   CaneRooms.enter('hall');
   scene(master(),[
     [master(),'阿泉，替師父跑一趟。去問問水旺，阿添的車錢，他究竟拿到沒有。'],
     [hero,'好。這張收條呢？'],
     [master(),'留在我這兒。先聽他怎麼說，別急著替人家把話說完。'],
     [hero,'知道啦。先聽。']
   ],()=>{
     CaneRooms.exit();game.book.caneDone=true;
     proceed('','到石燈籠旁找水旺。');announce('第二回　七點一刻的白鷺',2.02);
     next?.();
   },'我去問水旺','第二回　七點一刻的白鷺');
 }
 function rejoin(){
   scene(partner,[
     [partner,'阿爸數過了，明天買甘蔗的錢都在。'],
     [hero,'妳還在想阿添哥的事？'],
     [partner,'嗯。他收到了醫藥錢。可是天天載他去換藥的水旺哥，連一個錢也不肯收。'],
     [hero,'剛才那籃蛋，還是咱們硬塞給他的。'],
     [partner,'去拳館一趟吧。我想問梁師傅，能不能替水旺哥補一點車錢。']
   ],()=>{
     CaneRooms.enter('hall');
     scene(master(),[
       [master(),'……沒收車錢？'],
       [partner,'阿添嫂親口說的呀。'],
       [master(),'奇怪了。前幾天，社裡才把這筆錢付出去。','latch']
     ],()=>CanePaper.receipt(()=>commission(),'接下師父的託付'),'看那張領款收條','前情　振興社');
   },'去拳館','前情　甘蔗錢');
 }
 function aside(a){
   const busy=stage()==='collect',later=game.phase===6;
   const line=a===partner?(busy?'阿泉，快去！那個紅背心的，手都伸到攤子上了。':later?({visit:'布店後頭那條巷子，我記得。你提好罐子，跟我來。',eggs:'小心腳下！要是摔破了，你自己去跟阿添嫂說。',master:'師傅就在廟埕。我想替水旺哥問問車錢。',ledger:'師傅找著那張收條了。',west:'那個站在亭仔腳的，叫虎鬚陳。'})[stage()]:'我還有兩捆。你先去，回來我再跟你算那條蟲的帳。'):
    a===uncle?(busy?'我明明已經捐過了。':later?'替我跟阿添說，腳好了再拉車，別逞強。':stage()==='drink'?'趁冰還沒化，快拿去給水旺吧。':'阿桂那頭的繩子又鬆了，幫阿伯看一下。'):
    a===wang?(later?'等我收車了，再來陪你聊。':busy?'你先去，阿桂喊得急。':'我在等客，走不開。你聽，阿桂是不是在喊你？'):
    later?'臉紅成這樣。進來喝口水再走。':'阿泉，不許偷看。你聽，阿水伯今天那把刀，磨過沒有？';
   scene(a,[[a,line],[hero,a===master()&&!later?'聽起來……甘蔗硬了些？':'好，我知道了。']],()=>People.note(a),'告辭','廟埕　街坊閒談');
 }
 const beats={hands,uncle:()=>scene(uncle,[
   [uncle,'阿泉，替我把這杯甘蔗汁拿給水旺。上回車輪陷在泥裡，他陪我推了半條街。'],
   [hero,'推了半條街，就請一杯喔？'],
   [uncle,'我說要請他吃飯，話還沒說完，他拉著車就跑了。'],
   [hero,'那這一杯給誰？'],
   [uncle,'給你呀。再問下去，冰都化了。']
 ],gift,'接過兩杯','甘蔗攤　阿水伯'),drink:deliver,collect,west:witness,visit,eggs,master:office,ledger:receipt,rejoin};
 function talk(a){
   if(!active()||game.zone||!locals().includes(a))return false;
   if(a===goal())beats[stage()]();else aside(a);
   return true;
 }
 return {active,restore,sync,start,guide,goal,current,objective,caption,locals,extras,route,escorting,purse,talk,direction,faceOff,westStreet,returnBag,commission};
})();
