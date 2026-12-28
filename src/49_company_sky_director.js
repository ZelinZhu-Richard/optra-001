/* A camera moving with Alba. Express every track in a horizontal
   frame tangent to her path. This keeps the horizon level even when
   the two fighters ride opposite halves of a folding wing. */
function crewSkySample(q){
 const w=q.alba;
 if(w.mode!=='duel')return {tick:q.real};
 const a=crewLead(q),o=w.keeper,p=w.pose,c=p.right.x,s=p.right.z;
 const vx=o.x-a.x,vz=o.z-a.z,y=o.y-a.y;
 const x=c*vx+s*vz,z=c*vz-s*vx,d=Math.hypot(x,z);
 const dx=a.x+vx*.482-p.x,dz=a.z+vz*.482-p.z;
 const ac=crewAlbaUnder(p,a.x,a.z),oc=crewAlbaUnder(p,o.x,o.z);
 const an=crewAlbaNormal(p,ac.i),on=crewAlbaNormal(p,oc.i);
 const slope=n=>(n.x*c+n.z*s)/Math.max(.35,n.y);
 return {tick:q.real,x,y,z,d,slopeA:slope(an),slopeO:slope(on),
    cx:dx*c+dz*s,cz:dz*c-dx*s,cy:a.y-p.y+y*.482+(a.height+o.height)*.287,
    broad:['wheel','ring','pools','shelter','pass'].includes(o.plan?.form)};
}
function crewSkyCost(row,samples){
 let side=0,loss=0,peak=0;
 const close=row.lens===2;
 for(const f of samples){
    const u=(f.tick-row.at)/(row.end-row.at)-.5;
    const angle=row.heading+row.arc*u,nx=Math.sin(angle),nz=Math.cos(angle);
    const hor=nz*f.x-nx*f.z,depth=nx*f.x+nz*f.z;
    const vertical=f.y*Math.cos(row.tilt)+depth*Math.sin(row.tilt);
    const separation=Math.hypot(hor,vertical*.51);
    const slope=Math.max(f.slopeA*nx,f.slopeO*nx);
    // Predict an eclipse, an uphill dolly, or too little space for
    // the rain pattern before picking the whole sequence of angles.
    const occlusion=ss(1.62,.44,separation);
    const off=Math.abs(hor)/Math.max(.01,f.d);
    const rise=ss(row.tilt-.125,row.tilt+.295,slope);
    const long=ss(3.7,9.1,f.d+Math.abs(f.y)*.75);
    const cost=occlusion*4.1+1.6*Math.abs(off-.837)+rise*1.86+
       (close?long*2.161+(f.broad?.712:0):0);
    side+=hor/Math.max(.01,f.d);
    peak=Math.max(peak,cost);loss+=cost;
 }
 row.side=side/Math.max(1,samples.length);
 return loss/Math.max(1,samples.length)+.372*peak;
}
function crewSkyAngles(cut,end,samples,index){
 const {kind,at}=cut,sign=index%2?-1:1;
 const high=samples.filter(s=>s.broad).length>samples.length*.38;
 const finish=kind==='finish',detail=finish||['perfect','tag','seam','burst','conductor'].includes(kind);
 const rows=[];
 for(let i=0;i<16;i++)for(const lens of [0,2]){
    const near=lens===2,heading=i*TAU/16;
    const tilt=near?.142:high?.532:index%3===0?.231:.368;
    const row={at,end,heading,lens,tilt,arc:(near?.245:.468)*sign,zoom:near?.934:1,
       drift:finish?.182:sign*(near?.074:.146)};
    row.cost=crewSkyCost(row,samples)+(near?(detail?-.692:.591):0);
    rows.push(row);
 }
 // True aerials read the fan of spokes and the holes between them.
 rows.push({at,end,lens:1,heading:.231*sign,arc:sign*.193,tilt:1.292,zoom:1,
    drift:.201,side:0,cost:finish?20:high?.349:4.721});
 return rows;
}

// Aim a fraction of a second ahead at a dash. Filter along Alba's
// motion, not in world axes. A seek to this cut gives the same lens
// and aim as uninterrupted play at any frame rate.
function crewSkyTrack(samples){
 return samples.map((f,i)=>{
    let total=0,x=0,y=0,z=0,span=0;
    for(let j=Math.max(0,i-4);j<=Math.min(samples.length-1,i+5);j++){
       const s=samples[j],weight=Math.exp(-.209*(j-i-.42)**2);
       total+=weight;x+=s.cx*weight;y+=s.cy*weight;z+=s.cz*weight;
       span=Math.max(span,(s.d+.55*Math.abs(s.y))*(1-.034*Math.abs(j-i)));
    }
    return {t:f.tick,x:x/total,y:y/total,z:z/total,span};
 });
}
function crewSkyPlan(b){
 const plan=[],samples=b.pages.flatMap(p=>p.track);
 for(let i=0;i<b.scenes.length;i++){
    const scene=b.scenes[i],start=Math.max(b.start,scene.t);
    const end=b.scenes[i+1]?.t??b.end;
    if(end<=start)continue;
    const kind=scene.mode;
    if(kind!=='duel'){
       plan.push({at:start,end,story:kind});continue;
    }
    const marks=b.marks.filter(e=>e.t>=start&&e.t<end);
    const track=samples.filter(s=>s.tick>=start&&s.tick<end&&s.d!=null);
    const cuts=crewShotList({start,end,marks});
    const keyframes=crewSkyTrack(track);
    const chain=crewShotChain(cuts,track,end,crewSkyAngles);
    for(const shot of chain){shot.path=keyframes;plan.push(shot);}
 }
 return plan;
}
function crewSkyPose(plan,tick,calm=false){
 let i=plan.length-1;
 while(i>0&&plan[i].at>tick)i--;
 const row=plan[i];
 if(!row||row.story)return {story:true,lens:0,angle:-1.12,tilt:.321,zoom:1};
 const shot=crewShotPose([row],tick,calm),path=row.path;
 if(!path.length)return shot;
 const k=clamp((tick-path[0].t)/CREW_SHOT_SAMPLE,0,path.length-1);
 const j=Math.floor(k),from=path[j],to=path[j+1]||from;
 const aim={};
 for(const key of ['x','y','z','span'])aim[key]=lerp(from[key],to[key],k-j);
 shot.aim=aim;
 return shot;
}
