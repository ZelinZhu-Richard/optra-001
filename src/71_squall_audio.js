/* The ray sings through the island's existing reed and glass voices.
   A rising intake, a small dry click, then the rushing front. Cut a
   binding to let a new voice into the punched-paper accompaniment. */
function ravelCall(k){
 if(!AC||muted||AC.state!=='running')return;
 const f=scaleFor();
 const pitch=f(-3);
 noise(1.264,.112*k,'bandpass',412,181,.81);
 for(const ratio of [1,1.012,2.008]){
    const a=pitch*ratio,loud=.066*k/(ratio*ratio);
    tone(.736*a,1.237*a,.421,loud,'sine',0,.771);
    tone(1.237*a,.697*a,1.04,loud,'sine',.344,.972);
 }
}
function stormSoundCue(s,e){
 if(!AC||muted||AC.state!=='running')return;
 const f=scaleFor(),p=s.q.p,side=clamp(e.x/14,-.82,.82);
 switch(e.what){
    case 'thunder':
       noise(.814,.217,'lowpass',546,113,1.18);
       tone(82,44,.674,.093,'sine');
       paperVoice(4,2+s.q.section,.027,.656,.047,side);
       break;
    case 'loose':
       noise(.092,.075,'bandpass',3047,871,.72);
       tone(318,152,.116,.036,'triangle');
       break;
    case 'nick':
       paperVoice(2,4+e.shade,.002,.172,.018,side);
       noise(.052,.047,'highpass',3394,1564,.612);
       break;
    case 'caught':case 'perfect':
       paperVoice(1,5+p.charge,0,.691,.067,side);
       paperVoice(1,9+p.charge,.091,.746,.049,-side);
       if(e.what==='perfect')tone(458,156,.38,.059,'sine',.04,.45);
       break;
    case 'roll':
       sweepQuill(.95);noise(.396,.143,'bandpass',219,1584,.81,.093);break;
    case 'release':
       tone(166,729,.371,.046,'sine',0,.7);
       noise(.411,.157,'bandpass',778,4103,.945);
       paperVoice(4,1,0,.563,.046,side);
       break;
    case 'split':
       paperDrum(.8);noise(.36,.267,'lowpass',3747,260,.97);
       for(let j=0;j<3;j++)tine(f(7+j),.045,.046*j,.425);
       break;
    case 'tear':
       noise(.193,.362,'bandpass',3607,246,1.1);
       tone(121,43,.162,.149,'triangle');
       for(let j=0;j<4;j++)noise(.049,.116,'highpass',487,2392,.369,.029*j);
       break;
    case 'part':
       paperDrum(1.46);ravelCall(.84);
       for(let i=0;i<5;i++){
          noise(.184,.174,'bandpass',3109,741,.91,.078*i);
          paperVoice(5,1+e.shade+i*2,.078*i,.845,.064,side*(1-i*.372));
       }
       break;
    case 'latch':
       paperVoice(5,e.shade,.038,1.262,.071,side);
       break;
 }
}
function stormMusic(s){
 if(!AC||muted||AC.state!=='running')return;
 const q=s.q,t=AC.currentTime;
 const sailing=s.part==='free',entry=s.part==='arrival';
 const surge=q.p.dodge>0?.11:0;
 const release=sailing?ss(0,3.97,s.time):0;
 if(s.soundAt<=t){
    s.soundAt=t+.118;
    setLoop('wind',.198+surge-.076*release,264+q.section*52+q.p.vy*3);
    setLoop('rain',.027*(1-release));
    setLoop('hiss',.016+(q.slow>0?.083:.004),1543+q.p.vx*21);
 }
 const step=entry?.336:sailing?.346:[.281,.246,.217][q.section];
 if(s.beat<t-.073)s.beat=t+.004;
 if(s.beat>t+.081)return;
 const at=Math.max(0,s.beat-t),bar=s.bar++,n=bar%12;
 s.beat+=step;
 const theme=WX.tune[(bar+5)%16],line=1+Math.floor(theme*5);
 const base=-4+Math.floor(4*WX.tune[(bar/12|0)%16]);
 if(n===0||n===6)paperVoice(3,base,at,step*6.74,.039,-.17);
 if(entry||sailing||q.between){
    if(n%3===0)paperVoice(0,line-2,at,step*5.91,.046,.224);
    if(n%3===1)paperVoice(1,line+3,at,step*4.8,.043,-.286);
    if(sailing&&n%6===3)paperVoice(4,line+1,at,step*7.4,.056,.392);
    return;
 }
 if(n%3===0)paperDrum(n%6===0?.59:.41,at);
 if(n%3===2)noise(.076,.041,'bandpass',1381,411,.83,at);
 if(n===1||n===4||n===8||n===11){
    paperVoice(5,base+line,at,step*2.24,.031,.27);
    if(q.section>=1)paperVoice(4,line-2,at+.031,step*3.46,.031,-.216);
    if(q.section===2)paperVoice(1,line+3,at+.062,step*3.6,.028,.142);
 }
}
function squallSound(s){
 const q=s.q;
 for(const e of q.marks)if(e.id>s.mark){
    s.mark=e.id;stormSoundCue(s,e);
 }
 if(!AC||muted||AC.state!=='running')return;
 const a=q.incoming.find(a=>!a.clear&&!a.touched&&a.at>q.t);
 if(a&&a.id!==s.alarm&&a.at-q.t<=.237){
    s.alarm=a.id;
    noise(.091,.117,'highpass',3425,1162,.49);
    tone(827,617,.091,.047,'triangle');
 }
 if(!q.outcome)stormMusic(s);
}

/* The Flyleaf chime is a struck object. The upper partials fade first. */
function ringStorm(){
 if(!AC||muted)return;
 for(const [ratio,loud,duration] of [[.5,.058,2.74],[1,.113,3.18],[1.193,.053,2.34],
    [2.03,.031,1.48],[2.73,.027,1.06],[3.43,.021,.618],[5.661,.015,.305]]){
    const note=352*ratio;
    tone(note*1.001,note,duration,loud,'sine',0,.142);
 }
 noise(.094,.087,'highpass',5746,1688,.8);
}
