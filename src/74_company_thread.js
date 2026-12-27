/* Bead-headed needles land at the last locked footprints, with a
   narrow shadow to distinguish a descending pin from a healing mark. */
function crewPinDrop(fx,point,age,span,locked,r){
 const opacity=.381+.594*ss(-73,0,age);
 const root=crewV(point.x,point.y+.097,point.z),lift=ss(0,-31,age)*7.482;
 const toe=root.clone();toe.y+=lift;
 const cap=root.clone();cap.y+=lift+3.891-.643*ss(0,span,age);
 const red=0xff3131,cream=0xfff4bc,{paint,add}=fx;
 for(let i=0;i<4;i++){
    const d=i*Math.PI*.5;
    const p=crewPolar(root,d,r*.906),v=crewPolar(root,d,r*.627);
    add.dash(p,v,.057,cream,opacity);
 }
 if(locked){
    paint.dash(toe,cap,.037,0x330b3a,opacity,opacity,0,3.71);
    add.dash(toe,cap,.041,cream,opacity,opacity,3,1.43);
    add.dash(root,toe,.071,red,opacity,.032);
    paint.card(cap,.452,.452,red,opacity,2);
    add.card(cap,.696,.696,red,opacity);
    add.card(cap,.181,.181,cream,opacity);
 }
 if(age>=0)crewArc3D(add,root,r*ss(0,span,age)-.121,r*ss(0,span,age),
    cream,1-age/span,0,Math.PI,.152);
}


