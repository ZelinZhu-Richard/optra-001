/* The five seals keep the compass until the courier actually dives.
   These notes have no input handlers and make no marks in the journal. */
const transferView={};
function transferHint(kind,dir){
 const pad=padUI,touch=!pad&&touchHints(),walk=kind==='walk';
 const key=pad?'RT':touch?'Dive':'Shift';
 const heading=['W','W + D','D','S + D','S','S + A','A','W + A'][dir];
 const arrow='<i aria-hidden="true" style="transform:rotate('+45*dir+'deg)">↑</i>';
 const steer=pad?'LS':touch?'Drag':heading;
 const lift=touch?'Lift your thumb':pad?'Let go of the stick':'Release the keys';
 const prompt=kind==='brake'?lift:walk?arrow+'<kbd>'+steer+'</kbd> Meet Orra':
    kind==='ride'?arrow+'<kbd>'+steer+'</kbd> Keep diving':
    'Sky train '+arrow+'<kbd>'+((pad||touch)?key:key+' + '+heading)+'</kbd>';
 return '<span class="transferHint ticket-'+kind+'">'+prompt+'</span>';
}
function transferOffer(note,q,clear){
 const s=transferView;
 const shown=q===s.q&&s.born>=0;
 if(!clear||mode!=='play'||!isAdventure()||!q?.gates||!q.hit||
    q.end&&!(shown&&s.down&&IN.sprint)||
    !classAvailable()||!lineAllowed()||caravan.duty||P.feathered||P.burning||P.tired||
    P.y<31||trip.focus==='mark'||trip.focus==='road'||trip.firefly?.tick<96||
    (q.hit>=3||!note)&&!shown)return note;
 // The ordinary compass can ask for a sideways correction between seals.
 // Once offered, use the landing estimate throughout that turn.
 if(!IN.sprint&&(Math.hypot(IN.x,IN.y)<.71||CAM.idle<.32||IN.y<.15&&!shown))return note;
 if(s.q!==q&&!lineNear(lineDistance(clock+1.58),P.x,P.y,P.z,78,s.probe||(s.probe={})))return note;
 const follow=!CALM&&CAM.idle>1&&!wantsAim()&&(touchUI||dragLook)&&!padUI;
 if(!transferRead(s,P,q,CAM.yaw,follow,IN,clock,trip.thermal))return note;
 if(!s.down&&!note)return note;
 if(s.whistled!==q){
    s.whistled=q;
    if(!s.down)hillVoices(()=>airWhistle(.257,1.186));
 }
 s.show=q;
 if(!s.down)return {...note,call:transferHint('offer',s.dir)};
 const car=1+clamp(Math.floor(s.u/lineLength),0,lineCars-1);
 return {cap:'Lantern Line  ·  Car '+car,obj:s.ease?'Touch down':'Land on the roof',
    call:transferHint(s.ease?'brake':'ride',s.dir),icon:'',target:null};
}
function transferOnRoof(r){
 return mode==='play'&&isAdventure()&&r.rider&&r.through&&!r.duty&&!r.call&&
    lineAllowed()&&!P.fade&&!P.on&&P.state==='ground'&&!P.carry&&!trip.cut&&!trip.wing&&r.aboard<3600;
}
function transferRoof(note){
 const s=transferView,r=caravan,f=r.rider;
 if(!note||!transferOnRoof(r))return note;
 if(s.rider!==f||r.aboard<s.last){
    s.rider=f;s.heading=null;s.start=f.u;s.left=false;s.turned=false;
 }
 s.last=r.aboard;
 if(f.u>s.start+8.8)s.left=true;
 if(s.left)return note;
 if(lineWaiting()){
    if(!journal.line.wins)note.obj='Orra’s last flame';
    return note;
 }
 if(f.u<17.1||r.aboard<83)return note;
 const d=transferFoot(s,P,r,CAM.yaw);
 s.walk=f;
 if(!s.turned&&f.u>23&&Math.abs(angDiff(r.cam+Math.PI,CAM.yaw))>.74&&
    r.aboard<736&&P.speed<1.8&&!CAM.bearing&&!wantsAim()){
    s.look=f;
    if(touchUI){show('pGrab',true);setText('pGrab','Look');}
    const key=padUI?'Y':touchHints()?'Look':'E';
    return {...note,call:'<span class="transferHint ticket-turn"><kbd>'+key+'</kbd> Face Orra</span>'};
 }
 return {...note,call:s.turned&&CAM.bearing?'':transferHint('walk',d)};
}
function transferLook(){
 const s=transferView,r=caravan;
 if(!s.look||s.look!==r.rider||!transferOnRoof(r)||lineWaiting()||wantsAim()||
    P.speed>1.8||IN.jump||IN.use||IN.drop||IN.cast||Math.hypot(IN.x,IN.y)>.24)return;
 // A deliberate look back. The normal bearing control still faces the
 // engine. A drag cancels either turn, even on a banking carriage.
 s.turned=true;s.look=null;
 turnForTrain(true);
}
