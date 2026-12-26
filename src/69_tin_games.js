/* Three sets of moving props on one stage. Every visible slider, light
   and bell is driven by the same state that decides a catch. */
function tinScope(group,make){
 const lens=group(),frame=new Sheet(false),gold=0xffc05a,brass=0xab5329;
 frame.at(0,0,0,0,Math.PI/2).ring(36,1.602,-.075,1.605,.062,brass,gold)
   .ring(36,1.608,.061,1.559,.103,gold,0xffdfa3)
   .ring(36,1.559,.103,1.49,.08,0x713c20)
   .ring(36,1.504,-.07,1.504,.083,0x223046);
 for(let i=0;i<36;i++){
    const a=i/36*TAU,x=Math.cos(a),y=Math.sin(a),strong=i%9===0;
    frame.at(1.472*x,1.472*y,.057,0,0,a).box(0,0,0,strong?.231:.056,strong?.046:.027,.066,gold);
    if(strong)frame.tri([-.081,-.087,.051],[-.081,.087,.051],[-.247,0,.051],0xffe4a6);
 }
 make(frame,lens);
 lens.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,depthTest:false,depthWrite:false});o.renderOrder=31;}});
 const track=new THREE.Mesh(new THREE.RingGeometry(1.647,1.729,96,1,0,TAU),new THREE.MeshBasicMaterial({color:0x92ffd4,side:THREE.DoubleSide}));
 track.rotation.set(0,Math.PI,Math.PI/2);track.material.depthTest=false;track.renderOrder=32;lens.add(track);
 const glass=new THREE.Mesh(new THREE.CircleGeometry(1.509,72),
    new THREE.MeshBasicMaterial({color:0x87dee1,transparent:true,opacity:.115,depthWrite:false,blending:THREE.AdditiveBlending}));
 lens.add(glass);
 const haze=gleam(0x6bd3d6,4.17,.17,lens);haze.position.z=.118;
 return (q,k)=>{
    const f=q.stage<0?ss(.8,1,k):q.stage===0?1-(q.passed?ss(.29,.92,q.t-q.passed):0):0;
    lens.visible=f>.004;
    if(!lens.visible)return;
    lens.position.set(q.pan*tinRange,1.789,2.47);
    lens.rotation.set(-.363,0,.064*q.v);
    lens.scale.setScalar(1.073+.119*f);
    track.geometry.setDrawRange(0,6*Math.floor(96*q.focus));
    haze.material.opacity=.081+.184*q.sweep;
    glass.material.opacity=.093-.07*q.sweep;
 };
}
function tinKite(group,make){
 const root=group(),troupe=group(root);
 const gold=0xffb03d,sea=0x007fc3,azure=0x0a4f9a,cyan=0x36cbd8,ivory=0xffeab5;
 const kite=new Sheet(false),mouth=[-1.142,0,0],crown=[-.35,.556,0],end=[.727,-.064,0],keel=[-.271,-.507,0];
 for(const side of [-1,1]){
    const g=[-.34,.027,side*.396];
    kite.tri(mouth,crown,g,cyan).tri(mouth,keel,g,0x86dcde)
     .tri(crown,g,end,azure).tri(g,end,keel,sea);
    kite.tri(g,[.206,-.14,side*.472],[.081,.101,side*.236],gold);
    kite.tri(crown,[.246,.753,side*.024],end,sea);
    kite.tri([.583,-.01,0],[1.222,.538,side*.155],[1.067,-.097,side*.049],0x119bd1)
     .tri([.583,-.01,0],[1.067,-.097,side*.049],[1.196,-.62,-side*.104],cyan);
 }
 for(const side of [-1,1]){
    kite.at(-.676,.042,.241*side,-.454*side,Math.PI*.5*side)
      .disc(12,.161,.005,ivory).disc(9,.102,.019,0x18314c);
    kite.at(-.75,.081,.239*side).lump(.031,1,5,ivory);
 }
 kite.at(0,0,0).tri([.933,.281,0],[1.578,.045,.036],[1.24,.195,0],gold)
   .tri([.933,-.271,0],[1.74,-.695,.072],[1.34,-.483,0],ivory);
 make(kite,troupe);
 const thread=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,5),new THREE.MeshBasicMaterial({color:0xffdc7c}));
 root.add(thread);
 const g=gleam(0x13dcff,3.44,.327,troupe);g.position.set(.05,.193,0);
 const to=new THREE.Vector3(),v=new THREE.Vector3();
 const markers=[];
 for(const d of [-1,1]){
    const stem=group(root),s=new Sheet(false);
    s.at(0,0,0).ring(7,.176,-.177,.232,.031,0x832f20)
     .ring(8,.237,.039,.186,.198,0xff9f27,0xef7722)
     .ring(6,.053,.163,.037,1.003,0x94251e)
     .ring(7,.226,.916,.211,1.053,0x6a2432)
     .ring(7,.171,1.062,.346,1.224,0xff7b20,gold,.11)
     .ring(7,.346,1.221,.307,1.668,gold,0xffee99,.11)
     .ring(7,.309,1.656,.159,1.864,0xff8422,gold,.11)
     .ring(7,.201,1.852,.232,1.913,0x5d2732)
     .ring(7,.248,1.916,.056,2.073,0xdd432b);
    for(let j=0;j<3;j++)s.at(.072*(j-1),.787,.109,0,0,.051*(j-1)).box(0,0,0,.031,.547,.031,0xec4b24);
    s.at(0,2.086,0).lump(.101,.755,11,gold);
    const h=1.343;
    s.at(0,h,.368).plate([-.184*d,-.173,0],[-.184*d,.187,0],[-.536*d,.034,0],.035,0xfff0b7,gold);
    make(s,stem);
    const light=gleam(0xffa71b,2.713,1.097,stem);light.position.set(0,1.474,.323);
    const halo=gleam(0xffed61,1.84,.724,stem);halo.position.set(0,1.296,.32);
    markers.push({d,stem,light,halo});
 }
 const target=new THREE.Mesh(new THREE.TorusGeometry(1,.035,5,59),
    new THREE.MeshBasicMaterial({color:0xffd052,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
 root.add(target);
 return q=>{
    const f=q.stage===1?ss(0,.96,q.t)*(q.gate===3?1-ss(.33,1.356,q.coast):1):0;
    root.visible=f>.001;if(!root.visible)return;
    const x=tinRange*q.pan;
    troupe.position.set(x,4.068+.313*Math.cos(q.tide*2.733)+f,1.189);
    troupe.rotation.set(.09,.143*Math.cos(q.tide*2.1),-.19*q.v+.105*Math.sin(q.tide*2.817));
    troupe.scale.setScalar(f*1.139);
    to.set(tinX(q),q.heave+1.269,2.16);
    thread.position.copy(to).lerp(troupe.position,.5);
    thread.scale.set(.014*f,v.copy(troupe.position).sub(to).length(),.014*f);
    thread.quaternion.setFromUnitVectors(UPV,v.normalize());
    const pg=q.phase,z=tinGateZ(q),cx=tinTarget(q)*tinRange;
    const weight=ss(.11,.844,q.t)*(1-ss(.831,.999,pg))*(q.gate===3?0:q.gate>0||q.miss>0?ss(0,.116,pg):1);
    for(const {d,stem,light,halo} of markers){
       stem.visible=weight>.001;if(!stem.visible)continue;
       const x=cx+d*1.894;
       stem.position.set(x,tinWave(x,z,q.tide),z);
       stem.rotation.z=.097*Math.sin(q.tide*2.361+x)+d*.283*ss(.79,1,pg);
       stem.scale.setScalar(weight);
       light.material.opacity=.88+.233*Math.cos(q.tide*1.854+d);
       halo.material.opacity=.457+Math.min(.651,q.flare);
       halo.material.color.setHex(q.safe===1?0x3cffa6:0xffef75);
    }
    target.visible=weight>.001;
    target.position.set(cx,.477,z);
    target.rotation.x=Math.PI/2;
    target.scale.set(1.551,.93,1);
    target.material.opacity=weight*(.614+.22*Math.sin(q.tide*6));
    target.material.color.setHex(q.safe<0?0xff5433:q.safe>0?0x57ffe0:0xffdf63);
 };
}

function tinChimes(group,make){
 const root=group(null,0,7.614,1.383),bells=[];
 const rail=new Sheet(false).at(0,0,0),gold=0xde7c22,light=0xffbb3b,brass=0x934018;
 rail.box(0,0,0,11.6,.146,.186,0x541e2b,brass).box(0,.081,0,11.74,.057,.187,light);
 for(const d of [-1,1]){
    rail.at(5.987*d,0,0).lump(.313,.831,d+12,light);
    rail.at(5.321*d,.063,.014,0,0,.61*d).box(0,1.566,0,.082,3.16,.07,brass);
 }
 make(rail,root);
 for(let j=0;j<3;j++){
    const x=(j-1)*3.509,body=group(root,x,0,0),s=new Sheet(false);
    const len=j===1?1.71:1.035;
    s.at(0,0,0).box(0,-len*.5,0,.064,len,.071,0x692327).box(0,-len*.5,.039,.021,len,.016,light);
    s.at(0,.023,0).lump(.218,1.071,7,light);
    s.at(0,-len,0).lump(.29,1.33,j,gold,light);
    s.at(0,-len,0).ring(9,.224,-.126,.551,-.29,light,0xffd877)
     .ring(9,.551,-.29,.692,-.568,light,gold)
     .ring(9,.692,-.561,.791,-1.265,gold,0xffbd4b,.047)
     .ring(9,.821,-1.032,.841,-1.143,brass,brass,.068)
     .ring(9,.792,-1.252,1.047,-1.526,light,gold)
     .ring(9,1.047,-1.526,1.064,-1.658,light,0xffd77a)
     .disc(18,1.061,-1.647,0x642728,-1);
    for(let k=0;k<j+1;k++){
       const a=.468*(k-j*.5);
       s.at(.71*Math.sin(a),-len-.775,.71*Math.cos(a),a)
        .plate([-.124,0,0],[0,.221,0],[.124,0,0],.022,0xfff5ca)
        .plate([-.124,0,0],[0,-.19,0],[.124,0,0],.022,0xfff5ca);
    }
    make(s,body);
    const clapper=group(body,0,-len-.696,0),hammer=new Sheet(false);
    hammer.at(0,0,0).box(0,-.562,0,.091,1.137,.091,brass);
    hammer.at(0,-1.097,0).lump(.243,1.212,j,brass,0xd87d26);
    make(hammer,clapper);
    const aura=gleam(0xffd678,4.618,.827,body);aura.position.set(0,-len-.913,.696);
    const flash=gleam(0xfff5bc,3.356,.833,body);flash.position.set(0,-len-1.636,1.11);
    const mark=new THREE.Mesh(new THREE.RingGeometry(1.324,1.377,96),new THREE.MeshBasicMaterial({
       color:0xffec9e,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
    mark.position.set(0,-len-.982,-.34);body.add(mark);
    bells.push({body,clapper,aura,flash,mark});
 }
 return q=>{
    const weight=q.stage===2?ss(.08,1.247,q.t)*(q.heard<3?1:1-ss(.671,1.479,q.coast)):0;
    root.visible=weight>.001;if(!root.visible)return;
    root.position.y=7.614+(1-weight)*7.48;
    root.rotation.x=-.167*(1-weight);
    for(const [j,{body,clapper,aura,flash,mark}] of bells.entries()){
       const w=q.pulse[j];
       const sway=q.calm?0:.034*Math.sin(q.tide*1.376+j)+.288*Math.sin((1-w)*10.512)*w;
       body.rotation.z=sway;clapper.rotation.z=-2.08*sway;
       aura.material.opacity=.191+1.24*w;flash.material.opacity=w*1.674;
       mark.visible=w>0||tinOrderReady(q)&&q.bell===j;
       mark.material.opacity=clamp(.61+w,0,1);
       mark.scale.setScalar(1+w*.135);
    }
 };
}
