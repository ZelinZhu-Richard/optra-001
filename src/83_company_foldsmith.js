/* Eight miniature cuts of the same silhouettes as Ida's creatures.
   Marker colour belongs to the weapon, not the equipped lead. */
const CREW_BENCH_ART=[
 'M2 3l7 3 3-1 3 1 7-3-3 9 2 2-9 8-9-8 2-2ZM3 4l9 17 9-17M6 12l3 2m9-2-3 2',
 'M1 5l8 4 3-4 3 4 8-4-6 10-3-1 1 7-3-2-3 2 1-7-3 1ZM2 6l10 7L22 6m-10 7V6',
 'M3 11q1-7 10-6l5-3-1 6 4 4-9-3q-5 1-9 2ZM3 13l8 2q4-1 10-2-2 7-10 6l-5 3 1-6ZM8 8h.1M16 16h.1',
 'M9 14C-2 20 0 0 10 5l2 3 2-3c10-5 12 15 1 9L12 22ZM9 14Q3 6 5 12M15 14q6-8 4-2M12 8v13',
 'M1 3l8 7 3-7 3 7 8-7-3 11-5 1 3 7-6-4-6 4 3-7-5-1ZM2 4l10 12L22 4M12 16V7',
 'M12 5v17M11 5l1-3 1 3ZM11 10Q1-1 1 7q1 4 10 3Zm2 0Q23-1 23 7q-1 4-10 3Zm-2 1Q3 21 2 16q0-6 9-5Zm2 0q8 10 9 5 0-6-9-5Z',
 'M1 4l8 3 3-3 3 3 8-3-4 10-7 3-7-3ZM1 4l11 12L23 4M12 5v11q-1 6 7 6',
 'M4 8l8-5 8 5 1 9-9 5-9-5ZM8 10l4-3 4 3v5l-4 3-4-3ZM4 8l4 2m8 0 4-2M3 17l5-2m8 0 5 2M12 18v4M12 3v4'
];
function crewBenchArt(i){
 return `<svg viewBox="-1 -1 26 26" aria-hidden="true"><path d="${CREW_BENCH_ART[i]}" stroke="currentColor" stroke-width="1.66" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>`;
}
function crewBenchPins(q,percent=u=>clamp((u+360)/7.2,2,98)){
 return crewBenches(q).map(p=>{
    const i=p.id,beast=CREW_BEASTS[i],active=q.book.foldPin===i,label='Track '+beast.animal+' at '+p.place;
    const css=`left:${percent(p.x)}%;top:${percent(p.z)}%;--fold:${crewColorHex(beast.tone)}`;
    return crewButton('foldpin-'+i,crewBenchArt(i),'','crMapPin crFoldPin'+(active?' crFollow':''),`title="${label}" aria-label="${label}" aria-pressed="${active}" style="${css}"`);
 }).join('');
}
function crewBenchList(q){
 const book=q.book;
 const rows=crewBenches(q).map(p=>{
    const i=p.id,beast=CREW_BEASTS[i],gold=crewFoldGold(book,i),best=book.foldBest[i],active=book.foldPin===i;
    const description=active?'Tracking':gold?'Gold':best?'Best':Math.round(crewGap(p,crewLead(q)))+' m';
    const text=`${crewBenchArt(i)}<span><strong>${beast.animal} · ${CREW_ROSTER[i].name}</strong><small>${p.place}  /  ${beast.name}</small></span>
       <span><b>${description}</b><small>${best?crewTime(best):'Track'}</small></span>`;
    return crewButton('foldpin-'+i,text,'','crBenchRow'+(active?' crFollow':''),`style="--fold:${crewColorHex(beast.tone)}" aria-pressed="${active}"`);
 }).join('');
 return `<div class="crBenches"><h3>The Foldsmith <small>${crewCountBits(book.folds)} / 8</small></h3>
    <p>Choose an animal to follow. Pass its trial to keep the weapon. Visit ${q.port?'Mount Quire':'Bellwater'} for the other four.</p>${rows}
    <p>${book.folds===255?'All eight recovered. Revisit any bench to read Ida’s letter.':book.foldPin>=0?'Tap a tracked animal again to return to your route.':'A gold time is optional. You can try again at any bench.'}</p></div>`;
}

