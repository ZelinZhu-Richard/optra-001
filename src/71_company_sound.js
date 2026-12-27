/* The same tines as the last light, now above a struck ship's hull.
   All voices are generated locally. Pan incoming cues by the bearing
   of the source in the player's control frame. A single output gate
   can stop even the tail of a delayed hit when leaving the court. */
function crewSoundGate(d){
 const bus=AC.createGain(),wet=AC.createGain();
 bus.gain.value=.731;wet.gain.value=.246;bus.connect(OUT);bus.connect(wet);wet.connect(WET);
 return d.audio={bus,wet,tick:AC.currentTime+.037,bar:0,foot:0,
    last:0,cursors:{},sides:new Map(),count:0,heard:new Set()};
}
function crewSilence(d){
 const audio=d?.audio;
 if(!audio||!AC)return;
 if(audio.engine)crewStopEngine(audio,AC.currentTime);
 if(audio.foley?.engine)crewStopEngine(audio.foley,AC.currentTime);
 audio.bus.gain.setTargetAtTime(0,AC.currentTime,.023);
 d.audio=null;
}
function crewVoice(m,pan=0){
 if(!AC.createStereoPanner||Math.abs(pan)<.12)return m.bus;
 const k=clamp(Math.round(pan*5),-5,5);
 let node=m.sides.get(k);
 if(!node){
    node=AC.createStereoPanner();node.pan.value=k*.18;node.connect(m.bus);m.sides.set(k,node);
 }
 return node;
}
function crewPitch(m,p,vol,span,t,shape='sine',to=p,pan=0,attack=.007){
 if(vol<.001||m.count>44)return;
 m.count++;
 const o=AC.createOscillator(),g=AC.createGain(),v=g.gain;
 o.type=shape;o.frequency.setValueAtTime(Math.max(22,p),t);
 if(to!==p)o.frequency.exponentialRampToValueAtTime(Math.max(22,to),t+span*.863);
 v.setValueAtTime(0,t);v.linearRampToValueAtTime(vol,t+attack);v.exponentialRampToValueAtTime(.0002,t+span);
 o.connect(g);g.connect(crewVoice(m,pan));
 o.start(t);o.stop(t+span+.026);
}
function crewHiss(m,frequency,to,vol,length,t,pan=0,resonance=1.3){
 if(m.count>45||vol<.001)return;
 m.count++;
 const o=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();
 o.buffer=noiseBuf;f.type='bandpass';f.Q.value=resonance;
 f.frequency.setValueAtTime(frequency,t);f.frequency.exponentialRampToValueAtTime(to,t+length);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.011);
 g.gain.exponentialRampToValueAtTime(.00031,t+length);
 o.connect(f);f.connect(g);g.connect(crewVoice(m,pan));o.start(t,soundScatter()*1.35,length+.03);
}
function crewPeal(m,f,vol,time,pan=0,span=1){
 for(const [k,w,d] of [[1,1,1],[1.496,.41,.72],[2.027,.38,.682],[3.273,.117,.31],[5.412,.073,.172]]){
    crewPitch(m,f*k,vol*w,d*span,time,'sine',f*k*.999,pan);
 }
}
function crewChime(word,slot=0){
 if(!AC||muted)return;
 const port=word==='port',start=word==='start',up=word==='victory',wear=word==='wear';
 if(up||start){
    noise(.51,.176,'lowpass',2331,127);
    tone(149,42,.61,.234);
 }
 const chimes=port?[349.23,392,587.33,523.25]:start?[196,293.66,392]:up?[293.66,440,523.25,659.25,880,1174.66]:
    wear?[[392,587.33],[523.25,783.99],[293.66,440],[220,329.63]][slot]:[392,293.66,233.08,146.83];
 for(const [i,p] of chimes.entries())tine(p,up?.079:.044,i*(up?.113:.089),up?1.86:.957);
}
function crewImpactSound(m,q,e,pan,k,t){
 const strong=e.hard||e.kind==='counter';
 const slot=e.slot,n=.917+hash2(e.id,0)*.166;
 const block=e.type==='block',factor=block?.71:e.passive?.537:strong?1.338:1;
 const c=k*factor;
 const f=(e.role>=4?[173,1163,1521,344]:[527,924,771,193])[slot]*n;
 crewPitch(m,block?317:158,c*.229,.276,t,'sine',block?83:39,pan);
 crewHiss(m,1553,236,c*.392,.186,t,pan,.53);
 crewHiss(m,7214,1147,.164*c,.214,t+.013,pan,1.6);
 if(!e.passive||e.value>135){
    crewPitch(m,f,.071*c,.427,t+.002,'triangle',f*.848,pan);
    crewPitch(m,f*2.213,.041*c,.181,t+.019,'sine',f*2.046,pan);
 }
 if(block||slot===3&&strong)crewPeal(m,block?512:168,.085*c,t+.016,pan,.59);
}
/* Each prop has a short, dry mechanical attack. The resonances belong
   to the event's actor, who may already have handed the lead away. */
