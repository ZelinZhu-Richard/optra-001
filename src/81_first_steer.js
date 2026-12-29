/* The wing coasts when the player lets go. Tell the pilot when to
   release, not just which way to press. Only the cue uses this estimate.
   The original 120 Hz crossing still decides every star. */
function pilotLine(q,input={}){
 const i=q.next;
 if(!q.open||i>=sparkMarks.length)return;
 const [t,x]=sparkMarks[i];
 const steer=clamp(input.steer||0,-1,1),dive=clamp(input.dive||0,-1,1);
 // Pitch has no effect during the unfolding shot. Only the following
 // second ramps up speed, the rest is a straight run with a fading boost.
 let s=Math.max(3.2,q.t),span=s-q.t;
 while(s<4.2){
    const dt=Math.min(.125,4.2-s);
    const force=.16*dive+.267*Math.max(0,q.rush-1.36*(span+dt*.5));
    span+=dt/(1+force*ss(3.2,4.2,s+dt*.5));s+=dt;
 }
 const base=1+.16*dive,peak=Math.max(0,q.rush-1.36*span);
 const rush=Math.min((t-s)/base,peak/1.36);
 span+=(t-s-.267*rush*(peak-.68*rush))/base;
 // Closed form of the lateral damper followed by the restoring drift
 // at 120 Hz. The velocity and position decay at different rates.
 const decay=STEP*Math.exp(-8.91*STEP)/(-Math.expm1(-8.78*STEP));
 const coast=(q.x+q.vx*(1-Math.exp(-8.78*span))*decay)*Math.exp(-.13*span);
 const side=i===1?sparkLean(q):1;
 const gap=side*x-coast;
 const key=Math.abs(steer)>.12?Math.sign(steer):0;
 // Allow a short reaction to the cue. Once off the stick there is
 // a quiet zone, wide enough to hold the line with either thumb.
 const ease=Math.min(.239,span);
 const lead=Math.abs(steer)*10.9*ease*Math.exp(-.13*span);
 const lift=!!(key&&side&&key*gap<=Math.max(.693,lead));
 const on=!key&&!!side&&Math.abs(gap)<2.432;
 const dir=side&&!on?Math.sign(gap):0;
 return {coast,gap,side,dir,key,lift,on};
}
function pilotCue(q,input,fork,pad,touch,quiet=false,line=null){
 const choose=quiet?'Choose a path':touch?'Drag toward a flock':'Choose a flock';
 if(fork&&!q.next)return {both:true,words:choose};
 const g=line||pilotLine(q,input);
 if(fork&&!g.side)return {both:true,words:choose};
 const left=g.dir<0;
 const point=left?'left':'right';
 const turn=pad?'Stick':left?'A':'D';
 if(g.lift)return {key:pad?'Stick':g.key<0?'A':'D',lift:true,words:touch?'Lift your thumb':pad?'Let go':'Release'};
 if(!g.dir){
    if(!q.next&&(!q.guided||Math.abs(q.x)<.011))return {both:true,words:touch?'Drag left side to steer':'Steer through the star'};
    return {on:true,words:'On course'};
 }
 return {key:turn,dir:g.dir,words:(touch?'Drag ':'Bank ')+point};
}
function pilotLabel(cue,tip,pad,arrows=false){
 const [a,b,words]=cue.children;
 const key=tip.key||(pad?'Stick':'A');
 const label=arrows&&!pad?(key==='A'?'←':'→'):key;
 const other=arrows?'→':'D';
 if(b.textContent!==other)b.textContent=other;
 if(a.textContent!==label)a.textContent=label;
 a.hidden=!!tip.on;b.hidden=!tip.both||pad;
 if(words.textContent!==tip.words)words.textContent=tip.words;
 const state=tip.on?'set':tip.lift?'lift':tip.both?'both':tip.dir<0?'left':'right';
 if(cue.dataset.aim!==state)cue.dataset.aim=state;
}
