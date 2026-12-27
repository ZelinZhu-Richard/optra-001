/* Three entry points into one recorded performance. Counters are
   measured from the exact handoff tick. An earlier hit is never a
   player's point. Returning to the photograph does not rewind a save. */
const CREW_MOMENTS=[
 {title:'Split second',at:220,span:132,angle:1.408,tilt:.337,lens:2,zoom:.87,
    goal:'Catch the hand',hint:'Open the parasol as the red hand reaches your boots.'},
 {title:'Chain reaction',at:1002,span:600,angle:.772,tilt:.451,lens:0,zoom:1.17,
    goal:'30 hits and a switch',hint:'Start Sen’s burst. Switch to Miri and strike before the winds fade.'},
 {title:'Last strike',at:3213,span:666,angle:1.623,tilt:.373,lens:0,zoom:.994,
    goal:'Defeat Harrow',hint:'Iro’s lantern is ready. Pin the wire, close the storm and keep attacking.'}
];
// [tick, held buttons, tapped buttons, forward stick]. Yaw tracks
// the nearest opponent. The camera in a replay is completely free.
const CREW_MOMENT_ROLL=[
 [0,1,4,1],[1,1,0,1],[46,1,8,1],[47,1,0,1],[157,0,0,0],[232,0,2,0],[233,2,0,1],
 [326,0,0,1],[327,1,0,1],[339,1,0,0],[401,1,512,0],[402,1,0,0],[417,1,0,1],[611,0,0,0],
 [764,1,0,1],[952,1,4,1],[953,1,0,1],[1022,1,8,1],[1023,1,0,1],[1173,1,0,0],
 [1184,1,1024,0],[1185,1,0,0],[1208,1,0,1],[1230,1,4,1],[1231,1,0,1],[1237,1,0,0],
 [1288,1,8,0],[1289,1,0,0],[1454,1,2048,0],[1455,1,0,0],[1468,0,0,0],[1626,1,0,1],
 [1674,1,4,1],[1675,1,0,1],[1759,1,8,1],[1760,1,0,1],[1936,1,2097152,1],[1937,1,0,1],
 [1942,1,0,0],[1980,1,4,0],[1981,1,0,0],[2035,1,8,0],[2036,1,0,0],[2083,0,0,0],
 [2162,0,2,0],[2188,2,0,0],[2274,0,0,0],[2275,0,2,0],[2311,1,0,0],[2335,1,512,0],
 [2336,1,0,0],[2345,1,0,1],[2374,1,4,1],[2375,1,0,1],[2414,1,0,0],[2427,1,0,1],
 [2431,1,8,1],[2432,1,0,1],[2585,1,1024,1],[2586,1,0,1],[2596,1,0,0],[2622,1,4,0],
 [2623,1,0,0],[2669,1,8,0],[2670,1,0,0],[2850,1,2048,0],[2851,1,0,0],[2890,1,4,0],
 [2891,1,0,0],[2975,1,2097152,0],[2976,1,0,0],[3082,1,2,0],[3083,2,0,0],[3141,2,0,1],
 [3170,0,0,1],[3171,1,0,1],[3187,1,0,0],[3249,1,4,0],[3250,1,0,0],[3294,0,0,0],
 [3375,0,2,0],[3376,2,0,1],[3380,2,0,0],[3470,0,0,0],[3471,1,0,0],[3531,1,8,0],[3532,1,0,0]
];
function crewMomentBegin(){
 const q=crewVigilBegin(crewReadRecord(),1,1);
 q.vigil.practice=true;
 if(!crewWatchRecord(q))return null;
 return {q,i:0};
}
function crewMomentStep(job,count){
 const {q}=job,roll=CREW_MOMENT_ROLL;
 while(count-->0&&!q.outcome&&q.real<4210){
    if(roll[job.i+1]?.[0]===q.real)job.i++;
    const [,held,tap,y]=roll[job.i],a=crewLead(q);
    let aim,dist=Infinity;
    for(const o of q.foes)if(!o.gone&&o.hp){
       const gap=crewGap(o,a);
       if(gap<dist){dist=gap;aim=o;}
    }
    crewSeriesStep(q,{y,tap,held,yaw:aim?crewYaw(a,aim):undefined});
 }
 if(!q.watchTape)return -1;
 if(q.outcome==='won'&&q.real>CREW_MOMENTS[2].at)return 1;
 return !q.outcome&&q.real<4210?0:-1;
}
function crewMomentFork(q,index){
 const m=CREW_MOMENTS[index];
 if(!m)return null;
 const r=crewAfterRace(q,m.at);
 if(!r)return null;
 r.drill={index,start:r.q.real,deadline:m.at+m.span,turn:r.q.vigil.turn,hits:r.q.stats.hits,
    swaps:r.q.stats.switches,complete:false,over:false};
 return r;
}
function crewMomentJudge(r){
 const {q,drill:j}=r;
 if(j.over)return true;
 const met=j.index===0?q.vigil.turn>j.turn:j.index===1?q.stats.hits-j.hits>=30&&q.stats.switches>j.swaps:q.outcome==='won';
 j.complete=!!met&&q.real<=j.deadline;
 j.over=!!(j.complete||q.outcome||q.real>=j.deadline);
 return j.over;
}
