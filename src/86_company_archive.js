/* The invitation can be read from the atlas. It never displaces a
   player who only wants to read it. Travel happens on the final page. */
function crewArchiveInvite(d){
 const q=d.q,w=q?.archive,c=q?.port;
 if(!c||!w||!['rest','atlas'].includes(d.part)||q.outcome||c.reward||w.line||w.mode==='duel')return;
 if(w.mode!=='idle'){
    if(!crewArchiveLine(q,'return'))return;
    c.dialog=c.focus=null;
    d.view.cam.clearViewOffset();d.view.eye.start=true;
    crewUnpause(d);return;
 }
 if(c.threat||c.dialog&&c.dialog.kind!=='dock')return;
 c.dialog={kind:'archive',id:0,trip:true};
 crewReadPort(d);
}
function crewArchivePage(d,scene,skip,race=false){
 const q=d.q,p=q.port;
 if(skip&&d.reading+1<crewPortLines(q,scene).length){
    d.reading=crewPortLines(q,scene).length-1;
    d.introTime=0;crewChange(d,'mail');d.dirty=true;return true;
 }
 if(scene.kind==='archive'||scene.kind==='birthday'){
    if(skip)return false;
    if(scene.kind==='birthday'){
       crewArchiveLine(q,'return');return false;
    }
    let trip=q;
    if(scene.trip||race){
       if(p.threat||p.reward||q.outcome)return false;
       crewEnterPort(d,0);trip=d.q;
       crewArchiveAtDesk(trip);d.suspended=true;
    }
    if(crewArchiveStart(trip,race)){
       const h=crewLead(trip);
       d.view.cam.clearViewOffset();d.view.eye=crewLens(h);
       d.reading=d.introTime=0;crewUnpause(d);crewStore(d);crewChime('port');
       return true;
    }
 }
 if(scene.kind==='clock'&&!skip)crewArchiveWind(q);
 return false;
}
function crewArchiveAgain(d){
 const retry=crewArchiveRetry(d.q);
 if(d.part!=='mail'||!retry)return;
 crewEnterPort(d,0);
 const q=d.q;
 if(!crewArchiveReplay(q,retry))return;
 d.view.cam.clearViewOffset();d.view.eye=crewLens(crewLead(q));
 d.reading=d.introTime=0;d.dirty=true;
 crewUnpause(d);crewStore(d);
}

$('crPage').addEventListener('input',e=>{
 if(e.target.id!=='crWatch')return;
 const d=companyDesk,r=d?.q?.archive?.review;
 if(!r||d.part!=='mail')return;
 r.seek=Math.round(clamp(e.target.valueAsNumber,r.first,r.last));d.dirty=true;
});
