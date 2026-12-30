/* Orra's through ticket. Two punched scallops, a star in a red seal
   and a pair of jointed paper wings. Local +Z is the printed face. */
function fareStub(){
 const s=new Sheet(false).at(0,0,0);
 const ink=0x112f4f,moon=0xffedac,blue=0x126977;
 for(const d of [-1,1]){
    const outline=[[0,.253],[.572,.253],[.627,.183],[.627,.076],
       [.588,.063],[.556,.036],[.543,0],[.556,-.036],[.588,-.063],[.627,-.076],[.627,-.183],[.572,-.253],[0,-.253]];
    const dot=(i,k,z)=>[outline[i][0]*d*k,outline[i][1]*k,z];
    for(let i=1;i<outline.length;i++){
       const a=dot(i-1,1,0),b=dot(i,1,0),c=dot(i,.898,.011),e=dot(i-1,.898,.011);
       s.quad(a,b,c,e,i===2||i===11?0xff9822:moon);
       s.tri([d*.31,0,.012],c,e,i<7?ink:blue);
    }
    for(const y of [-.173,-.091,-.009,.073,.155]){
       s.box(d*.413,y,.017,.012,.044,.008,moon);
    }
    const x=d*.276;
    s.tri([x,-.078,.024],[x+.046,0,.024],[x,.078,.024],moon)
     .tri([x,-.078,.024],[x-.046,0,.024],[x,.078,.024],0x80eaf4);
 }
 const at=(i,r,z)=>[r*Math.cos(TAU*i/16),r*Math.sin(TAU*i/16),z];
 for(let i=0;i<16;i++){
    const f=at(i,.173,.022),g=at(i+1,.173,.022);
    s.quad(at(i,.197,.021),at(i+1,.197,.021),g,f,0xffc243);
    s.tri(f,g,[0,0,.047],i%3?0xed3f1f:0xb51d19);
    const r=j=>j%2?.052:j%4?.092:.149;
    s.tri(at(i,r(i),.054),at(i+1,r(i+1),.054),[0,0,.089],i%2?0xffcc47:0xfff8c4);
 }
 return s;
}
function farePlume(d){
 const s=new Sheet(false).at(0,0,0);
 for(let i=0;i<4;i++){
    const a=[0,.065-i*.046,.029*i],b=[d*(.752-.104*i),.593-.228*i,-.276-.138*i];
    const x=[d*(.389-.062*i),.356-i*.176,-.089-.083*i];
    const c=[d*(.348-.05*i),.177-i*.129,-.082-.084*i];
    const y=[d*(.473-.065*i),.384-i*.204,-.116-.094*i];
    s.tri(a,x,c,i===0?0xfffbcd:0x9ff8fa).tri(c,x,b,i&1?0x15a9bf:0x21c7ce)
     .tri(c,[0,a[1]-.087,a[2]],a,0x196588)
     .tri(b,y,x,0xfff3aa);
    s.tri([d*(.642-.11*i),.405-.193*i,-.207-.137*i],c,b,i===0?0xffae3b:0x126093);
 }
 return s;
}
function fareArrow(){
 const s=new Sheet(false).at(0,0,0);
 for(const d of [-1,1]){
    const tip=[0,.77,.06],tail=[d*.724,-.3,0],fold=[0,.094,.108],heel=[0,-.203,0];
    s.tri(tip,tail,fold,d>0?0xffef98:0xffffdf).tri(tail,fold,heel,d>0?0x1391b9:0x044672);
    s.tri(tip,[d*.584,-.05,.023],tail,0x6beaff);
 }
 return s;
}
function fareArt(){
 const root=branch(scene),stub=branch(root),wings=[];
 root.name='Through ticket';
 flatModel(fareStub(),stub);
 for(const d of [-1,1]){
    const hinge=branch(stub,d*.427,.087,-.049);
    flatModel(farePlume(d),hinge);wings.push(hinge);
 }
 const arrow=flatModel(fareArrow(),root);arrow.name='Meet Orra';
 const halo=gleam(0x63f2ff,2.8,.513,stub);
 return {root,stub,wings,halo,arrow,mark:{},tip:{},ring:{},at:0,ink:chaseInk(root,14,316),dots:chaseGlows(root,15,54)};
}
/* Each joint already carries two lamps. Bring up their scalloped
   streamers in sequence as the courier runs towards the guard. */