function crewOtherCue(m,e,pan,k,t,lapse){
 const id=e.type,s=e.slot,role=e.role;
 if(id==='duet'){
    const p=[215,398,513,172][s];
    crewHiss(m,1147,6839,.187*k,.246,t,pan);
    for(const sign of [-1,1]){
       const l=clamp(pan*.47+.574*sign,-1,1);
       crewPitch(m,p*(sign<0?.685:2.381),.118*k,.316,t,'sine',p*1.48,l);
       crewPitch(m,p*(1+sign*.005),.096*k,.861,t+.089,'sine',p,l,.022);
    }
    return true;
 }
 if(!(role>=4&&role<8))return false;
 if(id==='swing'){
    const act=CREW_OTHER_MOVES[s]?.[e.key];
    if(!act||['burst','skill','chorus'].includes(e.key))return true;
    const heavy=e.key==='heavy';
    for(const strike of act.strikes){
       const at=t+Math.max(0,strike.at/120-.064);
       if(role===4){
          if(strike.kind==='vent')continue;
          const side=clamp(pan+(strike.side||1)*.167,-1,1);
          crewHiss(m,2564,368,.29*k,.103,at,side,.724);
          crewPitch(m,307,.095*k,.113,at,'triangle',73,side);
          crewHiss(m,6301,4071,.092*k,.07,at+.082,side,1.52);
       }else if(role===5){
          if(strike.kind==='needle'||strike.kind==='groundDrill')continue;
          crewHiss(m,519,3472,.213*k,.248,at,pan,1.91);
          crewHiss(m,4762,476,.236*k,.197,at+.061,pan,.923);
          crewPitch(m,798,.046*k,.248,at,'sine',319,pan,.033);
       }else if(role===6){
          crewPitch(m,526,.049*k,.192,at,'sine',heavy?1816:877,pan);
          crewHiss(m,2251,6176,.111*k,.197,at,pan,3.12);
       }else{
          crewHiss(m,397,1173,.248*k,.259,at,pan,.74);
          crewPitch(m,175,.108*k,.223,at,'triangle',61,pan);
          crewPitch(m,493,.042*k,.333,at+.043,'sine',479,pan);
       }
    }
    return true;
 }
 if(id==='shot'&&role===6){
    if(lapse('stardust',.053)){
       crewPitch(m,e.kind==='giant'?579:1287,.087*k,.212,t,'sine',327,pan);
       crewPitch(m,1798,.034*k,.199,t+.057,'sine',824,-pan);
       crewHiss(m,5144,872,.09*k,.167,t,pan);
    }
    return true;
 }
 if(id==='steam'){
    const n=sat(e.count/6);
    crewPitch(m,167,.195*k,.338,t,'triangle',41,pan);
    crewHiss(m,5172,251,.341*k,.456+n*.462,t,pan,.56);
    for(let i=0;i<e.count;i++){
       const at=t+.046+.105*i;
       crewHiss(m,1136,104,.165*k,.123,at,pan,.37);
       crewPitch(m,138-i*4,.123*k,.147,at,'sine',38,pan);
    }
    return true;
 }
 if(id==='vault'){
    crewHiss(m,284,8171,.393*k,.587,t,pan,1.86);
    crewPitch(m,234,.11*k,.45,t,'sine',1446,pan,.039);
    return true;
 }
 if(id==='twinkle'||id==='ray'){
    if(!lapse(id,.076))return true;
    if(id==='ray'){
       crewPitch(m,2031,.13*k,.247,t,'sine',119,pan);
       crewHiss(m,7842,364,.277*k,.464,t,pan,1.41);
    }else{
       const p=897+147*e.n;
       crewPitch(m,p,.064*k,.431,t,'sine',p*1.097,pan);
       crewPitch(m,p*2.243,.021*k,.278,t+.024,'sine',p*2.14,pan);
    }
    return true;
 }
 if(id==='peal'||id==='brace'){
    const guard=id==='brace',p=guard?e.perfect?481:281:138+17*e.n;
    crewPitch(m,256,.209*k,.264,t,'triangle',47,pan);
    crewHiss(m,7831,501,.22*k,.186,t,pan,.65);
    crewPeal(m,p,.157*k,t,pan,guard?.623:1.56);
    crewPitch(m,p*1.009,.066*k,guard?.46:1.928,t+.023,'sine',p*1.008,-pan);
    return true;
 }
 if(id==='skill'||id==='burst'){
    const wide=id==='burst',dt=wide?e.focus/120:.229;
    const source=[126,469,1211,257][s],end=[57,1298,378,193][s];
    crewPitch(m,source,.151*k,dt+.237,t,s===0?'triangle':'sine',end,pan,.041);
    crewHiss(m,[1431,482,8112,629][s],[5177,4871,919,118][s],.264*k,dt+.242,t,pan,s===2?2.63:.726);
    if(s===3)crewPeal(m,221,.124*k,t,pan,1.32);
    if(s===0)crewHiss(m,2127,277,.296*k,.172,t+.082,pan,.412);
    if(wide){
       crewPitch(m,68,.158,.728,t,'sine',41,pan);
       crewHiss(m,149,2363,.269,dt+.21,t,pan,.84);
       crewPeal(m,source*.73,.096*k,t+.064,-pan,1.443);
    }
    return true;
 }
 return false;
}
function crewCue(m,v,q,e){
 const a=crewLead(q),b=q.thread?crewThreadPlayer(q,1):a;
 const hero=q.thread?{x:(a.x+b.x)*.5,z:(a.z+b.z)*.5}:a;
 const dir=crewYaw(hero,e),distance=crewGap(hero,e);
 const k=1/(1+.0037*distance*distance),pan=Math.sin(v.eye.yaw-dir)*sat(distance/2),now=AC.currentTime+.004;
 const s=e.slot??0,p=[440,586,659,293.66][s]||276;
 const id=e.type;
 const lapse=(kind,duration)=>{
    if(now-(m.cursors[kind]??-1e3)<duration)return false;
    m.cursors[kind]=now;return true;
 };
 if((q.plane||id==='skyExit')&&crewAirFoley(m,v,q,e,pan,distance,now,lapse))return;
 if((q.thread||id==='tow'||id==='kitefall')&&crewThreadCueSound(m,e,pan,now,lapse))return;
 if((q.hart||id==='hoof'||q.stag&&['mount','dismount','bellDrop','gather','alight','rush','saddleShot'].includes(id))&&crewHartCueSound(m,v,q,e,pan,k,now,lapse))return;
 if((q.archive||id==='borrow'||id==='borrowed')&&crewArchiveCue(m,e,pan,k,now))return;
 if(crewOtherCue(m,e,pan,k,now,lapse))return;
 switch(id){
    case 'fleet':case 'shell':case 'carbon':case 'battery':
       crewCarbonCue(m,q,e,pan,k,now,lapse);break;
    case 'swing':{
       const strike=CREW_MOVES[s]?.[e.key]?.strikes[0];
       if(!strike||e.key==='burst'||e.key==='skill')return;
       const delta=Math.max(0,strike.at/120-.051);
       const n=hash2(e.id,1);
       crewHiss(m,[968,4152,2163,467][s],p*2.9,.181+.114*n,s===3?.369:.22,now+delta,pan);
       crewPitch(m,p*.287,.129,.224,now+delta,'triangle',p*(s===1?1.33:.138),pan);
       if(e.key==='heavy')crewPeal(m,p*.5,.097,now+delta,pan,.671);
       break;
    }
    case 'draw':crewPitch(m,94,.051,.551,now,'triangle',421,pan,.115);break;
    case 'release':crewPeal(m,1282,.058,now,pan,.312);break;
    case 'strike':case 'block':
       if(lapse('contact',e.passive?.077:.026))crewImpactSound(m,q,e,pan,k,now);
       break;
    case 'fold':{
       const f=[196,329,514,136][s];
       crewPitch(m,f,.159*k,.411,now,'triangle',47,pan);
       crewHiss(m,3196,163,.316*k,.317,now,pan,.61);
       crewPitch(m,f*2.613,.053*k,.641,now+.024,'sine',f*2.596,pan);
       if(e.index===3)crewPeal(m,98,.161*k,now+.043,pan,2.15);
       break;
    }
    case 'alert':{
       const o=crewFind(q,e.foe);
       if(!o||!o.boss||!q.port||!lapse('warden',6.51))break;
       const i=o.boss-2,base=[73.42,164.81,98,110,55][i]||82.41;
       crewHiss(m,164,892,.269,.813,now,-.231,.17);
       crewPitch(m,base*.737,.216,1.321,now,'sine',base*.531,pan,.196);
       for(let j=0;j<3;j++){
          const t=now+j*.264+.043;
          crewPeal(m,base*(j===1?3:2),.093,t,j-.934,1.727);
       }
       break;
    }
    case 'tell':
       crewPitch(m,154,.064*k,.24,now,'triangle',266,pan);
       crewHiss(m,876,362,.194*k,.236,now,pan);
       break;
    case 'change':{
       for(let i=0;i<5;i++){
          const t=now+.249*i;
          const side=Math.sin(i*2.32);
          crewPeal(m,i%2?110:82.406,.136,t,side,3.48);
          crewHiss(m,84,668,.317,1.51,t,side,.68);
          crewPitch(m,137,.172,2.036,t,'triangle',39,side,.267);
       }
       break;
    }
    case 'lock':{
       if(e.kind==='fall'&&q.foes.find(o=>o.id===e.foe)?.second){
          for(let i=0;i<3;i++){
             const t=now+.038*i;
             crewPitch(m,153,.235,1.267,t,'sine',34,i-1);
             crewHiss(m,1709,56,.551,1.21,t,i-1,.53);
          }
       }
       const f=CREW_PLANS[e.kind]?.low?734.16:569.4;
       if(!lapse('alarm',.076))break;
       crewPitch(m,f,.093*k,.239,now,'sine',f*1.166,pan);
       crewPitch(m,f*.75,.071*k,.22,now+.072,'triangle',f*1.201,pan);
       break;
    }
    case 'releaseFoe':
       crewHiss(m,1808,146,.442*k,.421,now,pan,.49);
       crewPitch(m,136,.233*k,.261,now,'triangle',42,pan);
       break;
    case 'tag':
       crewPitch(m,p*.73,.079,.124,now,'sine',p*1.34,pan);
       if(e.timed)crewPeal(m,p,.087,now+.046,pan,.871);
       break;
    case 'shot':
       if(lapse('arrow',.041)){
          crewPitch(m,e.foe?319:711,.097*k,.212,now,'triangle',e.foe?271:448,pan);
          crewHiss(m,5002,861,.324*k,.219,now+.018,pan);
       }
       break;
    case 'skill':
       crewHiss(m,385,3681,.317,.461,now,pan);
       crewPitch(m,p*.179,.126,.482,now,'triangle',p*.932,pan);
       crewPeal(m,p,.071,now+.115,pan,.943);
       break;
    case 'parry':case 'cross':case 'perfect':
       crewHiss(m,6429,816,.243,.393,now);
       crewPeal(m,987.76,.132,now,.293,1.312);
       crewPitch(m,662,.107,.441,now,'sine',1318.51,-.43);
       break;
    case 'dodge':case 'jump':case 'letter':
       crewHiss(m,id==='jump'?379:1627,212,.33,.311,now,pan,.671);break;
    case 'land':
       crewHiss(m,811,176,.242,.288,now,pan,.471);
       crewPitch(m,96,.09,.186,now,'triangle',56,pan);
       break;
    case 'burst':case 'chorus':{
       const t=e.focus/120||.71;
       crewPitch(m,81,.221,.746,now,'triangle',192);
       crewHiss(m,199,2416,.349,t+.61,now);
       crewPeal(m,p*.5,.168,now,pan,2.269);
       crewPeal(m,p*.75,.087,now+.126,-pan,1.694);
       if(id==='chorus'){
          if(e.eight)for(const side of [-1,1]){
             crewHiss(m,217,3905,.191,1.017,now+.42,side*.671,.715);
             crewPitch(m,154,.076,1.297,now+.091,'sine',61,side*.711,.213);
             crewHiss(m,8174,650,.207,.54,now+1.353,-side*.643,2.16);
          }
          for(const [j,f] of [293.66,349.23,440,587.33].entries())crewPeal(m,f,.078,now+.39+j*.093,(j-1.52)*.41,1.071);
       }
       break;
    }
    case 'field':
       if(e.kind==='bell'||e.kind==='seal'){
          crewPeal(m,98,.251,now,pan,2.901);
          crewPitch(m,219,.347,.81,now,'sine',32,pan);
          crewHiss(m,756,89,.586,.722,now,pan,.511);
       }else if(e.kind==='funnel'||e.kind==='storm'||e.kind==='water'){
          crewHiss(m,711,3581,.33,1.14,now,pan,2.44);
          crewPitch(m,349,.043,.981,now,'sine',741,pan,.326);
       }else crewHiss(m,3218,124,.389,.41,now,pan,.731);
       break;
    case 'absorb':case 'shield':crewPeal(m,681,.056,now,pan,.491);break;
    case 'mend':
       if(lapse('heal',.592))crewPitch(m,566,.069,.391,now,'sine',978);
       break;
    case 'hurt':
       crewHiss(m,902,134,.61,.271,now,0,.316);
       crewPitch(m,121,.294,.411,now,'triangle',28);
       break;
    case 'defeat':case 'break':
       if(lapse('break',.08)){
          crewHiss(m,5114,124,.43*k,.586,now,pan,.431);
          crewPitch(m,233,.141*k,.406,now,'triangle',32,pan);
          for(const n of [0,1,2])crewPitch(m,719+n*138,.041*k,.319,now+n*.038,'sine',236+n*36,pan);
       }
       break;
    case 'mix':{
       if(!lapse('mix',.129))break;
       const root=[392,349.23,220,587.33,293.66,440][e.pair];
       crewPeal(m,root,.124,now,pan,1.47);
       crewPitch(m,root*1.501,.081,1.144,now+.041,'sine',root*1.499,-pan);
       break;
    }
 }
}

