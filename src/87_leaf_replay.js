/* A postcard stores only inputs. On the swallow flight we also rebuild
   the pressure field and the tip wake as the playhead moves. Replaying at
   30 or 144 fps, scrubbing and opening a print all expose the same fold. */
function leafReplay(){
 const c=letter.sheet;
 const pose=dt=>{
    poseTuck(dt,clock);
    foldLetter(dt);
    TK.root.updateMatrixWorld(true);
    drawSlipstream.draw(dt,true);
    moveScarf(dt);
 };
 function start(){
    closeFolds();letter.open=+(P.state==='glide');
    for(const key of jointKeys)POSE.a[key]=0;
    POSE.sq=POSE.cph=POSE.ph=0;
    scarf.dir=.41;scarf.fall=-.27;
    pose(.48);
 }
 // Don't checkpoint rest lengths, immutable material coordinates or the
 // midpoint and force scratch buffers. Each is overwritten before use.
 const fields=['q','v','flow','air','load'];
 const lengths=['initialized','remainder','phase','flutter','wet','soak','turn',
    'airspeed','lift','draft','gust','slip','cross','angle'];
 function keep(){
    const layer={};
    for(const k of fields)layer[k]=c[k].slice();
    for(const k of lengths)layer[k]=c[k];
    const {head,count,time,next}=turnAir;
    const slice=s=>({p:s.p.slice(),wind:s.wind.slice(),tx:s.tx,ty:s.ty,tz:s.tz,strength:s.strength,age:s.age,ink:s.ink});
    const air={head,count,time,next,prev:slice(turnAir.prev),tip:slice(turnAir.tip),
       ring:Array.from({length:count},(_,j)=>slice(wakeSection(turnAir,j)))};
    const {pitch,yaw,bank,roll,open}=letter;
    return {layer,air,rig:{pitch,yaw,bank,roll,open},pose:structuredClone(POSE),dir:scarf.dir,fall:scarf.fall};
 }
 function restore(s){
    for(const k of fields)c[k].set(s.layer[k]);
    for(const k of lengths)c[k]=s.layer[k];
    const {head,count,time,next,prev,tip,ring}=s.air;
    Object.assign(turnAir,{head,count,time,next});turnAir.version++;
    function apply(d,p){
       d.p.set(p.p);d.wind.set(p.wind);
       d.tx=p.tx;d.ty=p.ty;d.tz=p.tz;
       d.strength=p.strength;d.age=p.age;d.ink=p.ink;
    }
    apply(turnAir.prev,prev);apply(turnAir.tip,tip);
    for(let i=0;i<count;i++)apply(wakeSection(turnAir,i),ring[i]);
    Object.assign(POSE,structuredClone(s.pose));
    Object.assign(letter,s.rig);
    scarf.dir=s.dir;scarf.fall=s.fall;
 }
 return {start,keep,restore,step:()=>pose(STEP)};
}
