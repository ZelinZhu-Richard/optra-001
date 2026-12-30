/* The night boat's bell is inside the creature. Every knot cut gives
   back one of its partials. Its call keeps the island's daily tuning. */
function wakeToll(clear,gain,at=0){
 const base=scaleFor()(1),d=.67+clear*.247;
 for(const [i,ratio] of [1,1.503,2.011,2.738,4.226].entries()){
    const v=[.077,.033,.042,.027,.015][i]*gain*(i<=1+clear?1:.121);
    const f=base*ratio;
    tone(f*1.008,f,d*(2.486-i*.364),v,'sine',at+.004*i,.6);
 }
 noise(.039,.048*gain,'bandpass',3670,774,1.621,at);
}
function wakeAccent(q,event,key){
 if(event==='lost'||event==='won'||event==='lock'&&key!=='quill')return;
 hillVoices(()=>{
    const s=scaleFor(),p=q.phase;
    if(event==='ride'){
       if(!p)guardianVoice(0,.74);
       else finHorn(.712,q.side*.52,1.49);
    }else if(event==='lock'){
       noise(.659,.081,'bandpass',334,2707,.83);
    }else if(event==='tell'){
       const a=q.lane,d=(a.end-q.at-wakeRules[q.level].silver)*STEP;
       if(wakeQuill(a)){
          // The second click bisects the gap to the opening of silver.
          for(const [i,v] of [3,6].entries())paperVoice(5,v,d*i*.5,.19,.041,.23*a.x);
          if(key==='wave')noise(d,.107,'bandpass',170,2758,.91);
       }else{
          const dir=key==='part'?q.x<0?-1:1:a.side;
          paperVoice(2,4,0,.51,.057,dir*.763);
          paperVoice(2,7,.183,.63,.038,dir*.527);
       }
    }else if(event==='silver'){
       tine(s(10),.062,0,.39);
    }else if(event==='flap'){
       noise(.28,.101,'lowpass',2560,121,.737);
       tone(98,42,.26,.057);
    }else if(event==='catch'){
       const gold=key===2,c=q.chain%4;
       if(wakeQuill(q.last)){
          sweepQuill(gold?.81:.54);
          tone(217,45,.254,.122);
       }else noise(.294,.108,'bandpass',432,3168,.806);
       paperVoice(1,5+c,.013,1.1,.066,-q.x*.543);
       if(gold)paperVoice(2,9+c,.053,.956,.039,q.x*.543);
    }else if(event==='miss'){
       noise(.232,.176,'highpass',4100,210,.752);
    }else if(event==='hurt'){
       tone(169,33,.618,.189);tone(173,54,.423,.059,'triangle');
       noise(.48,.228,'lowpass',2972,92,.72);
       guardianVoice(0,.45);
    }else if(event==='echo'){
       sweepQuill(.446);
       wakeToll(key,.388,.032);
    }else if(event==='full'){
       for(let i=0;i<3;i++)paperVoice(5,5+i*2,.086*(i+1),.835,.054,(i-1)*.46);
    }else if(event==='dive'){
       noise(1.327,.167,'bandpass',267,2681,.73);
       tone(58,274,1.48,.078,'triangle');
       guardianVoice(0,.63);
    }else if(event==='cut'){
       sweepQuill(.93);if(key===2)tine(s(12),.061,0,.812);
    }else if(event==='break'){
       tone(124,34,.746,.206);paperDrum(.887,.013);
       noise(.364,.203,'highpass',518,4811,.65);
       wakeToll(q.knots,.86,.094);
       if(q.heal>0)for(let i=0;i<3;i++)paperVoice(2,7+2*i,.211+.069*i,1.783,.055,.57-i*.29);
    }else if(event==='free'){
       noise(1.71,.127,'lowpass',256,1716,.72);
       paperVoice(3,-2,0,3.843,.079,-.21);
    }
 });
}
// Six eighths to the bar. The last few beats before a parry belong
// to Vesper. No click is scheduled past the silver line on a pause.
function wakeScore(f){
 const q=f.q,t=q.t,p=q.phase,riding=q.state==='ride',end=q.state==='dawn';
 const hit=wakeHit(q),urgent=riding&&hit?.beat&&hit.d<=91;
 if(!muted&&AC&&AC.state==='running'){
    const low=urgent?.384:1;
    setLoop('wind',low*(end?.04:.061+.094*q.boost+.046*Math.abs(q.turn)),487+542*q.wing);
    setLoop('sea',low*(end?.062:.121),356+157*q.impact);
 }
 const step=Math.floor(t/(riding?[22,19,17][p]:end?37:22));
 const id=q.stateAt+':'+step;
 if(id===f.score)return;
 f.score=id;
 hillVoices(()=>{
    if(q.state==='rise'){
       if(!step)wakeToll(0,1.036);
       if(step===4)finHorn(.676,.61*q.side,1.96);
       if(step===11)wakeToll(0,.746);
       return;
    }
    if(end){
       if(step===4)wakeToll(0,.68);
       if(step===10||step===16)wakeToll(3,step===10?.993:.713);
       const voice=[3,0,1,2,4,5][step%6],bar=Math.floor(step/6);
       const root=[-2,1,-1,0,0][bar];
       if(root===undefined)return;
       const n=step%6,d=[0,4,7,6,3,9][n];
       if(n<4||bar===2)paperVoice(voice,root+d,0,n?1.82:3.74,n?.045:.082,(n-2)*.26);
       if(step===21)guardianVoice(0,.483);
       return;
    }
    if(q.state==='dive'){
       if(step===4||step===6)paperDrum(.733);
       if(step===8&&!q.skill)tine(scaleFor()(10),.061,0,.52);
       return;
    }
    if(!riding||urgent)return;
    const n=step%6,bar=Math.floor(step/6);
    const root=[-2,-2,1,0,-3,-1,0,1][(bar+2*p)%8];
    if(!n)paperVoice(3,root,0,1.761,.084,-.189);
    if(!n||n===3||p===2&&n===5)paperDrum(n===0?.68:n===3?.48:.292);
    const pattern=[2,6,4,3,7,5],wide=(n%2?1:-1)*.419;
    if(n===1||n===4||p&&n===2||p===2&&n===5){
       const d=root+pattern[n]+Math.floor(WX.tune[(bar+step)%16]*3);
       paperVoice(n===1?4:5,d,.016,.429,.029,wide);
    }
    if(!n&&(q.high>2||p))paperVoice(0,root+5,.087,1.443,.041,.267);
 });
}
