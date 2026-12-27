/* The Archives' time is measured in whole simulation ticks. A seal is
   spent when the wax actually breaks. Never serialize a moving world
   position, a hostile echo, or a borrowed animal into a shore save. */
const CREW_ARCHIVE_DESK=Object.freeze({x:7.16,y:32,z:246.01,yaw:3.104,r:2.724,kind:'archive'});
const CREW_ARCHIVE_LIMIT=120*120;
const crewHasDawn=p=>!!p?.sprints?.some(n=>n>0&&n<CREW_ARCHIVE_LIMIT);
const CREW_ARCHIVE_PENS=[0,1,7,6];
function crewArchiveRead(raw){
 const clears=crewNat(raw?.clears,999999);
 const seal=clears?15:crewNat(raw?.seal,15);
 const wake=!!clears||raw?.wake===true&&seal===15;
 const seen=!!seal||raw?.seen===true;
 const time=n=>clears?crewNat(n,20000000):0;
 return {seen,seal,wake,clears,duels:crewArray(raw?.duels,3,time),sprints:crewArray(raw?.sprints,3,time),
    best:time(raw?.best),clean:time(raw?.clean),chain:time(raw?.chain),
    flags:clears?crewNat(raw?.flags,63):0};
}
function crewArchiveJoin(a,b){
 const p=crewArchiveRead(a),q=crewArchiveRead(b);
 p.seen||=q.seen;p.seal|=q.seal;p.wake||=q.wake;
 p.clears=Math.max(p.clears,q.clears);p.flags|=q.flags;
 p.chain=Math.max(p.chain,q.chain);
 for(const key of ['duels','sprints'])for(let i=0;i<3;i++){
    const n=q[key][i];
    if(n&&(!p[key][i]||n<p[key][i]))p[key][i]=n;
 }
 for(const k of ['best','clean'])if(q[k]&&(!p[k]||p[k]>q[k]))p[k]=q[k];
 return p;
}
function crewArchiveHere(q,a=crewLead(q)){
 return !!(q.archive&&a.ground&&a.deck===q.archive.roof.id);
}
