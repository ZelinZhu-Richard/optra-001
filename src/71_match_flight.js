/* Hear the loose pages gather. All three rustles are short enough to
   trail off before the next cue, even if a held match is released early. */
function matchRustle(a){
 const n=a.tick<21?0:a.tick<48?1:a.tick<74?2:a.tick<matchLeap?3:4;
 if(!n||a.heard===n)return;
 a.heard=n;
 if(muted||!AC||AC.state!=='running')return;
 if(n===4){
    noise(.204,.154,'lowpass',493,149,.693);
    noise(.151,.078,'bandpass',2281,742,.976,.044);
 }else{
    const f=495+n*491;
    noise(.165,.049+n*.012,'bandpass',f*.613,f*1.89,1.54);
    noise(.084,.029+n*.006,'highpass',3695,2516,.906,.053);
 }
}
