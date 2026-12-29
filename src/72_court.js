/* The duelling circle unfolds from a postmark above the real island.
   Only the ink and trim are painted. The platform, ropes, folds and floating
   stamps are three-dimensional, including the pages under the playing surface. */
function branch(parent,x=0,y=0,z=0){
 const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;
}
function flatModel(sheet,parent,col=0xffffff){
 const material=new THREE.MeshBasicMaterial({vertexColors:true,color:col,side:THREE.DoubleSide});
 const mesh=new THREE.Mesh(sheetGeo(sheet),material);parent.add(mesh);return mesh;
}
function paintDie(c,seal,size,hue){
 c.save();c.scale(size/12,size/12);c.translate(-12,-12);c.fillStyle=hue;
 for(const poly of dies[seal]){
   c.beginPath();
   for(const [i,[x,y]] of poly.entries())c[i?'lineTo':'moveTo'](x,y);
   c.closePath();c.fill();
 }
 c.restore();
}
const stockColors=[
 ['#fff0c8','#f3d597','#ba7648','#254566','#a62c1e','#d38e33'],
 ['#ffdbad','#f1ba87','#b8573e','#672c35','#b42a16','#d48d32'],
 ['#94cfc2','#73b5b0','#386675','#18314b','#213348','#468c8e']
];
function printCourt(canvas,index){
 const card=GUARDIANS[index],c=canvas.getContext('2d'),s=canvas.width;
 const [ivory,edge,mark,dark,scarlet,gold]=stockColors[index],r=rng(7191+index);
 c.save();c.setTransform(s/2048,0,0,s/2048,s*.5,s*.5);
 const circle=(radius,color,width=1,dash=[])=>{
   c.beginPath();c.arc(0,0,radius,0,TAU);c.lineWidth=width;c.strokeStyle=color;c.setLineDash(dash);c.stroke();c.setLineDash([]);
 };
 const leaf=(x,y,size,color)=>{
   c.fillStyle=color;c.beginPath();c.moveTo(x,y-size);c.lineTo(x+size*.52,y);c.lineTo(x,y+size);
   c.lineTo(x-size*.52,y);c.fill();
 };
 const fade=c.createRadialGradient(0,0,0,0,0,1030);
 fade.addColorStop(0,ivory);fade.addColorStop(.84,edge);fade.addColorStop(1,mark);
 c.fillStyle=fade;c.fillRect(-1024,-1024,2048,2048);
 c.save();
 for(let j=0;j<48;j++){
   const a=TAU/48;
   c.globalAlpha=.02+.04*r();c.fillStyle=j%2?dark:ivory;
   c.beginPath();c.moveTo(0,0);c.arc(0,0,1024,-a/2,a/2);c.fill();
   c.rotate(a);
 }
 c.restore();
 c.globalAlpha=.37;
 for(const [rad,w,col] of [[125,2,mark],[134,3,ivory],[178,1.6,mark],[227,2,mark],[244,2,mark],
    [613,2,mark],[622,2,ivory],[876,3,mark],[899,3,mark]]){
    circle(rad,col,w);
 }
 circle(195,mark,6,[2,11]);circle(665,mark,3,[16,9,2,9]);
 for(let j=0;j<16;j++){
   c.rotate(TAU/16);
   const m=j%4===3?1.33:j%2===1?1:.64;
   c.fillStyle=mark;
   c.beginPath();c.moveTo(0,-231);c.lineTo(-25,-274);c.lineTo(0,-211-m*155);c.fill();
   c.fillStyle=ivory;c.beginPath();c.moveTo(0,-231);c.lineTo(25,-274);c.lineTo(0,-211-m*155);c.fill();
   c.globalAlpha=.22;leaf(0,-816,39,dark);c.globalAlpha=.36;leaf(0,-816,21,ivory);
 }
 c.globalAlpha=.52;paintDie(c,card.seal,96,dark);
 for(let j=0;j<6;j++){
   c.rotate(TAU/6);c.save();c.translate(0,-566);
   circle(49,mark,2);circle(43,mark,1.5);
   paintDie(c,MAIL[j].seal,37,mark);
   c.restore();
 }
 c.globalAlpha=1;
 circle(978,dark,92);circle(976,ivory,68);
 for(let i=0;i<96;i++){
   c.rotate(TAU/96);
   c.save();c.translate(0,-978);c.transform(1,0,-.62,1,0,0);
   c.fillStyle=i%2?dark:scarlet;c.fillRect(-21,-28,42,56);c.restore();
 }
 circle(928,ivory,5);circle(917,dark,3);circle(1017,gold,10);circle(1021,ivory,5);
 for(let j=0;j<24;j++){
    c.rotate(TAU/24);
    for(const s of [-1,1]){
     c.beginPath();c.moveTo(0,-887);c.lineTo(35*s,-921);c.lineTo(32*s,-906);c.lineTo(0,-865);
     c.fillStyle=s>0?dark:scarlet;c.fill();
    }
    leaf(0,-906,10,ivory);
 }
 // Printed grain. Reuse the same texture between attempts.
 for(let j=0;j<37000;j++){
   c.globalAlpha=.035+r()*.089;c.fillStyle=j%3?dark:ivory;
   c.fillRect(r()*2048-1024,r()*2048-1024,.7+r()**3*10,.7+r()*1.8);
 }
 c.restore();
}
const court=(()=>{
 const root=branch(scene),rim=branch(root);
 root.visible=false;
 const face=document.createElement('canvas');
 face.width=face.height=TOUCHY?1024:2048;
 const map=new THREE.CanvasTexture(face);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 const radius=17.65;
 const floor=new THREE.Mesh(new THREE.CircleGeometry(radius,96).rotateX(-Math.PI/2),
   new THREE.MeshLambertMaterial({map}));
 floor.receiveShadow=true;root.add(floor);
 const S=new Sheet(false).at(0,0,0),gold=0xf2bb50,red=0xb63b27;
 S.ring(48,17.58,-.35,17.7,-.016,0xbe842d,gold);
 for(let j=0;j<14;j++)S.at(0,0,0,j*.37).ring(24,17.47-j*.05,-.36-(j+1)*.115,17.7-j*.05,-.36-j*.115,j%3?0xd4ab6e:0xfff3c5,j%2?0xf3dd9f:0xb37532,.012);
 S.at(0,0,0).ring(24,13,-2.43,17.02,-1.9,red,0x792636,.032);
 S.ring(24,13,-2.55,13,-2.43,gold).ring(24,0,-4.72,13,-2.55,0x4c3142,0x27253b,.04);
 for(let i=0;i<24;i++){
   const a=i*TAU/24;
   S.at(0,0,0,a);
   S.box(0,-.86,17.58,.32,1.59,.33,red,gold);S.box(0,-.07,17.63,.47,.18,.38,gold);
   if(i%3===0){
      S.plate([0,-4.8,17.71],[1.86,-1.68,17.53],[-1.86,-1.68,17.53],.024,0xb6361c,0x8d241e);
      S.plate([0,-4.5,17.74],[1.59,-1.76,17.59],[-1.58,-1.76,17.59],.03,gold);
   }
 }
 model(S,{crease:.18},rim);
 const lanterns=[];
 for(let i=0;i<12;i++){
    const a=i*TAU/12+Math.PI/12;
    const anchor=branch(root,19.65*Math.sin(a),0,19.65*Math.cos(a));
    anchor.rotation.y=a;
    const length=i%3?2.76:3.83,base=new Sheet(false).at(0,0,0);
    base.tri([-1.22,-.9,0],[0,-3.21,-.16],[1.22,-.9,0],0x1b3851);
    base.ring(5,.64,-1.16,.95,-.74,0x8e2522,0xb8492d);
    base.ring(5,.95,-.74,.84,-.64,gold,gold).disc(5,.84,-.64,0xe7a735);
    base.ring(6,.107,-.64,.072,length+1.66,0x64363b,0x35243a);
    base.at(0,length+1.38,0).box(0,0,0,1.84,.09,.13,gold).ring(6,.16,.31,0,.87,gold);
    base.at(.82,length+1.3,0).box(0,-.41,0,.036,.84,.036,0x3f2030);
    base.box(-1.64,-.41,0,.036,.84,.036,0x3f2030);
    const post=model(base,{crease:.15},anchor);post.castShadow=false;
    const twins=new Sheet(false);
    for(const sign of [-1,1]){
      twins.at(sign*.82,0,0);
      twins.ring(8,.32,-.56,.46,.04,0xd42119,0xf05321,.07);
      twins.ring(8,.46,.04,.32,.52,0xff8f38,0xff6a18,.07);
      twins.ring(8,.32,.52,.32,.59,gold).ring(8,.36,-.55,.36,-.63,gold);
      twins.ring(5,.08,-.59,.127,-1.03,red);
    }
    const m=model(twins,{},anchor);m.position.y=length;m.castShadow=false;
    m.material.emissive.setHex(0xc33812);
    const aura=gleam(0xffb342,5.86,.38,anchor);aura.position.y=length;
    lanterns.push({anchor,m,length});
 }
 return {root,rim,floor,map,face,index:-1,lanterns,inlay:courtInlay(floor.material)};
})();
function moveCourt(index){
 if(court.index!==index){
   court.index=index;printCourt(court.face,index);
   court.map.needsUpdate=true;
 }
 court.root.position.set(...GUARDIANS[index].sky);court.root.visible=true;
}
function courtTrim(t){
 for(const [i,{anchor,m,length}] of court.lanterns.entries()){
   const dx=camera.position.x-court.root.position.x,dz=camera.position.z-court.root.position.z;
   const len=Math.hypot(dx,dz);
   const facing=(anchor.position.x*dx+anchor.position.z*dz)/Math.max(.1,19.65*len);
   anchor.visible=len<13||facing<.48;
   anchor.position.y=CALM?0:.12*Math.sin(t*1.13+i*2.37);
   m.rotation.z=CALM?0:.085*Math.sin(t*1.71+i*.39);
   m.position.y=length+.048*Math.cos(t*1.3+i);
 }
}
