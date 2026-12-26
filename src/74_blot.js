/* Blot's original back remains a real climbable surface in the channel.
   The marks are anchored just outside its planes. He opens his eyes to the
   story, and keeps them open for the courier on subsequent crossings. */
const drawBlot=(()=>{
 const parent=branch(scene,WHALE.x,.7,WHALE.z);parent.rotation.y=WHALE.yaw;
 const chart=new Sheet(false),gilt=0xffd46e,mist=0x8dfaf0,lapis=0x1d3971;
 const eyes=[];
 for(const d of [-1,1]){
    // Each eye opens from a slim, sleepy crescent.
    const hand=branch(parent,3.184*d,1.197,7.316);
    hand.rotation.y=d*1.325;
    const jewel=new Sheet(false);
    const oval=(i,r,h,z)=>[Math.cos(i*TAU/14)*r,Math.sin(i*TAU/14)*h,z];
    for(let j=0;j<14;j++){
       for(const [r,h,z,w,u,l,tint] of [[.731,.553,-.165,.591,.492,.06,0x152139],[.591,.492,.06,.508,.41,.099,gilt],[.508,.41,.099,.368,.31,.143,lapis],[.368,.31,.143,.23,.23,.18,0xfff6cd]]){
          jewel.quad(oval(j,r,h,z),oval(j+1,r,h,z),oval(j+1,w,u,l),oval(j,w,u,l),tint);
       }
       jewel.tri(oval(j,.23,.23,.18),oval(j+1,.23,.23,.18),[0,0,.199],0x071638);
    }
    jewel.box(-d*.099,.093,.209,.102,.099,.022,0xffffff);
    model(jewel,{crease:.021,extra:'glow+=c*.747;'},hand);
    eyes.push(hand);
    const curve=[[12.75,.021,.28],[9.44,.337,2.75],[6.41,.046,3.383],[3.5,-.174,4.06],[-2.5,-.357,3.739],[-7.82,-.383,2.31]];
    for(let j=1;j<curve.length;j++){
       const q=(i,h)=>[curve[i][2]*d,curve[i][1]+h,curve[i][0]];
       chart.quad(q(j-1,0),q(j,0),q(j,-.109),q(j-1,-.109),0xb6e6ea);
       chart.quad(q(j-1,.044),q(j,.044),q(j,.217),q(j-1,.217),0x0d203f);
    }
    const dots=[[5.31,1.517,3.382],[4.063,1.944,3.409],[2.57,1.917,3.478],[.191,1.13,3.479],[-1.92,1.575,3.29],[-4.731,1.126,2.816],[-6.73,.942,2.363],[-8.9,.51,1.952]];
    let prev=null;
    for(const [j,[z,h,w]] of dots.entries()){
       const r=j%3===1?.314:.161;
       const p=(u,v)=>[d*w,h+u*r,z+v*r*1.41];
       chart.quad(p(-1,0),p(0,1),p(1,0),p(0,-1),j%3===1?gilt:mist);
       if(prev)spar(chart,prev,p(0,0),.024,mist);
       prev=p(0,0);
    }
    for(let j=0;j<3;j++){
       const y=1.07-.184*j;
       chart.tri([d*(2.83-.127*j),y+.117,8.07+.469*j],
                 [d*(2.702-.127*j),y-.253,8.582+.469*j],
                 [d*(2.66-.127*j),y-.037,8.652+.469*j],j===1?gilt:mist);
    }
 }
 const stars=model(chart,{crease:.023,extra:'glow+=c*.18;'},parent);
 const glow=gleam(0xffbf64,4.31,.58,parent);glow.position.set(0,.13,13.127);
 return t=>{
   parent.visible=horiz(camera.position,WHALE)<227;
   if(!parent.visible)return;
   const sceneNow=isPassage('hush')&&passage.stage==='won';
   const u=sceneNow?passage.filmT:0;
   const home=sceneNow?ss(4.143,5.24,u):ringing('hush')?1:0;
   const blink=1-ss(.16,.014,Math.abs((t+1.6)%4.94-2.311))*.913;
   for(const eye of eyes)eye.scale.y=lerp(.192,blink,home);
   const flash=sceneNow?ss(6.02,6.973,u)*(1-ss(7.35,8.671,u)):0;
   const k=CALM?0:flash;
   stars.material.userData.u.uFx.value.z=home*.5+k*.913;
   glow.visible=k>.001;
   glow.material.opacity=k*.919;
   glow.scale.setScalar(2.63+6.775*k);
   if(sceneNow&&!CALM&&u>5.96&&u<8.84){
      const g=ss(5.96,6.93,u)*(1-ss(7.89,8.84,u));
      fluke.rotation.x+=g*(.586+.3*Math.sin(u*6.14));
   }
 };
})();
