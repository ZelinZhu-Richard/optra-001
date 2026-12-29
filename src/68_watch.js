/* The lamp stands between four pillars, inside a ring of six hooks.
   The two east/west gaps remain clear even with every lantern lit.
   Take the one away from the courier. No turn of the live camera is
   required, even when the fire arrived by another route. */
function summitGap(p,l){
 const east=(p.x-l.x)*Math.cos(.2)-(p.z-l.z)*Math.sin(.2);
 return .2+(east>=0?-1:1)*Math.PI/2;
}
function summitPoint(l,az,r,y,x=0){
 return {x:l.x+r*Math.sin(az)+x*Math.cos(az),y:l.y+y,z:l.z+r*Math.cos(az)-x*Math.sin(az)};
}
function summitBird(t,l,a,side){
 const rise=ss(1.08,3.224,t),dart=ss(2.34,4.554,t),turn=ss(3.164,5.363,t);
 const up=ss(2.316,5.248,t);
 const h=1.12+.92*ss(-.062,.74,t)-.812*ss(.77,1.361,t)+.347*rise;
 const radius=.72+.582*ss(-.18,1.39,t)+7.839*rise-8.741*turn;
 const y=h+20.12*up+.187*Math.sin(4.51*t)*(1-dart)+1.84*ss(5.2,6.46,t);
 const across=side*(.312*Math.sin(2.312*t-.415)*(1-dart)-1.7*ss(1.94,2.93,t)*(1-dart));
 return summitPoint(l,a+side*1.396*dart,radius,y,across);
}
function summitLens(t,p,l,side,aspect){
 const a=summitGap(p,l),slim=1-ss(.48,1.25,aspect);
 const wide=ss(1.046,3.596,t),swing=ss(2.33,6.934,t),deep=ss(1.636,9.76,t);
 const az=a+side*(.053*(1-ss(.043,1.58,t))*Math.cos(3.2*t)+.325*swing+.581*deep);
 const dist=4.31+.719*ss(-.24,1.734,t)+14.89*wide+(30.74+slim*6.31)*deep;
 const alt=1.053+.366*ss(.38,1.31,t)+.171*wide+5.06*ss(2.6,4.996,t)+8.81*deep;
 const eye=summitPoint(l,az,dist,alt);
 const bird=summitBird(t,l,a,side);
 const weight=1-.084*ss(.7,2.1,t)-.916*ss(2.698,5.538,t);
 const focus=summitPoint(l,az,0,1.594+9.07*ss(2.45,5.493,t)+.87*deep);
 const look={x:lerp(focus.x,bird.x,weight),y:lerp(focus.y,bird.y,weight),z:lerp(focus.z,bird.z,weight)};
 const fov=43+12.7*ss(.646,2.314,t)-8.062*ss(5.01,8.89,t)+slim*13.536;
 return {eye,look,bird,fov,az,a};
}
function summitCamera(){
 const {eye,look,fov}=summitLens(filmT,P,LAMP,journal.wick?.fall?.side||1,camera.aspect);
 camera.fov=fov;camera.updateProjectionMatrix();
 camera.position.set(eye.x,eye.y,eye.z);camera.lookAt(look.x,look.y,look.z);
}
function summitWords(fall,missing,hooks){
 if(!fall)return [[0,3.72,'The lamp on Mount Quire is lit.'],[3.8,8.84,hooks]];
 const waiting=missing===0?'Six homes have answered. One letter remains.':
    missing===1?'One letter still needs a courier.':['','','Two','Three','Four','Five','Six'][missing]+' letters still need a courier.';
 return [[.541,3.87,'The clerk’s last spark lit Mount Quire.'],[5.36,8.85,waiting]];
}
