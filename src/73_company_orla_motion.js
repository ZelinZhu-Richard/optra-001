/* Both hilts are posed before solving the elbows. The long hand
   points at the locked lane, the short hand draws across the chest.
   Low attacks fold the legs and open the six leaves of the clock. */
function crewOrlaPose(r,a,v){
 const {j}=r,{time:t,hit,run,slump,rage,pain,wind:w}=v;
 const form=v.plan?.form,slash=form==='fan',line=form==='line',low=!!v.plan?.low;
 const spin=form==='spokes'&&v.p?ss(0,v.p.hit,v.p.age-v.p.wind):0;
 const strike=slash?hit:line?.64*hit:.194*hit;
 const charge=(slash||line?w:.37*w);
 const cast=slash||line?0:w+.78*hit;
 const flourish=Math.max(rage,cast,a.salute||0);
 const mark=w*(v.p?.locked?1:.4);
 const swing=(v.p?.sign||a.direction||1)*(v.post>0?-1:1);
 const beat=Math.sin(a.stride*1.643),stride=run*beat;
 const yaw=swing*(charge*.57-strike*.862)+.232*stride+.057*Math.sin(t*1.43);
 const spinAngle=swing*TAU*spin;
 const walk=.051*run*Math.cos(a.stride*3.286);
 const hip=1.79+walk+.026*v.hop-.171*w-(low?.376*cast:0)-.161*strike-1.039*slump+.216*rage;
 j.waist.position.set(.076*stride+.044*pain,hip,.099*w-.168*strike+.142*slump);
 j.waist.rotation.set(-.099-.189*run+.167*charge-.36*strike-.731*slump+.13*rage,
    yaw,-.048+.141*swing*(strike-charge)+.101*pain+.047*stride,'YXZ');
 const spinHead=-yaw*.743-.054;
 j.head.scale.setScalar(2.49);
 j.head.rotation.set(.089+.127*run+.123*strike-.162*slump+.041*Math.sin(t*2.34)+.184*rage,
    spinHead,.033+.122*w-.096*strike-.149*slump,'YXZ');
 const blink=1-.956*Math.max(ss(.129,.029,Math.abs(Math.sin(t*1.34+.485))),slump);
 j.mouth.scale.set(1,.981+.379*mark+rage*3.337+.261*pain,1);
 j.plume.rotation.set(-.133-.374*run-.402*strike+.154*Math.cos(t*5.3),yaw*.373,.147*Math.cos(t*3.736)+stride*.162);
 j.ribbon.rotation.set(-.017-.618*run+.168*Math.cos(t*5.74),-.16+.37*yaw,.117*Math.sin(t*6.183));
 const on=a.second?1:0;
 j.clock.rotation.set(-.022+.104*Math.sin(t*1.624)+.38*slump,.029+.16*Math.cos(t*1.21)-.677*yaw,
    .103*Math.sin(t)+.167*run+.447*cast,'YXZ');
 j.clock.position.z=.956+.167*on+.18*flourish;
 j.clock.scale.setScalar(1.028+.191*on+.085*flourish-.161*slump);
 const second=Math.floor(t)+ss(.87,1,t%1);
 j.minute.rotation.z=second*TAU/60+3.1*flourish+spinAngle;
 j.hour.rotation.z=-1.562-t*TAU/720-.57*cast-.331*spinAngle;
 for(const d of [-1,1]){
    j['eye'+d].rotation.y=-.396*d;
    j['eye'+d].scale.y=blink*(1-.278*mark+.124*rage);
    j['brow'+d].rotation.set(.03,-.394*d,d*(.063+.161*mark-.236*slump),'YXZ');
    j['drop'+d].rotation.set(.23*run+.134*Math.cos(t*7.423+d),0,.112*Math.cos(t*6.625+d)+yaw*.21);
    for(let i=1;i<=3;i++){
       const open=.218+.42*flourish+.267*on+.186*charge;
       const wind=.073*Math.sin(t*4.173+i+d);
       j['feather'+d*i].rotation.set(.419+.49*slump+.227*run+wind,-.17*d+.196*yaw,
          -d*(.658+.394*i+wind+(.356*i-.71)*open+slump*.866),'YXZ');
       j['pleat'+d*i].rotation.set(-.11-.471*run-.394*strike+.085*Math.sin(t*5.347+i)-.21*slump,
          .127*d-.344*yaw,d*(.07+.19*flourish+.047*run+.037*i+.079*Math.cos(t*4.1+i)),'YXZ');
    }
    const start=crewV(.257*d,-.083,.007).applyQuaternion(j.waist.quaternion).add(j.waist.position);
    const foot=j['heel'+d];
    const lift=Math.max(0,d*Math.cos(a.stride*1.643))*run;
    const back=d*swing;
    foot.position.set(d*(.344+.17*charge+.173*slump+.186*(low?cast:0)),.224+.381*lift,
       .14*d-.612*stride*d+back*(.234*charge-.366*strike)+slump*.211);
    foot.rotation.set(.38*lift,-d*.25-yaw*.173,0);
    const knee=crewBend(start,foot.position,crewV(.239*d,.46,-1),.823,.793);
    crewPoseLink(j['leg'+d],start,knee,1,1);
    crewPoseLink(j['spat'+d],knee,foot.position,1,1);
    const arm=j['hand'+d],long=d===1;
    const shoulder=crewV(d*.581,1.093,0).applyQuaternion(j.waist.quaternion).add(j.waist.position);
    let arc=(long?.698:1.043)+.213*d*stride;
    let armY=.521+.123*d+.14*v.hop-.132*stride*d;
    let reach=.911,angle=.392+.132*d+.153*stride;
    let point=.701+.233*d+.113*v.hop;
    if(slash||line){
       const primary=d===swing;
       if(primary||line&&long){
          arc+=1.473*charge-1.714*strike;
          armY+=.806*w+.291*hit;
          angle+=.857*w-(line?.783:.548)*hit;
          point+=1.694*charge-(line?.913:2.97)*strike;
          reach+=.311*hit;
       }else{
          arc+=.71*strike-.726*w;
          armY+=.154*strike+.162*w;
          angle+=.677*w-.247*strike;
          point+=.527*strike-.693*w;
       }
    }
    if(flourish){
       const u=sat(flourish);
       arc=lerp(arc,(low?1.536:.746)+.193*d,u);
       armY=lerp(armY,(low?.767:1.667)+.224*d,u);
       angle=lerp(angle,(low?-.1:1.128)+.129*d,u);
       point=lerp(point,low?1.389:.489,u);
    }
    if(spin){
       point+=spinAngle*d;arc+=spinAngle*d*.207;
    }
    const p=crewV(d*(.489+Math.sin(arc)*reach),hip+armY,.018-Math.cos(arc)*reach);
    p.lerp(crewV(.624*d,.487,-.801),slump);
    const axis=p.clone().sub(shoulder);
    if(axis.length()>1.498)p.copy(axis.setLength(1.498).add(shoulder));
    arm.position.copy(p);
    // Raising the wrist above the floor keeps even the minute hand
    // tangent to the paper at the end of a low circular sweep.
    const floor=Math.asin(clamp((.168-p.y)/(long?3.556:2.853),-1,0));
    if(low)angle=lerp(angle,floor+.037,sat(cast*1.37));
    angle=Math.max(angle,floor);
    const aim=crewV(d*Math.sin(point)*Math.cos(angle),Math.sin(angle),-Math.cos(point)*Math.cos(angle));
    const normal=crewV(-.051*d,.027,1);
    const across=aim.clone().cross(normal).normalize();
    if(across.lengthSq()<.01)across.set(1,0,0);
    normal.crossVectors(across,aim).normalize();
    arm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,aim,normal));
    arm.rotateY((long?.189:-.134)+charge*.311);
    const elbow=crewBend(shoulder,p,crewV(.824*d,-.847,.689),.744,.785);
    crewPoseLink(j['upper'+d],shoulder,elbow,1,1);
    crewPoseLink(j['cuff'+d],elbow,p,1,1);
 }
}
