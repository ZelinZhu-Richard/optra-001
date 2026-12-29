/* Fishing for the Star. The letter has already been collected by
   the crossing tick. These render-only parts can be put away at any
   time, including on load, without granting a second delivery. */
let saffronLetter=null;
function saffronReel(l){
 saffronLetter={book:journal,at:clock,x:l.x,y:l.y,z:l.z,reading:noteT>0};
 if(noteT>0){
    // The collection and the save are immediate. Wait to unseal
    // the letter on screen until the two carp reach the glider.
    noteT+=.941;$('note').classList.remove('on');
 }
}
function saffronReelTime(){
 const a=saffronLetter;
 if(!a||a.book!==journal||clock<a.at||clock>a.at+1.231||!STAT.found.includes('parcel'))return -1;
 return clock-a.at;
}
function saffronOpen(){
 const a=saffronLetter;
 if(!a)return;
 if(a.book!==journal||clock<a.at||!STAT.found.includes('parcel')){
    saffronLetter=null;
    return;
 }
 // A long draw or a pause can miss the very end of the reel.
 if(a.reading&&clock>=a.at+.941){
    a.reading=false;
    if(noteT>0&&inBag('parcel'))$('note').classList.add('on');
 }
 if(clock>a.at+1.231)saffronLetter=null;
}
function saffronSeal(parent){
 const s=new Sheet(false);
 s.box(0,0,0,1.242,.819,.092,0xffedbc,0xffcb6b);
 for(const d of [-1,1]){
    const p=(x,y,r)=>[x,y,d*r];
    s.tri(p(-.621,.409,.051),p(.621,.409,.051),p(0,-.188,.13),0xe5692a);
    s.tri(p(-.584,.409,.055),p(.584,.409,.055),p(0,-.135,.131),0xfff8c5);
    for(let i=0;i<16;i++){
       const at=(k,r,b)=>p(Math.sin(k*TAU/16)*r,Math.cos(k*TAU/16)*r-.071,b);
       s.tri(p(0,-.071,.162),at(i,.228,.15),at(i+1,.228,.15),i%2?0xbd1016:0xf03914);
       s.tri(p(0,-.071,.171),at(i,i%2?.073:.196,.171),at(i+1,i%2?.196:.073,.171),0xffdf5c);
    }
 }
 const letter=flatModel(s,parent);
 letter.visible=false;
 return letter;
}
function saffronCord(note,age,swim,ink,glow){
 const a=TK.j.eR.localToWorld(crewV(.047,-.268,-.022)),b=saffronLetter;
 const dx=b.x-a.x,dz=b.z-a.z,d=Math.max(.2,Math.hypot(dx,dz));
 const head=ss(0,.169,age)*(1-ss(.22,1.037,age));
 const back=ss(.135,.554,age);
 function point(u,o){
    const wave=Math.sin(Math.PI*u);
    const bow=(.412+back*1.51)*wave;
    o.x=lerp(a.x,b.x,u)-dz/d*bow;
    o.y=lerp(a.y,b.y,u)+(.838+2.628*back)*wave;
    o.z=lerp(a.z,b.z,u)+dx/d*bow;
 }
 const end={},prev={},edge={};point(head,end);
 const size=ss(.144,.25,age)*ss(1.041,.843,age);
 note.visible=size>.001;
 if(note.visible){
    note.position.copy(end);note.scale.setScalar(size*(1+head*.86));
    note.lookAt(camera.position);
    note.rotateZ(.32*Math.sin(6*age)+ss(.192,.815,age)*TAU);
    note.rotateY(Math.sin(age*11.6)*.654);
 }
 if(head>.009){
    point(0,prev);
    for(let j=1;j<=22;j++){
       point(head*j/22,edge);
       ink.line(prev.x,prev.y,prev.z,edge.x,edge.y,edge.z,.068,.064,0xfa4319,.99);
       ink.line(prev.x,prev.y,prev.z,edge.x,edge.y,edge.z,.031,.036,0xfffb90,.97);
       Object.assign(prev,edge);
    }
    const inward=age>.184;
    for(const side of [-1,1]){
       const k=inward?1-head:head;
       swim((u,o)=>{
          point(inward?1-u:u,o);
          const reach=side*(.46+1.11*Math.sin(Math.PI*u));
          o.x+=reach*dz/d;o.z-=reach*dx/d;
          o.y+=.63*side*Math.sin(u*7.56);
       },k,.844*ss(.004,.068,age)*ss(1.03,.796,age),side,.491,.146);
    }
 }
 const hit=ss(.116,.187,age)*ss(.529,.214,age);
 glow.dot(end.x,end.y,end.z,5.69+hit*7,0xff9d0d,(.442+hit*.547)*ss(1.073,.862,age));
 const burst=ss(.831,1.017,age)*ss(1.221,1.022,age);
 glow.dot(a.x,a.y,a.z,4.8,0xffcf34,burst);
}

// Four strokes around the real moving parcel. Turn them edge-on
// as soon as the binding or the kite takes the cast away.
function saffronWink(l,ink,glow){
 const r=crewV(1,0,0).applyQuaternion(camera.quaternion);
 const u=crewV(0,1,0).applyQuaternion(camera.quaternion);
 const d=camera.position.distanceTo(l);
 const ring=.779+d*.026+.133*Math.cos(clock*6);
 const pin=(i,o)=>{
    const a=i*TAU/48+clock*.686,c=ring*Math.cos(a),s=ring*Math.sin(a);
    o.set(l.x,l.y,l.z).addScaledVector(r,c).addScaledVector(u,s);
 };
 const a=crewV(0,0,0),b=crewV(0,0,0);
 for(let j=0;j<48;j++){
    const i=j%12;
    if(i<2)continue;
    pin(j,a);pin(j+1,b);
    ink.line(a.x,a.y,a.z,b.x,b.y,b.z,ring*.004*i,ring*.004*(i+1),i<7?0xffb521:0xfff3b0,.964);
 }
 glow.dot(l.x,l.y,l.z,ring*4.46,0xff9d10,.574);
}

// Show the bend through the arch on foot. The arc follows the
// floor at every sample, including the last step onto the porch.
function saffronGuide(target,p,swim,t){
 const x=target.x-p.x,z=target.z-p.z,d=Math.hypot(x,z);
 if(d<1.61)return;
 const step=Math.min(9.43,d-.62),dx=x/d,dz=z/d;
 for(let i=0;i<5;i++){
    const v=lineWrap(t*.51-i*.149,1);
    const size=ss(0,.155,v)*ss(1,.714,v)*ss(1.61,4.46,d);
    swim((u,o)=>{
       const h=.89+(step-.89)*u;
       const side=.48*Math.sin(t*4.56+u*4.3-i*2.345);
       o.x=p.x+h*dx+side*dz;o.z=p.z+h*dz-side*dx;
       o.y=groundAt(o.x,o.z)+1.14+.45*Math.sin(4.29*u+i*2.41);
    },v,.424*size,i*.617,.336,.106);
 }
}
