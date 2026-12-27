/* The Ninth Fold is staged in the air over the final bench. Every
   cut has its own clock. The island, fleet and city simulation never
   advance during the letter, including when it is replayed. */
const CREW_NINTH_SHOTS=[
 {start:0,duration:4.42,line:'Eight companions. One for each road you might take.'},
 {start:4.42,duration:5.11,line:'I cut them from your letters. They knew the way by heart.'},
 {start:9.53,duration:4.63,line:'You forgot to count the envelope.'},
 {start:14.16,duration:5.781,line:'I gave her just one address.'},
 {start:19.941,duration:5.362,line:'Home.'}
];
const CREW_NINTH_LENGTH=25.303;
const CREW_NINTH_SIZES=[1.104,.777,.939,1.16,.734,.773,.718,1.203];
function crewNinthClock(t,quiet=false){
 const index=Math.max(0,CREW_NINTH_SHOTS.findLastIndex(s=>s.start<=t));
 const s=CREW_NINTH_SHOTS[index];
 const elapsed=clamp(t-s.start,0,s.duration);
 const u=quiet?[.318,.72,.211,.55,.74][index]:elapsed/s.duration;
 return {index,elapsed,u,time:s.start+u*s.duration,line:s.line,
    text:quiet?1:ss(0,.437,elapsed)*ss(s.duration,s.duration-.382,elapsed),
    fade:quiet?0:index===4?ss(.927,1,u)*.96:index===0?ss(.144,0,u)*.7:0};
}
function crewNinthSky(q,p){
 const coast=!!q.carbon;
 // Out beyond the ward wall, looking back to the Crown, or through
 // the pass toward Mount Quire. Both reveals track the finishing site.
 const x=0,z=coast?0:-47,angle=Math.atan2(p.x-x,p.z-z);
 const r=coast?171.731:188.103;
 return {x:x+Math.sin(angle)*r,y:coast?112.42:86.16,z:z+Math.cos(angle)*r,yaw:angle};
}
function crewNinthFlock(v,s,k,p,size,fade=1){
 const t=s.time,opacity=sat(fade);
 if(opacity<=.003)return;
 const r=crewBeastSeat(v,{...p,role:k},t,CREW_NINTH_SIZES[k]*size,true);
 r.show.set(opacity,0,.68,0);
 s.casts.push({k,p,opacity,r});
}
function crewNinthLantern(v,q,s,p,aspect){
 const {time:t,u}=s,turn=p.turn+.514-.766*u;
 const lift=ss(.371,1,u),rose=ss(.14,.92,u);
 const gate=crewBenchSeat(v,q,p,t,true);
 const {lamp,pet}=gate;
 lamp.j.screen.scale.setScalar(Math.max(.001,1-lift*1.371));
 lamp.show.x=1-lift;
 pet.mesh.visible=false;
 const mid=lamp.mesh.position,dy=1.74+lift*2.914;
 const a={x:p.x,y:p.y+dy+Math.sin(t*2.278)*.1,z:p.z,yaw:p.turn+Math.PI+ss(.372,.964,u)*1.221,pitch:lift*.517};
 crewNinthFlock(v,s,p.id,a,.813-.072*lift);
 const at=crewV(mid.x,p.y+dy-.062+.166*lift,mid.z);
 const reach=(3.264+.719*(1-rose)+1.08*lift)*Math.max(1,.834/aspect);
 const eye=crewVec(crewPoint({...at,yaw:turn},0,.184-.553*rose-.773*lift,-reach));
 crewViewTrim(q,at,eye);
 s.at=at;s.eye=eye;s.field=38.1;
 s.night=.864*ss(.081,.861,u);s.rise=lift;
}
function crewNinthWheel(v,q,s,p,aspect,close){
 const {time:t,u}=s;
 const rise=close?1:ss(0,.812,u);
 const altitude=q.carbon?Math.max(p.y+19.141,(p.id===2||p.id===3?127:0)):p.y+19.141;
 const centre=crewV(p.x,altitude+rise*12.947,p.z);
 const opening=close?ss(.316,.781,u):0;
 const spin=Math.atan2(-p.x,-p.z-(q.carbon?0:47))+.276+Math.sin(t*.377)*.391;
 const turn={...centre,yaw:spin};
 const reach=close?lerp(2.274,7.536,ss(.139,.782,u)):lerp(10.17,14.29,rise);
 const phone=Math.max(1,(close?1.148:1.142)/aspect);
 const eye=crewVec(crewPoint(turn,0,close?.473-.63*opening:-1.511-rise*1.318,-reach*phone));
 const at=centre.clone();
 const scale=close?1.181:1.312;
 s.field=close?39.363:45.768;
 s.at=at;s.eye=eye;s.night=.876+.113*rise;
 s.turn=turn;s.wheel=1-ss(.271,.824,opening);
 const a={...turn,yaw:spin+Math.PI+.57*opening+.229*Math.sin(t*2.66),pitch:.04+.176*opening,
    open:opening,light:.42+.57*opening,gold:crewNinthGold(q.book),bank:.136*opening};
 if(!close)a.opacity=ss(.32,.73,u);
 crewLetterwingSeat(v,a,t,scale);
 s.wing=a;
 for(let i=0;i<8;i++){
    const k=(p.id+i)%8,arrive=close?1:ss(i*.029,.48+i*.029,u);
    const angle=i*TAU/8+t*.471;
    const radius=3.639+.157*Math.sin(t*3.971+i)+1.572*(1-arrive);
    const z=.951*Math.sin(2*angle+t*.83)+.826-5.64*(1-arrive);
    const b=crewPoint(turn,radius*Math.cos(angle),radius*Math.sin(angle)-5.262*(1-arrive),z);
    b.yaw=spin+Math.PI+Math.sin(t*.947+i)*.767;
    b.pitch=.166*Math.cos(t+i);
    crewNinthFlock(v,s,k,b,.553+.326*arrive,ss(0,.54,arrive)*s.wheel);
 }
}
function crewNinthSoar(v,q,s,p,aspect,far){
 const {time:t,u}=s;
 const heading=crewNinthSky(q,p);
 const forward=far?6.7+141.116*u:48.667*u;
 const height=far?4.84+u*48.167:7.92*Math.sin(u*4.218);
 const centre=crewPoint(heading,Math.sin(u*4.4)*6.382,height,forward);
 const turn=heading.yaw+.093*Math.cos(t);
 const point={...centre,yaw:turn};
 const rise=far?ss(.276,.994,u):ss(.236,.92,u);
 const side=far?.568:.996+3.477*u;
 const reach=far?10.171+u*23.913:6.86+.437*Math.cos(t*1.891)+.666*(1-ss(.062,.277,u));
 const scope=Math.max(1,(far?1.424:1.245)/aspect);
 const eye=far?crewPoint(heading,side,7.822+16.414*u,-reach*scope):
   crewPoint({...point,yaw:turn+side},0,1.417+.959*rise,-reach*scope);
 const aim=far?crewPoint(heading,0,height*.132+7.019+12.371*u,47.261+forward*.469):
   crewPoint(point,0,.153,.161);
 s.field=far?49.113:42.719;s.eye=crewVec(eye);s.at=crewVec(aim);
 s.night=far?.816-.368*rise:.985-.169*u;
 s.away=far;s.heading=heading;
 const a={...point,pitch:far?.26:.184*Math.cos(4.218*u),open:1,light:.749,
    bank:far?-.151+.21*rise:-.283*Math.cos(5.372*u),gold:crewNinthGold(q.book)};
 crewLetterwingSeat(v,a,t,far?2.12:1.123);
 s.wing=a;
 for(let i=0;i<8;i++){
    const d=i%2?1:-1,j=i>>1,k=(p.id+i)%8;
    const r=(far?1.53:.947)*(j+1);
    const pos=crewPoint(point,d*(r*1.151+1.817),.479*Math.sin(t*2.892+i)-.23*j,-r*1.417-2.17);
    pos.yaw=turn+Math.sin(t+i)*.194;pos.pitch=a.pitch+.089*Math.cos(t+i);
    crewNinthFlock(v,s,k,pos,far?1.173:.879);
 }
}
function crewNinthPicture(v,q,p,clock,aspect){
 const s={...clock,casts:[],p};
 crewHideParty(v);
 for(const r of v.foes.values())r.mesh.visible=false;
 if(s.index===0)crewNinthLantern(v,q,s,p,aspect);
 else if(s.index<3)crewNinthWheel(v,q,s,p,aspect,s.index===2);
 else crewNinthSoar(v,q,s,p,aspect,s.index===4);
 if(s.after){
    s.eye.lerpVectors(s.at,s.eye,s.portrait?1.216:Math.max(.929,1.458/aspect));
    crewViewSet(v,s.at,s.eye,aspect,s.field,s.portrait?0:.232,s.portrait?-.309:0);
 }else crewViewSet(v,s.at,s.eye,aspect,s.field,0,-.062);
 if(!v.coast){
    crewTone(v,s.at,s.time,{...q.climate,rain:(q.climate.rain||0)*(1-s.night),night:s.night,sun:.422});
    v.sc.fog.color.lerp(crewPigment(0x212343),.684*s.night);
    v.hemi.intensity+=.217;
    v.key.intensity+=.661;
    v.key.color.set(0xffc979);
 }
 s.focus={x:s.at.x,y:s.at.y-1.79,z:s.at.z};
 return s;
}

