/* The keeper's hawk. Join the same air current as the player, look
   back and show the upstroke a fraction before the high star. Work in
   the moving camera's frame so the two birds still fly together on a
   phone, including when the pilot banks away from the mark. */
function sparkEscort(q,h,lens){
 const {root,head}=h,t=q.t,d=q.side;
 const near=ss(13.57,15.473,t)*ss(24.418,22.29,t);
 if(!near||CALM)return;
 const enter=ss(14.692,16.07,t);
 const turn=ss(15.528,17.093,t)*ss(19.45,18.221,t);
 const lift=ss(19.31,20.286,t),swoop=ss(20.408,21.316,t);
 const arc=ss(21.13,22.889,t);
 const narrow=1-ss(.467,1.27,lens.aspect);
 const depth=18.088-6.548*turn-3.43*enter+arc*6.755;
 const y=depth*Math.tan(lens.fov*.5*DEG);
 const x=y*Math.min(1.897,lens.aspect);
 const along=1.48-.71*enter-(.112-.091*narrow)*turn+.012*lift-.275*arc;
 const rise=.367+.637*(1-enter)-.382*turn-(.561-.192*turn)*narrow*(1-arc)
    +.238*lift-.044*swoop+.133*arc;
 const at=crewV(d*x*along,y*rise,-depth).applyMatrix4(lens.matrixWorld);
 root.position.lerp(at,near);
 const reach=ss(18.74,19.541,t)*ss(20.532,19.771,t);
 const wing=ss(0,.272,t-sparkLiftStart)*ss(.8,.29,t-sparkLiftStart);
 const face=d*(.674-.487*enter+1.36*turn+.29*arc);
 const bank=d*(.427-.19*enter-.72*turn-.13*wing-.673*arc);
 const angle=new THREE.Quaternion().setFromEuler(new THREE.Euler(
    .18-.344*turn+.217*reach-.421*wing-.216*swoop,face,bank,'YXZ'));
 angle.premultiply(lens.quaternion);
 root.quaternion.slerp(angle,near);
 root.scale.setScalar(lerp(root.scale.x,(.115+.058*turn-.044*arc)*y*(1-.448*narrow-.128*turn*narrow),near));
 head.rotation.y+=d*(.912*turn+.478*reach+.521*arc)*near;
 head.rotation.x+=(turn*.257-.37*reach+.149*wing)*near;
 for(const {arm,wing:tip,foot,d:side} of h.feathers){
    const up=.081*turn+.612*reach-1.08*wing;
    foot.rotation.x-=near*(.572+.319*lift);
    arm.rotation.z+=side*up*near;
    tip.rotation.z+=side*(.268*reach-.591*wing)*near;
 }
}
// Hold the inside eye just beyond the glove. Then the two hook lines
// go taut and pull the hawk back into the old wide shot.
function sparkCover(q,h,lens){
 const t=q.saveAge,w=q.side,f=ss(1.848,.762,t);
 if(!f)return;
 const {root,head}=h,narrow=1-ss(.437,1.358,lens.aspect);
 const lift=ss(.237,.671,t),turn=ss(.536,1.261,t);
 const aid=q.save<0?ss(1.116,.357,t):0;
 const depth=5.861-.843*lift+1.436*turn+aid*1.181;
 const half=depth*Math.tan(lens.fov*DEG*.5);
 const x=-w*(.623-.068*lift+.033*turn-.147*narrow)*Math.min(1.78,lens.aspect);
 const y=.031+.189*lift-.42*narrow-.232*turn+.027*aid;
 const inside=crewV(w*.384,.161,-.747);
 const old=head.localToWorld(inside.clone()).applyMatrix4(lens.matrixWorldInverse);
 const span=-old.z*Math.tan(lens.fov*DEG*.5);
 const exit=ss(.724,1.848,t),width=Math.min(1.78,lens.aspect);
 const sweep=Math.sin(Math.PI*exit);
 const x0=lerp(x,old.x/span,exit)-w*width*sweep*(.114+.155*narrow+.173*ss(.466,.32,lens.aspect));
 // Pass around the lit glove on the outside, then rise above the
 // letter. Interpolating depth alone would take a shortcut over it.
 const up=lerp(.456+.18*narrow,old.y/span,ss(1.518,1.848,t));
 const y0=lerp(y,up,exit)-(.037+.036*narrow)*sweep;
 const range=lerp(span,half,f);
 const to=crewV(x0*range,y0*range,lerp(old.z,-depth,f)).applyMatrix4(lens.matrixWorld);
 const scale=half*(.542+.045*lift-.201*turn)*Math.min(1,.987*lens.aspect);
 const pose=new THREE.Euler(.087+.07*lift-.139*turn,Math.PI+w*(.532+.061*lift),
    w*(.081-.171*turn),'YXZ');
 const rotation=new THREE.Quaternion().setFromEuler(pose).premultiply(lens.quaternion);
 root.quaternion.slerp(rotation,f);
 root.scale.setScalar(lerp(root.scale.x,scale,f));
 head.rotation.y+=f*w*(.496+.111*lift-.136*aid);
 head.rotation.x+=f*(.143+.149*lift-.162*turn);
 // Cup a wing under the courier. The elbow goes first when the ink
 // grabs hold. The foot tucks in and the long feathers trail behind.
 const pull=ss(.663,.97,t)*ss(1.39,1.048,t);
 const fight=ss(.873,1.157,t)*ss(1.665,1.24,t);
 for(const {arm,wing,d,foot} of h.feathers){
    const under=d===-w?1:.46;
    arm.rotation.z+=d*f*(-.494*under+.137*pull-.253*fight);
    wing.rotation.z+=d*f*(-.239*under+.289*pull-.38*fight);
    foot.rotation.x-=f*(.834+.103*w*d-.381*pull);
 }
 head.rotation.z=f*w*(-.213*lift+.323*pull-.209*fight);
 head.rotation.x+=f*(.282*pull-.127*fight);
 const eye=head.localToWorld(inside);
 root.position.add(to.sub(eye));
}
function sparkNest(h,q,bird){
 const t=q.saveAge;
 const aid=q.save<0?ss(1.181,.493,t):0;
 h.leaf.nest(bird,(.461+.184*aid)*ss(1.541,.853,t));
}
function sparkBeak(h){
 return h.head.localToWorld(crewV(0,-.269,-1.267));
}

