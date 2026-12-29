/* The hawk loads each stroke differently. Her bill still points down
   the stripe after the rest of her has folded into the dive. These
   rotations layer over the fresh pose and precede floor contact. */
function vesperHunt(d,t,beat){
 const {b,p}=d,h=guardians[0];
 const {wind,attack}=beat;
 const dive=b.move==='stoop',sweep=b.move==='wing';
 const fall=b.move==='plume',storm=b.move==='gust',cast=b.move==='feathers';
 const sight=wind*ss(.26,.83,wind);
 const fore=dive?sight:0,plunge=dive?attack:0;
 const brake=dive&&b.state==='strike'?ss(.46,.731,beat.progress)*ss(1,.76,beat.progress):0;
 const heel=sweep?attack:0;
 const sent=cast&&!CALM&&d.events.findLast(e=>e.type==='rebound'&&e.t<=t);
 const back=sent?ss(.49,.31,t-sent.t):0;
 const split=cast?Math.max(back,!CALM&&d.parry?ss(0,.074,t-d.parry.t):0):0;
 const {body,head,tail}=h;
 body.position.y+=.269*fore+.422*brake+(fall?.487:storm?.174:0)*sight;
 body.rotation.x-=.181*fore+.12*plunge-.293*brake;
 body.rotation.z-=sweep?.337*sight:0;
 head.rotation.x+=.143*plunge-.173*fore-.254*brake-(fall?.447:0)*sight;
 head.rotation.y+=sweep?.329*sight-.538*heel:cast?.239*sight:0;
 tail.rotation.x-=.831*plunge+.583*brake-(storm?.547:0)*wind;
 // A clean roll underneath touches neither the collision disc nor
 // the hit point. She vaults the courier on one high shoulder.
 const fold=!CALM&&dive&&d.events.findLast(e=>e.type==='perfect');
 const a=fold?t-fold.t:1;
 const pass=ss(.002,.13,a)*ss(.422,.152,a);
 const cross=pass?pass*(Math.sign(p.rollX*Math.cos(fold.yaw)-p.rollZ*Math.sin(fold.yaw))||1):0;
 body.position.y+=1.165*pass;
 body.rotation.x+=.293*pass;
 body.rotation.z+=.453*cross;
 head.rotation.y-=.572*cross;head.rotation.x-=.473*pass;
 // She braces on the back foot to give the quill room to come down.
 // Keep the pinions behind the bill until the wing clears the seal.
 const broken=!CALM&&d.events.findLast(e=>e.type==='sealbreak'&&e.t<=t);
 const lift=CALM?0:p.action==='finish'&&!p.spent?ss(.016,.302,p.age):
    broken?ss(.62,.194,t-broken.t):0;
 if(lift){
    body.position.z+=.718*lift;
    body.rotation.x+=.133*lift;
    head.rotation.x+=.186*lift;
 }
 for(const {arm,wing,foot,d:s} of h.feathers){
    // The pinions pull aft in a stoop, lead with the outside of
    // the left wing in a sweep, and rake forward to throw quills.
    arm.rotation.z+=s*(.026*fore+.411*plunge+.784*brake+.397*pass+.327*cross*s);
    arm.rotation.y-=s*(.083*fore+.549*plunge-.291*brake-.241*pass);
    wing.rotation.y-=s*(.149*plunge-.221*brake-.252*pass);
    wing.rotation.z+=s*(.209*plunge-.731*brake-.243*pass);
    arm.rotation.y-=s*.568*lift;
    wing.rotation.z+=s*.314*lift;
    foot.rotation.x+=.52*plunge+.248*fore-.432*brake-.395*pass;
    if(sweep){
       arm.rotation.y+=.619*sight-.58*heel;
       wing.rotation.y+=.442*sight-.551*heel;
       wing.rotation.z-=.35*sight+.481*heel;
    }else if(fall||storm){
       arm.rotation.z+=s*((fall?.429:-.618)*sight+.25*attack);
       wing.rotation.z-=s*((fall?.886:-.59)*sight-.447*attack);
       arm.rotation.y+=s*(fall?.496:-.907)*sight;
       foot.rotation.x+=.53*sight-.61*attack;
    }else if(cast){
       // When the volley comes back, clear the path to her breast.
       arm.rotation.y+=s*((1.094-1.162*split)*attack-.421*sight);
       arm.rotation.z+=s*.536*split*attack;
       wing.rotation.y+=s*((.764-.91*split)*attack-.332*sight);
       wing.rotation.z+=s*(.432*sight-.584*attack);
    }
 }
}

/* A pin of sunlight runs along the fold in the actual outer vane.
   Wind slips back in the bird's frame. The small paper scraps follow
   their own ballistic arcs from the contact on the court. No previous
   screen position or particle state is needed to draw a given frame. */
