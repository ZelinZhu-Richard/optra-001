/* Keep the original house position, contact shadow, facing and sleeves for
   the classic coat. Bring out the workers in their best clothes up close. */
function postPerson(host){
 const k=MAIL.indexOf(host.m);
 const r=wickClerkRig(postCut(k)),width=[1.134,.99,1.043,.954,1.14,1][k];
 r.k=k;
 const h=host.person.scale.y;
 r.mesh.position.copy(host.person.position);
 r.mesh.scale.set(h*width,h,h*width);
 host.post.add(r.mesh);
 return r;
}
function postStand(r,t,motion,near,hello,pitch,turn,delivery,lit){
 const {j,k}=r,breath=Math.sin(2.236*t+3*k)*motion,tilt=.019*breath;
 const nod=near*motion*(.067+.039*Math.sin(1.71*t))*(1-hello);
 const lean=.058*delivery+.056*hello+.047*near;
 j.hip.position.set(0,.74+.007*breath-.048*delivery,0);
 j.hip.rotation.set(0,0,tilt);
 j.chest.position.copy(j.hip.position);
 j.chest.rotation.set(-lean+.013*breath,.053*near-.12*hello,tilt+.039*hello,'YXZ');
 j.neck.rotation.set(pitch+.082-nod+.078*lean,-.021+turn,-.037-.088*hello+.014*breath,'YXZ');
 j.head.rotation.set(tilt,tilt,tilt*.83);
 crewFacePose(r,t+.896*k,.031-.18*hello,delivery*.41+.154*near);
 j.mouth.scale.x+=.192*hello;
 j.bob.rotation.set(tilt*2,.049*breath,.034*breath+hello*Math.sin(t*5.17)*.036);
 j.cap.rotation.z=tilt*.773;
 for(const d of [-1,1]){
    const thigh=crewV(.097*d,0,0).applyQuaternion(j.hip.quaternion).add(j.hip.position);
    const boot=j['foot'+d];
    boot.position.set(d*.127,.093,.061*d);
    boot.rotation.set(0,-.21*d,0);
    const shin=thigh.distanceTo(boot.position)*.502;
    crewChain(j,d,false,thigh,boot.position,crewV(d*.131,0,-1),shin,shin,1,-d*.078);
    const hand=crewV(d*.293,.661+near*.084,-.083-near*.115);
    if(d===-1){
       hand.lerp(crewV(-.549+.031*Math.sin(t*5.314),1.419+.038*breath,-.221),hello);
    }else if(lit)hand.set(.391,.953+.161*near,-.304);
    else if(k===1||k===3)hand.lerp(crewV(.109,.936,-.226),.57*near);
    hand.lerp(crewV(.203*d,1.017,-.444),delivery);
    crewHillReach(r,d,hand,1,crewV(.219*d,-.712,.281),d*.198);
    const palm=j['hand'+d];
    palm.rotation.set(-2.83+near*.47+delivery*.68,d*.446,d*.223,'YXZ');
    if(d===-1&&hello>0){
       const salute=new THREE.Quaternion().setFromEuler(new THREE.Euler(
          -.326,.116+.144*breath,.026+.317*Math.cos(t*5.314),'YXZ'));
       palm.quaternion.slerp(salute,hello);
    }
 }
 r.show.set(1,0,.021+.092*delivery,0);
}
function postGreet(host,t){
 const {m,person}=host;
 const delivering=mode==='delivery'&&m===waking&&filmT<exchangeLength;
 const range=horiz(P,m);
 const visit=host.post.visible&&range<31&&canUseGifts()&&(mode==='play'||mode==='pause'||mode==='photo');
 const sent=visit&&m.id==='loft'&&STAT.done&&journal.wick?.sent;
 if(host.glass)host.glass.clip.visible=false;
 const close=!hillClassic&&host.post.visible&&(delivering||visit);
 person.visible=!close;
 if(host.actor)host.actor.mesh.visible=!!close;
 if(!close){
    if(sent)postLantern(host,sent,t);
    return;
 }
 const r=host.actor||(host.actor=postPerson(host));
 r.mesh.rotation.y=person.rotation.y+Math.PI;
 const near=ss(10,2,range),motion=CALM?0:1;
 const drive=delivering?ss(.186,1.264,filmT):0;
 const hello=motion*near*(completed(m.id)&&!delivering?1:0);
 const pitch=delivering?-.12-.084*drive:clamp(Math.atan2(P.y+1.425-m.y-person.position.y-1.381*person.scale.y,
    Math.max(1.1,range)),-.32,.427);
 const glance=delivering?.178*Math.sin(filmT*2.476):.048*near*Math.sin(t*1.79)*motion;
 postStand(r,CALM?4.32:t,motion,near,hello,pitch,glance,drive,!!sent);
 if(sent){r.j.hand1.rotation.set(-1.584,.093,-.161);postLantern(host,sent,t);}
}

