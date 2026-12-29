/* The guide flies out of the small star in the Moon seal. This is the
   same folded swallow as the one summoned on a trail. Its path stays
   analytic so a missed frame cannot leave the ribbon or a hand behind. */
function dispatchOrbit(f,r,c,p){
 const slim=1-ss(.56,1.073,c.aspect);
 const k=ss(.104,.982,f),x=r.home.x-p.x,z=r.home.z-p.z;
 const angle=lerp(3.057,Math.atan2(x,z),k);
 const rail=lerp(2.927+slim*.827,Math.hypot(x,z),k);
 c.position.set(p.x+Math.sin(angle)*rail,
   lerp(p.y+1.286,r.home.y,k)+.537*Math.sin(k*Math.PI),p.z+Math.cos(angle)*rail);
 c.lookAt(p.x+.26*(1-k),p.y+1.323-.123*slim+.16*Math.sin(k*Math.PI),p.z-.137*(1-k)-1.5*k*(1-.746*slim));
 c.rotateZ(-.041*Math.sin(k*Math.PI));
 c.quaternion.slerp(r.back,ss(.739+.053*slim,.999,f));
 c.fov=lerp(39+slim*7,58,k);
}
function dispatchHand(f){
 const lift=ss(-.058,.181,f)*(1-ss(.441,.691,f));
 const raise=ss(.318,.459,f);
 return {lift,x:.642+raise*.018,y:1.319+raise*.205,z:-.248+raise*.102};
}
function dispatchPerch(r){
 const f=(filmT-dispatchBeach)/(dispatchEnd-dispatchBeach);
 const grip=dispatchHand(f),turn=ss(-.023,.161,f)*(1-ss(.552,.766,f));
 const {j}=r;
 j.neck.rotation.y=lerp(j.neck.rotation.y,-.967,turn);
 j.neck.rotation.x+=.299*turn*(ss(.306,.492,f)-.46);
 j.head.rotation.z+=.102*turn*Math.sin(f*12);
 if(grip.lift){
    const at=r.mesh.worldToLocal(crewV(P.x+grip.x,P.y+grip.y,P.z+grip.z));
    crewHillReach(r,1,at,grip.lift,crewV(1,-1,.459),-.219);
    const hand=j.hand1;
    hand.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(.089,-.274,-1.039)),grip.lift);
 }
 crewHillGaze(r,roundFilm.bird.position,turn);
}
function dispatchGlide(u,slim){
 const lift=ss(.115,.969,u);
 const bank=Math.sin(u*7.8+.261);
 const x=.031-.544*bank*(.96-.16*lift)-.098*ss(.811,1,u);
 const y=-.051+.188*Math.cos(u*6.28-.02)-.129*Math.sin(3.67*u);
 const d=2.74+5.25*u+6.74*lift;
 return {x,y,d:d*(1+.93*slim),bank,
    scale:(.913+1.348*lift)*(1-.513*ss(.89,1,u))};
}
function dispatchSweep(f,p,v){
 const hand=dispatchHand(f);
 const start=1-ss(-.041,.208,f),push=ss(.372,.722,f),run=ss(.556,1.042,f);
 const a=ss(.372,.89,f);
 const x=hand.x+start*.567+2.045*push-2.58*run;
 const y=hand.y+.073+start*.367+.952*Math.sin(Math.PI*a)+.229*run;
 const z=hand.z+.367*start-5.84*run;
 return v.set(p.x+x,p.y+y,p.z+z);
}
function dispatchBirth(t,cut,r,h,w,slim,fleck){
 const bird=r.bird;
 const follow=mode==='firstLight'&&!sparkFlight.rehearsal&&cut===2;
 bird.visible=t>2.142&&(follow||t<dispatchEnd-.132);
 if(!bird.visible)return;
 const look=bird.quaternion,bloom=r.halo;
 const f=cut===0?ss(2.142,dispatchCut,t):cut===1?(t-dispatchCut)/(dispatchBeach-dispatchCut):(t-dispatchBeach)/(dispatchEnd-dispatchBeach);
 const body=bird.position,gate=dispatchGlide(Math.max(0,cut===1?f:0),slim);
 const time=t-2.142,beat=Math.sin(time*14.41-.757);
 let scale=1,flap=.173+.641*beat;
 if(cut===0){
    const letter=r.letters[5];
    const appear=ss(.02,.369,f);
    const seat=letter.localToWorld(r.homeStar.set(.036,.011,.072));
    const d=lerp(2.86,gate.d,f);
    body.set(lerp(.32,gate.x,f)*w*d,lerp(.361,gate.y,f)*h*d,-d).applyMatrix4(camera.matrixWorld);
    body.lerp(seat,1-f);
    look.copy(camera.quaternion).multiply(Q4.setFromEuler(E3.set(.317+.477*(1-f),-1.36*(1-f)-.31,-.357+.211*f)));
    const lift=ss(.15,.88,f);
    flap=lerp(1.531,flap,lift);
    scale=appear*lerp(.026,gate.scale,ss(.112,1,f));
    bloom.material.opacity=appear*(.613+.368*Math.sin(f*Math.PI));
 }else if(cut===1){
    const {x,y,d,bank}=gate;
    body.set(x*d*w,y*d*h,-d).applyMatrix4(camera.matrixWorld);
    look.copy(camera.quaternion).multiply(Q4.setFromEuler(E3.set(.294+.25*Math.sin(5.81*f),.61*Math.cos(f*7.8+.261)-.882*(1-ss(0,.28,f)),-.096-.55*bank)));
    scale=gate.scale;
    flap*=.38+.62*Math.pow(Math.cos(4.82*f-.24),2);
    bloom.material.opacity=.51+.082*beat;
    for(let j=0;j<34;j++){
       const a=(j+.5)/34,u=Math.max(.002,f-a*.143);
       const q=dispatchGlide(u,slim),dist=Math.max(1.78,q.d-a*.29);
       const dx=a*.073*Math.cos(j*9.37+t*3),dy=a*.091*Math.sin(j*7.98+t*3);
       fleck((q.x+dx)*dist*w,(q.y+dy)*dist*h,-dist,
          dist*.0086*(1-a)*ss(.0,.18,f),j+91);
    }
 }else{
    const landing=mode==='firstLight'&&plumeLanding();
    const sweep=landing?plumeSwallow:dispatchSweep;
    sweep(f,P,body);
    const kick=ss(.302,.634,f);
    look.setFromEuler(E3.set(.17*Math.sin(17.34*f),(landing?-1.906:1.958)*(1-kick)-.371*Math.sin(kick*Math.PI),.091+.32*Math.sin(kick*Math.PI),'YXZ'));
    scale=(.466+.292*kick)*(follow?1:1-ss(.812,.964,f));
    const stay=landing?0:ss(.083,.181,f)*(1-ss(.384,.492,f));
    flap=lerp(flap,1.271+.043*beat,stay);
    bloom.material.opacity=.238+.142*kick;
    for(let j=0;j<38;j++){
       const a=(j+.5)/38,u=Math.max(0,f-a*.163);
       const q=sweep(u,P,r.homeStar);
       const s=(1-ss(.819,1,f))*ss(.291,.396,f);
       q.applyMatrix4(camera.matrixWorldInverse);
       fleck(q.x+a*.366*Math.cos(9.34*j),q.y+.41*a*Math.sin(j*4.37),q.z,s*.117*(1-a),j+84);
    }
 }
 bird.scale.setScalar(Math.max(.0001,scale));
 r.wings[0].rotation.z=-flap;r.wings[1].rotation.z=flap;
}
