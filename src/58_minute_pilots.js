/* Each pilot supplies just the surrounding controls. The missing
   decision comes from the audience, including when it never comes. */
function minutePostcard(act){
 const a=makePostcard(act.card),{id}=act;
 function steer(t,at){
    let word=a.act.pilot(t);
    if(id==='silk'){
       if(t>565)word&=~2048;
       if(t===at)word|=2048;
    }else{
       if(id!=='sea'||t>396)word&=~1024;
       if(t===at||id==='fire'&&t===at+26||id==='sea'&&t===at+76)word|=1024;
    }
    return word;
 }
 return {
    get end(){return a.farthest;},data:a,
    trim(k){a.seek(k);a.branch();},
    visit(t,at){
       a.seek(Math.min(t,a.farthest));
       while(a.tick<t)a.drive(steer(a.tick,at));
    },
    won(){
       const s=a.score;
       return id==='fire'?s.high>=66:id==='silk'?s.stamps===3&&!!s.gold:
          id==='sea'?s.stamps>=2:s.stamps===3;
    }
 };
}
function minuteFox(){
 WX=makeWeather('2026-12-25');simClock=burntCells=0;
 resetRun();freshJournal();trip.kind='minute';
 const home=wildDens[2];
 Object.assign(P,{x:home.x,z:home.z+9,y:groundAt(home.x,home.z+9),yaw:0});
 IN.cam=0;oneStep();
 if(!inviteWild(true))throw Error('Clearing is occupied');
 const anchors=[cardImpression()];
 let tick=0,end=0;
 const back=t=>{
    const k=Math.floor(t/60);
    if(tick>t||tick<k*60&&k<anchors.length){
       const i=Math.min(k,anchors.length-1);
       anchors[i].restore();tick=i*60;
    }
 };
 function visit(t,at){
    back(t);
    while(tick<t){
       const w=trip.wild,b=trip.wing;
       if(!(tick%10)){
          IN.cam=Math.atan2(P.x-w.x,P.z-w.z);
          // Stop just inside the moon ring, clear of Sable’s front paws.
          IN.x=0;IN.y=tick>=330&&tick<370?1:0;IN.sprint=!!IN.y;
          const cast=tick===20||tick===550;
          if(cast||b&&(tick<241&&waxCanRecall(b)||waxCanCatch(b)))IN.wing=1;
       }
       if(tick===at&&b&&!b.back)IN.wing=1;
       oneStep();tick++;
       if(tick>end){
          end=tick;
          if(tick%60===0)anchors.push(cardImpression(anchors.at(-1)));
       }
    }
 }
 return {get end(){return end;},get data(){return trip.wild;},
    trim(k){visit(k,Infinity);anchors.length=Math.floor(k/60)+1;end=k;},visit,
    won(){return trip.wild.left<=7;}};
}
function minuteDial(){
 const path=(n,start,x,span,z=0)=>({side:0,words:Uint16Array.from({length:n},(_,t)=>
    t>=start&&t<start+span?yesterdayWord(x,z):0)});
 const left=path(327,0,-1,138);
 left.words.fill(yesterdayWord(0,-1),169,265);
 const right=path(632,222,1,144);
 const r=yesterdayRun(5,[left,right]);
 const stick=(t,v)=>t<6?yesterdayWord(1,-1):t<96||v>=0&&v<270?yesterdayWord(0,-1):
    v>=301&&v<403?yesterdayWord(1,0):v>=434&&v<554?yesterdayWord(-1,0):0;
 return {get end(){return r.end;},get data(){return r.q;},get run(){return r;},
    trim(k){yesterdaySeek(r,k);r.end=k;r.history.length=Math.floor(k/yesterdayStride)+1;},
    visit(t,at){
       yesterdaySeek(r,Math.min(t,r.end));
       while(!r.q.done&&r.q.tick<t)yesterdayWrite(r,stick(r.q.tick,r.q.tick-at));
    },
    won(){return !!r.q.done&&r.q.stamp>0&&!r.q.falls;}};
}
function minuteRibbon(act){
 let r=openTurn(1225,0),q=r.q;
 // Carry the previous seal’s exit boost through to the start of our turn.
 while(q.tick<3940){
    const g=q.gates[q.next],last=q.marks.at(-1);
    const near=g&&g.s-q.s<1.58*twinRules[q.level].pace;
    const x=near&&Math.abs(g.dx)>16?Math.sign(g.dx):0;
    const boost=q.tick===34||last&&q.time-last.time>.127&&q.spent<=q.hits;
    writeTurn(r,twinWord({x,boost}));
 }
 return {get end(){return r.q.tick;},get data(){return q;},get run(){return r;},
    trim(k){r=forkTurn(r,k);q=r.q;},
    visit(t,at){
       while(r.q.tick<t)writeTurn(r,twinWord({x:r.q.tick>=at&&r.q.tick<at+118?-1:0}));
       q=t<r.q.tick?readTurn(r,t):r.q;
    },
    won(){return q.marks[7]?.value===2&&q.marks[7].paired;}};
}
function minuteStorm(act){
 const source=unrollFilm(firstMatinee),tape=rawFilm(source.book);
 let {q,book}=clipFlight(source.book,act.first),live=q;
 const before=q.score.perfect;
 return {get end(){return book.end;},get data(){return q;},get run(){return book;},
    trim(k){live=recutChase(book,k);q=live;},
    visit(t,at){
       while(book.end<t&&!live.outcome){
          const word=book.end<4640?tape[book.end]:(tape[book.end]&~262144)|(book.end===at?262144:0);
          writeStormWord(book,live,word);
       }
       q=book.end<=t?live:seekChase(book,t);
    },
    won(){return q.score.perfect>before;}};
}