function fareLanterns(a,s,bed,r,fly,time,calm){
 const ink=a.ink,dots=a.dots,f=r.rider;
 ink.clear();dots.clear();
 if(!calm&&fly){
    // Mark the deck itself as the pierced stub folds away. These
    // brackets rotate with the roof even across a fold or a bank.
    const q=lineSpot(bed,a.u,clamp(a.v,-3.68,3.68),.23,a.ring);
    const ease=ss(0,17,s.read-s.born);
    const land=1-ss(0,115,s.until-s.read);
    const size=(s.down?1.951:1.67)*(1+.042*Math.sin(time*12)-.48*land);
    for(let i=0;i<4;i++){
       let x,y,z;
       for(let j=0;j<=9;j++){
          const turn=(i+j*.079)*TAU/4+time*.93,u=size*Math.sin(turn),v=size*Math.cos(turn);
          const X=q.x+q.ax*u+q.rx*v,Y=q.y+q.ay*u+q.ry*v,Z=q.z+q.az*u+q.rz*v;
          if(j)ink.line(x,y,z,X,Y,Z,.081,.074,i%2?0xffd165:0xa5ffff,ease);
          else dots.dot(X,Y,Z,1.137,0x74e9ff,ease*.88);
          x=X;y=Y;z=Z;
       }
    }
    dots.dot(q.x,q.y,q.z,6.31,0x46edff,.422*ease);
 }else if(!calm&&s.walk&&f&&f.u>17.1){
    const ride=ss(.849,1.739,r.aboard/120);
    for(let i=1;i<=8;i++){
       const distance=f.u-i*lineLength;
       if(distance< -3.5||distance>32)continue;
       const q=bed.joints[i],approach=ss(32,13,distance),release=ss(10,-3.5,distance);
       const light=ride*approach*(1-release),reach=ss(24,8,distance);
       for(const d of [-1,1]){
          const red=d>0?0xff6a1c:0x18bfd5;
          for(let stripe=0;stripe<2;stripe++){
             const power=light*(stripe?.7:1);
             let px,py,pz;
             for(let j=0;j<=24;j++){
                const k=j/24,tail=k*(.254+reach*.746),th=tail*1.54;
                const stir=tail*Math.sin(time*5.81+tail*10+i);
                const z=d*(6.832*Math.cos(th)+.162*stir+release*4.2*tail+.048*stripe);
                const y=1.885+(4.421+release*4.46-.4*stripe)*Math.sin(th)+.217*stir;
                const x=-.35-.646*stir-.926*tail*tail;
                const X=q.x+x*q.ax+y*q.nx+z*q.rx;
                const Y=q.y+x*q.ay+y*q.ny+z*q.ry;
                const Z=q.z+x*q.az+y*q.nz+z*q.rz;
                const w=(1.48-k)*(.048+(stripe?.01:.038));
                if(j)ink.line(px,py,pz,X,Y,Z,w,w*.99,stripe?0xfff2a7:red,power,power);
                if(!stripe&&(j===0||j%4===0)){
                   const end=j===24;
                   dots.dot(X,Y,Z,end?2.77:j?.613:3.839,end?0xffbf4b:0xffe58a,light*(end?.726:.573));
                }
                px=X;py=Y;pz=Z;
             }
          }
       }
    }
 }
 ink.finish();dots.finish();
}

/* The art rides the same triangular panels as the courier. Until the
   wheels are under us, the number is a forecast. After the crossing
   the ticket takes its position from the actual carriage. */
