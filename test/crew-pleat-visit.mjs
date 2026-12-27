/* Fixed-step play helpers. Tests accept or decline the resident's
   actual invitation and operate the same input queue as a player. */
export function harbour(C,config={}){
 const {actor=0,raw={},shape=0,level=1}=config;
 const book=C.crewReadRecord({level,front:actor%4,hand:actor<4?0:15,
    port:{visited:true,lead:actor%4},pleat:{shape},...raw});
 const q=C.crewPleatExpress(C.crewAirArrival(book)),K=C.CREW_KEY;
 const tick=(input={})=>C.crewSeriesStep(q,input);
 const wait=(n,tap=0)=>{for(let j=0;j<n;j++)tick({tap:j?0:tap});};
 const a=()=>C.crewLead(q);
 const ward=i=>q.field.pleat.wards[i];
 const meet=(i,begin=true)=>{
    const b=ward(i);
    C.crewPleatPlace(q,b,b.r-8.51);
    wait(20,K.use);
    if(q.pleat.active?.mode!=='letter')throw Error('No invitation on quay '+i);
    if(begin)tick({tap:K.use});
    return q.pleat.active;
 };
 for(let i=0;i<4000&&!q.pleat?.arrived;i++)tick();
 if(!q.pleat?.arrived)throw Error('Compass not reached');
 return {q,K,tick,wait,a,ward,meet,book};
}

export function playGarden(C,run,help='',sample=()=>{}){
 const {K,tick,meet,a}=run;
 const m=meet(2);
 let gaveHelp=false;
 for(let j=0;j<9109&&m.mode!=='won';j++){
    if(j%13===0)sample(m);
    if(m.mode==='listen'){tick();continue;}
    let id=m.tune[m.head];
    const aid=help&&!gaveHelp&&m.round===1;
    if(aid&&help==='error')id=(id+1)%4;
    const note=m.notes[id],p=a();
    const dx=p.x-note.x,dy=note.z-p.z,dist=Math.hypot(dx,dy)||1;
    tick({x:dx/dist,y:dy/dist,tap:aid&&help==='again'?K.use:0,yaw:Math.sin(j/17)*3});
    if(aid&&(m.errors||m.remind))gaveHelp=true;
 }
 return m;
}
export function playHands(C,run,{order=[0,1,2],quick=false,slip=false,sample=()=>{}}={}){
 const {K,tick,ward,a}=run;
 const m=run.q.pleat.active||run.meet(3),b=ward(3);
 for(let j=0;j<6303&&m.mode!=='won';j++){
    const idx=m.friends.length;
    const goal=m.round?order[idx]:idx;
    const dest=C.crewPleatLocal(b,C.crewHourPlace(b,m.marks[goal]));
    const point=C.crewPleatLocal(b,a());
    const dx=dest.s-point.s,dy=dest.r-point.r,dist=Math.hypot(dx,dy);
    const walk=dist>.617&&m.mode==='play';
    const tap=quick&&m.stand===goal&&idx<m.marks.length-1&&m.mode==='play'?K.use:0;
    if(slip&&m.round&&!m.corrections&&m.friends.length)
       tick({y:-1});
    else tick({x:walk?dx/dist:0,y:walk?dy/dist:0,tap,yaw:j*.41});
    sample(m,j);
 }
 return m;
}

export const wharfInput=(C,K,q,j,style='club')=>{
 const m=q.pleat.active,b=q.field.pleat.wards[1],a=C.crewLead(q);
 const targets=q.foes.filter(o=>o.hp>0).sort((l,r)=>C.crewGap(a,l)-C.crewGap(a,r));
 const o=C.crewFind(q,q.focus)||targets[0];
 const yaw=o?C.crewYaw(a,o):a.yaw;
 const d=o?C.crewGap(a,o):0;
 const ready=m.cut&&q.t>=m.cut.taut+16;
 const signal=ready&&!['still','fight'].includes(style)?K.use:0;
 if(style==='still')return {};
 if(style==='pull')return {tap:signal,yaw};
 const hero=style==='all';
 let tap=hero&&!(j%237)?K.next:hero&&!(j%343)?K.handoff:
   j%39===5?(!a.skill?K.skill:a.energy>=100?K.burst:0):
   hero&&j%107===31?K.heavy:0;
 if(hero&&j%269===119)tap=K.ride;
 const melee=!C.crewRanged(a);
 return {tap:tap|signal,yaw,y:d>(melee?1.58:6.4)?1:0,held:K.cut};
};
export function saveWharf(C,run,{style='club',skip=false,sample=()=>{}}={}){
 const {q,tick,K}=run;
 const m=q.pleat.active||run.meet(1);
 let j=0;
 while(j<13682&&(m.mode==='play'||m.mode==='haul')){
    let film=0;
    while(m.mode==='haul'&&film<400){
       sample(m,j,++film);
       tick({tap:skip&&film===23?K.use:0});
    }
    if(m.mode==='haul')throw Error('No control after the landing');
    sample(m,j,0);
    tick(wharfInput(C,K,q,j++,style));
 }
 return m;
}

export function meetLumi(C,{actor=0,level=1,cinema=false,pearls=15,shape=8,call=0}={}){
 const r=harbour(C,{actor,level,raw:{pleat:{lit:15,pearls,shape},cinema}});
 const {q,K,wait,tick}=r;
 tick({tap:K.use});
 if(call)return r;
 if(cinema)wait(C.CREW_LUMI_SHOW.call+8);
 wait(27);tick({tap:K.use});
 if(q.pleat.active?.mode!=='play')throw Error('The clasp challenge did not start');
 return {...r,m:q.pleat.active};
}
export function rescueInput(C,q,j,style='mix'){
 const K=C.CREW_KEY;
 const a=C.crewLead(q),m=q.pleat.active,s=m.spring;
 if(style==='still')return {};
 const cutAir=(goal=82)=>({tap:s?(q.t-s.at>=goal&&!s.dash?K.use:0):q.t%7===0?K.use:0});
 if(style==='gold'||style==='early')return cutAir(style==='gold'?82:30);
 const o=C.crewLumiMark(q,a),yaw=o?C.crewYaw(a,o):a.yaw,d=o?C.crewGap(a,o):0;
 const aerial=style==='air',all=style==='all',mix=style==='mix'||aerial||all;
 if(mix&&s){
    if(aerial)return {tap:q.t-s.at===59?K.cut:0};
    return cutAir();
 }
 if(mix&&o&&C.crewLumiKey(q,m)?.key==='lift')return {tap:K.use};
 let tap=all&&j%268===5?K.next:all&&j%663===20?K.handoff:all&&j%547===118?K.ride:
    j%45===9?(!a.skill?K.skill:a.energy>=100?K.burst:0):0;
 if(aerial)tap=0;
 return {tap,yaw,y:d>(C.crewRanged(a)?5.742:1.628)?1:0,held:o&&(!aerial||a.ground)?K.cut:0};
}
export function rescue(C,run,style='mix',sample=()=>{}){
 const {q,tick}=run,m=q.pleat.active;
 for(let j=0;j<24000&&m.mode==='play';j++){
    tick(rescueInput(C,q,j,style));sample(m,j);
 }
 return m;
}
