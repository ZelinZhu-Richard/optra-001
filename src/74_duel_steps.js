/* Work in the moving duellist's space. The floor stays at y=0. A roll
   carries the right shoulder over the leading foot. The action clock
   continues to own distance, safety and recovery. */
function courtTuck(body,j,u){
 const bend=ss(0,.267,u)*ss(.943,.619,u);
 const turn=CALM?0:ss(.015,.874,u);
 const seat=ss(.147,0,Math.abs(u-.088))+.817*ss(.17,0,Math.abs(u-.866));
 // Reduced motion keeps a low, upright slip over the same distance.
 body.rotation.set(-TAU*turn-.073+(CALM?-.13:.106)*bend,.352*bend,(CALM?-.092:-.552)*bend,'YXZ');
 body.position.y=.733+(CALM?-.159:.298)*bend-.063*seat;
 j.torso.rotation.set((CALM?-.163:-.436)*bend,-.26+.149*bend,.057*bend);
 j.head.rotation.set(-.17+(CALM?.397:-.598)*bend,.092*bend,-.044*bend);
 for(const d of [-1,1]){
    const side=d<0?'L':'R';
    const curl=ss(.035,.271+.053*d,u)*ss(.947-.056*d,.624,u);
    j['l'+side].rotation.set(.28+d*.22+(CALM?.414:1.21-.27*d)*curl,0,d*(.21-.1*curl));
    j['k'+side].rotation.set(-.48+.16*d-(CALM?.69:1.32+d*.213)*curl,0,0);
    j['a'+side].rotation.set(.54+(.596-.246*d)*bend,0,d*(.359-.429*bend));
    j['e'+side].rotation.set(.74+1.317*bend,0,.29*bend);
 }
}
function courtStride(p,d,walk){
 // Half of the step is spent on the ground. Slide the boot back by
 // exactly the distance travelled, then swing it past the other ankle.
 const stride=.693;
 const cs=Math.cos(p.yaw),sn=Math.sin(p.yaw);
 const speed=Math.hypot(p.vx,p.vz)||1;
 const dx=(p.vx*cs-p.vz*sn)/speed,dz=(p.vx*sn+p.vz*cs)/speed;
 // Two shorter shuffles for a full lateral stride. Blend by heading
 // so a turn cannot skip back to an earlier point in the gait.
 const shuffle=ss(.057,.473,Math.abs(dx));
 const beat=p.moved/(2*stride),phase=d>0?.5:0;
 const reach=u=>u<=.5?.5-2*u:ss(.5,1,u)-.5;
 const raise=u=>Math.max(0,-Math.sin(TAU*u))**2;
 const a=(beat+phase)%1,b=(beat*2+phase)%1;
 const step=stride*walk*lerp(reach(a),.5*reach(b),shuffle);
 return {x:dx*step,z:dz*step,lift:walk*lerp(raise(a),.489*raise(b),shuffle),dir:dx*walk};
}
function courtBoots(r,p,pose,lost=false){
 const {j,mesh}=r,rolling=p.action==='roll';
 const u=rolling?sat(p.age/SWORD_MOVES.roll.span):0;
 const settle=rolling&&!CALM?Math.max(ss(.208,.078,u),ss(.701,.863,u)):1;
 if(!settle)return;
 const brace=p.stun>0&&!p.action&&!lost?courtShove(p):null;
 const walk=!p.action&&!lost?ss(.26,6.16,Math.hypot(p.vx,p.vz))*(1-(brace?.k||0)):0;
 const inverse=mesh.quaternion.clone().invert();
 const cut=pose?.weight||0,weight=pose?.sweep||0;
 const front=p.action==='second'?-1:1;
 const hard=+(p.action==='heavy'||p.action==='finish');
 for(const d of [-1,1]){
    const step=courtStride(p,d,walk);
    if(brace){
       const {x,z,age,k}=brace;
       const catchStep=ss(-.52,.79,d*(x-.684*z));
       const kick=ss(0,.129,age)*k;
       step.x+=kick*(.182*catchStep*x+.079*d);
       step.z+=kick*.213*catchStep*z;
       step.lift+=k*catchStep*ss(.008,.083,age)*ss(.161,.083,age)*.482;
    }
    const lead=front*d,land=ss(.533,.716,u);
    const ready=.186*(1-walk)+.135*walk+.163*Math.abs(step.dir),reach=.161*(1-walk);
    const spring=lead>0?ss(0,.27,weight)*ss(.51,.27,weight):ss(.42,.744,weight);
    const stepUp=step.lift*.224+cut*spring*(lead>0?.092:.052);
    const w=.107+stepUp+(rolling?.091*land*+(d<0)*ss(.982,.805,u):0);
    const x=d*(ready+(.04+.025*hard)*cut)+step.x;
    const z=-d*reach+step.z-cut*lead*(.052+.099*weight)+.102*cut*(1-weight);
    const foot=j['foot'+d];
    const aim=lost?crewV(d*.197,.108,d===1?-.321:.289):crewV(x,w,z);
    if(pose?.dive){
       const {leap,side}=pose.dive;
       aim.y+=(d===side?.427:.289)*leap;
       aim.z+=(d===side?-.249:.483)*leap;
    }
    const local=aim.sub(mesh.position).applyQuaternion(inverse);
    foot.position.lerp(local,settle);
    const tilt=-stepUp*1.575;
    const lift=new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt,
       -d*(.151+.217*cut)-.336*step.dir,0,'YXZ')).premultiply(inverse);
    foot.quaternion.slerp(lift,settle);
    const hip=j['thigh'+d].position;
    const pole=crewV(d*(.289+.21*cut),0,-1).applyQuaternion(inverse);
    const old=j['knee'+d].position;
    const knee=crewBend(hip,foot.position,pole,.317,.324);
    if(rolling)knee.lerp(old,1-settle);
    crewPoseLink(j['thigh'+d],hip,knee,1,.356,-d*(.103+.217*cut));
    crewPoseLink(j['knee'+d],knee,foot.position,1,.355,-d*.108);
 }
}

