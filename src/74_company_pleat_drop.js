/* A parcel on the end of the crane. The game clock stops here.
   All the offsets for the shot belong to the rig and its painted
   rigging. No collision body ever travels through the roof. */
function crewGarnetDrop(f){
 const age=f.age,land=age-151;
 const fall=1-sat((age-39)/112)**2;
 const kick=ss(0,21,land)*ss(58,21,land);
 const shake=ss(0,11,land)*ss(88,13,land);
 return {height:fall*9.447+.419*kick,wobble:Math.sin(age*.023)*fall,
    flare:ss(176,224,age)*ss(287,238,age),shake,land};
}
function crewWharfFilmPose(v,q,m){
 const f=m.film,age=f.age;
 const r=v.foes.get(f.boss);
 if(!r)return;
 const b=q.field.pleat.wards[1],o=f.boss;
 const {height,wobble,flare,shake}=crewGarnetDrop(f);
 const yaw=Math.atan2(b.dx*f.dir,b.dz*f.dir);
 const p=crewPleatPoint(b,f.r,.8*wobble,height);
 const now=q.clock*CREW_DT+age/120;
 const beat=crewEnemyBeat(o,now);
 const hit=ss(225,238,age)*ss(281,248,age);
 Object.assign(beat,{wind:.932*flare*(1-hit),hit,slump:shake*.651,rage:flare});
 crewGarnetPose(r,o,beat);
 r.mesh.position.copy(p);
 r.j.root.rotation.set(.071*wobble,yaw+angDiff(o.yaw,yaw)*ss(229,f.span,age),-.241*wobble);
 r.show.set(1,.326*shake,.117+.737*flare,0);
 for(const person of [...v.heroes,...v.reserve])if(person)person.mesh.visible=false;
 if(v.sails)for(const r of v.sails)if(r)r.mesh.visible=false;
}
function crewWharfFilmView(v,q,m,aspect,calm){
 const f=m.film,age=f.age,b=q.field.pleat.wards[1],e=v.eye;
 const k=ss(0,152,age),l=ss(146,316,age),small=ss(1.271,.563,aspect);
 const {height,wobble,flare,shake,land}=crewGarnetDrop(f);
 const still=calm||q.book.cinema===false;
 const drift=still?0:1;
 const d=(7.693+5.623*small)*(1+drift*(.372*(1-k)-.169*l+.064*shake));
 const swing=drift*(-.31+.696*k-.551*l);
 const u=.144*drift*shake*Math.sin(1.946*land);
 const focus=crewVec(crewPleatPoint(b,f.r-f.dir*.951,.73*wobble,height+1.114-.286*small+u));
 const eye=crewVec(crewPleatPoint(b,f.r-f.dir*(d*Math.cos(swing)+.617),d*Math.sin(swing),
    1.18+height*(still?1:.523)+.793*small+drift*(.313*k-.541*l+flare*.067)));
 crewViewTrim(q,focus,eye);
 crewViewSet(v,focus,eye,aspect,45.36+small*7.17+shake*drift*3.71);
 if(!still){
    v.cam.rotateZ(.057*wobble-.041*flare);
    v.cam.updateMatrixWorld();
 }
 e.start=true;e.cut=1;e.converge=focus.distanceTo(eye);
 v.stone.userData.u.sight.value.w=0;
 return true;
}

function crewWharfFilmGlow(fx,v,q,m){
 const f=m.film,b=q.field.pleat.wards[1];
 const {add,paint}=fx;
 const {height,wobble,land}=crewGarnetDrop(f);
 const spot=crewVec(crewPleatPoint(b,f.r,.8*wobble,height));
 const t=f.age/120,k=ss(213,152,f.age);
 crewWharfRails(fx,b,t,m);
 if(k>0){
    for(const d of [-1,1]){
       const attach=crewVec(crewPleatPoint(b,f.r+.167,.8*wobble+d*.876,height+1.756+11.526*(1-k)));
       const top=crewVec(crewPleatPoint(b,f.r+.367,1.956*d,33));
       let last=attach;
       for(let j=1;j<=19;j++){
          const u=(j/19)**1.577;
          const p=attach.clone().lerp(top,u);
          p.z+=.316*Math.sin(t*4.731-u*8.9)*Math.sin(Math.PI*u);
          paint.dash(last,p,.095,j%2?crewFoil:crewGold,k);
          add.dash(last,p,.231,0xfe952e,.62*k);
          last=p;
       }
       paint.card(attach,.221,.341,crewFoil,k,1);
       add.card(attach,.791,.912,crewGold,.64*k);
    }
 }
 const floor=crewV(spot.x,CREW_PLEAT.y+.133,spot.z);
 paint.card(floor,3.6,3.076,crewShellDark,.77,2,0,crewV(1,0,0),crewV(0,0,1));
 if(land>=0&&land<176){
    const u=sat(land/176);
    for(let j=0;j<(v.level?126:55);j++){
       const g=hash2(j,471),f=hash2(j,533);
       const phase=sat(u*(1.13+g*.868)),fade=ss(1,.48,phase);
       const pos=crewPolar(floor,j*2.398,1.261+(2.483+f*4.309)*(2*phase-phase*phase),.096+phase*(1-phase)*(1+g*17));
       const span=.019+.147*f;
       paint.card(pos,span,span*2.174,j%3?crewGold:0xe43224,fade,1,phase*9.21+j);
       add.card(pos,.61,.61,0xff8423,fade*.447);
    }
    const radius=2+ss(.007,.77,u)*6.767,fade=ss(.633,0,u);
    let start=crewPolar(floor,0,radius);
    for(let j=1;j<=48;j++){
       const end=crewPolar(floor,j*TAU/48,radius);
       add.dash(start,end,.941,0xff8447,fade);
       paint.dash(start,end,.127,crewFoil,fade);
       start=end;
    }
 }
}
