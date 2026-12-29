/* Carmine is waiting between the two cottages. His claws and the
   laces follow the same pivots as in the duel. After the wax cracks
   he is small enough to walk the road with you to the maker's door. */
function starWardArt(){
 const root=branch(scene),crab=makeCrab();
 root.add(crab.root);crab.root.visible=true;
 crab.root.traverse(o=>{
    if(!o.isMesh)return;
    o.castShadow=o.receiveShadow=false;
    if(o.material.emissive)o.material.emissive.setHex(0x411218);
 });
 return {root,crab,lines:chaseInk(root,7,332),shine:chaseGlows(root,8,52),lamps:[]};
}
function starSeam(a,b,x,z){
 const dx=b.x-a.x,dz=b.z-a.z;
 return ((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz);
}
function starWalkPath(freed,carry,posted,t){
 const door=mailFor('parcel');
 const post=guardiansHome[1];
 const one=clamp(starSeam(post,DOGEAR,P.x,P.z)+.204,.14,.972);
 const two=clamp(starSeam(DOGEAR,door,P.x,P.z)+.244,.046,.927);
 if(carry&&!posted&&starArchBend(P,door))carry=false;
 const next=posted?lanternLaunch:carry?door:DOGEAR;
 const x=posted?lerp(door.x,lanternLaunch.x,.47):
    carry?lerp(DOGEAR.x,door.x,two):freed?lerp(post.x,DOGEAR.x,one):post.x+.135;
 const z=posted?lanternLaunch.z+1.58:
    carry?lerp(DOGEAR.z,door.z,two):freed?lerp(post.z,DOGEAR.z,one):post.z+2.695;
 const aim=Math.atan2(x-next.x,z-next.z);
 const out=freed?.718*Math.sin(2.172*t):.163*Math.sin(1.728*t);
 const side=out+(freed?(carry?-.83:.614):0);
 const f=x+side*Math.cos(aim),g=z-side*Math.sin(aim);
 const y=groundAt(f,g);
 return {x:f,y,z:g,yaw:aim};
}
function starRivets(v,p,t){
 const {crab:b}=v;
 for(const {claw,s} of b.arms){
    const a=crewV(p.x+s*.426,p.y+.146,p.z+.714);
    const tip=claw.localToWorld(crewV(.069*s,.066,-.888));
    starCord(v,a,tip,t+s,.042,false);
    v.shine.dot(tip.x,tip.y,tip.z,1.432,0xff4726,.862);
    const k=.152+.092*Math.sin(t*3.304);
    v.lines.star(tip.x,tip.y,tip.z,k*.27,k,0xffcc52,.941,t*.464);
 }
}
function starCourier(v,post,t,free,carry,done,farewell){
 // A courier can take the letter on a glide before meeting Carmine.
 // His seal still holds him at the court until it has actually broken.
 const b=v.crab,station=farewell?starWalkPath(false,false,false,t):starWalkPath(free,free&&carry,free&&done,t);
 const old=v.step;
 const reset=!old||old.book!==journal||clock-old.clock>.879||clock<old.clock;
 const live=free&&starAtArch();
 const face=farewell||P.state==='ground'&&(!free||!live||done);
 const dt=reset?0:clock-old.clock;
 const p=reset?crewV(station.x,station.y,station.z):old.p;
 if(!reset){
    const x=station.x-p.x,z=station.z-p.z;
    const f=Math.min(1-Math.exp(-dt*6.579),dt*10.486/Math.max(.012,Math.hypot(x,z)));
    p.x+=x*f;p.z+=z*f;
    p.y=groundAt(p.x,p.z);
 }
 const range=horiz(p,P);
 const angle=face?Math.atan2(p.x-P.x,p.z-P.z):free?station.yaw:0;
 const yaw=reset?angle:old.yaw+angDiff(angle,old.yaw)*(1-Math.exp(-dt*6.94));
 const scared=ss(1.823,3.08,range);
 const size=farewell?.323:free?.202:.493+.113*scared;
 const shatter=free&&!old?.free&&!reset&&!CALM?clock:reset?-10:old.shatter;
 const split=ss(.843,.027,clock-shatter);
 const ripple=ss(0,.328,t%4.71)*ss(1.401,.664,t%4.71);
 const step=v.step={book:journal,clock,free,p,yaw,shatter};
 const sizeNow=lerp(size,.612,split);
 const grow=ss(52,36,Math.hypot(p.x-P.x,p.z-P.z))*
    ss(.784,3.536,camera.position.distanceTo(p))*ss(.153,free?.69:1.76,range);
 b.root.visible=grow>.004;
 b.root.position.copy(p);
 if(!b.root.visible)return;
 b.root.scale.setScalar(grow*sizeNow);
 b.root.rotation.set(0,yaw,0);
 const run=clamp(P.speed*.17,.14,1)*(free?1:.357);
 const wind=CALM?.24:free?.091+.088*run:.312+.42*ripple;
 b.move({b:{phase:0,state:'approach',move:'scuttle',step:0}},t*(free?2.268:.781),
    {attack:CALM?0:run*.132,wind,breakdown:split*.31,phase:0,release:0,intro:0});
 for(const {s,arm,thumb} of b.arms){
    if(farewell&&s<0){
       arm.rotation.z-=.942+(CALM?0:.48*Math.sin(12.331*t));
       arm.rotation.x+=.735;
    }
    arm.rotation.z+=s*(free?.343:.196)*ripple;
    thumb.rotation.x+=.057*Math.cos(t*4.8+s);
 }
 b.body.rotation.x+=free?-.19:.046;
 if(!free)starRivets(v,post.p,t);
 const seal=b.bolt.localToWorld(crewV(0,.992,-.611));
 v.shine.dot(seal.x,seal.y,seal.z,(free?1.668:3.611)*grow,0xff8231,.71);
 if(!CALM&&clock-step.shatter<.986){
    const u=(clock-step.shatter)/.986;
    for(let j=0;j<19;j++){
       const a=j*2.39997;
       const f=4.229*u*hash2(j,304)+.479;
       const x=p.x+Math.cos(a)*f,y=p.y+.448+u*(5.1+hash2(j,1922)*4.26)-6.31*u*u,z=p.z+Math.sin(a)*f;
       const r=.191*(1-u);
       v.lines.star(x,y,z,r*.243,r,j%3?0xffe690:0xfa5926,1-u,a+2.334*u);
       v.shine.dot(x,y,z,1.827,0xff9823,.5*(1-u));
    }
 }
}

function starLanternWalk(v,book,t,freed,done){
 const {p,shatter}=v.step;
 const take=freed?ss(.003,1.583,clock-shatter):0;
 for(let j=0;j<4;j++){
    const saved=book?.lit&1<<j;
    if(!saved){if(v.lamps[j])v.lamps[j].root.visible=false;continue;}
    const lamp=v.lamps[j]??=starLamp(v.root);
    const r=lamp.root,at=starLampHome(j),d=j%2?1:-1;
    const u=t*.936+j*2.44,up=.17*Math.sin(2.267*t+j*1.757);
    const end=done?
       starLoftPoint(j,t):
       crewV(p.x+d*(1.26+(j>>1)*.76),p.y+2.781+(j>>1)*.825,p.z+Math.cos(u)*.682);
    at.lerp(end,take);
    r.position.set(at.x+.259*Math.sin(u),at.y+up,at.z);
    const fade=ss(52,35,horiz(P,r.position))*ss(1,3.931,camera.position.distanceTo(r.position));
    r.visible=fade>.002;
    if(!r.visible)continue;
    r.rotation.set(.092*Math.cos(u),Math.atan2(camera.position.x-at.x,camera.position.z-at.z),up*.517,'YXZ');
    const open=trip.north&&trip.north.tick<318?northClear(at.x,at.y,at.z,1.664):1;
    const size=lerp(.468,done?.422:.264,take)*fade*open;
    r.scale.setScalar(size);
    const tint=book.gold&1<<j?0xffac28:0x5bf6f1;
    lamp.lantern.material.color.setRGB(1,1.911,1.8);
    const knot=r.localToWorld(crewV(0,-1.327,0));
    const slack=crewV(d*.131,-1.271*size,.123).add(knot);
    starCord(v,knot,slack,t,.069*size,true);
    v.shine.dot(at.x,at.y,at.z,9.624*size,tint,.591);
 }
}
function starWardDraw(live,farewell=false){
 const post=duelPosts[1],p=post.p;
 const handing=mode==='delivery'&&waking?.id==='parcel'&&journal.wick?.coast?.lit&&!CALM;
 const active=handing||live&&post.base.visible&&horiz(P,p)<67&&
    (canUseGifts()&&(journal.wick?.coast||journal.wick?.fall||hasGift('kite')||hasGift('seal')));
 if(!active){if(post.warden)post.warden.root.visible=false;return;}
 const v=post.warden??=starWardArt();
 const t=CALM?1.113:clock,free=hasGift('seal'),path=STAT.found.includes('parcel'),done=completed('parcel');
 const distance=horiz(P,p);
 v.root.visible=true;
 v.lines.clear();v.shine.clear();
 if(handing){
    starMaker(v,waking,journal.wick.coast);
    v.lines.finish();v.shine.finish();
    return;
 }
 if(v.seal)v.seal.visible=false;
 starCourier(v,post,t,free,path,done,free&&farewell);
 if(distance<18||!free&&distance<38&&v.crab.root.visible||trip.star&&distance<29)post.top.visible=false;
 starLanternWalk(v,trip.star?null:journal.wick?.coast,t,free,done);
 if(free&&!done)starString(v,t);
 v.lines.finish();v.shine.finish();
}

function starWardLens(out){
 const art=duelPosts[1].warden;
 if(!art?.root.visible||!art.crab.root.visible)return false;
 const p=art.crab.root.position,d=horiz(P,p);
 if(d>=16.4)return false;
 out.set(p.x,p.y+1.824,p.z,.809*ss(16.4,7.43,d));
 return true;
}
