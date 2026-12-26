/* Wind sight for the chase. A short beam search on the simulation
   clock. Each branch is a real held input. Keep different positions,
   including paths that forego the gold star for a wider opening. */
const sightSteers=[[0,0],[1,0],[-1,0],[0,1],[0,-1],
 [1,1],[1,-1],[-1,1],[-1,-1]].map(([x,y])=>{
    const m=Math.max(1,Math.hypot(x,y));return {x:x/m,y:y/m};
 });
const sightStride=24;
function sightWeather(q){
 let until=q.t;
 const fronts=q.incoming.filter(e=>!e.touched&&!e.clear&&e.at>=q.t-frontWidth);
 const star=q.stars.find(a=>a.at+.274>q.t);
 for(const f of fronts)until=Math.max(until,f.at+frontWidth+.085);
 if(star)until=Math.max(until,star.at+.29);
 const layers=[];
 let t=q.t,slow=q.slow;
 // Paused hit frames do not change any positions.
 for(let layer=0;t<until&&layer<18;layer++){
    const row={t,samples:[],last:0};
    for(let i=0;i<sightStride;i++){
       const dt=THREAD_DT*(slow>0?.41:1);
       t+=dt;slow=Math.max(0,slow-THREAD_DT);
       const at=fronts.filter(a=>Math.abs(t-a.at)<=frontWidth);
       const gold=star&&star.at-t<.184&&star.at-t>-.289;
       row.samples.push({dt,t,at:at.length?at:null,gold});
    }
    row.last=t;
    layers.push(row);
 }
 return {fronts,star,layers};
}
function sightFlight(p){
 return {x:p.x,y:p.y,vx:p.vx,vy:p.vy,roll:p.roll,rollX:p.rollX,rollY:p.rollY,
   guard:p.guard,grace:p.grace};
}
function sightSearch(q,width=10){
 const {layers,fronts,star}=sightWeather(q);
 const root={p:sightFlight(q.p),cost:0,gold:false,first:null,prev:null,t:q.t,dist:32,depth:0};
 if(!layers.length)return {steer:null,route:[],safe:true,star:false,clear:32,count:0,duration:0};
 let active=[root],count=0;
 for(let d=0;d<layers.length;d++){
    const row=layers[d],options=[],t=row.last;
    for(const old of active)for(const steer of sightSteers){
       const p=sightFlight(old.p);
       let clear=5,gold=old.gold;
       for(const {dt,t,at,gold:nearStar} of row.samples){
          jetStep(p,steer.x,steer.y,dt);
          if(at&&!p.guard)for(const e of at){
             const margin=frontDistance(e,p.x,p.y,t)-STORM_RADIUS;
             if(margin<clear)clear=margin;
          }
          if(nearStar&&!gold&&(p.x-star.x)**2+(p.y-star.y)**2<star.w**2)gold=true;
       }
       count++;
       const dist=Math.min(clear,old.dist);
       // A collision dominates all rewards. Avoid holding the same
       // direction against a boundary unless it really is the best gap.
       const stalled=Math.abs(p.x)>13.16||Math.abs(p.y)>7.14;
       const cost=old.cost+(clear<0?850-35*clear:0)+Math.max(0,1.36-clear)**2*.72+
          (stalled?.34:0)+(steer===old.steer?0:.04)+(steer===sightSteers[0]?0:.052);
       let grade=cost+.015*(Math.abs(p.x)*.56+Math.abs(p.y));
       for(const e of fronts){
          const dt=e.at-t;
          if(dt<=0)continue;
          const margin=frontDistance(e,p.x,p.y,e.at)-STORM_RADIUS;
          grade+=Math.max(0,1.64-margin)*2.62/(1+dt*dt*5.9);
       }
       if(gold)grade-=12;
       else if(star&&t<star.at+.289){
          const length=Math.hypot(p.x-star.x,p.y-star.y);
          grade+=length*(t>star.at-.35?.814:.389);
       }
       options.push({p,prev:old,first:old.first||steer,steer,t,dist,grade,gold,cost,depth:d+1});
    }
    options.sort((a,b)=>a.grade-b.grade);
    const next=[];
    for(const mark of options){
       const x=mark.p.x,y=mark.p.y;
       if(next.some(a=>(x-a.p.x)**2+(y-a.p.y)**2<1.264))continue;
       next.push(mark);if(next.length>=width)break;
    }
    active=next;
 }
 const best=active[0],route=[];
 for(let e=best;e.prev;e=e.prev)route.push({x:e.p.x,y:e.p.y,t:e.t,h:e.steer});
 return {steer:best.first,route:route.reverse(),safe:best.dist>=0,star:best.gold,
    clear:best.dist,count,duration:best.t-q.t};
}
