/* Resolve the physical state of the next hit. Forecast a stationary
   pilot at the end of the frame, as the burst clock decrements before
   collision and the ping clock increments before pressure is emitted. */
function readStamp(q){
 const b=q.shell,m=b?.stamp;
 if(!m||m.checked)return null;
 const left=m.hit-b.t;
 const aimed=dangerousInk(b);
 const ping=b.assist?67:47;
 const counter=!!q.pulse&&q.tick-q.last+left<=ping;
 const rushing=q.p.dash-left>6;
 const live=q.tick-q.last+1>=116;
 let cue;
 if(!aimed)cue='away';
 else if(counter)cue='turned';
 else if(rushing)cue='sliding';
 else if(live&&left<=ping+1)cue='now';
 else if(q.p.rest===0&&left<=56)cue='dodge';
 else cue=['side','rise','move','wait'][m.kind];
 return {kind:m.kind,cue,left,aimed,counter,rushing,live,portion:sat(left/(m.hit-m.at))};
}
function promptBelow(d){
 const q=d.q,p=q.p,b=q.shell;
 if(b){
    if(!pressActive(b))return b.pin?'reload':'approach';
    if(b.rope)return 'pull';
    if(b.shine)return distanceTo(printPin(b),p)<=23.7?'lock':'nearer';
    return q.pulse&&q.tick-q.last<67?'reach':'strike';
 }
 const id=q.focus,t=whereBelow(d),range=t?distanceTo(t,p):Infinity;
 if(!q.awake&&distanceTo(p,LOW_QUAY)<55)return 'gate';
 if(q.run)return q.guided?'ride':'race';
 if(q.tow)return distanceTo(q.cargo,CLOCK_CRADLE)<21?'centre':'carry';
 if(!q.awake)return 'steer';
 if(q.clear&&!q.lantern&&distanceTo(p,overQuire)<=17)return q.houses===63?'lantern':'names';
 if(!(q.flags&4)&&distanceTo(p,q.cargo)<=HOOK_SPAN)return 'bell';
 if(readyTypesetter(q)&&(!q.clear||id==='shell'))return 'begin';
 if(distanceTo(p,d.map.course[0])<=12&&(!(q.flags&2)||id==='race'))return 'start';
 if(!(q.flags&1)&&distanceTo(p,CHOIR_WELL)<7.1)return 'voices';
 if(d.map.addresses.some(m=>!(q.houses&1<<m.i)&&distanceTo(p,m)<22))return 'mirror';
 if(id==='none'||!t)return 'free';
 if(id==='chord'&&!(q.flags&1)&&range<39)return 'triangle';
 if(id==='lodge'&&range<15)return 'home';
 if(id==='shell'&&q.flags!==7)return 'bars';
 if(id==='lamp'&&!q.lantern&&q.houses!==63)return 'names';
 if(range<11)return 'choose';
 return 'steer';
}
