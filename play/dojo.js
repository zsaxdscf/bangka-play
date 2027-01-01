'use strict';
// A set stores references to techniques. Ownership is inferred from the same
// unique stamps, receipts and trial wins used for the rest of the journey.
const Dojo=(()=>{
 const slots={fist:'拳',kick:'腿',guard:'架',ult:'絕'};
 const sets=['廟口','飛燕','金獅'];
 const catalog={
   fist:[
     ['廟口連拳','第三拳擊倒。撞上藍架時，改用「靠」或繞背。'],
     ['飛燕快拳','四拳快攻，末掌擊退。適合貼身搶先手。','seals',1],
     ['金獅崩拳','兩記重拳。第二拳可打碎鐵架，起手較慢。','wins',2]
   ],
   kick:[
     ['掃堂腿','接拳可掃倒對手，跑動中可飛踢。'],
     ['燕雙飛','躍起連踢兩次，跑動時跳得更遠。','seals',3],
     ['盤根腿','貼地掃倒前方一大片，方便追上去扛人。','seals',5]
   ],
   guard:[
     ['廟口守勢','原地點架，抓準時機就能架開。按住防守，移動中按可閃身。'],
     ['掠影步','一閃越過震地圈。退得遠，原地架開時機較短。','paid',1],
     ['金剛架','出手早些也能架開對手，閃身距離較短。','paid',2]
   ],
   ult:[
     ['燕子穿簾','旋身躍起，連打周圍的對手三次。'],
     ['飛燕穿雲','向前急進，連擊四次，適合對付單人。','wins',1],
     ['金獅撼地','蓄力震地，擊倒大範圍敵人，收招較慢。','wins',3]
   ]
 };
 // The regular tap has the 302 ms window selected in the lab.
 // Shadow step trades timing for reach. Iron guard still rewards an earlier read.
 const guards=[{parry:.302,range:1.89,inv:.251},{parry:.135,range:3.34,inv:.355},{parry:.36,range:1.26,inv:.202}];
 const fists=[['jab','cross','hook'],['sting','whip','peck','flashPalm'],['crush','breaker']];
 const kicks=['kick','twin','scythe'],supers=['special','storm','quake'];
 const hand=i=>i?'乙':'甲';
 const kit=()=>game.book.sets[game.book.active];
 const name=()=>sets[kit().fist]&&Object.keys(slots).every(k=>kit()[k]===kit().fist)?sets[kit().fist]:'混搭';
 const move=k=>catalog[k][kit()[k]][0];
 const guard=()=>guards[kit().guard];
 const ultimate=()=>supers[kit().ult];
 const current=()=>hand(game.book.active)+'・'+name();
 function allows(k,i){
   return !!catalog[k]?.[i]&&(!i||game.book.forms.includes(k+i));
 }
 function need(k,i){
   return i?Training.routes[k+i][0]:'初始招式';
 }
 function drop(which,n){
   for(const [k,rows] of Object.entries(catalog)){
     for(const [name,,track,num] of rows)if(which==='wins'&&which===track&&n===num)return name;
   }
   return '';
 }
 function restore(data){
   const b=game.book;
   b.active=data?.active===1?1:0;
   b.autoPair=data?.autoPair!==false;
   b.sets=[0,1].map(i=>{
      const old=data?.sets?.[i],out={};
      for(const key of Object.keys(slots)){
        const v=old?.[key];
        out[key]=Number.isInteger(v)&&allows(key,v)?v:0;
      }
      out.art=b.known.includes(old?.art)?old.art:b.equipped;return out;
   });
   sync();
 }
 function sync(){
   const b=game.book;
   // A new player's second set gathers the first complete alternate style.
   // Once they make it their own, collecting a move never overwrites a choice.
   if(b.autoPair)for(const k of Object.keys(slots))b.sets[1][k]=allows(k,1)?1:0;
   b.equipped=kit().art;hero.style=kit().fist;
 }
 function changed(){
   hero.chain=0;hero.comboAt=-10;
   sync();Story.remember();sound('ui');
 }
 function equip(slot,i){
   const b=game.book;
   if(!allows(slot,i))return false;
   if(b.active===1)b.autoPair=false;
   kit()[slot]=i;changed();return true;
 }
 function setArt(key){
   const b=game.book;
   if(!b.known.includes(key))return;
   kit().art=key;
   for(const v of b.sets)if(!v.art)v.art=key;
   b.equipped=key;
 }
 function preset(i){
   if(!Object.keys(slots).every(k=>allows(k,i)))return false;
   if(game.book.active===1)game.book.autoPair=false;
   for(const k of Object.keys(slots))kit()[k]=i;
   changed();return true;
 }
 function select(i){
   if(i!==0&&i!==1||i===game.book.active)return;
   game.book.active=i;changed();
 }
 function swap(){
   if(game.mode!=='play'||game.roam||!hero.hp)return;
   const b=game.book;
   if(Object.keys(b.sets[0]).every(k=>b.sets[0][k]===b.sets[1][k])){
     Book.open('sets');return;
   }
   select(1-b.active);
   notice(current()+'　'+move('fist')+'／'+move('kick'),1.6);
 }
 function strike(a,k,quick,running){
   const chosen=kit(),chain=quick?a.chain:0;
   if(a.hold){a.chain=0;return 'staff';}
   if(k==='kick'){
     const key=chosen.kick?kicks[chosen.kick]:running?'fly':chain?'sweep':'kick';
     a.chain=key==='kick'?1:0;return key;
   }
   const sequence=fists[chosen.fist],index=chain<sequence.length?chain:0;
   a.chain=(index+1)%sequence.length;
   return sequence[index];
 }
 function updateHud(){
   const button=byId('swapSet'),b=game.book;
   button.hidden=game.roam||!b.forms.length&&b.known.length<2;
   if(game.roam)return;
   const v=kit(),id=[b.active,v.fist,v.kick,v.guard,v.ult,v.art].join('-');
   if(button.dataset.loadout===id)return;
   button.dataset.loadout=id;button.querySelector('b').textContent=current();
   button.title='切換至'+hand(1-b.active)+'套（R）';
   button.setAttribute('aria-label',current()+'，'+button.title);
   for(const [key,type] of Object.entries(slots)){
     const el=byId(key);
     el.dataset.form=v[key];
     el.title=move(key);el.setAttribute('aria-label',type+'，'+move(key));
   }
 }
 return {slots,sets,catalog,hand,kit,name,move,current,guard,ultimate,allows,need,drop,restore,sync,equip,setArt,preset,select,swap,strike,updateHud};
})();
