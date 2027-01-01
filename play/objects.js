'use strict';
// Evidence for each 3D study. A catalogue date does not prove a retail listing.
// Photo keys are uncropped open catalogue plate copies. Other images stay at source.
const CabinetItems=(()=>{
 const nm=(id,name)=>['臺史博　'+name+' · '+id,'https://collections.nmth.gov.tw/CollectionContent.aspx?a=132&rno='+id];
 const mem=(id,name)=>['國家文化記憶庫　'+name,'https://tcmb.culture.tw/zh-tw/detail?id='+id+'&indexCode=MOCCOLLECTIONS'];
 const ref=(key,caption)=>[caption||Kiku.refs[key][0],Kiku.refs[key][1]];
 const material=(id,caption)=>[caption,'https://collections.culture.tw/'+id];
 const works={
   candy:{
     kind:'日本包裝',caption:'森永牛奶糖紙盒',date:'1914、1936 年',hint:'從寫著 PUSH THIS END 的一頭推開，內盒藏著一隻蟻蛉。',
     detail:'黃盒配色與側面的英文參照森永保存的早期包裝。內盒照 1936 年昆蟲漫畫第 23 號另繪，右起讀「ウスバカゲロウ」。兩者搭配、糖紙和背面是推想。臺灣另見香蕉牛奶糖的大包裝。菊元賣過哪一盒仍待查。',
     action:['抽出內盒','收回內盒'],
     refs:[['森永製菓　早期紙盒與 1936 年昆蟲內盒','https://ap.morinaga.co.jp/article/angel_blog/history/46335/'],
       mem('11000040217','森永香蕉牛奶糖外箱'),nm('2006.005.0010','香蕉牛奶糖紙盒'),
       material('ntm_collectionsweb/Collection?GID=M8M4MAMKME','臺博館　1923 年屏東阿緱工場巡視照（製糖背景）')]
   },
   powder:{
     kind:'臺灣實物',caption:'彰化金三燕香粉',date:'日治時期',hint:'三隻燕子藏在朱紅圓框裡。掀蓋看看，香粉是用紙裹著的一小塊。',
     detail:'紙盒長 4.8、寬 5、高 2.5 公分。正面、紙舌和包裹的粉塊，分別比對金三燕的外盒與內容物。商標依原圖重繪，模糊的底印及小字從略。另可在舊報看到不同牌子的圓盒白粉。',
     action:['掀開粉盒','闔上粉盒'],
     refs:[nm('2006.003.0105.0002','金三燕紙盒四面'),nm('2006.003.0105.0001','香粉塊'),mem('11000037244','金三燕香粉全組')]
   },
   shoes:{
     kind:'鞋樣對照',caption:'繫帶低跟皮鞋',date:'1930 年代',hint:'從鞋頭一路轉到後跟，鞋底在足弓下收窄，鞋帶穿過五對孔眼。',
     detail:'菊元廣告有實用短筒鞋。低口輪廓參考日本朝日牌鞋樣，鞋帶與跟部取法洛杉磯郡立美術館藏男鞋，館方推定產地為英格蘭。臺灣的皮革質感另比對林覑的黑色女鞋。鞋底紋理與尺碼為推想。',
     action:['側看鞋跟','並排陳列'],
     refs:[['洛杉磯郡立美術館　男用牛津鞋，1930–1940 年','https://collections.lacma.org/object/79700'],nm('2011.002.0004','林覑黑色皮鞋與鞋盒'),ref('tabi','日本足袋公司　朝日牌鞋樣廣告'),ref('shoe','臺史博　菊元張貼的月星靴廣告')]
   },
   tie:{
     kind:'菊元實物',caption:'男用領帶與包裝',date:'1933 年 1 月',hint:'轉到紙袋背面，在橘紅封貼上找「8.1.12」。攤開還能看領帶布標。',
     detail:'領帶長 114.3、最寬 9.5 公分。臺北菊元的黑地淺藍點提花領帶、CRAVAT 紙夾與紫印紙袋同組入藏。館方依袋背日期戳推定購於昭和八年一月十二日。這裡依圖重繪，摺法、封貼細字與折回處簡化。',
     action:['翻看布標','翻回正面'],
     refs:[ref('tie','臺史博　菊元男用領帶全組'),nm('2005.002.0068.0001','領帶正反面'),ref('bag','臺史博　包裝紙袋與日期戳'),ref('sleeve','臺史博　領帶紙夾與內頁')]
   },
   silk:{
     kind:'臺灣實物',caption:'粉色折枝花卉紋絲巾',date:'日治時期',hint:'沿著摺痕看右下角的藍花。翻過去，背面也看得到繡紋。',
     detail:'臺史博的方巾為單層粉紅色絲織品，42.7 × 39.5 公分，四邊內折縫合，角落有雙面繡。模型依正反面照片重繪花枝，布面起伏為陳列效果。菊元員工提過大絲巾，這一方的銷售地未詳。',
     angles:[[1.57,0,true],[-1.57,3.142,true]],
     photos:['正面與四邊收縫','背面的花枝'],credit:'臺史博 2017.043.0013 · CC0',
     action:['攤平絲巾','收出摺痕'],refs:[nm('2017.043.0013','粉色刺繡折枝花卉紋絲巾'),ref('floors','菊元老員工的樓層回憶')]
   },
   kimono:{
     kind:'日本實物',caption:'格紋棉織和服帶',date:'大正時期',hint:'湊近深藍格子，布條織出的橫紋有粗有細。從側面看，一層層都是摺回來的。',
     detail:'大都會藝術博物館收藏的日本腰帶以零碎棉布織成，長 284.5、寬 15.9 公分，定年 1912–26 年。灰褐與藍黑格紋參照織物細照重繪。反覆摺疊是遊戲的陳列方式，未查到菊元的同款貨號。',
     photos:['棉布織紋局部','平放的整條腰帶'],credit:'The Met 1981.411.1 · Open Access / CC0',
     refs:[['大都會藝術博物館　Obi · 1981.411.1','https://www.metmuseum.org/art/collection/search/70732'],['大都會藝術博物館　織紋原圖','https://images.metmuseum.org/CRDImages/as/original/DP330594.jpg'],
       ['大都會藝術博物館　整條腰帶原圖','https://images.metmuseum.org/CRDImages/as/original/DP330599.jpg'],ref('hall','菊元的吳服與腰帶廣告釋讀')]
   },
   hat:{
     kind:'戰後對照',caption:'藺草編寬邊紳士帽',date:'1945–1965 年',hint:'帽頂捏出一個尖角，帽簷一側往上翹。慢慢轉，緞帶的結藏在側面。',
     detail:'照臺史博七個角度的照片建模。實物 30.2 × 31.6 × 10.2 公分，館方定年在戰後。1936 年梧棲的講習合照可看當時帽型。這裡借後期實物呈現大甲帽的編紋和凹頂，未把這頂帽子認作菊元原件。',
     angles:[[.67,1.02],[.085,-1.567],[1.57,-1.12],[-1.57,2.12],[.085,.06],[.082,1.57],[.067,3.14]],
     photos:['斜上方看凹頂','側邊緞帶結','帽頂摺線','帽內與汗帶','從帽尖看緞帶','另一側的帽帶','後簷的起伏'],credit:'臺史博 2012.023.0020 · 公眾領域標章',
     refs:[nm('2012.023.0020','藺草編寬邊紳士帽'),['國家文化記憶庫　1936 年梧棲編帽講習合照','https://tcmb.culture.tw/zh-tw/detail?id=607309&indexCode=Culture_Event'],
       ref('hat35','臺大圖書館　1935 年《特產大甲帽》繪葉書'),['農傳媒　臺史博提供的草帽照片','https://www.agriharvest.tw/archives/78105/']]
   },
   cloth:{
     kind:'衣料取樣',caption:'藍條花果印花棉布',date:'日治時期',hint:'布邊密密的細線是藍色的。把布捲轉過來，能看見花果隔一段就又出現。',
     detail:'花果和細條取樣自臺史博一件日治時期女褲。照片拍的是縫好的褲管，布匹、捲軸和花樣間距依局部推演。澄江委託裡要找的青綠白菱是另一塊故事布樣。',
     photos:['褲管的花果印紋','整件女褲','褲腳與布背'],credit:'臺史博 2003.003.0052 · 公眾領域標章',
     refs:[nm('2003.003.0052','藍條花果印花棉質女褲'),ref('s6','1935 年大阪布匹櫥窗')]
   },
   curry:{
     kind:'餐點推想',caption:'咖哩與紅色配菜',date:'1930 年代',hint:'白飯靠著盤邊，旁邊點一小撮紅色配菜。從側面看，鋁盤的口沿往外捲。',
     detail:'橢圓鋁盤照臺史博實物（32 × 23.7 × 2.9 公分）建模。配色和飯、醬的分區取法約 1934 年的咖哩廣告。臺北有吃咖哩的記錄，份量與配料為推想，目前未查到菊元販售這一餐的證據。',
     action:['只看鋁盤','放回咖哩飯'],angles:[[1.36,0,true],[.19,0,true],[-1.38,0,true]],
     photos:['餐具對照 · 橢圓鋁盤','鋁盤的折沿','鋁盤底部'],credit:'臺史博 2001.001.0115 · CC0',
     refs:[nm('2001.001.0115','昭和時期鋁製寬折沿橢圓盤'),ref('rice','House 食品　咖哩海報與東京試吃照'),ref('curry','黃旺成日記與 1934 年豬肉咖哩食譜')]
   },
   lunch:{
     kind:'菜名有據',caption:'菊元五樓炸豬排飯',date:'1934 年記述',hint:'切開的豬排還留著一圈金色麵衣。兩道金線一寬一窄，盤底還有一行小字。',
     detail:'《臺灣婦人界》提到菊元女店員吃炸豬排飯，現有食堂照沒有這道菜的特寫。雙金線盤仿臺灣文獻館藏的總督官邸用器，直徑 18.3 公分，製造年代未詳。底款 MADE IN JAPAN 依記載排字。高麗菜絲、切法、醬汁和分碗盛飯都是參照洋食習慣的推想。',
     action:['只看瓷盤','放回豬排飯'],
     refs:[material('Object?RNO=MTk5NTAwMTI3Njc%3D&SYSUID=107','國史館臺灣文獻館　金線圈紋白地瓷盤'),ref('hall','菊元食堂老照片、1934 年訪問記述'),
       ['國立公共資訊圖書館　菊元五樓食堂與樓層配置','https://edata.nlpi.edu.tw/CNH/event/event.aspx?ID=0001809'],['國際食文化研究中心　日式炸豬排與高麗菜的沿革','https://www.kikkoman.com/jp/kiifc/publication/foodculture/no8_ikoku.html']]
   },
   game:{
     kind:'臺灣實物',caption:'選舉教育圖示遊戲',date:'1935 年 10 月',hint:'文火拿兩顆鈕扣當棋子。挪開看看，從右下角的小汽車怎麼走到「當選」？',
     detail:'原紙 80.4 × 55.1 公分，為臺灣地方選舉宣傳品。遊戲紙正面使用臺史博的公開掃描，折痕與紙背為推想。鈕扣與骰子是故事道具，並非館藏附件。未查得菊元出售這張紙。',
     angles:[[1.57,0,true]],photos:['原紙全圖'],credit:'臺史博 2004.052.0001 · CC0',
     action:['移開棋子','擺回棋子'],refs:[ref('board','臺史博　選舉雙六'),mem('11000076845','選舉教育圖示遊戲')]
   },
   watch:{
     kind:'日本實物',caption:'精工舍金屬製座鐘',date:'日治時期',hint:'正面像一枚倒過來的盾。翻到背後找找看，哪兩個孔可以上發條？',
     detail:'臺史博藏東京精工舍小座鐘，11.7 × 6.6 × 14 公分。正背與側面的紋飾、鐘面都取自實物照。館藏文字寫羅馬數字，照片顯示阿拉伯數字，模型依照片。背板、旋鈕和底座依不同視角重建。鐘針保留照片的時刻。',
     angles:[[.01,0],[.28,-.52],[.19,-2.48],[0,3.14],[.004,1.57]],
     photos:['正面與字盤','斜側輪廓','機背與上鍊孔','正後方的機背','側面的厚度'],credit:'臺史博 2001.001.0440 · CC0',
     refs:[nm('2001.001.0440','精工舍金屬製座鐘'),mem('11000010807','精工舍金屬製座鐘')]
   },
   bowl:{
     kind:'日本實物',caption:'青花游聚樂文字紋碗',date:'大正至昭和',hint:'碗外是交錯的藍線，碗內還藏了字。從正上方看，連碗心也是一個圖案。',
     detail:'臺史博將這件直徑 14.8、高 6 公分的碗研判為日本瀨戶燒。碗內貼合館藏俯視照，外側青花交叉線依斜視照續繪。照片沒拍到的圈足底面保留素色。',
     angles:[[.36,0],[1.57,0]],photos:['圈足與外壁','碗心與文字紋'],credit:'臺史博 2003.006.0248 · 公眾領域標章',
     refs:[nm('2003.006.0248','青花游聚樂文字紋大碗')]
   },
   cup:{
     kind:'杯碟對照',caption:'紅金花卉咖啡杯盤組',date:'日治時期',hint:'把杯子移開，碟心還有一朵花。轉到側面，杯口也有花瓣一樣的起伏。',
     detail:'櫃上賣茶杯碟，造型對照臺史博定名的咖啡杯盤組，並未確認是菊元的茶具。杯口直徑 6.8、碟徑 12.5 公分。碟內貼合實物照，單耳、花口與圈足依側照建模，杯上彩繪簡化重繪。',
     angles:[[.51,-.14],[.37,-.12,0,'mug'],[1.57,0,0,'saucer'],[.22,3.14,0,'mug'],
       [1.57,-.84,0,'mug'],[-1.57,.69,0,'mug'],[-1.57,0,0,'saucer'],[.4,0,0,'saucer']],
     photos:['全組','杯身與提把','碟心花紋','杯身另一面','花形杯口','杯底金彩','碟底與圈足','彩繪斜面'],credit:'臺史博 2000.001.0008 及部件 · 公眾領域標章',
     action:['提起杯子','放回杯碟'],refs:[mem('11000000177','咖啡杯盤組'),nm('2000.001.0008.0001','咖啡杯'),nm('2000.001.0008.0002','咖啡杯盤')]
   }
 };
 const items=Kiku.counters.slice(0,14).map((c,i)=>({...c,index:i,...works[c.id]}));
 const src=name=>{
   const file='art/cabinet/'+name+'.webp';
   return typeof imageBank!=='undefined'&&imageBank[file]||file;
 };
 const photo=(item,j)=>item.id==='game'?Kiku.uri('board'):src(item.id+'-'+(j+1));
 const owned=(daily,item)=>!!((item.side?daily.parcels:daily.bags)&(1<<item.floor));
 return {items,src,photo,owned};
})();
