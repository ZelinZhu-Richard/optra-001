/* The snap at the wingtip and the answering call at the beach.
   The call moves across the sky with the swallow. */
function firstFallSound(f,q){
 if(CALM||f.drill||f.board)return;
 const age=q.open?q.t-q.opened:-1;
 if(!f.shears&&q.t>=.035){
    f.shears=true;
    if(q.t<.244)hillVoices(()=>{
       noise(.588,.143,'bandpass',963,3679,.969);
       paperVoice(3,-3,0,.698,.059,.813);
    });
 }
 if(age>=.409&&!f.unlaced){
    f.unlaced=true;
    if(age<.67&&q.manual)hillVoices(()=>{
       noise(.136,.107,'highpass',4163,1866,1.057);
       paperVoice(1,9,0,.791,.089,.663);
       paperVoice(2,12,.122,.747,.078,.421);
       paperVoice(0,7,.342,1.547,.058,-.217);
    });
 }
 if(q.t>=31.213&&!f.swallow){
    f.swallow=true;
    if(q.t<31.446&&offerDive(f))hillVoices(()=>{
       paperVoice(1,9,0,.693,.072,.668);
       paperVoice(2,12,.122,.778,.073,.412);
    });
 }
}
function firstDiveSound(){
 hillVoices(()=>{
    noise(.133,.128,'bandpass',4753,962,.924);
    noise(.576,.136,'bandpass',592,3264,.863);
    tone(296,79,.456,.086,'sine');
    paperVoice(0,7,.021,1.493,.083,.183);
    paperVoice(5,4,.186,1.967,.069,.473);
 });
}
