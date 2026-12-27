/* A swift lands on the glove, then puts a folded fox to flight.
   Seconds from the first beat are the sole input. Pip touches down
   on the actual posed hand. */
function crewHillStory(time){
 const T=time%18.4;
 const on=(a,b,c,d)=>ss(a,b,T)*ss(d,c,T);
 const wave=T*Math.PI/9.2;
 return {
    T,wave,
    reach:on(0,1.66,7.15,8.76),perch:on(1.56,1.996,6.302,6.74),
    tip:on(2.829,3.977,5.915,6.713),dawn:on(9.486,10.519,12.61,14.11),
    watch:on(13.297,14.36,15.714,17.39),
    fold:on(7.69,8.313,14.134,14.77),
    jump:on(11.866,12.59,12.59,13.34),bow:on(11.31,11.728,11.889,12.275),
    beat:T*17.37,sigh:Math.sin(wave*6)
 };
}
function crewHillWatch(r,take){
 const {j}=r;
 const {T,wave,sigh,reach,tip,dawn,watch}=take;
 j.chest.rotation.set(.01+.014*sigh-.236*dawn,.169+.087*tip-.26*dawn-.312*watch,.019*sigh,'YXZ');
 j.neck.rotation.set(.134+.021*sigh-.424*dawn+.346*watch-.216*reach+.086*tip,
    .147+.395*tip-.28*reach-.214*dawn-.837*watch,-.039+.19*dawn+.156*reach-.26*tip,'YXZ');
 j.hat.rotation.z+=.061*tip;
 j.hat.rotation.x+=.13*tip+.167*dawn;
 j.hat.position.y=.119+.02*tip;
 j.skirt.rotation.x=-.094-.036*Math.cos(wave*11)-.054*dawn;
 for(const d of [-1,1]){
    const grip=crewV(d*.301,-.114-.018*d,-.072+.056*Math.sin(wave*6+d));
    const pole=crewV(.876*d,-.38,.959);
    if(d===1){
       const lift=.012*sigh-.035*ss(1.67,2.02,T)*ss(2.55,2.047,T);
       grip.add(crewV(.033,.096,-.167-.107*dawn));
       grip.y+=.056*dawn+.433*take.jump;
       grip.x+=.078*take.jump;
       grip.lerp(crewV(.347,.33+lift,-.556),reach);
       pole.y-=.816*reach;pole.z-=.741*reach;
    }else{
       const brim=crewV(-.217,.027,-.212).applyQuaternion(j.hat.quaternion).add(j.hat.position)
          .multiply(j.head.scale).applyQuaternion(j.head.quaternion).applyQuaternion(j.neck.quaternion)
          .add(j.neck.position).applyQuaternion(j.chest.quaternion);
       // Swing round the side of the head, away from the scarf.
       grip.lerp(brim,tip);
       grip.x-=.209*Math.sin(Math.PI*tip);
       pole.x-=tip*.68;
    }
    crewHillReach(r,d,grip,1,pole);
    const shoe=j['foot'+d];
    shoe.position.set(d*.181,-.626,d>0?-.159:.11);
    shoe.rotation.set(0,-d*.294,0);
    crewChain(j,d,false,crewV(d*.097,0,0),shoe.position,crewV(d*.53,0,-1),.342,.328,1,-d*.223);
 }
}
function crewHillFriend(r,take){
 const {T,wave,fold,jump,bow}=take;
 const trot=ss(7.893,9.236,T),sway=Math.sin(T*2.36);
 const x=-1.111+.257*trot-.163*jump,z=.197-.014*jump;
 const b={x,y:.348+.523*jump-.108*bow+Math.sin(Math.PI*trot)*.144,
    z,yaw:-2.41+.475*jump,age:fold*39,glow:12*fold};
 crewBeastPose(r,b,T,.859,true);
 r.mesh.visible=fold>.02;
 r.j.body.rotation.x+=.32*jump;
 r.j.face.rotation.set( .493+.052*sway-.171*jump,.157+.185*sway,-.06+.19*bow);
 r.j.brush.rotation.x=-.183-.37*jump+.137*Math.sin(wave*13);
 for(let i=0;i<4;i++){
    const off=(i<2?1:-1);
    r.j['leg'+i].rotation.x+=off*(jump*.91-.627*bow+Math.sin(Math.PI*trot)*.85);
 }
}
function crewHillPip(seat,take){
 const {T,wave,perch}=take;
 const sky=crewV(1.79,2.38,-1.51);
 let position,yaw=0,pitch=.015,scale=1.331;
 if(T<=2.03){
    const f=ss(0,1.84,T);
    position=crewV(-2.113,1.792,-.913).lerp(seat,f);
    position.y+=.264*Math.sin(1.5*Math.PI*f)*(1-f)+.117*Math.sin(7.01*f)*Math.sin(f*Math.PI);
    pitch=-.28+.293*ss(.53,1,f);
    yaw=.322+.124*ss(.61,1.86,T);
 }else if(T<=6.42){
    position=seat.clone();yaw=.446+.046*Math.sin(T*4);
 }else if(T<=11.88){
    const f=ss(6.42,7.93,T),a=T-7.93;
    position=seat.clone().lerp(crewV(-1.32+.15*Math.sin(a*3.53),1.33+.103*Math.cos(a*4.1),.117+.112*Math.sin(T*3.03)),f);
    position.y+=.351*Math.sin(f*Math.PI);
    yaw=.446+2.375*ss(6.42,6.95,T)-2.59*ss(7.1,8.21,T);
 }else{
    const f=ss(11.88,15.69,T),p=T-11.88;
    const left=crewV(-1.32+.15*Math.sin(3.95*3.53),1.33+.103*Math.cos(3.95*4.1),.117+.112*Math.sin(11.88*3.03));
    position=left.lerp(sky,f);position.x-=.48*Math.sin(Math.PI*f);position.y+=.85*ss(0,1.08,p)*(1-f);
    yaw=.231-.62*f;pitch+=.431*Math.sin(Math.PI*f);
    scale-=.54*f;
    position.lerp(crewV(-2.113,1.792,-.913),ss(15.69,18.4,T));
 }
 const reveal=ss(17.47,18.25,T)+ss(15.93,14.316,T);
 const look=perch*(.475*Math.cos(wave*8)+.54*ss(4.61,5.15,T))+.132;
 const bank=.32*Math.sin(wave*6)*(1-perch);
 if(T>15.69)scale=lerp(.791,1.331,ss(15.69,18.4,T));
 return {position,yaw,pitch,scale:Math.max(.001,scale*reveal),look,bank};
}

function crewHillGaze(r,eye,light){
 const v=r.j.head.worldToLocal(eye.clone()).normalize();
 const weight=Math.min(1,light*1.13);
 for(const d of [-1,1]){
    const k=r.j['pupil'+d],inset=.003*d;
    const x=clamp(v.x*.014*weight,-.006+inset,.006+inset);
    k.position.set(x,clamp(v.y*.009*weight,-.003,.004),-.00046);
 }
}
