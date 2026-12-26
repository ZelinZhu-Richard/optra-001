/* Each household is one subtly different voice of the island's seeded punched-paper tune. */
function paperVoice(voice,degree,at,length,gain,pan){
 if(!AC||muted||AC.state!=='running')return;
 const start=AC.currentTime+at,env=AC.createGain(),v=AC.createStereoPanner?.();
 if(v){v.pan.value=clamp(pan,-.96,.96);env.connect(v);v.connect(OUT);v.connect(WET);}
 else{env.connect(OUT);env.connect(WET);}
 const hz=scaleFor()(degree);
 const attack=[.31,.02,.029,.6,.085,.002][voice],peak=Math.min(attack,length*.23);
 env.gain.setValueAtTime(.00001,start);
 env.gain.exponentialRampToValueAtTime(gain,start+peak);
 env.gain.linearRampToValueAtTime(gain*.77,start+peak+.032);
 env.gain.exponentialRampToValueAtTime(.00001,start+length);
 const parts=[
   [[1,1],[2,.11],[3,.042]], // reed
   [[1,1],[2.009,.26],[4.017,.04]], // glass
   [[1,1],[3.997,.18]], // drops
   [[.5,.83],[.502,.52],[1,.15],[1.502,.063]], // bowed bass
   [[1,.75],[1.005,.23],[2,.16],[3,.075]], // sails
   [[1,.9],[2,.48],[4.076,.075]] // struck brass
 ][voice];
 for(const [ratio,w] of parts){
  const o=AC.createOscillator(),a=AC.createGain();
  o.frequency.value=hz*ratio;
  if(voice===2)o.frequency.setValueAtTime(hz*ratio*1.08,start).exponentialRampToValueAtTime(hz*ratio,start+.06);
  a.gain.value=w;o.connect(a);a.connect(env);o.start(start);o.stop(start+length+.05);
 }
}
function answerVoice(m){
 const n=MAIL.indexOf(m);
 [0,3,5,6,8].forEach((d,i)=>paperVoice(n,d,.37+i*.235,2.38,.073,n/8-.35));
}
function ensemble(full=false){
 if(!AC||muted)return;
 const beat=full?.47:.58;
 const voices=MAIL.flatMap((m,i)=>completed(m.id)?[i]:[]);
 const line=tuneLine();
 for(const v of voices){
  const rhythm=[[0,3.5,7],[.5,4,5.5],[1,2,4.5,6],[0,4],[1.5,5],[0,7.5]][v];
  for(let k=0;k<(full?4:1);k++){
   const bass=[0,-2,-1,0][k];
   rhythm.forEach((offset,i)=>{
    const d=v===3?bass:([0,5,5,0,0,5][v]+[0,2,3,5][(i+k+v)%4]+bass);
    paperVoice(v,d,(offset+k*8)*beat,[2.44,2.09,.87,4.1,2.85,2.61][v],(full?.047:.026)*(v===3?1.6:1),.28*Math.sin(2.7*v));
   });
  }
 }
 if(full){
  for(let i=0;i<27;i++){const d=line[i%14];if(d!==null&&i%3!==2)paperVoice(0,d,(i+2)*beat,1.73,.044,0);}
  for(let i=0;i<6;i++)paperVoice(i,[0,5,8,0,3,10][i],beat*31+.128*i,4,.053,i%2?.3:-.3);
 }
}
let nearT=0;
function whispers(dt){
 if(trip.trial>=0||muted||!AC)return;
 nearT-=dt;if(nearT>0)return;
 const targets=MAIL.filter(m=>!completed(m.id)).map(m=>inBag(m.id)&&isAdventure()?m:postBoxFor(m.id)).filter(q=>!STAT.found.includes(q.id)||isAdventure());
 const q=targets.sort((a,b)=>distanceTo(a,P)-distanceTo(b,P))[0];
 const d=q?distanceTo(P,q):Infinity;
 nearT=1;
 if(d>39)return;
 const x=(q.x-P.x)*Math.cos(CAM.yaw)-(q.z-P.z)*Math.sin(CAM.yaw);
 nearT=2.15+2*d/39;
 const n=MAIL.indexOf(mailFor(q.id));
 for(const k of [0,1])paperVoice(n,6+n%4+2*k,k*.22,1.75,.058*(1-ss(6,41,d)),x/Math.max(3,d));
}
function silenceWeather(){for(const name of Object.keys(LOOP))setLoop(name,0);}

