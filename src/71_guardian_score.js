
/* Quill on paper, the weight of the seal and a bright intake of breath.
   Match the island's tuned glass, reed and bass to the guardian's pulse. */
function paperDrum(weight,delay=0){
 tone(168,46,.328,.125*weight,'sine',delay);
 noise(.165,.164*weight,'lowpass',1235,112,.9,delay);
 noise(.048,.054*weight,'highpass',1870,2393,.73,delay);
}
function sweepQuill(power,delay=0){
 if(!AC||muted||AC.state!=='running')return;
 noise(.207,.24*power,'bandpass',1271,4920,.61,delay);
 noise(.267,.168*power,'lowpass',2951,187,.64,delay+.047);
 tone(516,109,.142,.042*power,'sine',delay+.017);
}
function guardianVoice(index,loud=1){
 if(!AC||muted||AC.state!=='running')return;
 if(index===0){
   tone(862,1452,.163,.042*loud,'sine',0,.35);
   tone(1456,644,.623,.034*loud,'triangle',.091,.32);
   noise(.814,.12*loud,'bandpass',745,287,.68,.03);
 }else if(index===1){
   for(let i=0;i<3;i++){
     const at=.077*i;
     noise(.091,.229*loud,'bandpass',4388,714,.61,at);
     tone(293,143,.091,.076*loud,'triangle',at,.14);
   }
   tone(132,55,.721,.148*loud,'sine',.14,.16);
 }else{
   for(const f of [119,144,188]){
     tone(f*.8,f,.34,.038*loud,'triangle',0,.62);
     tone(f,63,.913,.06*loud,'triangle',.319,.58);
   }
   noise(1.013,.247*loud,'lowpass',623,195,1.18);
 }
}
// A dry click as the two rims meet. Trigger it from the actual
// invitation, since a threat or an intervening dodge can hide it.
function crossClick(state,seal){
 if(state.rim===seal)return;
 state.rim=seal;
 if(!AC||muted||AC.state!=='running')return;
 noise(.057,.122,'highpass',6571,3011,.711);
 tone(1896,1552,.083,.044,'sine');
 noise(.049,.081,'bandpass',2930,871,.61,.041);
}
// A thread pulled taut. Sound it once when the tap can take, even
// if the player backs away and steps into range again.
function sealPluck(state,cue){
 if(cue!=='cut'&&cue!=='held')return;
 const n=state.d.record.stagger;
 if(n===state.plucked)return;
 state.plucked=n;
 if(!AC||muted||AC.state!=='running')return;
 tone(1674,1331,.136,.053,'triangle',.002,.091);
 tone(3892,3596,.042,.019);
 tone(1342,1327,.263,.036,'sine',.029,.196);
}
function crossFlutter(d,e){
 const call=d.events.find(a=>a.id===e.wing);
 if(!call||!d.events.some(a=>a.id===call.source&&a.type==='sealbreak'))return;
 for(const side of [-1,1]){
    const delay=side<0?.083:.184;
    noise(.173,.116,'bandpass',3520,576,.7,delay);
    tone(1233,2328,.094,.029,'sine',delay,.14);
    tone(2328,1566,.077,.024,'sine',delay+.093,.27);
 }
}
function markSound(d,e){
 if(!AC||muted||AC.state!=='running')return;
 const f=scaleFor(),pitch=f(1+d.index);
 switch(e.type){
  case 'soar':
    replyCallVoice(e.side<0,true);
    noise(.841,.137,'bandpass',284,2577,.43);
    tone(137,486,.527,.061,'sine',0,e.side*.42);
    break;
  case 'highbell':
    tine(f(10),.101,0,.353);tine(f(14),.071,.042,.431);break;
  case 'crest':
    sweepQuill(e.k===2?.918:.56,.029);
    if(e.k===2)tine(f(13),.122,.032,.424);
    break;
  case 'alight':
    noise(.238,.149,'lowpass',1058,141,.6);break;
  case 'plant':
    noise(.122,.097,'highpass',6314,2433,.68);
    tone(274,595,.119,.059,'triangle',0,-e.side*.38);break;
  case 'rebound':{
    const sharp=e.k===2;
    noise(.136,.169,'bandpass',5341,651,.81);
    tone(188,52,.198,sharp?.167:.12,'sine',0,e.side*.43);
    tine(f(sharp?12:8),.113,0,.592);
    if(sharp)tine(f(17),.081,.054,.43);
    sweepQuill(sharp?.912:.672,.086);
    break;
  }
  case 'rally':{
    const pan=e.side*.41;
    noise(.226,.086,'bandpass',712,4221,.48);
    tone(369,1252,.146,.038,'sine',0,pan);
    tine(f(e.k===2?9:5),.073,.031,.37);
    break;
  }
  case 'scatter':
    noise(.086,.037,'highpass',7216,2353,.58);break;
  case 'warning':
    guardianVoice(d.index,.69);break;
  case 'cast':
    paperDrum(1.37);
    noise(.532,.231,'bandpass',3114,251,.7);
    break;
  case 'partner':
    // The paper fan, a click in the timing window and the seal are
    // separate events. Waiting in the book never schedules a strike.
    for(let i=0;i<3;i++)noise(.199,.118,'bandpass',1141+i*248,4436,.74,i*.068);
    tone(e.k===3?82:164,e.k===3?131:303,.498,.081,'sine',.015,-.31);
    if(e.k===1)tone(581,1424,.522,.023,'triangle',.033,-.45);
    if(e.k===2)for(const side of [-1,1])tone(1583,646,.42,.022,'sine',.109*(1+side),side*.47);
    if(e.k===3)paperDrum(.73,.142);
    break;
  case 'signedReady':
    noise(.061,.117,'highpass',4126,1627,.69);
    tine(f(11),.139,0,.247);
    break;
  case 'sign':
    paperDrum(e.k===2?.839:.467);
    sweepQuill(.387,.029);
    if(e.k===2)tine(f(14),.121,.038,.55);
    break;
  case 'dispatch':
    if(e.k===1){
       for(let i=0;i<5;i++){
          const delay=i*.031;
          noise(.177,.092,'bandpass',2984+i*77,784,.77,delay);
          tone(1306+i*65,381,.227,.021,'sine',delay,.226*(i-2));
       }
    }else if(e.k===2){
       sweepQuill(.617);sweepQuill(.584,.133);
    }else{
       noise(.231,.282,'lowpass',811,3211,.5);
       tone(254,57,.335,.131,'sine');
    }
    break;
  case 'roll':
    noise(.285,.18,'bandpass',1765,496,.81);
    noise(.107,.108,'highpass',2668,1303,.6,.104);break;
  case 'swing':
    sweepQuill(e.k*.8,Math.max(0,SWORD_MOVES[e.text].wind-.119));break;
  case 'hit':
  case 'sealbreak':
    if(e.courier===3){
       paperDrum(1.06,.093);
       tone(113,41,.537,.157,'sine',.013);
       noise(.471,.243,'lowpass',2282,193,.821,.064);
    }
    if(e.courier===2)tine(f(14),.139,.114,.713);
    if(e.courier===1)tine(f(11),.129,.084,.494);
    if(e.dive){
       const heavy=e.stroke==='heavy';
       noise(.317,.171,'lowpass',heavy?1758:3871,174,.86);
       tone(heavy?123:198,41,.379,e.gold?.229:.127,'sine',.021);
       if(e.gold)tine(f(13),.106,.127,.63);
    }
    if(e.back){
       noise(.196,.128,'bandpass',2531,372,.54);
       tone(159,47,.316,.14,'sine',.016);
       tine(f(8),.093,.063,.486);
    }
    if(e.wing){
       tine(f(7),.102,0,.53);
       if(e.k>1){tine(f(12),.134,.044,.73);crossFlutter(d,e);}
    }
    noise(.081,.38*e.k,'bandpass',2798,769,.4);
    tone(340/e.k,64,.155,.161*e.k,'sine');
    tine(pitch*2.01,.072*e.k,0,.226);
    if(counterStrokes.has(e)){
       // The answering stroke catches the same chime as the fold.
       tine(f(10),.107,0,.482);tine(f(7)*2,.067,.053,.467);
       noise(.143,.162,'bandpass',6743,1285,.71,.037);
       tone(167,48,.218,.114,'sine',.045);
    }
    if(e.type==='sealbreak'){
       paperDrum(1.2,.13);
       for(let j=0;j<4;j++)tine(f(j+4),.094,j*.074,.98);
    }
    break;
  case 'block':
    noise(.095,.23,'highpass',4137,1925,.66);tone(1132,978,.047,.057,'triangle');break;
  case 'perfect':
    noise(.316,.123,'bandpass',1181,4257,1.2);
    tine(f(7),.15,0,.82);tine(f(10),.116,.087,.61);break;
  case 'stagger':
    for(let i=0;i<5;i++)noise(.146,.22,'bandpass',2151+i*421,240,.9,.033*i);
    tone(302,87,.32,.148,'triangle');break;
  case 'gale':{
    const marks=clearedInk.get(e);
    if(marks){
       for(let i=0;i<Math.min(5,marks.quills.length);i++){
          noise(.068,.097,'highpass',6218,3309,.731,.031*i);
          tone(1981-i*73,3167+i*193,.089,.011,'triangle',.03*i);
       }
       if(marks.rings.length)noise(.341,.182,'bandpass',2366,96,.927);
    }
    noise(.701,.22,'bandpass',419,2191,.7);
    tone(130,638,.447,.058,'sine',0,.5);
    paperVoice(2,5,0,1.02,.095,.24);break;
  }
  case 'hurt':
    noise(.264,.31,'lowpass',2187,107,1.3);
    tone(197,61,.248,.189,'triangle');break;
  case 'needle':
    noise(.147,.124,'bandpass',1337,4148,1.2);
    tone(743,1541,.194,.029,'sine');break;
  case 'mend':
    for(let i=0;i<3;i++)tine(f(2+i*2),.084,.094*i,1.19);break;
  case 'free':
    for(const [i,n] of [0,5,2,7,9,12].entries())paperVoice(d.index===2?1:4,n,.178*i,2.1,.076,.16*(i-3));
    break;
  case 'fall':tone(201,69,.92,.083,'sine',.1,.35);break;
  case 'turn':
    guardianVoice(d.index,.95);paperVoice(3,-2,.21,1.68,.094,-.31);
    tine(f(4),.079,.11,1.66);break;
 }
}
// Carmine's second wave can be scattered before it leaves the stamp.
// Listen for the surviving wave on the duel clock, including hit-stop.
function secondRingSound(state){
 const {d}=state;
 const cast=d.events.findLast(e=>e.type==='cast'&&e.text==='double');
 if(!cast||state.echo===cast.id||d.time-cast.t<.838)return;
 if(!d.seals.some(s=>s.move==='double'&&s.age>=0&&s.age<.193))return;
 state.echo=cast.id;
 if(AC&&!muted&&AC.state==='running')paperDrum(1.03);
}
function duelSound(state,dt){
 const d=state.d;
 for(const e of d.events)if(e.id>state.played){
   state.played=e.id;markSound(d,e);
 }
 secondRingSound(state);
 if(!AC||muted||AC.state!=='running'||d.outcome)return;
 const t=AC.currentTime;
 const pace=(d.b.phase?.865:1)*[.276,.316,.252][d.index];
 if(state.beatAt<t-.04)state.beatAt=t+.004;
 if(state.beatAt>t+.09)return;
 const at=Math.max(0,state.beatAt-t);
 const index=state.beat++,beat=index%16;
 state.beatAt+=pace;
 const line=[0,-1,2,-2,1,0,3,-1],root=line[Math.floor(index/16)%line.length]-4;
 if(beat%4===0||beat===11||d.b.phase&&beat===14)paperDrum(beat%8===0?.86:.39,at);
 if(beat===0||beat===8)paperVoice(3,root+Number(beat===8),at,pace*7.6,.044,-.26);
 if(beat%4===2)noise(.094,.068,'bandpass',1912,636,.75,at);
 const strokes=[[1,6,9,12],[0,3,8,14],[1,3,7,10,13]][d.index];
 if(strokes.includes(beat)){
   const degree=root+5+Math.floor(5*WX.tune[(index+2)%16]);
   paperVoice([1,5,2][d.index],degree,at,pace*3.1,.038,.27);
   if(d.b.phase)paperVoice(4,degree-3,at+.045,pace*3,.028,-.23);
 }
}


