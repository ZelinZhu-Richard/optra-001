/* The gold seals still light on every catch. The smaller silver
   lozenges distinguish the ones flown together, even without colour. */
function wingmateInvite(q){
 const w=wingmateOf(q);
 if(!w||q.gates||q.armed<134||q.armed>602)return null;
 const name=w.side<0?'Lune':'Marble';
 return {target:null,icon:'',cap:'First Class',obj:q.armed<333?'Fly with '+name:'Three seals together'};
}
function wingmateMessage(w){
 const q=w.q,c=w.paired;
 if(q.end){
    if(c===5)return 'All five together!';
    if(c>=3)return c+' swallows at your side';
    return '';
 }
 if(!q.hit&&q.tick<215)return 'Gold seals restore stamina';
 if(q.since>.955||!q.next)return '';
 if(w.bits&1<<(q.next-1)){
    if(c===3)return 'Your flock will follow you';
    return ['','One seal together','Two seals together','','Four seals together'][c]||'';
 }
 if(q.hit===3&&q.bits===7)return 'Wing stamp earned';
 if(q.bits&1<<(q.next-1))return c>=3?'Seal caught':'Stay close to '+(w.side<0?'Lune':'Marble');
 return '';
}
function wingmateLook(r){
 const q=trip.classRun;
 if(!q||q.gates||!wingmateOf(q))return;
 const t=q.armed*STEP,k=ss(1.17,1.784,t)*ss(3.386,2.513,t);
 if(!k)return;
 const d=wingmate.side,h=r.j.head;
 const p=wingmatePlace(d,P,t);
 const v=h.worldToLocal(crewV(p.x,p.y,p.z));
 const yaw=clamp(Math.atan2(-v.x,-v.z),-1.086,1.086);
 h.rotation.y+=yaw*k;
 h.rotation.z-=.157*d*k;
 h.rotation.x+=.103*k;
 crewHillGaze(r,crewV(p.x,p.y,p.z),k);
}
