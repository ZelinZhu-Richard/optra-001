/* Stitches drawn straight into the depth buffer of the folded letter.
   The ivory line visits every arch. The gilded line *is* your first
   flight. The two wing vortices start at the actual hinges of the model. */
function braidWakes(stage){
 const pen=chaseInk(stage.scene,9,2304,false,stage.lens);
 const bloom=chaseGlows(stage.scene,11,640);
 const {pilot,lens}=stage;
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 const lightX=new THREE.Vector3(),lightY=new THREE.Vector3();
 const tip=[new THREE.Vector3(),new THREE.Vector3()];
 const trail=[new THREE.Vector3(),new THREE.Vector3()];
 const v=new THREE.Vector3();
 const line=(p,q,w,end,ink,k,alpha=k)=>pen.line(p.x,p.y,p.z,q.x,q.y,q.z,w,end,ink,k,alpha);
 const glow=(p,r,ink,k)=>bloom.dot(p.x,p.y,p.z,r,ink,k);
 function gleam(p,w,h,r,k,col=0xfff9ce){
    for(let j=0;j<4;j++){
       const u=r+j*TAU/4,l=j%2?h:h*.76;
       v.copy(p).addScaledVector(lightX,l*Math.cos(u)).addScaledVector(lightY,l*Math.sin(u));
       line(p,v,w,.001,col,k,k*.61);
    }
 }
 function thread(q,t,run,mirror){
    const step=mirror?3:4;
    const start=Math.max(mirror?TURN_SPAN:0,Math.floor((q.s-20)/step)*step);
    const end=Math.min(TURN_LENGTH,q.s+312);
    const col=mirror?0xffdf56:q.s>TURN_SPAN?0x91fdfb:0xfff9e8;
    let first=true;
    const follow=mirror&&mirrorDistance(run,q)<3.85;
    for(let s=start;s<=end;s+=step){
       const along=mirror?matchTrace(run,s,true):stampThread(q,s);
       if(!along)break;
       turnWorld(s,along.x,along.h,b);
       const dist=s-q.s;
       const alpha=(1-ss(148,312,dist))*ss(mirror?-17:-4,mirror?4:32,dist);
       const beat=.5+.5*Math.sin(s*.19-t*6.21);
       const width=mirror?.131:.072+.002*Math.max(0,dist);
       const k=mirror?.57+beat*.32:.82;
       const draw=mirror||s%(3*step)!==0;
       if(draw&&!first){
          if(mirror)line(a,b,width*2.18,width*2.18,0xff8c15,k*.29*alpha);
          line(a,b,width,width,col,k*alpha);
       }
       if(s%(mirror?12:24)===0){
          const r=mirror?.803+.36*beat:.82+Math.max(0,dist)*.0133;
          glow(b,3.76*r,col,alpha*(.29+.15*beat));
          gleam(b,.122*r,.73*r,t*.56+s,alpha*.86,col);
       }
       a.copy(b);first=false;
    }
    if(follow){
       const pt=matchTrace(run,q.s,true);
       turnWorld(q.s,pt.x,pt.h,c);
       glow(c,5.2,0xffca36,.42);
    }
 }
 function stitches(q,run,orbit){
    if(!run)return;
    const upto=q.s;
    const step=6;
    for(let s=0;s<upto+step;s+=step){
       const pt=matchTrace(run,Math.min(upto,s));
       if(!pt)break;
       turnWorld(pt.s,pt.x,pt.h,b);
       const hue=pt.s<TURN_SPAN?0xffbb25:0x7efff7;
       if(s)line(a,b,1.36,1.36,hue,.96);
       if(s%30===0)glow(b,16,hue,.49);
       a.copy(b);
    }
    const size=ss(.296,.926,orbit)**1.54;
    glow(pilot.pivot.position,59*size,0xffeeee,.98);
    if(size>.018)gleam(pilot.pivot.position,3.4*size,18*size,.12,.97);
 }
 function tips(q,t,run){
    if(!run||q.tick<1)return;
    const n=Math.floor((q.tick-1)/twinTraceStep);
    const shine=ss(0,28,q.boost),span=Math.round(18+12*shine);
    const wet=stage.u.fSea.value>.5;
    let before=0;
    for(let i=0;i<=span;i++){
       const p=run.track[n-span+i+1];
       if(i!==span&&!p)continue;
       if(i===span)pilot.fly(q,t);
       else pilot.fly(p,p.tick*TURN_TICK,true);
       const k=(i+1)/(span+1),w=.077+shine*.105;
       for(let j=0;j<2;j++){
          const z=pilot.wings[j].finger.getWorldPosition(tip[j]);
          const ink=shine>.24?0xffbf52:wet?0x48f8ff:0xfffbde;
          if(before){
             line(trail[j],z,w*before,w*k,ink,.78*before,.78*k);
             line(trail[j],z,w*2.7*before,w*2.7*k,ink,.125*before,.15*k);
          }
          if(i%2===0||i===span)glow(z,(1.6+2.8*shine)*k,ink,(.24+.62*shine)*k);
          trail[j].copy(z);
       }
       before=k;
    }
 }
 function stampBloom(q){
    const m=q.marks[q.next-1];
    if(!m||!m.value||CALM)return;
    const age=q.time-m.time,life=1.1;
    if(age>life||age<0)return;
    const wet=m.n>=6;
    const hue=m.paired?0xffde46:wet?0x72fafa:0xffc335;
    const f=curlFrame(q.s),h=age/life,fade=1-ss(.22,.98,h);
    const pt=twinPosition(q.s,q.x,q.h);
    for(let i=0;i<(m.paired?45:27);i++){
       const theta=i*2.3982+q.seed*.012+.65*age;
       const r=(.95+1.46*(i%7)/8)*(3+4.82*Math.sin(h*2.5));
       const x=Math.cos(theta)*r,y=Math.sin(theta)*r-1.59*h*h;
       const front=1.09+Math.sin(.864*i)*4.2-5.72*h;
       curlAxis(f,x,y,front,b);b.add(pt.p);
       curlAxis(f,x*.935,y*.932,front-.42-.69*h,c);c.add(pt.p);
       line(c,b,.016,.09*fade,hue,fade*.47,fade);
       if(i%3===0)gleam(b,.097*fade,.57*fade,theta+.63*age,fade);
       glow(b,2.74*fade,hue,.64*fade);
    }
 }
 function gildedWake(age){
    const size=ss(1.12,3.35,age);
    if(size===0)return;
    const nose=stage.fish.bones[0];
    const dust=0xffb329;
    glow(nose,107,0xffd981,.634*size);
    const n=stage.fish.bones.length;
    const tail=stage.fish.bones[n-4];
    const phase=CALM?0:age;
    // A tail of glints hangs briefly in the air after the fins pass.
    for(let i=0;i<139;i++){
       const u=(phase*.454+i*.38897)%1;
       const stamp=age-.507-u*2.98;
       const life=ss(.54,1.67,stamp)*.736*ss(0,.16,u)*(1-ss(.41,1,u))*size;
       if(life<.002)continue;
       replyPoint(stamp,stamp,b);
       const spin=i*4.114+phase*1.1;
       const d=11+41*u;
       b.x+=Math.cos(spin*1.62)*d;
       b.y+=Math.sin(spin*.638)*d-28*u*u;
       b.z+=Math.cos(spin)*d;
       const h=i%4?1.4:3.81;
       glow(b,h*9,i%3===0?0xfffc92:dust,.84*life);
       gleam(b,h*.573,h*2.48,spin,life);
    }
    const tailAge=age-.623;
    a.copy(tail);
    for(let j=1;j<66;j++){
       const f=j/66,stamp=tailAge-3.1*f;
       replyPoint(stamp,stamp,b);
       const power=ss(.46,1.61,stamp)*size*(1-f);
       if(power<.016)break;
       line(a,b,1.546*power,1.38*power,0xffe484,.84*power);
       line(a,b,5.91*power,5.39*power,dust,.26*power);
       glow(b,26,dust,.41*power);
       a.copy(b);
    }
 }
 function draw(q,t,angle){
    const {run,orbit=0,paper=1}=angle;
    pen.clear();bloom.clear();
    lightX.setFromMatrixColumn(lens.matrixWorld,0);
    lightY.setFromMatrixColumn(lens.matrixWorld,1);
    if(paper===1){
       if(orbit>.24){
          stitches(q,run,orbit);
          if(angle.reply&&q.both===6)gildedWake(angle.reply);
       }
       else{
          if(angle.guide!==false)thread(q,t,run,false);
          if(run&&q.s>TURN_SPAN-273)thread(q,t,run,true);
          stampBloom(q);
          tips(q,t,run);
       }
    }
    pen.finish();bloom.finish();
 }
 return {draw};
}
