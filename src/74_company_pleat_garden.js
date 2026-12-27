/* Four paper flowers, each folded with a different count of petals.
   A flower opens when its note plays or a courier touches its heart. */
function crewPleatZinnia(v,n){
 const r=crewTailor('salt-zinnia-'+n.i,g=>{
    const ink=n.ink,tint=n.tint;
    g.joint(null,'root',0,0,0,S=>{
       S.gilt(.183).lathe([[.008,1.838],[.076,1.866],[.115,1.681]],32,0x153b4a);
       S.gilt(.483).ring(32,1.841,.078,1.763,.12,crewGold);
       S.gilt(.036).ring(32,1.667,.114,1.31,.129,ink);
       S.gilt(1.414).lathe([[.128,.424],[.217,.46],[.254,.161],[.263,0]],9,crewGold);
    });
    for(let i=0;i<n.n;i++){
       const id='p'+i,len=1.447,w=2.63/n.n;
       g.joint('root',id,0,.126,0,S=>{
          const heart=[0,.038,-.186],end=[0,.149,-len];
          const fold=[0,.29,-.986],inner=[0,.205,-.474];
          for(const d of [-1,1]){
             const side=[d*w,.058,-.83],rim=[d*w*.627,.046,-1.283];
             S.gilt(.083).tri(side,heart,fold,d===1?ink:crewPaint(ink,1.317));
             S.gilt(.468).tri(fold,side,rim,tint).tri(fold,rim,end,d===1?crewPaper:tint);
             S.gilt(.639).rod(side,rim,.033,.017,crewGold,4,false);
             S.rod(rim,end,.023,.031,crewFoil,4,false);
          }
          S.gilt(1.871).rod(inner,fold,.042,.029,crewFoil,6,false);
          S.gilt(1.214).jewel(0,.282,-.642,.071,.046,.129,crewGold,5,3);
       });
    }
 },n.tint);
 v.sc.add(r.mesh);r.mesh.castShadow=false;
 v.live.push(()=>crewDropRig(r));
 return r;
}
function crewPleatFlowerView(v,q,m,t){
 const live=m?.i===2&&(m.mode==='listen'||m.mode==='play');
 const garden=v.pleat;
 if(!live){
    if(garden.notes)for(const r of garden.notes)r.mesh.visible=false;
    return;
 }
 if(!garden.notes)garden.notes=m.notes.map(n=>crewPleatZinnia(v,n));
 for(const [i,r] of garden.notes.entries()){
    const n=m.notes[i],age=q.t-n.last;
    const glow=ss(0,8,age)*ss(m.every,31,age);
    r.mesh.visible=true;
    r.mesh.position.copy(n);
    r.show.set(1,glow*.286,.107+.76*glow,0);
    for(let k=0;k<n.n;k++){
       const angle=TAU*k/n.n;
       r.j['p'+k].rotation.set((1-glow)*(.17+.076*Math.sin(t*3.186+angle))+glow*.46,
          angle+.128*Math.sin(t*1.784+i),glow*.24,'YXZ');
    }
 }
}
function crewPleatFlowerGlow(fx,v,q,m){
 const {paint,add,time:t}=fx;
 for(const note of m.notes){
    const age=q.t-note.last;
    const active=ss(m.every,13,age);
    const peek=m.mode==='play'&&(m.remind||m.errors||!q.level)&&note.i===m.tune[m.head];
    const tint=note.tint;
    const pos=crewV(note.x,note.y+.393,note.z);
    const front=crewV(1,0,0),side=crewV(0,0,1);
    add.card(pos,2.187,2.187,tint,.161+.412*active,2,0,front,side);
    if(active){
       const rise=ss(0,m.every,age);
       const n=56;
       for(let k=0;k<n;k++){
          const turn=k*2.398+t*.761;
          const r=.662+1.795*rise+.641*Math.sin(k*3.71);
          const y=.117+rise*(.4+3.844*hash2(k,61));
          const point=pos.clone().add(crewV(Math.cos(turn)*r,y,Math.sin(turn)*r));
          const length=.028+.096*hash2(k,150);
          paint.card(point,length,length*1.841,k%3?tint:crewFoil,active,1,turn);
          add.card(point,.306,.306,tint,active*.521);
       }
       add.card(pos,2.858,3.84,tint,.394*active);
    }
    if(peek||active){
       const count=24;
       const base=1.867+(peek?.157*Math.sin(t*6.54):.347*ss(0,34,age));
       let old=pos.clone().addScaledVector(front,base);
       for(let j=1;j<=count;j++){
          const a=j*TAU/count;
          const p=pos.clone().add(crewV(Math.cos(a)*base,.23*Math.sin(2*a+t*4),Math.sin(a)*base));
          if(!peek||j%3){
             paint.dash(old,p,.12,peek?crewFoil:tint,peek?.731:active);
             add.dash(old,p,.287,tint,peek?.531:.743*active);
          }
          old=p;
       }
    }
 }
}
function crewPleatFlowerLens(v,q,m,aspect){
 const b=q.field.pleat.wards[m.i],r=b.r-8.369;
 const slim=ss(1.223,.571,aspect);
 const height=Math.max(17.29,14.81/Math.max(.341,aspect));
 const eye=crewVec(crewPleatPoint(b,r-6.187-2.737*slim,0,height));
 const focus=crewVec(crewPleatPoint(b,r-.334-.094*slim,0,.411));
 crewViewSet(v,focus,eye,aspect,52.982);
 v.eye.yaw=m.yaw;v.eye.start=true;
 v.stone.userData.u.sight.value.w=0;
 return true;
}
