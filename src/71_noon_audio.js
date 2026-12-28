/* A stopped clock conducts Oriel's ensemble. The percussion keeps
   island time during the slow return. A separate high tick is sounded
   from the incoming shape, independent of the instrumental rhythm.
   The beach's existing Web Audio voices tune to today's wind. */
const hourMusic={bus:null,owner:null,scene:'',beat:-1,call:null,mask:0,notes:[]};
function noonQuiet(){
 const m=hourMusic,b=m.bus;
 if(!b)return;
 for(const node of [b.direct,b.room])node.gain.setTargetAtTime(.00001,b.ctx.currentTime,.043);
 m.bus=null;
}
function hourBand(play){
 if(!AC||muted||AC.state!=='running')return;
 const o=OUT,v=WET,m=hourMusic;
 if(m.bus?.ctx!==AC){
    const b=m.bus={ctx:AC,direct:AC.createGain(),room:AC.createGain()};
    b.direct.connect(o);b.room.connect(v);b.room.gain.value=.69;
 }
 OUT=m.bus.direct;WET=m.bus.room;
 try{play();}finally{OUT=o;WET=v;}
}
function orielThroat(pitch,weight,seconds=.84,delay=0){
 for(let i=0;i<4;i++){
    const hz=pitch*[1,1.012,2.019,3.04][i];
    const gain=weight*[.107,.082,.048,.029][i];
    tone(hz*.927,hz*1.289,.198,gain*.62,'triangle',delay+.007*i,.16);
    tone(hz*1.31,hz*.613,seconds,gain,'sine',delay+.161+i*.016,.16);
 }
 noise(seconds,.108*weight,'bandpass',346,112,2.7,delay+.017);
 noise(seconds*.536,.096*weight,'bandpass',596,217,4.3,delay+.13);
}
function noonStrikeSound(kind,accent){
 const push=accent?.57:.844;
 if(kind==='roar'||kind==='eclipse'){
    orielThroat(kind==='roar'?69:92,.97,1.41);
    noise(.86,.16,'lowpass',1266,186,.91);
 }else if(kind==='paw'){
    paperDrum(1.41);tone(93,29,.74,.188,'sine',0,1);
    noise(.637,.26,'bandpass',396,146,.745);
    noise(.261,.211,'highpass',3714,881,.758,.049);
 }else if(kind==='teeth'){
    paperDrum(.706);tone(246,927,.224,.063,'triangle',0,1);
    noise(.338,.109,'bandpass',731,4762,1.064);
 }else{
    sweepQuill(push);tone(264,39,.318,.14,'sine');
    noise(kind==='ray'?.487:1.004,.093,'bandpass',4266,234,.99);
 }
}
function noonNote(k,n,q){
 const f=scaleFor();
 switch(k){
 case 'draw':
    tine(f(8),.073,0,.528);tine(f(10),.044,.043,.36);break;
 case 'shoot':{
    const strong=q.kind==='white',full=q.kind==='full';
    tone(strong?416:284,97,.084,strong?.076:.042,'triangle',0,1);
    noise(.161,strong?.147:.081,'bandpass',2611,392,.73);
    noise(.096,.052,'highpass',5631,7304,.69);
    if(strong||full)tone(f(5),f(10),.157,strong?.028:.016,'sine',.016,1);
    break;
 }
 case 'hit':{
    const reply=q.kind==='return',power=q.kind==='white',rain=q.kind==='rain';
    const hue=reply?9:power?5+n.streak%4:rain?5+n.stock%5:1;
    paperVoice(5,hue,0,.387,reply?.072:power?.058:rain?.029:.018,.21*Math.cos(n.time*1.31));
    noise(.098,reply?.108:power?.086:.043,'bandpass',886,1948,.937);
    if(reply||power)paperDrum(.433);
    break;
 }
 case 'step':
    noise(.317,.13,'bandpass',736,3704,.81);
    tone(144,83,.131,.069,'sine');break;
 case 'parry':
    paperDrum(.861);tone(f(-1),f(6),.369,.054,'sine',.016,1);
    noise(.384,.137,'bandpass',3931,224,.68);
    for(let i=0;i<4;i++)paperVoice(2,3+i*2,i*.051,.691,.049,(i-2)*.31);
    break;
 case 'dodge':noise(.186,.083,'bandpass',4091,378,.96);break;
 case 'crown':
    for(let i=0;i<3;i++)paperVoice(1,7+2*i,i*.081,1.034,.052,(i-1)*.44);break;
 case 'burst':
    paperDrum(1.02);noise(.751,.146,'bandpass',194,4194,.71);
    for(let i=0;i<6;i++)paperVoice(4,1+i*2,.064*i,.882,.041,Math.cos(i)*.72);
    break;
 case 'cast':
    if(q.kind==='paw'||q.kind==='roar')orielThroat(54,.47,.58);
    else if(q.kind==='eclipse')orielThroat(41,.74,.802);
    else if(q.kind==='teeth')tine(f(7),.069,0,.94);
    else noise(.726,.077,'bandpass',427,2071,2.188);
    break;
 case 'strike':if(n.move)noonStrikeSound(n.move.kind,!!q.key);break;
 case 'hurt':
    noise(.217,.186,'bandpass',373,116,.79);
    tone(157,38,.327,.131,'triangle');break;
 case 'turn':case 'won':
    paperDrum(1.21);tine(f(5),.079,0,2.019);orielThroat(61,.53,.52);break;
 case 'lost':
    paperDrum(.75);tone(f(3),f(-5),.73,.052,'sine',.006,1);break;
 }
}
onNoon=(k,n,q)=>{
 if(k==='leave'||k==='left'){
    noonQuiet();clearHours();
    if(k==='left'&&mode==='play'){
       say('You left the sundial. Oriel will wait.',3.5);saveRun();
    }
    return;
 }
 if(mode!=='play'||muted||!AC)return;
 hourBand(()=>noonNote(k,n,q));
};
function hourMeasure(n,m,i){
 const k=i%12,bar=Math.floor(i/12),row=m.notes;
 const d=row[(bar*3+n.act*2)%row.length]%5;
 const root=[0,-2,1,-1][(bar+n.act)%4]+(d===2?1:0);
 const hint=row[(i+n.act*4)%row.length]%5;
 const air=P.state==='glide',punch=n.slow>0?1.43:.91;
 const pan=Math.cos(i*1.167)*.57;
 const beat=[.289,.237,.204][n.act];
 if(k===0||k===7){
    paperVoice(3,root-3+(k===7?2:0),0,beat*9,.073*punch,-pan*.37);
 }
 if(k===0||k===5||k===7||k===10&&n.act>0)paperDrum(k?.392:.677);
 if(k%3===2||n.act>1&&k%2===0){
    noise(.054,punch*(k%2?.024:.017),'bandpass',1422,3867,1.384);
 }
 if(k===1||k===4||k===8||k===10&&n.act===2){
    paperVoice(air?2:4,root+hint+(k===8?1:4),.012,beat*3.471,.031,pan);
 }
 if(n.act>0&&(k===3||k===9)){
    paperVoice(0,root+d+(air?5:0),.02,beat*5.423,.036,-.72*pan);
 }
 if(n.act===2&&k===1)paperVoice(1,root+6+d,0,beat*9.67,.026,pan);
}
function noonStoryScore(n,m){
 const t=n.age;
 const beats=n.scene==='entry'?[0,.518,1.276,1.953,2.256,2.617,3.311,3.967,4.178,4.811]:
    n.scene==='turn'?[0,.594,1.221,1.645,2.346,2.872]:
    n.scene==='won'?[0,.546,1.158,1.891,2.418,3.277,3.691,3.973,4.249,4.791,5.38,5.876,6.414,6.921,7.468,8.073]:[];
 const i=beats.findLastIndex(a=>a<=t);
 if(i<0||m.beat===i)return;
 m.beat=i;
 const k=m.notes[i%m.notes.length]%5;
 if(n.scene==='entry'){
    if(i===0||i===3)paperVoice(3,i===0?-3:-5,0,2.416,.081,-.1);
    if(i===2)noise(1.316,.184,'bandpass',115,986,.89);
    if(i===4)orielThroat(64,.966,1.226);
    if(i===6)paperDrum(.77);
    paperVoice([1,2,4][i%3],k+3,0,1.633,.039,(i%2?1:-1)*.414);
 }else if(n.scene==='turn'){
    paperVoice(i===0?3:i%2?4:5,i===0?-4:k+n.act*2,0,1.857,i===0?.086:.049,.513*Math.cos(i));
    if(i===3)noise(.624,.114,'lowpass',155,1764,.98);
 }else{
    if(i===0||i===4||i===7||i===11)paperVoice(3,i===4?-4:-2,0,3.316,.074,-.14);
    if(i===1||i===2)tone(scaleFor()(-3),scaleFor()(-3),.592,.041,'triangle',0,1);
    if(i===7)noise(.727,.173,'highpass',613,4816,.841);
    if(i===11)paperDrum(.271);
    if(i===12||i===14){
       tone(523,882,.154,.025,'sine',.017,1);tone(841,683,.143,.033,'sine',.126,1);
    }
    paperVoice([4,0,1,2][i%4],i>12?5:k+3,0,i>11?2.37:1.696,.049,Math.sin(i*.716)*.53);
 }
}
function noonUnderlay(n){
 if(!n)return false;
 const m=hourMusic;
 if(m.owner!==n||m.scene!==n.scene){
    if(m.owner!==n)noonQuiet();
    m.owner=n;m.scene=n.scene;m.beat=-1;m.call=null;m.mask=0;
    m.notes=tuneLine().map((k,i)=>k??i%5);
 }
 if(!muted)hourBand(()=>{
    if(!noonActive(n)){noonStoryScore(n,m);return;}
    const i=Math.floor(n.age/[.289,.237,.204][n.act]);
    if(m.beat!==i){m.beat=i;hourMeasure(n,m,i);}
    if(m.call!==n.move){m.call=n.move;m.mask=0;}
    if(n.move){
       const q=noonThreat(n);
       if(q&&!q.high&&q.eta<.269&&q.eta>=0&&!(m.mask&1<<q.s.key)){
          m.mask|=1<<q.s.key;
          tone(1136,1513,.079,.061,'sine');noise(.063,.051,'highpass',3137,5309,1.3);
       }
    }
 });
 return true;
}
function sunChime(type){
 if(muted||!AC||AC.state!=='running')return;
 if(type==='sun'){
    noise(.231,.141,'bandpass',271,2376,.871);paperDrum(.482);
 }else if(type==='sunbeat')tine(scaleFor()(8),.052,0,.451);
 else{
    const good=type==='sunrise';
    for(let i=0;i<(good?4:2);i++)paperVoice(2,i*2+3,i*.039,.62,.056,.37-i*.21);
    noise(.42,.117,'bandpass',329,3128,.77);
 }
}
