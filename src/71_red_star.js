/* The quill answers in metal and the wing in paper. The timing
   calls stay clear of the music and alternate across the deck. */
let redEar=null;
function redSound(event,q){
 if(event==='land'||event==='glide'){
    redEar=null;hillQuiet();
 }
 hillVoices(()=>{
    const m=q.marks[q.next],pan=(m?.side||q.side)*.641;
    const d=[6,8,10][q.next];
    switch(event){
    case 'rise':
       noise(.158,.175,'lowpass',1472,213,.881);
       noise(1.377,.185,'bandpass',326,3254,.81);
       tone(74,337,.649,.112);
       paperVoice(4,3,.053,1.763,.077,pan);break;
    case 'incoming':
       noise(.639,.103,'bandpass',1162,3701,1.12);
       paperVoice(2,d-3,0,.487,.107,pan);break;
    case 'cut':
       noise(.196,.129,'highpass',4295,1218,.97);break;
    case 'silver':case 'check':
       tone(129,48,.164,.187);
       noise(.229,.184,'bandpass',4922,966,1.02);
       paperVoice(1,d+2,0,.971,.133,pan*.237);
       if(event==='silver')paperVoice(5,d+5,.063,.941,.063,-pan);
       break;
    case 'send':
       noise(.35,.175,'bandpass',319,3732,.852);
       tone(162,558,.263,.068,'triangle');break;
    case 'free':case 'double':
       noise(.311,.122,'highpass',1665,5325,.989);
       paperVoice(0,d,0,1.393,.103,pan);
       paperVoice(2,d+2,.07,1.077,.091,-pan*.754);
       if(event==='double')paperVoice(1,d+5,.141,1.432,.084,pan);
       break;
    case 'flyby':case 'miss':
       noise(.328,.104,'lowpass',1821,206,.977);break;
    case 'glide':sfx('snap');break;
    case 'land':
       tone(136,51,.197,.087);noise(.276,.116,'lowpass',683,119,.739);
       paperVoice(3,0,0,1.727,.092,0);
       for(let i=0;i<3;i++)if(q.lit&1<<i)paperVoice(0,3+2*i,.113+i*.126,2.264,.074,(i-1)*.531);
       if(q.gold===7)paperVoice(1,12,.498,2.314,.072,0);
       break;
    }
 });
}
function redMusic(q){
 const n=q.tick,j=Math.floor(n/43),m=q.marks[q.next];
 const ear=redEar?.q===q?redEar:redEar={q,j:j-1,line:tuneLine(),was:n-1};
 const swept=ss(456,539,n)*ss(1511,1395,n);
 const lean=Math.min(1,Math.abs(q.drift)/12);
 setLoop('hiss',.044+swept*(.045+.04*lean),1941+849*lean);
 if(j!==ear.j){
    const bar=starBar(q,ear.line,j);
    hillVoices(()=>{
       for(const p of bar)paperVoice(p.v,p.d,0,p.len,p.gain*.836,p.side*q.side);
    });
    ear.j=j;
 }
 if(m){
    const crossed=t=>ear.was<t&&n>=t;
    if(!m.cut&&crossed(m.at-49))hillVoices(()=>paperVoice(1,9,0,.497,.102,m.side*.568));
    if(m.hit&&!m.wing&&crossed(m.hit+redGold))hillVoices(()=>paperVoice(2,11,0,.482,.11,-m.side*.396));
 }
 ear.was=n;
}
