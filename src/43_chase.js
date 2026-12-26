/* The threadstorm. Tuck's flight plane is z=0, right is +x, up is +y.
   Carry the whole frame around Quire. Heading leads the tangent so that
   a turn reveals the island below, even at the slowest point in the arc. */
const THREAD_DT=1/120;
const STORM_X=13.2,STORM_Y=7.16,STORM_RADIUS=.519;
const stormRules=[
 {name:'Story',feathers:9,heal:2,lead:1.28,space:1.165,guard:1.96,roll:.58,reach:3.71,hp:[81,90,96]},
 {name:'Duellist',feathers:6,heal:1,lead:1,space:1,guard:1.24,roll:.423,reach:2.78,hp:[99,111,122]},
 {name:'Tempest',feathers:4,heal:1,lead:.846,space:.873,guard:.93,roll:.356,reach:2.42,hp:[124,137,154]}
];
const stormNames=['The port wing','The starboard wing','The heart'];
const stormTints=[0xff7849,0x64f5ed,0xffdc80];
function stormOrbit(t,out={}){
 const phi=.238+t*.103+.108*Math.sin(.211*t);
 const span=268+38*Math.cos(phi*2-.95)+18*Math.sin(phi*3+.27);
 out.x=span*Math.sin(phi);out.z=span*Math.cos(phi);
 out.y=104+39*Math.sin(phi*2-.54)+13*Math.cos(phi*3+.88);
 out.yaw=phi-Math.PI*.5+.298+.229*Math.sin(.137*t+.65);
 out.pitch=.062*Math.cos(2*phi-.54)-.059;
 return out;
}
function carrierPoint(o,x,y,z,v={}){
 const s=Math.sin(o.yaw),c=Math.cos(o.yaw),u=Math.cos(o.pitch),w=Math.sin(o.pitch);
 const f=w*y+u*z;
 v.x=o.x+c*x+s*f;v.y=o.y+u*y-w*z;v.z=o.z-s*x+c*f;
 return v;
}
function stormJet(level=1){
 return {x:0,y:-1.24,vx:0,vy:0,life:stormRules[level].feathers,
   roll:0,rollX:0,rollY:0,side:1,guard:0,delay:0,flash:0,grace:0,charge:0,draw:0,
   hit:0,dodge:0,cool:0,shoot:0,flare:0,bow:0,slide:0,bump:0};
}
function beginSquall(level=1,seed=1){
 if(!Number.isInteger(level)||!stormRules[level])throw Error('Unknown storm');
 const rules=stormRules[level];
 return {level,rules,seed:seed&65535,tick:0,real:0,t:0,section:0,verse:0,cycle:0,
   life:rules.hp[0],next:1.37,stageAt:0,between:0,shine:0,hit:0,fierce:0,rush:0,
   p:stormJet(level),incoming:[],bolts:[],marks:[],stars:[],id:0,
   score:{arrows:0,specials:0,glints:0,perfect:0,hits:0,cleared:0,avoided:0,
      harm:0,damage:0,moves:0,last:'',lastTime:0,cords:[]},
   hint:'',hintUntil:0,won:false,outcome:'',lastStar:-20,slow:0,stop:0};
}
function stormMark(q,what,a=q.p,size=1,shade=0){
 const e={id:++q.id,what,x:a.x,y:a.y,z:a.z||0,t:q.t,size,shade};
 q.marks.push(e);return e;
}
function stormMessage(q,text,span){
 q.hint=text;q.hintUntil=q.t+span;
}
// Motion of the kite and the three rings is shared by the sculpture,
// camera, player projectiles and the origins of its attacks.
function ravelPose(t,section=0,pass=0,u={}){
 const twirl=ss(0,.242,pass)*(1-ss(.58,1,pass)),turn=Math.sin(pass*Math.PI*2)*twirl;
 const a=.617*t+.4,b=.432*t;
 u.x=8.9*Math.sin(b)+3.72*Math.sin(a*1.61+.26)+turn*13.7;
 u.y=5.82+2.53*Math.sin(a*.844)+1.78*Math.sin(a*1.66)+twirl*6.18;
 u.z=-43.7-5.73*Math.cos(b*.745)-3.82*Math.sin(a*1.11)+twirl*23.9;
 u.yaw=-.215*Math.cos(b)-.115*Math.cos(a*1.61+.26)-turn*.272;
 u.pitch=.568+.109*Math.sin(a*1.63+.72)+twirl*.32;
 u.roll=-.23*Math.sin(b+.916)-.12*Math.sin(a*1.58)-.29*turn;
 u.beat=2.49*t+.176*Math.sin(a)+.16*section;
 return u;
}
function stormPass(q){
 return q.between>0?sat(1-q.between/3.16):0;
}
function currentRay(q,out={}){
 return ravelPose(q.t,q.section,stormPass(q),out);
}
// Translate a point on the rigid keel using the YXZ rotations of the rig.
function ravelPoint(r,x,y,z,v={}){
 const cs=Math.cos(r.roll),ss=Math.sin(r.roll);
 return carrierPoint(r,x*cs-y*ss,x*ss+y*cs,z,v);
}
const stormCords=[[-13.22,1.54,.935],[13.22,1.54,.935],[0,3.66,5.36]];
function rayBuckle(pose,index,out={},nodes=null){
 const [x,y,z]=stormCords[index];
 if(!x){out.x=x;out.y=y;out.z=z;out.roll=0;return out;}
 const pin=(nodes||rayHinges(pose.beat,Math.sign(x)))[2];
 out.roll=pin.roll;
 return rayPin(pin,y,z,out);
}
function cordAt(pose,index,out={}){
 const a=rayBuckle(pose,index);
 return ravelPoint(pose,a.x,a.y,a.z,out);
}
function stormStick(p,h){
 let x=Number.isFinite(h?.x)?clamp(h.x,-1,1):0,y=Number.isFinite(h?.y)?clamp(h.y,-1,1):0;
 if(Number.isFinite(h?.tx)&&Number.isFinite(h?.ty)){
    x=clamp((h.tx-p.x)*.54-p.vx*.031,-1,1);
    y=clamp((h.ty-p.y)*.54-p.vy*.031,-1,1);
 }
 const mag=Math.max(1,Math.hypot(x,y));
 return {x:x/mag,y:y/mag};
}
function jetStep(p,x,y,dt){
 const k=1-Math.exp(-dt*11.63);
 p.vx+=(x*13.32-p.vx)*k;p.vy+=(y*11.88-p.vy)*k;
 const dash=p.roll>0?21.63*ss(0,.445,p.roll):0;
 p.x+=dt*(p.vx+p.rollX*dash);p.y+=dt*(p.vy+p.rollY*dash);
 if(Math.abs(p.x)>STORM_X){p.x=Math.sign(p.x)*STORM_X;p.vx=0;}
 if(Math.abs(p.y)>STORM_Y){p.y=Math.sign(p.y)*STORM_Y;p.vy=0;}
 p.roll=Math.max(0,p.roll-dt);p.guard=Math.max(0,p.guard-dt);
 p.grace=Math.max(0,p.grace-dt);
}
function stormRoll(q,x,y){
 const p=q.p;
 if(p.delay>0||q.between>0||q.outcome)return false;
 let len=Math.hypot(x,y);
 if(len<.13){x=p.x>0?-1:1;y=0;len=1;}
 p.side=Math.abs(x)>.1?Math.sign(x):p.x>0?-1:1;
 p.rollX=x/len;p.rollY=y/len;
 p.roll=.537;p.delay=q.level===0?.79:1.07;p.guard=q.rules.roll;
 p.dodge=.219;p.slide=1;p.grace=.238;
 stormMark(q,'roll',p,p.side);
 return true;
}
function chargeWind(q,perfect=false){
 const p=q.p;
 p.charge=Math.min(2,p.charge+1);p.flare=.43;
 if(perfect){
    q.score.perfect++;q.slow=.636;
    stormMark(q,'perfect');stormMessage(q,'Perfect roll',.91);
 }else{
    q.score.glints++;stormMark(q,'caught');stormMessage(q,'Star arrow ready',1.11);
 }
}
// Match the transform order of the shoulder, elbow and hand. Recording
// this origin keeps even an arrow fired in a barrel roll on the string.
function stormBrace(p,t,calm=false){
 const drift=p.vx/13.32,lift=p.vy/11.88,idle=Math.sin(t*4.32);
 const u=ss(0,.537,p.roll),furl=Math.sin(Math.PI*u);
 const spin=calm?p.side*furl*.21:p.side*TAU*u;
 return {
    drift,lift,idle,furl,
    body:[-.294+.182*p.bump,0,.106*drift],
    torso:[-.125+.04*idle,-.241+p.bow*.42,-.046*drift],
    shoulder:[1.54-.33*p.bow,-.12,.342],
    elbow:[.16+p.bow,.096,-.198],
    pitch:lift*.25+(calm?0:p.bump*.18)+.031*idle,
    yaw:-.273*drift,roll:-.479*drift+spin+.028*Math.sin(t*2.17)
 };
}
function threadOrigin(p,t,calm=false){
 const rig=stormBrace(p,t,calm);
 let x=0,y=-.262,z=-.036;
 function joint([a,b,c],dx,dy,dz){
    const i=x*Math.cos(c)-y*Math.sin(c),j=x*Math.sin(c)+y*Math.cos(c);
    const k=z*Math.cos(b)-i*Math.sin(b);
    x=dx+i*Math.cos(b)+z*Math.sin(b);
    y=dy+j*Math.cos(a)-k*Math.sin(a);
    z=dz+j*Math.sin(a)+k*Math.cos(a);
 }
 joint(rig.elbow,0,-.24,0);
 joint(rig.shoulder,.25,.4,0);
 joint(rig.torso,0,0,0);
 joint(rig.body,0,-.292,.028);
 rig.x=p.x;rig.y=p.y;rig.z=0;
 return ravelPoint(rig,x,y,z);
}
function releaseThread(q,heavy){
 const p=q.p;
 const side=q.score.arrows%2?-.317:.317;
 const s={id:++q.id,...threadOrigin(p,q.t),side,heavy,section:q.section,
    start:q.t,life:heavy?.41:.297};
 q.bolts.push(s);
 if(heavy){p.charge--;p.bow=.475;p.cool=.515;q.score.specials++;}
 else p.bow=.135;
 p.shoot=heavy?.296:.207;
 q.score.arrows++;stormMark(q,heavy?'release':'loose',s);
}
function threadPosition(b,knot,t,out={}){
 const f=sat((t-b.start)/b.life),arc=4*f*(1-f),u=f*(.636+.364*f);
 out.x=lerp(b.x,knot.x,u)+arc*b.side*(b.heavy?2.66:1.69);
 out.y=lerp(b.y,knot.y,u)+arc*(b.heavy?2.7:1.14);
 out.z=lerp(b.z,knot.z,f);
 return out;
}
function cutStormCord(q,knot){
 const i=q.section,p=q.p;
 q.score.cords.push(q.real);
 q.life=0;q.shine=1;q.rush=.37;q.stop=.047;
 q.next=Infinity;q.between=3.16;
 q.incoming.length=q.bolts.length=q.stars.length=0;
 p.grace=p.dodge=0;
 stormMark(q,'part',knot,2.49,i);
 if(i===2){
   q.outcome='won';q.won=true;q.between=0;
 }else{
   p.life=Math.min(q.rules.feathers,p.life+q.rules.heal);
   p.delay=p.hit=0;
   stormMessage(q,i===0?'One cord cut':'One last cord',2.3);
 }
}
function stepThreads(q){
 let w=0;
 for(const s of q.bolts){
    if(q.t-s.start<s.life){q.bolts[w++]=s;continue;}
    const knot=cordAt(currentRay(q),s.section);
    const impact=s.heavy?18:1;
    q.score.hits++;q.score.damage+=Math.min(impact,q.life);q.life-=impact;
    q.hit=s.heavy?.28:.104;
    if(s.heavy){
       q.shine=.52;q.rush=.28;
       for(const b of q.incoming)if(!b.clear&&b.at>q.t-.1){
          b.clear=true;q.score.cleared++;
       }
       stormMessage(q,'Sky cleared',.83);
    }
    stormMark(q,s.heavy?'split':'nick',knot,s.heavy?1.86:.59,s.section);
    if(q.life<=0){cutStormCord(q,knot);return;}
 }
 q.bolts.length=w;
}