/* Cast the sound from each cut as the film passes it. A skipped
   arrival cannot schedule a later cry over the playable round. */
function saluteSound(index,from,u){
 if(!AC||muted||AC.state!=='running')return;
 const hit=at=>from<at&&u>=at;
 if(hit(.017))noise(.283,.052,'highpass',1711,3011,.75);
 if(hit(.103))sweepQuill(.371);
 if(hit(.186))tone(1943,2088,.237,.028,'sine');
 if(hit(.304))guardianVoice(index,.84);
 if(hit(.431)){
    noise(.425,.133,'bandpass',117,1681,1.46);
    paperDrum(.721);
 }
 if(hit(.632))paperDrum(.617);
 if(hit(.736))sweepQuill(.73);
}

function quillStampSound(i,from,u){
 if(!AC||muted||AC.state!=='running')return;
 const hit=at=>from<at&&u>=at;
 if(hit(.224))noise(.687,.093,'bandpass',436,4322,1.87);
 if(hit(.479))guardianVoice(i,.35);
 if(hit(.639)){
    tone(754,1694,.413,.018,'sine');
    noise(.414,.083,'bandpass',6739,1477,1.46);
 }
 if(hit(.784)){
    paperDrum(.466);
    tone(2867,2344,.179,.021,'sine');
    noise(.098,.134,'highpass',2462,1171,.827);
 }
 if(!i&&hit(.871))tone(1227,2089,.291,.016,'sine',0,.426);
}
