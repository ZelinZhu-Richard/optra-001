/* The four little lamps join their mother as each pair lets go. */
function crewLumiLife(v,q,m){
 const place=v.pleat,lumi=m?.i===4;
 if(!lumi){
    if(place.mother)place.mother.mesh.visible=false;
    if(place.cords)place.cords.mesh.visible=false;
    return;
 }
 const r=place.mother??=crewLumiMake(v),p=m.pose;
 r.mesh.visible=true;
 crewLumiPose(r,m,q);
 crewLumiBraid(place.cords??=crewLumiLoom(v),q,m);
 const out=m.mode==='out',won=m.mode==='won';
 const t=p.t,age=q.t-m.since;
 for(const b of q.field.pleat.wards){
    const i=b.i,port=place.ports[i],line=m.lines[i*2+(m.lines[i*2+1].start>=m.lines[i*2].start?1:0)];
    if(!out&&!won&&(i+1)*2>m.broken)continue;
    const kid=port.child??=crewJellyMake(v,b);
    kid.mesh.visible=true;
    const u=sat((q.t-line.start)/213),a=t*.387+i*TAU/4;
    const answer=out&&m.secret?ss(1173,1619,age)*ss(2157,1911,age):0;
    const rise=out?ss(56,534,age):won?1:0;
    const family=out?ss(356,525,age)*ss(934,851,age):0;
    const turn=lerp(lerp(a,[-1.418,-.689,.689,1.418][i],family),(i-1.5)*.551,answer);
    const x=p.x+Math.sin(turn)*(7.358-4.71*answer);
    const z=p.z+Math.cos(turn)*(6.781+.847*answer);
    const y=p.y-3.413+.654*Math.sin(t*2.35+i)+rise*1.721-answer*4.213-family*1.371;
    const point=crewV(x,y,z).lerp(crewVec(b.stand),ss(1,0,u));
    point.y+=Math.sin(u*Math.PI)*9.146;
    if(won)point.set(CREW_PLEAT.x+(i-1.5)*2.497,CREW_PLEAT.y+2.926+.311*Math.sin(t*3+i),CREW_PLEAT.z+2.31+Math.abs(i-1.5)*.358);
    crewJellyPose(kid,b,q.clock*CREW_DT,1,ss(213,35,q.t-line.start),p);
    kid.mesh.position.copy(point);
    kid.j.root.rotation.y=won?Math.PI+(i-1.5)*.249:crewYaw(point,p)+answer*angDiff(Math.PI,crewYaw(point,p));
    kid.show.x=1;
 }
}
