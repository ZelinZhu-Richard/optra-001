/* Two halves of the same envelope open around the signatures. None
   of this is a HUD projection. The original court and sky remain in
   the gaps, even at the edge of the grounds or on a narrow screen. */
function partnerFan(parent,role){
 const root=branch(parent);
 const [back,fold,edge]=[
    [],[0x103944,0x176363,0x49d5ae],[0x25214e,0x433873,0x95bfff],[0x49253b,0x83372e,0xff9c3a]
 ][role];
 const vanes=[];
 for(const side of [-1,1]){
    for(let i=0;i<7;i++){
       const r=2.978-.093*i;
       const page=new Sheet(false);
       const a=[0,0,0],b=[r*.713,-.294,-.071],c=[r,0,.025],d=[r*.718,.287,.014],ridge=[r*.681,.053,-.18];
       page.tri(a,b,ridge,back).tri(b,c,ridge,fold)
          .tri(c,d,ridge,edge).tri(d,a,ridge,fold)
          .tri(a,[r*.737,-.218,-.093],ridge,i%2?back:fold)
          .tri(b,c,[r*.753,-.211,-.113],0xffd574)
          .tri([r*.408,.023,-.113],[r*.698,.07,-.181],[r*.679,.034,-.182],0xffe8b1);
       const node=flatModel(page,root);
       node.scale.x=side;
       node.position.set(.026*side,0,i*.061);
       vanes.push({node,side,i});
    }
 }
 return {root,vanes};
}
function partnerOpen(v,d,g,actor){
 const {age,role}=g;
 const {start,sign}=d.partner;
 const a=actor.fan??=partnerFan(v.root,role);
 a.root.visible=true;
 a.root.position.copy(partnerSpot(start,.619,.917,.801));
 a.root.rotation.y=start.yaw;
 const gold=sign?sign.k===2:age>=partnerGold;
 const spread=ss(-.057,.18,age);
 for(const {node,side,i} of a.vanes){
    const f=ss(-.088+.023*i,.125+.023*i,age);
    node.rotation.z=side*(.336+(i-3)*(.126+.165*f)+.073*spread);
    node.rotation.y=side*(1-f)*.258;
    node.scale.x=(.658+.342*f)*side;
    node.scale.y=.5+.5*f;
 }
 const hue=partnerLetters[role].color;
 const t0=sign?age-(sign.t-start.t):0;
 const pin=partnerJoint(fightingTuck.blade.root,.027,.002,-.31);
 const spot=(a,r,z)=>partnerSpot(start,.631+Math.cos(a)*r,1.289+Math.sin(a)*r,z);
 const wax=gold?0xffdd74:hue;
 const fade=ss(-.015,.073,age);
 const radius=1.207-.293*ss(-.036,partnerGold,age)+.317*ss(0,.149,t0);
 for(let k=0;k<96;k++){
    const a=TAU*k/96+age*.433,b=TAU*(k+1)/96+age*.433;
    wickStitch(v,spot(a,radius,.575),spot(b,radius,.575),.006,.006,0xffedab,fade);
    const w=k%4?.003:.008;
    wickStitch(v,spot(a,radius+.038,.569),spot(a,radius+(k%4?.074:.141),.569),w,w*.49,wax,fade);
    if(k%8===0){
       const p=spot(a,radius+.203,.569);
       v.lines.star(p.x,p.y,p.z,.021,.074,0xffedab,fade,age*1.433);
       v.shine.dot(p.x,p.y,p.z,.51,wax,.514*fade);
    }
 }
 v.shine.dot(pin.x,pin.y,pin.z,gold?1.468:.912,wax,gold?.976:.527);
 if(sign)redBurst(v,pin,t0/.186,wax,.672);
 else if(gold)v.lines.star(pin.x,pin.y,pin.z,.055,.293,0xfff1bd,.902,age*4.21);
}
function partnerSpark(v,p,hue,k){
 v.shine.dot(p.x,p.y,p.z,1.574*k,hue,.816);
 v.lines.star(p.x,p.y,p.z,.029*k,.149*k,0xfff0aa,.89,.419);
}
function partnerInk(v,d,g,r,reverse){
 for(const actor of v.actors)if(actor?.fan)actor.fan.root.visible=false;
 const {age,role,life,hit,target}=g;
 const hue=partnerLetters[role].color;
 if(CALM)return;
 if(reverse)partnerOpen(v,d,g,r);
 const heart=partnerJoint(r.j.chest);
 v.shine.dot(heart.x,heart.y,heart.z,2.76,hue,.248*life);
 if(role===1)partnerArrows(v,g,r,hue);
 if(role===2)partnerKnives(v,g,r,hue);
 if(role===3)partnerAnchor(v,g,r,hue);
 if(hit){
    const u=(age-.487)/.298;
    redBurst(v,target,u,hue,hit.gold?2.376:1.524);
 }
}

