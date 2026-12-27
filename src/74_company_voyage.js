/* A slipstream is sampled by the same 120 Hz clock as the attack
   that made it. Its two edges widen from the turn the player actually
   took, which makes an ink skate leave a curved wake on a calm canal. */
function crewTravelMark(fx,q){
 if(!q.field.arts)return;
 const a=crewLead(q),t=a.travel;
 const rows=fx.runs;
 for(let i=rows.length-1;i>=0;i--)if(q.t-rows[i].last>51)rows.splice(i,1);
 if(!t)return;
 let r=rows[rows.length-1];
 if(!r||r.ref!==t){
    r={ref:t,last:q.t,i:t.kind};rows.push(r);
 }
 r.last=q.t;
}
function crewPassThreads(fx,q,r){
 const {add,paint}=fx,id=r.i;
 const age=q.t-r.last,swish=r.ref.trail;
 const points=swish.length;
 const skate=id===2,match=id===0,breeze=id===1;
 if(points<2||id===3)return;
 const angle=q.t*.111;
 const hot=[0xffef9a,0xd7fff4,0x9af9ff][id],color=[0xff5114,0x57e8b4,0x2a8fff][id];
 const outer=[0xe52813,0x42a985,0x5925c4][id];
 const span=skate?1.007:match?.353:.747;
 const life=ss(skate?42:32,0,age);
 if(life<.008)return;
 for(const side of [-1,1]){
    let last,lip,k;
    for(let i=0;i<points;i++){
       const sample=swish[i],heading=sample.yaw;
       const t=(points-1-i+age/3)/22;
       const flux=sat(1-t)*life;
       const spread=span+(skate?2.83:breeze?.831:.313)*t;
       const turning=.107*Math.sin(i*.377+angle);
       const l=skate?.051:match?.287+.247*Math.sin(3.86*t+side):1.271+.192*turning;
       const y=skate?Math.max(crewWaterline(q,sample.x,sample.z)+.028,sample.y-.097)+t*.076:sample.y+l;
       const trail=match?.364+.476*flux:skate?.423+.417*t:.331;
       const at=(w,h=0)=>crewV(sample.x+Math.cos(heading)*side*w,y+h,sample.z-Math.sin(heading)*side*w);
       const a=at(spread+.064*turning),b=at(spread+trail,skate?.043+t*.071:.227*side+trail*.433);
       if(last){
          paint.band(last,lip,b,a,outer,k*.618,0,flux*.581,t+.045,t,color);
          add.band(last,lip,b,a,color,k*.293,4,flux*.294,t+.045,t,hot);
          add.dash(last,a,skate?.087:match?.097:.066,hot,k,flux);
          if(skate)add.dash(lip,b,.033,0xe7ffff,k*.764,flux*.857);
          if(match){
             const rise=.381+.736*hash2(i,side);
             const tip=at(spread+.383*turning,rise*flux);
             paint.face(a,b,tip,color,flux*.698);add.face(a,b,tip,hot,flux*.341);
          }
       }
       if(i%2||fx.level===2){
          const w=hash2(Math.floor(r.last/3)+i-points,side*777);
          const spray=at(spread+(w-.5)*.994,.149+flux*w*(skate?.873:match?.73:.863));
          add.card(spray,.043+.056*w,.087+.073*w,hot,.843*flux,1,side*.716);
          if(skate)paint.card(spray,.044+.034*w,.071+.086*w,0xcdffff,.822*flux,1,w+turning);
       }
       last=a;lip=b;k=flux;
    }
 }
}
function crewTravelRope(fx,q,v,a,t){
 const r=v.heroes[3];
 if(!r||t.age<2)return;
 const gong=crewRole(a)===7;
 const hand=crewHandPoint(a,r,gong?'hand-1':'hand1'),end=crewHandPoint(a,r,gong?'weapon-1':'weapon1',0,gong?.061:-.586,0);
 const dist=end.distanceTo(hand),n=Math.ceil(dist/(v.level?.342:.491));
 let prev=hand;
 const k=ss(0,9,t.age)*ss(t.max,t.max-6,t.age);
 const bend=clamp(dist*.063,.07,.917);
 for(let i=1;i<=n;i++){
    const u=i/n,m=Math.sin(u*Math.PI);
    const wave=Math.sin(u*TAU*2-.113*t.age)*ss(t.slack+14,0,t.age);
    const next=hand.clone().lerp(end,u);
    next.y+=m*bend*(wave-.436);
    crewChainLink(fx,prev,next,k,!!(i%2));
    if(i%4===0&&k>.1)fx.add.card(next,.119,.119,0xffe64b,k*.737,2);
    prev=next;
 }
 const head=crewHandPoint(a,r,gong?'weapon-1':'weapon1',0,gong?.451:1.712);
 const blink=Math.pow(Math.sin(t.age*.272),4);
 fx.add.card(head,.582,.77,0xff9c22,.781,2);
 fx.add.card(head,.447+blink,.437+blink,crewFoil,.821,5,fx.time*1.8);
 if(t.age>=t.slack-2&&t.age<t.slack+28){
    const u=(t.age-t.slack+2)/30;
    crewArc3D(fx.add,head,u*1.51,u*1.83+.032,crewGold,.893*(1-u),0,Math.PI,.04,24);
 }
}
function crewQuillAir(fx,a,t){
 const {add,paint}=fx,age=t.age;
 const k=ss(0,19,age)*ss(t.max,t.max-23,age);
 for(const d of [-1,1]){
    let near,far;
    for(let j=0;j<=21;j++){
       const u=j/21,turn=(d<0?Math.PI:0)+a.yaw+age*.098+u*7.42;
       const height=1.61-4.22*u,r=.31+1.063*Math.sin(u*Math.PI*.82)+.494*u;
       const x=crewPolar(a,turn,r,height),y=crewPolar(a,turn,r+.221*Math.sin(Math.PI*u),height-.562);
       if(j){
          const alpha=Math.sin(Math.PI*u)*k;
          paint.band(near,far,y,x,0x198b79,alpha*.516,4,alpha*.56,u,u+.143,0xbaffdb);
          add.dash(near,x,.091,0x74ffcd,alpha*.91,alpha*.887);
       }
       near=x;far=y;
       if(j%3===1)add.card(x,.092,.223,0xf1ffa8,k,1,turn);
    }
 }
}
function crewVoyageInk(fx,q,v){
 const a=crewLead(q),t=a.travel;
 for(const r of fx.runs)crewPassThreads(fx,q,r);
 if(t?.kind===3)crewTravelRope(fx,q,v,a,t);
 if(t?.kind===1)crewQuillAir(fx,a,t);
 if(t?.kind===2){
    for(const d of [-1,1]){
       const p=crewPolar(a,a.yaw+d*Math.PI*.5,1.434,.173);
       fx.add.card(p,.761,.377,0x1b7bfc,.973,2);
       fx.add.card(p,.323,.298,0xe7ffff,.848,5,d*.47);
    }
 }
 if(t?.kind===0){
    const p=crewHandPoint(a,crewRole(a)===8?v.keeper:v.heroes[0],'weapon1',0,crewRole(a)===4?.493:1.174,0);
    fx.add.card(p,.789,.947,0xff5717,.717,2);
    fx.add.card(p,.363,.771,crewFoil,.713,5,-.277);
 }
}
