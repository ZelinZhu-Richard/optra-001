/* The colour changes at the very same ticks as the input windows.
   Draw the rim, the moving shutter and a geometric change of shape. The
   light edge still has a dark backing on both white water and black ink. */
function wakeAperture(v,p,size,spread,open,lit,dim=false){
 if(lit<=0)return;
 const c=v.cues,silver=open===2,ink=0x07172e;
 const rim=dim?0x9192ac:silver?0xffffff:open?0xa8ffff:0x84d8f4;
 const brass=dim?0xb3a696:silver?0x6bffff:0xffae31;
 const scale=size;
 const at=edgePlane(c,p.x,p.y,p.z,scale);
 const point=(a,d)=>at(Math.cos(a)*d,Math.sin(a)*d,0);
 const arc=(angle,len,r,col,width,n)=>{
    let last=point(angle,r);
    for(let j=1;j<=n;j++){
       const q=point(angle+len*j/n,r);
       c.line(...last,...q,width,width,col,lit);last=q;
    }
 };
 const cut=1+spread;
 arc(0,TAU,1,ink,.084*scale,52);
 if(!silver){
    arc(0,TAU,cut,ink,.072*scale,60);
    arc(0,TAU,cut,brass,.029*scale,60);
 }
 arc(0,TAU,1,rim,(silver?.057:.023)*scale,52);
 for(let i=0;i<4;i++){
    const a=i*TAU/4;
    if(silver){
       arc(a-.629,1.258,1.18,ink,.081*scale,15);
       arc(a-.629,1.258,1.18,brass,.033*scale,15);
       c.star(...point(a,1.18),scale*.112,scale*.413,rim,lit,a);
    }
    for(const d of [-1,1]){
       const u=point(a,cut+.048),l=point(a+d*.161/cut,cut+.221);
       c.line(...l,...u,scale*.103,scale*.043,ink,lit);
       c.line(...l,...u,scale*.041,scale*.036,silver?rim:brass,lit);
    }
 }
 if(silver&&!CALM)v.shine.dot(p.x,p.y,p.z,scale*7.276,0x49ffff,.61*lit);
}
// One slash of a folded dart. Its tail is drawn on the same arc as its tip,
// including after the rider reverses the direction of the flight.
function wakeDart(v,sample,t,extent,wide,alpha,foil){
 let last;
 for(let i=0;i<=24;i++){
    const u=i/24,pos=sample(t-u*extent),size=Math.sin(u*Math.PI)**.766*wide;
    if(last){
       const a=alpha*(1-u*u);
       wickStitch(v,last,pos,size,size,foil[0],a);
       wickStitch(v,last,pos,.724*size,.721*size,foil[1],a);
       wickStitch(v,last,pos,.304*size,.296*size,foil[2],a);
       wickStitch(v,last,pos,.075*size,.071*size,foil[3],a);
    }
    if(!i){
       v.shine.dot(pos.x,pos.y,pos.z,10.951*wide,foil[2],.984*alpha);
       v.lines.star(pos.x,pos.y,pos.z,.16*wide,1.48*wide,foil[3],alpha,t*4.283);
    }
    last=pos;
 }
}
function wakeNeedle(v,q,k,h){
 const {a,d,window,inRange}=h,rule=wakeRules[q.level],wave=a.kind==='wave';
 const lit=ss(0,24,q.at-a.start)*ss(a.lock+32,a.lock-17,d);
 if(!lit)return;
 const target=crewV((wave?q.x:a.x)*k.track,wave?7.04:6.533,-2.067);
 const travel=1-clamp(d/a.lock,0,1);
 const arc=u=>{
    const f=sat(u);
    const p=v.mouth.clone().lerp(target,f);
    p.y+=Math.sin(Math.PI*f)*(wave?1.31:3.26);
    p.x+=q.side*Math.sin(Math.PI*f)*1.269;
    return p;
 };
 const at=arc(travel);
 if(!wave){
    wakeDart(v,arc,travel,.283,.737,lit,edgePearl);
    const lanes=rule.reach*k.track;
    for(const d of [-1,1]){
       const x=target.x+lanes*d;
       v.lines.line(x,1.664,-.087,x,1.664,-22,.044,.129,0x0a233b,lit*.68,0);
       v.lines.line(x,1.664,-.087,x,1.664,-22,.018,.053,0x78ffff,lit,0);
    }
 }
 const spread=1.284*ss(rule.silver,a.lock,d);
 const center=wave?target:at;
 const depth=wave?1:1.027+1.073*(1-travel);
 const size=depth*(1.387-.361*k.slim);
 wakeAperture(v,center,size,spread,window,lit,!inRange);
 const c=v.cues;
 if(wave){
    const dot=edgePlane(c,center.x,center.y,center.z,size);
    for(let j=0;j<2;j++)for(const s of [-1,1]){
       const a=dot(0,.353-j*.4,0),b=dot(s*.433,-.028-j*.4,0);
       c.line(...a,...b,size*.132,size*.127,0x10213d,lit);
       c.line(...a,...b,size*.063,size*.06,0xaaffff,lit);
    }
 }else{
    c.star(at.x,at.y,at.z,size*.258,size*.749,0x082039,lit,.785);
    c.star(at.x,at.y,at.z,size*.167,size*.607,window===2?0xffffff:0x81f7ff,lit,.785);
 }
}
function wakeCutCue(v,q,k){
 if(q.state!=='dive'||k.cut>207)return;
 const lit=ss(87,123,k.cut)*(q.skill?0:1),grade=wakeCutWindow(q);
 const size=(1.18-.106*k.slim)*(1+.64*ss(183,103,k.cut));
 wakeAperture(v,v.target,size,1.24*ss(175,86,k.cut),grade,lit);
}
function wakeRebound(v,q,k){
 const l=q.last;
 if(!l||q.at-l.when>106||l.grade<0)return;
 const {time:t}=k,age=q.at-l.when;
 const wave=l.kind==='wave';
 const hit=crewV(l.x*k.track,wave?7.04:6.533,-2.067);
 const ink=l.grade===2?edgeGold:l.grade===1?edgePearl:edgeRose;
 edgeBlow(v,hit.x,hit.y,hit.z,age*STEP,1.143-.232*k.slim,ink,q.side*.91,l.grade===2);
 if(!l.grade||!wakeQuill(l))return;
 const travel=age/42;
 const ret=u=>{
    const f=sat(u),p=hit.clone().lerp(v.target,f*f);
    p.y+=Math.sin(Math.PI*f)*3.411;
    p.x-=Math.sin(Math.PI*f)*4.266*q.side;
    return p;
 };
 if(travel<1.35)wakeDart(v,ret,travel,.398,1.116,ss(1.352,1,travel),ink);
 if(age>=41)edgeBlow(v,v.target.x,v.target.y,v.target.z,(age-41)*STEP,
    2.19-.513*k.slim,ink,-q.side*.652,true);
}

/* The late strokes are the two clear notes in wakeScore. Radiate
   from the actual bead under the rim, in the space of the rider. */
function wakeResonance(v,k){
 const age=k.end-(k.end>=592?592:370);
 if(age<0||age>111)return;
 const {x,y,z}=v.clapper,f=age/111,h=ss(1,.14,f);
 v.shine.dot(x,y,z,3.588,0xfff29a,.517*h);
 if(k.calm)return;
 const at=edgePlane(v.lines,x,y,z,1);
 for(const side of [-1,1])for(let j=0;j<2;j++){
    const u=f-j*.22;if(u<0)continue;
    const r=.416+4.61*(1-(1-u)**2);
    let p;
    for(let i=0;i<=12;i++){
       const a=(i-6)*.063,c=Math.sin(i*Math.PI/12);
       const t=at(r*side*Math.cos(a),r*.833*Math.sin(a));
       if(i)v.lines.line(...p,...t,.041*c,.041*c,j?0xfff6ad:0xc3ffea,h*.86);
       p=t;
    }
 }
}
