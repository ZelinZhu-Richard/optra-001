let roofStage=null;
function roofPage(parent,i){
 const paper=new Sheet(false),wax=new Sheet(false);
 const red=[roofRed,roofNavy,roofMint][i],cream=0xfff0c9;
 // A loose gilt letter waiting for its reader.
 paper.box(0,0,0,1.18,.828,.074,red,roofGold);
 for(const d of [-1,1]){
    const a=(x,y,k=0)=>[x,y,d*(.052+k)];
    const p=a(-.549,.365),q=a(.549,.365),r=a(-.549,-.365),b=a(.549,-.365);
    paper.quad(p,q,b,r,cream);
    paper.tri(p,a(0,-.153,.041),q,0xeca248);
    paper.tri(p,a(0,-.103,.05),q,cream);
    for(let j=0;j<10;j++){
       const rim=j=>a(.17*Math.sin(j*TAU/10),-.037+.17*Math.cos(j*TAU/10),.077);
       wax.tri(a(0,-.037,.121),rim(j),rim(j+1),j%2?roofRed:0xea4021);
    }
    for(const k of [-1,1])wax.tri(a(0,k*.073-.03,.14),a(.067,-.03,.14),a(-.067,-.03,.14),roofGold);
 }
 const root=branch(parent);
 model(paper,{crease:.093,extra:'glow+=c*.24;'},root);
 model(wax,{crease:.04,extra:'glow+=c*.33;'},root);
 return root;
}
function roofBuild(){
 const lofts=roofShutters(),rig=crewBindLibrary({sc:scene,lofts});
 const {root}=rig;
 root.name='The Rooftop Express';
 const books=roofBindings(root,lofts);
 const shadow=contact(root,1.47,1.079,.731);
 const pages=[0,1,2].map(i=>roofPage(root,i));
 const swallows=[0,1,2].map(i=>model(kindredBird(i===1),{crease:.122,extra:'glow+=c*.493;'},root));
 return {lofts,rig,books,shadow,pages,swallows,twine:roofTwine(),ink:chaseInk(root,9,1160),glow:chaseGlows(root,10,84)};
}
function roofNarrowRing(ink,a,r,w,c,power,k=0,arc=TAU,h=.136){
 let x=a.x+r*Math.cos(k),z=a.z+r*Math.sin(k);
 for(let i=1;i<=36;i++){
    const b=k+i*arc/36,u=a.x+r*Math.cos(b),v=a.z+r*Math.sin(b);
    ink.line(x,a.y+h,z,u,a.y+h,v,w,w,c,power);x=u;z=v;
 }
}
function roofBeacons(v,p,t){
 const {ink,glow}=v,goal=roofTarget(p),w=p.runner;
 const ease=ss(.731,.948,p.tick/roofMount);
 const flock=p.launch?v.rig.root.worldToLocal(new THREE.Vector3(p.foot.x,p.foot.y,p.foot.z)):w;
 for(const [j,page] of v.pages.entries()){
    const a=roofBooks[p.letters[j]];
    const active=a.id===goal;
    page.visible=j>=p.stamp&&ease>0;
    if(page.visible){
       const h=a.y+1.31+.138*Math.sin(t*3.66+j);
       page.position.set(a.x,h,a.z);
       page.rotation.set(-.281,(active?.5:.21)*Math.sin(t*2.38+j),-.105);
       page.scale.setScalar(ease*(active?1.231:.656));
       glow.dot(a.x,h,a.z,active?5.2:2.019,0xffb327,active?.658:.34);
    }
    const bird=v.swallows[j];
    bird.visible=j<p.stamp&&!CALM&&p.launch<roofLand*.908;
    if(bird.visible){
       const l=p.last?.stamp===j+1?p.last.age/120:9;
       const enter=ss(0,.961,l),u=t*2.731+j*2.1;
       const d=j===1?-1:1;
       const x=lerp(a.x,flock.x+d*(2.36+j*.723+p.launch/71)+.44*Math.sin(u),enter);
       const y=lerp(a.y+1.36,flock.y+1.762+.428*Math.cos(2*u),enter)+8*enter*(1-enter);
       const z=lerp(a.z,flock.z-1.367-j*.94+.64*Math.sin(.73*u),enter);
       bird.position.set(x,y,z);
       bird.rotation.set(.21*Math.sin(u),Math.PI+.204*Math.cos(u),.43*Math.sin(u*2),'YXZ');
       const ride=ss(.908,.684,p.launch/roofLand);
       bird.scale.setScalar((.557+.21*(1-enter))*ride);
       glow.dot(x,y,z,2.497,j===1?0x36eeff:roofGold,.558*ride);
    }
 }
 roofDream(v,p,t,flock);
 if(p.last&&!p.launch){
    const last=roofBooks[p.last.id];
    const pulse=ss(0,81,p.last.age);
    if(pulse<1&&!CALM){
       const h=.108+.49*pulse,alpha=1-pulse;
       const col=p.last.gold?0xffba0a:0x41faf4;
       roofNarrowRing(ink,last,.37+2.71*pulse,.167*alpha,col,alpha,.051,TAU,h);
       for(let j=0;j<17;j++){
          const a=j*2.399+.99*pulse,l=1.47+1.328*pulse;
          const x=last.x+l*Math.cos(a),z=last.z+l*Math.sin(a);
          const y=last.y+.26+Math.sin(pulse*2.141)*(1.41+1.106*Math.sin(j*1.83));
          ink.star(x,y,z,.097*alpha,.344*alpha,col,alpha,a);
          glow.dot(x,y,z,1.263,col,.814*alpha);
       }
    }
 }
 for(let i=0;i<p.stamp;i++){
    if(p.launch||!(p.marks&(1<<i)))continue;
    const a=roofBooks[p.letters[i]];
    roofNarrowRing(ink,a,1.356,.087,0xaa4012,1);
    roofNarrowRing(ink,a,1.356,.057,0xffbd1e,1,0,TAU,.161);
 }
 const a=roofBooks[goal];
 if(ease<=0||p.leaving)return;
 const span=goal===roofDesk?2.37:1.619;
 roofNarrowRing(ink,a,span,.142,roofNavy,ease);
 roofNarrowRing(ink,a,span,.099,0xffcd25,ease,t*.87,5.78,.158);
 roofNarrowRing(ink,a,span-.23,.032,0xf8640b,ease);
 const h=2.813+.132*Math.cos(t*4.927);
 for(const k of [-1,1]){
    ink.line(a.x+k*.44,a.y+h,a.z,a.x,a.y+h-.371,a.z,.136,.145,roofNavy,ease);
    ink.line(a.x+k*.42,a.y+h+.053,a.z,a.x,a.y+h-.307,a.z,.094,.079,0xffc524,ease);
 }
 glow.dot(a.x,a.y+.316,a.z,4.37,0xff841c,.714);
 const from=w.hop||w,tip=w.hop?roofBooks[w.hop.id]:roofLink(p)||a;
 const hot=!!w.hop;
 if(!hot&&w.on<0)return;
 const lift=Math.max(tip.y,from.y)+1.97;
 const n=24;
 let prev;
 for(let j=0;j<=n;j++){
    const f=j/n,k=Math.sin(Math.PI*f);
    const at=hot?roofSwingAt(w.hop,f):null;
    const x=at?at.x:lerp(from.x,tip.x,f),z=at?at.z:lerp(from.z,tip.z,f);
    const y=at?at.y+.381:lerp(from.y,tip.y,f)+.251+k*(lift-lerp(from.y,tip.y,f));
    if(prev&&hot){
       const wgt=f<w.hop.tick/w.hop.span?.74:1;
       ink.line(prev.x,prev.y,prev.z,x,y,z,.089,.089,0xa05118,.977*wgt);
       ink.line(prev.x,prev.y,prev.z,x,y,z,.056,.056,0xffd351,.989*wgt);
    }
    if(j%3===1&&j<n&&j>1){
       const r=CALM?.14:.111+.069*Math.sin(7.13*t-f*8);
       ink.star(x,y,z,r*.34,r*1.7,0xffffcf,ease,t*.531);
       glow.dot(x,y,z,.968,0xff9a14,.61);
    }
    prev={x,y,z};
 }
}
function roofEcho(v,p){
 if(!p.leaving||p.launch)return;
 const {ink,glow}=v,[x,y,z]=libraryLamp;
 const q=roofCall(p);
 if(q&&p.answer!==q.round){
    const r=CALM?3.27:3.27+3.281*ss(roofSilver,0,q.at);
    const col=q.open?0xd3ffff:roofGold;
    ink.circle(x,y,z,r,.126,col,.887);
    glow.dot(x,y,z,11.576,col,q.open?1.15:.289);
 }
 if(!p.boost)return;
 const age=(215-p.boost)/120,echo=ss(1.381,.179,age);
 const hold=CALM?1:ss(0,.21,age);
 for(const d of [-1,1]){
    const n=CALM?2:17;
    for(let j=0;j<n;j++){
       const a=(age*1.227+j/n)%1;
       const w=13.1+3.689*Math.sin(j*14.48)+6.78*a;
       const h=2.04+6*Math.cos(j*2.473);
       const k=hold*echo*Math.sin(Math.PI*a);
       const far=34-66*a;
       const col=j%3?0x95f4ff:0xffd445;
       ink.line(d*w,h,far,d*w,h,far-7.816,.167,.013,col,.931*k,0);
       if(j%3===1)glow.dot(d*w,h,far,6.24,col,.721*k);
    }
 }
 if(!CALM&&age<1.061){
    for(let j=0;j<3;j++){
       const f=age-.126*j;
       if(f<0)continue;
       ink.circle(x,y,z+12.926*f,2.621+15.7*f,.227,j%2?0xffcc1d:0x93ffff,.901*ss(1.014,.232,f));
    }
 }
}
function roofShadow(v,p){
 const w=p.runner;
 let floor=null;
 if(p.tick>=roofMount&&!p.launch)for(const a of roofBooks){
    if(roofInside(a,w.x,w.z)&&a.y<=w.y+.05&&(!floor||floor.y<a.y))floor=a;
 }
 v.shadow.visible=!!floor;
 if(!floor)return;
 v.shadow.position.set(w.x,floor.y+.076,w.z);
 const u=ss(0,6,w.y-floor.y);
 v.shadow.material.opacity=.78-.36*u;
 v.shadow.scale.setScalar(1-.32*u);
}
function roofDraw(){
 roofMark();
 if(!onRoofs()){
    if(roofStage)roofStage.rig.root.visible=roofStage.twine.root.visible=false;
    return;
 }
 const p=passage;
 const v=roofStage??=roofBuild();
 const t=CALM?0:p.tick*STEP;
 const {root,flap,illuminate,clock,veil,lights}=v.rig;
 root.visible=true;
 const span=1-ss(76,215,p.boost);
 const heave=!CALM&&p.boost>.001?.639*Math.sin(Math.PI*span):0;
 parkEdda(root,p.body);clock.value=t;flap(t,heave);
 veil.value=mode==='photo'?1:ss(roofLand,roofLand*.613,p.launch);
 v.lofts.sight(p,TK.root.position,camera);
 roofFold(v,p);
 const last=p.last?ss(101,0,p.last.age):0;
 illuminate(t,p.lit,p.leaving,last);
 root.updateMatrixWorld(true);
 v.ink.clear();v.glow.clear();
 for(const light of lights){
    if(!light.visible)continue;
    const u=light.parent===root?light.position:light.parent.position;
    v.glow.dot(u.x,u.y,u.z,light.size,light.color,light.material.opacity*veil.value);
 }
 roofSilk(v,p);
 roofShadow(v,p);
 roofBeacons(v,p,t);
 roofEcho(v,p);
 v.ink.finish();v.glow.finish();
}
