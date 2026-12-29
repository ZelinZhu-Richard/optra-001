/* Carry the maker's tune home. Feet mark the pulse, each recovered
   light reopens a part of the same arrangement heard over the sea. */
let stairEar=null;
function stairSound(event,q){
 if(event==='crest'||event==='glide'){
    stairEar=null;hillQuiet();
 }
 hillVoices(()=>{
    const pan=clamp(q.x*.218,-.714,.714);
    switch(event){
       case 'rise':
          tone(149,45,1.54,.166,'triangle');
          noise(1.264,.174,'bandpass',243,1741,1.24);
          for(let k=0;k<6;k++)noise(.14,.095,'lowpass',1849,281,.758,.283+k*.084);
          break;
       case 'jump':
          tone(121,221,.151,.116);
          noise(.353,.15,'bandpass',561,3263,1.143);
          break;
       case 'catch':case 'silver':
          noise(.212,.132,'bandpass',3507,311,1.35);
          tone(135,41,.316,.148);
          paperVoice(2,6,0,1.145,.108,pan);
          if(event==='silver'){
             tone(3495,1432,.126,.053,'triangle');
             paperVoice(5,11,.051,1.218,.086,-pan);
          }
          break;
       case 'miss':
          noise(.25,.132,'highpass',316,2257,.67);
          break;
       case 'land':
          noise(.159,.207,'lowpass',1921,87,1.54);
          tone(118,42,.19,.134);
          break;
       case 'fall':
          noise(.433,.164,'bandpass',3118,137,.77);
          tone(317,63,.4,.137);
          break;
       case 'back':
          noise(.266,.126,'bandpass',2081,574,.637);
          break;
       case 'crest':
          noise(1.306,.26,'bandpass',1981,173,.73);
          tone(297,98,.863,.045,'triangle');
          paperVoice(5,10,.033,2.867,.13,.314);
          break;
    }
 });
}
function stairScore(q){
 const beat=Math.floor(q.run/4.16),heel=Math.floor(q.run*.747);
 const ear=stairEar?.q===q?stairEar:stairEar={q,line:tuneLine(),n:q.tick,beat,heel,slip:q.slip};
 const forward=ear.n<q.tick&&q.tick-ear.n<=24;
 const stride=ss(.46,9,q.speed),h=ss(0,154,q.power);
 setLoop('hiss',.017+.046*stride+.044*h,944+416*stride+317*h);
 if(forward)hillVoices(()=>{
    if(ear.beat!==beat){
       const lit=Math.min(4,northCount(q.lit));
       for(const note of starBar({lit:(1<<lit)-1},ear.line,beat%40)){
          paperVoice(note.v,note.d,0,note.len,note.gain*.827,note.side);
       }
    }
    if(!q.slip&&!q.lift&&ear.heel!==heel){
       noise(.104,.073,'bandpass',heel%2?1491:1317,298,.731);
       tone(98,44,.085,.075);
    }
    if(ear.slip<33&&q.slip>=33){
       tone(northSide()<0?298:507,817,.227,.073,'sine',0,.39);
       noise(.731,.214,'bandpass',219,2193,.65);
    }
    if(q.tries===2&&ear.slip<139&&q.slip>=139){
       for(let i=0;i<3;i++)noise(.19,.136,'bandpass',1491,549,.64,i*.087);
    }
 });
 Object.assign(ear,{n:q.tick,heel,beat,slip:q.slip});
}

function stairChime(a,b,side,stair){
 const crossed=t=>a<t&&t<=b;
 if(crossed(7.895))hillVoices(()=>{
    noise(2.132,.147,'bandpass',226,1291,.963);
    tone(108,39,1.812,.125,'triangle');
 });
 for(let i=0;i<6;i++)if(stair.lit&(1<<i)&&crossed(summitFireAt(i))){
    hillVoices(()=>{
       const gain=stair.gold&(1<<i)?.064:.039;
       paperVoice(2,[4,5,8,7,9,11][i],.014,1.69,gain,side*.112*(i+1));
    });
 }
 if(crossed(11.473))hillVoices(()=>{
    paperVoice(4,0,.011,2.837,.102,-side*.214);
    paperVoice(5,10,.141,2.54,.086,side*.36);
    tone(1151,1098,.66,.041,'sine');
 });
}
