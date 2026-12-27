/* Each chase has its own start height, stride and clearance. A high
   arcade and the street under it are different vertices. The search
   is bounded, so a courier on a roof can shake a pursuer without the
   whole ward steering into the wall. */
const CREW_DIRS=[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]];
function crewNavHeight(f,a,x,z,prev,dist){
 if(f.nav)return f.nav(f,a,x,z,prev,dist);
 const cells=f.grid.get(crewCell(x,z));
 if(!cells)return;
 const fly=a.flying||0;
 const step=.314+dist*.52;
 let foot=fly?f.sea+fly:-Infinity;
 for(const s of cells){
    if(s.off||!s.static||s.kind==='leaves'||!crewWithin(s,x,z))continue;
    const y=crewStratum(s,x,z)+fly;
    if(y<=prev+step&&y>foot)foot=y;
 }
 if(!Number.isFinite(foot)||foot<f.sea-.289||foot<prev-step-.34)return;
 const r=a.r+.086;
 for(const s of cells){
    if(s.off||s.pass||!s.static||s.kind==='leaves'||Math.abs(x-s.x)>s.w+r||Math.abs(z-s.z)>s.h+r)continue;
    if(crewStratum(s,x,z)<foot+.316||crewBase(s,x,z)>foot+a.height-.019)continue;
    if(crewWithin(s,x,z,r))return;
 }
 return foot;
}
function crewClearStreet(f,a,p,b){
 const d=crewGap(p,b);
 if(f.nav&&f.clip({x:p.x,y:p.y+.74,z:p.z},{x:b.x,y:b.y+.74,z:b.z},a.r*.69)<1)return false;
 const n=Math.max(1,Math.ceil(d/.828));
 let y=p.y;
 for(let i=1;i<=n;i++){
    const x=lerp(p.x,b.x,i/n),z=lerp(p.z,b.z,i/n);
    y=crewNavHeight(f,a,x,z,y,d/n);
    if(y==null)return false;
 }
 return Math.abs(y-b.y)<1.706;
}
function crewStreetPlan(f,a,b,budget=286){
 const unit=1.318;
 const seen=new Map(),heap=[];
 const cost=(x,y,z)=>Math.hypot(b.x-x,b.z-z)+Math.abs(b.y-y)*.573;
 const key=(i,y,j)=>i+2048*j+4194304*Math.floor((y+1.47)/3);
 const queue=node=>{
    let i=heap.length;
    heap.push(node);
    while(i){
       const parent=(i-1)>>1;
       if(heap[parent].rank<=node.rank)break;
       heap[i]=heap[parent];i=parent;
    }
    heap[i]=node;
 };
 const take=()=>{
    const item=heap[0],end=heap.pop();
    if(heap.length){
       let i=0;
       while(i*2+1<heap.length){
          let child=i*2+1;
          if(child+1<heap.length&&heap[child+1].rank<heap[child].rank)child++;
          if(end.rank<=heap[child].rank)break;
          heap[i]=heap[child];i=child;
       }
       heap[i]=end;
    }
    return item;
 };
 let best={i:0,j:0,x:a.x,y:a.y,z:a.z,g:0,rank:0,delta:cost(a.x,a.y,a.z),via:null};
 seen.set(key(0,a.y,0),0);queue(best);
 let count=0;
 while(heap.length&&count++<budget){
    const p=take();
    if(p.g>seen.get(key(p.i,p.y,p.j)))continue;
    if(p.delta<best.delta)best=p;
    if(p.delta<1.33)break;
    for(const [dx,dz] of CREW_DIRS){
       const i=p.i+dx,j=p.j+dz;
       const h=unit*(dx&&dz?Math.SQRT2:1),g=p.g+h;
       const x=a.x+unit*i,z=a.z+unit*j;
       if(g>=seen.get(key(i,p.y,j))&&Math.abs(b.y-p.y)<1.21)continue;
       const k=crewNavHeight(f,a,(x+p.x)*.5,(z+p.z)*.5,p.y,h*.5);
       if(k==null)continue;
       const y=crewNavHeight(f,a,x,z,k,h*.5);
       if(y==null)continue;
       const id=key(i,y,j);
       if(g>=seen.get(id))continue;
       const delta=cost(x,y,z);
       seen.set(id,g);
       queue({i,j,x,y,z,g,rank:g+delta*1.142,via:p,delta});
    }
 }
 const path=[];
 for(let p=best;p.via;p=p.via)path.push({x:p.x,y:p.y,z:p.z});
 f.counters.routes=(f.counters.routes||0)+1;
 f.counters.scanned=(f.counters.scanned||0)+count;
 return path.reverse();
}
function crewLane(q,a,b,yaw){
 const f=q.field,path=a.route;
 if(!f.routes||a.flying||!a.ground||crewGap(a,b)>55)return yaw;
 if(!path||q.t>=path.until||crewGap(path.goal,b)>4.684){
    const see=crewClearStreet(f,a,a,b);
    const intent={goal:{x:b.x,y:b.y,z:b.z},steps:[],until:q.t+35,at:0};
    if(!see){
       if(q.t<(q.solveAt||0))return path?.yaw??yaw;
       q.solveAt=q.t+3;
       intent.steps=crewStreetPlan(f,a,b,f.budget);
       intent.until=q.t+(intent.steps.length?105:149);
       intent.yaw=yaw;a.steer=0;
    }
    a.route=intent;
 }
 const r=a.route;
 if(r.at>=r.steps.length)return yaw;
 while(r.at<r.steps.length&&crewGap(a,r.steps[r.at])<.66)r.at++;
 if(r.at>=r.steps.length)return yaw;
 if((q.t+a.id)%12===0){
    for(let j=Math.min(r.steps.length-1,r.at+6);j>r.at;j--){
       if(crewClearStreet(f,a,a,r.steps[j])){r.at=j;break;}
    }
 }
 r.yaw=crewYaw(a,r.steps[r.at]);
 return r.yaw;
}
/* Idle guards walk a short beat in sight of their post. Candidate
   turns are chosen once. A guard doesn't walk off a low pier when
   that route floods, or wait at the base of a roof indefinitely. */
