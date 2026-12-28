/* The same zones drive the floor drawings, the time to impact in the
   dial and the hit tests. A bell wave follows the local sand, a column
   extends high enough to catch a glider, and a sword of light is a
   finite segment rather than an infinite line. */
function noonCast(n,chosen){
 const order=noonOrder[n.act],kind=chosen||order[n.turn%order.length];
 const spec=noonAttacks[kind],rule=noonRule(n);
 const wind=spec.wind*rule.wind,active=spec.active/rule.pace;
 const b=noonPose(n),o=noonJoint(b,0,-1.31,4.43);
 const side=(n.turn+n.act)%2?1:-1;
 const m=n.move={kind,wind,active,elapsed:0,span:wind+active+spec.rest/rule.pace,side,
    x:P.x,z:P.z,ox:o.x,oz:o.z,sent:0,hit:0,teeth:[]};
 n.turn++;n.next=.08;
 if(kind==='teeth')m.teeth.push({x:P.x,z:P.z});
 onNoon('cast',n,m);
 return m;
}
function noonPattern(n){
 const m=n.move;
 if(!m)return [];
 const t=m.elapsed-m.wind,done=m.active;
 if(t>done+.19)return [];
 const lock=m.wind,at=t/done,speed=1/done,shapes=[];
 const add=(form,x,z,r,age,span,h,key=0,extra={})=>{
    if(age>span+.19)return;
    shapes.push({form,x,z,r,age,span,h,key,lock,spent:!!(m.hit&1<<key),...extra});
 };
 switch(m.kind){
 case 'paw':
    add('disk',m.x,m.z,4.26,t,done,6.23);
    break;
 case 'roar':
    add('ring',m.ox,m.oz,2+Math.max(0,at)*61,t,done,.78,0,{w:1.08,speed:61*speed});
    break;
 case 'ray':{
    const l=Math.hypot(m.x-m.ox,m.z-m.oz)||1;
    add('bar',m.ox,m.oz,2.3,t,done,34,0,{dx:(m.x-m.ox)/l,dz:(m.z-m.oz)/l,length:l+39});
    break;
 }
 case 'teeth':
    m.teeth.forEach((p,i)=>add('disk',p.x,p.z,3.53,t-.376*done*i,.202*done,24,i));
    break;
 case 'scythe':
    add('bar',m.x+m.side*(14.2-28.4*sat(at)),noonDial.z-32,1.24,t,done,1.27,0,
       {dx:0,dz:1,length:68,speed:-28.4*speed*m.side});
    break;
 case 'eclipse':
    add('ring',m.x,m.z,25.8*sat(1-at),t,done,3.1,0,{w:1.83,speed:-25.8*speed});
    break;
 }
 return shapes;
}
function noonZone(s,p=P){
 const x=p.x-s.x,z=p.z-s.z;
 let d=Math.hypot(x,z)-s.r,eta=-s.age;
 if(s.form==='ring'){
    eta=Math.max(0,-s.age)+(d-Math.sign(s.speed)*(s.w+.32))/s.speed;
    d=Math.abs(d)-s.w;
 }else if(s.form==='bar'){
    const k=clamp(s.dx*x+s.dz*z,0,s.length);
    d=Math.hypot(x-k*s.dx,z-k*s.dz)-s.r;
    if(s.speed)eta=Math.max(0,-s.age)+(x-Math.sign(s.speed)*(s.r+.32))/s.speed;
 }
 const altitude=p.y-noonCoast(p.x,p.z);
 const high=altitude>s.h,near=d<=.32;
 const live=s.age>=0&&s.age<=s.span;
 return {d,eta,near,live,high,hit:!s.spent&&live&&near&&!high};
}
function noonThreat(n){
 let q=null;
 for(const s of noonPattern(n)){
    if(s.spent||s.age>s.span)continue;
    const r=noonZone(s);
    if(!r.near&&(!s.speed||r.eta<-.06))continue;
    if(!q||q.eta>r.eta)q={...r,s};
 }
 return q;
}
function noonFend(n,m,t){
 m.hit|=1<<t.key;
 const perfect=n.dash&&n.dash.t<=[.295,.199,.161][n.level]&&!n.dash.returned;
 if(n.grace>0||n.dash&&n.dash.t<=noonRule(n).grace){
    if(perfect){
       n.dash.returned=true;n.stats.parries++;
       n.slow=.393;n.grace=.67;n.pulse=.572;
       noonCharge(n,4);
       noonArrow(n,'return',noonTarget(n));
       onNoon('parry',n,t);
    }else {n.stats.dodges++;onNoon('dodge',n,t);}
    return;
 }
 hourContact(n,m,t);
 n.coat--;n.stats.hurt++;n.streak=0;n.wrong=m.kind;n.grace=1.18;n.ring=.35;
 onNoon('hurt',n,t);
 if(!n.coat)noonChange(n,'lost');
}
function noonHazards(n,dt){
 const m=n.move;
 if(!m)return;
 m.elapsed+=dt;
 const t=m.elapsed-m.wind;
 if(m.kind==='ray'&&t<-.695){m.x=P.x;m.z=P.z;}
 if(m.kind==='teeth'&&m.teeth.length<3&&m.elapsed>=m.teeth.length*m.active*.376)m.teeth.push({x:P.x,z:P.z});
 for(const s of noonPattern(n)){
    if(s.spent)continue;
    if(s.age>=0&&!(m.sent&1<<s.key)){
       m.sent|=1<<s.key;onNoon('strike',n,s);
    }
    if(noonZone(s).hit||n.dash&&n.dash.t<=noonRule(n).grace&&noonZone(s,n.dash).hit)noonFend(n,m,s);
    if(!noonActive(n))return;
 }
}
