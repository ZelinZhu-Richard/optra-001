/* While the letter is open, the live world's clock, its combatants
   and passengers stand still. Reconstruct a recent pass from the
   recorded course instead of advancing the quest under the dialog. */
function crewArchivePan(m,r,aspect,book,portrait){
 // An orbit in the horizontal plane, independent of deck pitch. Moving
 // away from the roof along its normal can put the lens in the waves.
 const angle=lerp(-.356,-.117,r);
 const dist=lerp(78.155,70.977,r);
 const at=crewV(m.x,m.y+1.384,m.z);
 const a=angle+m.yaw;
 const eye=crewV(m.x-dist*Math.sin(a),m.y-4.817+7.167*r,m.z-dist*Math.cos(a));
 // Fit the machine in the space left by the time ledger.
 const width=book&&!portrait?.478:.954;
 const span=Math.max(book&&portrait?46:32.457,27.74/(Math.max(.361,aspect)*width));
 const fov=2*Math.atan(span/dist)*180/Math.PI;
 return {eye,at,fov,dx:book&&!portrait?-.259:0,dy:book?(portrait?-.288:0):portrait?-.166:-.117};
}
function crewArchiveFilm(d,v,q,shot,t,aspect){
 const speech=shot==='archiveWharf',opening=['archiveTop','archiveFace','archiveWide','archiveWax'].includes(shot);
 const live=!opening||shot==='archiveTop'&&crewArchiveHere(q);
 const r=ss(0,7.73,t),wing=Math.min(1.77,1/Math.max(.384,aspect));
 const low=aspect<.931,sea=q.field.sea;
 const now=3488+Math.min(251,28*t);
 const m=live?q.archive.pose:crewArchivePose(now,sea);
 const legs=live?q.archive.legs:Array.from({length:8},(_,i)=>crewArchiveStride(m,now,i,sea));
 const wax=shot==='archiveWax';
 const locks=wax?CREW_ARCHIVE_PENS.map((leg,i)=>({...legs[leg].foot,archiveSeal:i+1,leg,hp:1})):[];
 const show=live?q:{...q,t:now,archive:{t:now,legs,pose:m,mode:wax?'hunt':'idle',locks,swells:[],safe:1e8}};
 const P=(x,y,z)=>crewArchiveWorld(m,x,y,z,crewV());
 if(!live||!opening)crewHideParty(v);
 if(v.glass)v.glass.feet.visible=false;
 for(const r of v.foes.values())r.mesh.visible=false;
 const {cam}=v;
 let at,eye,fov=44,dx=0,dy=low?-.086:-.091;
 const family=opening?null:crewArchiveFamilyFrame(v,q,m,shot,t,aspect);
 const birthday=q.port.dialog?.kind==='birthday';
 if(family){
    ({at,eye,fov,dy}=family);
    // A warm rim light for the reunion stays within this shot.
    const sky=birthday?{night:.236,sun:.336,rain:.021}:q.climate;
    crewTone(v,at,q.clock/120+t,sky);
    if(birthday)v.key.color.set(0xffe5bf);
 }else if(shot==='archiveFace'){
    at=P(.047,-5.769,-15.813);eye=P(-6.614+10.47*r,-7.153+1.291*r,-31.642+2.217*r);
    fov=38.421+wing*2.47;
    if(low){eye.z=lerp(eye.z,at.z,-.24);eye.x=lerp(eye.x,at.x,-.24);fov+=8.2*wing;}
 }else if(wax){
    const l=legs[0],p=l.foot;
    const foot=crewV(p.x,p.y+1.382,p.z);
    const a=P(-13.347,-12.472,-17.332);
    at=foot.lerp(a,.154);
    eye=P(-23.721-r*2.218,-11.637+2.216*r,-27.656+3.081*r);
    fov=39.76+wing*3.342;
    if(low){eye.lerp(at,-.181);fov+=9.37;}
 }else if(shot==='archiveTop'){
    at=P(0,.263,0);eye=P(-9.659+10.117*r,30.524-5.619*r,15.527);
    fov=53.55+(low?12.668:0);
    if(low)eye.lerp(at,-.419*wing);
 }else{
    const book=shot==='archiveWide'&&q.port.log.archive.clears;
    ({at,eye,fov,dx,dy}=crewArchivePan(m,r,aspect,book,(aspect<=.8||d.pw<=740)&&!(d.ph<=536&&d.pw>=600)));
 }
 crewViewSet(v,at,eye,aspect,fov,dx,dy);v.eye.cut=.82;
 const fx=v.fx?.q===q?v.fx:crewBindFX(v,q);
 fx.level=v.level;fx.levelY=m.y+1;fx.time=now/120;
 for(const r of fx.spirits)if(r)r.mesh.visible=false;
 fx.paint.begin(cam);fx.add.begin(cam);
 if(v.walker?.active)v.walker.active.root.visible=false;
 crewArchiveInk(fx,v,show);
 if(shot==='archiveWings')crewDawnInk(fx,v,t,CALM?1:ss(.316,2.911,t));
 else if(birthday)crewBirthdayCards(fx,m,CALM?8:t,shot==='archiveLetters',shot==='archiveHands');
 fx.paint.end();fx.add.end();
 crewExpose(v,q,{fade:CALM?0:.311*ss(.396,0,t),focus:v.eye.converge,blur:family?(speech?.372:.434):shot==='archiveFace'?.385:.089,bloom:birthday?.322:.257});
}
/* Begin on the seaward side of the quay. Select one side for the
   entire leap using the *landing* bearing. Recomputing that choice as
   the archive crossed the frame could flip a camera through the stag. */
