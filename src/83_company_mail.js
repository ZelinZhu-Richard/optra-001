/* Individual lines also serve as camera beats. The city clock stops
   while a letter is open, including the projectiles and lift underfoot. */
function crewPortLines(q,scene){
 const {kind,id}=scene,p=q.port.log;
 const names=crewCountBits(p.sent),ward=CREW_ADDRESSES[id],hero=CREW_CAST[id];
 const go=padUI?'LS':touchUI?'the lit button':'F',ride=padUI?'LS':touchUI?'the field icon':'C';
 const map=padUI?'View':touchUI?'the map':'M';
 if(kind==='rescue'&&crewArchiveRetry(q))return crewArchiveAdvice(q);
 if(['archive','clock','birthday'].includes(kind))return crewArchiveStory(q,kind);
 const entries={
    sail:()=>[['Marigold','One bell for Flyleaf Beach. We’ll hold your place in Bellwater until you come back.','ship']],
    arrival:()=>[
       ['Bellwater','Four bells are ringing. Every time the wheel turns, another name is missing from the post.','sky'],
       ['Orris','Take the bridge to the market. Turn west for the red ovens, or pick a different address in your atlas.','ferry'],
       ['First Ferry','Move with '+(padUI?'the left stick':touchUI?'your left thumb':'WASD')+'. Use '+ride+' to travel, '+go+' at a bell and '+map+' for the atlas. Each courier has a different way across.','behind']
    ],
    request:()=>[
       [ward.person,ward.note,'speaker'],
       [hero.name,['I’ll go to the winter kiln. Brindle watches the crossing.','Tell me when the wind changes. I’ll take the long way around Gossamer to Needle Point.','I know that colour. I’ll find it in the Last Library, under the Palimpsest’s nose.','That would be the foundry. I’ll have a word with Tuppence.'][id],'self'],
       ['A seal in the air','When the envelopes rise, switch to '+CREW_CAST[CREW_FOES[ward.keeper].weak].name+' and land a coloured hit to tear them open.','place']
    ],
    letter:()=>[
       [ward.title,ward.slip,'self'],
       ['Letter recovered','Bring it to '+ward.person+' at the bell in '+CREW_QUARTERS[ward.ward].name+'. You can travel to any bell you’ve rung.','place']
    ],
    return:()=>[
       [ward.person,ward.slip,'speaker'],
       [hero.name,ward.after,'self'],
       [ward.arm,names===3?'Three names returned. The Grand Press has stopped counting. Something inside is listening.':names===4?'All four bells are answering each other. A light blinks at the top of the wheel.':ward.arm+' and '+CREW_ROSTER[ward.hero+4].arms[3][0]+' are yours. You can change weapons at any quiet stop.','gift']
    ],
    after:()=>[[hero.name,ward.after,'self'],[ward.person,['Every child in this street knows how to bake now.','We leave enough string to reach the water.','Your desk is where you left it. Somebody cleaned your pen.','We made the crossing free for children. I’ve still got the button.'][id],'speaker']],
    dock:()=>[[CREW_QUARTERS[id].name,CREW_QUARTERS[id].line,'place'],[CREW_PEOPLE[id][0],[
       'You can ride back to any bell you ring. Bring everyone who’s fallen. A chime gets them back on their feet.',
       'Hold jump against a wall to climb. High enough? Jump again in the air and let your letter carry you.',
       '','','','',
       names<3?'The teeth of the press know four names. Put three back where they belong and see what comes out.':'The wheel is awake. Follow the long bridge north.',
       p.inked?'The brass trays still carry the mail. Step on at the very bottom and ride to the gallery.':'Errata has been reading aloud at night. It knows the address of every house except one.'
    ][id],'speaker']],
    bind:()=>[['Under the wheel','There are four holes in the gate, and a line of type. It says, “Any three may speak for the town.”','press']],
    locked:()=>[['The clerk’s gallery','Four different hands have to sign here. And the great mouth below has to close.','place']],
    inked:()=>[
       ['The last correction','When the wheel fell quiet, a sound rose from a thousand kitchen tables. People were opening their post.','press'],
       ['Tuck','Look. There are crumbs coming out of that one.','self'],
       ['The town replies',names===4?'All four names are back. One envelope is still travelling round the wheel. Ride a brass tray up to the clerk’s gallery.':'One of the four bells is still ringing alone. There’s time to go back.','sky']
    ],
    fifth:()=>[['No stamp','On the back, in a child’s hand, someone has written “To whoever brought us all home.”','self'],
       ['North of the wheel','There is just one house beyond the press. Glide down to the little island and open the letter at its box.','far']],
    silent:()=>[['The last address','A box faces the water. The flap is engraved with a wheel, four bells and a small open hand.','place']],
    read:()=>[
       ['To the last house','If the water comes again, please leave your lamp on. Even if you’ve gone to bed. Even if you think we’re all in.','self'],
       ['A second hand','I know there’s one person still out there, walking round to make sure.','lamp'],
       ['Orris','For years I went up to the lamp the long way round. I thought they’d see me coming and turn it off.','self'],
       ['The fifth address','Tonight every house in Bellwater keeps a light for the ferryman.','return'],
       ['Orris','That little one, above the jetty. That’s my window.','together'],
       ['Tuck','Take the long way, Orris. We’ll walk with you.','friends']
    ],
    stamp:()=>{
       const s=CREW_STAMPS[id],active=crewBit(p.worn,id);
       return [[s.name,s.line+' '+(active?'Equipped for the party.':'Choose two stamps in your atlas.'),'trade']];
    },
    rescue:()=>[['The ferry comes back','The bell at '+CREW_QUARTERS[id].name+' is calling. Your letters are dry. Everyone made it aboard.','rescue']]
 };
 return entries[kind]();
}
function crewMailCard(d){
 const q=d.q,t=q.port.dialog;
 const pages=crewPortLines(q,t),[speaker,body,frame]=pages[d.reading];
 const last=pages.length-1===d.reading,arrival=t.kind==='arrival',claim=frame==='gift';
 const ward=t.kind==='return'?CREW_ADDRESSES[t.id]:null;
 const mark=t.kind==='stamp';
 const archive=t.kind==='archive',clock=t.kind==='clock',birthday=t.kind==='birthday';
 if(archive&&q.port.log.archive.clears)return crewArchiveTicket(q);
 const result=birthday?q.archive.result:null,retry=crewArchiveRetry(q);
 const review=frame==='archiveReview';
 const cap=review?'Last hit    /    '+CREW_ROSTER[q.archive.review.role].name+'    /    '+q.archive.review.damage+' damage':birthday&&result?.run?'Midnight Run   /   '+CREW_STORY[q.level].name+'   /   '+crewTime(result.run):birthday?(last&&result?
    'Orla    /    '+crewTime(result.time)+'    /    '+(result.clear?'Untouched':result.time<result.old||!result.old?'Best time':'Best '+crewTime(result.old)):
    'Octavo   /   The first minute'):archive?'First Ferry   /   The Walking Archive':clock?'The sorting floor   /   Midnight':mark?CREW_STAMPS[t.id].shop+'  /  Guild stamp':arrival?'The far shore':claim?'Two heirlooms recovered':t.kind==='read'?'A light left on':
    t.kind==='inked'?'Bellwater  /  After the flood':t.kind==='request'?CREW_QUARTERS[CREW_ADDRESSES[t.id].ward].name:'Bellwater';
 const done=retry?(retry==='race'?'Retry Midnight Run':retry==='duel'?'Retry Orla':'Resume the chase'):birthday?'First Ferry':archive?q.port.log.archive.seal===15?'Board Octavo':'Start the chase':clock?'Wind the clock':t.kind==='sail'?'Stay here':t.kind==='rescue'?'Return to the bell':arrival?'Set out':t.kind==='letter'?'Carry the letter':t.kind==='read'||t.kind==='inked'?'Keep exploring':'Continue';
 const style=ward?crewStyle(ward.hero):'';
 const gifts=claim?crewArmGifts(ward.hero,3).map(([role,k],j)=>{
    const hero=CREW_ROSTER[role],worn=crewRoleArm(d.book,role)===k;
    const label=`<span><b>${hero.arms[k][0]}</b><small>${worn?'Equipped':'Equip'} · ${hero.name}</small></span>`;
    return crewButton('prize-'+j,label,worn?'ok':crewArmID[role],'crHeirloom',worn?'disabled':'');
 }).join(''):'';
 return `<section class="crStory" style="${style}" aria-label="${speaker}">
  <div class="crStoryCap"><div class="crCap">${crewIcon('seal')} ${cap}</div>
    ${!last?crewButton('dismiss','Skip','Skip','crSkip'):''}</div>
  <div class="crStoryWords">
    ${review?crewArchiveTimeline(q):`<div class="crPages" aria-label="Page ${d.reading+1} of ${pages.length}">${pages.map((_,i)=>`<i class="${i===d.reading?'on':''}"></i>`).join('')}</div>`}
    <div class="crStoryLine" aria-live="polite"><h2>${mark?crewPrintStamp(t.id):''}${claim?'A pair of heirlooms':speaker}</h2>
    <p>${body}</p></div>
    ${claim?`<div class="crRewards">${gifts}</div>`:''}
    <div class="crResponse">
      ${last&&retry?crewButton('dismiss','Return to the bell','back','crTake'):''}
      ${last&&birthday?crewButton('dismiss','Stay aboard','octavo','crTake'):''}
      ${last&&(archive||clock)?crewButton('dismiss','Later','back','crTake'):''}
      ${t.kind==='sail'?crewButton('sail','Mount Quire','back','crTake'):''}
      ${last&&['dock','letter','request','after','inked','fifth','stamp'].includes(t.kind)?crewButton('atlas','Atlas','chart','crTake'):''}
      ${crewButton('forward',last?done:'Next','right','crRead')}
    </div>
  </div>
 </section>`;
}
