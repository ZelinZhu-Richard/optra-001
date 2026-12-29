/* The maker sees the lanterns that survived the hawk's flight. The
   seal of the parcel completes the five-pointed star above the hill.
   Keep this in world coordinates so it hangs over the new updraft. */
function starWickSpot(m,j,t){
 const d=j%2?1:-1;
 const wide=j<2;
 const x=(wide?2.174+.538*ss(.887,1.714,camera.aspect):1.142)*d;
 const z=-1.647-.407*Math.sin(j*2.719+t*1.283);
 const k=ss(.572,2.061,t);
 const y=1.92+(wide?-.143:.439)+.144*Math.sin(t*3.373+j)+1.524*k;
 return crewV(m.x+.67+.847*x+.531*z,m.y+y,m.z+.73-.531*x+.847*z);
}
function starCrown(n,rad=1){
 const a=TAU*n/5;
 const x=Math.sin(a)*rad*4.886;
 return crewV(lanternLaunch.x+.384*x,23.243+Math.cos(a)*rad*4.886,lanternLaunch.z+.923*x);
}
function starWickFlight(m,j,t,complete){
 const seal=j===4,k=[4,1,3,2,0][j];
 const s=seal?.15:j*.057;
 const a=seal?crewV(m.x+.947,m.y+1.732,m.z+.134):starWickSpot(m,j,exchangeLength);
 const b=starCrown(k);
 const u=ss(s,1.682+s,t),kick=Math.sin(u*Math.PI);
 a.lerp(b,u);
 const swing=k*2.399+1.878*t;
 a.x+=kick*(2.252*Math.sin(swing)+2.741);
 a.y+=kick*(1.632+2.132*Math.cos(swing));
 a.z+=kick*Math.cos(swing)*3.226;
 const rise=ss(complete?2.82:2.12,3.884,t);
 const next=starLoftPoint(j,t+clock);
 if(seal)next.y+=12.874;
 return a.lerp(next,rise);
}
function starLoftPoint(j,t){
 const u=(t*.936+j*2.44)*.567+(j>>1)*2.245+(j%2?1:-1)*.488;
 const x=lanternLaunch.x+Math.sin(u)*1.926,z=lanternLaunch.z+Math.cos(u)*1.926;
 return crewV(x,Math.max(groundAt(x,z)+1.121,lanternLaunch.y+2.881+j*1.747),z);
}
function starWheel(v,t,gold){
 const visible=ss(1.611,1.968,t)*ss(3.096,2.782,t);
 if(visible<=0)return;
 const fire=gold?0xffc23b:0x64e8ed;
 for(let k=0;k<5;k++){
    const a=starCrown(k),b=starCrown(k+.5,.38196),c=starCrown(k+1);
    const u=ss(1.723,2.371,t);
    const p=a.clone().lerp(b,Math.min(u*2,1));
    const q=b.clone().lerp(c,Math.max(0,u*2-1));
    for(const [from,to] of [[a,p],[b,q]]){
       wickStitch(v,from,to,.166,.124,0x882119,.42*visible);
       wickStitch(v,from,to,.086,.083,fire,visible);
       wickStitch(v,from,to,.034,.027,0xfff7c1,visible);
    }
    const tip=u<.5?p:q;
    v.lines.star(tip.x,tip.y,tip.z,.104,.729,0xffeaae,visible,t*.147);
    v.shine.dot(tip.x,tip.y,tip.z,4.616,fire,.931*visible);
 }
 starFan(v,{grade:gold?2:1,at:2.272*120},starCrown(0,0),t*120,1);
}
function starMaker(v,m,book){
 const t=filmT-exchangeLength,wide=t>=0,full=book.lit===15;
 v.crab.root.visible=false;
 const seal=v.seal??=flatModel(giftFold(1),v.root);
 seal.visible=wide;
 for(let j=0;j<=4;j++){
    const stamp=j===4;
    if(!stamp&&!(book.lit&1<<j)){
       if(v.lamps[j])v.lamps[j].root.visible=false;
       continue;
    }
    if(stamp&&!wide)continue;
    const light=stamp?null:v.lamps[j]??=starLamp(v.root);
    const r=stamp?seal:light.root;
    const p=wide?starWickFlight(m,j,t,full):starWickSpot(m,j,filmT);
    const u=j*1.227+filmT;
    r.visible=true;
    r.position.copy(p);
    r.lookAt(camera.position);
    r.rotateZ(.182*Math.sin(u*2.686)+(stamp?TAU*ss(.17,1.83,t):0));
    if(!stamp)light.lantern.material.color.setRGB(1,1.694,1.518);
    const size=wide?lerp(.309,stamp?1.02:.758,ss(-.342,1.662,t)):j<2?.392:.333;
    const fold=stamp?ss(.164,.868,t)*ss(3.541,2.8,t):1;
    r.scale.setScalar(size*fold);
    const gold=stamp||book.gold&1<<j,fire=gold?0xffa423:0x49ffff;
    v.shine.dot(p.x,p.y,p.z,8.832*size,fire,.68*fold);
    if(!wide)continue;
    const fade=ss(0,.446,t)*ss(2.22,1.601,t);
    if(fade>0){
       let a=p;
       for(let i=1;i<=11;i++){
          const f=i/11,b=starWickFlight(m,j,t-.447*f,full);
          wickStitch(v,a,b,.09*(1-f),.081*(1-f),fire,fade*(1-f));
          if(!(i%3))v.lines.star(b.x,b.y,b.z,.051,.189,0xffefae,fade*(1-f),t);
          a=b;
       }
    }
 }
 if(full)starWheel(v,t,book.gold===15);
}

function starRiseLens(t,step,book){
 // Settle on the axis running through the updraft and the arch as
 // the last two strands meet. The seal and the folded arch share a sky.
 const aim=ss(.038,2.352,t),arrive=ss(.783,2.878,t);
 const lock=book.lit===15?1:.683;
 camera.position.set(91+3*aim,31-5.26*aim,105-12.91*aim);
 camera.lookAt(112-aim,23+.189*aim,88+aim);
 camera.fov=Math.min(99,2*Math.atan((.532-.073*arrive*lock)*Math.max(1,1.03/camera.aspect))/DEG);
 camera.updateProjectionMatrix();
 starHomeSound(book,t-step,t);
}