let vesperPins=null;
function vesperTip(bone,j){
 const f=j/8,s=bone.d;
 const p=crewV(s*(3.54-2.64*f),.11-.632*f,1.01+2.72*f);
 return court.root.worldToLocal(bone.wing.localToWorld(p));
}
function vesperWake(v,bone,b,t,silver,power,pass){
 const {shine,lines}=v,s=bone.d;
 const dx=Math.sin(b.yaw),dz=Math.cos(b.yaw);
 const sweep=b.move==='wing',low=b.move==='stoop';
 const lift=.48+1.37*pass;
 const flash=silver?0xf9fff6:0xffe6ac,cold=silver?0x41eafa:0xff8a33;
 let prev;
 for(let j=0;j<9;j++){
    const q=vesperTip(bone,j);
    if(silver){
       const p=court.root.worldToLocal(bone.wing.localToWorld(crewV(s*(.29-.024*j),.12-.031*j,j*.23)));
       const k=j%2?.7:.97;
       lines.line(p.x,p.y,p.z,q.x,q.y,q.z,.052,.136,0x008fa3,k*.79,k);
       lines.line(p.x,p.y,p.z,q.x,q.y+.018,q.z,.01,.055,flash,k);
       if(prev)lines.line(q.x,q.y,q.z,prev.x,prev.y,prev.z,.024,.024,cold,.93);
       if(!(j%2))shine.dot(q.x,q.y,q.z,1.66-j*.067,cold,.654);
       prev=q;
    }
    if(j%3)continue;
    const long=(low?5.23:sweep?3.51:2.39)*(1-j*.066)*power;
    const lane=sweep?-1.26:s*(.346+.12*j);
    function stroke(f,p){
       const curl=.91*Math.sin(f*2.723+j*.347+3.86*t);
       const side=f*(lane+curl*(.383+.921*pass));
       const aft=f*long;
       p.x=q.x+aft*dx+dz*side;
       p.y=q.y+.033+f*f*lift+.22*f*curl;
       p.z=q.z+aft*dz-dx*side;
    }
    const a=j===0?1:.543;
    lines.trail(stroke,12,.104*power*a,silver?0x078ba4:0x442b66,power*.864);
    lines.trail(stroke,12,.038*power*a,flash,power*.963);
    if(!j){
       lines.star(q.x,q.y,q.z,.081*power,.636*power,flash,.92*power,s*t*2,3);
       shine.dot(q.x,q.y,q.z,2.237,cold,.717*power);
    }
 }
}
function vesperMoult(v,fold,u){
 const {lines,shine}=v;
 const age=ss(0,.739,u),expose=ss(0,.054,u)*ss(.741,.22,u);
 for(let i=0;i<17;i++){
    const turn=i*2.399+fold.yaw;
    const swirl=turn+(i%2?1:-1)*age*.94;
    const a=Math.sin(swirl),b=Math.cos(swirl),rise=.58+1.55*hash2(i,21);
    const dist=(1-ss(.757,-.157,u))*(1.753+3.14*hash2(86,i));
    const x=fold.x+a*dist,y=.62+4*age*(1-age)*rise+.37*Math.sin(turn),z=fold.z+b*dist;
    const j=4.74*turn+8*age,w=.619*(.78+.29*Math.sin(j))*(1-age*.56);
    const dx=a*w,dz=b*w,dy=Math.cos(j)*w;
    const col=i%3?0xfff4c4:0x8bffff;
    lines.line(x-dx*.6,y-dy*.61,z-dz*.6,x,y,z,.008,.139*w,0x192451,expose);
    lines.line(x,y,z,x+dx,y+dy,z+dz,.139*w,0,0x192451,expose);
    lines.line(x-dx*.416,y-dy*.416,z-dz*.416,x,y,z,.01,.082*w,col,expose);
    lines.line(x,y,z,x+dx,y+dy,z+dz,.082*w,0,col,expose);
    if(i%4===0)shine.dot(x,y,z,1.343,col,.477*expose);
 }
}
function vesperSails(d,t,beat,read,live){
 const fold=live&&!d.index&&d.events.findLast(e=>e.type==='perfect');
 const age=fold?t-fold.t:1;
 const pass=ss(.012,.13,age)*ss(.541,.146,age);
 const silver=!!(read?.can&&read.now&&!read.queued);
 const power=Math.max(silver?1:0,beat.attack*.825,pass);
 const scraps=age>0&&age<.741;
 if(!live||d.index||CALM||power<.016&&!scraps){
    if(vesperPins)vesperPins.root.visible=false;
    return;
 }
 if(!vesperPins){
    const root=branch(court.root);
    vesperPins={root,lines:chaseInk(root,14,384),shine:chaseGlows(root,15,20)};
 }
 const v=vesperPins;
 v.root.visible=true;
 v.lines.clear();v.shine.clear();
 if(power>=.016)for(const bone of guardians[0].feathers)vesperWake(v,bone,d.b,t,silver,power,pass);
 if(scraps)vesperMoult(v,fold,age);
 v.lines.finish();v.shine.finish();
}
