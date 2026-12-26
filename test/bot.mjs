import {boot} from './core.mjs';
export class Bot{
  constructor(day){this.W=boot(day);this.P=this.W.P;this.IN=this.W.IN;this.S=this.W.STAT;this.log=[];this.maxT=1500;this.verbose=false;}
  say(m){const l=`${this.W.clock.toFixed(0).padStart(4)}s ${m} @ ${this.P.x.toFixed(0)},${this.P.y.toFixed(1)},${this.P.z.toFixed(0)} ${this.P.state} stam ${this.P.stam.toFixed(0)}`;this.log.push(l);if(this.verbose)console.log(l);}
  tick(n=1){for(let i=0;i<n;i++){this.W.step();if(this.onTick)this.onTick();}}
  idle(sec){this.IN.x=this.IN.y=0;this.IN.sprint=false;this.tick(Math.round(sec*120));}
  face(x,z){this.IN.cam=Math.atan2(-(x-this.P.x),-(z-this.P.z));}
  dist(x,z){return Math.hypot(this.P.x-x,this.P.z-z);}
  // run toward a point; returns true when there
  go(x,z,{tol=1.2,sprint=false,time=60,until=null}={}){const t0=this.W.clock;let lastD=1e9,stuckT=0,tries=0;while(this.W.clock-t0<time){this.face(x,z);this.IN.x=0;this.IN.y=1;this.IN.sprint=sprint&&this.P.stam>25;this.tick(4);if(until&&until()){this.IN.y=0;this.IN.sprint=false;return true;}const d=this.dist(x,z);if(d<tol){this.IN.y=0;this.IN.sprint=false;return true;}
    if(d>lastD-.02){stuckT+=4/120;if(stuckT>(this.P.state==='climb'?6:1.2)){ if(++tries>5){this.say(`STUCK going to ${x.toFixed(0)},${z.toFixed(0)} d=${d.toFixed(1)}`);this.IN.y=0;return false;} /* step round it like a person would */ if(this.P.state==='climb'){this.IN.drop=1;this.tick(2);} this.IN.y=.15;this.IN.x=tries%2?1:-1;this.tick(90+tries*30);this.IN.x=0;stuckT=0;lastD=this.dist(x,z);}}else{stuckT=0;lastD=d;}}this.say('TIMEOUT to '+x.toFixed(0)+','+z.toFixed(0));this.IN.y=0;return false;}
  // walk round a centre at a fixed radius, steering continuously
  orbit(cx,cz,r,toAng,{time=40}={}){const t0=this.W.clock;while(this.W.clock-t0<time){const dx=this.P.x-cx,dz=this.P.z-cz,a=Math.atan2(dz,dx),d=Math.atan2(Math.sin(toAng-a),Math.cos(toAng-a)),R=Math.hypot(dx,dz);if(Math.abs(d)*R<.5){this.IN.y=0;this.tick(20);return true;}const sg=Math.sign(d),tx=-Math.sin(a)*sg,tz=Math.cos(a)*sg,e=(r-R)*.9,vx=tx+Math.cos(a)*e,vz=tz+Math.sin(a)*e;this.IN.cam=Math.atan2(-vx,-vz);this.IN.y=.6;if(this.P.state==='climb')this.IN.drop=1;this.tick(4);}this.IN.y=0;return false;}
  path(pts,o){for(const p of pts)if(!this.go(p[0],p[1],o))return false;return true;}
  rest(to=.98){this.IN.x=this.IN.y=0;this.IN.sprint=false;const t0=this.W.clock;while(this.P.stam<this.P.max*to&&this.W.clock-t0<12)this.tick(6);}
  use(){this.IN.use=1;this.tick(2);} grab(){this.IN.grab=1;this.tick(2);} jump(){this.IN.jump=1;this.tick(1);}
  // climb whatever is ahead until standing above yMin
  climb(yMin,{x=0,z=-45,time=40}={}){const t0=this.W.clock;let grabbed=false;while(this.W.clock-t0<time){this.face(x,z);this.IN.y=1;this.tick(3);if(this.P.state==='climb')grabbed=true;if(this.P.state==='ground'&&this.P.y>yMin){this.IN.y=0;return true;}if(grabbed&&this.P.state==='air'&&this.P.vy<-8){this.say('FELL while climbing');this.IN.y=0;return false;}}this.say('climb TIMEOUT');this.IN.y=0;return false;}
}
export function light(b){ // stand by the lamp and light it
  const {P,W}=b; {const l=Math.hypot(P.x,P.z+45)||1;b.go(P.x/l*6.4,-45+(P.z+45)/l*6.4,{tol:1,time:14});const a=Math.round((Math.atan2(P.z+45,P.x)-.2)/(Math.PI/2))*(Math.PI/2)+.2;b.go(Math.cos(a)*5,-45+Math.sin(a)*5,{tol:.6,time:12});b.go(Math.cos(a)*2.5,-45+Math.sin(a)*2.5,{tol:.5,time:12});} b.face(0,-45); b.IN.y=1;b.tick(20);b.IN.y=0; const t0=b.W.clock; while(!b.S.done&&b.W.clock-t0<150){ if(P.match<=0){b.face(0,-45);b.use();} b.tick(12);} return !!b.S.done; }
