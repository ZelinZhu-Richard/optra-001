/* The same pair of clockwork wings fits a moving saddle and the still
   portrait on the roof. Read the stag's solved spine after the feet, so
   the shoulder pins keep contact through takeoff, turns and hit stop. */
function crewDawnPose(v,stag,t,open,show=1,bank=0){
 let r=v.dawn;
 if(!r){
    r=v.dawn=crewDawnRig();v.sc.add(r.mesh);
    v.live.push(()=>crewDropRig(r));
 }
 const {mesh,j}=r,body=stag.j.body;
 body.updateWorldMatrix(true,false);
 body.matrixWorld.decompose(mesh.position,mesh.quaternion,mesh.scale);
 mesh.visible=true;mesh.castShadow=show>.47;
 const s=ss(0,.824,open),unfurl=ss(.188,1,open);
 r.show.set(show,0,.183+.43*open,0);
 r.aperture.w=0;
 for(const d of [-1,1]){
    const pulse=CALM?0:Math.sin(t*3.827-.05*d);
    const span=s*(1-.128*Math.max(0,d*bank));
    const flap=.171*pulse*span;
    j['arm'+d].rotation.set(-.021-.151*s,-d*lerp(1.227,.086,span),
       d*(.249+flap+.176*span)+.34*bank,'YXZ');
    j['wrist'+d].rotation.set(.086-.188*s,d*lerp(.184,-.077,unfurl),
       d*(lerp(-.344,.079,s)+flap*.493),'YXZ');
    for(let i=0;i<8;i++){
       const a=ss(.096+.039*i,.781+.031*i,open);
       const bend=CALM?0:Math.sin(t*3.827-.638-.197*i)*.077;
       const y=lerp(.069+.039*i,.162*i,a);
       const z=lerp(.086-.079*i,.172-.028*i+bend,a);
       j['quill'+d+'/'+i].rotation.set(-.226+.177*a,-d*y,d*z,'YXZ');
    }
    for(let i=0;i<6;i++){
       const y=lerp(.049+.041*i,.671+.171*i,unfurl);
       j['covert'+d+'/'+i].rotation.set(.077,-d*y,d*(.038-.062*i+.018*i*s),'YXZ');
    }
 }
 return r;
}
function crewDawnInk(fx,v,t,open){
 if(!v.dawn?.mesh.visible||open<.056)return;
 const {mesh,j}=v.dawn;
 mesh.updateWorldMatrix(true,true);
 const a=fx.add,p=crewV(),k=open*v.dawn.show.x;
 for(const d of [-1,1]){
    for(let i=0;i<8;i+=fx.level?1:2){
       p.set(d*(2.176-.937*i/7),.108,.285).applyMatrix4(j['quill'+d+'/'+i].matrixWorld);
       const shimmer=CALM?1:.679+.321*Math.cos(t*6.155-i*.736);
       const c=i%3===0?0xffce61:0x62fffa;
       a.card(p,.311,.311,c,k*.492*shimmer,1);
       a.card(p,.066,.138,c,k*.899*shimmer,1);
       if(!CALM&&fx.level){
          const h=(t*.769+i*.108+.39*d+1)%1;
          p.y-=h*h*.85;p.x+=.317*h*d;p.z+=.118*h;
          a.card(p,.049,.076,c,k*(1-h)*.728,1);
       }
    }
 }
}
