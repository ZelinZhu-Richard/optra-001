/* The first feather is Vesper's, the second belongs to Palimpsest. Each
   activation is measured on the gift's own clock. A photo therefore sees
   the same pose from another side, and a rewind can follow the bird back. */
let giftParty=null;
function giftPassage(index,t,p,heading,side,aspect){
 const slim=1-ss(.413,1.45,aspect),dragon=index===2;
 const sign=dragon?-side:side;
 const lead=ss(0,.562,t),out=ss(.82,windSpan,t);
 const grow=ss(.066,.338,t)*ss(windSpan-.006,1.107,t);
 const fold=ss(.18,1.02,t);
 const across=sign*(1-.538*slim)*(4.89-.493*lead+3.107*out+.546*Math.cos(t*5.412));
 const height=3.081+.773*lead+.608*Math.sin(t*3.776)+6.13*out+(dragon?.434*lead:0);
 const along=2.014-.987*lead+3.6*fold+1.387*t+8.34*out;
 const s=Math.sin(heading),c=Math.cos(heading);
 return {x:p.x+c*across-s*along,y:p.y+height,z:p.z-s*across-c*along,
    yaw:heading+sign*((dragon?2.027:2.683)*(1-fold)+.263-.812*out),
    bank:sign*(-.526+.779*lead-.876*out),pitch:-.17+.242*fold+.687*out,
    size:(dragon?.591:.58)*(1-.432*slim)*grow,lead,out,sign,grow};
}
function giftTrace(v,r,point,n,t,ink){
 const stroke=v.stroke[n]||(v.stroke[n]=[]);
 if(stroke.length&&(stroke[0].t>t||stroke[0].id!==r||t-stroke[0].t>.1||
    stroke[0].p.distanceTo(point)>7))stroke.length=0;
 if(!stroke.length||t-stroke[0].t>.0069)stroke.unshift({t,p:point,id:r});
 if(stroke.length>41)stroke.pop();
 const w=ss(.099,.341,t)*ss(windSpan-.011,1.149,t);
 let p=point,k=w;
 for(const a of stroke){
    const u=(t-a.t)/.337;if(u>=1)break;
    const alpha=ss(.98,.072,u)*w;
    wickStitch(v,p,a.p,.076*k,.076*alpha,ink[1],k*.67,alpha*.67);
    wickStitch(v,p,a.p,.034*k,.034*alpha,ink[2],k,alpha);
    wickStitch(v,p,a.p,.014*k,.014*alpha,ink[3],k,alpha);
    p=a.p;k=alpha;
 }
 if(w>0)v.shine.dot(point.x,point.y,point.z,1.76,ink[2],.831*w);
}
function giftVisitor(v,index,age){
 if(!v.allies[index]){
    const actor=index===2?makeWyrm():makeHawk(true);
    actor.shadow.visible=false;
    v.root.add(actor.root);v.allies[index]=actor;
    actor.root.traverse(o=>{
       if(!o.isMesh)return;
       o.castShadow=o.receiveShadow=false;
       if(o.material.emissive)o.material.emissive.setHex(index===2?0x0a403e:0x422133);
    });
 }
 const a=v.allies[index],dragon=index===2;
 const ink=dragon?edgePearl:edgeGold;
 const side=journal.wick?.fall?.side||-1,t=age;
 const k=giftPassage(index,t,P,IN.cam,side,camera.aspect);
 const {x,y,z,grow,out,lead}=k;
 a.root.visible=k.size>.001;
 if(!a.root.visible)return;
 a.root.position.set(x,Math.max(y,groundAt(x,z)+.814),z);
 a.root.scale.setScalar(k.size);
 a.root.rotation.set(k.pitch,k.yaw,k.bank,'YXZ');
 a.move({b:{move:dragon?'flight':'stoop',step:0,phase:0}},t*(dragon?2.271:1.734),{
    wind:.47*(1-lead),attack:.347*lead*(1-out),breakdown:0,charge:0,phase:0,release:0,intro:0,progress:lead});
 a.body.position.y-=dragon?2.363:2.09;
 if(dragon){
    for(let j=0;j<2;j++){
       const p=a.body.localToWorld(crewV(j?1.32:-1.32,.644,-1.33));
       giftTrace(v,index,p,j,t,ink);
    }
 }else for(const {wing,d} of a.feathers){
    const tip=wing.localToWorld(crewV(d*3.554,.116,1.011));
    giftTrace(v,index,tip,+(d>0),t,ink);
 }
 const heart=a.body.localToWorld(crewV(0,.112,.362));
 v.shine.dot(heart.x,heart.y,heart.z,6.732*k.size,ink[2],.647*grow);
 // Fragments of the stamp rush past the shoulders as the gift unfolds.
 for(let i=0;i<32;i++){
    const f=(t*1.711+hash2(i,97))%1,rot=17.462*i+t*5.684;
    const u=ss(.011,.117,f)*ss(.949,.436,f)*grow;
    const p=a.body.localToWorld(crewV((dragon?1.37:3.411)*Math.sin(rot)+.87*f,1.36*Math.cos(rot),1+f*10));
    const q=(.061+.122*hash2(i,93))*u;
    v.lines.star(p.x,p.y,p.z,q*.264,q,i%2?ink[2]:ink[3],u,rot,2);
 }
}
function giftWax(v,cut){
 const age=cut.age-quillImpact;
 if(!cut.to||age<0)return;
 const {x,y,z}=cut.to;
 const u=age/(quillSpan-quillImpact);
 if(!v.wax)v.wax=flatModel(giftFold(1),v.root);
 const k=ss(0,.238,u)*ss(.991,.498,u);
 v.wax.visible=k>.001;
 v.wax.position.set(x,y+.09+u*.691,z);
 v.wax.lookAt(camera.position);
 v.wax.rotateZ(-.261+.788*u);
 v.wax.scale.setScalar(k*.562);
 edgeBlow(v,x,y,z,age*1.672,.627,edgeRose,-.728,true);
}
function giftReturn(live,cut){
 const on=live&&!CALM&&!passage&&!trip.noon&&!isHeronZone()&&!wingGlass.active;
 const soaring=on&&P.state==='glide'&&trip.tailwind>.012&&hasGift('kite');
 const ink=on&&cut?.to&&cut.age>=quillImpact;
 if(!soaring&&!ink){
    if(giftParty)giftParty.root.visible=false;
    return;
 }
 if(!giftParty){
    const root=branch(scene);
    giftParty={root,allies:[],stroke:[],lines:chaseInk(root,6,528),shine:chaseGlows(root,7,88)};
 }
 const v=giftParty;
 v.root.visible=true;
 for(const a of v.allies)if(a)a.root.visible=false;
 if(v.wax)v.wax.visible=false;
 v.lines.clear();v.shine.clear();
 if(soaring)giftVisitor(v,trip.spent>1&&hasGift('wyrm')?2:0,windSpan-trip.tailwind);
 if(ink)giftWax(v,cut);
 v.lines.finish();v.shine.finish();
}
