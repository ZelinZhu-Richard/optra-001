/* The skiff. The actual letter is the mainsail, down to the red stroke of
   the player's climb. The lip is four-ply, with a scarlet fold at each end. */
const skiffArt=(()=>{
 const root=new THREE.Group();root.rotation.order='YXZ';scene.add(root);root.visible=false;
 const stock=0xfff4d0,verso=0xe7c398,chestnut=0x74332c,red=0xce311c,blue=0x285272,navy=0x162d43;
 const g=new Sheet(false);
 const lines=[
   // length, sheer, beam, keel, beam at the deck
   [-3.47,1.18,.024,.61,.016],[-2.81,.581,.48,-.19,.115],[-1.959,.284,.953,-.64,.45],
   [-.48,.22,1.108,-.72,.841],[.646,.258,.916,-.611,.691],[1.44,.49,.527,-.19,.194],[2.03,1.02,.025,.33,.017]
 ];
 function side(i,d,u,raise=0){
    const [z,top,w,b,k]=lines[i];
    return [d*lerp(k,w,u),lerp(b,top,u)+raise,z];
 }
 for(const d of [-1,1]){
   for(let j=1;j<lines.length;j++){
      const skin=(u,v,c)=>g.quad(side(j-1,d,u),side(j,d,u),side(j,d,v),side(j-1,d,v),c);
      skin(0,.123,navy);skin(.123,.18,seaBrass);skin(.18,.24,red);skin(.24,.84,j===1||j===6?red:j%2?stock:0xf4deba);
      skin(.84,.963,blue);skin(.963,1,seaGold);
      const fold=([x,y,z])=>[x*.85,y-.141,z];
      const deck=([x,y,z])=>[x*.78,.007,z*.871];
      const a=side(j-1,d,1),b=side(j,d,1);
      g.quad(a,b,fold(b),fold(a),stock);
      g.quad(fold(a),fold(b),deck(b),deck(a),verso);
      const u=side(j-1,d,0),v=side(j,d,0),keel=([x,y,z])=>[0,y-.063,z];
      g.quad(u,v,keel(v),keel(u),navy);
      if(j!==1&&j!==6){
         g.tri(a,b,side(j,d,.297),j%2?0xf2ddad:stock);
         spar(g,side(j-1,d,1,.035),side(j,d,1,.035),.033,chestnut,seaGold);
      }
      const pt=([x,y,z])=>[0,y,z];
      g.quad(deck(a),deck(b),pt(deck(b)),pt(deck(a)),j%2?0xac6335:0xb8743c);
   }
   g.tri([d*.29,.67,-2.728],[0,1.204,-3.48],[d*.41,.218,-1.964],red);
   g.tri([d*.481,.425,1.5],[0,1.026,2.036],[d*.125,.84,1.04],red);
   const x=d*.86;
   g.box(x,.23,-.36,.132,.184,.147,0xb06223,seaGold);
   spar(g,[x,.31,-.347],[x*1.303,.13,.365],.032,seaDark);
 }
 // A working paper tiller and the stays of the angled mast.
 g.box(0,.154,.82,1.49,.109,.333,chestnut,seaBrass);
 spar(g,[0,.51,1.37],[.27,.54,.1],.049,seaDark,seaGold);
 const ox=-.31,oz=-1.214,high=4.54;
 g.box(ox,.42,oz,.134,.817,.184,navy,seaGold);
 spar(g,[ox,.27,oz],[ox,high,oz],.054,seaDark,seaBrass);
 spar(g,[ox,high-.43,oz],[.007,1.146,-3.43],.015,0xb37548);
 spar(g,[ox,high-.51,oz],[-.91,.29,-.1],.013,0xb37548);
 for(const h of [1.072,1.21,3.751,4.117,4.46])g.box(ox,h,oz,.174,.062,.172,seaBrass,seaGold);
 // Small scarlet forward sail and its line of cream stitching.
 const top=[ox-.051,high-.58,oz],tack=[-.056,1.111,-3.28],clew=[-1.6,1.2,-1.15],mid=[-1.14,2.02,-2.23];
 g.tri(top,mid,tack,0xf36024).tri(top,clew,mid,red).tri(tack,clew,mid,0xed5c29);
 const leftEdge=(u,v)=>top.map((a,i)=>lerp(a,lerp(clew[i],mid[i],v),u)+(i===0?-.014:0));
 for(const k of [.63,.671,.921])g.quad(leftEdge(k,0),leftEdge(k,.88),leftEdge(k+.024,.88),leftEdge(k+.024,0),0xffca5b);
 watchLantern(g,.741,.812,-1.753,.68);
 spar(g,[.69,.214,-1.76],[.74,.664,-1.758],.039,seaDark);
 const hull=model(g,{crease:.37,extra:`
    vec3 pane=vL-vec3(.741,.788,-1.753);
    float glass=(1.-smoothstep(.174,.198,abs(pane.y)))*(1.-step(.278,length(pane.xz)))*step(.49,c.r);
    float reach=1.-smoothstep(.193,1.76,length(pane));
    glow+=vec3(1.,.437,.061)*(.082+.29*uDusk)*reach*reach;
    glow+=vec3(1.47,.743,.16)*glass*(.39+.81*uDusk);
 `},root);
 const bow=gleam(0xff7f25,3.45,.56,root);bow.position.set(.741,.788,-1.753);
 const rig=new THREE.Group();root.add(rig);rig.position.set(ox,1.423,oz);
 const boom=new Sheet(false);
 spar(boom,[0,0,0],[2.704,.405,0],.036,seaDark,seaBrass);
 boom.box(2.632,.38,0,.19,.129,.147,red,seaGold);
 model(boom,{crease:.2},rig);
 const cols=14,rows=14,cloth=new THREE.PlaneGeometry(1,1,cols,rows);
 const sail=new THREE.Mesh(cloth,new THREE.MeshLambertMaterial({map:pageTex,side:THREE.DoubleSide,flatShading:true,emissiveMap:pageTex,emissive:0xffffff,emissiveIntensity:.22}));
 sail.castShadow=sail.receiveShadow=true;sail.frustumCulled=false;rig.add(sail);
 const scarfG=new THREE.PlaneGeometry(1,1,14,1),burgee=new THREE.Mesh(scarfG,ribbonMat());
 burgee.frustumCulled=false;root.add(burgee);
 const tasselG=new THREE.PlaneGeometry(1,1,14,1);
 const tassel=new THREE.Mesh(tasselG,new THREE.MeshLambertMaterial({
    side:THREE.DoubleSide,color:0xffb921,emissive:0xf76802,emissiveIntensity:.36,flatShading:true}));
 tassel.frustumCulled=false;root.add(tassel);
 const foot=contact(root,1.21,.95,.78);foot.position.y=.036;
 function clothStep(t,breeze){
   const v=cloth.attributes.position;
   for(let j=0,k=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const x=i/cols,y=1-j/rows;
      const seam=(i%2?-.019:.021)*Math.sin(y*Math.PI);
      const u=.09+x*(2.54-1.735*y*y);
      const h=.061+2.59*y+.382*x*(1-y)-.411*x*y;
      const bend=Math.sin(Math.PI*x)*(.23+.303*breeze)*(.74+.21*y);
      const flutter=.047*Math.sin(11*x-5.4*t+6.52*y)*x*breeze;
      v.setXYZ(k++,u,h,-bend+seam+flutter);
   }
   v.needsUpdate=true;cloth.computeVertexNormals();
   const a=scarfG.attributes.position,g=tasselG.attributes.position;
   const k=ss(0,1,skiff.surge);
   tassel.visible=ringing('bell');
   tassel.material.emissiveIntensity=.36+.51*k;
   for(let j=0;j<=14;j++){
     const u=j/14,y=4.32+u*(.079*Math.sin(t*6.3+u*6.2)-.14*(1-breeze));
     const x=ox-u*(.748+.28*skiff.trim)+.21*Math.sin(5.1*t+u*7.81)*u,z=oz+u*(.43+breeze*.92);
     a.setXYZ(j,x,y+.109,z);a.setXYZ(j+15,x,y-.109,z);
     if(tassel.visible){
       const slip=y-.313-u*(.33+.122*Math.sin(t*5.04+u*5))*(1-.53*k);
       const v=x+.258*Math.sin(6.3*u+t*4)*u;
       const w=z+u*(.561+2.2*k);
       g.setXYZ(j,v,slip+.092,w);g.setXYZ(j+15,v,slip-.092,w);
     }
   }
   a.needsUpdate=true;scarfG.computeVertexNormals();
   if(tassel.visible){g.needsUpdate=true;tasselG.computeVertexNormals();}
 }
 function drawSkiff(dt,t){
    const pickup=mode==='ferry'&&voyage?.u<.078&&voyage.route.hull;
    const folding=skiff.catching&&P.state==='glide'&&(skiff.airHull||skiff.folding>0);
    root.visible=!!pickup||(isSailing()||loftedSkiff()||folding)&&TK.root.visible&&mode!=='title'&&!isFilm()&&mode!=='route';
    if(!root.visible)return;
    const wind=clamp(P.speed/18+.34,0,1);
    const flat=CALM?.3:1;
    const launch=pickup?1-ss(.004,.079,voyage.u):folding?ss(.02,1,skiff.airHull?1:skiff.folding):CALM?1:ss(0,.81,skiff.show);
    const bounce=(1-launch)*.176;
    root.scale.set(.22+.78*launch,.262+.738*launch,.26+.74*launch);
    if(pickup){
      root.position.set(pickup.x,pickup.y-bounce*11,pickup.z);
      root.rotation.y=pickup.yaw;
      rig.scale.x=launch;
      return;
    }
    const pitch=flat*(skiff.pitch+skiff.shudder*.131-.086*skiff.impact);
    const heel=flat*skiff.heel;
    root.position.set(P.x,P.y-bounce,P.z);
    if(folding){
       const fold=1-launch;
       root.scale.set(Math.pow(launch,1.18),launch,.66*launch+.34*Math.sqrt(launch));
       root.position.y+=fold*1.69;
    }
    root.rotation.set(pitch,P.yaw,-heel,'YXZ');
    rig.rotation.y=-.243+.562*skiff.trim;
    rig.scale.x=folding?launch*launch:.096+.904*ss(.137,1,CALM?1:skiff.show);
    bow.material.opacity=.36+U.uDusk.value*.53+Math.sin(t*9.78)*.041;
    clothStep(t,wind);
    if(folding)return;
    TK.root.position.y=P.y+.014-bounce;
    TK.body.rotation.z-=heel*.72;TK.body.rotation.x+=pitch*.7;
    TK.j.torso.rotation.x-=.079+wind*.175;
    TK.j.lR.rotation.x=.47;
    TK.j.lL.rotation.x=-.23;
    TK.j.kR.rotation.x=-.55;
    TK.j.kL.rotation.x=-.21;
    TK.j.aR.rotation.set(-.61,0,.42);TK.j.eR.rotation.x=.72;
    TK.j.aL.rotation.set(1.007,0,-.28);TK.j.eL.rotation.x=.49;
    TK.j.head.rotation.y+=skiff.helm*-.41;
 }
 return Object.assign(drawSkiff,{hull,sail,bow});
})();

