/* The weather note was pinned up by the miller. A stitched line runs
   from tab to tab. The same pin coordinates also sample the wet surface. */
const millBinding=(()=>{
  const S=new Sheet(false),threads=[],charms=[];
  const plum=0x593040,pearl=0xffefc4,brass=0xcf732a;
  for(const tab of RESTS){
    const {x,y,z,yaw,col}=tab;
    S.at(x,y,z,yaw);
    S.box(0,-.12,1.206,2.418,.257,.044,plum);
    S.box(0,-.092,1.234,2.38,.149,.026,col);
    for(let n=0;n<12;n++){
      S.box((n-5.5)*.19,-.096,1.252,.115,.035,.016,pearl);
    }
    for(const s of [-1,1]){
      S.box(s*1.12,.006,.41,.096,.014,1.52,pearl);
      S.box(s*.69,-.036,.808,.56,.083,.06,brass);
    }
    // A split-tail bookmark pinned to the outside edge.
    S.box(-.84,-.47,1.239,.51,.874,.061,col);
    for(const d of [-1,1]){
      S.tri([-.84,-.81,1.278],[-.84+.255*d,-.863,1.278],[-.84+.255*d,-1.16,1.279],col);
    }
    const p=S.T([-.84,-.445,1.299]);
    S.at(...p,yaw,Math.PI/2);
    S.disc(12,.226,0,plum).disc(12,.194,.01,pearl);
    stampWax(S,'Sun',.187,.018,col);
    S.at(x,y,z,yaw);
    S.tri([-.33,.02,.967],[.33,.02,.967],[0,.02,.543],pearl);
  }
  // Triangles are laid in the tangent plane of each fold. They carry no
  // collision. No new invisible ledges can catch an approaching glider.
  for(const [i,q] of spools.entries()){
    const {eyelets,tab,sx,sz,foot}=q;
    const loom=new Sheet(false),knots=[];
    for(let n=0;n<eyelets.length;n++){
      const p=eyelets[n],d=n%2?1:-1;
      const k=eyelets[Math.min(n+1,eyelets.length-1)];
      const j=eyelets[Math.max(n-1,0)];
      const pitch=Math.atan2((k.x-j.x)*sx+(k.z-j.z)*sz,k.y-j.y);
      S.at(p.x,p.y,p.z,tab.yaw,pitch);
      const mark=S.T([0,0,.084]);
      knots.push(mark);
      if(Math.abs(tab.y-p.y)<1.27)continue;
      S.box(0,0,.008,.134,.48,.071,plum);
      S.box(0,0,.048,.078,.387,.059,brass);
      // Two halves of a tiny folded arrow above the stitch.
      loom.at(p.x,p.y,p.z,tab.yaw,pitch);
      for(const side of [-1,1]){
        const end=side*.31;
        loom.quad([0,.308,.105],[end,.116,.046],[end,.236,.046],[0,.469,.108],
          side===d?0xffc348:pearl);
      }
      if(n%3===0){
        S.box(d*.172,-.041,.019,.238,.11,.06,tab.col);
        S.box(d*.283,-.041,.055,.076,.085,.036,pearl);
      }
    }
    const stitch=model(loom,{crease:.15});
    stitch.castShadow=false;
    const beacon=gleam(0xffb531,1.35,.48);
    const tassel=new Sheet(false);
    const tag=[0,-.34,0],bottom=[0,.3,0];
    tassel.at(0,0,0);
    for(const side of [-1,1]){
      const edge=[.29*side,0,0];
      tassel.tri(tag,edge,[0,.028,.21],side>0?tab.col:brass)
         .tri(bottom,edge,[0,.028,.21],side>0?pearl:0xffbd28);
      tassel.tri(tag,edge,[0,.028,-.21],side>0?brass:tab.col)
         .tri(bottom,edge,[0,.028,-.21],side>0?pearl:0xffce55);
    }
    const charm=model(tassel,{crease:.2});charm.castShadow=false;
    charm.position.set(foot.x+sx*.59,q.bottom+.82,foot.z+sz*.59);
    charms.push(charm);
    threads.push({q,knots,stitch,beacon});
    if(!i)continue;
    // A line of folded leaf prints rounds each terrace in the direction
    // of the next ascent, close enough to see while looking level.
    const previous=spools[i-1];
    const theta0=Math.atan2(previous.sz,previous.sx);
    const theta1=Math.atan2(sz,sx);
    const radius=i===1?17.91:11.18;
    const direction=Math.sign(theta1-theta0);
    for(let j=0;j<(i===1?11:8);j++){
      const u=(j+.26)/(i===1?11:8);
      const a=lerp(theta0,theta1,u);
      const px=SPINDLE.x+radius*Math.cos(a),pz=SPINDLE.z+radius*Math.sin(a);
      const h=groundAt(px,pz);
      S.at(px,h+.04,pz,-a+(direction===1?0:Math.PI));
      for(const d of [-1,1]){
        S.tri([0,.075,.527],[d*.241,.006,-.142],[0,.012,-.012],d>0?tab.col:0xffd469);
        S.tri([0,.075,.527],[d*.158,.019,.132],[0,.059,.18],pearl);
      }
    }
  }
  const binding=model(S,{crease:.135});binding.castShadow=false;
  return {threads,charms,binding};
})();
function sewFolds(t){
 const {threads,charms}=millBinding;
 const close=Math.hypot(P.x-SPINDLE.x,P.z-SPINDLE.z)<98;
 for(let i=0;i<threads.length;i++){
    const {q,knots,stitch,beacon}=threads[i],charm=charms[i];
    stitch.visible=charm.visible=beacon.visible=close;
    if(!close)continue;
    const k=wetThread(q,Math.max(P.y,q.bottom))?1:0;
    const hot=threadAbove()===q;
    const phase=CALM?.4:(t*.274+i*.51)%1;
    const row=phase*(knots.length-1);
    const n=Math.min(Math.floor(row),knots.length-2),v=row-n;
    const a=knots[n],b=knots[n+1];
    stitch.material.color.setHex(k?0x2478e9:0xfff5dd);
    stitch.material.emissive.setHex(k?0x0f57cb:hot?0x94490b:0x3d2005);
    charm.rotation.y=q.tab.yaw+(CALM?.44:t*2.14);
    charm.position.y=q.bottom+.78+(CALM?0:.095*Math.sin(t*3+i));
    charm.material.emissive.setHex(k?0x1b5c76:0x853909);
    beacon.visible=hot&&!CALM;
    if(!beacon.visible)continue;
    beacon.material.color.setHex(k?0x72edff:0xffcd58);
    beacon.material.opacity=.56*Math.sin(phase*Math.PI);
    beacon.position.set(lerp(a[0],b[0],v)+q.sx*.035,lerp(a[1],b[1],v),lerp(a[2],b[2],v)+q.sz*.035);
 }
}
