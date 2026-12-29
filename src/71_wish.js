/* The three lanterns keep the rhythm of the other flights. A wood
   tap precedes each swing, a high chime follows the spark up the line. */
let wishEar=null;
function wishSound(event,q){
 if(event==='land'||event==='glide'){
    wishEar=null;
    hillQuiet();
 }
 hillVoices(()=>{
    const pan=q.angle*.57;
    switch(event){
    case 'rise':
       noise(.131,.137,'bandpass',2212,413,1.049);
       noise(1.212,.207,'bandpass',352,3654,.824);
       tone(82,224,.509,.092,'sine');
       paperVoice(4,5,.119,1.687,.083,.38*q.side);
       break;
    case 'light':
       noise(.346,.13,'bandpass',5255,615,.82);
       tone(151,58,.236,.097);
       paperVoice(1,[6,8,10][q.next-1],0,1.674,.119,pan);
       break;
    case 'miss':
       noise(.339,.103,'lowpass',1486,203,.881);
       tone(238,126,.231,.038,'triangle');
       break;
    case 'land':
       noise(.276,.116,'lowpass',673,112,.726);
       paperVoice(4,3,.051,2.023,.083,-.254);
       if(q.lit)paperVoice(0,5,.157,2.139,.066,.22);
       if(q.lit===7)paperVoice(1,10,.427,2.328,.089,0);
       break;
    case 'glide':sfx('snap');break;
    }
 });
}
function wishScore(q){
 const n=q.tick,j=Math.floor(n/40),i=q.next;
 const ear=wishEar?.q===q?wishEar:wishEar={q,line:tuneLine(),was:n-1,j:j-1};
 const crossed=t=>ear.was<t&&n>=t;
 const swing=ss(0,3.484,Math.abs(q.omega));
 setLoop('hiss',.036+.047*swing,1248+803*swing);
 if(ear.j!==j){
    const bar=starBar(q,ear.line,j);
    hillVoices(()=>{
       for(const p of bar)paperVoice(p.v,p.d,0,p.len,p.gain*.858,p.side*q.side);
    });
    ear.j=j;
 }
 if(i<3&&crossed(wishTimes[i]-211))hillVoices(()=>{
    const pan=wishSide(q)*.84;
    paperVoice(0,5,0,.449,.108,pan);
    paperVoice(2,9,.104,.559,.061,pan);
 });
 if(i&&q.lit&1<<(i-1)&&crossed(q.marks[i-1]+49))hillVoices(()=>{
    paperVoice(5,[11,13,15][i-1],0,1.561,.086,0);
    if(q.lit===7)paperVoice(0,8,.117,1.744,.068,.32);
 });
 ear.was=n;
}
function wishUnfoldSound(t,dt){
 const crossed=at=>t-dt<at&&at<=t;
 if(crossed(-.468))hillVoices(()=>{
    noise(.428,.103,'highpass',6831,2187,.923);
    paperVoice(1,8,0,1.424,.088,.112);
 });
 if(crossed(.309))hillVoices(()=>{
    noise(1.312,.151,'bandpass',516,3046,.816);
    tone(171,517,.587,.059,'sine');
 });
 if(crossed(1.633))hillVoices(()=>{
    paperVoice(0,8,0,.633,.094,-.354);
    paperVoice(0,10,.211,.865,.094,-.189);
 });
}
