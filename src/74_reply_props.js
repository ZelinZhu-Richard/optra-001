/* Two thumbs, one drawing. This is the page in Tuck's hands. The light
   catching the centre fold changes as the note opens. */
function inkOnReply(){
 const cv=document.createElement('canvas');cv.width=1280;cv.height=880;
 const c=cv.getContext('2d'),ran=rng(87725);
 c.fillStyle='#fff0ca';c.fillRect(0,0,1280,880);
 for(let i=0;i<26300;i++){
    c.fillStyle=i%3?'#9a4e1920':'#fffbea6c';
    c.fillRect(1280*ran(),880*ran(),1+ran()*9,ran()*2.42);
 }
 const stroke=(path,ink,w,fill='')=>{
    const p=new Path2D(path);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke(p);}
 };
 const blue='#194668',turquoise='#207c79',scarlet='#ba3e26';
 c.lineCap=c.lineJoin='round';
 c.strokeStyle='#bc732b99';c.lineWidth=5;c.strokeRect(27,27,1226,826);
 c.lineWidth=2;c.strokeRect(36,36,1208,808);
 for(let i=0;i<4;i++){
    c.save();c.translate(i%2?1229:51,i<2?51:829);c.rotate(Math.PI/4);
    c.fillStyle=scarlet;c.fillRect(-12,-12,24,24);c.restore();
 }
 c.save();c.translate(97,71);c.rotate(-.064);
 // Greeting written in a single dark pen.
 const letters=[
   'M23 98 Q66 -21 29 17 Q-7 57 15 41 C125 -52 118 100 15 98',
   'M41 89 C66 94 122 52 95 58 C73 62 73 126 130 79',
   'M149 66 C128 43 101 111 129 98 Q147 87 153 62 Q133 122 177 74',
   'M172 86 Q196 38 176 56 Q176 64 189 67 Q207 65 199 79 Q192 103 221 85',
   'M254 100 Q309 -24 252 8 C209 36 292 -24 317 18 C339 47 278 61 270 55',
   'M352 63 C332 40 294 108 331 92 Q343 87 357 56 Q336 116 373 81',
   'M372 84 L391 52 L354 149 Q390 40 412 57 Q431 77 391 93 Q430 98 446 68',
   'M465 61 C446 41 417 101 441 95 Q458 90 473 57 Q452 109 495 78',
   'M510 83 Q524 92 501 112'
 ];
 for(const d of letters)stroke(d,blue,8);
 c.restore();
 c.save();c.translate(658,469);c.rotate(-.155);
 const hatch=(s,k,ink)=>{
   c.save();c.scale(s,k);
   stroke('M11 -63 Q82 -106 182 -117 L439 -198 Q340 -103 225 -13 Q114 64 49 36 L7 53Z',ink,9,ink+'28');
   stroke('M6 -48 Q255 -133 416 -185 M47 -50 L372 -152 M64 28 Q213 -40 401 -166',ink,5);
   for(let j=0;j<8;j++){
      const x=66+35*j,y=-52-11*j;
      stroke('M'+x+' '+y+' q-8 27 13 '+(88-8*j)+' q37 -80 38 -89',ink,j%2?5:7);
   }
   c.restore();
 };
 hatch(-1,1,turquoise);hatch(1,.97,scarlet);
 stroke('M-11 -60 L-21 -152 Q-54 -258 -6 -238 Q19 -233 57 -188 L-3 -201 L18 -70 Q66 -9 10 87 L45 192 L-6 170 L-51 197 L-20 83 Q-63 -39 -11 -60Z',blue,9,'#f7c45c');
 stroke('M-17 -225 l1 3 M-8 -149 L11 -4 L-22 109 M-25 -52 L28 -13 L-12 49',blue,7);
 stroke('M-391 -155 Q-176 109 -26 38 M81 35 Q225 29 462 -205',blue,4);
 c.restore();
 // A small and a large thumbprint, with breaks in the ridges.
 for(let j=0;j<2;j++){
    c.save();c.translate(j?341:164,676+(j?34:0));c.rotate(j?.286:-.24);if(j)c.scale(.64,.69);
    c.strokeStyle=j?turquoise:scarlet;c.lineWidth=4;
    for(let k=0;k<20;k++){
       const r=6+k*4.06;c.beginPath();
       for(let i=0;i<=91;i++){
          const a=i/91*TAU,x=r*Math.cos(a)*(1-.08*Math.cos(a*3))+.12*r*Math.sin(a*2)+2*ran();
          const y=1.43*r*Math.sin(a)+5*Math.cos(2*a)+1.4*ran();
          if(!i||ran()<.071)c.moveTo(x,y);else c.lineTo(x,y);
       }
       c.stroke();
    }
    c.restore();
 }
 c.strokeStyle=blue;c.lineWidth=7;
 stroke('M939 706 q20 -32 41 -28 Q1003 643 1042 682 Q1060 641 1093 662 M1027 739 Q1093 675 1142 715 Q1155 672 1189 693',blue,7);
 const fold=c.createLinearGradient(546,0,763,0);
 for(const [a,k] of [[0,'#6f381000'],[.415,'#68311530'],[.432,'#69442155'],[.46,'#fffce995'],[1,'#ffebb500']])fold.addColorStop(a,k);
 c.fillStyle=fold;c.fillRect(527,0,254,880);
 const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;
 map.anisotropy=4;
 return map;
}
const poseAnswer=(()=>{
 const basis=new THREE.Matrix4(),side=new THREE.Vector3(),normal=new THREE.Vector3(),back=new THREE.Vector3();
 const a=new THREE.Vector3(),u=new THREE.Vector3(),v=new THREE.Vector3(),hand=new THREE.Vector3();
 const material=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});
 const card=new THREE.Mesh(new THREE.PlaneGeometry(.576,.396,12,3),material);
 card.visible=false;scene.add(card);
 return b=>{
    card.visible=!!b?.answer&&b.answer<4.74;
    if(pipFriend)pipFriend.root.visible=false;
    if(!b?.answer)return;
    const t=b.answer,p=paperBird.byName.pier,s=b.signed,J=TK.j;
    side.set(-p.vx,-p.vy,-p.vz);normal.set(p.nx,p.ny,p.nz);back.set(p.ax,p.ay,p.az);
    const base=sheetSpot(p,s.u,.014,s.v);
    TK.root.position.set(base.x,base.y,base.z);
    TK.root.quaternion.setFromRotationMatrix(basis.makeBasis(side,normal,back));
    TK.body.rotation.set(0,0,0);TK.body.position.y=.76;
    const cardUp=1-ss(3.49,4.84,t),meet=ss(13.56,15.81,t);
    const lift=.16*Math.sin(t*1.29);
    J.torso.rotation.set(-.075*cardUp-.061*meet,.118*meet,.008);
    J.head.rotation.set(-.368*cardUp+.254*ss(3.31,4.12,t)-.428*meet,.49*meet,.006);
    J.aR.rotation.set(1.133*cardUp+.095,0,.077);
    J.aL.rotation.set(1.189*cardUp+.076+meet*(1.106+lift*.31),0,-.064-.112*meet);
    J.eR.rotation.x=cardUp*.789+.146;
    J.eL.rotation.x=cardUp*.769+.146+meet*.744;
    for(const k of ['L','R']){
       J['l'+k].rotation.set(.115,0,0);
       J['k'+k].rotation.set(-.186,0,0);
    }
    TK.root.updateMatrixWorld(true);
    if(card.visible){
       if(!material.map){material.map=inkOnReply();material.needsUpdate=true;}
       J.eL.localToWorld(a.set(0,-.27,-.04));
       J.eR.localToWorld(hand.set(0,-.27,-.04));
       const tilt=.68+.142*Math.sin(t*1.337);
       u.copy(normal).multiplyScalar(Math.cos(tilt)).addScaledVector(back,-Math.sin(tilt));
       v.crossVectors(side,u);
       card.position.copy(a).lerp(hand,.5).addScaledVector(u,.073);
       card.quaternion.setFromRotationMatrix(basis.makeBasis(side,u,v));
       const rise=ss(3.344,4.67,t);
       card.position.addScaledVector(normal,rise*2.17).addScaledVector(back,-rise*3.27);
       card.rotateZ(.051*Math.sin(1.96*t)+rise*1.63);
       card.rotateX(-.71*rise);
    }
    if(t>13.91){
       const land=ss(14.38,16.53,t),hold=ss(16.16,17.03,t);
       J.eL.localToWorld(hand.set(0,-.255,0));
       const bob=Math.sin(t*11.62);
       hand.addScaledVector(normal,.059+.762*(1-land)+.054*bob*(1-hold));
       hand.addScaledVector(back,-1.28*(1-land)-.023);
       hand.addScaledVector(side,-.42*(1-land));
       u.copy(back).addScaledVector(normal,.13-.127*land).addScaledVector(side,.36);
       getPip().pose(hand,u,normal,.927,t*14.42,hold,.486*Math.sin(t*3.57),.26*(1-land));
    }
 };
})();
