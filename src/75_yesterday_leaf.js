/* A new diagram on each face. The illustrations use the coordinates
   and bolts of the actual stage so that a ferry, a hand and a concertina
   each make a different mark on the paper. */
function yesterdayImpression(){
 const image=document.createElement('canvas');
 image.width=768;image.height=1280;
 const texture=new THREE.CanvasTexture(image);
 texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
 const print=(page,reverse)=>{
    const ctx=image.getContext('2d'),ink='#1e4551',brass='#bd773a',red='#ad3524';
    ctx.save();ctx.fillStyle='#fff0ce';ctx.fillRect(0,0,768,1280);
    ctx.strokeStyle=brass;ctx.lineWidth=6;ctx.strokeRect(28,28,712,1224);
    ctx.lineWidth=1.74;ctx.strokeRect(40,40,688,1200);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='700 21px Body';ctx.fillStyle=red;ctx.fillText('D E A R    Y E S T E R D A Y',384,113);
    ctx.fillStyle=ink;ctx.font='600 71px Deck, Georgia';
    ctx.fillText(page.title,384,204,649);
    ctx.translate(384,657);
    const mark=(x,z,k,hue)=>{
       ctx.fillStyle=hue;ctx.beginPath();
       for(let i=0;i<8;i++){
          const a=i*TAU/8,r=k*(i%2?.311:1);
          ctx.lineTo(x+r*Math.sin(a),z+r*Math.cos(a));
       }
       ctx.closePath();ctx.fill();
    };
    const circle=(x,z,r,hue)=>{
       ctx.beginPath();ctx.arc(x,z,r,0,TAU);ctx.lineWidth=3;ctx.strokeStyle=hue;ctx.stroke();
    };
    circle(0,0,306,brass);circle(0,0,321,brass);
    for(let j=0;j<60;j++){
       const a=j*TAU/60;mark(294*Math.sin(a),294*Math.cos(a),j%5?4:12,brass);
    }
    for(const p of page.parts){
       const f=yesterdayFloor(p,.68);
       ctx.save();ctx.translate(f.x*20,f.z*20);ctx.rotate(-f.angle);ctx.strokeStyle=ink;
       if(p.kind==='bridge')ctx.translate(0,p.d*10);
       ctx.lineWidth=4;ctx.fillStyle=p.mask?'#fae09e':'#9ec4b1';
       ctx.fillRect(-10*p.w,-10*p.d,20*p.w,20*p.d);
       ctx.strokeRect(-10*p.w,-10*p.d,20*p.w,20*p.d);
       if(p.mask)mark(0,0,23,ink);
       if(p.kind==='hand'){ctx.fillStyle=brass;ctx.fillRect(-6,-20*p.r,12,20*p.r);}
       ctx.restore();
    }
    const q={floors:page.parts.map(p=>yesterdayFloor(p,.68))};
    for(const a of [page.start,...page.notes,page.end,page.stamp]){
       const d=yesterdayDatum(q,a);
       mark(d.x*20,d.z*20,a.kind?32:21,a===page.end||a===page.stamp?red:ink);
    }
    for(const sign of [-1,1]){
       for(const end of [-1,1])mark(sign*290,end*337,25,brass);
    }
    ctx.font='italic 600 46px Book, Georgia';ctx.fillStyle=ink;
    ctx.fillText(page.chapter,0,412,614);
    ctx.font='600 63px Deck, Georgia';ctx.fillStyle=red;ctx.fillText(yesterdayIndex(page.id),0,499);
    ctx.restore();
    texture.repeat.set(reverse?-1:1,1);texture.offset.set(reverse?1:0,0);texture.needsUpdate=true;
 };
 return {texture,print};
}
function yesterdayTurner(book){
 const group=branch(book),n=yesterdayHinges,geometry=new THREE.BufferGeometry();
 const pos=new THREE.BufferAttribute(new Float32Array((n+1)*6),3).setUsage(THREE.DynamicDrawUsage);
 const index=[],uv=[],points=[];
 for(let i=0;i<=n;i++){
    uv.push(i/n,1,i/n,0);
    if(i<n){const a=i*2;index.push(a,a+1,a+2,a+2,a+1,a+3);}
 }
 geometry.setAttribute('position',pos);geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.setIndex(index);
 const sides=[];
 for(const side of [THREE.FrontSide,THREE.BackSide]){
    const face=yesterdayImpression();
    const mat=new THREE.MeshLambertMaterial({map:face.texture,side,emissive:0x381f0a});
    const page=new THREE.Mesh(geometry,mat);
    page.frustumCulled=false;page.castShadow=true;page.receiveShadow=false;
    group.add(page);sides.push(face);
 }
 let last=null;
 group.visible=false;
 return (turn,q)=>{
    const t=turn?.t||0;
    group.visible=!!turn&&t>.112&&t<.892;
    if(!group.visible)return;
    const sign=turn.from.page.id>q.page.id?-1:1;
    if(last!==turn){
       sides[0].print(turn.from.page,sign<0);
       sides[1].print(q.page,sign>0);
       last=turn;
    }
    group.scale.x=sign;
    group.position.y=lerp(-.674,1.083,ss(.116,.281,t)*(1-ss(.724,.89,t)));
    yesterdayCurve(ss(.213,.796,t),1,points);
    for(let i=0;i<=n;i++){
       const p=points[i];
       pos.setXYZ(i*2,p.x,p.y,-17.352);
       pos.setXYZ(i*2+1,p.x,p.y,17.352);
    }
    pos.needsUpdate=true;geometry.computeVertexNormals();
 };
}
function yesterdayChange(turn){
 if(!turn)return 1;
 return 1-ss(0,.264,turn.t)+ss(.744,1,turn.t);
}
