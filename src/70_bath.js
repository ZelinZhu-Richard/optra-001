/* Water damps the high partials. A vessel in the town sings when
   the pressure wave reaches it. The repeating pulse in the shell
   comes from the simulated press, so stopping time silences it. */
function wetGlass(f,v=.071,lag=0,len=2){
 tone(f*1.036,f,len,v,'sine',lag,1);
 tone(f*2.76,f*2.736,len*.41,v*.172,'sine',lag,1);
 tone(f*.499,f*.5,len*.7,v*.55,'sine',lag+.024,1);
}
function scoreWater(name,i){
 if(!AC||muted)return;
 const addresses={
    dawn:[[92.5,138.59,369.99],[110,329.63,554.37],[123.47,277.18,369.99,659.26]],
    press:[[61.74,92.5,246.94],[58.27,123.47,174.61],[55,82.41,116.54,220]],
    unbound:[[65.41,98,392],[82.41,123.47,246.94],[110,146.83,369.99,587.33]],
    reply:[[123.47,369.99,659.26],[98,146.83,493.88],[82.41,277.18,554.37],[92.5,138.59,246.94,369.99,554.37]]
 };
 const bell=addresses[name][i];
 bell.forEach((f,j)=>wetGlass(f,.129/(1+j*.47),j*.224,4.95-j*.53));
 noise(1.66,.093,'lowpass',515,62,.88,.11);
}
function playWetEvent(w,e){
 if(!AC||muted)return;
 const q=w.d.q;
 switch(e.what){
   case 'sound':
      tone(1143,831,.73,.092,'sine',0,1);tone(521,431,1.36,.063,'sine',.028,1);
      noise(.186,.044,'bandpass',1900,143,2.1);break;
   case 'voice':wetGlass([554.37,739.99,987.77][e.index],.128);break;
   case 'gate':wetGlass(277.18,.154);wetGlass(415.3,.085,.367);break;
   case 'awaken':{
      const f=[0,277.18,220,0,164.81][e.flag];
      [1,1.5,2.5,4].forEach((n,j)=>wetGlass(f*n,.139/(1+j*.265),.296+j*.17,3.17));
      break;
   }
   case 'movement':case 'press':
      tone(100,39,2.68,.184,'triangle',.036,1);noise(2.3,.17,'lowpass',185,87,1.14);break;
   case 'mirror':
      wetGlass(493.88,.102);
      wetGlass([587.33,659.26,739.99,880,987.77,1174.66][e.index],.097,.342,3);break;
   case 'set':tine(329.63,.083,0,.476);break;
   case 'goReef':tine(659.26,.126,0,.723);break;
   case 'finishReef':wetGlass(e.time<=REEF_GOLD?987.77:659.26,.109,.25,2.21);break;
   case 'reef':
      wetGlass([220,329.63,440,493.88,587.33,659.26,440,554.37,739.99,880,1108.73,1318.51][e.index],.097,0,1.22);
      noise(.39,.067,'bandpass',270,920);break;
   case 'jet':
      tone(95,54,.441,.13,'triangle');noise(.67,.235,'lowpass',1280,178,.87);break;
   case 'knock':case 'blot':
      noise(.397,.146,'bandpass',676,47,1.72);
      tone(152,37,.396,.152,'triangle',.01,1);break;
   case 'attach':case 'grip':
      noise(.166,.131,'bandpass',1365,401,1.8);tone(703,160,.241,.116,'triangle',0,1);
      tone(118,72,.35,.069,'triangle',.118);break;
   case 'detach':case 'loose':case 'snap':
      noise(.29,.091,'bandpass',845,384,1.75);tone(186,81,.31,.093,'triangle',0,1);break;
   case 'opened':wetGlass(659.26,.102,0,.83);break;
   case 'tell':{
      const f=[98,130.81,174.61,65.4][e.kind];
      tone(f,f*.941,.712,.109,'triangle',0,1);tone(2*f,f*3,.86,.084,'sine',0,1);
      break;
   }
   case 'missedInk':case 'sluice':noise(.55,.182,'lowpass',1265,152,.89);break;
   case 'returnInk':
      noise(.43,.104,'highpass',1620,3340,.87);
      wetGlass(440,.105,0,1.25);wetGlass(880,.084,.057,1.21);break;
   case 'unlock':case 'freed':
      tone(201,42,.634,.152,'triangle',.031,1);
      noise(.546,.261,'lowpass',1346,332,1.68);wetGlass([0,277,330,370,494,554,740][e.index||6],.144,.057);break;
   case 'guiding':tine(e.on?740:554,.053,0,.6);break;
 }
}
function diveAudio(w,dt){
 if(!AC||muted)return;
 const {q,sound}=w.d,p=q.p,v=sat(p.glide*.0474),b=q.shell;
 setLoop('roar',.078+.225*v,.023*p.y+166+45*v);
 setLoop('hiss',.0052+.021*p.jets+v*.01,583+330*p.jets);
 const time=AC.currentTime;
 if(w.part!=='helm')return;
 if(b?.stamp&&!b.stamp.checked){
    const mark=b.stamp;
    const left=mark.hit-b.t;
    if(left<=47&&w.clack!==mark){
       w.clack=mark;noise(.16,.165,'bandpass',1482,410,1.74);
       tone(394,562,.15,.083,'triangle',0,1);
    }
 }
 if(w.soundAt<=time){
    const motion=p.jets,pressure=q.tow?.load||b?.rope?.load||0;
    w.soundAt=time+Math.max(.081,.238-motion*.091);
    tone(39+motion*13,38+motion*12,.342,.022+motion*.018,'triangle');
    if(pressure>.03)tone(131+pressure*94,110,.128,.033*pressure,'triangle',0,1);
    if(q.pulse&&sound.frame>7){
       const a=pressureAt(sound,p);
       if(a>.0032)tone(757,602,.224,Math.min(.025,a*.72),'sine',.034,1);
    }
 }
 w.beat-=dt;
 if(w.beat<=0){
    const n=w.pulseIndex=(w.pulseIndex??-1)+1;
    w.beat=b?.583-lockRow(b.pin)*.053:q.run?.417:1.973;
    if(b){
       if(n%4!==3)tone([55,82.41,110,92.5][n%4],52,.659,.106,'sine',0,1);
       if(n%4===2)wetGlass([174.61,196,164.81][lockRow(b.pin)],.04,0,1.32);
    }else if(q.run){
       tone(n%3===2?164.81:110,68,.344,.073,'sine');
    }else{
       const f=[92.5,123.47,110,73.42,82.41][Math.floor(n/3)%5];
       if(n%3===0)wetGlass(f,.064,0,5.2);
       if(q.awake&&n%5===1)wetGlass(f*3,.04,.53,3.14);
       if(q.flags&1&&n%4===2)wetGlass(f*5,.026,.163,2.835);
       if(q.flags&2&&n%3===1)tone(f*2,f*2,3.24,.031,'triangle',.279,1);
       if(q.flags&4&&n%6===5)wetGlass(f*4,.047,.224,3.9);
    }
 }
}