function crewArchiveSeaward(w,l,u,at,eye,aspect){
 const arrival=crewArchiveCourse(w.t+(l.span-l.age)*w.rate);
 const away=l.t.x-arrival.x;
 const sign=Math.abs(away)>.015?Math.sign(away):l.t.x>0?-1:1;
 const turn=ss(.083,.838,u);
 const wide=Math.sin(Math.PI*u);
 const small=ss(1.184,.558,aspect);
 eye.x=at.x+sign*(7.292+4.267*turn+3.539*wide+3.182*small);
 eye.y=at.y+1.042+8.354*wide+3.276*turn;
 const low=Math.max(251.162,at.z-7.276);
 const high=Math.max(low,w.pose.z-21.612);
 eye.z=clamp(at.z+6.316-10.851*turn,low,high);
}

function crewArchiveLens(v,q,a,e,aspect){
 const l=q.archive.line;
 if(!l)return;
 const u=l.age/l.span,s=ss(.07,.93,u),launch=l.kind==='launch',home=l.kind==='return';
 const eye=v.cam,forward=home?crewYaw(l.from,l.t):launch?crewYaw(l.from,l.t):crewYaw(a,q.archive.pose);
 const heading=forward+.706*(1-s)+.251*Math.sin(u*Math.PI*1.32);
 const at=crewV(a.x,a.y+(launch?2.031:1.265),a.z);
 const side=launch?1:-1,extra=aspect<.94?3.9:0;
 const range=10.393+6.393*Math.sin(Math.PI*u)+extra;
 const high=launch?4.362+4.163*Math.sin(Math.PI*u):home?3.961:3.327+2.782*(1-u);
 const from=crewPolar(at,heading,-range,high);
 // For a leap off the balcony, track its open end. Behind a
 // westbound courier, the usual follow lens can sit inside a bell.
 if(l.onDeck&&(home||l.dive)){
    const p=crewArchiveLocal(q.archive.pose,at);
    const sign=l.hoist.side;
    const z=home?-sign:sign;
    const g=crewArchiveWorld(q.archive.pose,p.x*.28+Math.sin(u*Math.PI)*4.23,
       p.y+high,p.z+z*range,crewV());
    const k=home?ss(26,20,p.y):1-ss(.723,.982,u);
    from.lerp(g,k);
 }
 const wharf=launch&&!l.dive&&l.from.z<250&&l.from.y>=25;
 if(wharf)crewArchiveSeaward(q.archive,l,u,at,from,aspect);
 const angle=ss(wharf?.744:.653,.996,u);
 from.lerp(eye.position,angle);
 at.lerp(e.at,angle);
 crewArchiveClearLens(q,at,from);
 crewViewTrim(q,at,from);
 eye.position.copy(from);eye.lookAt(at);
 eye.rotateZ(.056*Math.sin(u*TAU)*side);
 eye.fov=lerp(52.962+Math.sin(Math.PI*u)*5.76,eye.fov,angle);
 e.converge=from.distanceTo(at);
 // There is no input during a crossing. Restore the compass and
 // party before touchdown, with a little time to read the next cue.
 e.cut=ss(.937,.681,u);
}
// A low dolly follows a rider through the gap below the carriage.
function crewArchiveClearLens(q,at,from){
 const w=q.archive,m=w.pose;
 if(at.y>m.y-4||crewGap(at,m)>43)return;
 const near=crewGap(from,m);
 const k=ss(26,17.949,near)*ss(m.y-4,m.y-10,at.y);
 if(k>0)from.y=lerp(from.y,Math.min(from.y,q.field.sea+1.978),k);
}
function crewArchiveScope(v){
 const S=new CrewClay(),{wine,navy,blue,jade,vermilion,vellum,lacquer}=CREW_OCTAVO;
 const base=CREW_ARCHIVE_DESK;
 // Brass binoculars on an adjustable tripod, with a letter clipped
 // under the lens. The pointed ears echo the shape out on the water.
 for(let i=0;i<3;i++){
    S.at(0,0,0,TAU*i/3);
    S.rod([0,.04,.689],[0,1.457,.096],.102,.081,wine,7);
    S.rod([0,.012,.689],[0,.169,.628],.141,.103,crewOld,7);
    S.rod([0,.64,.445],[0,.731,.391],.122,.129,crewGold,7);
    S.rod([0,.672,0],[0,.731,.391],.028,.028,navy);
 }
 S.reset();
 crewArchiveTurn(S,10,[[1.147,.191,navy],[1.369,.316,crewGold],[1.444,.273,lacquer],[1.602,.13]],crewOld);
 S.box(0,1.036,-.341,.793,.49,.056,vellum);
 S.tri([-.398,1.292,-.377],[.398,1.292,-.377],[0,.976,-.377],crewShine);
 S.jewel(0,1.029,-.397,.094,.088,.035,vermilion,8,4);
 const feet=crewStack(v,S),tubes=new CrewClay();
 for(const j of [-1,1]){
    tubes.at(.337*j,0,0);
    tubes.rod([0,0,-.797],[0,0,-.439],.164,.169,navy,10);
    tubes.rod([0,0,-.711],[0,0,-.634],.188,.183,crewGold,10);
    tubes.rod([0,0,-.441],[0,0,-.239],.211,.287,crewBronze,10);
    tubes.rod([0,0,-.245],[0,0,.612],.286,.344,jade,10);
    tubes.rod([0,0,-.122],[0,0,.277],.323,.335,blue,10);
    tubes.rod([0,0,.479],[0,0,.768],.357,.409,crewOld,10);
    tubes.hoop([0,0,.814],crewBack,.409,.047,crewGold,12);
    tubes.gilt(1.223).jewel(0,0,.769,.373,.372,.15,0x9fefff,10,5).gilt(0);
    tubes.strip([[0,.132,.319],[.053*j,.31,.371],[.32*j,.671,.519]],
       [.182,.219,0],[.103,.157,0],crewBack,lacquer,wine,crewGold);
 }
 const turn=crewStack(v,tubes,{parent:feet});turn.position.y=1.767;
 feet.position.set(base.x+.325,base.y,base.z+.988);
 return {feet,turn};
}
function crewArchiveDeskInk(fx,v,q){
 const p=CREW_ARCHIVE_DESK,h=crewLead(q),m=q.archive.pose,dist=crewGap(h,p);
 const on=dist<84&&h.y>15&&q.archive.mode==='idle';
 if(v.glass)v.glass.feet.visible=on;
 if(q.archive.mode==='home'&&crewGap(m,h)<48){
    crewArchiveFamily(v,m,fx.time,1,0,'',0,true);
    crewBirthdayCards(fx,m,fx.time,false,true);
 }
 if(!on)return;
 if(dist<42)crewArchiveQuay(v,fx.time,h);
 const g=v.glass||(v.glass=crewArchiveScope(v));
 const glow=ss(44,19,dist),t=fx.time;
 const a=crewYaw(p,m)+Math.PI;
 g.turn.rotation.set(.16+.07*Math.sin(t*1.123),a,0,'YXZ');
 g.feet.visible=crewGap(g.feet.position,h)>.614;
 if(!g.feet.visible||dist>44)return;
 const rise=crewV(p.x+.327,p.y+2.987+.115*Math.sin(t*3.012),p.z+.988);
 fx.add.card(rise,.76,.882,0xffb944,.778*glow,2);
 fx.add.card(rise,.178,.293,0xffdc82,.982*glow,1);
 crewArc3D(fx.add,p,1.25,1.306,0xffcb67,.576*glow,t,.87,.083,22);
 crewArc3D(fx.add,p,1.25,1.306,0xffcb67,.576*glow,t+Math.PI,.87,.083,22);
}
