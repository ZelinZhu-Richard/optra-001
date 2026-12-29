/* The scrape of the spool, two glass taps, then the same snare
   and paper stroke as the duel. The flight clock calls every cue. */
function slingVoice(event,q){
 if(!AC||muted||AC.state!=='running')return;
 if(event==='draw'){
    sfx('spool');sfx('hawkCry',undefined,0,0,.516);
    paperVoice(3,0,0,1.832,.099,-.215);
    paperVoice(4,3,.163,1.652,.088,.346);
    noise(.661,.331,'bandpass',4736,369,1.636,.083);
 }else if(event==='cue'){
    paperVoice(1,8,0,1.142,.115,.331);
    tone(117,398,.641,.052,'sine');
    noise(.631,.158,'highpass',5667,2163,1.824);
 }else if(event==='silver'){
    paperVoice(1,11,0,.884,.128,-.177);
    sweepQuill(.747);
 }else if(event==='roll'){
    sweepQuill(1.09);noise(.293,.235,'bandpass',651,2554,.844);
 }else if(event==='through'){
    paperDrum(1.1);
    paperVoice(4,5,0,1.558,.116,.244);
    paperVoice(1,10,.018,1.245,.123,-.413);
    if(slingGrade(q)===2)paperVoice(5,13,.097,.874,.073,.163);
 }else if(event==='shield'){
    paperDrum(.769);sfx('snap');
    paperVoice(0,5,0,1.536,.078,-.327);
 }else if(event==='wing'){
    noise(.287,.176,'bandpass',712,3846,1.12);
    noise(.296,.13,'lowpass',4211,387,1.31,.123);
    tone(156,72,.226,.072,'sine',.154);
 }else if(event==='release')sfx('snap');
}
