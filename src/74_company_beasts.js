/* Portraits and battles share their pattern. A rig is made once per
   visible animal, never per frame or per change of equipment. */
function crewBeastSeat(v,b,t,size,rest=false){
 const rigs=v.beasts??=new Map();
 let r=rigs.get(b.role);
 if(!r){
    r=crewBeastRig(b.role);rigs.set(b.role,r);
    v.sc.add(r.mesh);
 }
 crewBeastPose(r,b,t,size,rest);
 if(rest)r.aperture.w=0;
 return r;
}
function crewBeastShow(v,q){
 if(!q.beasts?.length||q.plane)return;
 for(const b of q.beasts){
    const k=b.role,size=[.86,.635,.881,.942,.722,.677,.601,1.08][k];
    crewBeastSeat(v,b,q.clock*CREW_DT,size);
 }
}
function crewBeastPortrait(d,v){
 const k=d.card,s=[1,-1,1,1,-1,1,1,-1][k],time=d.age;
 const scale=[.94,.597,.762,.888,.597,.662,.604,1.063][k];
 const fly=k!==0&&k!==3&&k!==7;
 const x=[.962,-.959,1.09,1.11,-.946,1.036,.973,-1.05][k];
 const y=fly?[0,1.978,1.946,0,2.02,2.18,2.09,0][k]+.096*Math.cos(time*2):k===7?.349:.386;
 crewBeastSeat(v,{role:k,yaw:Math.PI-.691*s+d.roll*.61,x,y,z:fly?-.269:.323},time,scale,true);
}

function crewBeastInk(fx,v,q){
 const add=fx.add,time=fx.time;
 // Scale brightness, not the size of a pet, when more colours join.
 const group=q.beasts||[],lean=1/Math.sqrt(Math.max(1,group.length));
 for(const [id,r] of v.beasts){
    if(!r.mesh.visible)continue;
    const b=group.find(z=>z.role===id),point=r.mesh.position;
    const tone=CREW_BEASTS[id].tone,hot=CREW_ROSTER[id].bright;
    const power=b?lean:1,dive=b?.dive;
    const k=power*r.show.x;
    const burst=b?b.glow/45:0;
    add.card(point,.74,.74,tone,(.179+.233*burst)*k);
    const fly=id!==0&&id!==3&&id!==7;
    if(!dive){
       for(let j=0;j<5;j++){
          const u=(time*.603+j*.2)%1,t=j*2.402+time*.39;
          const p=crewV(point.x+.481*Math.sin(t),point.y-.187+u*.674,point.z+.486*Math.cos(t));
          const w=.047+.038*Math.cos(t);
          add.card(p,w,w*1.43,j%2?hot:tone,k*.863*Math.sin(u*Math.PI),1,t);
       }
       if(!fly||!b){
          const floor=crewPrintAt(fx,point.x,point.z,.028,point.y+.013);
          if(point.y-floor.y<2.78){
             if(!fly)crewMarkArc(fx,fx.paint,floor,0,.428,0x181637,.233*k);
             for(let i=0;i<3;i++)crewMarkArc(fx,add,floor,.403,.441,tone,.558*k,i*TAU/3+time*.927,.59,.018,8);
          }
       }
    }
    if(!b)continue;
    if(b.caught||b.heat){
       const count=id===7?Math.ceil(b.caught/80):b.heat||1;
       for(let i=0;i<count;i++){
          const phase=time*2.467+i*TAU/count;
          const p=crewV(point.x+.396*Math.cos(phase),point.y+.359+.112*Math.sin(phase*2),point.z+.396*Math.sin(phase));
          crewFlair(fx,p,phase,.91*k,id===6?.202:.116,tone,crewShine);
       }
    }
    let prev=b;
    const size=dive?.164:.058,n=b.ribbon.length;
    for(let i=0;i<n;i++){
       const p=b.ribbon[(b.cursor+11-i)%12],f=1-i/n;
       if(crewGap(p,prev)>4)break;
       if(crewGap(p,prev)>.009||Math.abs(p.y-prev.y)>.009){
          add.dash(prev,p,size*f,hot,.763*k*f,.421*k*f,3,.78,tone);
          if(i%3===1)add.card(p,.095*f,.126*f,tone,k*f,1,time+i);
       }
       prev=p;
    }
 }
}
function crewBeastBurst(fx,e,age){
 const col=CREW_BEASTS[e.role].tone,hot=CREW_ROSTER[e.role].bright;
 const t=age/69,k=ss(1,.074,t)/Math.sqrt(e.count||1),p=crewVec(e);
 if(e.type==='foldEcho'){
    const end=crewV(e.tx,e.ty,e.tz);
    fx.add.dash(p,end,.137,col,.219*k,k,3,.5,hot);
    crewFlair(fx,end,.516,k,.36,col,hot);return;
 }
 if(e.type==='foldStrike'){
    const r=e.r*(1-(1-t)**4);
    for(let i=0;i<4;i++){
       const dir=i*Math.PI/2+t*1.131;
       crewMarkArc(fx,fx.add,p,.92*r,r,col,k*.748,dir,.69,.078,10,4);
       crewMarkArc(fx,fx.add,p,.89*r-.039,.89*r,hot,k*.877,dir-.161,.49,.124,10);
    }
    p.y+=.5;
 }else crewFlair(fx,p,.317,k,.759,col,hot);
 crewSplinters(fx,p,e.id,t,17,col,hot,e.r||1.35,.094,.421,true);
}

// Bend the shoulder rig around the exchange, leaving aim and the
// input bearing alone. Camera restrictions have priority over this
// move. It is never used by the shared two-pilot camera.
function crewBeastArc(q,a,e,calm){
 if(calm||!q.beasts?.length||a.glide||a.swim||a.aim||q.stag?.on)return 0;
 const b=q.beasts.find(b=>b.dive?.count>=2);
 if(!b)return 0;
 const d=b.dive,t=d.age,n=d.count;
 const range=ss(11,4.7,crewGap(a,d));
 const end=27+(n-1)*17;
 return ss(0,34,t)*ss(end+48,end,t)*range*(n===2?.731:1);
}