// Five vanes unwind from the same nock. Recompute the curve from
// the posed bow in every frame so even a moving target is met on time.
function partnerArrows(v,g,r,hue){
 const {age,target,aim,life}=g;
 const at=partnerJoint(r.j['weapon-1'],0,0,-.348);
 const head=partnerJoint(r.j.nock,0,0,-.969);
 if(r.ready&&age<.487){
    partnerSpark(v,head,hue,.731+age*1.083);
    return;
 }
 const u=sat((age-.397)/.09);
 const fade=ss(.58,.49,age)*life;
 if(!fade)return;
 const c=Math.cos(aim),s=Math.sin(aim);
 for(let j=0;j<5;j++){
    const a=TAU*j/5+.185;
    const drift=Math.cos(a)*1.513,rise=.935+Math.sin(a)*1.294;
    const fly=(t,p)=>{
       const bow=Math.sin(Math.PI*t);
       p.x=lerp(at.x,target.x,t)+bow*c*drift;
       p.y=lerp(at.y,target.y,t)+bow*rise;
       p.z=lerp(at.z,target.z,t)-bow*s*drift;
       return p;
    };
    const top=fly(u,crewV()),heel=fly(Math.max(0,u-.061),crewV());
    const wing=j%2?hue:0xffe8a2;
    const path=(t,p)=>fly(Math.max(0,u-t*.891),p);
    v.lines.trail(path,20,.067,0x1d887d,fade*.827);
    v.lines.trail(path,20,.026,wing,fade);
    wickStitch(v,heel,top,.071,.001,0xfff2c0,fade);
    for(const side of [-1,1]){
       const notch=fly(Math.max(0,u-.107),crewV());
       notch.x+=c*.171*side;
       notch.z-=s*.171*side;
       notch.y+=.109;
       wickStitch(v,heel,notch,.062,.002,wing,fade);
    }
    partnerSpark(v,top,hue,(.427+.67*Math.sin(u*Math.PI))*fade);
 }
}

// Carry each cut out from its own hand, then sew the second end
// of the blue thread through Tuck's coat back on the near side.
function partnerKnives(v,g,r,hue){
 const {age,target,aim,life,hit}=g;
 const c=Math.cos(aim),s=Math.sin(aim);
 const fade=life*ss(.356,.425,age)*ss(.639,.509,age);
 for(const side of [-1,1]){
    const at=partnerJoint(r.j['weapon'+side],0,1.04,0);
    const tint=side===1?hue:0xe4a9ff;
    partnerSpark(v,at,tint,(.54+.83*fade)*life);
    if(!fade)continue;
    // Trace both halves of the cut away from the moving blade.
    // For the heartbeat on impact the X holds exactly on the seal.
    const center=at.clone().lerp(target,ss(.433,.487,age));
    const reach=ss(.372,.483,age)+.174*ss(.49,.568,age);
    for(const half of [-1,1]){
       const path=(t,p)=>{
          const u=half*t*reach,across=side*u*2.147,arc=t*t*1.093*reach;
          p.x=center.x+c*across+s*arc;
          p.y=center.y+u*1.327+arc*.314;
          p.z=center.z-s*across+c*arc;
       };
       v.lines.trail(path,18,.154,0x523094,fade*.824);
       v.lines.trail(path,18,.109,tint,fade);
       v.lines.trail(path,18,.042,0xffffd0,fade);
    }
 }
 if(!hit)return;
 const heal=partnerJoint(fightingTuck.j.torso,0,.25,0);
 const start=partnerJoint(r.j.chest);
 const u=ss(.483,.644,age);
 const gold=hit.gold;
 const loop=(t,p)=>{
    const n=u*(1-t),b=Math.sin(Math.PI*n);
    p.x=lerp(start.x,heal.x,n)+c*b*.76;
    p.z=lerp(start.z,heal.z,n)-s*b*.76;
    p.y=lerp(start.y,heal.y,n)+1.439*b;
    return p;
 };
 const tip=loop(0,crewV());
 v.lines.trail(loop,32,.085,0x42e5df,life);
 v.lines.trail(loop,32,.031,0xffffc2,life);
 v.shine.dot(tip.x,tip.y,tip.z,3.464,0x55ffce,life);
 v.lines.star(tip.x,tip.y,tip.z,.054,.33,gold?0xffe589:0xbafff0,life);
}
function partnerAnchor(v,g,r,hue){
 const {age,body,target,jump,hit}=g;
 const at=partnerJoint(r.j.weapon1,0,2.09,0);
 if(!hit){
    partnerSpark(v,at,hue,.931+1.996*jump);
    if(!jump)return;
    for(let i=0;i<9;i++){
       const t=TAU*i/9;
       const x=.7*Math.cos(t),z=.7*Math.sin(t);
       v.lines.line(body.x+x,body.y+.339,body.z+z,body.x+1.84*x,.076,body.z+1.84*z,.039,.004,
          i%2?0xffce38:0xfff5bc,jump,.017);
    }
    const fly=ss(.397,.488,age);
    wickStitch(v,at,target,.106*fly,.008,0xffcb43,fly);
    wickStitch(v,at,target,.044*fly,.002,0xffffbc,fly);
    return;
 }
 const u=sat((age-.487)/.301);
 const fade=1-u;
 const radius=(hit.gold?5.742:4.003)*Math.sin(1.53*u);
 const r0=Math.max(.074,radius);
 for(let k=0;k<57;k++){
    const t=TAU*k/57;
    const x=Math.cos(t),z=Math.sin(t);
    const q=(u,l,y)=>crewV(target.x+Math.cos(u)*l,y,target.z+Math.sin(u)*l);
    for(const thin of [false,true]){
       const l=thin?r0*.83:r0;
       const y=thin?.105:.167+.214*fade;
       const a=q(t,l,y),b=q(t+TAU/57,l,y);
       const w=thin?.022:.071;
       wickStitch(v,a,b,w,w,thin?0xffffa5:hue,fade);
    }
    const h=hash2(611,k),l=r0*(.377+h*.787);
    const height=.18+Math.sin(Math.PI*u)*(.384+h*h*1.571);
    const col=k%3?0xff9a31:0x81292b;
    const sf=.049+.086*h;
    v.lines.line(target.x+x*l,height,target.z+z*l,target.x+x*l*1.097,height+sf,target.z+z*l*1.097,
       sf*.811,.012,col,fade);
    if(k%4===0)wickStitch(v,target,q(t,l,.238),.072,.004,0xffe08e,fade);
 }
}
