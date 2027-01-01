'use strict';
// Gallery names and allocation follow the 1925 floor list. We use current
// community names. Cases and routes are an interpretation, not an inventory.
const Catalogue=(()=>{
 const rooms={
   ...Visits.rooms,
   lobby:{name:'中央大廳',level:'一樓',start:[0,3.19,'up'],folk:[['teacher',-5.99,.721,'upLeft'],['dealer',5.21,1.31,'upRight']]},
   history:{name:'歷史室',level:'一樓東翼',hub:'lobby',sign:0,wall:0xc7b08d,
     cases:[['tiger',-4.22],['map',4.22]],folk:[['dealer',-6.826,.147,'upRight']]},
   earth:{name:'地質礦物與南洋室',level:'一樓西翼',hub:'lobby',wall:0x9bb7aa,
     cases:[['spring',-6.082],['sulphur',0],['hat',6.082]],folk:[['porter',3.618,.073,'upLeft']]},
   landing:{name:'中央迴廊',level:'二樓',start:[0,.241,'up'],folk:[['clothier',3.817,.66,'upRight']]},
   craft:{name:'原住民族文物室',level:'二樓東翼',hub:'landing',sign:4,wall:0xcc996c,
     cases:[['cup',-4.22],['basket',4.22]],folk:[['elder',6.818,.256,'upLeft']]},
   animal:{name:'動物室',level:'二樓西翼',hub:'landing',sign:3,wall:0xb1bb88,
     cases:[['bird',-4.22],['bear',4.22]],folk:[['teacher',-1.525,.291,'upLeft']]},
   tea:{name:'永樂茶行',level:'大稻埕',start:[0,2.926,'up'],folk:[['clothier',-6.242,.019,'right'],['dealer',6.22,.237,'left']]}
 };
 const all={
   tiger:{name:'藍地黃虎旗',type:'歷史室　／　摹本意象',focus:'回頭的虎',turn:[-.09,.088],
     note:'一八九五年，臺灣民主國用過這面旗幟。館裡收藏的是高橋雲亭在一九〇九年照著原旗畫的摹本。',detail:'看牠的尾巴，快繞成一個圈了。阿泉沿著虎背比了一遍，才發現虎頭也朝後轉。',source:'https://collections.culture.tw/ntm_collectionsweb/Collection?GID=MNMWMIM7M2'},
   map:{name:'康熙臺灣輿圖',type:'歷史室　／　清代圖卷局部',focus:'河口的小舟',turn:[0,0],
     note:'這幅長卷沿著臺灣西部畫下山川和聚落。眼前只展開一小段，山頭用青綠染過，屋子一間間排在岸邊。',detail:'兩道水路合在一處。阿泉順著它往下看，河口下方有條小船，船上還立著一根桅桿。',source:'https://tcmb.culture.tw/zh-tw/detail?id=20100614000001&indexCode=BOCH_CountryCulture_61'},
   spring:{name:'北投石',type:'地質礦物室　／　北投溪',focus:'石上的條紋',turn:[-.21,.082],
     note:'北投溪的溫泉水流過石塊，帶來的礦物慢慢沉積在表面。岡本要八郎在此發現的礦物，後來以北投為名。',detail:'從側面看，底下是一整塊深色石頭，上面那幾道薄薄的淺黃、乳白色，才是後來長上去的。',source:'https://tcmb.culture.tw/zh-tw/detail?id=308819&indexCode=Culture_Object'},
   sulphur:{name:'自然硫',type:'地質礦物室　／　火山噴氣孔',focus:'針尖上的光',turn:[-.87,.396],
     note:'靠近火山噴氣孔，含硫的氣體冷卻後，會結出一簇簇黃色的硫磺。',detail:'轉一點角度，幾根細針先亮了，旁邊的又暗下去。原來每根針都有自己的稜面。',source:'https://ws.moi.gov.tw/Download.ashx?n=77yI5Zau5YWD5Zub77yJ54Gr5bGx6KeA5ris5a6I6ZaA5ZOhLeaVmeWtuOa1geeoiy5wZGY%3D&u=LzAwMS9VcGxvYWQvT2xkRmlsZV9ZTVNOUC9jb250X2F0dC8wMzI4YjJlMS03OWIyLTQ4YmYtOTM1MC02YjFjZGFmY2I0ZGIucGRm#page=7'},
   hat:{name:'婆羅洲竹笠',type:'南洋室　／　今馬來西亞沙巴一帶',focus:'笠頂的花紋',turn:[.1,1.318],
     note:'當時的「南洋室」收集東南亞等地的器物。這頂遮陽笠參考婆羅洲的編織工藝，以深淺不同的篾條作出花紋。',detail:'從上面看，菱形一個接一個，剛好圍成一個圈。轉到低處，整圈花紋又順著斜面落下去。',source:'https://collections.culture.tw/ntm_collectionsweb/Collection?GID=M4MIMHM2'},
   cup:{name:'排灣族連杯',type:'原住民族文物室　／　木雕',focus:'兩個杯口',turn:[-.06,1.045],
     note:'兩只杯子連著中間的橫木，從同一塊木頭刻出。共飲的兩人要配合彼此的動作，一起舉杯。',detail:'阿泉比了比兩端的握把。「要是我先喝快了，另一頭的人，怕是得換件衣裳了。」',source:'https://collections.culture.tw/ntm_collectionsweb/Collection?GID=MEM1M8MW'},
   basket:{name:'藤編背籃',type:'原住民族文物室　／　編織示意',focus:'背後的繫帶',turn:[2.958,.292],
     note:'削薄的藤篾既輕又韌，能彎成籃身，較粗的材料則用來補強。各地的背籃，形狀和背法也各有不同。',detail:'轉過來才看到兩條繫帶。空出兩隻手，上山時就能扶著樹幹，搬東西也方便些。',source:'https://www.taiwan.nps.gov.tw/home/zh-tw/topic/18577'},
   bird:{name:'帝雉',type:'動物室　／　雄鳥標本',focus:'黑白尾羽',turn:[-.12,.313],
     note:'臺灣山林裡的帝雉，雄鳥眼旁一抹紅，藍黑色的羽毛帶點光澤。收起翅膀，身側還露出白色的翼帶。',detail:'阿泉拿手掌隔空量了量。光是那截一道黑、一道白的長尾巴，就比身子還長。',source:'https://www.ymsnp.gov.tw/ch/florafauna/birds/339'},
   bear:{name:'臺灣黑熊',type:'動物室　／　獸類標本',focus:'胸前月牙',turn:[0,.04],
     note:'黑熊的耳朵圓，吻部長，黑色厚毛裡最容易認的，就是胸前那道白色的斑紋。',detail:'從正面看，白紋向兩肩彎上去。阿泉在手帖上畫了一彎月，添上兩個圓耳朵。',source:'https://www.taiwan.nps.gov.tw/home/zh-tw/eco-gallery/21318.html'}
 };
 const remarks={
   lobby:[['女學生','我一進來就仰著頭，差點踩掉先生的木屐。你也抬頭瞧瞧。','想找那面老虎旗？從這裡進去，左邊第一櫃。'],
     ['看展的先生','外頭都在等放送。趁人少，我帶孩子來看石頭。','他堅持北投石是糖糕，隔著玻璃還聞了半天。']],
   history:[['戴帽的先生','這河邊的小屋子，我兒子說像我們家。我哪買得起這麼大的院子。','看這圖，先找水路。舟子比你我都認得路。']],
   earth:[['車伕','早上拉人去北投，車子顛得厲害。那裡的石頭倒是好命，躺在這兒吹風。','那頂笠，若是我的就好了。橋頭等客，連棵遮蔭的樹都沒有。']],
   landing:[['寫生的姑娘','別動，借我畫個背影。……好了，多謝，你可以去看黑熊了。','欄杆一根一根的，畫得我手都痠了。']],
   craft:[['參觀的阿婆','你瞧杯口。兩個人得一樣慢才行，趕著喝，誰也喝不到。','籃子最先磨壞的地方常常是底。你看人家怎麼收的邊。']],
   animal:[['女學生','老師教我畫帝雉，畫完才發現，紙上還得留半張給尾巴。','那頭熊胸口有個記號，你也瞧見了嗎？']],
   tea:[['揀茶的阿姊','指尖輕些。梗挑掉就好，別把好茶也揉碎了。','等忙完這一篩，我也想出去聽聽那個會唱歌的箱子。'],
     ['茶行夥計','今天這單要六兩。你量好，我來綁紙包。','紙摺成四角，棉線繞兩圈。手一鬆，半天就白忙啦。']]
 };
 const together={
   tiger:'阿桂揪了揪阿泉的袖口。「你剛才也這麼回頭。找什麼？」\n「看妳跟上了沒。」',
   map:'「瞧，那裡有條船。」\n阿泉湊近玻璃。阿桂笑了。「找了半天，還說自己在河邊長大的。」',
   spring:'阿泉說像糕餅，阿桂數著那幾層，笑道「切給你可以，這一塊你自己咬。」',
   sulphur:'阿桂指著最亮的一簇。「我娘的針線包要是也這麼黃，就不怕掉了找不到。」',
   hat:'阿桂隔著玻璃用手指繞了一圈。「這一圈花，拿來繡書袋的邊，倒剛好。」',
   cup:'「兩個人一齊喝，誰說了算？」\n阿桂看了看他握杯的手勢。「我說停，你就停。先從走路試起。」',
   basket:'阿桂回頭看背帶。「你那個書袋也該多縫一條。跑幾步就甩到我了。」',
   bird:'「要是我也拖這麼長的尾巴呢？」\n「那可好。」阿桂說，「你又跑快了，我一腳就踩住。」',
   bear:'「你看牠胸口那彎月。」\n阿泉看看黑熊，又看看阿桂。「妳上回替我補的那一針，也彎成這樣。」'
 };
 const wings=Object.keys(rooms).filter(k=>rooms[k].cases);
 function pins(room,order=''){
   const data=rooms[room];
   const pin=(id,label,x,z,y,bz,kind)=>({id,label,x,z,y,bz,kind});
   if(Visits.has(room))return Visits.pins(room);
   if(room==='tea'){
     const tasks=order==='ready'?[pin('takeTea','拿茶',2.964,.143,2.77,-1.731,'parcel')]:
       order==='held'?[]:[pin('sort','揀茶',-4.428,.143,2.088,-2.1,'task'),pin('weigh','秤茶',4.421,.143,3.202,-2.1,'task')];
     // Keep the floor sign clear of the player who enters in the middle.
     const exit=pin('street',order==='held'?'送茶出門':'出門',0,3.87,.875,3.748,'exit');
     exit.labelX=-1.934;
     return [...tasks,exit];
   }
   if(data.cases)return data.cases.map(([id,x])=>pin(id,all[id].name,x,.366,3.835,-1.162,'case'));
   const upper=room==='landing';
   return [pin(upper?'craft':'history',upper?'原住民族文物':'歷史室',-7.319,-.963,2.811,-2.692,'room'),
     pin(upper?'lobby':'landing',upper?'下樓':'上二樓',0,upper?5.467:-4.856,upper?.028:1.862,upper?3.918:-3.157,'room'),
     pin(upper?'animal':'earth',upper?'動物室':'地質・南洋',7.319,-.963,2.811,-2.692,'room')];
 }
 return {rooms,all,remarks,together,wings,pins,postcards:'https://collections.nmth.gov.tw/CollectionContent.aspx?a=132&rno=2002.007.1256',floorPlan:'https://file.moc.gov.tw/Download.ashx?icon=.pdf&n=NGNmNDhkYjAtY2M3NC00MGY2LWI2Y2EtZjE0ZmU5YmY3YmM5LnBkZg%3D%3D&u=LzAwMS9VcGxvYWQvT2xkRmlsZXMvQWRtaW5VcGxvYWRzL2ZpbGVzLzIwMTkxMi80Y2Y0OGRiMC1jYzc0LTQwZjYtYjZjYS1mMTRmZTliZjdiYzkucGRm#page=28',
   teaPhoto:'https://collections.nmth.gov.tw/CollectionContent.aspx?a=132&rno=2004.021.0677.0013'};
})();
