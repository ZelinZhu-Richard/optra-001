/* One common brass ring. Hands meet on opposite sides, then the
   courier releases. The lamp never snaps from one skeleton to another. */
function wickPassing(time,gift,calm=false){
 const t=calm?4.1:time,g=gift;
 const h=calm?.13:1;
 const enter=ss(.18,2.154,t),left=ss(.098,1.784,t);
 const offer=ss(-.012,1.258,g),take=ss(.213,1.281,g);
 const carry=ss(1.683,3.271,g),back=ss(1.618,2.814,g);
 const hold=ss(2.916,4.026,g)*ss(7.397,6.116,g);
 const glow=ss(1.213,2.716,g);
 const open=ss(.068,.991,t);
 const wave=Math.cos(1.931*t),swing=Math.sin(4.185*t)*h;
 const breathe=.016*wave*h;
 const cross=ss(1.352,1.633,g);
 const x=-.605-.817*(1-left),z=.093+.153*(1-left);
 const X=.604+.304*(1-enter),Z=-.028-.927*(1-enter);
 const present=offer*(1-carry);
 const light=crewV(lerp(lerp(x+.394,-.021,offer),X-.383,carry),
    1.092+.119*present+.029*hold+.083*Math.sin(carry*Math.PI)+breathe,
    lerp(lerp(z+.342,.216,offer),.346,carry));
 const bow=ss(1.725,2.816,g)*ss(4.265,3.29,g);
 const tilt=.223*present;
 return {t,g,h,enter,left,offer,take,carry,back,hold,glow,open,cross,wave,swing,light,bow,
    from:{x,z,yaw:-2.117+.401*(1-left)+.142*offer-.137*back,step:left,pitch:-.036-tilt-.062*(1-left)},
    to:{x:X,z:Z,yaw:1.983+.681*(1-enter)-.061*take+.241*hold,step:enter,pitch:-.03-tilt-.096*bow}};
}
function wickAtDoor(r,o,clerk){
 const {swing,offer,carry,take,back,bow,hold,h,t}=o;
 const a=clerk?o.to:o.from;
 const j=r.j,direction=clerk?1:-1,step=a.step;
 const walk=Math.sin(Math.PI*step);
 const arm=-direction;
 r.mesh.position.set(a.x,0,a.z);
 r.mesh.rotation.y=a.yaw;
 const sway=h*.026*Math.sin(t*2.181)+walk*.039*Math.sin(step*TAU*2);
 const near=clerk?take*(1-carry):offer*(1-back);
 const move=clerk?-.074*near-.041*hold:-.071*near;
 j.hip.position.set(0,.739+.028*walk*Math.sin(step*TAU*2)+sway*.06,move);
 j.hip.rotation.set(0,0,sway);
 j.chest.position.copy(j.hip.position);
 j.chest.rotation.set(a.pitch,-direction*.042*(1-walk),.631*sway,'YXZ');
 const lamp=clerk?ss(.556,1.823,t)*(1-ss(3.343,4.611,o.g)):ss(.24,1.026,o.g)*(1-ss(2.126,3.967,o.g));
 const speak=clerk&&(t>1.513&&t<3.268&&o.g<0||o.g>=3.62&&o.g<6.7);
 const look=clerk?-.369:-.443;
 j.neck.rotation.set(-a.pitch*1.03-.341*lamp+.031*swing+.045-.119*bow,
    -direction*(.185-.246*lamp-.068*hold)+look*walk*.153,-direction*.063+sway,'YXZ');
 j.head.rotation.set(.024*swing,.026*Math.sin(t*2.76),.032*Math.cos(t*2.113));
 crewFacePose(r,t+.534*direction,.11-.162*offer,speak?.62*(.546+.46*Math.cos(29*t)):.031);
 if(clerk){
    j.bob.rotation.set(.236*swing-.22*walk,.047*Math.cos(t*2),.237*swing);
    j.cap.rotation.z=-.046*swing;
    j.mouth.scale.x+=.21*carry;
 }else{
    j.pack.rotation.set(-.081+.031*swing,0,.224*sway);
    j.skirt.rotation.set(-.036-.144*walk,0,.023*swing);
    j.knot.rotation.x=.195*sway;
 }
 for(const d of [-1,1]){
    const nearHand=d===arm;
    const start=crewV(.097*d,0,0).applyQuaternion(j.hip.quaternion).add(j.hip.position);
    const stride=walk*Math.sin(step*TAU+.5)*d;
    const boot=j['foot'+d];
    boot.position.set(d*.131,.093+.093*Math.max(0,stride),-.064*arm*d+.203*stride);
    boot.rotation.set(-.138*Math.max(0,stride),-.183*d,.007*swing);
    crewChain(j,d,false,start,boot.position,crewV(.08*d,.073,-1),.361,.362,1,-d*.078);
    const wait=clerk?
       (nearHand?crewV(d*.307,.751,-.195):crewV(d*.103,.926+.104*offer,-.212)):
       (nearHand?crewV(d*.171,1.024,-.267):crewV(d*.318,.665,-.103));
    wait.z+=.087*stride;
    if(nearHand){
       // Draw a world point back into each figure's local IK frame.
       const pin=o.light.clone();pin.x+=direction*.039;pin.y+=.014*direction;
       const wrist=pin.sub(r.mesh.position).applyAxisAngle(crewUp,-a.yaw);
       const grip=clerk?take:1-back;
       wait.lerp(wrist,grip);
       wait.y+=.091*grip*(1-grip);
    }
    crewHillReach(r,d,wait,1,crewV(d*.285,-.762,.167),d*.207);
 }
 r.show.set(1,0,.023+.067*near,0);
}
function wickShareLight(v,o){
 wickAtDoor(v.tuck,o,false);wickAtDoor(v.clerk,o,true);
 const turn=-.314+.349*o.take+.387*o.carry+.023*o.swing;
 wickHold(v.lamp,o.light,.193,.061*o.swing-.061*o.bow,turn,.055*o.swing-.176*o.offer*(1-o.take));
}