/* Push-offs already record the impulse in the court plane. Until
   stun ends, both components decay by the very same factor. Resolve
   that vector in the coat's own axes so a hit on the flank catches
   the outside boot, even halfway round the spinning third cut. */
function courtShove(p,yaw=p.yaw){
 const h=Math.hypot(p.vx,p.vz);
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const x=h>.0001?(p.vx*c-p.vz*s)/h:0;
 const z=h>.0001?(p.vz*c+p.vx*s)/h:1;
 const age=.24-p.stun;
 const pulse=(.81+.19*ss(0,.052,age))*ss(.24,.079,age);
 const k=pulse*(CALM?.267:1);
 return {x,z,age,k};
}
function courtStumble(actor,p){
 const {body,j,root}=actor;
 const {x,z,k,age}=courtShove(p,root.rotation.y);
 const committed=!!p.action,load=k*(committed?.338:1);
 const lag=ss(0,.11,age),push=.368+.137*lag;
 body.position.x+=x*.147*load;
 body.position.z+=z*.092*load;
 body.position.y-=(.036+.127*lag)*load;
 body.rotation.x+=z*push*load;
 body.rotation.z-=x*push*load;
 j.torso.rotation.y+=load*(.249*x+.186*z);
 j.torso.rotation.x-=.186*lag*load;
 j.head.rotation.x+=load*(.271*lag-.267*z);
 j.head.rotation.y-=.324*x*load;
 j.head.rotation.z+=.251*x*load;
 if(committed)return;
 j.aR.rotation.x=lerp(j.aR.rotation.x,.243,load);j.aR.rotation.z+=.759*load;
 j.aL.rotation.x=lerp(j.aL.rotation.x,1.208,load);j.aL.rotation.z+=.482*load;
 j.eR.rotation.x-=.383*load;
 j.eL.rotation.x+=.884*load;
 j.lR.rotation.x+=.37*load*(1-z);
 j.lL.rotation.x+=.352*load*(1+z);
 j.kR.rotation.x-=.437*load;j.kL.rotation.x-=.418*load;
}
