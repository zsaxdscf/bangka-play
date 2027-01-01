'use strict';
// Journal voices are fictional. Each entry's independent camera is derived
// from eye, aim and vertical focal scale, so it is also usable in free play.
const stations=[
 {id:'park',name:'寺前公園',seal:'園',x:4.182,z:39.26,npc:0,face:'right',verb:'問景',speaker:'女先生・雪枝',
  words:'「你阿公說的那口蓮花池就在這裡。如今鋪了路，種了樹，孩子下課都跑來玩。」',
  view:[[1.108,12.708,73.182],[0,3.244,21.642],3.47],caption:'越過寺前公園的樹梢',source:'park'},
 {id:'market',name:'露店',seal:'市',x:-7.521,z:26.402,npc:1,face:'left',verb:'買香',speaker:'賣香的阿嬤',
  words:'「一早就去拳館練功啊？幫我顧一下香攤。我去叫賣甘蔗的，給你留兩節甜的。」',
  view:[[19.08,1.982,31.512],[6.606,3.54,18.361],1.721],caption:'廟埕右前方的甘蔗攤車',source:'side'},
 {id:'street',name:'石燈籠',seal:'燈',x:10.303,z:26.935,npc:2,face:'right',verb:'問路',speaker:'車伕・水旺',
  words:'「客人說在龍山寺口等，哪知兩座石燈籠，一人等一邊！你替我看一眼，西邊有沒有人招手？」',
  view:[[-9.06,2.58,38.343],[.598,4.837,10.51],1.927],caption:'越過低石欄看十一開間',source:'front'},
 {id:'dragon',name:'龍門',seal:'龍',x:17.242,z:17.693,npc:3,face:'left',verb:'請教',speaker:'米行掌櫃・許先生',
  words:'「抬頭看，正中三間的屋簷高了一截。來，跟我走右手的龍門，進去就看見鐘樓了。」',
  view:[[15.902,7.292,25.482],[17.02,4.316,12.823],2.126],caption:'龍門的四垂頂與洗石子山牆',archiveCaption:'龍門在舊照最右側，僅一部分入鏡',source:'bwf'},
 {id:'gate',name:'三川殿',seal:'井',x:0,z:7.741,mark:[0,3.401,7.6],face:'up',verb:'仰望',speaker:'三川殿・藻井',
  words:'你在兩根銅龍柱間停下。抬頭看，一層層斗栱收進八角深井，連光也被切成細細的八瓣。',
  view:[[0,1.313,9.182],[0,5.733,7.674],1.158],caption:'在三川殿下仰望八角藻井',source:'temple'},
 {id:'bell',name:'東鐘樓',seal:'鐘',x:13.472,z:-3.191,mark:[15.19,2.361,-3.129],face:'right',verb:'聽鐘',speaker:'東護龍・鐘樓',
  words:'東邊是鐘，西邊是鼓。你跟著鐘聲吐一口氣，等聲音散盡，再慢慢收拳。',
  view:[[-3.814,2.774,-15.984],[20.593,6.283,-3.238],4.31],caption:'從月臺望六角轎頂鐘樓',source:'bell'},
 {id:'main',name:'正殿月臺',seal:'殿',x:-1.073,z:-7.266,npc:4,face:'left',verb:'合十',speaker:'知客師父',
  words:'「少年仔，從路上走來，鞋底都是沙。上月臺前，放輕腳步。你看，香煙這才往上直直地去。」',
  view:[[-14.424,4.282,11.766],[-.635,6.329,-22.25],3.32],caption:'戰前正殿的重簷與月臺',source:'main'},
 {id:'rear',name:'後殿',seal:'后',x:3.555,z:-40.074,npc:5,face:'right',verb:'招呼',speaker:'布店店員・阿琴',
  words:'「我替阿母來拜媽祖。她講後殿的門楣像半輪日頭，我每回來，都忍不住數一遍。」',
  view:[[4.326,2.138,-37.418],[0,2.859,-46.373],1.646],caption:'後殿門上的放射形格扇',source:'rear'},
 {id:'tiger',name:'虎門',seal:'虎',x:-17.087,z:17.431,npc:6,face:'right',verb:'會友',speaker:'拳館師兄・阿河',
  words:'「書包先放我這。沿著一排石欄走，腳步輕一點，再快也別把埕裡的麻雀驚著。」',
  view:[[-21.124,10.987,25.552],[-12.948,6.464,13.542],1.939],caption:'虎門外斜看三川殿',archiveCaption:'看舊照左側，虎門的前後兩道屋脊',source:'fence'}
];
const homeView={id:'home',view:[[.2,7.522,50.342],[0,3.597,21.25],2.681],caption:'昭和十一年，艋舺龍山寺',source:'old'};
const pressView={id:'press',view:[[0,4.033,20.59],[0,6.526,-20.8],4.859],caption:'報上所見的正殿正面',source:'revival',walkTo:'main'};
const plates=[homeView,...stations,pressView];
