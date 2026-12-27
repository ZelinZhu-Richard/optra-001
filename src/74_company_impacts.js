/* Event particles use the event id as their seed. Pausing, HDR
   capture and frame skips cannot change which direction a spark flew. */
function crewSplinters(fx,o,seed,t,n,h,hot,speed,size=.061,drift=0,paper=false){
 const {add,paint}=fx;
 const amount=fx.level>0?n:Math.ceil(n*.59);
 for(let i=0;i<amount;i++){
    const key=seed*1027+i;
    const u=hash2(key,1),v=hash2(key,2);
    const phase=t*(.77+.66*v);
    if(phase>=1)continue;
    const r=(speed*.23+u*speed*.77)*phase*(1.59-.59*phase);
    const theta=i*2.39996+seed*1.31+v*.622;
    const lift=(hash2(key,5)-.326+drift)*speed;
    const y=lift*phase-.31*speed*phase*phase;
    const d=crewPolar(o,theta,r,y);
    const k=ss(1,.326,phase),w=(.54+hash2(key,3))*size;
    const color=i%3===0?hot:h;
    if(paper){
       const spin=theta+phase*8;
       if(d.y<o.y-.33)continue;
       paint.card(d,w*(.36+.47*Math.abs(Math.cos(spin))),w*1.392,i%5?color:crewEdge,k,0,spin);
       if(i%3===2)add.card(d,w*2.84,w*2.84,hot,k*.51);
    }else{
       const last=crewPolar(o,theta,r*(.71+.15*phase),y*.78);
       add.dash(last,d,w*.54,color,k*.79,k,3,.198,hot);
       if(i%3===1)add.card(d,w*1.86,w*1.86,hot,k*.756);
    }
 }
}
function crewFlair(fx,o,turn,k,w,h,hot){
 if(k<=.01)return;
 const {add}=fx;
 add.card(o,w*.87,w*.87,h,k*.943);
 add.card(o,w*1.57,w*.134,hot,k,5,turn);
 add.card(o,w*.121,w*.631,h,k*.812,5,turn);
}
function crewHitMark(fx,q,e,age){
 const {add}=fx;
 const strike=e.type==='strike',block=e.type==='block',hurt=e.type==='hurt';
 const hot=block?0xffdfa2:hurt?0xffc9c1:crewDyeFor(e.slot,'bright');
 const h=block?0x95e3ea:hurt?0xf71a41:crewDyeFor(e.slot);
 const strong=!block&&e.hard;
 const v=strong?1.25:block?.77:e.passive?.64:1;
 const pos=crewVec(e.contact||e);
 if(hurt)pos.y+=.93;
 if(!e.contact&&strike){
    // Surface of a body instead of its interior for an area impulse.
    const a=q.foes.find(o=>o.id===e.foe);
    if(a){pos.x+=Math.sin(e.dir)*a.r;pos.z+=Math.cos(e.dir)*a.r;}
 }
 const t=sat((age+1)/(strong?51:36)),turn=e.id%2?.783:-.734;
 const k=ss(.597,0,t);
 const r=v*(.61+.54*ss(0,.26,t));
 crewFlair(fx,pos,turn,k,r,h,hot);
 if(k>0&&e.hard){
    for(const a of [-1,1]){
       const aim=pos.clone().addScaledVector(add.across,a*r*1.651).addScaledVector(add.up,turn*.629*r*a);
       add.dash(pos,aim,.118,h,k,0,3,.122,hot);
    }
 }
 crewSplinters(fx,pos,e.id,t,strong?21:e.passive?7:12,h,hot,v*1.816,.063);
}
function crewRingMark(fx,q,e,age){
 const {add}=fx;
 const c=crewDyeFor(e.slot),h=crewDyeFor(e.slot,'bright');
 const s=sat(age/55),u=1-(1-s)**3,mid=crewPrintAt(fx,e.x,e.z);
 const k=ss(1,.131,s),r=e.r*u;
 if(s>0){
    crewMarkArc(fx,add,mid,r-.267*k,r,c,k*.78,0,Math.PI,.079,35,4);
    crewMarkArc(fx,add,mid,.81*r-.034,.81*r,h,k*.86,0,Math.PI,.104,35);
 }
 crewSplinters(fx,mid,e.id,s,33,c,h,e.r,.086,.425);
}
function crewInkMix(fx,q,e,age){
 const {paint,add}=fx;
 const slot=e.slot,c=crewDyeFor(slot),h=crewDyeFor(e.other);
 const u=sat(age/107),k=ss(1,.079,u),speed=e.pair===1?4.22:e.pair===4?6.81:3.67;
 const x=crewPrintAt(fx,e.x,e.z,.11);
 if(u<.513)crewFlair(fx,e,e.id*.82,ss(.513,0,u),2,c,h);
 for(let j=0;j<2;j++){
    const rad=speed*(1-(1-u)**(j?2:3));
    const s=e.id+j*Math.PI+u*3.142;
    const a=j?c:h;
    crewArc3D(add,x,.83*rad,rad,a,k*.732,s,1.54,.067+u*.48,23,.083,4);
    crewArc3D(add,x,rad+.075,rad+.112,a,k,s,1.45,.067+u*.48,19,.083);
 }
 crewSplinters(fx,e,e.id,u,19,c,h,2.51,.093,.48);
 if(e.pair===1){
    for(let j=0;j<(fx.level?22:12);j++){
       const z=e.id*100+j,t=(u-hash2(z,1)*.169)*1.204;
       if(t<0||t>1)continue;
       const f=.52+hash2(z,3);
       const p=crewPolar(x,j*2.4,.36+3.66*ss(0,1,t),.34+t*4.79*f),r=(.34+.9*t)*f;
       paint.card(p,r,r*1.89,0xf4fbff,.41*k,2);
       add.card(p,r,r,0xa6deff,.11*k,2);
    }
 }
 if(e.pair===2||e.pair===5){
    const etch=e.pair===5,n=etch?7:10;
    for(let i=0;i<n;i++){
       const a=i*TAU/n+u*(etch?.77:.26);
       const p=crewPolar(x,a,.851+u*.734),t=crewPolar(x,a+TAU/n,1.343-u*.316,2.674*k);
       add.dash(p,t,.067,i%2?c:h,k,k*.341,3,.374);
    }
 }
}
function crewHits(fx,q){
 const {paint,add}=fx;
 for(let i=q.events.length-1;i>=0;i--){
    const e=q.events[i],age=q.t-e.t;
    if(age>205)break;
    const type=e.type;
    if(age<84&&(type==='ninthSeal'||type==='ninthMend')){
       crewNinthBloom(fx,e,age);continue;
    }
    if(age<69&&(type==='foldCall'||type==='foldStrike'||type==='foldEcho'||type==='catchStar')){
       crewBeastBurst(fx,e,age);continue;
    }
    if(age<81&&e.role>=4&&e.role<8)crewSecondImpact(fx,e,age);
    if(age<54&&(type==='strike'||type==='block'||type==='hurt')){
       crewHitMark(fx,q,e,age);continue;
    }
    if(type==='signBreak'&&age<61){
       const c=CREW_CAST[e.slot],t=age/61;
       crewSplinters(fx,e,e.id,t,14,c.color,c.bright,1.89,.102,.116,true);
       crewFlair(fx,e,.059,ss(.61,0,t),1.136,c.color,c.bright);
       continue;
    }

    if(type==='mix'&&age<107){crewInkMix(fx,q,e,age);continue;}
    if(type==='ring'&&age<55){crewRingMark(fx,q,e,age);continue;}
    if(type==='defeat'||type==='break'||type==='fall'||type==='change'){
       const defeat=type==='defeat'||type==='fall',boss=e.boss||type==='change';
       const t=sat(age/(boss?204:defeat?149:74));
       if(t>=1)continue;
       const p=crewVec(e);p.y+=boss?1.863:.896;
       const speed=boss?6.51:defeat?3.65:2.659;
       const hot=defeat?0xffebca:0xffce46;
       const c=type==='change'?0xea1635:defeat?0xd54136:0xe49351;
       crewSplinters(fx,p,e.id,t,boss?72:39,c,hot,speed,.102,.286,true);
       crewSplinters(fx,p,e.id+1,t*1.193,boss?42:19,c,hot,speed*1.13,.077,.193);
       crewFlair(fx,p,.111,ss(.352,0,t),boss?3.68:1.69,c,hot);
       if(boss){
          const r=ss(.01,.757,t)*9.31;
          crewMarkArc(fx,add,e,r-.411,r,c,ss(.895,.41,t)*.84,0,Math.PI,.067,49,4);
       }
       continue;
    }
    if(age>87)continue;
    if(['tag','parry','perfect','cross','shield','absorb','mend','revive','repair','release'].includes(type)){
       const switchIn=type==='tag',heal=type==='mend'||type==='repair'||type==='revive';
       const guard=type==='shield'||type==='absorb',brilliant=type==='cross'||type==='perfect'||type==='parry'||e.timed;
       const t=sat((age+1)/(brilliant?84:switchIn?44:heal?74:38)),k=ss(1,.28,t);
       if(k<=0)continue;
       const c=heal?0x61fbd2:guard?0xffc428:crewDyeFor(e.slot),hot=heal?0xe2fffc:brilliant?0xfff9ba:crewDyeFor(e.slot,'bright');
       const d=crewVec(e);
       const size=brilliant?1.718:1;
       if(heal){
          for(let i=0;i<6;i++){
             const p=crewPolar(d,i*2.4+t*.6,.526+.21*t,.026+i*.13+t*1.67);
             for(const a of [0,1.571])add.card(p,.108,.023,c,.51*k,3,a);
          }
       }else{
          const radius=.671+ss(0,.85,t)*size;
          crewArc3D(add,d,radius-.18,radius,c,k*.51,0,Math.PI,.09+t*.22,35,0,4);
          crewSplinters(fx,d,e.id,t,brilliant?19:10,c,hot,size*.929,.067,1.49);
       }
       if(brilliant){
          d.y+=.921;
          crewFlair(fx,d,.24,k*.78,size*.936,c,hot);
          d.y-=.921;
          for(let j=0;j<2;j++){
             const angle=t*4+j*Math.PI;
             crewArc3D(add,d,.943,.995,j?hot:c,k*.931,angle,1.396,t*2.088+.11,24,.266);
          }
       }
       continue;
    }
    if(age<53&&['land','dodge','jump'].includes(type)){
       const k=ss(53,0,age),v=e.type==='land'?1.48:.86;
       for(let i=0;i<8;i++){
          const s=age/53;
          const d=crewPolar(e,e.id+i*2.4,(.124+hash2(e.id,i))*v*s,.043+hash2(e.id,i+9)*s*.52);
          const r=s*.294+.092;
          paint.card(d,r,r*.891,0xffebc4,k*.493);
       }
    }
 }
}
