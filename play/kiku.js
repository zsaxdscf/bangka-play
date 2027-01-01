'use strict';
// The evidence applies to the printed plate, not to inventory in June 1936.
// Source photos are served uncropped. Rectangles locate a detail on its page.
const Kiku=(()=>{
 const refs={
   poster:["菊元彩色廣告，莊永明《城內舊事》收錄，Wikimedia Commons","https://commons.wikimedia.org/wiki/File:Advertisement_poster_of_the_Kikumoto.jpg"],
   sale:["《臺灣婦人界》1934 年 7 月號，新北市文化局《板橋林家的生活》頁 139","https://www.culture.ntpc.gov.tw/files/file_pool/1/0O221511155341260326/%E6%9D%BF%E6%A9%8B%E6%9E%97%E5%AE%B6%E7%9A%84%E7%94%9F%E6%B4%BB.pdf#page=140"],
   autumn:["《臺灣時報》1932 年 12 月號，見〈日治中期台灣印刷媒體中的現代女性圖像〉頁 73 圖 18","https://www.jodesign.org.tw/index.php/JODesign/article/viewFile/981/537#page=11"],
   fruit:["國立臺灣歷史博物館，2002.007.0368，公眾領域標章","https://collections.nmth.gov.tw/CollectionContent.aspx?a=132&rno=2002.007.0368"],
   tie:["臺史博實物圖　菊元百貨男用領帶組，2005.002.0068","https://collections.nmth.gov.tw/CollectionContent.aspx?a=132&rno=2005.002.0068"],
   bag:["臺史博實物圖　菊元紙袋正反面與封貼，2005.002.0068.0002","https://collections.nmth.gov.tw/CollectionContent.aspx?a=132&rno=2005.002.0068.0002"],
   sleeve:["臺史博實物圖　領帶紙夾，2005.002.0068.0003","https://collections.nmth.gov.tw/CollectionContent.aspx?a=132&rno=2005.002.0068.0003"],
   vase:["秋惠文庫實物圖　菊元木製花瓶、紙盒及商品券，臺史博代管 T2018.001.2645","https://collections.nmth.gov.tw/CollectionContent.aspx?RNO=T2018.001.2645&a=132"],
   shoe:["臺史博藏　菊元張貼的月星靴廣告，2017.017.0001","https://collections.nmth.gov.tw/CollectionContent.aspx?a=132&rno=2017.017.0001"],
   caramel:["臺大校友雙月刊，陳柔縉談森永牛奶糖，文中所引舊廣告","https://ntualumnibm.ntu.edu.tw/bm.bimonthly.article/detail/sn/3983"],
   shop:["《臺灣婦人界》1935 年刊圖，見新北市文化局《板橋林家的生活》頁 23","https://www.culture.ntpc.gov.tw/files/file_pool/1/0O221511155341260326/%E6%9D%BF%E6%A9%8B%E6%9E%97%E5%AE%B6%E7%9A%84%E7%94%9F%E6%B4%BB.pdf#page=24"],
   powder:["《臺灣日日新報》1924 年 10 月、1930 年 8 月，見〈日治中期台灣印刷媒體中的現代女性圖像〉頁 74 圖 19、20","https://www.jodesign.org.tw/index.php/JODesign/article/viewFile/981/537#page=12"],
   tabi:["日本足袋公司廣告，《新日本大觀附滿州國》原刊，Wikimedia Commons","https://commons.wikimedia.org/wiki/File:Advertisement_of_Nihon_Tabi_in_1930s.jpg"],
   hat:["臺史博　清水製帽明信片，2001.008.1244，公眾領域標章","https://collections.nmth.gov.tw/CollectionContent.aspx?a=132&rno=2001.008.1244"],
   guide:["始政四十周年記念臺灣博覽會協贊會《臺灣の旅》頁 25，1935，日本國立國會圖書館","https://commons.wikimedia.org/wiki/File:NDL1122499_%E5%8F%B0%E6%B9%BE%E3%81%AE%E6%97%85_-_%E5%A7%8B%E6%94%BF%E5%9B%9B%E5%8D%81%E5%91%A8%E5%B9%B4%E8%A8%98%E5%BF%B5%E5%8F%B0%E6%B9%BE%E5%8D%9A%E8%A6%A7%E4%BC%9A.pdf"],
   rice:["House 食品企業史，1930 年代咖哩海報與兩張東京試吃照","https://housefoods.jp/data/curryhouse/know/house.html"],
   curry:["曾齡儀〈台灣咖哩的前世今生〉，引黃旺成日記、《臺灣日日新報》","https://ryoritaiwan.fcdc.org.tw/columns/5516"],
   hall:["胡文青專欄，菊元廣告、店景翻印、1934 年食堂記述與各層商品","https://www.thenewslens.com/article/60258"],
   arch:["中研院數位典藏，1932 年《臺灣建築會誌》第 4 輯第 6 號卷首圖目","https://digiarch.sinica.edu.tw/digiarch_en/content/repository/resource_content.jsp?oid=4500455&queryString=%E5%BB%A3%E7%94%BA&queryType=qs"],
   board:["臺史博　選舉雙六，1935 年 10 月 1 日，2004.052.0001，CC0","https://collections.nmth.gov.tw/CollectionContent.aspx?a=132&rno=2004.052.0001"],
   tea:["《臺灣婦人界》1934 年 9 月號原刊，台灣回憶探險團所收日東紅茶廣告","https://www.twmemory.org/1930%E5%B9%B4%E4%BB%A3%E7%9A%84%E6%97%A5%E6%9D%B1%E7%B4%85%E8%8C%B6%E5%BB%A3%E5%91%8A/"],
   floors:["李玉瑛引述老員工的樓層回憶，頁 11","https://www.csat.org.tw/userfiles/A3%20%E6%9D%8E%E7%8E%89%E7%91%9B%20%E5%85%A8%E6%96%87.pdf#page=11"],
   kiku:["國家文化記憶庫　菊元百貨店","https://tcmb.culture.tw/zh-tw/detail?id=20260812000001&indexCode=BOCH_CountryCulture_11"],
   commercial:["菊元商行老廣告，Wikimedia Commons","https://commons.wikimedia.org/wiki/File:Commercial_Kikumoto_Taihoku.jpg"],
   s2:["日本國立國會圖書館《写真心斎橋》1935，頁 2，原掃描第 2 幅","https://commons.wikimedia.org/wiki/File:NDL1015112_%E5%86%99%E7%9C%9F%E5%BF%83%E6%96%8E%E6%A9%8B.pdf"],
   s6:["日本國立國會圖書館《写真心斎橋》1935，頁 6，原掃描第 6 幅","https://commons.wikimedia.org/wiki/File:NDL1015112_%E5%86%99%E7%9C%9F%E5%BF%83%E6%96%8E%E6%A9%8B.pdf"],
   s11:["日本國立國會圖書館《写真心斎橋》1935，頁 17，原掃描第 11 幅","https://commons.wikimedia.org/wiki/File:NDL1015112_%E5%86%99%E7%9C%9F%E5%BF%83%E6%96%8E%E6%A9%8B.pdf"],
   s13:["日本國立國會圖書館《写真心斎橋》1935，頁 20、21，原掃描第 13 幅","https://commons.wikimedia.org/wiki/File:NDL1015112_%E5%86%99%E7%9C%9F%E5%BF%83%E6%96%8E%E6%A9%8B.pdf"],
   s14:["日本國立國會圖書館《写真心斎橋》1935，頁 22、23，原掃描第 14 幅","https://commons.wikimedia.org/wiki/File:NDL1015112_%E5%86%99%E7%9C%9F%E5%BF%83%E6%96%8E%E6%A9%8B.pdf"],
   s20:["日本國立國會圖書館《写真心斎橋》1935，頁 35，原掃描第 20 幅","https://commons.wikimedia.org/wiki/File:NDL1015112_%E5%86%99%E7%9C%9F%E5%BF%83%E6%96%8E%E6%A9%8B.pdf"],
   s21:["日本國立國會圖書館《写真心斎橋》1935，頁 37，原掃描第 21 幅","https://commons.wikimedia.org/wiki/File:NDL1015112_%E5%86%99%E7%9C%9F%E5%BF%83%E6%96%8E%E6%A9%8B.pdf"],
   s26:["日本國立國會圖書館《写真心斎橋》1935，頁 46、47，原掃描第 26 幅","https://commons.wikimedia.org/wiki/File:NDL1015112_%E5%86%99%E7%9C%9F%E5%BF%83%E6%96%8E%E6%A9%8B.pdf"],
   hankyu:["阪急百貨店廣告，《宝塚少女歌劇脚本解説》1936 年元旦，Wikimedia Commons","https://commons.wikimedia.org/wiki/File:Hankyu_Advertisement_in_1936.jpg"],
   osaka:["House 食品〈大正・昭和初期〉，1936 年大阪阪急百貨的餐點和售價","https://housefoods.jp/data/curryhouse/know/j_history03.html"],
   hat35:["臺大圖書館　臺中州發行《特產大甲帽》繪葉書，昭和十年版","https://dl.lib.ntu.edu.tw/s/postcard/item/5305461"]
 };
 const sizes={
   poster:[1707,2048],
   sale:[252,396],
   autumn:[251,354],
   fruit:[480,640],
   post:[480,640],
   caramel:[2121,2163],
   shop:[388,281],
   powder:[254,346],
   soap:[258,346],
   tabi:[635,888],
   hat:[640,429],
   guide:[3105,2695],
   rice:[253,366],
   taste:[476,557],
   hall:[320,229],
   stairs:[320,385],
   board:[4500,3291],
   tea:[586,895],
   s2:[3448,2366],
   s6:[3448,2366],
   s11:[3448,2366],
   s13:[3448,2366],
   s14:[3448,2366],
   s20:[3448,2366],
   s21:[3448,2366],
   s26:[3448,2366],
   summer:[320,226],
   winter:[320,93],
   clerks:[320,210],
   facade:[413,413],
   hankyu:[759,1075],
   tasting:[1084,735]
 };
 const sheets={
   poster:["菊元的四季廣告","榮町","1932–45 年間","三個人腳下是紅底的電話號碼，店名得從右往左讀。放大看頂端的「榮」，兩個火字壓得又扁又圓。","poster kiku",0],
   sale:["買一圓送一張抽籤券","榮町","1934 年 7 月","廣告把「中元大賣出し」排在最右邊。當時的優惠是每買滿一圓送一張抽籤券，與遊戲的集印折扣不同。","sale",0],
   autumn:["秋季採買的女客","榮町","1932 年 12 月刊","右邊的女客手裡拿著皮包。這是《臺灣時報》裡的菊元廣告，畫家把整棟百貨樓縮到了人物的膝下。","autumn",0],
   fruit:["菊元發行的芭蕉繪葉書","臺北","日治時期，年未詳","這張明信片由菊元百貨店發行。果串佔了大半張紙，翻到下一面可以找發行所。","fruit",0],
   post:["芭蕉繪葉書的背面","臺北","日治時期，年未詳","左上方框留給郵票。沿著中央橫線往下看，能找到發行者的名字。圖下方的數字是今天的館藏號。","fruit",0],
   stairs:["菊元的樓梯間","榮町","日治時期，拍攝年未詳","沿著階梯往上看，留意轉角欄杆的形狀。1932 年的《臺灣建築會誌》也列有樓梯間圖版，這張翻印照未標拍攝年。","hall arch",0],
   caramel:["一隻傘、兩盒糖果","臺灣刊載","1930 年代，年未詳","兩個孩子在船上共撐一把傘。廣告把牛奶糖盒畫在左下，牛奶巧克力放在右上。這是森永的廣告。","caramel",1],
   shop:["森永臺北支店","臺北","1935 年刊","門前廣告車上寫著「初荷」。正中的布幔、兩邊的直條廣告和車身都在招呼路人，這是森永自己的支店。","shop caramel",1],
   sweetHall:["森永糖菓店內","大阪","1935 年刊","從拱形門一路望進去，是一排小桌子。1935 年大阪的森永糖菓店也備有讓客人坐下來吃的地方。","s20",2,"s20",[206,588,714,530]],
   powder:["兩身衣裳，一款白粉","臺灣刊載","1924 年 10 月","《臺灣日日新報》的「美顏白粉」廣告裡，兩位女子的衣著一長一短。右邊那位伸出手，展示一個小圓盒。","powder",1],
   soap:["斜排的石鹼廣告","臺灣刊載","1930 年 8 月","報上「石鹼」兩字從右往左讀。人物衣袖的黑白條紋與收攏的斜邊，剛好把視線引到商標。","powder",1],
   beauty:["高島屋的化粧品櫃","大阪","1935 年刊","高島屋十錢二十錢商店用白色橫牌把貨品分開。找一找「化粧品」右邊，還能看見「袋物」兩個字。","s21",2,"s21",[223,1318,1468,926]],
   tabi:["朝日牌鞋樣","日本","1930 年代，年未詳","從鞋面翻到鞋底，可以比對花紋和楦形。這是日本足袋公司的朝日牌廣告。臺史博另藏菊元曾張貼的月星靴海報。","tabi shoe",2],
   shoeHall:["鞋櫃後面的人","大阪","1935 年刊","てんぐ履物舖裡，店員面前一字排開的是鞋，背後整面牆疊著鞋盒。要找尺碼，轉身就拿得到。","s11",2,"s11",[962,1024,692,500]],
   neck:["成排的領帶","大阪","1935 年刊","TOISHIN 櫥窗裡的條紋領帶垂在玻璃邊。這是大阪的陳列照，菊元那條黑底淺藍點領帶的實物照請看臺史博。","s2 tie bag sleeve",2,"s2",[1798,1745,597,417]],
   suit:["洋裝店的人臺","大阪","1935 年刊","兩件外套一深一淺，右邊還能看見一排衣架。留意深色西裝配的窄領帶。","s13",2,"s13",[1820,1224,1370,924]],
   silk:["縮緬店的玻璃櫥窗","大阪","1935 年刊","這是キムラ縮緬店的陳列。兩側把布垂下，最下方斜放樣本，中央是穿著和服的人臺。","s13",2,"s13",[200,192,1453,848]],
   kimono:["小大丸吳服店","大阪","1935 年刊","吊燈下面放著一座獨立展櫃。隔著玻璃就能把展開的長布和身上的衣裳放在一起比。","s26",2,"s26",[2233,150,1011,718]],
   hat:["清水的製帽女工","臺中州清水","日治時期，年未詳","左下方的女工正坐著編帽，右上是清水帽蓆同業組合事務所。這張明信片沒有標出每頂帽子用的材料。","hat hat35",1],
   guide:["臺灣博覽會的土產單","臺灣","1935 年","翻開《臺灣の旅》第 25 頁，「主なる土産品」從茶葉列到大甲帽。那年來逛博覽會的旅客會帶什麼回家？","guide",1,"guide",[397,403,437,1832]],
   bolt:["松井洋反物店的花布","大阪","1935 年刊","布匹靠著櫥窗立起，條紋和花布可以並排看。右起的「反物」指的是成匹的衣料。","s6",2,"s6",[2662,396,518,703]],
   cloth:["整牆的布匹","大阪","1935 年刊","和田榮的店裡，格紋沿著牆分層排開。那一疊疊的布樣上方，還掛著兩幅穿和服的人像。","s26",2,"s26",[721,961,957,599]],
   rice:["端著咖哩的女孩","日本","約 1934 年","白飯、醬汁和一小撮紅色配菜盛在同一盤。1934 年 6 月 24 日《臺灣日日新報》也登過豬肉咖哩食譜。","rice curry",2],
   taste:["銀座松屋的試吃櫃","東京","約 1935 年","東京銀座松屋百貨的宣傳員用電熱器加熱小鍋，讓客人試吃咖哩。看頭頂那行從左讀起的「ハウスカレー」。","rice",2],
   hall:["菊元五樓食堂","榮町","日治時期，拍攝年未詳","圓燈垂在大梁之間，柱子下半段有直條護牆。1934 年《臺灣婦人界》的記者寫到白石桌、電扇和炸豬排飯。","hall arch",0],
   board:["選舉雙六","臺中州","1935 年 10 月 1 日","右下角的汽車旁寫著「フリダシ」，是出發的地方。跟著路線往裡走，正中央才是「當選」。","board",1],
   clock:["掛鐘排滿牆","大阪","1935 年刊","「大橋みの新」店內，掛鐘高低錯開，下面是陳列小時計的玻璃櫃。留意店家把圓鐘與方鐘掛在什麼位置。","s14",2,"s14",[1716,152,904,619]],
   watches:["鐘錶櫃的另一面","大阪","1935 年刊","天賞堂的幾座玻璃櫃圍出通道。小件貨品平放，讓客人站在櫃旁就能低頭看清楚。","s14",2,"s14",[838,1241,830,580]],
   ware:["泉吉陶磁器店","大阪","1935 年刊","街上望進去，玻璃櫃一直伸到門前。架上看得到盤子，單憑這張相片還分辨不出碗上的花紋。","s14",2,"s14",[1708,1702,766,548]],
   cup:["窗裡的茶具","大阪","1935 年刊","同一家泉吉陶磁器店。櫥窗裡一頭插花，一頭排小器皿，中間留著一大片透光的窗紙。","s14",2,"s14",[2327,1179,855,592]],
   tea:["一碟托著一只杯","臺灣刊載","1934 年 9 月","《臺灣婦人界》上的日東紅茶廣告。順著茶杯上升的熱氣往上讀，能看見這款茶更名以前叫「三井紅茶」。","tea",1],
   summer:["菊元的海水浴櫥窗","榮町","日治時期，拍攝年未詳","左邊的人臺站在高處，右邊的人臺坐著。菊元曾在一樓用泳裝和布景，把海水浴場搬進榮町的玻璃窗。","hall",0],
   winter:["歲末大奉仕","榮町","1932 年 12 月","左側是店徽，五個圓圈從右讀起是「歲末大奉仕」。翻印的小字模糊，品名和售價可查胡文青的廣告釋讀。","hall",0],
   clerks:["菊元的女店員","榮町","日治時期，拍攝年未詳","看領口、袖長和圍裙。合照裡幾人的穿著各有不同，不能單憑這張照片斷定全館的制服樣式。","hall",0],
   facade:["菊元商行的廣告","榮町","日治時期，刊年未詳","照片裡的樓轉角掛著「祝建國祭」布條。下方從右讀起，第一欄是榮町二丁目的菊元百貨店。","commercial kiku",0],
   hankyu:["阪急百貨的新年廣告","大阪梅田","1936 年 1 月 1 日","廣告下方預告新春玩具大會。另據 House 食品記載，同年大阪阪急的咖哩飯配咖啡賣二十錢。","hankyu osaka",2],
   tasting:["帶著旗子上街試吃","東京","約 1933 年","店前有兩位身穿和服、斜披宣傳帶的女子。桌布上的女孩也端著一盤咖哩飯。","rice",2]
 };
 const counters=[
   ["candy","牛奶糖","御菓子",3,"caramel shop sweetHall","我晃了晃紙盒。裡頭一響，旁邊的小孩也跟著轉頭。","菊元有菓子櫃。森永在臺北設有支店，這幾張圖可看當時的糖果與賣場，無法確認菊元進了哪一款。","放進書袋，留一顆給文火。","caramel hall"],
   ["powder","白粉","化粧品",5,"powder soap beauty summer","我把報紙轉了半圈。右邊那位手上的小圓盒，才是這一大張廣告的主角。","菊元開店時的賣場資料列有化粧品。這兩張臺灣報紙廣告和大阪的櫃檯照，可用來比對當年流行的商品。","粉盒得放平，別壓在課本底下。","hall powder"],
   ["shoes","短筒鞋","靴",8,"tabi shoeHall winter","走兩步，鞋跟叩了兩聲。師傅叫我折回去，聽聽左右響得一不一樣。","菊元早期廣告列出實用短筒鞋五圓起。臺史博另藏月星靴廣告。圖中朝日牌是同時代對照，款式不同。","穿上鞋，平時在街上走快一成。","shoe hall"],
   ["tie","藍點領帶","紳士用品",6,"neck suit clerks","乍看全黑，迎著窗光轉一轉，才看見一粒粒淺藍的小點。","臺史博保存菊元男用領帶、印有 CRAVAT 的紙夾與紫印紙袋。袋背封貼上有昭和八年一月十二日的戳記。","我把領帶夾回紙夾裡，捨不得折。","tie bag sleeve hall"],
   ["silk","大絲巾","絹織物",6,"silk cloth","從衣架底下望過去，佈滿花樣的布都垂得好直。","老員工提到三樓賣大絲巾。此處借大阪店舖看絹織物怎麼掛，菊元當年絲巾的圖案還無法確定。","收在書袋最上頭，免得壓出折痕。","floors hall"],
   ["kimono","腰帶","吳服",8,"kimono silk autumn winter","腰帶才繞了一圈，店員說還早。我鬆開手，差點讓它一路滾到流籠。","菊元廣告列有和服與腰帶。1939 年的記者也把三樓記成吳服賣場，與另一份回憶中的大絲巾可以相互參看。","店員幫我捲好，用紙帶束了起來。","hall floors"],
   ["hat","大甲帽","臺灣物產",5,"hat guide","帽子一戴，鼻尖就涼了。午後走到橋邊，得想辦法別讓它飛進河裡。","菊元四樓賣臺灣物產。1935 年旅遊指南把大甲帽列入土產，用清水製帽照片看工藝，菊元進貨款式未詳。","戴著出門，正好遮午後的日頭。","hat guide hat35 floors"],
   ["cloth","花布","布料",5,"bolt cloth","澄江把布拉到窗邊，折起一角。「順光和逆光，像不像兩匹布？」","四樓的布料櫃有員工回憶及記者走訪為據。委託裡的青綠菱花是故事線索，尚未找到相同的菊元實物。","澄江量好，捲成一小卷遞過來。","hall floors"],
   ["curry","咖哩飯","食堂",4,"rice taste hall hankyu tasting","對桌的人在盤底刮了半天。我本來想點別的，一聽見那聲音就改了主意。","1928 年 3 月 30 日，黃旺成在臺北本町的 Parma 喫茶店吃「加里飯」。1934 年臺灣報紙也刊過豬肉咖哩食譜。菊元是否供應仍待查。","每天可點一份正餐，回滿體力和氣力。","curry hall rice osaka"],
   ["lunch","炸豬排飯","菊元食堂",5,"hall stairs","電扇把餐紙吹得直跑。我拿湯匙壓著，才騰得出手夾第一口豬排。","1934 年《臺灣婦人界》寫到兩位女店員在菊元吃炸豬排飯，還提到西瓜、冰淇淋和水果飲料。老照片拍的是食堂，未拍到這套餐點。","每天可點一份正餐，回滿體力和氣力。","hall arch"],
   ["game","雙六遊戲紙","玩具",7,"board hankyu","「那輛小汽車從哪裡出發？」我和文火蹲在櫃邊，一人用一枚鈕扣當棋子。","1935 年，臺灣地方自治協會臺中支部等團體在地方選舉前發行這張雙六。遊戲借它介紹紙上遊戲，尚無菊元販售這張宣傳品的紀錄。","摺好遊戲紙，放學再來一盤。","board hall floors"],
   ["watch","小時計","時計",10,"clock watches","每只鐘都在走，秒針卻誰也不肯等誰。店員拿起一只，湊到我耳邊。","老員工回憶裡六樓有玩具和手錶，較早的記載把六樓列作展覽、休息等用途。兩張鐘錶店照片都來自大阪。","對過時了，別再遲到。","floors hall"],
   ["bowl","飯碗","陶磁器",5,"ware cup","阿嬤交代過，飯碗要端起來試。好不好拿，擺在櫃子裡看不出來。","七樓賣碗盤的說法出自員工回憶。其他資料也提到喫茶室與展望臺。遊戲採用碗盤櫃，紋樣與供貨商未詳。","兩層紙包好，一路上得小心些。","floors hall vase"],
   ["cup","茶杯碟","洋食器",6,"tea cup ware","我先拿起杯子，又把碟子拿到跟前。兩樣湊在一起，碰出小小一聲響。","從《臺灣婦人界》的紅茶廣告看當時的杯碟，再對照大阪的陶瓷櫥窗。這套茶具是遊戲選品，並無菊元貨號。","杯碟分開包，免得走路時磕著。","tea floors vase"],
   ["kikumoto","榮町的菊元","店史",0,"poster facade summer winter autumn sale clerks stairs hall fruit post","店徽的筆畫、櫥窗的人臺和食堂的燈，阿泉一一記在簿子裡。","店家廣告和繪葉書可直接看見菊元的店徽與印刷。樓層綜合不同年份的報刊及員工回憶，沒有一份完整的 1936 年存貨表。","","kiku hall floors tie bag vase"]
 ].map(([id,name,dept,price,views,line,note,result,links],i)=>({
   id,name,dept,price,views:views.split(' '),line,note,result,links:links.split(' '),
   floor:i>>1,side:i&1
 }));
 const root='art/kikumoto/';
 const uri=id=>{
   const key=root+id+'.webp';
   return typeof imageBank!=='undefined'&&imageBank[key]||key;
 };
 const plates={};
 for(const [id,[title,place,date,description,links,kind,file=id,rect]] of Object.entries(sheets)){
   const [width,height]=sizes[file];
   plates[id]={id,title,place,date,description,links:links.split(' '),kind,file,rect,width,height};
 }
 const kind=['菊元史料','臺灣對照','日本對照'];
 const level=i=>i===7?'榮町':'一二三四五六七'[i]+'樓';
 return {refs,plates,counters,uri,level,kind};
})();
