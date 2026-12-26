/* A cut gold seal with a cloth address ribbon above the opening. The
   outer perforations are folded in alternating directions, like tabs. */
function makeSkySeal(g,index,parent){
 const root=new THREE.Group(),seal=new Sheet(false),r=TRIALS[3].radius;
 root.position.set(...g);root.rotation.y=TRIALS[3].exit[3];parent.add(root);
 const red=0xa3341c,gold=0xf2a82f,bone=0xffefbd,side=0x96351a;
 const p=(a,dist,z)=>[Math.sin(a)*dist,Math.cos(a)*dist,z];
 const strip=(a,b,lo,hi,z,c)=>seal.quad(p(a,lo,z),p(b,lo,z),p(b,hi,z),p(a,hi,z),c);
 const n=48,da=TAU/n;
 seal.at(0,0,0);
 for(let i=0;i<n;i++){
    const a=da*i,b=da*(i+1);
    strip(a,b,r-.062,r+.11,.02,i%2?gold:0xffd783);
    strip(a,b,r-.102,r-.062,.02,side);
    strip(a,b,r+.11,r+.16,.02,bone);
    const m=(a+b)*.5;
    const top=i%3===0?r+.512:r+.321;
    seal.tri(p(a+.012,r+.145,.03),p(m,top,-.115),p(m,r+.13,.091),i%3?gold:red);
    seal.tri(p(m,r+.13,.091),p(m,top,-.115),p(b-.012,r+.145,.03),bone);
    if(i%6===0){
       seal.tri(p(a,r+.016,.04),p(a-.048,r-.29,.012),p(a,r-.19,.176),gold);
       seal.tri(p(a,r+.016,.04),p(a,r-.19,.176),p(a+.048,r-.29,.012),bone);
    }
 }
 for(const k of [-1,1]){
    const pt=(x,y,z=0)=>[k*x,r+y,z];
    seal.quad(pt(.63,.02),pt(.63,.38),pt(1.67,.01,-.18),pt(1.41,-.26),red);
    seal.tri(pt(1.41,-.26),pt(1.86,-.33),pt(.63,.02),0xe36a26);
 }
 seal.box(0,r+.24,0,1.33,.73,.17,red,side);
 for(let i=0;i<=index;i++)seal.box((i-index*.5)*.25,r+.25,.005,.097,.43,.24,bone);
 const body=model(seal,{},root);body.castShadow=body.receiveShadow=false;
 const ring=new THREE.Mesh(new THREE.RingGeometry(r-.065,r+.045,64),
    new THREE.MeshBasicMaterial({color:0xffef90,side:THREE.DoubleSide}));
 ring.position.z=.117;root.add(ring);
 const flare=new THREE.Mesh(new THREE.RingGeometry(r-.39,r-.323,36,1,0,2.02),
    new THREE.MeshBasicMaterial({color:0xfffcce,side:THREE.DoubleSide}));
 root.add(flare);root.userData.bright=ring;root.userData.flare=flare;
 return root;
}
function lightSkySeal(g,k,t){
 const enabled=k===trip.gate;
 g.visible=k>=trip.gate;
 g.userData.bright.material.color.setHex(enabled?0xffffbb:0xffe7ae);
 const f=g.userData.flare;
 f.visible=enabled;f.rotation.z=CALM?.55:t*1.82;
}