/* Vesper lends her beat. The white feather lands on the actual corner
   of the letter when the high ring turns silver. The light out on the
   far edge follows the player's own beat, including an early downstroke. */
function sparkOffering(a,q,lens,stock){
 const t=q.t,side=q.side,age=t-sparkLiftStart;
 if(CALM||t<=18.19||t>=20.93||!q.open)return;
 if(!a.gift){
    const root=branch(a.root);
    a.gift={root,lines:chaseInk(root,10,296,false,lens),shine:chaseGlows(root,11,29)};
 }
 const {root,lines,shine}=a.gift;
 root.visible=true;
 lines.clear();shine.clear();
 const wing=a.hawk.feathers[+(side<0)].wing;
 const start=wing.localToWorld(crewV(-1.64*side,.212,.828));
 const end=a.ribbons[+(side>0)].tip;
 const height=ss(.27,1.34,lens.aspect);
 const launch=ss(18.24,sparkLiftStart,t);
 const shineIn=ss(18.19,18.423,t)*ss(.619,.007,age);
 const trail=ss(18.31,18.71,t)*ss(.293,-.062,age);
 const pearl=0xfffbd2,gold=0xffad3e,ice=0x85fdfb;
 const s=new THREE.Vector3().setFromMatrixColumn(lens.matrixWorld,1);
 const u=new THREE.Vector3().setFromMatrixColumn(lens.matrixWorld,0);
 const path=(v,j)=>{
    const a=v*7.314-t*8+j*.713,r=Math.sin(v*Math.PI);
    return start.clone().lerp(end,v)
       .addScaledVector(s,r*(-1.341*height-.88+j*.237*Math.cos(a)))
       .addScaledVector(u,r*(.927*side*height+j*.241*Math.sin(a)));
 };
 if(trail>.002){
    for(let j=-1;j<=1;j++){
       let last=start;
       for(let i=1;i<=34;i++){
          const v=i/34*launch,f=i/34,k=ss(0,.213,f);
          const point=path(v,j);
          const w=(j?.012:.026)*(.73+.574*f);
          lines.line(last.x,last.y,last.z,point.x,point.y,point.z,w,w,
             j<0?ice:j?gold:pearl,k*trail*(j?.69:.989));
          last=point;
       }
    }
 }
 const bead=path(launch,0);
 if(shineIn>.001){
    a.hawk.leaf.light(-side,bead,shineIn*(launch>.74?-.94:.98));
    const {x,y,z}=bead;
    shine.dot(x,y,z,2.361,launch>.74?ice:gold,.928*shineIn);
    lines.star(x,y,z,.064,.471,pearl,shineIn,1.77*t,3);
    for(let i=1;i<=8;i++){
       const p=path(Math.max(0,launch-i*.041),i%2?1:-1);
       const k=shineIn*(1-i*.1)*launch;
       lines.star(p.x,p.y,p.z,.032*k,.162*k,pearl,k,2.36*t-i);
       shine.dot(p.x,p.y,p.z,.76,ice,k*.875);
    }
 }
 const answer=q.flow*ss(-.12,.33,age)*ss(20.93,20.163,t);
 if(stock){
    stock.uPageSpark.value.set(bead.x,bead.y,bead.z,shineIn);
    stock.uPageWing.value.set(q.beat,answer);
 }
 if(answer>.001)for(let j=0;j<2;j++){
    const {x,y,z}=a.ribbons[j].tip;
    shine.dot(x,y,z,2.94,ice,.668*answer);
    lines.star(x,y,z,.046,.291,0xd3ffff,answer,t*3.17,3);
 }
 lines.finish();shine.finish();
}

/* Draw even with the timing sight. Track the beak instead of the
   centre of the body. At the last instant she reaches for the paper
   herself if Tuck waits. This is also where the two barbs will land. */
function sparkGuard(q,h,lens){
 if(q.t<22.36||q.saveAge>=.237||CALM)return;
 const frame=ss(22.36,23.665,q.t),close=ss(24.47,27.917,q.t);
 const reach=q.save<0?ss(.001,.218,q.saveAge):0;
 const slim=1-ss(.43,1.327,lens.aspect);
 h.head.rotation.y+=q.side*(.328*close+.214*reach);
 h.head.rotation.x-=.283*reach;
 const from=sparkBeak(h),to=from.clone().applyMatrix4(lens.matrixWorldInverse);
 const half=-to.z*Math.tan(lens.fov*.5*DEG);
 const x=(.597+.086*slim-.137*close-.133*reach)*Math.min(1.733,lens.aspect);
 to.x=q.side*half*x;
 to.y=half*(.566-.338*close+.262*slim-.231*reach);
 h.root.position.addScaledVector(to.applyMatrix4(lens.matrixWorld).sub(from),frame);
}