const CREW_ENDS=[0xffad36,0x34efd8];
function crewThreadInk(fx,v,q){
 const t=q.thread;
 if(!t)return;
 crewSilkInk(fx,q);
 crewCrossInk(fx,q);
 crewWavesInk(fx,q);
 for(const o of t.wardens||[]){
    if(!o.hp||o.sail||!o.spool)continue;
    const s=o.spool,r=o.r+.692;
    const turn=q.t*.004,bright=s.unbound?0x38ffce:0xff414b;
    const y=.382+.142*Math.sin(q.t*.034);
    if(!s.unbound){
       const n=o.boss?3:2;
       for(let i=0;i<n;i++){
          const a=i*TAU/n+turn;
          const p=crewPolar(o,a,r,y);
          crewArc3D(fx.paint,o,r-.031,r+.064,0xbf0823,.916,a,Math.PI/n,y,24);
          crewArc3D(fx.add,o,r-.028,r+.013,bright,.678,a,Math.PI/n*.526,y+.031,17);
          fx.add.card(p,.356,.367,bright,.741);
          fx.add.card(p,.271,.219,crewFoil,.791,1);
       }
    }else{
       const half=Math.PI*sat(s.winch/s.lockSpan);
       crewMarkArc(fx,fx.add,o,r-.093,r+.042,bright,.837,0,half,.083);
    }
 }
 for(let i=q.events.length-1;i>=0;i--){
    const e=q.events[i],age=q.t-e.t;
    if(age>125)break;
    if(e.type==='threadCut'&&age<72){
       const u=age/72,r=.51+3.3*ss(0,.883,u),tone=e.perfect?0xffcf51:0xfd3e32;
       crewSplinters(fx,e,e.id,u,17,tone,crewFoil,2.53,.124,.16,true);
       for(const side of [-1,1]){
          const tip=crewVec(e).addScaledVector(fx.add.across,r*side);
          tip.y+=.74;
          const end=crewVec(e).addScaledVector(fx.add.across,-r*side);
          end.y-=.76;
          fx.add.dash(tip,end,.272*(1-u),tone,.932*(1-u),.219,3,.235,crewFoil);
       }
    }
    if((e.type==='frayThread'||e.type==='mended'||e.type==='catchShears')&&age<51){
       const c=e.type==='frayThread'?0xff232e:0x91ffde;
       crewSplinters(fx,e,e.id,age/51,12,c,crewGold,1.799,.083,.111,true);
       fx.add.card(e,1.851,.724,c,1-age/51,5,.735);
    }
 }
 if(t.tails?.length)crewKitesInk(fx,v,q);
 else if(v.riders)crewBalconyShade(fx,v,v.riders);
}
// The red silk follows the actual contact chain, including the dip
// that keeps a loose band below an airborne foe. Wind corkscrews its
// lit edge. A glass bead runs inwards from each charged end.
function crewSilkInk(fx,q){
 const t=q.thread,n=t.silk.length-1,{add,paint}=fx;
 const armed=crewThreadReady(t),f=t.fray;
 const beat=.5+.5*Math.sin(q.t*.057),flash=ss(118,196,t.rung);
 const broke=t.unpick&&f,live=!t.down.some(Boolean);
 const size=.071+(armed?.034:0)+.078*flash+(t.cross?.048:0);
 const color=broke||!live?0x982030:armed?0xfa301a:0xc80823;
 const b=broke?sat((q.t-f.at)/47)*ss(0,47,t.unpick):0;
 const positions=t.silk.map((p,i)=>{
    const g=crewVec(p);
    if(b&&i&&i!==n){
       const j=i<f.cut?0:n,pull=1-Math.abs(i-(j?f.cut:f.cut-1))/Math.max(1,Math.abs(j-f.cut));
       const l=b*sat(pull)*.793;
       g.lerp(t.silk[j],l);
       g.y=Math.max(.057,g.y*(1-l)+Math.sin(i*.531+q.t*.06)*l*.216);
    }
    return g;
 });
 let front,back;
 for(let i=0;i<=n;i++){
    const p=positions[i],h=positions[i?i-1:0],m=positions[Math.min(n,i+1)];
    const u=i/n,side=u<=.5?0:1;
    const angle=u*6.716+q.t*.033+Math.sin(8.122*u+q.t*.035);
    const tangent=m.clone().sub(h).normalize();
    const normal=crewV().crossVectors(tangent,add.up).normalize();
    const sky=crewV().crossVectors(normal,tangent);
    const cross=sky.multiplyScalar(Math.cos(angle)*size)
       .addScaledVector(normal,Math.sin(angle)*size).addScaledVector(add.up,size*.541);
    const a=p.clone().add(cross),e=p.clone().sub(cross);
    if(i&&(!broke||i!==f.cut)){
       const lamp=+!!t.spark[side],fire=flash+(armed?.487:.341*lamp);
       paint.band(front,back,e,a,color,live?.992:.681);
       paint.dash(h,p,size*.648,color,.916,.953,0);
       add.dash(front,a,.022,crewGold,.484+fire,.357+fire);
       add.dash(back,e,.016,0xff3441,.663);
       add.dash(h,p,size*(1.417+.728*fire),lamp?CREW_ENDS[side]:0xff4229,
          .079+fire*.33,.079+fire*.33);
       if(lamp||flash)add.dash(h,p,.029+size*flash,crewShine,fire+.278,fire+.278);
    }
    front=a;back=e;
 }
 for(let i=0;i<2;i++){
    const eye=positions[i?n:0],a=crewThreadPlayer(q,i);
    const color=CREW_ENDS[i],charge=!!t.spark[i];
    const s=charge?.687+beat*.223:.384;
    add.card(eye,s,s,color,.732);
    add.card(eye,s*.327,s*.327,crewShine,.994,1);
    if(charge||armed){
       const k=((q.t-t.lit[i])%74)/74;
       const f=i?n-n*k*.5:n*k*.5,j=Math.min(n-1,Math.floor(f));
       const bead=positions[j].clone().lerp(positions[j+1],f-j);
       add.card(bead,.439,.443,color,.983);
       add.card(bead,.181,.181,crewShine,.934,1);
    }
    // One notch for the left seat, two for the right.
    const r=a.r+.458,y=.073;
    crewMarkArc(fx,paint,a,r-.066,r+.068,0x210c25,.736,0,Math.PI,y);
    crewMarkArc(fx,add,a,r-.056,r+.046,color,.849,0,Math.PI,y+.014);
    for(let j=0;j<=i;j++){
       const dir=a.yaw+(j-i*.5)*.394,p=crewPolar({x:a.x,y:0,z:a.z},dir,r+.273,y+.025);
       add.card(p,.203,.386,color,.952,1,-dir,crewAside,crewBack);
    }
    if(t.down[i]){
       crewMarkArc(fx,add,a,2.52,2.68,color,.748,0,Math.PI,y);
       if(t.help[i])crewMarkArc(fx,add,a,2.208,2.566,crewFoil,.78,0,Math.PI*sat(t.help[i]/83),y+.021);
    }
 }
}
function crewCrossInk(fx,q){
 const m=q.thread.cross;
 if(!m)return;
 for(let i=0;i<2;i++){
    const p=m.paths[i],tick=(q.t-m.start)/m.span;
    const color=CREW_ENDS[i];
    let prev;
    for(let k=0;k<=18;k++){
       const u=tick*(k/18),t=ss(0,1,u),s=Math.sin(Math.PI*t);
       const b=crewV(lerp(p.x,p.px,t)+p.ax*s,lerp(p.y,0,t)+s*(i?2.268:1.637)+.814,
          lerp(p.z,p.pz,t)+p.az*s);
       if(prev){
          const f=k/18;
          fx.add.dash(prev,b,.037+.397*f,color,f*.427,f*.487);
          fx.add.dash(prev,b,.013+.081*f,crewFoil,.732*f,.732*f);
       }
       prev=b;
    }
 }
}
function crewWavesInk(fx,q){
 for(const w of q.thread.waves||[]){
    if(q.t<w.at)continue;
    const age=q.t-w.hitAt,k=ss(w.at,w.hitAt,q.t),r=w.reach;
    const {add,paint}=fx;
    if(w.kind==='pin'){
       for(const pin of w.pins||[]){
          crewMarkArc(fx,paint,pin,0,r,0xd40929,.142+.181*k);
          crewMarkArc(fx,add,pin,r-.148,r,0xff2537,.96);
          crewMarkArc(fx,add,pin,r*k-.091,r*k,crewFoil,.719);
          crewPinDrop(fx,pin,age,w.span,!w.tracking,r);
       }
       continue;
    }
    if(age<0){
       if(w.back){
          crewArc3D(add,w,r-.117,r+.116,0xff7895,.349+.447*k,0,Math.PI,.167,88);
          for(let i=0;i<13;i++){
             const d=i*TAU/13;
             const p=crewPolar(w,d,r-.413-4.71*k,.178);
             add.dash(crewPolar(w,d,r,.178),p,.131,0xff5eab,.611,.967,3,.419);
          }
          continue;
       }
       const rad=1.924+3.43*(1-k);
       crewMarkArc(fx,add,w,rad-.249,rad,0xff4141,.96);
       crewMarkArc(fx,paint,w,0,rad,0x9a1732,.173);
       for(let i=0;i<12;i++){
          const d=i*TAU/12,p=crewPolar(w,d,2.061,.11);
          add.dash(p,crewPolar(w,d,rad+.759,.11),.129,crewFoil,.191,.574,3,.328);
       }
    }else{
       const span=crewStormRadius(w,age);
       crewMarkArc(fx,paint,w,Math.max(0,span-.521),span+.521,w.back?0xc10562:0xee1432,.516);
       crewMarkArc(fx,add,w,span+.323,span+.521,w.back?0xff70bb:0xff6721,.986);
       crewArc3D(add,w,Math.max(0,span-.248),span+.241,w.back?0xff55a7:0xff7b32,.917,0,Math.PI,.147,92,0,3);
       crewArc3D(add,w,Math.max(0,span-.204),span+.186,w.back?0xffb4bf:0xffde9d,.838,0,Math.PI,.319,92,0,6);
    }
 }
}
