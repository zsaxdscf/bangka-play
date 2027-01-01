'use strict';
// The time of an event is the physical contact. The swing is sent earlier by the rig.
// Each part describes a real edit: take family, gain, relative speed, delay, pan offset.
const Foley=(()=>{
  const families={slap:7,fist:4,heel:4,fall:2,plank:2,air:3,cuff:4,turn:2,pull:2,stick:3,
    split:2,grit:2,sole:5,shoe:5,leaf:4,tick:2,cash:2,page:2,cup:2,axle:2,creak:3,bird:4};
  const fixed={
    // Combat. The short dry slap and the weight of a strike vary independently.
    thud:[['fist',.91,1.08],['slap',.55,1.09,.001]],
    heavy:[['slap',.51,.86],['heel',.92,.94],['fist',.47,.78,.014]],
    footHit:[['heel',.83,1.055],['slap',.55,.95],['cuff',.21,1.2,.011]],
    sweepHit:[['heel',.9,.86],['slap',.51,.84],['scuff',.35,.88,.044]],
    staffHit:[['stick',.84,.8],['fist',.79,.96,.004],['heel1',.55,.89]],
    finisher:[['heel',1,.8],['slap',.57,.84],['drum',.43,.81,.022],['turn',.24,.9,.026]],
    hurt:[['fist',.95,.76],['heel1',.72,.83,.005],['slap',.5,.91],['pull',.32,.95,.023]],
    stance:[['cuff',.32,.79],['scuff',.22,.94,.035]],
    guard:[['stick',.66,.76],['slap',.46,.82,.009],['plank',.58,1.37]],
    parry:[['stick',.82,1.06],['ding1',.47,.84,.009],['slap',.56,1.06],['air',.35,1.32,.021]],
    breakGuard:[['split',.68,.84],['ding1',.27,.46,.026],['stick',.56,.7,.046]],
    armour:[['plank',.86,.83],['fist',.44,.76],['stick',.32,.61,.01]],
    warn:[['stick',.56,.74],['reverse',.29,1.73],['drum',.34,1.26,.017]],
    rage:[['drum',.63,.88],['turn',.56,.74],['ding1',.27,.52,.025]],
    ready:[['ding2',.26,1.28],['air1',.19,1.24]],
    power:[['reverse',.35,1.87],['drum',.51,.88],['turn',.42,.96,.025]],
    quake:[['plank',.7,.76],['drum',.67,.68],['heel2',.82,.77,.006],['grit',.44,.66,.082]],
    swing:[['cuff',.38,1.46],['air',.27,1.52]],
    whip:[['air',.5,1.08],['cuff',.36,1.08]],
    slash:[['air',.57,.84],['turn',.43,1.3]],
    sweep:[['air',.55,.88],['scuff',.3,1.34],['cuff',.27,.89,.016]],
    pole:[['air',.59,1.32],['air1',.24,.79,.038]],
    dash:[['sole',.26,.89],['air',.41,.85,.02],['turn',.26,1.22]],
    evade:[['turn',.3,1.26],['air',.34,1.52]],
    glide:[['sole',.26,1.05],['air',.32,.81,.035],['turn',.19,.91,.022]],
    grip:[['pull',.54,.87],['plank',.36,1.11,.058],['scuff',.32,1.08,.107]],
    takeWood:[['pull',.36,1.14],['stick',.42,.58,.048],['plank',.35,.87,.065]],
    takeCane:[['cuff',.37,1.44],['stick',.48,1.08,.04]],
    throw:[['turn',.52,1.34],['air',.48,.9],['cuff',.24,1.3,.015]],
    lob:[['air',.49,.91],['stick',.32,.63,.021]],
    collide:[['heel',.96,.89],['slap',.44,.88],['pull',.44,.88,.013]],
    slam:[['fall',.99,.86],['plank',.58,.82,.031],['pull',.34,.82,.046],['grit',.39,.93,.122]],
    land:[['fall',.71,1.02],['cuff',.36,.88,.004],['grit',.29,1.01,.051]],
    snap:[['split',.73,.94],['stick',.43,.68,.008]],
    crate:[['crash',.66,1.13],['rattle',.51,.87,.021],['split',.48,.92]],
    bench:[['crash',.82,.86],['split',.47,.72,.025]],
    // The same metal, paper and wood are heard in the stalls, in the case and at the workbench.
    pick:[['tick',.25,.91],['cash',.24,1.05,.012]],
    coin:[['coins',.38,1.23]],
    win:[['chop',.32,1.02],['ding2',.24,.75,.045],['gong',.29,1.19,.02]],
    bell:[['gong',.46,.94],['plank1',.23,.96]],
    gong:[['gong',.52,1.1]],
    drum:[['drum',.61,1.13],['tick',.18,.85]],
    reply:[['drum',.28,.95,.38,-.24],['drum',.25,1,.665,-.24]],
    hammer:[['stick',.56,.69],['plank',.48,1.22]],
    weight:[['cash',.22,.64],['stick',.27,.76]],
    wrap:[['fold',.36,.94],['page',.21,1.33,.085],['chop',.32,.91,.42]],
    tea:[['leaf',.31,.94],['tick',.12,1.28,.034]],
    cup:[['cup',.26,1.04]],
    pour:[['cup1',.22,1.17],['pour',.36,1.12,.072]],
    thread:[['leaf',.17,.78],['tick',.18,.86,.02]],
    ui:[['tick',.25,.86],['plank1',.105,1.8]],
    stamp:[['chop',.56,.94],['book',.24,1.32,.015]],
    page:[['page',.25,1.3]],
    talk:[['ink',.18,1.31],['page',.139,1.68]],
    door:[['door',.21,1.39],['latch',.23,1.12,.716]],
    latch:[['latch',.28,.96]],
    axle:[['axle',.24,1.025],['creak',.117,.75,.063]],
    wheel:[['axle',.165,1.2],['creak',.06,.84,.036]],
    caneCut:[['stick',.44,.87],['split',.28,1.21,.004]],
    bird:[['bird',.086,1.04]],
    breeze:[['gust',.074,.86]],
    boat:[['oar',.16,.87],['splash',.09,.89,.46,.16]],
    // The same river recordings, cut much closer for the school pool.
    poolStart:[['ding2',.48,1.16],['plank',.6,1.43],['air',.39,1.5]],
    paddle:[['oar',.17,1.54],['splash',.12,1.61,.027]],
    poolAir:[['air',.34,.83],['splash',.21,1.2,.075]],
    poolDive:[['splash',.62,.91],['oar',.23,1.24,.078]],
    poolTurn:[['oar',.37,.84],['splash',.23,1.37,.061]],
    poolRush:[['turn',.49,1.38],['splash',.45,1.45,.037]],
    poolHit:[['slap',.43,.94],['fist',.46,.77],['splash',.27,1.52,.02]],
    poolKick:[['heel',.51,.88],['splash',.43,1.05,.048]],
    poolThrow:[['fall',.5,.74],['splash',.72,.77,.036],['oar',.32,.95,.108]]
  };

  const floors={
    street:[['sole',.195,1]],
    steps:[['sole',.216,1.08],['tick',.097,.65,.003]],
    wood:[['shoe',.24,1.01],['sole',.116,.94,.008]],
    hall:[['sole',.205,1.04],['tick',.14,.77]],
    bridge:[['sole',.2,1.06],['plank',.15,1.08,.003],['stick',.081,.6]],
    dust:[['sole',.157,1],['grit',.104,1.32,.005]]
  };
  // Each set auditions the same events as play. Seconds are on the audio clock, not a frame timer.
  const scenes=[
    ['拳腳有聲','輕拳、重拳、掃腿',[
      [0,'swing'],[.058,'thud'],[.328,'swing'],[.39,'thud'],[.787,'whip'],[.864,'heavy'],
      [1.51,'whip'],[1.587,'footHit'],[2.07,'sweep'],[2.157,'sweepHit'],[2.54,'land']]],
    ['見招拆招','擋住、架開、破防',[
      [0,'stance'],[.283,'swing'],[.346,'guard'],[.963,'whip'],[1.043,'parry'],
      [1.89,'whip'],[1.969,'breakGuard'],[1.969,'heavy'],[2.46,'swing'],[2.524,'thud']]],
    ['借力摔人','扛起、拋出、落地',[
      [0,'grip'],[.41,'step','street'],[.665,'step','street'],[.93,'throw','',.14],
      [1.39,'collide','',.26],[1.488,'slam','',.19],[1.79,'land','',.43],[2.45,'coin']]],
    ['甘蔗當棍','拾起、揮棍、折斷',[
      [0,'takeCane'],[.54,'pole'],[.623,'staffHit'],[1.12,'pole'],[1.209,'guard'],
      [1.859,'pole'],[1.944,'staffHit'],[1.953,'snap'],[2.347,'land']]],
    ['輕功反擊','示警、閃身、連打',[
      [0,'warn','',.17],[.311,'dash','',-.21],[.536,'sweep','',.11],[.617,'evade'],
      [1.047,'power'],[1.294,'slash'],[1.377,'thud'],[1.52,'thud'],[1.69,'finisher'],[2.15,'land'],[2.72,'win']]],
    ['腳下風景','石板、木地板、大廳',[
      ...['street','wood','hall'].flatMap((room,i)=>[0,.312,.617].map((dt,j)=>[i*1.24+dt,'step',room,j%2?.12:-.12]))]],
    ['茶行半日','揀茶、過秤、斟茶',[
      [0,'tea'],[.34,'tea'],[.72,'weight'],[1.045,'weight'],[1.5,'wrap'],[2.34,'pour']]],
    ['廟埕早晨','雀聲、車輪、鐘聲',[
      [0,'bird','',-.41],[.66,'axle','',-.25],[1.63,'axle','',.16],[2.47,'bell']]],
    ['渡口收工','水聲、船錢、腳步',[
      [0,'boat','',-.38],[1.16,'step','bridge'],[1.469,'step','bridge'],[1.91,'coin'],
      [2.54,'page'],[2.96,'stamp'],[3.487,'boat','',.41]]]
  ];
  // Separate shuffle bags keep cosmetic variation out of the combat simulation's RNG.
  let seed=0x9216ad81;
  const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};
  const pool=new Map(),previous=new Map();
  function take(name){
    const count=families[name];
    if(!count)return name;
    let bag=pool.get(name);
    if(!bag?.length){
      bag=Array.from({length:count},(_,i)=>i+1);
      for(let i=count-1;i>0;--i){
        const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];
      }
      if(bag.at(-1)===previous.get(name))[bag[0],bag[count-1]]=[bag[count-1],bag[0]];
      pool.set(name,bag);
    }
    const index=bag.pop();previous.set(name,index);return name+index;
  }
  const tuned=new Set(['bell','win','ready','warn','parry','gong','reply','power','breakGuard','rage']);
  const trim={sole1:1.16,sole2:.67,sole5:.82,shoe2:.78,cuff1:.74,cuff4:1.43,heel1:1.12};
  function render(event,material,amount,send){
    const recipe=event==='step'?floors[material]||floors.street:fixed[event];
    if(!recipe)return;
    const speed=event==='step'?1+(amount-1)*.38:1;
    const pitch=tuned.has(event)?1:.955+random()*.09;
    const strength=amount*(.95+random()*.074);
    for(const [name,level,rate,wait=0,side=0] of recipe){
      const chosen=take(name);
      send(chosen,(trim[chosen]||1)*level*strength,rate*speed*pitch,wait,side);
    }
  }
  return {render,scenes,random};
})();
