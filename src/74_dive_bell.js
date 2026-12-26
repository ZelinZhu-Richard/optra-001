/* A scale model of Minnow, hanging above the point at which Flyleaf's
   two sides meet. Its compass follows the actual triangles on the sand. */
const flyleafSlip=(()=>{
 const {x,y,z}=diveBell,site=branch(scene,x,y,z),post=branch(site);
 const wheel=new Sheet(false),step=(r,t)=>{
    const a=Math.cos(t)*r,b=Math.sin(t)*r;
    return [a,groundAt(x+a,z+b)-y+.068,b];
 };
 for(let j=0;j<48;j++){
    const a=j*TAU/48,b=(j+1)*TAU/48;
    wheel.quad(step(2.64,a),step(2.64,b),step(2.84,b),step(2.84,a),j%2?mGold:mGlass);
    wheel.quad(step(2.36,a),step(2.36,b),step(2.59,b),step(2.59,a),mOil);
    if(j%3===0)wheel.tri(step(3.255,.5*(a+b)),step(2.85,b),step(2.85,a),j%2?mRed:mGlass);
 }
 const collar=model(wheel,{crease:.12},site);
 const S=new Sheet(false);minnowShell(S);
 S.c=S.c.map(v=>v&0xffffff);
 const body=model(S,{crease:.23},post);
 const wings=[-1,1].map(sign=>{
    const fin=model(minnowFin(sign),{crease:.13},post);
    fin.position.set(1.01*sign,.03,.29);
    return fin;
 });
 const dome=new THREE.Mesh(new THREE.SphereGeometry(.866,16,8,0,TAU,0,Math.PI/2),
    new THREE.MeshLambertMaterial({color:0x48aaa9,emissive:0x1e5258}));
 dome.position.set(0,.497,-.29);post.add(dome);
 const prop=model(minnowPropellerArt(),{crease:.12},post);prop.position.set(0,-.04,1.75);
 const gem=gleam(0xffeb80,1.81,.56,post);gem.position.set(0,-.19,-1.763);
 const c=drownedBell();
 c.c=c.c.map(v=>v&0xffffff);
 const weight=model(c,{crease:.17},site);weight.scale.setScalar(.46);
 function minnowPropellerArt(){const f=new Sheet(false);minnowPropeller(f);return f;}
 site.visible=false;
 return (t,active)=>{
    const near=horiz(diveBell,P);
    site.visible=active&&near<126;
    if(!site.visible)return;
    const v=CALM?1.3:t,bob=.197*Math.sin(v*1.78);
    post.position.y=3.926+bob+ss(4.84,1.37,near)*1.361;
    post.rotation.set(-.169,1.454+.351*Math.sin(v*.63),.14*Math.sin(2.331*v),'YXZ');
    prop.rotation.z=v*5.39;
    for(let j=0;j<2;j++)wings[j].rotation.z=(2*j-1)*(.243*Math.sin(v*3.48)+.051);
    dome.material.emissive.setHex(journal.deep?.q.lantern?0xb46334:0x12344b);
    body.material.emissive.setHex(journal.deep?.q.clear?0x622715:0x231104);
    weight.position.y=post.position.y-1.89;weight.rotation.z=.152*Math.sin(3.14*v);
    collar.material.emissive.setHex(journal.deep?0x114545:0x110d05);
 };
})();
