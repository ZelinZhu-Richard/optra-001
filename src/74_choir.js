/* Seven kite drums. A crown of cut-paper vanes flexes around a stretched
   centre. Only the lit one takes weight. Silk tails trail below the brass. */
function kiteSkin(gem,first=false){
 const base=new Sheet(false),flip=new Sheet(false),pins=new Sheet(false);
 const ochre=0xd48627,gold=0xffda6e,dark=0x16243b,cyan=0x3fd9cc,mint=0x9affeb;
 const face=first?0x305169:gem?0x942d34:0x105d72;
 const light=first?0x367c8d:gem?0xe25230:0x139d9e;
 const tint=gem?gold:mint,foil=gem?ochre:cyan;
 const rim=(a,r,h=0)=>[Math.cos(a)*r,h,Math.sin(a)*r];
 for(let i=0;i<24;i++){
    const a=i*TAU/24,b=a+TAU/24,m=(a+b)*.5;
    // drum skins are real angular folds, warm underneath
    base.tri(rim(a,.94),rim(b,.94),[0,-.011,0],i%2?face:light);
    base.quad(rim(a,.91,-.079),rim(b,.91,-.079),rim(b,.99,-.039),rim(a,.99,-.039),i%2?0x2e304a:0x29223d);
    base.quad(rim(a,.99,-.039),rim(b,.99,-.039),rim(b,1,.013),rim(a,1,.013),i%2?ochre:dark);
    base.quad(rim(a,.17,-.215),rim(b,.17,-.215),rim(b,.91,-.079),rim(a,.91,-.079),i%2?0x693138:0x4f3142);
    base.quad(rim(a,.898,.009),rim(a,1,.013),rim(b,1,.013),rim(b,.898,.009),i%2?dark:0x293955);
    if(i%2===0){
       base.tri(rim(m,.88,.016),rim(a,.611,.017),rim(b,.611,.017),tint);
       base.tri(rim(a,.611,.017),rim(m,.467,.012),rim(m,.88,.018),foil);
       base.tri(rim(b,.611,.017),rim(m,.467,.012),rim(m,.88,.018),i%4?0xfcf0c1:0xfaffff);
    }
    const peak=i%2===0?1.29:1.096;
    const tip=rim(m,peak,.013-.033*(i%3));
    const outer=rim(m,1.04,.058);
    flip.tri(rim(a,.96,.011),tip,outer,light);
    flip.tri(rim(b,.96,.011),tip,outer,face);
    flip.tri(rim(a,.96,.011),tip,rim(m,peak-.11,.026),tint);
    pins.tri(rim(a,.951,.021),rim(m,.986,.022),rim(b,.951,.021),i%2?gold:0xfffbd8);
 }
 base.disc(24,.325,.027,0x203650);
 base.disc(16,.121,.039,first?mint:gem?0xffb936:0x74e8df);
 for(let i=0;i<4;i++){
   const b=TAU*i/4,a0=rim(b-.55,.104,.047),a1=rim(b+.55,.104,.047);
   base.tri(a0,a1,rim(b,.27,.051),gem?gold:mint);
   const d=b+Math.PI/4;
   const seed=rim(d,.952,-.038);
   // Twin taut lines bow into a common bridle under the skin.
   spar(base,seed,[0,-.361,0],.006,ochre);
   for(let j=0;j<18;j++){
     const ribbon=(k,side)=>{
        const u=k/18;
        const r=.941+.229*Math.sin(u*2.5+d*.3);
        return [r*Math.cos(d)+side*.044*(1-.65*u),
          -.043-u*(i%2?.84:1.133),r*Math.sin(d)+u*.641+side*.012+.063*Math.cos(u*7+d)];
     };
     flip.quad(ribbon(j,-1),ribbon(j,1),ribbon(j+1,1),ribbon(j+1,-1),
       j%7===0?0xffcf4e:j%2?0xd23c2e:0xe25922);
   }
 }
 base.disc(16,.171,-.216,dark,-1);
 base.ring(10,.064,-.226,.082,-.321,ochre,0xfbb531).ring(10,.082,-.321,.045,-.397,0xffaf21,0xf8c759);
 return {base,flip,pins};
}
function makeKiteRack(){
 const kit=new THREE.Group();scene.add(kit);
 const gold=0xff9a14,cool=0x68fff9;
 const skin=[kiteSkin(false,true),kiteSkin(false),kiteSkin(true)];
 const ink=paper({crease:.021,extra:`glow+=c*.193;`});
 const edges=paper({crease:.03,extra:`glow+=c*.584;`,
     wave:`float flutter=smoothstep(.971,1.4,length(position.xz))*.084;
           float beat=uTime*2.46+position.x*6.41+position.z*3.84;
           transformed.y+=sin(beat)*flutter;
           transformed.x+=.23*smoothstep(.043,.872,-position.y)*sin(beat-position.y*4.7);
           transformed.z+=.14*smoothstep(.043,.83,-position.y)*cos(beat-position.y*5.31);`});
 const pins=paper({crease:.01,extra:'glow+=c*1.24;'});
 const geo=skin.map(k=>[sheetGeo(k.base),sheetGeo(k.flip),sheetGeo(k.pins)]);
 const ring=(d,col,size)=>{
   const g=new THREE.RingGeometry(d-size,d,48);
   const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.88,
      side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
   m.rotation.x=-Math.PI*.5;
   return m;
 };
 const rack=choirPath.map(({r,gem},i)=>{
    const root=new THREE.Group();kit.add(root);
    const frame=new THREE.Group();root.add(frame);
    frame.scale.setScalar(r);
    const k=i===0?0:gem?2:1;
    const maps=[ink,edges,pins].map((mat,j)=>{
       const mesh=new THREE.Mesh(geo[k][j],mat);
       frame.add(mesh);return mesh;
    });
    const rim=ring(r,gem?gold:cool,.392),target=ring(gem?3.48:r*.356,gem?0xffc332:cool,.37);
    const note=ring(r,cool,.153);
    rim.position.y=.19;target.position.y=.384;
    root.add(rim,target,note);
    const pearl=gleam(gem?gold:cool,13,.84,root);
    pearl.position.y=.64;
    // Delicate wind chimes suspended under each flying drum.
    const trail=gleam(0xff932a,6.1,.821,root);trail.position.y=-.374*r;
    return {root,frame,maps,rim,target,note,pearl,trail,q:{}};
 });
 const cue=new Sheet(false);
 for(const d of [-1,1]){
   cue.tri([0,0,.651],[4.1*d,1.64,-.12],[1.05*d,1.45,.19],0xf0b72f);
   cue.tri([0,0,.651],[1.05*d,1.45,.19],[0,3.02,-.21],d<0?0x68fff6:0xfff8c6);
   cue.tri([1.05*d,1.45,.19],[4.1*d,1.64,-.12],[2.72*d,2.58,0],0xfffbd6);
 }
 const arrow=model(cue,{crease:.07,extra:'glow+=c*.819;'},kit);
 arrow.castShadow=false;
 const eye=gleam(0xfebb17,8,.76,arrow);
 const pointer=ring(1.06,0xfdfcf9,.124);kit.add(pointer);
 const dot=contact(kit,3.94,3.11,.88);
 const last=new THREE.Group();kit.add(last);
 const chimes=Array.from({length:3},(_,j)=>{
    const circle=ring(1,j===1?0xffb341:0x81fff6,.032);last.add(circle);return circle;
 });
 function swing(p,t){
    const u=p.elapsed+(p.stage==='won'?p.filmT:0);
    const tempo=CALM?0:t;
    const win=p.stage==='won',start=!win&&p.ready;
    for(let j=0;j<rack.length;j++){
       const {root,q,frame,rim,target,note,pearl,trail}=rack[j];
       const hit=j===p.stamp,live=j===p.stamp+1;
       const hot=hit&&start||live;
       liftedKite(j,win&&hit?p.elapsed:u,q);
       root.position.set(q.x,q.y,q.z);
       frame.rotation.y=.194*j+(CALM?0:Math.sin(t*.61+j)*.176);
       const kick=hit&&p.last&&!p.ready&&p.flash>0?Math.sin((1.28-p.flash)*10.33)*p.flash*p.flash:0;
       frame.position.y=CALM?0:-.27*kick;
       rim.visible=hot||hit;rim.material.opacity=hot?.964:.51;
       target.visible=hot||hit;target.material.opacity=!live?.319:q.gem?1:.714;
       note.visible=live;
       const age=CALM?.5:(t*.52)%1;
       note.position.y=.287+age*4.37;
       note.material.opacity=ss(0,.32,age)*(1-ss(.42,1,age))*.616;
       note.scale.setScalar(.94+age*.25);
       pearl.visible=hot;pearl.material.opacity=.45+.211*Math.sin(tempo*4);
       trail.material.opacity=hot?.89:.48;
       if(live){
          arrow.position.set(q.x,q.y+4.27+.461*Math.sin(tempo*3.2),q.z);
          arrow.rotation.y=Math.atan2(camera.position.x-q.x,camera.position.z-q.z);
          arrow.scale.setScalar(ss(.06,18,p.gap)*.964);
          arrow.visible=p.gap>6.17;
          eye.material.color.setHex(q.gem?gold:cool);
       }
    }
    if(win)arrow.visible=false;
    const spot=rack[(win||start)?p.stamp:p.stamp+1].q;
    const d=horiz(P,spot);
    pointer.visible=!win&&!start&&d<spot.r*1.438&&P.y>=spot.y-.39;
    pointer.material.opacity=ss(1.438,1,d/spot.r)*.91;
    dot.visible=start||win||pointer.visible&&d<spot.r;
    if(dot.visible||pointer.visible){
       dot.position.set(P.x,spot.y+.51,P.z);
       pointer.position.set(P.x,spot.y+.542,P.z);
       pointer.material.color.setHex(spot.gem&&d<3.48?0xffcd3d:0xffffff);
    }
    last.visible=!!(p.last&&!CALM&&!start&&p.flash>0);
    if(last.visible)for(const [i,m] of chimes.entries()){
       const k=sat(((win?p.filmT:1.28-p.flash)-.13*i)/1.03);
       m.position.set(p.last.x,p.last.y+.36+k*2.13,p.last.z);
       m.visible=k>0&&k<1;m.scale.setScalar(1.22+21*k);m.material.opacity=(1-k)*.89;
    }
 }
 return {kit,swing};
}
const drawChoir=(()=>{
 let rack;
 return t=>{
    const playing=isPassage('rook')&&(passage.stage==='run'||passage.stage==='won'&&passage.filmT<3);
    if(!playing){
       if(rack)rack.kit.visible=false;return;
    }
    if(!rack)rack=makeKiteRack();
    rack.kit.visible=true;rack.swing(passage,t);
 };
})();
