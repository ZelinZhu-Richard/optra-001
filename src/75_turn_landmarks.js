/* Seen from high above, the lamp house, Dog-Ear, mill, bridge, crane
   and whale still have their original geometry. Only exaggerate the
   scale of the lamp so the player can pick it out from a full turn away. */
function bendLandmarks(stage,paint){
 const landmarks=new Sheet(false);
 const {c,p}=STATIC;
 const ground=groundAt(LAMP.x,LAMP.z);
 const tip=rectoS(LAMP.z);
 for(let i=0;i<townBoundary;i++){
    const j=i*9;
    const lamp=p[j+1]>=ground-2&&Math.abs(p[j]-LAMP.x)<7&&Math.abs(p[j+2]-LAMP.z)<7;
    const point=b=>{
       const n=j+b*3;
       let x=p[n],y=p[n+1],z=p[n+2];
       if(lamp){
          x=lerp(LAMP.x,x,1.96);y=lerp(ground,y,1.94);z=lerp(LAMP.z,z,1.19);
       }
       return [x*TURN_X,y*TURN_H+TURN_SKIN,rectoS(z)];
    };
    landmarks.tri(point(0),point(1),point(2),c[i]);
 }
 const y=ground*TURN_H+TURN_SKIN;
 const sun=pearlPaint(0xffdc66,.914);
 const old=pearlPaint(0xff8e21,.83);
 landmarks.at(0,y,tip);
 landmarks.ring(16,6.92,6.45,7.04,6.81,old,sun);
 landmarks.ring(10,1.13,2,2.22,3.81,old,sun);
 landmarks.ring(10,2.22,3.81,.04,6.71,sun,0xffffff);
 for(const e of [-1,1]){
    landmarks.tri([0,19.81,0],[7*e,18,-1],[0,17.82,-.35],dartRed);
    landmarks.tri([0,17.82,-.35],[6*e,16.45,-1],[0,16.49,-.22],sun);
 }
 paint.roof(0,tip,y+7,6.62);
 paint.roof(0,tip,y+11,3.06);
 for(const prop of [MILL,POST,DOGEAR,CRANE,WHALE]){
    const {x,z}=prop;
    const s=rectoS(z);
    paint.roof(x*TURN_X,s,turnGround(s,x*TURN_X)+(prop===WHALE?1.72:8.12),3.74);
 }
 turnMesh(stage,landmarks,stage.front);
 const bell=new Sheet(false);
 // The twin lamp hangs inside the negative impression of the summit.
 // Looking down from the flight map reveals the bracing stays and crown.
 const ice=pearlPaint(0x44f2df,.962),lacquer=0x154965,coral=0xbc483d;
 const pit=-y+2*TURN_SKIN;
 bell.at(0,pit,tip);
 bell.ring(8,9,-3,8,9,lacquer,0x366C7b).ring(8,8,9,5,10,ice,sun);
 bell.ring(8,5,10,4,29,0x4f8595,0x226976,.12);
 for(let j=0;j<4;j++)bell.ring(8,5.43-.26*j,10+5*j,5.23-.26*j,11+5*j,coral,ice);
 bell.ring(8,5,28,8,31,sun,coral).ring(8,8,31,8,32,ice);
 bell.ring(12,.24,32,3.72,37,ice,sun).ring(12,3.72,37,.12,44,sun,ice);
 bell.ring(8,9,43,.42,51,lacquer,coral,.18);
 bell.ring(8,9.4,42.3,9,43,sun);
 for(let j=0;j<8;j++){
    const a=TAU*j/8;
    bell.at(0,pit,tip,a);
    bell.box(6,37,0,.45,11,.45,j%2?lacquer:coral);
    bell.box(6,32.75,0,.85,1.54,.85,sun);
    const x=Math.cos(a)*24,s=tip+Math.sin(a)*24;
    const h=turnGround(s+TURN_SPAN,x);
    bell.at(0,pit,tip,-a);
    bell.quad([6,31,-.16],[6,31,.16],[24,h-pit+.42,.23],[24,h-pit+.42,-.23],ice);
 }
 paint.roof(0,tip,pit+46,6.82,true);
 turnMesh(stage,bell,stage.verso);
 const bloom=chaseGlows(stage.scene,8,32);
 const lit=new THREE.Vector3();
 const flames=[[tip,0,y+4.46,28,0xffbd25],[tip,0,y+12.32,8,0xff5128],
     [tip,0,pit+37,38,0x7ffffc,true],[tip,0,pit+47,19,0x38fffb,true]];
 const update=t=>{
    bloom.clear();
    for(const [s,x,h,r,color,back] of flames){
       paperCurl(s,x,h,stage.u.fClose.value,back,lit);
       bloom.dot(lit.x,lit.y,lit.z,r*(1+.065*Math.sin(t*4.62)),color,1.19);
    }
    bloom.finish();
 };
 return {update};
}
