/* A cut is exactly seven seconds. Both common frame rates divide the
   120 Hz strip and the audio clock is a fixed 400 samples per tick. */
function minutePlan(hands,shutter,size){
 const tape=minutePack(hands,shutter);
 if(!tape||!size||![24,30].includes(size.rate))throw Error('Unknown minute format');
 const {rate}=size;
 return {...size,min:0,max:MIN_END,frames:MIN_END*rate/120,samples:MIN_END*400,shutter,tape,
    hands:hands.slice(),keyCuts:Array.from({length:9},(_,i)=>MIN_CUT*i*rate/120)};
}
function minuteNotes(plan){
 const events=[],cue=(at,i,what,k=0)=>events.push({at,i,what,k});
 for(let t=0;t<MIN_END;t+=60){
    const i=Math.floor(t/MIN_CUT);
    cue(t,i,'beat',t/60-14*i);
 }
 for(let i=0;i<8;i++){
    const u=plan.hands[i],tap=minutePulse(u);
    if(u===MIN_MISS)continue;
    const seat=i*MIN_CUT;
    if(u!==MIN_AUTO)cue(seat+tap,i,'press');
    cue(seat+tap+1,i,'fly');
    const m=minuteTake(i);
    minuteSeek(m,MIN_CUT,u);
    if(!m.seal)continue;
    // Find the collision, not the nearest video sample. A 24 fps
    // original and a 30 fps reprint must sound the same.
    let lo=tap,hi=MIN_CUT;
    while(hi-lo>1){
       const k=lo+hi>>1;
       minuteSeek(m,k,u);
       if(m.seal)hi=k;else lo=k;
    }
    cue(seat+Math.min(hi,MIN_PRINT),i,'win');
 }
 return events.sort((a,b)=>a.at-b.at);
}
const minuteLetter=[
 'Dear Tuck, I saw your little fire.',
 'Then a red thread across the sun.',
 'A fox brought your letter at dusk.',
 'It was dated tomorrow.',
 'I went down to the water.',
 'The sea folded over itself.',
 'I thought the storm had taken you.',
 'Then came the sound of wings.',
 'I left the light on.'
];
