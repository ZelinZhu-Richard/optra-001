/* Each key has a shape as well as a colour. Raised rails connect
   moving parts below the walking plane and the ink travels down them. */
function yesterdayButton(parent,n,p){
 const c=clockInk,i=clockIndex(n.bit),h=clockMarks[i],edge=clockEdges[i];
 const root=branch(parent),s=new Sheet(false),v=new Sheet(false);
 s.ring(28,1.556,.014,1.53,.158,c.night,c.gilt)
   .disc(28,1.53,.159,c.honey).disc(28,1.432,.169,c.night);
 model(s,{crease:.056},root);
 v.ring(28,1.278,.118,1.244,.252,h,c.deep).disc(28,1.244,.252,h);
 clockRing(v,0,.256,0,1.181,.072,edge,32);
 if(i===0)clockStar(v,0,.268,0,.831,c.snow);
 else if(i===1){
    for(let j=-1;j<=1;j+=2)clockStar(v,.411*j,.268,0,.429,c.snow);
 }else{
    for(let j=0;j<3;j++)clockStar(v,.514*Math.sin(j*TAU/3),.268,.514*Math.cos(j*TAU/3),.33,c.snow);
 }
 const button=model(v,{crease:.081,extra:'glow+=c*.208;'},root);
 const a=new Sheet(false);
 for(let k=0;k<20;k++){
    const angle=k*TAU/20;
    const point=(m,r)=>[Math.sin(angle+m)*r,.041,Math.cos(angle+m)*r];
    a.tri(point(-.052,1.642),point(0,k%5?1.821:2.14),point(.052,1.642),h);
 }
 const ring=flatModel(a,root);
 const glow=gleam(edge,4.94,.13,root);glow.position.y=.353;
 let top=null,tower=null;
 if(n.kind==='high'){
    const bell=new Sheet(false);
    bell.ring(12,.744,0,.486,.37,c.gilt,c.honey)
      .ring(12,.486,.37,.33,.897,c.gilt,c.bronze)
      .ring(12,.33,.897,.032,1.09,c.honey);
    jewel(bell,0,.029,0,.187,.321,.187,c.wine,c.red);
    // A hanging weight needs a fixed axle. Only the bell swings.
    const bracket=new Sheet(false),dir=Math.sign(p.x)||1,x=dir*(p.w*.5+.318-1.35);
    const height=p.h+p.height+2.584,bottom=-6.58-height;
    spar(bracket,[x,bottom,0],[x,.195,0],.134,c.deep,c.teal);
    spar(bracket,[x,-.935,0],[.216*dir,.051,0],.069,c.bronze,c.gilt);
    spar(bracket,[x+.225*dir,.065,0],[-.198*dir,.065,0],.093,c.gilt,c.honey);
    spar(bracket,[0,0,-.28],[0,0,.28],.097,c.wine,c.red);
    jewel(bracket,x,.261,0,.203,.504,.203,c.honey,c.gilt);
    for(const y of [-1.071,-.216,bottom+.36]){
       bracket.box(x,y,0,.423,.141,.423,c.honey,c.bronze);
    }
    bracket.box(x,bottom+.743,0,.76,1.53,.74,c.teal,c.gilt);
    tower=model(bracket,{crease:.073},parent);
    top=branch(tower);
    model(bell,{crease:.112},top).position.y=-1.094;
 }
 return {n,root,ring,button,glow,top,tower};
}
function yesterdayToken(parent){
 const c=clockInk,s=new Sheet(false),root=branch(parent);
 const a=branch(root);s.box(0,0,0,1.222,1.552,.138,c.linen,c.snow);
 for(const k of [-1,1]){
    for(let j=0;j<7;j++)
       s.box(k*.63,(j-3)*.227,0,.127,.133,.112,c.snow);
    for(let j=0;j<6;j++)
       s.box((j-2.5)*.211,k*.774,0,.124,.161,.114,c.snow);
 }
 s.box(0,0,0,1.058,1.373,.177,c.wine);
 s.box(0,0,0,.918,1.238,.21,c.red);
 for(const k of [-1,1]){
    s.at(0,0,.119*k,0,k*Math.PI/2);
    clockStar(s,0,0,0,.423,c.honey);
 }
 const token=model(s,{crease:.067,extra:'glow+=c*.219;'},a);
 const glint=gleam(0xffad3b,4.79,.37,a);
 const foot=new Sheet(false);
 clockRing(foot,0,.057,0,.872,.084,c.red,8);
 for(const k of [-1,1])clockStar(foot,k*.959,.07,0,.207,c.gilt);
 flatModel(foot,root);
 return {root,a,token,glint};
}
function yesterdayLetter(parent){
 const c=clockInk,root=branch(parent),s=new Sheet(false);
 s.ring(32,1.797,.034,1.578,.206,c.gilt,c.leaf)
  .disc(32,1.578,.212,c.night).disc(32,1.382,.225,c.teal);
 clockRing(s,0,.24,0,1.23,.083,c.honey,32);clockStar(s,0,.25,0,.987,c.snow);
 for(const sign of [-1,1]){
    const x=sign*1.887;
    s.box(x,1.823,-.918,.168,3.67,.168,c.gilt,c.snow);
    s.box(x,.66,-.918,.51,1.1,.473,c.deep,c.ice);
    s.box(x,2.703,-.92,.326,1.497,.13,c.red,c.honey);
    jewel(s,x,3.792,-.918,.211,.477,.211,c.honey,c.gilt);
    spar(s,[x,3.399,-.918],[0,4.39,-.918],.07,c.bronze,c.honey);
 }
 const arch=model(s,{crease:.078},root);
 const mail=new Sheet(false);
 clockEnvelope(mail,1.448);
 const letter=model(mail,{crease:.077,extra:'glow+=c*.26;'},root);
 const light=gleam(0xffcb5a,7.3,.631,root);
 return {root,letter,light,arch};
}
function yesterdayThread(parent,page){
 const n=page.wires.length*22;
 const geo=new THREE.BufferGeometry(),pos=new THREE.BufferAttribute(new Float32Array(3*n),3).setUsage(THREE.DynamicDrawUsage);
 const col=new THREE.BufferAttribute(new Float32Array(3*n),3).setUsage(THREE.DynamicDrawUsage);
 geo.setAttribute('position',pos);geo.setAttribute('color',col);
 const thread=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({vertexColors:true}));
 thread.frustumCulled=false;parent.add(thread);
 const colour=new THREE.Color();
 const posAt=(f,a,b,p,k)=>{
    const x=lerp(a.x,b.x,p),z=lerp(a.z,b.z,p);
    pos.setXYZ(k,x,lerp(a.y,b.y,p)-.642-2.7*p*(1-p),z);
    col.setXYZ(k,colour.r,colour.g,colour.b);
 };
 return q=>{
    let k=0;
    for(const [d,p] of page.wires){
       const j=clockIndex(d.bit),a=yesterdayDatum(q,d),f=q.floors[p.i];
       const b={x:f.x,y:f.h,z:f.z};
       for(let i=0;i<11;i++){
          colour.setHex(q.keys&d.bit?clockEdges[j]:clockMarks[j]);
          const on=(i+11-Math.floor(q.tick/7)%11)%11;
          colour.multiplyScalar(q.keys&d.bit?on<3?2.4:.99:.352);
          posAt(f,a,b,i/11,k++);posAt(f,a,b,(i+.772)/11,k++);
       }
    }
    pos.needsUpdate=col.needsUpdate=true;
 };
}
function clockInstruments(page,parts,q,t,u){
 const {buttons,stamp,goal,wires}=parts;
 const open=ss(.5,.95,u);
 for(const b of buttons){
    const lit=!!(q.keys&b.n.bit),d=yesterdayDatum(q,b.n);
    b.root.position.set(d.x,d.y,d.z);b.root.scale.setScalar(.001+.999*open);
    b.button.position.y=lit?-.071:.104;
    b.button.material.userData.u.uFx.value.z=lit?.39:.009;
    b.glow.material.opacity=(lit?.548:.107)*open;
    b.ring.visible=!lit;b.ring.rotation.y=CALM?0:t*.277;
    if(b.top){
       const f=q.floors[b.n.i];
       const apex=f.p.h+f.p.height+2.584;
       b.tower.position.set(d.x+(Math.sign(f.p.x)||1)*1.35,lerp(-6.58,apex,open),d.z-.702);
       b.tower.scale.setScalar(.001+.999*open);
       b.top.rotation.z=lit&&!CALM?.406*Math.sin(t*10.4):0;
    }
 }
 const s=yesterdayDatum(q,page.stamp),a=q.stamp<0?0:ss(0,51,q.tick-q.stamp);
 stamp.root.position.set(s.x,s.y+3*a,s.z);stamp.root.visible=a<1;
 stamp.root.scale.setScalar(.001+open*(1-a));
 stamp.a.position.y=1.34+.146*Math.cos(t*2.577);stamp.a.rotation.set(-.799,.417*Math.sin(t*1.734)+a*TAU,.166);stamp.a.scale.setScalar(1.27);
 const g=yesterdayDatum(q,page.end);
 goal.root.position.set(g.x,g.y,g.z);goal.root.scale.setScalar(.001+open);
 goal.arch.scale.y=1;goal.letter.visible=true;goal.light.material.opacity=.631;
 goal.letter.position.set(0,1.82+.215*Math.sin(2.539*t),0);
 goal.letter.rotation.set(-.825,.225*Math.sin(t*1.726),-.099);
 goal.letter.scale.setScalar(1.117);
 goal.light.position.copy(goal.letter.position);
 if(open>.025)wires(q);
}
