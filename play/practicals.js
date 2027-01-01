'use strict';
// The selected lab boards and the optional paper flower. Keep the
// illustrations within this module so the game does not load the lab shell.
const PracticalLessons=(()=>{
  const move=(value,text,chosen=false,disabled=false,more='')=>
    `<button type="button" class="move ${chosen?'chosen ':''}${more}" data-move="${value}" ${disabled?'disabled':''}>${text}</button>`;
  const svg=(box,content,label,cls='')=>`<svg class="${cls}" role="img" aria-label="${label}" viewBox="${box}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
  const defs=`<svg class="press-defs" aria-hidden="true" width="0" height="0" style="position:absolute;pointer-events:none"><defs>
    <radialGradient id="juicy" cx="64%" cy="68%" r="80%"><stop stop-color="#cb422d"/><stop offset=".7" stop-color="#df5c3c"/><stop offset="1" stop-color="#ba392c"/></radialGradient>
    <linearGradient id="paperstock" x1=".3" x2=".7" y2="1"><stop stop-color="#fff0c4"/><stop offset="1" stop-color="#e1bf77"/></linearGradient>
    <linearGradient id="rind" x1="0" x2="1" y2="1"><stop stop-color="#285443"/><stop offset=".48" stop-color="#5c8043"/><stop offset=".62" stop-color="#335e38"/><stop offset="1" stop-color="#193b31"/></linearGradient>
    <filter id="fiber" x="0" y="0" width="100%" height="100%"><feTurbulence baseFrequency=".69" numOctaves="3" stitchTiles="stitch" seed="13" type="fractalNoise"/><feColorMatrix type="saturate" values="0"/></filter>
    <path id="seed" d="M0-4Q5 3 0 5Q-4.4 3 0-4Z" fill="#351f18" stroke="#732e1b" stroke-width=".6"/>
    <g id="melon-block">
      <rect width="100" height="100" fill="#104b42"/><path d="M2 2H98V98H2Z" stroke="#e5c77c" stroke-width="1.5" fill="none"/>
      <path fill="url(#paperstock)" d="M6 6H100L100 100H6Z"/>
      <path d="M9 10Q33 27 28 41Q15 32 9 10M10 9Q25 12 41 28Q26 33 10 9" fill="#2c6346"/>
      <g stroke="#e9be68" fill="none" stroke-width=".75"><path d="M11 12Q27 28 29 41M13 11L40 29"/></g>
      <path fill="#9c5d25" d="M7 58Q5 43 18 46Q26 51 14 57Q11 50 17 51Q14 47 11 51Q9 53 9 57ZM58 7Q43 5 46 18Q51 26 57 14Q50 11 51 17Q47 14 51 11Q53 9 57 9Z"/>
      <path d="M9 100A91 91 0 0 1 100 9V100Z" fill="url(#rind)" stroke="#142e22" stroke-width="1.15"/>
      <path d="M15 100A85 85 0 0 1 100 15" stroke="#9ab55e" stroke-dasharray="6 2 1 3" stroke-width="6" opacity=".73" fill="none"/>
      <path d="M20 100A80 80 0 0 1 100 20V100Z" fill="#ede4ac"/>
      <path d="M25 100A75 75 0 0 1 100 25V100Z" fill="url(#juicy)"/>
      <path d="M30 100A70 70 0 0 1 100 30" fill="none" stroke="#f1ad76" stroke-width="2.3" opacity=".62"/>
      ${[.17,.43,.69,.97,1.25,1.48].map((a,i)=>`<use href="#seed" transform="translate(${100-56*Math.cos(a)} ${100-56*Math.sin(a)}) rotate(${a*57.3+90+(i%2?12:0)})"/>`).join('')}
      <path d="M53 98Q55 53 98 54M63 97Q65 65 98 63M81 98Q82 84 96 82" fill="none" stroke="#fca476" opacity=".52" stroke-width="1.7" stroke-dasharray="8 2 3 1"/>
      <circle fill="#f1b776" cx="46" cy="30" r="2"/><circle fill="#f1b776" cx="30" cy="46" r="2"/>
      <path d="M66 98H98V66" fill="none" stroke="#822419" opacity=".15" stroke-width="2"/>
    </g>
  </defs></svg>`;
  function tile(q){
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#melon-block" transform="rotate(${q*90} 50 50)"/></svg>`;
  }
  function cloth(turn,dim=4){
    let art='';
    for(let y=0;y<dim;y++)for(let x=0;x<dim;x++)art+=`<use href="#melon-block" transform="translate(${x*100} ${y*100}) rotate(${turn[(y%2)*2+x%2]*90} 50 50)"/>`;
    return svg('0 0 '+dim*100+' '+dim*100,art,'連續印花預覽','cloth');
  }
  const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const label=(text,small=false)=>`<div class="${small?'case-detail':'case-caption'}">${text}</div>`;
  const letters='甲乙丙丁戊己庚辛壬癸';
  const gears=[[0,1],[0,2],[2,3]];
  function turn(s,n){
    const [a,b]=gears[n];
    s.tiles[a]=(s.tiles[a]+1)%4;s.tiles[b]=(s.tiles[b]+3)%4;
    s.moved=n;
  }
  function pulp(s){
    const fruit=new Map();
    for(let j=0;j<6;j++)for(let i=0;i<6;i++){
      const n=s.tiles[(i%2)+2*(j%2)],x=i+ +(n===0||n===3),y=j+ +(n===1||n===0);
      const k=x+':'+y;fruit.set(k,1+(fruit.get(k)||0));
    }
    const middle=[...fruit].filter(([pair])=>!pair.split(':').some(a=>a==='0'||a==='6'));
    return {whole:middle.filter(([,n])=>n===4).length,broken:middle.filter(([,n])=>n!==4).length};
  }
  function fabric(s,win){
    if(win){
      const crosses=each(4,i=>`<g transform="translate(${200+200*(i%2)} ${200+200*(i>>1)})">
        <circle r="93" fill="none" stroke="#ffe696" stroke-width="5" stroke-dasharray="8 5"/>
        <circle r="25" fill="#f9e7ba" stroke="#984024" stroke-width="3"/>
        <text y="11" text-anchor="middle" fill="#873321" font-size="36" font-weight="bold">${i+1}</text></g>`);
      return `<div class="textile counted">${cloth(s.tiles,6)}${svg('0 0 600 600',crosses,'四顆完整的瓜分別在四個接縫交點','fabric-seams')}</div>`;
    }
    const inPair=(i)=>gears[s.moved]?.includes(i);
    return `<div class="loom"><div class="wheels">
      <div class="press-blocks">${s.tiles.map((v,i)=>`<div class="block${inPair(i)?' used':''}">${tile(v)}</div>`).join('')}</div>
      <small>木版 · 四片一組</small></div>
      <div class="sample">
       <div class="textile">${cloth(s.tiles,6)}${s.seams?svg('0 0 600 600','<path d="M200 0V600 M400 0V600 M0 200H600M0 400H600" fill="none" stroke="#10283a" stroke-width="9"/><path d="M200 0V600 M400 0V600 M0 200H600M0 400H600" fill="none" stroke="#ffebaa" stroke-dasharray="15 8" stroke-width="6"/>','九次落印的接縫','fabric-seams'):''}</div>
       <small>花布 · 連印九次</small>
      </div></div><div class="loom-controls">${gears.map(([a,b],i)=>move('gear'+i,`<svg viewBox="0 0 42 42" aria-hidden="true">${each(4,k=>`<rect x="${k%2*20+2}" y="${(k>>1)*20+2}" width="18" height="18" rx="2" fill="${k===a||k===b?'#b74b2d':'#cdb990'}"/>${k===a||k===b?`<text x="${k%2*20+11}" y="${(k>>1)*20+16}" text-anchor="middle" font-size="16" fill="#fff6cf">${k===a?'↻':'↺'}</text>`:''}`)}</svg>${['上輪','左輪','下輪'][i]}`,s.moved===i)).join('')}</div>`+
        label(`${move('seams',s.seams?'隱藏接縫':'看看接縫',s.seams)}`,true);
  }
  const prints=[
    ['校門','モン','','<path d="M13 58V9H23V58M77 58V9H87V58M7 9H93M23 21H77V58H23ZM50 21V58M30 22V55M41 22V55M59 22V55M70 22V55"/>'],
    ['汽車','ジドウシャ','ス','<path d="M9 48V31L27 29L35 14H65L75 30L90 34V48H9ZM31 29H72M50 13V29"/><circle cx="26" cy="49" r="8" fill="#faedcc"/><circle cx="72" cy="49" r="8" fill="#faedcc"/>'],
    ['西瓜','スヰクヮ','モ','<ellipse cx="50" cy="34" rx="34" ry="24"/><path d="M43 10Q13 35 43 57M48 10Q32 33 48 58M56 10Q80 33 56 58M63 12Q95 33 62 56M50 10Q55 3 45 3"/>'],
    ['暑假','ナツヤスミ','ス','<path d="M27 42H86L75 55H36Z M53 42V7L77 36H54 M48 13L31 36H48Z M6 58Q20 54 33 58T60 58T94 58"/><circle cx="16" cy="16" r="8"/>'],
    ['墨','スミ','ミ','<path d="M15 24H64V54H15Z M23 25V15H53V25 M18 14H57V8H18Z"/><path d="M51 52L71 32L82 13L90 17L75 41L51 52Z" fill="#5c695b"/>']
  ];
  const shuffled=[1,3,0,4,2];
  function proofCard(s,i,win){
    const [noun,kana,ink,drawing]=prints[i],flip=!win&&s.flip[i];
    const front=svg('0 0 100 67',`<g stroke="#294839" fill="none" stroke-width="3.1" stroke-linejoin="round">${drawing}</g>`,noun)+`<b lang="ja">${kana}</b>`;
    if(win){
      const next=s.stack[s.stack.indexOf(i)+1],letter=prints[next]?.[2];
      const word=letter?kana.replace(letter,`<mark>${letter}</mark>`):kana;
      return `<div class="proof-card"><div class="turn-sheet">${front.replace(kana,word)}
        <em>${ink?'背面沾到「'+ink+'」':'背面乾淨'}</em></div><strong>${s.stack.indexOf(i)+1}　${noun}</strong></div>`;
    }
    return `<div class="proof-card${flip?' flipped':''}">
       <button data-move="flip${i}" class="turn-sheet" aria-label="${noun}，${flip?(ink?'反印的'+ink:'背面乾淨'):kana}，翻到${flip?'正面':'背面'}">
         ${flip?`<small>${noun}背面</small><span lang="ja" class="ghost">${ink||'　'}</span><i>${ink?'沾印':'乾淨'}</i>`:front}
         <em>${flip?'翻回正面':noun+' · 翻面'}</em>
       </button>${move('add'+i,s.stack.includes(i)?'第 '+(s.stack.indexOf(i)+1)+' 張':'放入',s.stack.includes(i))}
     </div>`;
  }
  function proofs(s,w){
    const order=w?s.stack:shuffled;
    const cards=`<div class="proof-set${w?' ordered':''}">${order.map(i=>proofCard(s,i,w)).join('')}</div>`;
    if(w)return cards+label('紅字就是印到下一張背面的字。',true);
    return cards+`<div class="proof-order"><span>先</span>${each(5,j=>{const k=s.stack[j];return move('drop'+j,k==null?'·':prints[k][0],k!=null,k==null)})}<span>後</span></div>`+
      label(move('all',s.flip.every(Boolean)?'全翻正面':'全翻背面'),true);
  }

  const lessons=[
    {id:'melon',title:'九次印四顆',who:'wenhuo',subject:'圖畫 · 連續紋樣',place:'北二中 · 圖畫教室',
      line:'我才轉了右上角，左上角就跟著跑。阿泉，換你試！',
      intro:'讓布上剛好有四顆完整的西瓜',
      rule:'同一塊木版印三排，每排三次。只有布邊可以切到西瓜，布中央的瓜都得拼圓。',
      caption:'畫帖裡的西瓜',refs:['melon','article','book'],
      provenance:'1935 年公學校《初等圖画》第一冊第六圖畫的是整顆西瓜。楊孟哲的文章另有西瓜連續圖案的例子。這裡的齒輪和四顆瓜的條件是遊戲設計。',
      setup:()=>({tiles:[3,0,0,3],moved:-1,seams:false}),
      desk:fabric,run(s,a){if(a==='seams')s.seams=!s.seams;else turn(s,+a.at(-1))},
      check:s=>{const r=pulp(s);return !r.broken&&r.whole===4},
      hints:['如果在木版正中央拼出一顆瓜，整匹布就會有九顆。瓜心還能放在哪裡？','按「看看接縫」。布上有幾處是四次印花交會的地方？','把四片紅色的直角各自轉向木版的外角。先用上輪和下輪調右邊兩片，最後再調左輪。'],
      error:s=>{const r=pulp(s);return r.broken?'布中間還有瓜皮沒接上。沿著綠色的弧線看一圈。':`現在有 ${r.whole} 顆完整的瓜。再想想，瓜心能落在哪裡？`},
      why:'九次印花只有四個十字交點。每個交點都讓四片瓜合成一顆，正好四顆。',action:'數數看'},
    {id:'type',title:'還沒乾的墨',who:'wenhuo',subject:'圖畫 · 觀察',place:'北二中 · 印刷桌',
      line:'剛印好的五張圖卡讓風吹散了。好在墨還沒乾，瞧瞧紙背！',
      intro:'照印刷順序排好五張圖卡',
      rule:'每印好一張就正面朝上疊上去。除了最底下那張，每張背面都沾到下一層的一個反字。從最早印的排起，只看字形就行。',
      caption:'原畫帖的圖與字',refs:['gate','car','melon','summer','book'],
      provenance:'門、汽車、西瓜沿用《初等圖画》的題字，暑假取自第八圖題名。「墨」和紙背的沾印是謎題設計。卡片由遊戲另繪。',
      setup:()=>({flip:Array(5).fill(false),stack:[]}),desk:proofs,
      run(s,a){const i=+a.at(-1);if(a==='all')s.flip.fill(!s.flip.every(Boolean));else if(a.startsWith('flip'))s.flip[i]=!s.flip[i];
        else if(a.startsWith('drop'))s.stack.splice(i,1);else if(s.stack.includes(i))s.stack.splice(s.stack.indexOf(i),1);else s.stack.push(i)},
      check:s=>s.stack.length===5&&s.stack.every((k,i)=>i===0?!prints[k][2]:prints[s.stack[i-1]][1].includes(prints[k][2])),
      hints:['先找背面最乾淨的那張。它下面有沒有別的紙？','背面的字左右相反。找一找，哪張圖卡的正面印著這個字？','校門在最底下。汽車正面的字沒沾到任何一張背面，所以它得放最後。中間三張，可以先找「ミ」從哪裡來。'],
      error:s=>s.stack.length<5?'還有圖卡沒放進順序欄。':'有一張紙背的墨跡，和前一張的字對不上。同一個字可能有好幾個出處。',
      why:'校門背面乾淨，排第一。它的「モ」印在西瓜背面。再看墨那張，背面的「ミ」只能來自暑假。汽車的字沒沾到別張紙，所以排最後。',action:'核對順序'}
  ];
  const screens=[[168,46,21],[48,111,22],[132,164,21]];
  const posts=[24,120,216],towers=Array.from({length:9},(_,i)=>[48+72*(i%3),88+54*Math.floor(i/3)]);
  const positions=['左','中','右'];
  function blocked(post,box,remove=-1){
    const [x,y]=towers[box],from=posts[post];
    const w=screens.findIndex(([a,b,r],i)=>i!==remove&&b<y&&Math.abs((from+(x-from)*b/y)-a)<=r);
    if(w<0)return null;
    return [from+(x-from)*screens[w][1]/y,screens[w][1]];
  }
  function views(s){
    return posts.map((_,i)=>!blocked(i,s.box,s.open));
  }
  function courtPlan(s,w){
    const aim=towers[s.box],x0=posts[s.post],edge=aim&&blocked(s.post,s.box,s.open);
    const path=w?posts.map(x=>`<path d="M${x} 0L${aim.join(' ')}" stroke="#246e52" stroke-width="2.3"/>`).join(''):aim?
      `<path d="M${x0} 0L${aim.join(' ')}" fill="none" stroke="#5a3c24" stroke-dasharray="3 3" stroke-width="1.3"/>
       <path d="M${x0} 0L${(edge||aim).join(' ')}" stroke="${edge?'#ae3825':'#1b624d'}" stroke-width="2"/>`:'';
    const drawing=`<defs><pattern id="pave" width="31" height="17" patternUnits="userSpaceOnUse"><rect width="31" height="17" fill="#e7d4a6"/>
      <path d="M0 .5H31M0 8H31M0 0V8M15.5 8V17" stroke="#735634" stroke-width=".5" opacity=".4"/></pattern></defs>
      <rect width="240" height="220" fill="url(#pave)"/>
      <path d="M0 0H240M0 1V220M240 1V220M0 220H240" stroke="#76563a" fill="none" stroke-width="5"/>
      ${[0,1].map(i=>`<path d="M${i?228:12} 19V208" stroke="#577343" stroke-width="15" stroke-linecap="round" opacity=".66"/>
        ${each(15,k=>`<circle cx="${(i?227:13)+3*Math.sin(k*7)}" cy="${16+k*13}" r="${6+k%4}" fill="${['#395c42','#6b893e','#969943'][k%3]}" stroke="#c4bb78" stroke-width=".6"/>`)}`).join('')}
      ${screens.map(([x,y,r],i)=>`<g opacity="${s.open===i?.22:1}"><path d="M${x-r+2} ${y+5}h${2*r}" stroke="#6246365c" stroke-width="6"/><path d="M${x-r} ${y}h${r*2}" stroke="#482d20" stroke-width="5"/><path d="M${x-r} ${y}h${r*2}" stroke="#b76830" stroke-width="2"/><path d="M${x-r+1} ${y-6}v12M${x+r-1} ${y-6}v12" stroke="#4a2d1b" stroke-width="3"/></g>
         <text x="${x+r+5}" y="${y-7}" font-size="10" font-weight="bold" fill="#684121">${'甲乙丙'[i]}</text>`).join('')}
      ${path}
      ${posts.map((x,i)=>`<circle cx="${x}" cy="1" r="${w||s.post===i?5:3}" fill="${w?'#136752':s.post===i?'#c75034':'#2a5746'}"/>`).join('')}
      ${edge?`<circle cx="${edge[0]}" cy="${edge[1]}" r="3.5" fill="#e76437" stroke="#fff2b9"/>`:''}`;
    const status=!aim?'點一個圈試放紅球。':w?'三人都看得到球了！':`${['左邊','中間','右邊'][s.post]}看 ${s.box+1} 號圈　·　${edge?'木板擋住了':'看得見'}`;
    return `<div class="yard${w?' shown':''}"><div class="yard-map"><div class="witness-posts">${positions.map((t,i)=>w?`<b>${t}</b>`:move('post'+i,t,s.post===i)).join('')}</div>
      <div class="yard-inner">${svg('0 0 240 220',drawing,'俯視圖。九個圓圈和三片木板。'+status)}
        ${towers.map(([x,y],i)=>`<button style="left:${x/2.4}%;top:${y/2.2}%" class="seat ${s.box===i?'red':''}" data-move="box${i}" aria-pressed="${s.box===i}" aria-label="第 ${i+1} 號圈">${i+1}</button>`).join('')}</div></div>
      <div class="yard-readout"><b class="${edge?'blocked':''}" role="status">${status}</b>
        ${w?'':`<p>點上方的左、中、右試看視線。</p><div class="screen-keys">${['甲','乙','丙'].map((t,i)=>move('open'+i,s.open===i?'放回'+t:'移開'+t,s.open===i)).join('')}</div>`}
      </div></div>`;
  }
  lessons.push({id:'balcony',title:'紅球躲在哪？',who:'naoya',place:'北二中 · 理科教室',scene:'showa-school',subject:'理科 · 光與視線',
    line:'我站在左邊，明明看見一顆紅球。你們兩個真的都沒看見？',
    intro:'找出球的位置，再移開一片木板',
    rule:'紅球在某個圈的正中央。三片木板都在時，只有左邊的人看得見球。移開一片後，三人都得看見球。',
    setup:()=>({post:0,box:-1,open:-1}),desk:courtPlan,
    run(s,a){const t=a.slice(0,-1),n=+a.at(-1);s[t]=t==='open'&&s.open===n?-1:n},
    check:s=>s.box>=0&&views({...s,open:-1}).map(Number).join('')==='100'&&s.open>=0&&views(s).every(Boolean),
    hints:['先把三片木板都放回去。從左邊看不見的圈，先刪掉。','只要中間或右邊有一個人看得見，球就不在那個圈。','試最後一排。哪片木板能擋住中間和右邊的視線，卻讓左邊的人看到球？'],
    error:s=>{if(s.box<0)return '先點一個圈，試著放上紅球。';
      const [a,b,c]=views({...s,open:-1});
      if(!a)return '木板全在時，左邊的人也看不見這個圈。';
      if(b||c)return `木板全在時，${b?'中間':'右邊'}的人也看得到這個圈。`;
      return s.open<0?'再試著挪開一片木板，讓另外兩人也看到球。':'還有人看不見。試試移開另一片木板。'},
    why:'丙板剛好擋住中間和右邊看向八號圈的視線。左邊的人從縫隙就能看見，移開丙板，另外兩人也看見了。',action:'試試看'});
  // A single continuous cut across one sheet. No discarded paper, no
  // rotation. Evaluate occupied cells rather than comparing a route string.
  function pieces(s){
    return Array.from({length:40},(_,i)=>{
      const x=i%8,y=Math.floor(i/8),upper=y<s.cut[x];
      return {x:x+(upper?s.dx:0),y:y+(upper?s.dy:0),upper};
    });
  }
  function shape(s){
    const blocks=pieces(s),xx=blocks.map(o=>o.x),yy=blocks.map(o=>o.y);
    return {w:Math.max(...xx)-Math.min(...xx)+1,h:Math.max(...yy)-Math.min(...yy)+1,
      overlap:blocks.length-new Set(blocks.map(o=>o.x+':'+o.y)).size};
  }
  const rectShape=({x,y,upper},i)=>`<rect x="${x*30}" y="${y*30}" width="30" height="30" fill="${upper?'#17766f':'#155570'}" opacity=".89" stroke="#d4f4dd" stroke-width=".86"/>
      <path d="M${x*30+5} ${y*30+14+i%4}q4 -3 9 0t9 0" stroke="#e7fff0" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".33"/>`;
  function cutting(s,w){
    if(w)return finishedPool(s);
    if(!s.preview){
      const path='M0 '+s.cut[0]*30+s.cut.map((n,i)=>`V${n*30}H${(i+1)*30}`).join('');
      return `<div class="blue-sheet">${svg('0 0 240 150',pieces({...s,dx:0,dy:0}).map(rectShape).join('')+`<path d="${path}" fill="none" stroke="#773c1c" stroke-width="4"/><path d="${path}" fill="none" stroke="#ffdc72" stroke-width="2.4" stroke-dasharray="5,2"/>`,'八欄五排的藍紙，黃線是剪線')}${each(8,x=>each(4,y=>`<button class="cut-point ${s.cut[x]===y+1?'pinned':''}" aria-label="第 ${x+1} 欄從上面留 ${y+1} 格" data-move="at-${x}-${y+1}" aria-pressed="${s.cut[x]===y+1}" style="left:${x*12.5}%;top:${(y+1)*20}%"><i></i></button>`))}</div>`;
    }
    const list=pieces(s),r=shape(s),seen=new Set();
    const paper=list.map((o,i)=>{
      const k=o.x+':'+o.y,dup=seen.has(k);seen.add(k);
      return rectShape(o,i)+(dup?`<path transform="translate(${o.x*30},${o.y*30})" d="M5 5L25 25M5 25L25 5" stroke="#ff9570" stroke-width="4"/>`:'');
    }).join('');
    const guides=each(15,i=>`<path d="M${(i-3)*30} -60v270" stroke="#85613355"/>`)+each(10,i=>`<path d="M-90 ${(i-2)*30}h420" stroke="#85613355"/>`);
    return `<div class="pool-cutting">${svg('-94 -64 428 278',`<rect x="-90" y="-60" width="420" height="270" fill="#f8eed3"/>${guides}${paper}`,'拼接後的藍紙，橘色叉表示重疊')}</div>`+
      label(`外框 ${r.w} × ${r.h}　／　重疊 ${r.overlap} 格`)+
      `<div class="cut-controls">${move('back','重畫剪線')}${['←','→','↑','↓'].map((str,i)=>move('shift'+i,str,false,[s.dx<=-3,s.dx>=3,s.dy<=-2,s.dy>=2][i])).join('')}</div>`;
  }
  function finishedPool(s){
    // The tiles are the player's two pieces in their actual winning orientation.
    const blocks=pieces(s),x0=Math.min(...blocks.map(p=>p.x)),y0=Math.min(...blocks.map(p=>p.y));
    const cells=blocks.map(o=>({...o,x:o.x-x0,y:o.y-y0})),tiles=cells.map(rectShape).join('');
    const joint=cells.map(p=>{
      const right=cells.find(z=>z.x===p.x+1&&z.y===p.y),bottom=cells.find(z=>z.x===p.x&&z.y===p.y+1);
      return (right&&right.upper!==p.upper?`M${(p.x+1)*30} ${p.y*30}v30`:'')+
        (bottom&&bottom.upper!==p.upper?`M${p.x*30} ${(p.y+1)*30}h30`:'');
    }).join('');
    const waves=each(22,i=>`<path d="M${(i*39)%269} ${8+(i*29)%101}l6 -2 7 3 6 -3 5 1" fill="none" stroke="#ddfffc" stroke-width="1.2" stroke-linecap="round" opacity=".52"/>`);
    const pool=`<defs>
      <pattern id="deckTiles" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#efdfb6"/><path d="M0 12V0H12" fill="none" stroke="#b89255" opacity=".5"/></pattern>
      <linearGradient id="sunlit" x2=".24" y2="1"><stop stop-color="#7be6ce" stop-opacity=".45"/><stop offset="1" stop-color="#0b4a6c" stop-opacity=".06"/></linearGradient>
      <clipPath id="basin"><path d="M0 0H300V120H0Z"/></clipPath></defs>
      <rect x="-18" y="-18" width="336" height="156" rx="2" fill="url(#deckTiles)" stroke="#ad854d"/>
      <rect x="-3" y="-3" width="306" height="126" fill="#ecf4db" stroke="#b88b52" stroke-width="1.6"/>
      ${tiles}
      <path d="M0 0H300V120H0Z" fill="url(#sunlit)" stroke="#0a4551" stroke-width="1.8"/>
      <g class="pool-lanes" clip-path="url(#basin)">
      ${each(4,i=>`<path d="M10 ${i*30+15}h280M10 ${i*30+7}v16M290 ${i*30+7}v16" stroke="#0c394d" fill="none" stroke-width="2" opacity=".57"/>`)}
      <g class="rippling">${waves}</g>
      ${each(3,i=>`<g transform="translate(0 ${(i+1)*30})"><path d="M0 1H300" stroke="#16292366" stroke-width="3"/>
        <path d="M0 0H300" stroke="#fdefc9" stroke-width="2.5"/><path d="M0 0H300" stroke="#b1371a" stroke-width="2.7" stroke-dasharray="6 6"/></g>`)}
      </g>
      ${each(4,i=>`<g transform="translate(-15 ${30*i+8})"><rect x="1.5" y="1.5" width="12" height="14" fill="#563b23" opacity=".38"/><rect width="12" height="14" rx="1" fill="#f8f1d7" stroke="#9d6839"/><text x="6" y="11" text-anchor="middle" font-size="11" font-weight="bold" fill="#174943">${i+1}</text></g>`)}
      ${[33,246].map(x=>`<path d="M${x} 130v-16q0-4 4-3M${x+18} 130v-16q0-4 4-3M${x} 119h18M${x} 124h18" fill="none" stroke="#615744" stroke-width="1.7"/>`).join('')}
      <path class="pool-joint" d="${joint}" fill="none" stroke="#ffee81" stroke-dasharray="6 3" stroke-linejoin="round" stroke-width="3"/>`;
    return `<div class="made-pool"><div class="pool-length">25 公尺</div>${svg('-19 -19 338 158',pool,'用兩片紙拼成的泳池，十格長、四格寬')}
      <div class="pool-width">10 公尺</div></div>
      <label class="show-seam"><input type="checkbox" id="show-joint"> 看兩片紙的接縫</label>`;
  }
  lessons.push({id:'poolplan',title:'剪出一座泳池',subject:'數學 · 剪拼',who:'murakami',scene:'showa-pool',place:'北二中 · 水泳場',
    line:'直也說這張紙短了兩格。阿泉，你能把它變長，又不添一片紙嗎？',
    intro:'把 8 × 5 的紙拼成 10 × 4 的泳池',
    rule:'沿格線從左剪到右，一次剪成兩片。兩片只能平移，不能旋轉、翻面或重疊。四十格都要用上。',
    refs:['pool'],caption:'北二中的泳池',provenance:'校史記載北二中的水泳場長 25 公尺、寬 10 公尺。這裡把每 2.5 公尺畫成一格。格紙和剪拼玩法是遊戲設計。',
    onSolved(surface){const toggle=surface.querySelector("#show-joint");toggle.onchange=()=>surface.classList.toggle("join-visible",toggle.checked)},
    setup:()=>({cut:Array(8).fill(2),preview:false,dx:0,dy:0}),desk:cutting,
    run(s,a){if(a==='preview'){s.preview=true;return}if(a==='back'){s.preview=false;s.dx=s.dy=0;return}
      if(a.startsWith('at')){const [,x,y]=a.split('-');s.cut[+x]=+y;return}
      const j=+a.at(-1);s.dx+=[-1,1,0,0][j];s.dy+=[0,0,-1,1][j]},
    check:s=>{const r=shape(s);return s.preview&&!r.overlap&&r.w===10&&r.h===4},
    hints:['要多兩欄，又要少一排。先想上面那一片得往哪裡移。','試著往旁邊移兩格，再往下移一格。看看哪裡多了紙，哪裡少了紙。','把剪線畫成樓梯，每隔兩格就往下走一格，從左邊最上面的小孔開始。反過來也行。'],
    error:s=>{const r=shape(s);return !s.preview?'先點「沿線剪開」，再試著移動上半片。':r.overlap?'橘色叉的地方有兩層紙，得想辦法讓它們錯開。':`現在是 ${r.w} × ${r.h} 格。泳池需要十格長、四格寬。`},
    why:'剪線每兩格轉一階，兩片往旁邊錯開兩格，再落下一格，凹凸就接上了。',action:'拼好了'});
  // Small inked animal cutouts. Shared symbols keep the paper and window pictures identical.
  const animals=['貓','狗','兔','雞'];
  function passengers(){
    const dot=(x,y,r=3.2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#271e19"/><circle cx="${x-.8}" cy="${y-1.1}" r=".95" fill="#fff5d8"/>`;
    const eyes=y=>dot(21,y)+dot(43,y);
    const snout=(y,color)=>`<path d="M27 ${y}q5 -3 10 0q-1 5-5 5q-4 0 -5-5Z" fill="${color}"/><path d="M32 ${y+4}v2m-7 1q4 4 7-1q4 5 7 1" stroke="#47241b" stroke-width="2.2" stroke-linecap="round" fill="none"/>`;
    const faces=[
      `<path d="M7 29L6 7Q6 3 10 5L25 15Q32 13 40 15L55 5Q59 3 59 8L57 29Q68 57 33 60Q-4 59 7 29Z" fill="#254858" stroke="#112f37" stroke-width="3"/>
      <path d="M11 24L10 11L21 19M43 19L55 11L53 24" fill="#df997c"/>
      <path d="M11 45Q21 47 31 24Q40 44 54 46Q52 58 32 59Q14 57 11 45" fill="#ffefd3"/>
      <g fill="#fbe697"><ellipse cx="20" cy="33" rx="6" ry="7"/><ellipse cx="44" cy="33" rx="6" ry="7"/></g>
      ${eyes(33)}${snout(41,'#bc5951')}<path d="M3 41l13 3M2 50l14-2M61 41l-13 3M62 50l-14-2" fill="none" stroke="#233433" stroke-width="2"/>`,
      `<path d="M12 17Q30 1 52 17Q61 28 54 48Q48 61 32 60Q10 60 9 40Q7 22 12 17" fill="#d7853b" stroke="#60351d" stroke-width="3"/>
      <path d="M21 14Q17 6 9 14Q2 18 2 35Q3 43 10 41Q20 39 21 14M43 14Q47 6 55 14Q62 18 62 35Q61 43 54 41Q44 39 43 14" fill="#784420" stroke="#562919" stroke-width="2.8"/>
      <path d="M11 40Q22 46 30 20Q35 19 38 31Q43 43 54 40Q54 58 32 59Q13 58 11 40" fill="#fff0c7"/>
      ${eyes(32)}<path d="M28 48Q32 46 36 48L36 53Q32 59 28 53Z" fill="#cd6559"/>${snout(40,'#39231e')}`,
      `<path d="M18 30C2 -4 25 -10 29 23H35C38 -10 61 -4 46 30Q60 42 49 54Q45 61 32 61Q18 61 13 54Q4 42 18 30Z" fill="#fff9eb" stroke="#6c4641" stroke-linejoin="round" stroke-width="3"/>
      <path d="M18 9q4 0 6 16M46 9q-4 0-6 16" stroke-width="4.8" stroke-linecap="round" stroke="#e88981" fill="none"/>
      <g fill="#f0a391"><ellipse cx="17" cy="48" rx="5" ry="3.4"/><ellipse cx="47" cy="48" rx="5" ry="3.4"/></g>${eyes(40)}${snout(45,'#cc5d56')}`,
      `<path d="M21 20C6 12 19 2 26 9C26 -3 41 1 39 10C51 5 55 19 42 20Z" stroke="#8c3823" stroke-width="2.6" fill="#c54a32"/>
      <path d="M6 40C6 6 56 4 57 40C61 67 1 66 6 40Z" fill="#ffda57" stroke="#875122" stroke-width="3"/>
      <path d="M12 44Q10 54 32 55Q54 54 52 44Q45 59 32 58Q19 58 12 44" fill="#ffeca2"/>
      <path d="M20 43L32 36L44 43L32 50Z" fill="#e86818" stroke="#99411c" stroke-width="1.8"/>
      ${eyes(32)}<path d="M11 42h6M47 42h6" stroke="#e48e46" stroke-width="4" stroke-linecap="round"/>`
    ];
    return faces.map((f,i)=>`<symbol id="pupil-${i}" viewBox="0 0 64 64">${f}</symbol>`).join('');
  }
  const pet=(name,x,y,size)=>`<use href="#pupil-${animals.indexOf(name)}" x="${x}" y="${y}" width="${size}" height="${size}"/>`;
  const wheels=(x,y,r)=>`<g transform="translate(${x} ${y})"><g class="axle"><circle r="${r+2}" fill="#192e27" stroke="#28231c" stroke-width="3"/><circle r="${r-4}" fill="#934632" stroke="#d69f60" stroke-width="3"/>
    ${each(6,i=>`<path d="M0 0L${r-5} 0" transform="rotate(${i*60})" stroke="#eac083" stroke-width="3"/>`)}
    <circle r="${r*.31}" fill="#ffd692" stroke="#57331d" stroke-width="2"/></g></g>`;
  function train(s,won){
    const {windows,count}=seating(s),places=windows.map((who,i)=>who?`${who}坐第${i+1}窗`:'').filter(Boolean);
    const say=count?places.join('，'):'八扇車窗都空著';
    const valley=`<defs>${passengers()}
       <linearGradient id="morning" x1="0" x2=".1" y2="1"><stop stop-color="#9dc6bf"/><stop offset=".66" stop-color="#f4deaa"/><stop offset="1" stop-color="#d09658"/></linearGradient>
       <linearGradient id="brass" x2="0" y2="1"><stop stop-color="#426658"/><stop offset=".6" stop-color="#17453e"/><stop offset="1" stop-color="#102e2c"/></linearGradient>
       <pattern id="ties" width="31" height="12" patternUnits="userSpaceOnUse"><rect width="17" height="12" fill="#533d2b"/></pattern></defs>
       <rect width="1000" height="243" fill="url(#morning)"/>
       <circle cx="813" cy="58" r="39" fill="#ffe9a9"/>
       <path d="M26 45H225Q216 35 183 37Q165 16 133 30Q106 8 67 34Q34 35 26 45M472 24H676Q661 12 631 15Q606 0 569 14Q532 5 472 24" fill="#fff0d3" opacity=".83"/>
       <path d="M0 114L86 65L129 77L260 43L328 61L405 34L532 73L609 58L662 79L759 61L854 77L1000 31V236H0Z" fill="#789385"/>
       <path d="M0 126L117 81L244 107L423 59L513 97L653 73L788 105L1000 61V243H0Z" fill="#527463"/>
       <path d="M0 179Q95 111 195 138T451 153Q673 118 811 131L1000 74V243H0Z" fill="#355e48"/>
       ${each(9,i=>`<path d="M${i*125-8} 145q14 -46 34 -47q17 -1 23 13q30 -4 39 40v39h-96Z" fill="${i%2?'#244942':'#637f53'}"/>`)}
       <path d="M0 202H1000V243H0Z" fill="#b9945c"/><path d="M0 215H1000V237H0Z" fill="url(#ties)"/><path d="M0 218H1000" stroke="#3b332a" stroke-width="9"/>
       <path d="M0 213H1000" stroke="#f6d58c" stroke-width="3"/>`;
    const trainBody=`<g class="steam-puffs" fill="#fff8db" opacity=".9">${each(5,i=>`<circle cx="${59+i*19}" cy="${64-i*7}" r="${7+i*1.9}"/>`)}</g>
      <g stroke="#322719" stroke-width="4" stroke-linejoin="round">
      <path d="M23 167H953V183H23Z" fill="#895130"/>
      <path d="M49 116L46 86L37 78V71H80V78L71 86L68 116" fill="url(#brass)"/>
      <path d="M97 112V94Q111 79 125 94V112" fill="#ba7642"/>
      <rect x="24" y="105" width="148" height="62" rx="18" fill="url(#brass)"/>
      <path d="M51 108V165M132 108V165M32 154H148" fill="none" stroke="#e8ba68" stroke-width="5"/>
      <path d="M147 77H221V168H147Z" fill="#ba4a31"/><path d="M135 78V66H232V78Z" fill="#10362f"/>
      <rect x="161" y="89" width="44" height="47" rx="5" fill="#ffe6aa"/>
      <path d="M180 90V134M148 153H221" stroke="#502e1a"/>
      <circle cx="27" cy="126" r="12" fill="#ffe39d"/><path d="M12 207L37 182H51V207Z" fill="#ab3d29"/>
      <rect x="243" y="73" width="655" height="106" rx="4" fill="#b65033"/>
      <rect x="243" y="83" width="655" height="78" fill="#f7d18a"/>
      <path d="M231 82Q231 58 253 58H885Q908 58 908 82Z" fill="url(#brass)"/>
      <path d="M254 67H878" stroke="#a7a75c" stroke-width="3"/>
      <path d="M900 150H947V172H900M922 147V115" fill="none"/><path d="M921 111V92H959L951 102L959 111Z" fill="#c13e21"/>
      </g>
      ${wheels(77,191,20)}${wheels(164,183,28)}
      <path d="M77 191L164 183" stroke="#f5d9a1" stroke-width="7"/>
      ${[288,350,792,854].map(x=>wheels(x,191,20)).join('')}
      ${windows.map((who,i)=>{
        const x=290+80*i;
        return `<g transform="translate(${x} 0)">
          <rect x="-34" y="88" width="68" height="67" rx="8" fill="${who?'#fff6d0':'#395b57'}" stroke="#56361f" stroke-width="4"/>
          ${who?`<g class="aboard">${pet(who,-31,90,62)}</g>`:`<path d="M-23 126L7 97H21L-23 141Z" fill="#abd2c7" opacity=".18"/>`}
          <path d="M-33 154H33" stroke="#864829" stroke-width="5"/></g>`;
      }).join('')}`;
    return `<div class="toy-track${won?' leaving':''}">${svg('0 0 1000 243',valley+`<g class="trip">${trainBody}</g>`,say)}
      <div class="window-key">${each(8,i=>`<b class="${windows[i]?'occupied':''}">${i+1}</b>`)}</div></div>`;
  }
  const strips=[['狗','雞',4],['貓','兔',4],['雞','貓',6],['貓','狗',2],['兔','雞',2]];
  function marks(s,i){
    const [a,b,d]=strips[i],back=s.rev===i;
    return [[back?b:a,s.pos[i]],[back?a:b,s.pos[i]+d]];
  }
  function seating(s){
    const places=Object.fromEntries(animals.map(k=>[k,new Set()]));
    for(let i=0;i<strips.length;i++)for(const [k,x] of marks(s,i))places[k].add(x);
    const windows=Array(8).fill(''),clash=new Set();
    for(const k of animals)if(places[k].size===1){
      const [x]=places[k];if(windows[x])clash.add(x);else windows[x]=k;
    }
    for(const x of clash)windows[x]='';
    return {windows,count:windows.filter(Boolean).length,clash};
  }
  function tickets(s,won){
    const {windows,count}=seating(s);
    const rows=strips.map(([a,b,span],i)=>{
      const [[left,j],[right,k]]=marks(s,i);
      const line=letters[i],back=i===s.rev;
      const control=(id,name,label,disabled)=>`<button class="ticket-control ${id==='reverse'?'flip-paper':''}" data-move="${id+i}" aria-label="${label}" ${id==='reverse'?`aria-pressed="${back}"`:''} ${disabled?'disabled':''}>${name}</button>`;
      return `<div class="paper-row ${back?'backward':''}">
          ${control('reverse',`<b>${line}</b><small>${back?'已翻':'翻面'}</small>`,line+'紙條左右翻面',false)}
          ${control('l','‹',line+'紙條向左',j===0)}
          <div class="tracks" data-strip="${i}" role="img" aria-label="${line}，${left}在第${j+1}窗，${right}在第${k+1}窗">
            ${each(8,n=>`<span class="${windows[n]?'in-column':''}"></span>`)}
            <div class="tracing" style="left:${j*12.5}%;width:${(span+1)*12.5}%">
              ${[left,right].map(name=>`<span class="animal${windows.includes(name)?' fitted':''}" style="width:${100/(span+1)}%">${svg('0 0 64 64',pet(name,0,0,64),name)}</span>`).join('')}
            </div></div>
          ${control('r','›',line+'紙條向右',k===7)}
        </div>`;
    }).join('');
    const tip=won?'四位乘客都坐好了，開車！':`上車 ${count} / 4　·　圖案對齊，動物就會入座`;
    return `<div class="rail-desk${won?' departed':''}">${train(s,won)}${rows}
      <div class="ticket-status" role="status">${tip}</div></div>`;
  }
  function bindStrips(surface,makeMove){
    for(const row of surface.querySelectorAll('[data-strip]')){
      let drag=null;
      const paper=row.querySelector('.tracing');
      row.onpointerdown=e=>{
        if(e.button!==0||drag)return;
        const grid=row.getBoundingClientRect(),box=paper.getBoundingClientRect();
        // Portrait phones display the whole game rotated 90 degrees.
        const vertical=layout.turn,point=vertical?'clientY':'clientX';
        const first=vertical?'top':'left',last=vertical?'bottom':'right';
        drag={id:e.pointerId,point,first:e[point],step:(grid[last]-grid[first])/8,
          lo:grid[first]-box[first],hi:grid[last]-box[last],delta:0};
        row.setPointerCapture(e.pointerId);
      };
      row.onpointermove=e=>{
        if(!drag||e.pointerId!==drag.id)return;
        drag.delta=Math.min(drag.hi,Math.max(drag.lo,e[drag.point]-drag.first));
        paper.style.transform=`translateX(${drag.delta}px)`;
      };
      row.onpointerup=e=>{
        if(!drag||e.pointerId!==drag.id)return;
        const distance=Math.round(drag.delta/drag.step);drag=null;paper.style.transform='';
        if(distance)makeMove('drag:'+row.dataset.strip+':'+distance);
      };
      row.onpointercancel=row.onlostpointercapture=e=>{
        if(e.pointerId===drag?.id){drag=null;paper.style.transform=''}
      };
    }
  }
  lessons.push({id:'clock',title:'動物小火車',subject:'數學 · 位置推理',who:'murakami',place:'北二中 · 數學教室',
    line:'我把小火車上的乘客描在五張紙上，每張只描兩隻。其中一張拿反了，找得到嗎？',
    intro:'幫四隻動物找座位',
    rule:'翻轉一張紙條，再左右移動各張紙條。相同的動物要對準同一扇車窗，每扇窗只能坐一隻。',
    setup:()=>({pos:[0,3,0,2,1],rev:-1}),desk:tickets,bind:bindStrips,
    run(s,a){
      const [,row,delta]=a.split(':'),i=row==null?+a.at(-1):+row;
      if(a.startsWith('reverse')){s.rev=s.rev===i?-1:i;return}
      const diff=delta!=null?Number(delta):a[0]==='l'?-1:1;
      s.pos[i]=Math.max(0,Math.min(7-strips[i][2],s.pos[i]+diff));
    },
    check:s=>s.rev>=0&&seating(s).count===4,
    hints:['先別移紙條。只看貓和雞，哪一隻應該坐在左邊？','甲和丁都有狗，乙和戊都有兔。沿著狗或兔找過去，兩組都說貓在雞的同一邊。','把丙翻過來。先以丙的貓和雞為準，對齊另外兩張的貓，再對齊剩下兩張的雞。'],
    error:s=>{const {windows,clash}=seating(s);
      if(s.rev<0)return '還有一張左右顛倒的紙條。找出來，按它旁邊的「翻面」。';
      if(clash.size)return `第 ${[...clash][0]+1} 扇窗擠了兩隻動物。一扇窗只能坐一隻。`;
      const who=animals.find(v=>!windows.includes(v));return `再看看每張有${who}的紙條。${who}還沒排在同一欄。`},
    why:'順著狗和兔的座位找，兩條線索都說貓在雞的左邊。只有丙的紙條放反了。',action:'開車囉'}
  );
  const sakura=(()=>{
  // One half-petal, folded along both straight edges. Reflect it once and rotate five times.
  const wedge='M0 0V-103Q6 -109 8 -114C16 -124 48 -110 50 -85Q51 -71 44.0839 -60.6763Z';
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const cuts=[
    [0,-89,'左摺邊上方的半圓','<circle cy="-89" r="6.8"/>'],
    [25,-89,'上方的整圓','<circle cx="25" cy="-89" r="6.8"/>'],
    [6,-65,'左摺邊的半段彎月','<path d="M-1 -66Q8 -65 14 -72Q12 -58 -1 -59Z"/>'],
    [31,-65,'中間的整彎月','<path d="M21 -69Q31 -63 41 -69Q31 -51 21 -69Z"/>'],
    [0,-37,'左摺邊下方的半圓','<circle cy="-37" r="7.5"/>'],
    [24.1,-33.17,'右摺邊的半圓','<circle cx="24.1" cy="-33.17" r="7.5"/>'],
    [1,-3,'紙尖的小弧線','<circle r="11.5"/>']
  ];
  const pattern=[1,2,6];
  const matches=s=>s.cuts.length===3&&pattern.every(n=>s.cuts.includes(n));
  const marks=ids=>ids.map(i=>cuts[i][3]).join('');
  function flower(id,ids,label){
    const leaf=id+'-leaf',paper=id+'-paper';
    return `<svg viewBox="-126 -126 252 238" role="img" aria-label="${label}">
      <defs>
        <linearGradient id="${paper}" x1=".45" x2=".5" y2="1"><stop stop-color="#ffd7bf"/><stop offset=".54" stop-color="#f4a691"/><stop offset="1" stop-color="#cd5153"/></linearGradient>
        <mask id="${id}-cut" maskUnits="userSpaceOnUse" x="-5" y="-126" width="65" height="132">
          <path fill="white" stroke="white" stroke-width=".5" d="${wedge}"/>
          <g fill="black">${marks(ids)}</g>
        </mask>
        <g id="${leaf}" mask="url(#${id}-cut)">
          <path fill="url(#${paper})" stroke="#ffdfc3" stroke-width="1.2" d="${wedge}"/>
          <path d="M0 0L13 -114 2 -103ZM2 -13L41 -59 46 -70Z" fill="#b8494f" opacity=".13"/>
          <path d="M0 -104V0L44 -61" stroke="#a14349" stroke-width="1.8" opacity=".25" fill="none"/>
        </g>
      </defs>
      ${repeat(5,i=>`<g transform="rotate(${72*i})"><use href="#${leaf}"/><use href="#${leaf}" transform="scale(-1 1)"/></g>`)}
    </svg>`;
  }
  function folded(s){
    const active=i=>s.cuts.includes(i);
    return `<div class="sakura-fold">
      <svg viewBox="-14 -124 80 138" aria-hidden="true">
        <defs><clipPath id="cut-edge"><path d="${wedge}"/></clipPath>
          <linearGradient id="sakura-cover" x1="0" x2="0.7" y2="1"><stop stop-color="#ffdbc4"/><stop offset="1" stop-color="#ef8d7b"/></linearGradient>
        </defs>
        ${repeat(4,i=>`<path transform="rotate(${(4-i)*1.27})" d="${wedge}" fill="#ce6863" stroke="#ffd3a5" stroke-width=".65"/>`)}
        <path d="${wedge}" fill="url(#sakura-cover)" stroke="#ffead7" stroke-width="1"/>
        <g clip-path="url(#cut-edge)">
          <path d="M1 -101V-4L43 -61" fill="none" stroke="#bd5858" opacity=".55" stroke-width="1"/>
          ${cuts.map((c,i)=>`<g class="punch${active(i)?' cut':''}">${c[3]}</g>`).join('')}
        </g>
      </svg>
      ${cuts.map(([x,y,name],i)=>`<button type="button" class="sakura-cut" style="left:${(x+14)/.8}%;top:${(y+124)/1.38}%" data-move="cut${i}" aria-label="${name}" aria-pressed="${active(i)}" ${!active(i)&&s.cuts.length===3?'disabled':''}></button>`).join('')}
    </div>`;
  }
  function desk(s,win){
    const count=s.cuts.length;
    if(win)return `<div class="sakura-mat complete"><div class="sakura-bloom">${flower('bloom',s.cuts,'攤開的櫻花，五瓣都有笑臉，花心有一個圓孔')}</div></div>`;
    return `<div class="sakura-mat">
      <div class="sakura-sample">
        <div class="sakura-swatch">${flower('sample',pattern,'範例，五片花瓣各有兩隻眼睛、一張笑嘴，花心有一個圓孔')}<b>範例</b></div>
        <div class="sakura-proof">${flower('trial',s.cuts,'你的剪紙攤開後的樣子')}<b>你的剪紙</b></div>
      </div>
      <div class="sakura-stack">${folded(s)}<b role="status">已選 ${count} / 3</b></div>
    </div><div class="sakura-help">${count===3?'點已選的剪口可以取消，再選別處。':'點虛線選剪口。也可以先剪一處，攤開看看。'}</div>`;
  }
  function error(s){
    const has=i=>s.cuts.includes(i);
    if(!s.cuts.length)return '攤開是一朵素面的櫻花。試著點一處虛線，再看看花上多了幾個洞。';
    if(has(0))return '咦，眼睛長在花瓣正中間了。怎麼做才能讓左右各有一隻眼睛？';
    if(has(3))return '一片花瓣長了兩張嘴！紙摺起來時，整張嘴也跟著對摺了。';
    if(has(4)||has(5))return '靠近花心的地方有一圈小孔。紙上哪個地方攤開來只會有一個孔？';
    if(!has(6))return '花心還沒有圓孔。找找看，全部摺線會在哪裡碰頭？';
    return has(1)?'眼睛有了，還差一張笑嘴。':'花心的圓孔對了。再看看花瓣上少了什麼？';
  }
  return {
    id:'sakura',title:'會笑的櫻花',who:'wenhuo',subject:'校園 · 剪紙',place:'北二中 · 圖畫教室',
    line:'我剪的花怎麼每一瓣都只有一隻眼睛？阿泉，借我看一下你的。',
    intro:'只剪三處，剪出五張笑臉',
    rule:'粉紅紙已摺成十層。照左圖剪，每片花瓣要有兩隻眼睛、一張笑嘴，花心還要留一個圓孔。',
    caption:'公學校的剪紙課',refs:['craft'],
    provenance:'1909 年大稻埕公學校的手工課有剪櫻花和菊花。這裡借用剪櫻花的點子，摺法、剪口和笑臉都是為遊戲另行設計。',
    stamp:()=>flower('stamp',pattern,'剪紙櫻花'),setup:()=>({cuts:[]}),desk,check:matches,action:'攤開看看',reviewLabel:'看範例',
    run(s,key){
      const n=Number(key.slice(3));
      if(!cuts[n])return;
      if(s.cuts.includes(n))s.cuts=s.cuts.filter(i=>i!==n);
      else if(s.cuts.length<3)s.cuts.push(n);
    },
    hints:['花瓣中間有條摺線。對摺後，左右兩隻眼睛會落在同一個地方。','笑嘴正好被摺線分成兩半。只要剪半張嘴，攤開就接上了。','剪上方的整圓、左邊的半段彎月，還有最下方的紙尖。'],
    error,why:'一隻眼睛攤開變一對，半張嘴攤開變成笑臉。五片花瓣都連在同一個紙尖，剪掉那裡就有了花心的小圓孔。'
  };
  })();

  // A bottle has one bit for each dish. The ink on the sheet is the only saved state.
  const salt=(()=>{
    const dishes=['甲','乙','丙'];
    const names=m=>dishes.filter((_,r)=>m&(1<<r)).join('、')+'碟';
    // Pick a repeated result by dish pattern, independent of the order of the bottles.
    const ambiguous=a=>[1,2,4,3,5,6].find(m=>a.indexOf(m)!==a.lastIndexOf(m));
    const vial=`<path fill="#b07340" stroke="#654023" stroke-width="2" d="M17 2h20v11H17z"/>
      <path fill="#f0c976" d="M18 3h16v3H18z"/>
      <path fill="#80c3ad" stroke="#194e49" stroke-width="2" d="M15 9h24v5h-2v5q12 5 12 11v25q0 4-5 4H10q-5 0-5-4V30q0-6 12-11v-5h-2Z"/>
      <path fill="#217368" d="M7 28q19 3 40 0v25q0 4-5 4H12q-5 0-5-4Z"/>
      <path d="M18 12h8m-4 4v4c0 4-11 4-11 11v21h6" fill="none" stroke="#ffffcf" stroke-width="3"/>
      <path fill="#fff0bc" stroke="#956538" d="M10 28q17-2 34 0v24q-17 2-34 0Z"/>`;
    const dish=(d,brine=false,wet=false)=>`<svg viewBox="0 0 64 41" aria-hidden="true">
      <ellipse cx="32" cy="36" rx="22" ry="4" fill="#ae7d3b" opacity=".28"/>
      <path d="M4 19q2 18 28 18t28-18Z" stroke="#234b63" stroke-width="2" fill="#b9d3d5"/>
      <path d="M10 29q22 11 44 0" stroke="#386389" stroke-width="2" fill="none"/>
      <ellipse cx="32" cy="19" rx="28" ry="12" stroke="#20496c" stroke-width="2" fill="#fffeeb"/>
      <ellipse cx="32" cy="19" rx="24" ry="9" stroke="#6185a0" stroke-width="1.4" fill="${wet?'#99d8cf':'#ecf2e8'}"/>
      ${brine?`<path d="M9 20l8-8 4 3 9-7 11 7 4-4 10 10q-22 16-46-1Z" fill="#fff" stroke="#93b8cb"/>
       <path d="M16 1l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM49 4l1 4 5 2-5 1-1 5-2-5-5-1 5-2Z" fill="#fff6c5" stroke="#a66618"/>`:''}
      <text x="32" y="25" font-size="18" text-anchor="middle" font-weight="800" fill="#163954">${d}</text></svg>`;
    const drop='<svg aria-hidden="true" viewBox="0 0 24 30"><path fill="#8de3de" stroke="#fffee5" stroke-width="1.8" d="M12 2C11 7 3 13 3 19a9 9 0 1 0 18 0C21 13 13 7 12 2Z"/><path d="M9 14q-4 6 1 9" stroke="#fffee5" fill="none" stroke-linecap="round" stroke-width="2.4"/></svg>';
    function desk(a,win){
      const bottles=each(6,i=>{
        const art=`<svg viewBox="0 0 54 62" aria-hidden="true">${vial}<text x="27" y="49" font-size="26" text-anchor="middle" fill="#352b20" font-family="Georgia, serif" font-weight="bold">${i+1}</text></svg>`;
        return win?`<button type="button" class="salt-vial" data-inspect="${i}" aria-label="推演第 ${i+1} 瓶，${names(a[i])}結鹽">${art}</button>`:`<div class="salt-vial">${art}</div>`;
      });
      return `<div class="salt-table">
        <div class="salt-count">${win?'點瓶推演':'已滴 '+a.filter(Boolean).length+' / 6'}</div>${bottles}
        ${each(3,r=>{
          const bit=1<<r;
          return `<div class="salt-dish" role="img" aria-label="${dishes[r]}碟">${dish(dishes[r],false,a.some(m=>m&bit))}</div>`+each(6,i=>{
            const on=!!(a[i]&bit);
            return `<button type="button" class="salt-cell" aria-label="${i+1} 號瓶，${dishes[r]}碟" aria-pressed="${on}" data-move="d${i}${r}"${(a[i]|bit)===7?' disabled':''}>${on?drop:'＋'}</button>`;
          });
        })}
      </div>`;
    }
    // Inspection is local to the solved board. It never enters history or changes a draft.
    function onSolved(el){
      const bottles=el.querySelectorAll('[data-inspect]'),plates=el.querySelectorAll('.salt-dish');
      function inspect(b){
        const i=b.dataset.inspect;
        for(const v of bottles)v.setAttribute('aria-pressed',String(v===b));
        plates.forEach((p,r)=>{
          const hit=el.querySelector('[data-move="d'+i+r+'"]').getAttribute('aria-pressed')==='true';
          p.innerHTML=dish(dishes[r],hit);
          p.classList.toggle('crystals',hit);
          p.setAttribute('aria-label',dishes[r]+'碟'+(hit?'結鹽':'無鹽'));
        });
      }
      for(const b of bottles)b.onclick=()=>inspect(b);
      inspect(bottles[0]);
    }
    return {
      id:'salt',title:'窗邊的鹽花',subject:'數學 · 組合推理',place:'北二中 · 數學教室',
      stamp:()=>svg('0 0 100 74',`<g transform="translate(5 3)">${vial}</g><g transform="translate(34 26) scale(.65)">${dish('甲',true)}</g>`,'玻璃瓶與白瓷碟'),
      action:'試曬',setup:()=>Array(6).fill(0),desk,onSolved,
      run(a,k){
        if(!/^d[0-5][0-2]$/.test(k))return;
        const i=Number(k[1]),next=a[i]^(1<<Number(k[2]));
        if(next!==7)a[i]=next;
      },
      check:a=>!a.includes(0)&&!ambiguous(a),
      error(a){
        if(a.includes(0))return '每瓶都要滴進一或兩碟，才能試曬。';
        const m=ambiguous(a);
        if(!m)return '';
        return `<span class="salt-result">${dishes.map((d,r)=>m&(1<<r)?dish(d,true):'').join('')}</span>${names(m)}結鹽。`;
      },
      hints:[
        '如果只有甲碟結鹽，放了鹽的那瓶還可能滴進乙碟嗎？',
        '兩瓶水要是都只滴進甲、乙兩碟，換哪瓶放鹽，曬出來都一樣。',
        '三瓶各滴一碟，彼此錯開。另三瓶各滴兩碟，輪流漏掉甲、乙、丙。'
      ],
      why:'一碟結鹽，找只滴那碟的瓶子。兩碟結鹽，找同時滴進那兩碟的。六種結果剛好各指一瓶。點瓶子看看。'
    };
  })();
  lessons.push(salt);
  // Keep the v29 identifiers so bookmarked lessons, ratings and progress still work.
  for(const item of lessons){item.old=item.id;item.id='case-'+item.id}
  // Paper flowers remain a free exercise. All other boards enter the roll book.
  const shared={
    salt:{
      who:'murakami',line:'阿泉，借三只碟子來。窗邊正好有日頭。',
      rule:'六瓶水裡只有一瓶鹽水，滴到哪碟，哪碟就曬出鹽。每瓶滴進一或兩碟，怎麼分才能只曬一次，光看哪幾碟結鹽就認出那瓶？',
      help:'點瓶子下方的格子滴水，再點收回。每瓶最多兩碟。',
      after:'阿泉剛要把碟子洗了，村上老師攔住他。「且慢，拿去窗邊照照看。這一小粒鹽，怎麼長得方方的？」',
      steps:[
        ['','先倒過來想。只看結鹽的碟子，能不能找回滴水的那一瓶？'],
        ['d00 d11 d22','只用一碟，有甲、乙、丙三種。先各分給一瓶。'],
        ['d30 d31','再用兩碟。甲、乙一起結鹽，就能和只用一碟的三瓶分開。'],
        ['d41 d42','這次不滴甲碟，留下乙、丙這一對。'],
        ['d50 d52','最後一對是甲、丙。六瓶各有一種結果。']
      ]
    },
    poolplan:{
      line:'藍紙短了兩格。從左到右一口氣剪過去，能讓它變長嗎？',
      rule:'把 8 × 5 格的紙拼成 10 × 4 格。剪線從左到右，可以轉彎。兩片只能平移，不能重疊或丟掉。',
      who:'naoya',after:'我剛才一直想把紙轉過來。你倒好，剪出一段樓梯！等會兒要不要去游兩趟？',
      help:'逐欄點孔改剪線，再沿線剪開。',
      steps:[
        ['','四十格都得留著。想多出兩欄，就得讓其中一片往旁邊挪兩格。'],
        ['at-0-1 at-1-1','每兩欄一階。先在最左邊兩欄各留一格。'],
        ['at-4-3 at-5-3','第三、四欄留兩格，第五、六欄留三格。'],
        ['at-6-4 at-7-4','末兩欄留四格。每往右走兩格，剪線就往下走一格。'],
        ['preview','沿著樓梯剪開。上半張正好能挪到下一階。'],
        ['shift1 shift1','上半張往右兩格。看看兩片紙之間空出來的地方。'],
        ['shift3','最後往下一格，把上下兩片接起來。']
      ]
    },
    type:{
      line:'風把剛疊好的圖卡吹散了。翻過來看看，墨還沒乾呢。',
      rule:'由先到後排好五張圖卡。每張正面朝上，背面只沾到下面那張的一個反字。最早印的在最底下。',
      who:'wenhuo',after:'原來「ス」有兩個來處。我剛還想把汽車擺第三張，這下墨那張可沒地方放了。',
      help:'翻面找墨跡，按「放入」排順序。點圖名可取回。',
      steps:[
        ['','每張紙背的字都來自它下面那張。先找沒有墨跡的紙。'],
        ['all','校門背面乾淨。其餘四張各有一個反字。'],
        ['add0 all','校門排第一。它正面的「モ」只可能印在西瓜背上。'],
        ['add2','下一張放西瓜。汽車的正面沒有一個字出現在別張背面，只能壓在最上頭。'],
        ['add3 add4','墨背面的「ミ」來自暑假，所以暑假在墨的前一張。'],
        ['add1','汽車最後，它背面的「ス」來自墨。']
      ]
    },
    balcony:{
      line:'我從左邊看得見球。站在中間和右邊的兩個人，怎麼都說沒看見？',
      rule:'先找出只有左邊看得見的球位，再移開一片木板，讓三個人都看見球。球心要落在圈中央。',
      who:'naoya',after:'我站到中間，八號圈還真不見了。你站著別動，我去把那塊板抬開。',
      help:'點圈放球。換個位置看，試著移動木板。',
      steps:[
        ['','三片板先不動。從左邊看得見，再從另外兩處看不見，才是要找的圈。'],
        ['box7','把球放到後排的八號圈。左邊那條線從兩塊板中間穿過。'],
        ['post1','換到中間，視線碰到了丙板。'],
        ['post2','右邊也被丙板擋住。現在只剩最後一件事。'],
        ['open2','移開丙板。原本看不見球的兩個人一起看到了。']
      ]
    },
    melon:{
      line:'一塊木版連印九次，布上只要四顆整瓜。其餘的瓜只能切在布邊。',
      rule:'每個齒輪同時帶動兩片木版，方向相反。把布中央的瓜都拼圓，完整的剛好四顆。',
      who:'wenhuo',after:'我一直盯著一塊木版看，難怪每次都印出九顆。再借我蓋一回！',
      help:'轉動上、左、下三個齒輪，看看右邊印出的布。',
      steps:[
        ['','先找四次印花交會的地方。'],
        ['seams','四個交點各拼出一顆瓜。木版每片的紅色直角都要朝外。'],
        ['gear0','轉上輪一次，右上角的瓜片就朝外了。'],
        ['gear2 gear2 gear2','下輪轉三次，讓右下角的瓜片也朝外。'],
        ['gear1 gear1','左輪轉兩次。左邊兩片同時轉過半圈。']
      ]
    },
    clock:{
      line:'五張紙條描的是同一列小火車。有一張拿反了，哪一張？',
      rule:'只翻一張紙條。同一隻動物都要對準同一扇窗，每窗只能坐一隻。讓四隻動物都上車。',
      who:'murakami',after:'你看，只要先排好相隔最遠的兩隻，其他乘客就知道自己坐哪兒了。',
      help:'拖曳紙條或點左右鍵。另選一張翻面，前一張會翻回來。',
      steps:[
        ['','先看甲和丁。貓在狗左邊，狗在雞左邊。再看乙和戊，貓也在雞左邊。'],
        ['reverse2','只有丙把雞畫在貓左邊。翻過丙紙條，先讓貓坐第一窗，雞坐第七窗。'],
        ['l1 l1 l1 l3 l3','乙和丁都往左靠，三隻貓重合。狗和兔的位置也定了。'],
        ['r0 r0','把甲的狗放到第三窗，甲的雞就在第七窗。'],
        ['r4 r4 r4','戊的兔往右移到第五窗，最後一隻雞也對齊了。']
      ]
    },
    sakura:{
      line:'把一張紙摺成十層。只剪三處，就能讓五片花瓣都笑起來。',
      rule:'照著範例剪。每瓣兩隻眼睛、一張笑嘴，花心要有一個圓孔。點虛線剪開，再點可以復原。',
      who:'wenhuo',after:'我也要剪一朵。',help:'左邊看範例和試剪，右邊選三處剪口。',
      steps:[
        ['','每瓣對摺成兩半。先想哪一刀攤開會變成兩個孔。'],
        ['cut1','剪上方的整圓。它離開摺邊，所以會變成左右兩隻眼。'],
        ['cut2','在左摺邊剪半張嘴，攤平時就會接起來。'],
        ['cut6','在紙尖剪一小段，五瓣中間就有一個孔。']
      ]
    }
  };
  // Use compact integer arrays, as on the regular boards. Do not store SVG,
  // event targets or functions in a save. Decode a fresh board for each move.
  const codecs={
    salt:{pack:a=>a.slice(),unpack:a=>a.slice(),valid:a=>a.length===6&&a.every(m=>m>=0&&m<=6)},
    melon:{
      pack:s=>[...s.tiles,s.moved,+s.seams],
      unpack:a=>({tiles:a.slice(0,4),moved:a[4],seams:!!a[5]}),
      valid:a=>a.length===6&&a.slice(0,4).every(x=>x>=0&&x<4)&&a.slice(0,4).reduce((n,x)=>n+x,0)%4===2&&a[4]>=-1&&a[4]<3&&[0,1].includes(a[5])
    },
    type:{
      pack:s=>s.flip.map(Number).concat(s.stack),
      unpack:a=>({flip:a.slice(0,5).map(Boolean),stack:a.slice(5)}),
      valid:a=>a.length>=5&&a.length<=10&&a.slice(0,5).every(x=>x===0||x===1)&&a.slice(5).every(x=>x>=0&&x<5)&&new Set(a.slice(5)).size===a.length-5
    },
    balcony:{
      pack:s=>[s.post,s.box,s.open],
      unpack:([post,box,open])=>({post,box,open}),
      valid:a=>a.length===3&&a[0]>=0&&a[0]<3&&a[1]>=-1&&a[1]<9&&a[2]>=-1&&a[2]<3
    },
    poolplan:{
      pack:s=>[...s.cut,+s.preview,s.dx,s.dy],
      unpack:a=>({cut:a.slice(0,8),preview:!!a[8],dx:a[9],dy:a[10]}),
      valid:a=>a.length===11&&a.slice(0,8).every(x=>x>=1&&x<=4)&&[0,1].includes(a[8])&&Math.abs(a[9])<=3&&Math.abs(a[10])<=2
    },
    clock:{
      pack:s=>[...s.pos,s.rev],
      unpack:a=>({pos:a.slice(0,5),rev:a[5]}),
      valid:a=>a.length===6&&a[5]>=-1&&a[5]<5&&strips.every((t,i)=>a[i]>=0&&a[i]+t[2]<8)
    },
    sakura:{
      pack:s=>s.cuts.slice(),unpack:a=>({cuts:a.slice()}),
      valid:a=>a.length<=3&&a.every(x=>x>=0&&x<7)&&new Set(a).size===a.length
    }
  };
  const rows=[...lessons,sakura].map(item=>{
    const key=item.old||item.id;
    const data=shared[key];
    return {...item,...data,key,type:'practical',subject:item.subject.split(' · ')[0],tips:item.hints,
      board:codecs[key],activity:item.subject.split(' · ')[1]};
  });
  const courses=['poolplan','type','balcony','melon','clock','salt'].map(k=>rows.find(q=>q.key===k));
  const menu=courses.concat(rows.find(q=>q.key==='sakura'));
  const initial=q=>q.board.pack(q.setup());
  const valid=(q,a)=>Array.isArray(a)&&a.length<=11&&Array.from(a).every(Number.isSafeInteger)&&q.board.valid(a);
  const solved=(q,a)=>valid(q,a)&&q.check(q.board.unpack(a));
  function change(q,a,key){
    const state=q.board.unpack(a);
    if(typeof key!=='string')return a;
    q.run(state,key);
    const next=q.board.pack(state);
    return valid(q,next)?next:a;
  }
  function demo(q){
    let a=initial(q);
    return q.steps.map(([keys,what])=>{
      for(const key of keys.split(' '))if(key)a=change(q,a,key);
      return {a,what,p:-1};
    });
  }
  function paint(el,q,a,win,onMove){
    el.dataset.board=q.key;
    const s=q.board.unpack(a);
    el.innerHTML=(q.key==='melon'?defs:'')+q.desk(s,win);
    for(const b of el.querySelectorAll('button[data-move]')){
      if(!onMove)b.disabled=true;
      else b.onclick=()=>onMove(b.dataset.move);
    }
    if(win)q.onSolved?.(el);
    else if(onMove)q.bind?.(el,onMove);
  }
  // Small illustrations for the selection sheet. They show materials, not solutions.
  function stamp(q){
    const line='stroke="#244d44" stroke-width="2" stroke-linejoin="round"';
    switch(q.key){
      case 'poolplan':return svg('0 0 100 74',`<g transform="translate(8 10) rotate(-7 42 25)">
        <rect x="-3" y="-3" width="90" height="56" rx="3" fill="#c79248"/>
        <rect width="84" height="50" fill="#247d82" stroke="#ffedbb" stroke-width="2"/>
        ${each(3,i=>`<path d="M0 ${12.5*(i+1)}h84" stroke="#fee3af" stroke-width="1.7"/><path d="M0 ${12.5*(i+1)}h84" stroke="#a8412a" stroke-width="1.7" stroke-dasharray="4"/>`)}
        ${each(4,i=>`<path d="M7 ${6+i*12.5}q4 -4 8 0t8 0m28 1q4 -4 8 0t8 0" fill="none" stroke="#a8ddc5" stroke-width="1.3"/>`)}
        <path d="M52 2v-8q0-5 5-5M69 2v-8q0-5 5-5M52 -4h17M52 1h17" stroke="#614635" stroke-width="2" fill="none"/></g>`,'泳池');
      case 'type':return svg('0 0 108 86',`<g transform="rotate(-12 55 43)"><path d="M14 7h78v59H14Z" fill="#b98345" stroke="#6e4b2a"/></g>
        <g transform="translate(12 8) rotate(6 45 36) scale(.9)"><path d="M0 0h100v73H0Z" fill="#fff4d5" stroke="#875431" stroke-width="2"/>
        <g fill="none" ${line}>${prints[1][3]}</g><text x="50" y="67" font-size="10" fill="#942f21" text-anchor="middle">ジドウシャ</text></g>`,'圖卡');
      case 'balcony':return svg('0 0 96 78',`<path d="M8 60L88 58 73 15H25Z" fill="#d4bb83" ${line}/>
        ${each(3,i=>each(3,j=>`<ellipse cx="${29+j*19-i*3}" cy="${23+i*14}" rx="6.4" ry="3.3" fill="#fff3cd" stroke="#99743d"/>`))}
        <path d="M31 44v-10h42v10Z" fill="#b27135" stroke="#603f20" stroke-width="2"/><circle cx="34" cy="43" r="13" fill="#ae3922" stroke="#652b1d" stroke-width="2"/><circle cx="30" cy="38" r="4" fill="#ff9a6b"/>`,'球與木板');
      case 'melon':return svg('0 0 100 75',`<g transform="translate(10 11) rotate(-6 40 30) scale(.27)">
        ${each(6,i=>`<use href="#melon-block" transform="translate(${i%3*100} ${Math.floor(i/3)*100}) rotate(${[0,1,2,3,2,0][i]*90} 50 50)"/>`)}</g>`,'西瓜印花');
      case 'clock':return svg('0 0 108 79',`<defs>${passengers()}</defs><path d="M6 67H104M6 70H102" ${line}/>
         <rect x="11" y="10" width="86" height="49" fill="#b7482b" rx="4" stroke="#673523" stroke-width="2"/>
         <rect x="7" y="7" width="94" height="8" rx="3" fill="#1e4b41"/>${['貓','狗'].map((v,i)=>`<rect x="${17+41*i}" y="19" width="33" height="31" fill="#ffeaba" rx="3"/>${pet(v,18+41*i,19,31)}`).join('')}
         ${[24,84].map(x=>`<circle cx="${x}" cy="60" r="8" fill="#1a3733"/><circle cx="${x}" cy="60" r="4" fill="#d8ad69"/>`).join('')}`,'小火車');
      case 'salt':
      case 'sakura':return q.stamp();
    }
  }
  return {courses,menu,initial,valid,solved,change,demo,paint,stamp,defs};
})();