function chaseSkiff(dt){
 const fast=ss(2,23,P.speed);
 CAM.idle+=dt;
 if(CAM.idle>.57){
    const turn=angDiff(P.yaw,CAM.yaw);
    CAM.yaw+=turn*(1-Math.exp(-(4.86+fast*1.45)*dt));
    CAM.pitch=damp(CAM.pitch,-.139-.106*fast,2.9,dt);
 }
 const x=Math.sin(CAM.yaw),z=Math.cos(CAM.yaw);
 const a=clamp(CAM.pitch,-1.24,.14),ca=Math.cos(a),sa=Math.sin(a);
 const ahead=Math.cos(P.yaw-CAM.yaw)>.16?1.35+fast*.78:.44;
 const target=P.y+2.177-(CALM?.9:.73)*skiff.wave.y;
 CAM.tx=damp(CAM.tx,P.x-Math.sin(P.yaw)*ahead,16.4,dt);
 CAM.tz=damp(CAM.tz,P.z-Math.cos(P.yaw)*ahead,16.4,dt);
 CAM.ty=damp(CAM.ty,target,6.52,dt);
 if(Math.hypot(CAM.tx-P.x,CAM.tz-P.z)>10){CAM.tx=P.x;CAM.tz=P.z;CAM.ty=target;}
 const ideal=clamp(CAM.want,4.6,12)+5.09+(CALM?.84:1.83)*fast;
 const reach=rayHit(CAM.tx,CAM.ty,CAM.tz,x*ca,-sa,z*ca,ideal+.53);
 const gap=clamp(reach-.52,1.5,ideal);
 CAM.dist=damp(CAM.dist,gap,CAM.dist>gap?26:5.77,dt);
 const X=CAM.tx+x*ca*CAM.dist,Z=CAM.tz+z*ca*CAM.dist;
 const Y=Math.max(CAM.ty-sa*CAM.dist,seaLevel(X,Z)+1.01,groundAt(X,Z)+.43);
 camera.position.set(X,Y,Z);
 camera.lookAt(CAM.tx,CAM.ty+.583+.433*fast,CAM.tz);
 if(!CALM)camera.rotateZ(-.043*skiff.heel);
 CAM.fov=damp(CAM.fov,61+(CALM?0:7.8)*fast,3.64,dt);
 camera.fov=CAM.fov;camera.updateProjectionMatrix();
}
