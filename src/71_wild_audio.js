/* The island's own daily tuning drives the rescue. Strokes of scored
   paper keep time with the fox. Gold and catch are distinct cues so a
   player can time the return by ear without looking at the meter. */
function wildUnderlay(w){
 if(!w||!wildBusy(w))return false;
 if(muted||w.phase==='meet')return true;
 if(w.real<(w.nextBeat||0))return true;
 const beat=w.beats||0,index=w.den.index,k=beat%8,fast=wildFurious(w);
 const dt=fast?.293:.372;
 w.beats=beat+1;w.nextBeat=w.real+dt;
 const pan=.52*Math.sin(beat*.612);
 const base=index===0?0:index===1?2:-2;
 if(k===0||k===4)paperVoice(3,base+(k===4?1:0),0,dt*5,.052,pan*.43);
 if(k===0||k===3||k===6)paperDrum(k?.182:.269);
 else noise(.082,.022,'bandpass',1480,3330,1.3,0);
 if(k===1||k===5||fast&&k===7){
    const voice=[2,1,4][index];
    paperVoice(voice,base+4+[3,0,1,5,3,2,0,1][(beat+index*2)%8],.024,dt*2.34,.024,pan);
 }
 return true;
}
function foxCall(index){
 const pitch=[629,452,338][index];
 tone(pitch,pitch*1.777,.148,.041,'triangle',0,.18);
 tone(pitch*1.377,pitch*.71,.47,.061,'sine',.114,.23);
 noise(.51,.063,'bandpass',2142,621,.95,.039);
}
function wildSound(e,w,p){
 if(!AC||muted||AC.state!=='running'||mode!=='play')return;
 const kind=w?.den?.index||0,s=scaleFor();
 if(e==='meet'){
    foxCall(kind);paperVoice(3,kind-2,.14,2.073,.089,-.12);
    paperVoice(0,kind+3,.2,1.475,.062,.42);
 }else if(e==='tell'){
    paperDrum(.411);tone(134+kind*29,188+kind*57,.546,.052,'sine',.07,.184);
    noise(.317,.084,'bandpass',795,2357,1.7);
 }else if(e==='strike'){
    sweepQuill(.584);paperDrum(.47,.026);
 }else if(e==='cast')sweepQuill(.587);
 else if(e==='gold'){tine(s(8),.101,0,.393);tine(s(11),.065,.047,.326);}
 else if(e==='snap'||e==='return'){
    noise(.19,.116,'bandpass',3834,712,.7);tone(858,343,.122,e==='snap'?.063:.032,'sine',.022,.19);
 }else if(e==='catch'||e==='parry'){
    tine(s(6),.068,0,.66);tine(s(10),.059,.069,.574);
    noise(.054,.092,'highpass',2011,810);
 }else if(e==='cut'||e==='double'){
    paperDrum(.616);sweepQuill(.69,.011);
    for(let i=0;i<(e==='double'?4:2);i++)paperVoice(5,kind+3+i*2,i*.049,.53,.038,.25-i*.15);
 }else if(e==='ring'){
    noise(.75,.105,'bandpass',275,1834,.621);
    tone(443,128,.532,.072,'sine',0,.316);
 }else if(e==='spit')noise(.17,.073,'bandpass',2052,491,.563);
 else if(e==='hurt'||e==='guard'){
    tone(e==='hurt'?158:534,76,.342,.096,'triangle');
    noise(.23,.156,'lowpass',1657,223);
 }else if(e==='open')paperVoice(1,kind+5,0,.474,.037,-.06);
 else if(e==='change'){
    foxCall(kind);paperDrum(.853,.27);
 }else if(e==='slice'||e==='take'||e==='page')tine(s(8),.074,0,.4);
 else if(e==='lend'){
    for(let i=0;i<4;i++)paperVoice(2,[5,8,7,10][i],i*.087,1.7,.057,.53);
 }else if(e==='vault'){sweepQuill(.74);tine(s(11),.053,0,1.13);}
 else if(e==='free'){
    tuneT=7.5;
    const notes=[1,4,6,9,8,11];
    for(let i=0;i<notes.length;i++){
       paperVoice((i+kind)%5,notes[i],.09+i*.174,2.31,.067,i%2?.34:-.34);
    }
    paperVoice(3,1,.106,3.33,.081,.13);
 }else if(e==='fray'){
    paperVoice(3,-4,0,1.89,.093,0);paperVoice(0,1,.016,1.39,.057,-.18);
 }
}
onWild=(e,w,p)=>{
 if(mode==='postcard')return;
 if(e==='meet'){
    CAM.idle=1;CAM.bearing=null;wildLens.mix=0;saveRun();
 }else if(e==='free'||e==='fetched')saveRun();
 else if(e==='left'&&mode==='play')say('The fox waits in the clearing.',2.66);
 if(e==='cut'||e==='double'||e==='slice')puff(p.x,p.y,p.z,8,'star');
 else if(e==='hurt')puff(P.x,P.y+.78,P.z,9,'scrap');
 else if(e==='open'||e==='tell')puff(w.x,w.y+.4,w.z,5,'scrap');
 else if(e==='lend')say('P.S. lent you two folds.',2.49);
 else if(e==='vault')puff(P.x,P.y,P.z,12,'star');
 wildSound(e,w,p);
};
