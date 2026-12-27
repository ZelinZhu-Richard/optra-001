/* Trace the wing tips in world space so a roll actually braids the
   two contrails. Each sample retains the orientation at emission. */
function crewWingPoint(r,x,y,z){
 const q=new THREE.Euler(r.pitch,r.yaw,r.bank+crewWingSpin(r),'YXZ');
 return crewV(x,y,z).applyEuler(q).add(crewVec(r));
}
function crewSkyWake(fx,v,q){
 const f=q.plane,a=crewLead(q),r=v.lark;
 if(!f||!r)return;
 const {paint,add}=fx,light=crewDyeFor(a.slot,'bright');
 const moment=f.age;
 const t=ss(0,54,moment);
 const h=a.y-f.ground,fade=ss(48,0,h);
 if(fade>.021){
    const center=crewV(a.x,f.ground+.059,a.z);
    const width=(2.773+3.463*f.open)*(.93+.004*h);
    paint.card(center,width,2.993,0x09162b,.481*fade,7,a.yaw,crewAside,crewBack);
    paint.card(center,width*.186,3.951,0x09162b,.38*fade,7,a.yaw,crewAside,crewBack);
 }
 if(r.living){crewPiperWake(fx,q,r);return;}
 const trails=f.trails,paintNo=r.paint,seal=crewLarkColor(paintNo);
 for(const side of [-1,1]){
    const glow=paintNo?(side<0?seal.water:seal.glass):(side<0?0xff6636:0x63f7e5);
    if(paintNo){
       const at=paintNo===2?crewV(1.467*side,-.247,-.241):paintNo===3?
          crewV(side*1.294,.406,-.279):crewV(1.179*side,.312,-.431);
       r.j['tip'+side].localToWorld(at);
       add.card(at,.784,.711,glow,f.open*.753);
       if(paintNo===2)add.card(at,.231,.978,crewGold,f.open*.713);
       if(paintNo===3)crewCloudCircle(fx,at,.347,crewGold,.853*f.open,.031,q.t*side*.035,3.719);
    }
    const engine=r.j['engine'+side].localToWorld(crewV(0,0,.548));
    const flame=crewV(0,0,.29+f.thrust*.547).applyQuaternion(r.root.quaternion).add(engine);
    const plume=t*(.269+f.thrust*.661);
    add.card(engine,.773,.731,light,plume*.78);
    add.dash(engine,flame,.211,light,plume,.013);
    add.dash(engine,flame,.08,crewShine,plume,.021);
    const blink=ss(.217,.09,Math.abs(f.age%193/193-.63));
    let p=r.j['tip'+side].localToWorld(crewV(1.377*side,.358,-.649));
    add.card(p,.44,.366,glow,f.open*(.326+.667*blink));
    if(CALM||f.open<.64)continue;
    let prev=ss(9,29,f.speed)*.421+.32;
    const max=26+Math.floor((f.thrust*.669+(f.roll?.276:0))*15);
    for(let n=trails.length-1,i=0;n>=0&&i<max;n--,i++){
       const w=trails[n],age=q.t-w.t;
       if(w.t-f.at<23)break;
       const b=crewWingPoint(w,3.164*side,.573,-.403);
       b.x+=age*.0036*q.climate.windX;b.z+=age*.0036*q.climate.windZ;
       const amount=(1-i/max)**2*ss(23,93,w.t-f.at);
       const size=.035+.129*i/max;
       const hue=paintNo===4?[seal.water,seal.glass,seal.tomato,seal.poppy][(i>>2)%4]:paintNo?glow:0xfffcde;
       paint.dash(p,b,size,w.roll?glow:hue,.783*prev,.737*amount,0);
       if(paintNo===4){
          add.dash(p,b,size*2.796,hue,.581*prev,.583*amount,3);
          if(!(i%4)){
             const s=hash2(side,w.t);
             const star=b.clone();star.y+=.567*Math.sin(s*TAU)*i/max;
             add.card(star,.524,.143,seal.white,amount*.943,1);
             add.card(star,.093,.48,hue,amount*.977,1);
          }
       }
       if(w.roll||f.thrust>.83)add.dash(p,b,size*2.49,w.roll?glow:light,.449*prev,.466*amount,3);
       prev=amount;p=b;
    }
 }
 if(moment<153&&!f.air){
    for(let k=0;k<19;k++){
       const u=sat((moment-k*2.961)/91),alpha=ss(.98,.24,u)*ss(0,.13,u);
       const face=k*2.342,rr=(.351+u*(2.871+1.443*hash2(k,254)));
       const b=crewV(f.startX+Math.sin(face)*rr,f.base+.32+u*2.11+Math.sin(Math.PI*u)*2.313,f.startZ+Math.cos(face)*rr);
       const col=k%3===0?0xeb391b:k%3===1?crewShine:crewGold;
       paint.card(b,.133,.364,col,alpha,1,.931*k+6.431*u);
       add.card(b,.357,.49,col,alpha*.292);
    }
 }
}
