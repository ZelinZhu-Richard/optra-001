/* The Salt Garden. Bloom order is stable across retries. Only a
   grounded foot can play a petal, so a jump may cross a wrong one.
   Any order is readable by direction, shape and sound. */
const CREW_PLEAT_BLOOMS=[
 {dir:'Up',symbol:'↑',n:4,ink:0x0c938d,tint:0x8cfff1,freq:369.994},
 {dir:'Right',symbol:'→',n:6,ink:0xf06838,tint:0xffb14f,freq:493.883},
 {dir:'Down',symbol:'↓',n:8,ink:0x6f63ce,tint:0xcbbeff,freq:554.365},
 {dir:'Left',symbol:'←',n:5,ink:0xcb2e64,tint:0xff91b1,freq:440}
];
const CREW_PLEAT_TUNES=[[0,1,3],[2,0,3,1],[1,2,3,0,2]];
function crewPleatSong(q,m,b){
 const center=b.r-8.369;
 const notes=CREW_PLEAT_BLOOMS.map((v,i)=>{
    const a=i*Math.PI*.5;
    return {...v,...crewPleatPoint(b,center+4.387*Math.cos(a),4.584*Math.sin(a),.064),i,last:-1e5};
 });
 Object.assign(m,{notes,round:0,errors:0,remind:0,center:crewPleatPoint(b,center),yaw:Math.atan2(-b.dx,-b.dz)});
 crewPleatPlayBack(q,m,b);
}
function crewPleatPlayBack(q,m,b,repeat=false){
 crewPleatMode(q,m,'listen');
 m.tune=CREW_PLEAT_TUNES[m.round];m.head=0;m.played=-1;m.pad=-1;
 m.every=[96,80,68][m.round]+(q.level===0?17:0);
 m.delay=repeat?109:m.round?89:66;
 m.report=repeat;
 crewPleatPlace(q,b,b.r-8.369);
}
function crewPleatChime(q,m,index,show){
 const note=m.notes[index];
 note.last=q.t;
 m.played=index;
 crewEvent(q,'gardenNote',note,{i:index,round:m.round,show});
}
function crewPleatListen(q,m,skip){
 const age=q.t-m.since;
 const t=age-m.delay;
 if(t>=0&&t<m.tune.length*m.every&&!(t%m.every)){
    const n=t/m.every;
    crewPleatChime(q,m,m.tune[n],true);
 }
 if(t>=m.tune.length*m.every||skip&&age>31){
    crewPleatMode(q,m,'play');
    m.played=m.pad=-1;
    for(const note of m.notes)note.last=-1e5;
    crewEvent(q,'gardenStep',crewLead(q),{i:m.round});
 }
}
function crewPleatSongTick(q,m,b,a){
 const far=crewGap(a,m.center);
 if(a.swim||far>12.761){
    crewPleatPlace(q,b,b.r-8.369);m.pad=-1;return;
 }
 let i=-1;
 if(a.ground&&!a.travel&&!a.climb&&Math.abs(a.y-CREW_PLEAT.y)<.27){
    for(const note of m.notes)if(crewGap(a,note)<(m.pad===note.i?1.947:1.661)){i=note.i;break;}
 }
 if(i===m.pad)return;
 m.pad=i;
 if(i<0)return;
 if(i!==m.tune[m.head]){
    m.errors++;
    crewEvent(q,'gardenHush',a,{i:m.tune[m.head]});
    crewPleatPlayBack(q,m,b,true);
    return;
 }
 crewPleatChime(q,m,i,false);
 if(++m.head<m.tune.length)return;
 if(++m.round===CREW_PLEAT_TUNES.length){
    crewPleatWin(q,m,!m.errors&&!m.remind);
 }else{
    crewEvent(q,'gardenLeaf',a,{i:m.round});
    crewPleatPlayBack(q,m,b);
 }
}
function crewPleatTaskKey(q,m){
 if(m.i===2)return {key:'listen',label:'Hear it again'};
 if(m.i===3)return crewPleatHandKey(q,m)??null;
 if(m.i===4)return crewLumiKey(q,m);
}
function crewPleatTaskUse(q,m,key){
 if(key==='tug')crewWharfStop(q,m,'pull');
 else if(key==='listen'){
    m.remind++;
    crewPleatPlayBack(q,m,q.field.pleat.wards[m.i]);
 }
 else if(m.i===3)crewPleatHandUse(q,m,key);
 else if(m.i===4)crewLumiUse(q,m,key);
}
