/* The two corners of the origami swallow stitch a path to the seal.
   Slack means keep turning, a silver stitch means release. The real
   wing hinges are the endpoints, including on a right-to-left reversal. */
function pilotSilk(a,q,s,lens,g){
 if(a.silk)a.silk.root.visible=false;
 if(!g?.show)return;
 const {bird,wings}=s;
 const k=g.show,t=q.t;
 const {taut,bow,reach}=g;
 const loop=ss(0,.126,g.since)*ss(.611,.191,g.since);
 if(!a.silk){
    const root=branch(a.root);
    a.silk={root,lines:chaseInk(root,6,296,false,lens),shine:chaseGlows(root,7,17),
       at:crewV(),rear:crewV(),star:crewV(),high:crewV(),right:crewV(),last:crewV(),next:crewV(),
       aim:new THREE.Quaternion(),roll:new THREE.Euler()};
 }
 const {root,at,rear,star,high,right,last,next,aim,roll,lines,shine}=a.silk;
 root.visible=true;
 lines.clear();shine.clear();
 const narrow=ss(1.11,.43,lens.aspect),tall=Math.tan(lens.fov*.5*DEG);
 // Keep the bird clear of the star. Work in the actual lens,
 // including the wingbeat, the banking shoulder and both hairpins.
 const drop=1.73*ss(1.548,.44,g.left);
 const depth=15.37+1.761*taut-drop;
 const field=depth*tall,hand=field*Math.min(1,lens.aspect);
 const sail=.124*Math.sin(4.121*t);
 const bank=.48*bow+.215*q.bank;
 const lane=g.i===1?g.side:q.side;
 const target=sparkTarget(g.i,lane);
 star.set(target.x,target.y,target.z);
 const point=next.copy(star).project(lens);
 const x=reach*(.526+.021*taut+.095*loop)+.142*bow;
 const y=.286+.084*taut+.314*sail-.086*loop;
 at.set(hand*x,field*y,-depth);
 bird.position.lerp(at.applyMatrix4(lens.matrixWorld),k);
 at.copy(bird.position).applyMatrix4(lens.matrixWorldInverse);
 const wide=-at.z*tall,dx=at.x/wide-point.x*lens.aspect;
 const lift=ss(.416,.051,Math.abs(dx))*ss(0,.51,k);
 at.y+=lift*Math.max(0,(point.y+.241)*wide-at.y);
 bird.position.copy(at.applyMatrix4(lens.matrixWorld));
 aim.setFromEuler(roll.set(-.698+sail,-.743*bow,-bank,'YXZ')).premultiply(lens.quaternion);
 bird.quaternion.slerp(aim,k);
 bird.scale.lerp(rear.setScalar((.137+.031*taut)*field*(1-.335*narrow)),k);
 const flap=lerp(.113+.735*Math.sin(t*13.212),.249+.116*Math.sin(t*7.615)-.518*loop,taut);
 for(let i=0;i<2;i++){
    const m=wings[i],d=i*2-1;
    m.rotation.z=lerp(m.rotation.z,d*flap+.219*bow,k);
 }
 high.setFromMatrixColumn(lens.matrixWorld,1);
 right.setFromMatrixColumn(lens.matrixWorld,0);
 const length=star.distanceTo(bird.position);
 const hue=lane<0?0x56e4ff:0xffaf26;
 const light=g.line.on||g.line.lift&&taut>.62;
 const ink=light?0x95fff6:hue,tip=light?0xf4ffff:0xffffcf;
 const alpha=k*ss(1.46,6.181,length);
 const cord=alpha*(.568+.371*taut);
 for(let i=0;i<2;i++){
    const d=i*2-1;
    const start=wings[i].localToWorld(rear.set(.77*d,.015,.395));
    shine.dot(start.x,start.y,start.z,1.43,ink,cord*.78);
    const n=27;
    let w0=0,v0=0;
    for(let j=0;j<=n;j++){
       const u=j/n,h=u*(1-u)*4;
       const phase=(u-.72*t)*TAU;
       // Three-dimensional silk, bowed by the measured bank. As the
       // slack disappears the two loose strands twist into one.
       const wind=(.161+.274*(1-taut))*Math.sin(phase*1.251);
       const stretch=1+.034*length;
       const wave=stretch*h;
       const curve=wave*(.168*wind+d*(.053+.336*(1-taut))*Math.cos(phase*.5)+.657*bow);
       next.lerpVectors(start,star,u);
       next.addScaledVector(right,curve);
       next.addScaledVector(high,wave*(.45+.59*(1-taut)+d*.262*Math.sin(phase*.5)));
       const eye=depth+(length*.67)*u;
       const rush=ss(.212,0,Math.abs(g.since*2.237-u));
       const width=j&&j<n?eye*tall*(.002337+.00471*rush+.00081*taut):0;
       const fade=cord*(.742+.258*rush)*ss(0,.064,u)*ss(.983,.783,u);
       if(j){
          const add=(size,col,v)=>lines.line(last.x,last.y,last.z,next.x,next.y,next.z,
             w0*size,width*size,col,v*v0,v*fade);
          add(2.99,light?0x114575:0x893016,.68);
          add(1.935,ink,.91);
          add(.772,tip,1);
       }
       if(rush>.58&&fade>.09){
          shine.dot(next.x,next.y,next.z,eye*.122,ink,fade*rush);
          lines.star(next.x,next.y,next.z,width*1.21,width*5.36,tip,fade*rush,phase);
       }
       last.copy(next);w0=width;v0=fade;
    }
 }
 lines.finish();shine.finish();
}