function crewFoldKeys(u){
 const pad=padUI,touch=u?u.touch:touchUI&&!pad;
 const k=pad?crewPrompts:touch?crewNames:crewLetters;
 return {...k,switch:pad?'D-pad':touch?'Portrait':'1 – 4'};
}
function crewFoldSteps(i,k){
 const moves=[['skill','heavy'],['skill','draw'],['skill','switch','heavy'],['skill','cut','heavy'],
    ['heat','skill','heavy'],['skill','cut','heavy'],['skill','catch','heavy'],['skill','soak','heavy']][i];
 return moves.map(key=>({draw:'Hold '+k.heavy,heat:'Hold '+k.cut,catch:'Catch',soak:'Absorb'})[key]||k[key]);
}
function crewFoldCard(d){
 const trip=d.foldTrip,i=trip.id,book=d.book,test=d.q?.foldTrial;
 const won=trip.mode==='won',away=trip.mode==='away',lost=trip.mode==='lost';
 const beast=CREW_BEASTS[i],hero=CREW_ROSTER[i],job=CREW_BENCHES[i];
 const owned=crewArmOwned(book,i,4),gold=crewFoldGold(book,i),best=book.foldBest[i];
 const wearing=crewRoleArm(book,i)===4;
 const intro=test?'Paused':won?trip.record?'New best':'Trial complete':away?'Outside the circle':lost?'A torn page':job.place;
 const actions=test?crewPrime('resume','Resume')+crewButton('foldtry','Restart','sword'):
    won?crewPrime('foldwear',wearing?'Return with '+hero.name:'Equip for '+hero.name,crewArmID[i])+crewButton('foldtry','Retry','sword'):
    crewPrime('foldtry',owned||lost||away?'Try again':'Borrow and begin',crewArmID[i])+
      (owned&&!wearing?crewButton('foldwear','Equip','ok'):'');
 const title=won?'Pattern recovered':test?'Trial in progress':hero.name+'  ·  '+hero.class;
 const steps=crewFoldSteps(i,crewFoldKeys()).map(key=>`<kbd>${key}</kbd>`).join(' <i>›</i> ');
 const emblems=CREW_BEASTS.map((b,j)=>`<i class="${j===i?'current ':''}${crewFoldGold(book,j)?'gold':crewBit(book.folds,j)?'earned':''}" title="${b.animal}">${crewBenchArt(j)}</i>`).join('');
 return `<article class="crBenchCard" style="${crewStyle(i)}">
    <div class="crBenchTop">${crewButton('foldback',test?'Leave trial':won&&!wearing?'Keep loadout':'Return','back','crBack')}${!test&&book.folds===255?crewButton('foldletter','Ida’s letter','print','crMailReplay'):`<span>${intro}</span>`}</div>
    <div class="crBenchBody">
     <div class="crBenchTitle"><span>${crewBenchArt(i)}</span><div><small>The Foldsmith &nbsp; / &nbsp; ${crewIndex(i)}</small><h2>${beast.name}</h2></div></div>
     <div class="crBenchOwner">${crewFaceArt(i)}<b>${title}</b><span>${beast.animal}</span></div>
     <blockquote>“${beast.letter}” <i>Ida</i></blockquote>
     <div class="crBenchSteps">${won?`<strong>${crewTime(trip.result)}</strong>  ${trip.result<=job.par*120?'Gold seal':'Complete'}`:steps}</div>
     <p>${won?beast.call:job.move}</p>
     <div class="crBenchTime">${gold?crewIcon('ok'):crewIcon('seal')} Gold &nbsp; ${job.par} sec ${best?`<span>Best &nbsp; ${crewTime(best)}</span>`:'<span>Unlimited attempts</span>'}</div>
    </div>
    <div class="crBenchActions">${actions}</div>
    <div class="crBenchSeals" aria-label="${crewCountBits(book.folds)} of 8 recovered">${emblems}</div>
 </article>`;
}
function crewFoldAdvice(q,u){
 const t=q.foldTrial,i=t.id,b=crewBeastGet(q,i),a=crewLead(q);
 const k=crewFoldKeys(u),hero=q.roster[i];
 if(t.done)return 'Pattern recovered';
 if(t.exit||crewGap(a,t.bench)>=10.96)return 'Return to the lantern';
 if(t.due)return 'Follow through';
 const active=crewRole(a)===i;
 if(!b){
    if(!active)return (a.slot===i%4?u.touch?'Tap portrait':padUI?'D-pad twice':'Z':k.switch)+'   ·   Call '+CREW_ROSTER[i].name;
    if(i===4&&hero.pips<3)return 'Hold '+k.cut+'   ·   Heat '+hero.pips+' / 3';
    if(hero.skill>0)return CREW_ROSTER[i].skill+' in '+Math.ceil(hero.skill/120)+'s';
    if(crewGap(a,t.foe)>3.49&&!crewRanged(a))return 'Get close to the target';
    return k.skill+'   ·   '+CREW_ROSTER[i].skill;
 }
 const host=CREW_ROSTER[i].name;
 if(i===2&&active)return k.switch+'   ·   Change courier';
 if(!active&&i===1)return k.switch+'   ·   Call '+host;
 if(i===1)return a.action?.key==='draw'?'Release on gold':'Hold '+k.heavy+'   ·   Aim';
 if(i===3&&!t.foe.cracked)return k.cut+'   ·   Crack the guard';
 if(i===4&&b.heat<3)return 'Build 3 heat and cast again';
 if(i===5&&!b.landed)return a.ground?k.jump+'   ·   Jump':k.cut+'   ·   Air cut';
 if(i===6&&!b.caught)return 'Stand still   ·   Catch a shot';
 if(i===7&&!b.caught)return 'Stay close   ·   Take a hit';
 if(crewGap(a,t.foe)>3.49&&!crewRanged(a))return 'Get close and use '+k.heavy;
 return k.heavy+'   ·   Land a heavy hit';
}
function crewFoldHUD(d,q,u,x,y){
 const t=q.foldTrial,i=t.id,k=CREW_BEASTS[i],{c,w,scale:s}=u;
 const room=w*(w<510?.557:.482),at=t.elapsed||q.real;
 const ok=at<=CREW_BENCHES[i].par*120;
 crewLabel(c,k.name+'    /    '+crewTime(at),x,y+3*s,Math.max(12,15.372*s),
    ok?crewHUDGold:crewHUDPaper,'left','Body',700,1.14,room);
 const tip=crewFoldAdvice(q,u);
 crewLabel(c,tip,x,y+29*s,Math.max(15,22*s),crewHUDPaper,'left','Deck',600,1.133,room);
 if(t.miss&&q.t-t.miss<178&&!t.done&&!t.due)
    crewLabel(c,'Try the sequence again',x,y+53*s,Math.max(12,14*s),crewHUDGold,'left','Body',700,1.14,room);
}