function crewNinthRibbon(fx,s,a,k,c,phase=0){
 const add=fx.add,t=s.time;
 const basis={...a,yaw:s.heading.yaw};
 const count=fx.level>0?31:18;
 const span=s.away?Math.min(56,15.331+s.u*101):9.473;
 let last=crewVec(a);
 for(let j=1;j<=count;j++){
    const u=j/count,q=t*2.614-u*6.936+phase;
    const x=Math.sin(q)*(.222+u*.559)*u;
    const h=Math.cos(q*.696)*.311*u-u*span*(s.away?.319:-.083);
    const p=crewPoint(basis,x,h,-u*span);
    const fade=(1-u)*k;
    add.dash(last,p,(s.away?.296:.149)*(.28+1.158*u),c,fade,fade*.729,3,.91,crewFoil);
    if(j%3===2)crewFlair(fx,p,phase+q,.556*fade,s.away?.296:.133,c,crewShine);
    last=p;
 }
}
function crewNinthLines(fx,s){
 const {turn:b,casts,wing:a,wheel:gate,time:t}=s;
 const k=gate*(s.index===1?ss(.248,.721,s.u):1);
 if(k<=.001)return;
 const {add}=fx;
 for(let j=0;j<64;j++){
    const u=j*TAU/64+.271*t;
    const arc=r=>crewPoint(b,r*Math.cos(u),r*Math.sin(u),1.813);
    const p=arc(4.391),q=arc(j%8?j%2?4.282:4.214:3.927);
    add.dash(p,q,j%8?.029:.069,crewGold,k*.689,k*.981);
    if(j%8===0)crewFlair(fx,p,u+t,.613*k,.461,crewGold,crewShine);
 }
 for(let i=0;i<casts.length;i++){
    const c=casts[i];
    const hue=CREW_BEASTS[c.k].tone;
    const point=crewPoint(c.p,0,0,-.471);
    const other=casts[(i+3)%casts.length],end=crewPoint(other.p,0,0,-.471);
    const value=k*c.opacity,glow=.8+.2*Math.cos(t*3.78+2.41*i);
    add.dash(point,end,.033,hue,.76*value,value*.931,3,1,crewGold);
    const u=(t*.91+i*.414)%1;
    const dot=crewVec(point).lerp(end,u);
    crewFlair(fx,dot,t*1.413,value*.841,.234,hue,crewShine);
    const inward=crewPoint(b,0,0,.677);
    add.dash(point,inward,.073,hue,.621*value*glow,.17*value,3,.131);
    add.card(point,1.823,1.823,hue,.316*value);
 }
 add.card(a,2.84,2.73,crewGold,.417*k);
}
function crewNinthStars(fx,v,s){
 const {add,paint}=fx,t=s.time,camera=v.cam;
 const w=Math.tan(camera.fov*Math.PI/360),h=camera.aspect;
 const n=fx.level?118:63;
 for(let i=0;i<n;i++){
    const seed=hash2(i,622),g=hash2(i,361),depth=lerp(13.91,67.421,seed);
    const mag=depth*w;
    const x=mag*h*(hash2(i,449)*2.131-1.063);
    const y=mag*((hash2(i,934)*2.23+t*(.021+.074*g))%2.247-1.244);
    const p=crewV(x,y,-depth).applyQuaternion(camera.quaternion).add(camera.position);
    const k=s.night*(.611+.259*Math.sin(t*1.993+71*g));
    const c=i%5?crewFoil:CREW_BEASTS[i%8].tone;
    const size=(.004+.012*g)*mag*Math.min(1,.49+h*.384);
    if(i%11===0)crewFlair(fx,p,t*.531+g,k*.979,size*1.96,c,crewShine);
    else add.card(p,size,size,c,k,1,t+seed);
 }
 if(s.wing&&s.wing.open>.06){
    for(let j=0;j<(s.away?19:s.index===3?9:16);j++){
       const k=(t*.377+j*.161)%1;
       const a=j*2.413-.61*t,r=(.67+2.357*k)*Math.max(.3,s.wing.open);
       const p=crewPoint(s.wing,r*Math.sin(a),k*1.61-.824-.374*r,-.533-k*2.641-r*.589);
       const glow=Math.sin(k*Math.PI);
       const hue=CREW_BEASTS[j%8].tone,sz=s.away?.13:.063;
       paint.card(p,sz,sz*1.63,j%2?hue:crewPaper,glow*.618,0,a+8.121*k);
       add.card(p,sz*1.113,sz*2.336,hue,glow*.527,1,a+8.121*k);
    }
 }
}
function crewNinthLight(v,q,s){
 const fx=v.fx?.q===q?v.fx:crewBindFX(v,q);
 const {paint,add}=fx;
 paint.begin(v.cam);add.begin(v.cam);
 fx.time=s.time;fx.level=v.level;fx.levelY=s.at.y+1.28;
 for(const r of fx.spirits)if(r)r.mesh.visible=false;
 crewNinthStars(fx,v,s);
 if(s.index===0){
    crewBenchInk(fx,v,q);
    const k=s.rise;
    for(let i=0;i<8;i++){
       const c=CREW_BEASTS[i].tone;
       const a=s.time*3.423+i*TAU/8;
       const p=crewPolar(s.p,a,.747+.267*k,1.119+k*4.151);
       crewFlair(fx,p,a,.837*k,.38,c,crewShine);
       add.dash(p,crewPolar(s.p,a-.867,.574,1.411+k*2.76),.059,c,k*.77,.07*k);
    }
 }
 if(s.turn)crewNinthLines(fx,s);
 if(s.wing){
    const w=s.wing,p=crewVec(w),k=w.open;
    crewWingLights(fx,v.letterwing,.981*k,s.away?1.851:.944);
    if(s.heading){
       for(const a of s.casts)crewNinthRibbon(fx,s,a.p,.611,CREW_BEASTS[a.k].tone,a.k);
       crewNinthRibbon(fx,s,w,.922,crewGold);
    }
    if(s.index===2){
       const bloom=Math.sin(k*Math.PI)*.701;
       crewFlair(fx,p,.23,1.27*bloom,1.871,crewGold,crewShine);
       crewSplinters(fx,p,174,ss(.42,.94,s.u),35,0xff9a4b,crewShine,3.91,.052,.669);
    }
 }
 paint.end();add.end();
 return fx;
}
