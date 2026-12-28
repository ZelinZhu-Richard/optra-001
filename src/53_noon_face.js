/* The brass dial behind Oriel's face is a joint in the simulation.
   Pose + local point is also the lead calculation for a bowshot. Local
   +z points to the tip of the nose, +x to the lion's left. */
function noonPose(n,lead=0){
 const m=n.move,t=n.time+lead,a=n.age+lead;
 const entry=n.scene==='entry',turn=n.scene==='turn',home=n.scene==='won';
 const rise=entry?ss(.06,3.63,a):1,fall=home?ss(4.041,5.79,a):0;
 const stage=n.act+(turn?ss(.46,2.97,a):0);
 const twist=turn?Math.sin(Math.PI*sat(a/noonTurn)):0;
 const r=m?m.elapsed+lead-m.wind:0;
 const reach=m?ss(-m.wind,.022,r)*ss(m.active+.976,m.active*.26,r):0;
 const lean=m?ss(-m.wind,-.335,r)*ss(.16,-.292,r):0;
 const strike=m?ss(-.31,.03,r)*ss(m.active+.57,m.active*.55,r):0;
 const jaw=m&&['roar','ray','eclipse'].includes(m.kind)?reach:0;
 const paw=m?.kind==='paw'?strike:0;
 const curl=m?.kind==='scythe'?m.side*Math.sin(Math.PI*(sat(r/m.active)-.5))*reach:0;
 const mood=ss(0,.4,n.glow);
 const hurt=ss(0,.15,n.shock);
 const x=noonDial.x+Math.sin(t*.355+.36*stage)*7.3+3.74*curl;
 const z=noonDial.z+32.1+3.52*Math.sin(t*.52-1.54)+lean*2.18-jaw*3.9-twist*3.82;
 const height=11.08+1.57*stage+.78*Math.sin(t*1.51)+3.03*lean-1.12*strike+twist*5.34+hurt*.86;
 const bx=m?lerp(x,m.x+4.3*m.side,paw*.81):x;
 const drift=m?lerp(z,m.z+13.5,paw*.904):z;
 const gap=P.z+17.34-drift;
 // Never overfly the courier on the camera axis. The paw can still
 // reach the mark when the lion floats back over the incoming tide.
 const bz=drift+(gap>0?gap<4?gap*gap*.125:gap-2:0);
 const by=height-(1-rise)*21-fall*25.93+Math.sin(rise*Math.PI)*2.2-2.7*paw-(home?2.36*ss(.1,1.6,a):0);
 const yaw=Math.atan2(P.x-bx,Math.min(-4.8,P.z-bz));
 const pitch=.082+lean*-.218+strike*.16+.041*Math.sin(t*1.418)-hurt*.103+.429*fall;
 const roll=.047*Math.sin(t*1.37)+.139*curl-.22*twist+.078*paw*(m?.side||0)-.084*mood;
 const turnDial=turn?ss(.15,2.83,a):0;
 const angle=TAU*(.238*n.act+.627*turnDial)+.858*Math.sin(t*.543)+t*(n.act===0?.256:n.act===1?-.452:.698);
 const b={x:bx,y:by,z:bz,yaw,roll,pitch,angle,t,r,reach,lean,strike,jaw,paw,curl,twist,hurt,rise,fall};
 // Lift the shoulders before a low clasp would plough into the beach.
 // The paws plant independently, so the mark of the strike stays put.
 const p=noonClasp(n,b),dip=noonCoast(p.x,p.z)+2.31-p.y;
 if(dip>0)b.y+=(dip<1?dip*dip*.5:dip-.5)*ss(.69,1,rise)*ss(.21,0,fall);
 return b;
}
function noonJoint(b,x,y,z){
 // YXZ Euler, identical to the renderer.
 const v=Math.cos(b.roll)*x-Math.sin(b.roll)*y,w=Math.sin(b.roll)*x+Math.cos(b.roll)*y;
 const h=Math.cos(b.pitch)*w-Math.sin(b.pitch)*z,d=Math.sin(b.pitch)*w+Math.cos(b.pitch)*z;
 const c=Math.cos(b.yaw),s=Math.sin(b.yaw);
 return {x:b.x+c*v+s*d,y:b.y+h,z:b.z+c*d-s*v};
}
function noonClasp(n,b){
 const a=b.angle;
 const r=n.act===2?5.84+1.36*Math.cos(b.t*.918):n.act===1?7.86:7.51;
 return noonJoint(b,Math.sin(a)*r,Math.cos(a)*r,5.68);
}
function noonTarget(n,lead=0){
 return noonClasp(n,noonPose(n,lead));
}
function noonHand(n){
 const b=noonTarget(n),a=Math.atan2(P.x-b.x,P.z-b.z);
 if(P.state==='glide')return {x:P.x-.63*Math.sin(a),y:P.y+1.686,z:P.z-.63*Math.cos(a)};
 return {x:P.x-.236*Math.cos(a)-.57*Math.sin(a),y:P.y+1.145,z:P.z+.236*Math.sin(a)-.57*Math.cos(a)};
}
function noonFoot(n,b,d){
 const m=n.move,k=m?.kind==='paw'&&m.side===d;
 const up=k?ss(-m.wind,-.44,b.r)*ss(.013,-.278,b.r):0;
 const hit=k?ss(-.294,0,b.r)*ss(1.59,.18,b.r):0;
 const drift=b.curl*d;
 const p=noonJoint(b,d*(5.683+1.23*up),-8.98+up*7.78+.736*Math.sin(b.t*1.74+d*1.98)+drift*2.76,
    3.45+2.29*Math.sin(b.t*1.57+d*.89)+b.reach*2.81);
 if(hit){p.x=lerp(p.x,m.x,hit);p.z=lerp(p.z,m.z,hit);p.y=lerp(p.y,noonCoast(m.x,m.z)+1.07,hit);}
 const plant=ss(.28,.82,b.rise)*ss(.583,.137,b.fall);
 p.y+=Math.max(0,noonCoast(p.x,p.z)+.986-p.y)*plant;
 return {...p,up,hit};
}
function noonDirection(n){
 const b=noonPose(n);
 return Math.atan2(P.x-b.x,P.z-b.z);
}
