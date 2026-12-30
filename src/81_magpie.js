/* Keep the steering lesson and the original actions on their own
   turns. Announce the extra stakes on the existing silver cue. */
function magpieHint(h,q,duet,rise,high,hand){
 if(h.slot===0&&duet||h.slot===1&&rise){
    if(q.beat>0)return;
    const edge=h.slot===0?duet===2:high;
    const word=edge?(h.stars.length===2?'Now! Win both back':'Now! Win it back'):
       h.stars.length===2?'Two stars on silver':'Win a star back';
    setText('sparkHint',word);
 }else if(h.slot===2&&hand===1)setText('sparkHint',h.stars.length===2?'Win two back on silver':'Win one back on silver');
}
function magpieSound(g){
 hillVoices(()=>{
    const split=g.stars.length===2;
    noise(.318,.089,'bandpass',3865,712,.841);
    tone(276,92,.213,.081);
    tine(scaleFor()(9),.046,.181,.917);
    if(split)tine(scaleFor()(12),.037,.318,1.085);
 });
}