/* Use the envelope found on this island. Its two side folds still move,
   so put the grips on the unbent lower edge of the middle panel. */
function postPaper(host,page,t,x,y,z){
 const m=host.m,id=LETTERS.findIndex(l=>l.id===m.id);
 showEnvelope(page,id,t,!hillClassic);
 page.scale.setScalar(hillClassic?1:.667);
 if(hillClassic)return;
 const s=host.person.scale.y;
 const u=ss(.277,1.193,t),air=Math.sin(u*Math.PI);
 const take=ss(.987,1.234,t),read=ss(1.2,1.663,t);
 const end=m.y+host.person.position.y;
 page.position.set(
    lerp(x+.311,m.x+1.62-s*(.377-.016*read),u),
    lerp(y+1.083+.092*ss(0,.261,t),end+(1.064+.023*read-.069*take)*s,u)+.48*air,
    lerp(z-.234,m.z+(.288-.016*read)*s,u)+.067*air);
 page.rotation.set(-.137+.313*air-.233*read,.477+.348*u+.285*take+.565*read,-.12+.228*u+.361*air-.197*take,'YXZ');
 closeEnvelope(id).fire.value=.26+.612*air+.427*Math.sin(Math.PI*take);
}
function postGrip(r,page,receiving,weight){
 if(weight<=0)return;
 for(const d of [-1,1]){
    const sign=receiving?-d:d;
    const grip=page.localToWorld(crewV(sign*.118,receiving?-.258:-.207,.048*sign));
    const wrist=r.mesh.worldToLocal(grip);
    const palm=r.j['hand'+d],old=palm.quaternion.clone();
    crewHillReach(r,d,wrist,weight,crewV(.53*d,-.718,.189),d*.17);
    if(receiving)palm.rotation.set(-.662,.186*d,-.406*d,'YXZ');
    palm.quaternion.slerp(old,1-weight);
 }
}
function postExchange(){
 if(mode!=='delivery'||hillClassic||filmT>=exchangeLength)return;
 const i=MAIL.indexOf(waking),r=courierBoxes[i]?.actor;
 if(!r||!hillRig?.worn)return;
 const letter=handoffPage[i];
 postGrip(hillRig,letter,false,ss(.577,.315,filmT));
 postGrip(r,letter,true,ss(.818,1.163,filmT));
 const open=!CALM&&wishUnseal()&&wishStage?.root.visible;
 if(open){
    const lift=ss(1.128,1.637,filmT);
    r.j.neck.rotation.x+=.433*lift;
    r.j.mouth.scale.x+=.218*lift;
    hillRig.j.neck.rotation.x+=.166*lift;
 }
 crewHillGaze(hillRig,open?wishStage.crab.root.position:letter.position,1);
}

/* A second copy hangs on Tuck's bag. Putting that copy away never
   extinguishes the light the clerk took home, in either coat. */
function postLantern(host,sent,t){
 const r=host.actor;
 const b=host.glass||(host.glass=wickCase());
 if(!b.clip.parent){
    host.post.add(b.clip);b.clip.scale.setScalar(1.535);
 }
 if(b.key!==sent.names.join('/'))wickPrintCase(b,sent);
 const palm=hillClassic?host.arms[0]:r.j.hand1;
 const hook=hillClassic?crewV(0,-.457,0):crewV(0,.064,.007);
 if(hillClassic)palm.rotation.x-=1.425;
 b.clip.position.copy(host.post.worldToLocal(palm.localToWorld(hook)));
 b.clip.rotation.y=host.person.rotation.y;
 b.clip.visible=true;
 const a=CALM?0:Math.sin(t*2.438),l=CALM?0:Math.sin(t*1.212);
 b.hinge.rotation.set(-.118+.081*a,-.136+.247*l,.026-.056*a,'ZXY');
 b.light.position.copy(b.root.position).applyQuaternion(b.hinge.quaternion).add(b.hinge.position);
 b.light.material.opacity=.667+a*.069;
}