function fareFlight(a,s,bed,r,fly,clockTime,calm){
 const step=clockTime-a.at;
 a.at=clockTime;
 let u,v,h,size,dip,turn=0,fold=0;
 const f=r.rider;
 const pulse=calm?0:Math.sin(9.1*clockTime);
 if(fly){
    const newTrip=s.show!==a.leg||step<0||step>.26||calm;
    a.leg=s.show;
    // Damp the display within a coach. Always cross to a new one
    // immediately when the forecast changes car.
    a.u=newTrip||Math.abs(a.u-s.u)>5?s.u:damp(a.u,s.u,11,step);
    a.v=newTrip?s.v:damp(a.v,s.v,13,step);
    const fade=calm?1:ss(0,18,s.read-s.born);
    u=a.u;v=clamp(a.v*.52,-2.7,2.7);
    h=(s.down?2.12:3.77)+.162*pulse;
    dip=.146*pulse;
    fold=calm?.19:.162+.176*pulse;
    size=(s.down?1.949:1.72)*fade*ss(.22,.91,(s.until-s.read)/120);
 }else{
    a.leg=null;
    const t=r.aboard/120;
    if(a.coach!==f||t<a.aboard){
       a.coach=f;a.toss=null;
       a.startU=f.u;a.startV=f.v;
       const frame=lineSpot(bed,f.u,f.v,0,a.mark);
       const dx=-Math.sin(CAM.yaw),dz=-Math.cos(CAM.yaw);
       a.normal=dx*frame.ax+dz*frame.az;
       a.across=dx*frame.rx+dz*frame.rz;
    }
    a.aboard=t;
    if(a.toss==null&&(s.turned||t>1.83||Math.abs(f.u-a.startU)>1.39||t>.82&&!s.look)){
       a.toss=t;
       a.orbit=CAM.bearing?-CAM.bearing.dYaw:angDiff(Math.PI,Math.atan2(a.across,a.normal));
    }
    const welcome=calm?1:a.toss==null?0:ss(a.toss,a.toss+.813,t);
    const lift=calm?0:Math.sin(welcome*Math.PI);
    const tip=ss(32,16,f.u);
    // The stub springs open in the player's sight, glides round the
    // shoulder and skims the roof until the last coach comes into view.
    const lane=Math.min(12.7,Math.max(1.3,f.u-letterSeat));
    const reach=lerp(8.6,4.2,tip);
    u=f.u-Math.min(lane,reach);
    v=lerp(-.41+.727*(calm?0:Math.cos(t*2.74)),letterEdge,tip)+pulse*.194;
    h=lerp(2.932,2.767,tip)+.165*pulse;
    dip=.125*pulse;turn=-.18*lift;
    fold=.23+(calm?0:Math.sin(t*13.91)*.346);
    size=lerp(1.097,.512,tip)*(calm?1:ss(.007,.251,t))*(1+.194*lift);
    if(welcome<1){
       // Project the initial view down to the carriage. Follow the
       // optional turn, then peel away on the tangent to the next coach.
       const alpha=(a.orbit||0)*welcome;
       const x=a.normal*Math.cos(alpha)-a.across*Math.sin(alpha);
       const z=a.normal*Math.sin(alpha)+a.across*Math.cos(alpha);
       const radius=lerp(3.15,5.44,welcome),bias=ss(.37,1,welcome);
       u=lerp(f.u+radius*x-.716*z,u,bias);
       v=lerp(f.v+radius*z+.716*x,v,bias);
       h+=.49*lift;
    }
 }
 const q=lineSpot(bed,u,v,h,a.mark);
 const d=Math.hypot(q.x-camera.position.x,q.y-camera.position.y,q.z-camera.position.z);
 const k=size*ss(1.95,4.69,d);
 const m=a.stub;
 m.visible=k>.025;
 if(m.visible){
    m.position.set(q.x,q.y,q.z);
    m.quaternion.copy(camera.quaternion);
    m.rotateY(turn+.291*pulse);
    m.rotateX(.112-.157*pulse);
    m.rotateZ(dip);
    m.scale.setScalar(k);
    for(let i=0;i<2;i++){
       a.wings[i].rotation.set(-.361+.171*pulse,(i?1:-1)*(.157-.3*fold),(i?1:-1)*fold);
    }
    a.halo.material.opacity=.472+.126*pulse;
 }
 // A white and turquoise tip on the panels points toward the last
 // coach. It clears the hat in a downhill shot.
 a.arrow.visible=!fly&&!!s.walk&&f.u>18.8;
 if(a.arrow.visible){
    const m=a.arrow,p=lineSpot(bed,f.u-5.72,0,.111,a.tip);
    const z=calm?.791:.91+.116*pulse;
    m.matrixAutoUpdate=false;
    m.matrix.set(-p.rx*z,-p.ax*z,p.nx*z,p.x,-p.ry*z,-p.ay*z,p.ny*z,p.y,-p.rz*z,-p.az*z,p.nz*z,p.z,0,0,0,1);
    m.matrixWorldNeedsUpdate=true;
 }
}
let fareFilm=null;
function drawTransfer(){
 if(fareFilm)fareFilm.root.visible=false;
 if(mode!=='play'||!isAdventure()||!lanternArt?.root.visible)return;
 const s=transferView,r=caravan,q=trip.classRun;
 const fly=s.show&&s.show===q&&P.state==='glide'&&!r.rider&&(!q.end||s.down);
 const walk=r.rider&&transferOnRoof(r)&&!s.left&&r.rider.u>17.1;
 if(!fly&&!walk)return;
 if(!fareFilm)fareFilm=fareArt();
 fareFilm.root.visible=true;
 fareFlight(fareFilm,s,lanternArt.run,r,fly,clock,CALM);
 fareLanterns(fareFilm,s,lanternArt.run,r,fly,clock,CALM);
}
