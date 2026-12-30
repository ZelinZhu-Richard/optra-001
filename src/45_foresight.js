/* The wind-up belongs to the guardian. The second cue belongs to Tuck.
   Forecast first contact at the feet, holding the current point fixed.
   Re-evaluate after movement. Never step the duel, adjust a move, sample
   its random sequence or put presentation data in the review tape. */
function duelContact(d){
 const {p,b}=d;
 if(d.outcome||b.state==='stagger'||b.state==='change')return null;
 let left=Infinity,move;
 const record=(time,key)=>{
    if(time>=0&&time<left){
       left=time;move=key;
    }
 };
 const flight=(x,z,dx,dz,r,speed,delay,key)=>{
    // Distance along a ray to the near side of a disc.
    const along=dx*(p.x-x)+dz*(p.z-z);
    const side=dz*(p.x-x)-dx*(p.z-z);
    if(Math.abs(side)>=r)return;
    const half=Math.sqrt(r*r-side*side);
    if(along+half>0)record(Math.max(0,along-half)/speed+delay,key);
 };
 for(const s of d.shots){
    const speed=Math.hypot(s.dx,s.dz);
    if(speed)flight(s.x,s.z,s.dx/speed,s.dz/speed,.732,speed,0,s.move);
 }
 for(const q of d.seals){
    if(q.hit)continue;
    const r=Math.hypot(p.x-q.x,p.z-q.z);
    if(q.kind==='wave'){
       if(q.r<r+.64)record(Math.max(0,(r-.64)/INK_MOVES[q.move].speed-q.age),q.move);
    }else if(q.age<.25&&r<q.r+.12)record(Math.max(0,-q.age),q.move);
 }
 const wind=b.state==='wind',strike=b.state==='strike';
 const wait=wind?Math.max(0,b.duration-b.age):0;
 if((wind||strike)&&!b.hit&&wait<=Math.min(.53,b.duration*.5)){
    const m=INK_MOVES[b.move];
    if(m.shape==='rush'){
       const dx=p.x-b.fromX,dz=p.z-b.fromZ;
       const x=-Math.sin(b.angle),z=-Math.cos(b.angle);
       const r=m.width+.16,side=z*dx-x*dz;
       if(Math.abs(side)<r&&b.reach>0){
          const mid=x*dx+z*dz,gap=Math.sqrt(r*r-side*side);
          const travelled=strike?ss(0,.93,b.age/m.span)*b.reach:0;
          if(mid-gap<b.reach&&mid+gap>travelled){
             // Inverse of the smoothstep used for a rush.
             const u=sat((mid-gap)/b.reach);
             const hit=.93*m.span*(.5-Math.sin(Math.asin(1-2*u)/3));
             record(wait+Math.max(0,hit-(strike?b.age:0)),b.move);
          }
       }
    }else if(wind&&m.shape==='fan'){
       for(const a of rayAngles(m,b.angle)){
          const x=-Math.sin(a),z=-Math.cos(a);
          flight(b.x+x*d.card.radius,b.z+z*d.card.radius,x,z,.732,m.speed,wait,b.move);
       }
    }else if(wind&&m.shape==='wave'){
       record(wait+Math.max(0,(betweenDuelists(d)-.64)/m.speed),b.move);
    }else if(wind&&m.shape==='drops'){
       markDrops(d).forEach((q,i)=>{
          if(Math.hypot(q.x-p.x,q.z-p.z)<m.radius+.12)record(wait+i*.117,b.move);
       });
    }else if((wind||b.age<=.18||m.shape==='spokes'||m.shape==='beam')&&enemyRange(d)){
       record(wait,b.move);
    }
 }
 return move?{left,move}:null;
}
function duelDanger(d){
 const {p,input}=d;
 const a=duelContact(d);
 if(!a||a.left>.53||p.iframes>a.left)return null;
 if(p.action==='roll'&&p.age+a.left<=p.grace)return null;
 const release=Math.max(p.stun,p.action?SWORD_MOVES[p.action].span-p.age:0);
 const slow=Math.max(0,d.slow);
 const commit=Math.max(0,d.stop)+Math.min(release/.34,slow)+Math.max(0,release-.34*slow);
 const can=commit<.229&&release+.004<=a.left;
 const queued=input.press==='roll'&&input.until>=d.real+commit;
 const edge=Math.min(d.rules.dodge*.62,.208);
 return {...a,edge,can,queued,now:can&&!queued&&a.left<=Math.min(d.rules.dodge-.016,.284),
    exact:can&&a.left<=edge};
}

// A distance test alone suggests cutting behind a retreating wing.
// Try a single press on a disposable frame instead, with all the same
// commitment, roll momentum, hit stops, missiles and bonus expiry.
function counterTrial(d,key){
 const q=duelPicture(d),first=q.p.swings;
 loosenGrip(q);orderDuel(q,key);
 for(let i=0;i<138&&!q.outcome&&q.p.reward>0;i++){
    duelStep(q);
    if(q.record.damage>d.record.damage)return false;
    if(q.record.hits>d.record.hits){
       const impact=q.events.findLast(e=>e.id>d.next&&counterStrokes.has(e));
       return !!impact;
    }
    if(q.p.swings===first&&!q.input.press||q.p.swings>first&&q.p.spent)break;
 }
 return false;
}
function counterCue(d,read){
 const {p,b}=d;
 if(d.outcome||!p.reward||b.state==='stagger'||b.state==='change'||p.stun>0||read)return '';
 if(d.input.press&&d.input.until>=d.real)return 'fold';
 if(p.action&&p.action!=='roll'&&!p.spent)return 'fold';
 const end=p.action?Math.max(0,SWORD_MOVES[p.action].span-p.age):0;
 const slow=Math.max(0,d.slow);
 const wait=Math.max(0,d.stop)+Math.min(end/.34,slow)+Math.max(0,end-.34*slow);
 if(wait>.153)return 'fold';
 if(p.reward<end+.112)return '';
 if(counterTrial(d,'cut'))return 'cut';
 if(p.ink>=100&&counterTrial(d,'gale'))return 'gale';
 if(p.reward>end+.502&&counterTrial(d,'heavy'))return 'heavy';
 return p.reward>.312&&betweenDuelists(d)>d.card.radius+2.32?'close':'fold';
}

/* A stagger can start in the middle of a dive or a committed stroke.
   Give the player the same single tap they can make right now. Stops,
   slow time and the existing buffer all belong to the recorded fight. */
function sealAdvice(d){
 const {b,p,input}=d;
 if(b.state!=='stagger'||d.outcome)return '';
 if(p.action==='finish')return 'finish';
 if(betweenDuelists(d)-d.card.radius>=3.8)return 'approach';
 const q=duelPicture(d);
 loosenGrip(q);orderDuel(q,'cut');
 while(q.input.press&&!q.outcome&&q.real<=q.input.until){
    duelStep(q);
    if(q.p.action==='finish'){
       const pressed=input.press==='cut'||input.press==='heavy';
       const queued=input.press&&input.until>=q.real;
       return (queued?pressed:input.held)?'held':'cut';
    }
 }
 return 'wait';
}
