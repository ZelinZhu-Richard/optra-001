/* Foil block on the outside cover. The lettering follows the paper
   around the hinge, with the medallion and the corners raised above it. */
function yesterdayFoil(cover){
 const foil=document.createElement('canvas');foil.width=1792;foil.height=1040;
 const pen=foil.getContext('2d'),ink='#ffcf78',snow='#ffedbe';
 const texture=new THREE.CanvasTexture(foil);
 texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
 const typeset=()=>{
    const p=pen;
    p.save();p.clearRect(0,0,1792,1040);p.translate(896,520);
    p.strokeStyle=ink;p.fillStyle=ink;
    const line=(x,y,u,v,w=3)=>{
       p.lineWidth=w;p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke();
    };
    const star=(x,y,k)=>{
       p.beginPath();
       for(let j=0;j<8;j++){
          const r=j%2?k*.302:k,a=j*TAU/8;p.lineTo(x+r*Math.sin(a),y+r*Math.cos(a));
       }
       p.closePath();p.fill();
    };
    p.lineWidth=6;p.strokeRect(-846,-468,1692,936);
    p.lineWidth=2.67;p.strokeRect(-830,-451,1660,902);
    for(const sign of [-1,1]){
       for(const k of [-1,1]){
          star(sign*756,k*377,44);
          line(sign*787,k*316,sign*777,k*222,3);
          line(sign*688,k*409,sign*553,k*394,3);
          line(sign*816,k*312,sign*685,k*441,5);
          line(sign*782,k*288,sign*671,k*398,2);
       }
       for(let i=0;i<4;i++)star(sign*(557+i*43),(i%2?.99:-.99)*298,8+i*3);
       star(sign*733,5,42);
       for(const k of [-1,1])line(sign*733,k*72,sign*733,k*253,3);
       line(sign*89,-134,sign*474,-134,4);
       line(sign*128,185,sign*474,185,4);
       star(sign*510,-134,20);star(sign*510,185,20);
    }
    p.textAlign='center';p.textBaseline='middle';
    p.font='700 32px Body, sans-serif';p.fillText('A   L E T T E R   F R O M   F L Y L E A F',0,-291);
    star(0,-135,48);
    p.font='600 189px Deck, Georgia, serif';p.fillStyle=snow;
    p.fillText('Dear Yesterday',0,17,1332);
    p.fillStyle=ink;
    p.font='italic 600 83px Book, Georgia, serif';p.fillText('For Tuck, with love',0,302);
    p.restore();texture.needsUpdate=true;
 };
 typeset();
 if(document.fonts)document.fonts.ready.then(typeset);
 const out=branch(cover,-10.84,-1.872,0);
 out.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(
    new THREE.Vector3(0,0,1),new THREE.Vector3(-1,0,0),new THREE.Vector3(0,-1,0)));
 const text=new THREE.Mesh(new THREE.PlaneGeometry(35.96,20.86),
    new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
 out.add(text);
 const raised=new Sheet(false);
 for(const side of [-1,1])for(const sign of [-1,1]){
    const x=sign*17.431,y=side*10.308;
    raised.at(x,y,0).box(0,-side*.808,.051,.449,2.039,.136,clockInk.gilt,clockInk.honey)
       .box(-sign*.824,0,.051,2.076,.446,.14,clockInk.gilt,clockInk.honey);
    jewel(raised,0,0,.142,.288,.274,.165,clockInk.rose,clockInk.red,9);
 }
 clockEnvelope(raised.at(0,-3.67,.078,0,0,.064),1.949);
 model(raised,{crease:.108,extra:'glow+=c*.29;'},out);
}
