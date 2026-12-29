/* Every time mark comes from simulation seconds. The attack reader
   asks the same swept shape as Oriel's paw, not a second countdown. */
let noonDressed=false,stampInk='',bowKeys='';
const hourHands=()=>padUI?['X','B','LB','A','Y','RB']:touchUI?['Bow','Slip','Rain','Jump','Beat','Fold']:['J','K','R','Space','E','Q'];
function hourGiftTip(){
 return 'On dry ground, press '+(padUI?'RT + B':touchUI?'Sunstep':'Z')+' to dash. Jump as you go to vault.';
}
function noonClothes(){
 noonDressed=mode==='play'&&noonOpen();
 document.body.classList.toggle('noonLive',noonDressed);
 show('noonHUD',noonDressed);bowKeys='';
 if(noonDressed)noonHud(trip.noon);
}
function hourNarration(n){
 const intro=n.scene==='entry',won=n.scene==='won',lost=n.scene==='lost',a=n.age;
 const caption=intro?a<2.59?['A letter in a bottle','“Please don’t let the noon bell ring.”']:
    ['Flyleaf Beach','“Papa’s ship is late.”']:
    lost?['','The bell rings once.']:
    won?a<2.469?['Oriel','“Then one morning, a sail on the horizon.”']:
     a<4.623?['A reply in a child’s hand','“He’s home.”']:a<7.33?['The Lion at Noon','“You can come home too.”']:['','']:
    n.act===0?['Oriel','“I stopped the sun for her.”']:['Oriel','“I waited until the stars came out.”'];
 setText('hourWhose',caption[0]);setText('hourWords',caption[1]);
 const act=won||lost?'Continue':'Skip';
 setText('hourSkip',touchUI?act:(padUI?'A':'Space')+'  ·  '+act);
}
function hourDress(n){
 const rule=noonRule(n),race=hourRival(n.level),duel=hourGap(n,race),key=rule.name+n.act+!!duel;
 if(stampInk!==key){
    setText('hourAct','Act '+['I','II','III'][n.act]);
    setText('hourChapter',noonActs[n.act]);
    $('hourCoat').innerHTML='<i></i>'.repeat(rule.coat);
    $('hourRays').innerHTML=Array.from({length:noonMax},(_,i)=>`<path transform="rotate(${i*30+15})" d="M0 -27 -5 -35 0 -48 5 -35Z"/>`).join('');
    const [start,end]=rule.white;
    $('hourSweet').style.left=start*100/1.039+'%';$('hourSweet').style.width=(end-start)*100/1.039+'%';
    stampInk=key;
 }
 const hand=$('hourRival');hand.hidden=!duel;
 if(duel){
    hand.style.left=duel.remaining*100+'%';
    setText('hourAct',['I','II','III'][n.act]+'  ·  '+(duel.t/120).toFixed(1)+' s');
    const points=Math.abs(duel.delta);
    setText('hourChapter',duel.delta?points+(duel.delta>0?' ahead':' behind'):'Level');
 }
 const hp=$('hourHp');
 hp.style.transform='scaleX('+n.life/noonLife(n)+')';
 hp.classList.toggle('lit',n.shock>.056);
 $('hourBattle').classList.toggle('hurt',n.ring>.085);
 for(const [i,el] of [...$('hourCoat').children].entries())el.classList.toggle('gone',i>=n.coat);
 for(const [i,el] of [...$('hourRays').children].entries())el.classList.toggle('sun',i<n.charge-.25);
 $('hourWheel').classList.toggle('gold',noonCrown(n));
 setText('hourCharge',noonCrown(n)?'Ready':Math.floor(n.charge)+' / '+noonMax);
 $('hourStam').style.transform='scaleX('+sat(P.stam/Math.max(1,P.max))+')';
 $('hourCoat').setAttribute('aria-label',n.coat+' hearts remaining');
 setText('hourChain',n.streak>1?'×'+n.streak+'  chain':'');
}
function hourFingers(n,keys){
 const fly=P.state==='glide',air=P.state==='air',crown=noonCrown(n),dash=n.step>0;
 const beat=canBeat(),id=[fly,air,padUI,touchUI,crown,dash,beat].join(',');
 if(bowKeys===id)return;
 bowKeys=id;
 const names=['Bow','Slip','Rain',air?'Glide':'Jump','Beat','Fold'];
 const list=fly?(beat?[0,1,2,4,5]:[0,1,2,5]):[0,1,2,3];
 $('hourKeys').innerHTML=list.map(i=>`<span class="${i===2&&crown?'ready':i===1&&dash?'wait':''}"><kbd>${keys[i]}</kbd>${names[i]}</span>`).join('');
 const r=$('hourTouch').children;
 r[1].classList.toggle('wait',dash);r[2].classList.toggle('ready',crown);
 r[3].hidden=fly;r[3].textContent=names[3];r[4].hidden=!fly;r[5].hidden=!fly;
 r[4].classList.toggle('wait',!beat);r[4].setAttribute('aria-disabled',String(!beat));
}
function hourReadAttack(n,keys){
 let title='',tip='',pct=0,warn=false;
 const m=n.move,q=m&&noonThreat(n);
 if(noonEdge(n)>.76){
    title='Turn back';tip='Stay near the brass dial';
 }else if(m&&m.elapsed<m.active+m.wind&&(q||m.elapsed<m.wind)){
    const what=noonAttacks[m.kind];
    title=what.name;
    if(!q)tip='Out of reach';
    else if(q.high)tip='Stay aloft';
    else if(q.eta<.24&&n.step<=0){
       tip=(touchUI?'Slip':keys[1]+'  ·  Slip')+' now';
       warn=true;
    }else tip=what.tip;
    pct=1-sat((q?q.eta:m.wind-m.elapsed)/m.wind);
 }else if(n.warning>0){
    title='Fill the sun';tip='Land hits or return a strike';
 }else if(!n.stats.shots&&!n.bow&&n.seconds<9){
    title='Bow of Hours';tip=touchUI?'Hold Bow, release on white':'Hold '+keys[0]+', release on white';
 }else if(noonCrown(n)&&!n.shower){
    title='Sunfall';tip=touchUI?'Tap Rain for nine arrows':keys[2]+'  ·  Rain nine arrows';
 }
 $('hourTouch').classList.toggle('returnReady',warn);
 const block=$('hourThreat');
 block.hidden=!title;
 if(title){
    setText('hourTell',title);setText('hourAdvice',tip);
    block.classList.toggle('now',warn);
    $('hourWhen').style.transform='scaleX('+pct+')';
    $('hourWhen').parentElement.hidden=!pct;
 }
}
function noonHud(n){
 const live=noonActive(n);
 show('hourBattle',live);show('hourFilm',!live);
 if(!live)return hourNarration(n);
 hourDress(n);
 const keys=hourHands();
 hourFingers(n,keys);hourReadAttack(n,keys);
 const aim=n.bow>0;
 show('hourFocus',aim);
 if(aim){
    const pct=n.bow/1.039,white=noonDraw(n)==='white';
    $('hourFocus').classList.toggle('white',white);
    $('hourTouch').classList.toggle('loose',white);
    $('hourString').style.left=100*pct+'%';
    $('hourWind').style.transform='scaleX('+pct+')';
    setText('hourLoose',white?'Release':pct>noonRule(n).white[1]/1.039?'Full draw':'Draw');
 }
 if(!aim)$('hourTouch').classList.remove('loose');
 const last=n.flecks[n.flecks.length-1];
 const bloom=n.slow>0?'Returned':n.shower>.454?'Sunfall':n.ring>.031?'−1 heart':
    last&&last.age<.392&&last.kind==='white'?'Perfect  +'+last.damage:'';
 show('hourFlourish',!!bloom);if(bloom)setText('hourFlourish',bloom);
}

function sunControl(){
 const node=$('pSun');
 const allow=touchUI&&mode==='play'&&sunFoot();
 if(!allow){node.hidden=true;return;}
 node.hidden=false;
 node.disabled=!sunReady();
 const name=trip.sun?Math.max(1,Math.ceil((sunWait-trip.sun.tick)/120))+' s':'Sunstep';
 setText('pSun',name);node.classList.toggle('fired',sunRush()&&sunWhite(trip.sun.tick));
 node.classList.toggle('left',bellFooting()&&!$('pPage').hidden);
}
