/* The seal in the book, on the compass and on Tuck's bag all come
   from the same die. The bag reads the route and the six original
   letter flags. Clearing or loading an adventure needs no extra data. */
function pocketList(letters,found,delivered,focus){
 let mask=0,front=-1;
 for(const id of found){
    if(delivered.includes(id))continue;
    const i=letters.findIndex(m=>m.id===id);
    if(i<0)continue;
    mask|=1<<i;
    if(front<0||letters[front].id!==focus)front=i;
 }
 return front<0?null:{front,mask,rest:mask&~(1<<front)};
}
function pocketBand(rest){
 const s=new Sheet(false).at(0,0,0);
 // Two loops around the flap. Rivet the other addresses along the hem.
 for(let d of [-1,1]){
    s.at(.144*d,.021,.183,0,0,-.081*d);
    s.box(0,0,0,.036,.231,.037,0x71312a,0xc37839);
    s.box(0,.008,.013,.027,.224,.012,0x993a26,0xfcb250);
    for(let y of [-.086,.097]){
       s.at(d*(.144+.081*y),.021+y,.199,0,Math.PI/2);
       s.ring(8,.011,0,.009,.007,0xfda94e).disc(8,.009,.007,0xffe789);
    }
 }
 if(rest){
    const n=MAIL.reduce((sum,m,i)=>sum+((rest>>i)&1),0);
    s.at(0,-.099,.148).box(0,0,0,.294,.049,.033,0x6f2e23,0xfbd881);
    let x=-(n-1)*.0271;
    for(let i=0;i<MAIL.length;i++){
       if(!(rest>>i&1))continue;
       const m=MAIL[i];
       s.at(x,-.099,.173,0,Math.PI/2);
       s.ring(12,.026,0,.025,.006,0xffb84f).disc(12,.026,.006,0xffde7e)
        .disc(12,.022,.008,m.color);
       stampWax(s,m.seal,.016,.009,0xffed98);
       x+=.0542;
    }
 }
 return s;
}
let saddleMail=null,loosePage=null;
function pocketLift(L){
 if(!canUseGifts()||mode!=='play'||CALM||isHeronZone())return;
 const i=MAIL.findIndex(m=>m.id===L.id);
 if(i<0)return;
 loosePage={i,start:clock,p:new THREE.Vector3(L.x,L.y,L.z),spin:liveT*.8+i,draft:(liveT*4.185+i*2.417)%TAU};
}
function pocketView(art){
 const letter=new THREE.Mesh(art.geometry,art.mat),clip=new THREE.Group();
 const band=model(pocketBand(0),{crease:.37},clip);
 band.castShadow=false;
 scene.add(letter);
 const glow=gleam(0xffab3a,1.24,.72,letter);
 glow.position.set(0,0,-.061);
 return {clip,band,letter,glow,rest:0,
    end:new THREE.Vector3(),reach:new THREE.Vector3(),unit:new THREE.Vector3(),turn:new THREE.Quaternion()};
}
const pocketEnd=1.126;
function pocketFold(v,art,pass,t){
 const m=v.letter,p=v.clip;
 const f=ss(0,.383,t),g=ss(.511,pocketEnd,t),u=ss(.004,.57,t);
 const surge=ss(.08,.318,t)*ss(.771,.454,t),tilt=.141*Math.sin(t*5);
 const bag=v.end.set(.006,.017,.172);
 p.localToWorld(bag);
 const scale=bag.distanceTo(camera.position),h=clamp(scale*.462,.413,3.641);
 const half=h*Math.tan(camera.fov*DEG*.5);
 const left=Math.min(1,camera.aspect);
 const headroom=ss(512,842,innerHeight);
 const high=lerp(-.181+.259*headroom,.081,ss(.58,1.41,camera.aspect));
 const anchor=v.reach.set(-half*Math.min(.542*left,.379),half*(high+.153*u),-h);
 camera.localToWorld(anchor);
 const turn=p.getWorldQuaternion(v.turn);
 // Bring it up beside the shoulder. The crest faces the player for
 // one beat, then the corners slip under the leather loops.
 m.position.copy(pass.p).lerp(anchor,f).lerp(bag,g);
 m.quaternion.setFromAxisAngle(v.end.set(0,1,0),pass.spin)
    .slerp(camera.quaternion,f).slerp(turn,g);
 m.rotateZ((.106+.39*(1-u)+tilt)*f*(1-g));
 m.rotateY((1-g)*f*.163);
 const size=lerp(1,half*.585*left,f);
 m.scale.setScalar(size).lerp(p.getWorldScale(v.unit).multiplyScalar(.412),g);
 art.fire.value=.204+surge*.697;
 v.glow.visible=t>.081&&t<1;
 v.glow.material.opacity=.208+surge*.454;
}
function pocketDraw(){
 const available=canUseGifts()&&(mode==='play'||mode==='pause'||mode==='photo')&&
    TK.root.visible&&!wingGlass.active&&!isHeronZone()&&!passage;
 const list=available&&STAT.found.length>STAT.delivered.length&&pocketList(MAIL,STAT.found,STAT.delivered,trip.focus);
 if(!list){
    loosePage=null;
    if(saddleMail)saddleMail.letter.visible=saddleMail.clip.visible=false;
    return;
 }
 const i=list.front,art=closeEnvelope(i);
 const v=saddleMail||(saddleMail=pocketView(art)),m=v.letter;
 const root=hillRig?.worn?hillRig.j.pack:TK.j.bag;
 if(v.clip.parent!==root)root.add(v.clip);
 if(v.rest!==list.rest){
    v.band.geometry.dispose();v.band.geometry=sheetGeo(pocketBand(list.rest));v.rest=list.rest;
 }
 v.clip.visible=m.visible=true;
 m.geometry=art.geometry;m.material=art.mat;
 const age=loosePage?clock-loosePage.start:-1;
 if(CALM||loosePage?.i!==i||age<0||age>=pocketEnd)loosePage=null;
 if(loosePage){
    if(m.parent!==scene)scene.add(m);
    art.clock.value=(loosePage.draft+age*4.185)*ss(pocketEnd,.536,age);
    pocketFold(v,art,loosePage,age);
 }else{
    if(m.parent!==v.clip)v.clip.add(m);
    v.glow.visible=false;
    m.position.set(.006,.017,.172);m.quaternion.identity();m.scale.setScalar(.412);
    art.clock.value=0;art.fire.value=.204;
 }
}
