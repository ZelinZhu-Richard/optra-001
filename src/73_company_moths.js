/* Moths grown out of discarded stamps. Each quartet of numbers
   describes a fold, from hinge to tip: span, lift, leading edge,
   trailing edge. Separate fore and hind spars can fold like books. */
const CREW_MOTH_FOLDS={
 pin:{
    ink:0x2a122e,stamp:0xd60938,wash:0xff4d33,glaze:0xffefbc,beat:12.428,
    fore:[[0,0,-.42,.81],[1,.09,-.97,1.12],[2.32,.31,-1.69,.913],[3.51,.511,-2.18,-.118],[4.729,.79,-2.61,-2.539]],
    hind:[[0,0,-.5,.679],[1,-.05,-.11,1.228],[2.39,-.27,.023,1.674],[3.529,-.14,-.802,.666],[3.87,.043,-1.131,-1.121]]
 },
 clip:{
    ink:0x351231,stamp:0xc71042,wash:0xff7d15,glaze:0xffff6d,beat:7.613,
    fore:[[0,0,-.49,1.071],[1,.23,-1.281,1.012],[1.931,.741,-2.521,.194],[3.186,1.263,-3.012,.558],[3.816,1.117,-2.772,-.564],[4.447,.99,-3.392,-3.254]],
    hind:[[0,0,-.662,.842],[1,.114,-.392,2.674],[1.749,.249,.11,3.337],[2.753,.481,-.624,2.47],[3.461,.711,-.591,1.28],[4.228,.94,-1.37,1.119],[4.743,1.503,-2.342,-2.317]]
 },
 mill:{
    ink:0x1b1358,stamp:0x7627bc,wash:0xdb6efa,glaze:0x63ffec,beat:8.47,
    fore:[[0,0,-.42,.79],[1.078,.191,-1.641,1.08],[2.56,.47,-2.665,1.303],[3.739,.711,-2.939,.851],[4.561,.882,-2.451,.412],[4.898,.644,-1.631,-.912]],
    hind:[[0,0,-.69,.34],[1.1,-.09,-.595,2.41],[2.16,-.177,-.337,3.488],[3.07,-.134,-.525,3.149],[3.876,.213,-.233,1.652],[4.217,.524,-.178,.462]]
 },
 lamp:{
    ink:0x501736,stamp:0xee3521,wash:0xff9640,glaze:0xffffb6,beat:6.226,
    fore:[[0,0,-.59,.84],[1.681,.862,-1.231,1.11],[2.617,1.053,-1.612,.623],[3.672,.76,-1.8,1.084],[4.411,-.31,-1.683,.426],[4.97,-1.286,-1.476,-1.156]],
    hind:[[0,0,-.5,.793],[1.2,.451,-.19,1.647],[2.372,.374,-.417,1.515],[3.526,-.67,-.307,1.384],[3.987,-1.47,-.19,.12]]
 },
 tailor:{
    ink:0x131637,stamp:0x334373,wash:0x7fabda,glaze:0xff3962,beat:6.723,
    fore:[[0,0,-.842,.721],[.894,.527,-1.81,1.033],[1.835,.981,-2.705,1.193],[2.985,1.385,-3.182,.712],[3.924,1.241,-3.263,1.484],[4.299,.941,-2.914,-.527],[5.276,.683,-3.82,-3.755]],
    hind:[[0,0,-.553,1.54],[1.06,.052,-.553,2.79],[1.832,-.222,-.475,2.418],[2.114,-.248,-.411,3.172],[2.385,-.326,-.478,4.73],[2.846,-.51,-.427,2.047],[3.481,-.342,-.39,.807],[3.891,-.173,-.348,1.43]]
 }
};
function crewPostageWing(S,p,d,front){
 const folds=front?p.fore:p.hind,edge=[],seam=[];
 const t=[0,.074,.234,.305,.537,.803,.912,1];
 let last;
 for(let i=0;i<folds.length;i++){
    const [x,y,l,r]=folds[i],arch=x===0?0:.138*(r-l)/3;
    const band=t.map((u,k)=>[d*x,y+Math.sin(Math.PI*u)*arch,lerp(l,r,u)]);
    edge.push(band[0]);seam.push(band[4]);
    if(i){
       const light=i===folds.length-1,pale=front&&i===2;
       const print=[p.ink,light?p.ink:p.stamp,light?p.glaze:crewGold,pale?p.wash:p.stamp,
          light?p.stamp:p.ink,i%2?crewOld:p.glaze,p.ink];
       for(let j=0;j<7;j++){
          const col=print[j];
          S.satin(.257).gilt(col===p.glaze?1.624:0);
          S.tri(last[j],band[j],band[j+1],col);
          S.tri(last[j],band[j+1],last[j+1],j===4?p.wash:col);
       }
       S.reset();
       if(i<folds.length-1)S.line([band[0],band[4],band[7]],[.025,.032,.019],p.ink,4);
    }
    last=band;
 }
 S.line(edge,edge.map((_,i)=>.113*(1-i/edge.length)+.012),p.ink);
 S.line(seam,.028,crewGold,4);
 if(front){
    const [x,y,l,r]=folds[2],z=lerp(l,r,.451),span=Math.min(.61,(r-l)*.166);
    S.jewel(x*d,y+.083,z,span,.191,span*1.142,p.ink,8,4);
    S.hoop([x*d,y+.134,z],[0,1,0],span*.768,.066,crewGold,10,4);
    S.gilt(1.996).jewel(x*d,y+.099,z,span*.389,.26,span*.58,p.glaze,8,4);
    S.reset();
 }
}
function crewPostageHull(S,p,kind){
 const lamp=kind==='lamp',book=kind==='tailor';
 const scale=lamp?1.17:book?.927:.773;
 // Enamel cases, a wax abdomen and the long stems of two quills.
 S.gilt(.54).jewel(0,0,.246,scale,scale*.881,1.543,p.ink,10,6);
 for(const d of [-1,1]){
    const x=d*scale;
    S.jewel(x*.67,.053,-.152,scale*.462,.432,.934,p.stamp);
    S.rod([x*.631,.337,.525],[x*1.28,.664,1.327],.292,0,crewGold);
    S.line([[d*.267,.31,-.974],[x,.836,-1.697],[d*1.694,1.191,-2.123]],[.129,.074,.014],crewGold);
    S.jewel(x*1.719,1.112,-2.061,.118,.147,.281,p.wash,6,3);
    if(book){
       S.rod([x*.561,.266,-.716],[x*.923,1.817,-2.284],.276,0,p.glaze);
       S.rod([x*.771,-.311,-.617],[x*.884,-.636,-2.847],.188,0,crewFoil);
    }
 }
 S.reset();
 S.jewel(0,.047,-1.006,.753,.73,.643,p.ink);
 S.hoop([0,.04,-1.389],[0,0,1],.511,.079,crewGold,10,4);
 S.gilt(2.367).jewel(0,.043,-1.497,.459,.436,.317,p.glaze,8,4);
 S.gilt(.1).jewel(0,.062,-1.779,.156,.311,.09,p.ink);
 S.reset();
 if(kind==='clip'){
    // The toothed case, fork and red bobbin of a book thief.
    S.rod([-.836,-.847,.1],[.836,-.847,.1],.674,.674,crewGold,12);
    S.rod([-.694,-.847,.1],[.694,-.847,.1],.713,.713,p.stamp,12);
    for(const d of [-1,1]){
       S.hoop([d*.757,-.847,.1],[1,0,0],.711,.128,p.ink);
       S.line([[d*.677,-.51,-.12],[d*1.441,-1.34,.042],[d*1.017,-2.47,-.161],[d*.379,-2.814,-.561],[d*.639,-2.278,-.646]],
          [.286,.246,.226,.193,0],crewGold);
       S.gilt(1.69).jewel(d*.831,-.841,.092,.16,.412,.411,p.glaze);
       S.reset();
    }
 }
 if(lamp){
    // Visible through the cage from every angle.
    const rows=[[-2.681,.336,.312,0,.139,p.ink],[-2.412,.731,.737,0,.17,crewGold],
       [-2.207,1.033,1.08,0,.164],[-1.376,1.391,1.431,0,.154],
       [-.61,1.133,1.127,0,.144,crewGold],[-.354,.884,.973,0,.144,p.ink]];
    S.gilt(1.591).lathe(rows,12,i=>i%2?p.wash:p.glaze,0,.109);
    S.reset();
    for(let k=0;k<6;k++){
       const u=k*TAU/6;
       S.line(rows.map(([y,x,w,h,z])=>[Math.sin(u)*x,y,z-Math.cos(u)*w]),.087,p.ink,5);
    }
    S.hoop([0,-1.38,.154],[0,1,0],1.397,.082,crewGold,12,4);
    S.rod([0,-2.547,.159],[0,-3.766,.158],.332,0,p.stamp,8);
 }else{
    for(let i=0;i<4;i++){
       const width=(book?.732:.598)-.074*i;
       S.gilt(.28).jewel(0,-i*.052,1.06+i*.453,width,width*.928,.607,i%2?p.ink:p.stamp,9,4);
       S.hoop([0,-i*.052,1.339+i*.453],[0,0,1],width*.831,.06,crewGold,10,4);
    }
    S.rod([0,-.162,2.614],[0,-.296,book?4.49:3.49],.336,0,crewGold);
 }
 S.gilt(1.92).jewel(0,.251,1.197,.539,.473,.848,p.glaze,8,4);
 S.reset();
}
function crewMothRig(kind){
 const p=CREW_MOTH_FOLDS[kind];
 return crewTailor('Postage / '+kind,g=>{
    g.joint(null,'body',0,0,0,S=>crewPostageHull(S,p,kind));
    for(const d of [-1,1]){
       g.joint('body','fore'+d,.503*d,.246,-.476,S=>crewPostageWing(S,p,d,true));
       g.joint('body','hind'+d,.514*d,.094,.546,S=>crewPostageWing(S,p,d,false));
    }
    g.joint('body','key',0,.693,.511,S=>{
       S.rod([0,-.212,0],[0,.674,0],.112,.112,crewOld);
       const L=kind==='mill'?.52:.296;
       for(const d of [-1,1])S.hoop([d*L,.665,0],[0,0,1],L,.081,crewGold,9,4);
    });
 },p.glaze);
}
function crewMothFlight(v,q){
 const list=v.moths||(v.moths=[]),time=q.t*CREW_DT;
 for(const o of q.plane.sky.foes){
    if(o.plate)continue;
    const fall=o.down?sat((q.t-o.down)/143):0;
    if(fall>=1)continue;
    let r=list.find(r=>!r.mesh.visible&&r.kind===o.kind);
    if(!r){
       r=crewMothRig(o.kind);list.push(r);r.kind=o.kind;
       v.sc.add(r.mesh);
    }
    const book=o.kind==='tailor',size=o.r*(book?.258:.237),p=CREW_MOTH_FOLDS[o.kind];
    const falter=Math.max(fall,ss(0,22,o.stun));
    const charge=o.warning?ss(o.aim,0,o.warning):0;
    const t=time*p.beat+o.id*2.613;
    const flap=(.371+.381*Math.sin(t)+.051*Math.sin(2*t))*(book?.749:1);
    r.mesh.visible=true;r.mesh.position.set(o.x,o.y-15*fall*fall,o.z);
    r.root.scale.setScalar(size*ss(-5,34,o.age)*(1-.704*fall**3));
    r.root.rotation.set(o.pitch-fall*fall*2.861,o.yaw+fall*2.318,o.bank+fall*6.45,'YXZ');
    for(const d of [-1,1]){
       const fold=lerp(flap,.064,charge)+falter*.885;
       r.j['fore'+d].rotation.set(-.084-.176*Math.cos(t),-d*(.06+.25*falter-.105*charge),d*fold,'ZYX');
       r.j['hind'+d].rotation.set(-.081-.17*Math.sin(t),-d*(.09+falter*.244),
          d*(.066+Math.sin(t-1.156)*.341+falter*.669),'ZYX');
    }
    r.j.key.rotation.y=1.313+o.id+time*3+charge*9;
    r.show.set(1-ss(.613,1,fall),sat(o.flash/12),.118+1.728*charge+.531*fall,0);
 }
}
