function crewAlbaLight(S,s){
 const C=CREW_ALBA_INK;
 S.gilt(.394).rod([0,0,0],[0,-2.435*s,0],.061*s,.071*s,C.cord,5);
 S.gilt(.822).hoop([0,-2.52*s,0],[0,0,1],.226*s,.05*s,crewGold,9,4);
 const ring=[[-4.457,.267],[-4.246,.39],[-4.06,.631],[-3.817,.724],[-3.227,.724],[-3.069,.547],[-2.925,.404],[-2.83,.135]];
 S.gilt(1.823).lathe(ring.map(([h,r])=>[h*s,r*s]),12,(i,k)=>k<3||k>5?crewGold:i%2?0xff7333:0xffc369);
 for(const i of [-4.48,-2.991]){
    S.gilt(.106).lathe([[i*s,.45*s],[(i+.145)*s,.41*s]],10,C.indigo);
 }
 S.gilt(.597).lathe([[-5.951*s,.216*s],[-4.831*s,.086*s],[-4.457*s,.14*s]],9,(i,k)=>k===2?crewFoil:i%2?C.lake:C.scarlet);
}
function crewAlbaPattern(g){
 const root=g.joint(null,'back'),keel=g.joint(root,'keel',0,0,0,crewAlbaChest);
 const n=CREW_ALBA_HALF;
 for(let i=0;i<2*n;i++){
    const d=i<n?-1:1,k=Math.max(Math.abs(i-n),Math.abs(i+1-n));
    const pane=g.joint(root,'skin'+i,0,0,0,S=>crewAlbaPanelArt(S,i));
    const a=CREW_ALBA_CUT[i],b=CREW_ALBA_CUT[i+1],w=b[0]-a[0];
    const count=k>8?1:2;
    if(k>1)for(let j=0;j<count;j++){
       const u=(j+.51)/count;
       const length=(3.6+6.93*Math.pow((k-1)/9,1.291))*(j?.907:1);
       const x=w*u,z=lerp(a[2],b[2],u)-.49;
       g.joint(pane,'feather'+i+'_'+j,x,-.161,z,S=>crewAlbaPlume(S,w/count*1.11,length,k,d));
    }
    if(k===3||k===6||k===8){
       const u=d<0?.786:.214;
       g.joint(pane,'wingLight'+i,w*u,-.112,lerp(a[1],b[1],u)+.381,S=>crewAlbaLight(S,k===3?.87:.617));
    }
 }
 let parent=keel;
 for(let i=0;i<CREW_ALBA_NECK.length;i++){
    parent=g.joint(parent,'throat'+i,0,i?0:-2.501,i?-CREW_ALBA_NECK[i-1]:-7.334,S=>crewAlbaThroat(S,i));
    if(i===1)for(const d of [-1,1]){
       g.joint(parent,'bell'+d,d*1.716,-.393,0,S=>crewAlbaLight(S,.758));
    }
 }
 const head=g.joint(parent,'crown',0,0,-CREW_ALBA_NECK.at(-1),crewAlbaFace);
 g.joint(head,'chin',0,0,0,S=>crewAlbaBeak(S,true));
 for(const d of [-1,1])g.joint(head,'glance'+d,1.697*d,.181,-1.034,crewAlbaEye);
}
function crewAlbaRig(){
 const r=crewTailor('Alba',crewAlbaPattern,0xff9641);
 crewAlbaWash(r);return r;
}
function crewAlbaPoseRig(r,p,t,gaze=0,call=0){
 const j=r.j,n=CREW_ALBA_HALF,beat=p.beat;
 r.mesh.visible=true;
 r.root.position.set(p.x,p.y,p.z);
 r.root.rotation.set(p.pitch,p.yaw,0,'YXZ');
 // The attachment of every figure is an orthonormal transform.
 // Use the exact stations from the physical model. No skin blending
 // across a walking crease, even when part of the wing is vertical.
 for(let i=0;i<n*2;i++){
    const a=p.row[i],b=p.row[i+1],k=Math.max(Math.abs(i-n),Math.abs(i+1-n));
    const fold=Math.atan2(b.h-a.h,b.u-a.u);
    const bone=j['skin'+i];
    bone.position.set(a.u,a.h,0);bone.rotation.z=fold;
    const d=i<n?-1:1;
    if(k>1)for(let m=0;m<2;m++){
       const tip=j['feather'+i+'_'+m];if(!tip)continue;
       const bend=.713*Math.sin(beat-k*.36-.216*m);
       tip.rotation.set(.21+.217*bend+.093*Math.sin(beat*2-i*.173+m),
          d*(.013*k+.068*bend+.012*m),-.476*fold,'ZXY');
    }
    const light=j['wingLight'+i];
    if(light)light.rotation.set(-.586+.134*Math.sin(beat-k*.34),d*.09,-fold+.202*Math.cos(beat-1.81*k),'ZXY');
 }
 j.keel.rotation.z=(j['skin'+(n-1)].rotation.z+j['skin'+n].rotation.z)*.5;
 let tilt=0,turn=0;
 for(let i=0;i<5;i++){
    const bend=[.308,.435,-.013,-.414,-.281][i]+(.024+.014*i)*Math.sin(beat*.5-.33*i)
       +.039*Math.sin(beat-.82*i)+call*[.23,.17,-.058,-.154,.036][i];
    const yaw=.067*Math.sin(.382*t-.246*i+.16)+gaze*[.28,.35,.29,.23,.14][i];
    tilt+=bend;turn+=yaw;
    j['throat'+i].rotation.set(bend,yaw,.024*Math.sin(.286*t+.2*i),'YXZ');
    if(i===1)for(const d of [-1,1])j['bell'+d].rotation.set(-.776-tilt+.081*Math.cos(beat),0,.216*d+.1*Math.sin(beat*.5));
 }
 const lift=-tilt-.027+.037*Math.cos(beat+.092)+.196*call;
 j.crown.rotation.set(lift,.09*Math.sin(.69*t)-.177*turn+.641*gaze,.047*Math.sin(t*.48)+.193*gaze,'YXZ');
 j.chin.rotation.x=-.017-.124*call-.009*Math.sin(beat*.5);
 for(const d of [-1,1]){
    const eye=j['glance'+d];
    eye.rotation.set(0,-d*1.019,.074*d,'YXZ');
    const blink=ss(.976,.999,Math.cos(1.338*t+.74*Math.sin(.53*t)));
    eye.scale.y=1-.935*blink;
 }
 r.show.set(1,0,.906+.143*call,0);
}
function crewAlbaShow(v,q){
 if(!q.alba){
    if(v.alba)v.alba.mesh.visible=false;
    if(v.kinCrane)v.kinCrane.mesh.visible=false;
    return;
 }
 if(!v.alba){v.alba=crewAlbaRig();v.sc.add(v.alba.mesh);}
 const w=q.alba;
 if(!v.kinCrane)v.kinCrane=crewAlbaKin(v);
 crewAlbaKinStep(v.kinCrane,w,crewLead(q));
 crewAlbaShades(v.alba,q);
 crewAlbaPoseRig(v.alba,w.pose,w.t*CREW_DT,w.gaze||0,w.call||0);
}