/* Each shoreline answers once. The spatial bell effects are on the
   scene gate so skipping a line also silences any pending answer. */
function crewLetterFoley(d){
 crewSilence(d);
 if(muted||!AC)return;
 const i=d.reading,m=crewSoundGate(d),t=m.tick;
 if(i===0||i===2){
    crewHiss(m,2168,748,.023,.483,t,-.4,.65);
    crewHiss(m,865,1751,.016,.297,t+.378,.291,.667);
 }else if(i===1){
    crewHiss(m,1156,412,.039,.369,t+.621,.018,.746);
    crewPeal(m,392,.081,t+.938,.06,2.861);
 }else if(i===3){
    const c=d.q.field.stops.slice().sort((a,b)=>a.z-b.z);
    for(const [n,s] of c.entries()){
       const at=t+.496+Math.hypot(s.x,s.z+288.77)/98.31;
       crewPeal(m,216+19.5*(n%3),.056,at,clamp(s.x/180,-.91,.91),2.027);
    }
 }else if(i===4){
    crewHiss(m,311,861,.03,2.89,t,.131,.544);
    crewPeal(m,174.61,.067,t+.237,-.463,3.91);
 }else if(i===5){
    crewHiss(m,1198,641,.013,.46,t+.83,.144,.92);
    crewHiss(m,617,1591,.018,.252,t+2.029,.003,.76);
    crewPeal(m,261.626,.032,t+2.343,-.19,3.117);
 }
}
