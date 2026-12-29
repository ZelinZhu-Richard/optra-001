/* Three stanzas of the island's daily music. Each stamp brings in its
   instrument. On the last turn the first two answer from opposite banks. */
function wickAccent(f,event,k,mark){
 const q=f.q;
 if(event==='window'){silenceWeather();return;}
 hillVoices(()=>{
    const s=scaleFor();
    if(event==='launch'||event==='go'){
       const open=event==='go';
       noise(open?.877:1.552,.162,'bandpass',open?1670:310,open?245:1160,.819);
       tone(184,53,.637,.143);
       paperVoice(3,open?-2:0,.027,2.3,.113,.057);
    }else if(event==='beat'){
       noise(.485,.219,'lowpass',1563,167,.891);
       tone(148,68,.214,.124);tone(122,67,.21,.065,'sine',.18);
    }else if(event==='miss'){
       noise(.317,.087,'bandpass',1124,311,.933);
       tone(246,129,.136,.048);
    }else if(event==='cut'||event==='gather'){
       const n=k.verse,d=[2,4,5,7,9,10][k.j],pan=q.x*.058;
       if(k.cut){
          noise(.389,.217,'highpass',734,5237,.491);
          tone(193,39,.523,.17);noise(.077,.206,'bandpass',3686,170,.897,.052);
       }else noise(.128,.071,'bandpass',672,2530,.734);
       paperVoice(n,d-3,.063,1.428,.072,pan);
       tine(s(d),.058,.008,1.692);
       if(mark===2)paperVoice(k.cut?5:1,d+2,.139,1.361,.051,-pan);
    }else if(event==='chorus'){
       const tone=q.knots[6*(k-1)].verse;
       for(const [j,d] of [0,4,7,5].entries())paperVoice(tone,d,.122*j,2.416,.064,.126*j-.371);
    }else if(event==='north'){
       for(const i of [0,1,2])paperVoice(q.knots[6*i].verse,[0,2,5][i],.149*i,4.235,.081,.386*(i-1));
    }
 });
}
function wickAirScore(f){
 const {q}=f,t=q.time,k=q.knots[q.next],cut=k?.cut?k.at-q.tick:1e4;
 const focus=ss(163,58,cut),stop=ss(65.932,62.675,t);
 const a=Math.floor((t+4.1)*80/20.5);
 if(!muted&&AC&&AC.state==='running'){
    const rise=ss(-3.527,.72,t);
    setLoop('wind',(.034+.039*rise+q.tail*.075)*stop*(1-focus*.774),361+175*q.tail+149*Math.sin(t*1.3));
    setLoop('sea',.056*ss(7.5,14.84,t)*stop,341);
 }
 const clock=cut<=26?2:cut<=132?1:0;
 const chime=clock&&clock!==f.lastNote;
 f.lastNote=clock;
 if(chime)hillVoices(()=>{
    const low=clock===1;
    tine(scaleFor()(low?3:8),low?.049:.072,0,low?.648:.394);
    if(!low)noise(.122,.053,'highpass',2834,1382,.86);
 });
 if(a===f.hit)return;
 f.hit=a;
 hillVoices(()=>{
    const n=a%8,bar=Math.floor(a/8);
    const leg=Math.min(2,q.phase);
    if(q.names[leg]==='surf'&&f.view?.companies?.[leg]?.fin&&t-leg*20.5>=18&&!f.rang){
       f.rang=true;wakeToll(3,.618);
    }
    const refrain=leg*6;
    const bass=[0,0,-2,0,2,-1,-2,1,-2,-1,0,-2][bar%12];
    const weight=(1-.47*focus)*stop;
    if(!weight)return;
    if(!n){
       paperVoice(3,bass,.012,2.743,.083*weight,-.129);
       paperVoice(0,bass+(q.streak>2?6:4),.135,1.836,.056*weight,.316);
    }
    if(t<-.32||t>=61.5){
       if(n===1||n===6)paperVoice(4,n+2,.233,2.154,.034*weight,-.442);
       return;
    }
    if(clock){if(n%2)tone(93,42,.218,.101);return;}
    if(n%4===0||n===6&&q.streak>2)tone(83,36,.216,.086*weight);
    if(n%2===0&&n!==6&&q.streak<3)return;
    const j=(n+bar)%6;
    const note=bass+3+Math.floor(4*WX.tune[(j+bar*5+3)%16])+Math.floor(n*.496);
    const lead=q.knots[refrain].verse;
    paperVoice(lead,note,.034,.865,.041*weight,n*.114-.371);
    if(q.streak>1&&leg&&n===5)paperVoice(q.knots[0].verse,note-4,.189,1.57,.051*weight,-.387);
    if(leg===2&&n===1)paperVoice(q.knots[6].verse,note-1,.198,1.64,.045*weight,.41);
 });
}
