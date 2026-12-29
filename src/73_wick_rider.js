/* Tuck lets the swallow steer with its shoulders. He braces on the
   left rein and swings the lamp with his right arm. The same ring can
   pass between hands at the door, without a jump in the handle. */
function wickHold(lamp,grip,size,x,y,z){
 const a=lamp.root;
 a.scale.setScalar(size);a.rotation.set(x,y,z,'ZXY');
 a.position.set(0,-1.444*size,0).applyQuaternion(a.quaternion).add(grip);
 lamp.knot.rotation.set(-x*.433,y*.325,-z*.623);
}
function wickRiderPose(v,q,p){
 const r=v.rider,{j}=r,t=q.time;
 const dash=ss(-2.1,-.21,t)*ss(66.47,62.86,t);
 const h=q.calm?.34:1,beat=Math.cos(t*5.526)*h;
 const strike=q.strike*h,lift=q.rise*h;
 const bank=p.bank,turn=q.turn;
 const lean=.132+(.211+.123*q.tail)*dash+.033*beat-.343*strike;
 j.hip.position.set(0,.464+.011*beat,-.032);
 j.hip.rotation.set(.034,.03*turn,-.036*bank);
 j.chest.position.copy(j.hip.position);
 j.chest.rotation.set(-lean,-.28*turn+.213*strike,-bank*.231,'ZXY');
 j.skirt.rotation.set(-.137,.037*beat,.043*turn);
 j.neck.rotation.set(lean*.784+p.pitch*.14,-.248*turn-.406*(1-dash),-bank*.27);
 j.head.rotation.set(.037*Math.cos(3.1*t)+.103*strike,.043*beat,.037*beat);
 j.pack.rotation.set(-.069-.071*(beat+strike),.062*turn,-.084*turn);
 crewFacePose(r,t,dash*.33+.51*strike,.412*lift);
 for(const d of [-1,1]){
    const foot=j['foot'+d];
    const seat=crewV(.097*d,0,0).applyQuaternion(j.hip.quaternion).add(j.hip.position);
    foot.position.set(d*(.483+.034*strike),-.019-.023*d*bank,-.211+.045*turn);
    foot.rotation.set(-.308,-.27*d,.321*d);
    crewChain(j,d,false,seat,foot.position,crewV(d*1.016,.119,-.962),.361,.362,1,-d*.078);
    const base=crewV(.193*d,.396,0).applyQuaternion(j.chest.quaternion).add(j.chest.position);
    const at=d<0?crewV(-.245,.621+.058*lift,-.621):crewV(.711,.968+.343*strike+.094*lift+.034*beat,-.294-.227*strike);
    at.sub(base).clampLength(0,.589).add(base);
    crewHillReach(r,d,at,1,crewV(.186*d,-.704,.239),d*.276);
    if(d>0)wickHold(v.lamp,at,.226,-.208-.054*beat+.341*strike,-.496+turn*.381,-bank*.876+.072*Math.cos(3.1*t));
 }
 r.show.set(1,.217*strike,.017+.065*q.tail,0);
}
function wickNeckerchief(v,q,p){
 const {j}=v.rider,t=q.time,k=j.knot.position.clone().applyQuaternion(j.chest.quaternion).add(j.chest.position);
 const h=q.calm?.33:1;
 for(const [a,scarf] of v.silk.entries()){
    const m=scarf.segments,edge=a===2,second=a===1;
    const len=second?1.684:2.534;
    for(let i=0;i<=m;i++){
       const u=i/m,f=u*len;
       const flap=Math.sin(6.52*t-f*4.57+(second?2:0))*h;
       const skew=-.65*p.bank+flap*.542;
       const x=k.x+u*(p.bank*.671+(second?-.117:.184)+.108*Math.sin(3*t-3*f));
       const y=k.y+f*(.082+.093*q.tail+(second?-.057:0))+.156*u*flap+.081*Math.sin(f*1.432);
       for(let d=0;d<2;d++){
          const offs=(edge?.041+d*.012:(d-.5)*(second?.092:.133))*(1-.43*u);
          scarf.p.setXYZ(2*i+d,x+offs*Math.cos(skew),y+Math.sin(skew)*offs+(edge?.003:0),k.z+f);
       }
    }
    scarf.p.needsUpdate=true;
 }
}
