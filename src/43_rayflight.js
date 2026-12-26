/* A cross section is [span, nose, trailing edge, arch, camber].
   The spar passes through the arch and carries the ribs on either side.
   The lengths in the cut sheet are preserved as every hinge turns. */
const mantaRibs=[
 [0,9.45,-14.72,.34,3.02],[1.72,9.37,-13.28,.18,2.81],
 [3.44,9.11,-11.67,.08,2.34],[4.96,8.69,-10.36,-.28,1.85],
 [6.4,7.99,-9.17,-.30,1.51],[8.57,7.53,-8.04,-.26,1.28],
 [10.88,6.76,-6.83,-.05,1.11],[13.22,5.82,-6.32,.07,1.08],
 [15.35,4.66,-5.86,.17,.91],[17.72,3.51,-5.62,.3,.77],
 [20.51,2.07,-5.73,.38,.61],[22.83,.61,-5.81,.55,.57],
 [25.1,-.914,-6.1,.68,.47],[26.92,-2.56,-6.62,.87,.41],
 [28.58,-4.71,-6.84,1.12,.29],[29.66,-6.13,-6.93,1.27,.17],
 [30.08,-7.04,-7.12,1.51,.05]
];
const mantaRoot=4;
function rayHinges(beat,side,freed=0,pose=[]){
 let x=mantaRibs[mantaRoot][0],y=0;
 for(let i=mantaRoot+1;i<mantaRibs.length;i++){
    const f=(i-mantaRoot)/(mantaRibs.length-1-mantaRoot);
    const d=mantaRibs[i][0]-mantaRibs[i-1][0];
    const a=beat-2.09*f+.085*side;
    const angle=.087+.148*f+(.58+.116*f)*Math.sin(a)+.119*Math.sin(a*2+.46)
      -.114*Math.cos(beat*.784+side*.61)+freed*.147*Math.cos(f*2.38);
    x+=d*Math.cos(angle);y+=d*Math.sin(angle);
    const node=pose[i-mantaRoot-1]||(pose[i-mantaRoot-1]={});
    node.x=side*x;node.y=y;node.roll=side*angle;
 }
 return pose;
}
function rayPin(pin,y,z,out={}){
 out.x=pin.x-y*Math.sin(pin.roll);out.y=pin.y+y*Math.cos(pin.roll);out.z=z;
 return out;
}

// The nine tail ribbons share this unfolded centreline in the fight,
// the open world and the terrain-clearance tests.
const tailLinks=[32,24,24,28,28,18,18,16,16],tailTypes=[0,1,1,2,2,3,3,4,4];
const tailSpan=[28.43,21,29.5,16.78,13.45],tailBreadth=[1.11,.63,.34,.34,.262];
function foldStreamers({kind,d,n,rings},r,t,heal,wings){
 let x=kind<3?[0,4.31*d,6.32*d][kind]:0;
 let z=kind<3?[-13.86,-10.24,-8.76][kind]:0;
 let y=kind===0?.384:-.284;
 const echo=kind*1.78+.64*d;
 if(kind>=3){
    const index=kind===3?7:10;
    const pin=wings[d<0?0:1].nodes[index];
    const a=rayPin(pin,.44,mantaRibs[mantaRoot+1+index][2]+.59);
    x=a.x;y=a.y;z=a.z;
 }
 for(let i=0;i<=n;i++){
    const u=i/n,wave=r.beat-u*7.86+echo,drop=.781*ss(.33,1,u);
    const flow=kind===0?.26:.454+kind*.07;
    const a=d*(kind<3?.33:.18)+Math.sin(wave*.686)*flow;
    const b=-.47-.26*Math.sin(wave*1.21)+drop*.178-.154*Math.sin(t*1.13)+heal*.18;
    const step=tailSpan[kind]/n;
    const twist=.45*Math.sin(wave)+d*.126+Math.sin(t*1.33+u*5+echo)*.774;
    if(i){x+=Math.sin(a)*Math.cos(b)*step;y+=Math.sin(b)*step;z-=Math.cos(a)*Math.cos(b)*step;}
    const width=tailBreadth[kind]*(.927-.74*u+.67*ss(.696,.881,u))*(1-.977*ss(.9,1,u));
    for(let j=0;j<5;j++){
       const v=[-1,-.78,0,.78,1][j]*width,
          lateral=Math.cos(twist)*v,lift=v*Math.sin(twist)+(j===2?.24*width:0);
       const k=j*3;
       rings[i][k]=x+Math.cos(a)*lateral-Math.sin(a)*Math.sin(b)*lift;
       rings[i][k+1]=y+Math.cos(b)*lift;
       rings[i][k+2]=z+Math.sin(a)*lateral+Math.cos(a)*Math.sin(b)*lift;
    }
 }
}
