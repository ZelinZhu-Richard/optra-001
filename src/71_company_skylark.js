/* Airborne sound effects. The twin screws run on separate phases
   and change frequency with throttle. Airflow through the paper
   gets brighter in a dive, while the engine falls back on a roll. */
function crewStopEngine(m,now){
 const e=m.engine;
 if(!e)return;
 e.main.gain.setTargetAtTime(0,now,.031);
 for(const o of e.sources)o.stop(now+.193);
 m.engine=null;
}
function crewAirMotor(m){
 const main=AC.createGain(),filter=AC.createBiquadFilter();
 main.gain.value=0;main.connect(m.bus);
 filter.type='lowpass';filter.Q.value=.49;filter.frequency.value=311;
 filter.connect(main);
 const sources=[],props=[];
 for(const d of [-1,1]){
    const prop=AC.createOscillator(),level=AC.createGain();
    prop.type='triangle';prop.frequency.value=59+d*.47;
    level.gain.value=.42;
    prop.connect(level);level.connect(filter);
    prop.start();sources.push(prop);props.push(prop);
 }
 const wind=AC.createBufferSource(),band=AC.createBiquadFilter(),cloth=AC.createGain();
 band.type='bandpass';band.frequency.value=481;band.Q.value=.513;
 wind.buffer=noiseBuf;wind.loop=true;
 cloth.gain.value=.51;
 wind.connect(band);band.connect(cloth);cloth.connect(main);
 wind.start();sources.push(wind);
 return {sources,main,props,filter,wind,cloth,band};
}
function crewPropeller(m,q,now){
 const f=q.plane;
 if(!f){if(m.engine)crewStopEngine(m,now);return;}
 const e=m.engine||(m.engine=crewAirMotor(m));
 const power=sat(.415*f.thrust+.67*f.speed/34.6),dive=ss(0,-16,f.climb);
 const engage=ss(0,126,f.age),inStory=f.sky.mission?.reading;
 const ray=q.book?.air?.paint===CREW_PIPER;
 const flight=q.clock*CREW_DT;
 const beat=flight*3.217+.277*Math.sin(flight*.763);
 const effort=ray?.5+.5*Math.cos(beat):0;
 const rev=ray?54.943+1.731*effort:31.7+(23.61+57.82*power)*engage;
 for(let i=0;i<2;i++)e.props[i].frequency.setTargetAtTime(rev*(i?1.017:.994)+.151*i,now,.084);
 e.main.gain.setTargetAtTime((ray?.028+.013*effort:.041+.014*power)*engage*(q.pod?.456+.276*ss(10,76,q.pod.range??76):inStory?.436:f.roll?.69:1),now,.075);
 e.filter.frequency.setTargetAtTime(ray?149+183*effort:171+648*power+146*dive,now,.11);
 e.band.frequency.setTargetAtTime(ray?349+1597*effort:369+748*power+1116*dive,now,.125);
 e.cloth.gain.setTargetAtTime(ray?.481+.79*effort:.321+.384*power+dive*.762,now,.071);
 const threat=crewDefenseCue(f,crewLead(q));
 if(threat&&!threat.ready&&threat.eta<.761&&m.incoming!==threat.shot&&now-(m.signal||0)>.374){
    m.signal=now;m.incoming=threat.shot;
    const side=Math.sin(threat.bearing),vol=.029;
    crewPitch(m,726,vol,.151,now,'sine',434,side);
    crewPitch(m,922,vol*.72,.132,now+.102,'sine',614,side);
 }
 const cue=crewLeafCue(q,f);
 if(cue?.ready&&m.turnPage!==cue.page){
    m.turnPage=cue.page;
    crewPeal(m,912,.044,now,0,.486);
 }
}
function crewAirBarrel(m,e,t,pan){
 const power=[.82,.88,.73,1.481,1,1.223,.814,.897][e.role];
 const amount=.049*power;
 const side=.37*e.dir+.196*pan;
 const hz=[361,819,717,133,184,287,1034,426][e.role];
 if(e.role===7){
    crewPeal(m,hz,amount*.869,t,side,.627);
 }else{
    const reverse=e.role===2||e.role===6;
    crewPitch(m,hz,amount,.128,t,e.role===4?'sawtooth':'triangle',hz*(reverse?1.746:.246),side);
    if(power>1)crewPitch(m,104,amount,.294,t,'sine',37,side);
 }
 crewHiss(m,1631+hz,hz*.637,.151*power,.131,t,side,.712);
}
function crewAirFoley(m,v,q,e,pan,distance,t,lapse){
 if((q.pod||e.type==='landfall'||e.type==='mailway'||q.book?.air?.paint===CREW_PIPER&&e.type==='takeoff')&&crewRefrain(m,q,e,pan,t))return true;
 const gain=1/(1+.000213*distance*distance);
 switch(e.type){
    case 'takeoff':
       crewHiss(m,435,4186,.243,.678,t,-.347,.552);
       crewHiss(m,1744,348,.198,.49,t+.086,.387,.819);
       crewPitch(m,58,.067,.521,t,'triangle',178);
       break;
    case 'skyExit':
       crewHiss(m,303,e.reason==='glide'?2119:549,.319,.854,t,0,.572);
       if(e.reason==='repair')crewPitch(m,173,.117,.786,t,'sawtooth',27);
       break;
    case 'skyRoll':
       for(const [i,side] of [-1,1].entries())crewHiss(m,i?2128:261,i?344:1957,.19,.526,t+i*.182,side*.8,.576);
       break;
    case 'hoop':
       crewHiss(m,785,3817,.143,.286,t,pan,.463);
       crewPeal(m,e.twist?874:e.bull?689:491,.049,t,pan,e.twist?.791:.417);
       break;
    case 'finishLine':case 'airVictory':
       crewHiss(m,433,2116,.194,1.361,t,-.134,.51);
       crewPeal(m,453,.089,t+.013,pan,1.838);
       break;
    case 'airShot':
       if(lapse('wingShot',.082))crewAirBarrel(m,e,t,pan);
       break;
    case 'indexAct':{
       const arm=72+e.act*15;
       crewPitch(m,arm,.116,.933,t,'triangle',arm*.482);
       crewHiss(m,351,2081,.211,.592,t,-.431,.477);
       crewHiss(m,3711,343,.212,.797,t+.278,.591,.717);
       crewPitch(m,1201,.052,.734,t+.257,'sine',229);
       break;
    }
    case 'indexBreak':
       crewPitch(m,143,.19,.482,t,'sine',26,pan);
       crewHiss(m,2524,253,.323,.767,t,pan,.837);
       crewHiss(m,6821,1351,.191,.398,t+.164,-pan,.963);
       break;
    case 'airWarning':{
       const spec=CREW_INDEX_MARKS[e.kind];
       if(!spec)break;
       const dt=spec.aim/q.rules.speed/120;
       const major=e.kind==='rule'||e.kind==='stop';
       crewHiss(m,581,major?3861:1562,.113,dt,t,pan,.841);
       if(major)crewPitch(m,87,.037,dt,t,'triangle',e.kind==='rule'?447:1274,pan);
       break;
    }
    case 'airFire':
       if(e.kind==='stop'||e.kind==='rule'){
          crewPitch(m,417,.131,.383,t,'sawtooth',63,pan);
          crewHiss(m,4482,197,.379,.868,t,pan,.611);
          crewPitch(m,127,.16,.764,t,'sine',23,pan);
       }
       if(lapse('brass',.083)){
          crewHiss(m,3064,638,.227*gain,.243,t,pan,.867);
          crewPitch(m,1123,.057*gain,.219,t,'triangle',278,pan);
       }
       break;
    case 'airHit':
       if(lapse('airImpact',.057)){
          crewHiss(m,2679,e.shell?1171:587,.137*gain,.178,t,pan,1.61);
          crewPitch(m,e.shell?768:192,.045*gain,.151,t,'square',137,pan);
       }
       break;
    case 'airBreak':case 'skyDefeat':
       if(lapse('paperMoth',.11)){
          crewHiss(m,1311,81,.394*gain,.747,t,pan,.671);
          crewPitch(m,127,.191*gain,.479,t,'triangle',33,pan);
          crewPitch(m,828,.049*gain,.383,t+.041,'sine',331,pan);
       }
       break;
    case 'wingHit':
       crewPitch(m,121,.126,.545,t,'sine',26);
       crewHiss(m,1171,81,.331,.293,t,.06,.371);
       break;
    case 'skyCatch':case 'skyMiss':case 'airMirror':
       if(lapse('airCounter',.087)){
          crewHiss(m,2610,811,.196,.274,t,pan,.838);
          crewPitch(m,411,.043,.391,t,'sine',1436,pan);
          if(e.type==='skyCatch')crewPeal(m,1198,.046,t,pan,.447);
       }
       break;
    case 'airArt':case 'airFinale':case 'skyMix':case 'skyDuet':{
       const big=e.type==='airFinale';
       const pitch=357+90*(e.slot||0);
       if(!big&&!lapse('wingWand',.2))break;
       crewPitch(m,pitch,big?.112:.046,big?.53:.286,t,'triangle',pitch*(big?.174:2.461),pan);
       crewHiss(m,354,2833,big?.27:.168,big?.934:.471,t,pan,.695);
       if(big)crewPitch(m,169,.131,.731,t+.174,'sine',42);
       break;
    }
    case 'shipClose':case 'reading':
       crewHiss(m,1039,174,.152,1.561,t,pan,.631);
       crewPitch(m,147,.063,1.426,t,'sine',183,pan,.32);
       crewPitch(m,274,.043,1.551,t+.14,'sine',371,pan,.239);
       break;
    case 'roomDark':
       if(lapse('pageOff',.57))crewPitch(m,413,.042,.391,t,'triangle',103,pan);
       break;
    case 'pageSent':
       crewHiss(m,671,4444,.138,.651,t,-.313,.46);
       crewPeal(m,e.perfect?731:512,.066,t+.241,.417,1.47);
       break;
    default:return false;
 }
 return true;
}
