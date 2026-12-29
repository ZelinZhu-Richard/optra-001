/* One small pinion at each margin remembers the gift. They fan out into
   the rook's streamers for a single beat, following the moving paper. */
const drawPinions=(()=>{
 let pair=null;
 function makePair(){
   return [-1,1].map(d=>{
      const fan=new Sheet(false);
      for(let j=0;j<6;j++){
         const u=j/6,z=-.636+j*.258;
         const len=2.414-u*1.289;
         const front=[0,-.043,z-.32],heel=[-.11*d,-.023,z+.31];
         const tip=[d*len,.32-.242*u,z+.233+.785*u];
         const vane=[d*len*.774,.113-.21*u,z+.643+.624*u];
         const centre=[d*len*.832,.215-.241*u,z+.281+.725*u];
         const root=[0,.01,z-.055];
         fan.tri(front,tip,centre,j%2?0x2f998f:0x69c5ca);
         fan.tri(centre,root,front,0x246586);
         fan.tri(centre,root,heel,j%2?0x244573:0x19375f);
         fan.tri(heel,vane,centre,0x2d5f80);
         fan.tri(centre,tip,vane,0x85f2d0);
         const mark=(v,k)=>v.map((x,i)=>lerp(root[i],x,k)+(i===1?.034:0));
         fan.quad(mark(tip,.621),mark(tip,.696),mark(vane,.716),mark(vane,.649),j%2?0xffe1a4:0xffb331);
         fan.tri(mark(tip,.741),mark(tip,.997),mark(centre,.911),0xfff6cc);
      }
      const pinion=model(fan,{crease:.073,extra:'glow+=c*.59;'},letter.grp);
      pinion.castShadow=false;
      const spark=gleam(0x58fff0,1.63,.36,pinion);spark.position.set(d*1.99,.32,-.33);
      return {pinion,spark,d};
   });
 }
 return t=>{
   const ready=canBeat(),visible=letter.grp.visible&&P.state==='glide'&&(ready||trip.beat>0);
   if(!pair&&!visible)return;
   if(!pair)pair=makePair();
   const w=(letter.foldWing??beatPose())*(CALM?.36:1);
   const k=ss(beatSpan,beatSpan-.253,trip.beat)*ss(0,.33,trip.beat);
   for(let i=0;i<2;i++){
     const {pinion,spark,d}=pair[i];
     pinion.visible=visible;
     if(!visible)continue;
     const pos=letter.mesh.geometry.attributes.position.array,j=emberMargins.row[i][4];
     pinion.position.set(pos[j]-.06*d,pos[j+1]+.02,pos[j+2]);
     pinion.rotation.set(-.073,-d*(.43-.35*k),d*(.083+w*.889+.063*(CALM?0:Math.sin(t*3.97))));
     const reach=(ready?.192:0)+k*(CALM?.621:.952);
     pinion.scale.set(reach,reach,.586*reach+.431);
     spark.visible=k>.109;
     spark.material.opacity=k*.825;
   }
 };
})();