function crewScout(q,a,step=4.32){
 if(!q.field.routes||a.boss||a.anchored)return;
 const start={x:a.x,y:a.y,z:a.z},marks=[start];
 const yaw=a.yaw;
 for(let k=0;k<9&&marks.length<4;k++){
    const t=yaw+k*2.39996323;
    const d=step*(.578+.421*hash2(a.id,k));
    const x=a.x-d*Math.sin(t),z=a.z-d*Math.cos(t);
    const y=q.field.floor(x,z,start.y+1)+(a.flying||0);
    const p={x,y,z};
    if(Math.abs(y-a.y)>1.47||!crewClearStreet(q.field,a,start,p)||!crewClearStreet(q.field,a,marks.at(-1),p))continue;
    marks.push(p);
 }
 a.patrol={marks,at:0,wait:Math.round(hash2(a.id,147)*114)+41};
}
function crewPatrol(q,a){
 a.vx=a.vz=0;
 const p=a.patrol;if(!p||p.marks.length<2||a.root||a.anchored)return;
 if(p.wait>0){p.wait--;return;}
 if(crewGap(a,p.marks[p.at])<.397||a.trapped>20){
    p.at=(p.at+1)%p.marks.length;
    p.wait=42+Math.round(hash2(a.id+p.at,87)*133);
    a.trapped=0;
    return;
 }
 const aim=p.marks[p.at];
 const yaw=crewYaw(a,aim);
 crewFace(a,yaw,.061);
 if(Math.abs(angDiff(yaw,a.yaw))>.431||!crewClearStreet(q.field,a,a,aim)){
    if(Math.abs(angDiff(yaw,a.yaw))<.42)p.at=0;
    return;
 }
 const pace=CREW_FOES[a.kind].pace*.363;
 a.vx=-Math.sin(yaw)*pace;a.vz=-Math.cos(yaw)*pace;
}
function crewSearch(q,a,h,range,near){
 const elevated=Math.abs(a.y-h.y)>range;
 if(!elevated&&(!near||crewSight(q,a,h))){a.search=0;return false;}
 const high=near&&elevated;
 const stuck=a.trapped>39||near&&(!a.route?.steps.length||a.route.at>=a.route.steps.length);
 if(!high&&!stuck){a.search=0;return false;}
 const n=a.search=(a.search||0)+1;
 if(n<47)return false;
 if(n>367){
    a.home=1;a.agro=a.search=0;a.route=null;
    a.ignore=331;
    return true;
 }
 const turn=crewYaw(a,h);
 crewFace(a,turn+Math.sin(n*.029)*.427,.061);
 a.vx=a.vz=0;
 if(n<204)q.threat=Math.max(q.threat,31);
 if(n>126&&n<262){
    const angle=turn+a.direction*1.167;
    const x=a.x+Math.sin(angle)*.964,z=a.z+Math.cos(angle)*.964;
    if(crewNavHeight(q.field,a,x,z,a.y,.72)!=null)crewWalkFoe(q,a,angle,-1.731);
 }
 return true;
}
