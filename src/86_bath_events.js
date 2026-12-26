/* The log contains play events, never UI instructions. Fold every
   note emitted by a physics tick into one save after that tick. */
function readDiveEvents(w){
 const {d}=w,q=d.q;
 let keep=false;
 const write=(text,span)=>floatNotice(w,text,span);
 for(const e of d.log){
    if(e.id<=w.mark)continue;
    w.mark=e.id;playWetEvent(w,e);
    switch(e.what){
     case 'gate':keep=true;write('Flyleaf answers. Three bells are still asleep.',3.46);break;
     case 'awaken':
       keep=true;write(quarterName[lowBits.indexOf(e.flag)]+' rings again.',3.86);break;
     case 'movement':write('Something is stirring under Mount Quire.',4.86);break;
     case 'mirror':
       keep=true;w.detail=e.index;
       write('An echo from '+MAIL[e.index].recipient+'  ·  '+lettersBelow(q)+' / 6',2.64);
       break;
     case 'harmony':write('Three notes, too far apart. Try the centre.',3.86);break;
     case 'partial':write(e.heard===2?'Two voices. Move into the middle.':e.heard===1?'One voice. Find the centre of the triangle.':'The bells are too far away.',3);break;
     case 'reef':
       if(!e.index){keep=true;write('Ready',.693);}
       else if(e.delta!=null&&e.index<RACE_MARKS.length-1)write((e.delta>0?'+':e.delta<0?'−':'±')+diveTime(Math.abs(e.delta)),.682);
       break;
     case 'set':write('Set',.464);break;
     case 'goReef':write('Go!',.46);break;
     case 'finishReef':
       keep=true;write(reefMedal(e.time)+(e.best&&q.races>1?'  ·  Best':'')+'  ·  '+diveTime(e.time),3.6);
       break;
     case 'leaveRace':keep=true;write('Race stopped.');break;
     case 'guiding':write(e.on?'Following the charted course.':'Guide off. Take the wheel.',1.74);break;
     case 'attach':keep=true;write('The bell is on the line.');break;
     case 'detach':keep=true;write('Hook released.');break;
     case 'snap':keep=true;write('Line slipped. Hook the bell again.');break;
     case 'blocked':write('Bring the bell into view first.');break;
     case 'recalled':keep=true;write('The bell is back by the arch.');break;
     case 'press':
       keep=true;w.note='';
       if(!e.again&&!w.pressSeen)playDiveCut(w,'press');
       else w.aim=flatDiveAim(q.p);
       w.pressSeen=true;
       break;
     case 'grip':w.note='';break;
     case 'loose':write('Cable released.',1.04);break;
     case 'needSound':
       if(!q.pulse)write('A ping will wake the lock.',1.34);
       break;
     case 'closer':write('Too far to hook. Move in.',1.44);break;
     case 'unlock':
       keep=true;write(e.shift?'The drum turns faster.':e.index+' locks open.',e.shift?2.07:1.21);break;
     case 'returnInk':write('Stamp returned',1.1);break;
     case 'missedInk':write('Clear of the ink',1.01);break;
     case 'sluice':write('Clean dodge',1.11);break;
     case 'blot':write(e.lives===1?'One hit left':'Hull struck',1.03);break;
     case 'release':
       keep=true;w.aim=flatDiveAim(q.p);write('Winch released.');break;
     case 'spilled':
       keep=true;w.aim=flatDiveAim(q.p);w.page='spilled';w.note='';
       waterLayer(w,'report');break;
     case 'freed':
       keep=true;w.aim=flatDiveAim(q.p);w.note='';
       playDiveCut(w,'unbound');break;
     case 'stillMissing':
       write('The lamp needs all six echoes.',3.4);
       if(q.focus==='lamp')pointBelow(d,aheadBelow(q));
       break;
     case 'kindle':
       keep=true;w.note='';playDiveCut(w,'reply');break;
    }
 }
 if(keep)saveWater(w);
}
