/* A cord runs from each fixed mooring to a joint in the crown. The
   filaments stop drawing at the travelling cut, in both directions. */
function crewHartCord(fx,start,end,dye,fray,broken,strong,opacity){
 const {paint,add,time:t}=fx;
 const steps=fx.level===2?38:fx.level?28:17;
 const dist=start.distanceTo(end),slack=clamp(.106*dist,.56,2.12)*(1-.669*fray);
 const edge=end.clone().sub(start).normalize();
 const width=crewV().crossVectors(edge,crewUp).normalize();
 const at=k=>{
    const curve=4*k*(1-k),r=t*4.24-k*6.21;
    const pos=start.clone().lerp(end,k).addScaledVector(width,curve*(.113*Math.sin(r)+broken*.973*Math.sin(k*16.38-t*5)));
    pos.y=Math.max(.064,pos.y+curve*(-slack+.081*Math.cos(r)+broken*.762*Math.sin(r-k*4.48)));
    return pos;
 };
 const tone=strong?dye:0xc02d24;
 let old=at(0);
 for(let j=1;j<=steps;j++){
    const k=j/steps,next=at(k);
    if(Math.abs(k-.501)>broken*.612){
       const side=(j%3?1:.752)*opacity;
       paint.dash(old,next,.076,tone,.88*side);
       add.dash(old,next,.024,strong?0xfff2bd:0xffb959,side*(.717-.252*fray));
       if(fx.level&&j%4===1){
          const knot=old.clone().lerp(next,.61);
          add.card(knot,.147,.191,strong?dye:0xffc160,side*.726,2,t*.946);
          const tip=knot.clone().addScaledVector(width,.113*Math.sin(j+t*4.43));
          tip.y-=.227;
          paint.dash(knot,tip,.074,0xd7aa4f,side*.763);
       }
    }
    old=next;
 }
 if(broken>0&&broken<1){
    const mid=at(.5);
    for(let j=0;j<27;j++){
       const theta=j*2.399+1.71;
       const p=crewPolar(mid,theta,1.38*broken*(1+Math.sin(1.7*j)*.434),
          broken*(4.37*hash2(j,38)-1.21)-1.87*broken*broken);
       add.card(p,.078,.391*(1-broken),dye,1-broken,2,theta);
       paint.card(p,.073,.152,j%3?dye:0xffeab2,1-broken,0,theta+t*8.41);
    }
 }
}
function crewHartSky(fx,q,story){
 const {paint,add,time:t}=fx;
 const power=story?1:ss(0,40,q.t-q.hart.flight);
 const lift=story?.shot===2?1.3:.644;
 const n=fx.level===2?103:fx.level?59:24;
 for(let j=0;j<n;j++){
    const turn=j*2.3999632+t*.235;
    const radius=2.42+hash2(j,8412)*17.38;
    const at=crewV(Math.sin(turn)*radius,crewWrap(j*.621+t*(.328+.467*hash2(j,72)),5.92)+5.894,Math.cos(turn)*radius);
    const w=.068+hash2(834,j)*.091;
    const k=power*ss(.12,.781,at.y)*ss(11.82,8,at.y);
    paint.card(at,w*1.5,w,0xffedcb,k*.817,0,turn-t*2.671);
    add.card(at,w*3.46,w*3.46,j%3?0xffb44f:0xffefae,k*.48,2);
 }
 // Two pleated bands over the arches. Each stripe has its own phase.
 if(!fx.level)return;
 for(let j=0;j<2;j++){
    const step=fx.level===2?106:64;
    let prev,past;
    for(let i=0;i<=step;i++){
       const a=i*TAU/step;
       const h=12+4.83*j+2.7*Math.cos(a*4+t*.63)+1.76*Math.sin(7*a-t*.453);
       const b=crewV(Math.sin(a)*(62-8*j),h,Math.cos(a)*(62-8*j));
       const c=b.clone().multiplyScalar(1.049);
       c.y+=lift*(8.59+3.14*Math.cos(t+a*11));
       if(i){
          const glow=.23+.156*Math.cos(a*11+t*1.433);
          add.band(prev,b,c,past,j?0xffac55:0x71ffe4,power*glow*.512,0,0);
          add.dash(prev,b,.066,j?0xffd26b:0x85ffe7,power*glow);
       }
       prev=b;past=c;
    }
 }
}
function crewHartInk(fx,v,q,story=null){
 const s=q.hart,o=q.foes[0],r=v.foes.get(o);
 if(!r||!r.mesh.visible)return;
 const t=fx.time,{add}=fx;
 if(story?.end||s.flight){crewHartSky(fx,q,story);return;}
 const actor=story?.actor||o;
 for(let i=0;i<4;i++){
    if(actor.loose&1<<i)continue;
    const joint=r.j['bell'+i];
    const tip=joint.localToWorld(crewV(0,-.764*CREW_HART_BELLS[i%2].size,0));
    const head=joint.getWorldPosition(crewV());
    const glow=.327+.281*Math.sin(t*4.63+i*1.194);
    const d=crewDyeFor(i);
    add.card(tip,.582,.582,d,.37+glow*.59,2);
    if(!story&&o.plan&&o.phase==='wind'){
       const p=o.plan,k=ss(0,p.wind,p.age);
       const hit=p.key!=='hartRake'||(p.sign>0)===(i<2);
       if(hit){
          add.card(tip,.854+k,1.11+k,0xffab39,.592*k,2);
          add.card(tip,.09,.749,0xffe7a3,k*.892,2);
       }
    }
    const n=s.hard?[1,0,3,2][i]:i===1?0:i===3?1:-1;
    if(n<0)continue;
    const cut=s.binds[n];
    const amount=cut?ss(0,108,q.t-cut.t):0;
    if(amount>=1)continue;
    const active=n===s.binds.length;
    const tone=cut?.slot??(active?s.pending:-1);
    const anchor=crewV((i<2?1:-1)*(i%2?13.67:6.73),.647,i%2?-9.69:-16.367);
    const strength=active&&tone>=0||!!cut;
    const dye=tone>=0?crewDyeFor(tone):0xffb650;
    crewHartCord(fx,head,anchor,dye,active?1-s.cord/s.max:0,amount,strength,story?.shot===1?.441:active?.971:.68);
    add.card(anchor,1.27,1.27,dye,.58*(1-amount),2);
    if(active&&tone>=0){
       add.card(head,1.091,1.091,dye,.521,2);
       add.card(head,.142,.918,0xffedba,.822,2);
    }
 }
}
