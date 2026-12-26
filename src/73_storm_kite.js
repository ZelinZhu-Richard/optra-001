/* Tuck's storm letter. The wax seal is the point that must pass safely
   through the danger. Sleeves and wing tips can brush a red front. */
function stormLetter(parent,side){
 const wing=branch(parent);
 const S=new Sheet(false);
 const P=(x,y,z)=>[side*x,y,z];
 const A=P(0,.175,-1.12),B=P(.784,.297,-.678);
 const C=P(2.24,.022,.68),D=P(1.73,-.38,1.29);
 const E=P(1.08,-.133,.487),F=P(.487,-.257,.704);
 const G=P(.167,-.175,.38),H=P(0,-.272,.316);
 const ridge=P(.501,.057,-.082);
 S.plate(A,B,ridge,.044,0xfff9d9,0xffd37f);
 S.plate(ridge,B,C,.039,0xfff4c2,0xffca63);
 S.plate(ridge,C,E,.034,0xffdda6,0xee966e);
 S.plate(E,C,D,.04,0xff4517,0xe22b1b);
 S.plate(ridge,E,F,.033,0xc32310,0xf34a12);
 S.plate(ridge,F,G,.029,0xfff6d7,0xffa853);
 S.plate(A,ridge,G,.031,0xffba49,0x973f17);
 S.plate(A,G,H,.034,0xb02a14,0x5c2940);
 function pin(a,b,l){return a.map((v,i)=>lerp(v,b[i],l)+(i===1?.034:0));}
 function panel(a,b,c,u,v,color){
    S.quad(pin(b,a,u),pin(c,a,u),pin(c,a,v),pin(b,a,v),color);
 }
 panel(B,ridge,C,.56,.654,0xe42e11);
 panel(B,ridge,C,.698,.756,0xeb9d32);
 panel(C,ridge,E,.36,.443,0x11516f);
 panel(C,D,E,.192,.28,0xffbd38);
 panel(C,D,E,.338,.378,0xffeed2);
 panel(D,C,E,.7,.776,0x6a1f23);
 panel(F,E,ridge,.64,.715,0xffde45);
 S.tri(P(1.7,-.285,1.355),P(2.225,.035,.67),P(2.356,.091,1.05),0x902840);
 S.tri(P(2.225,.035,.67),P(2.356,.091,1.05),P(2.286,.277,1.045),0xffc335);
 for(const sign of [-1,1]){
    const x=.767*side;
    S.at(x,.24,-.608,0,Math.PI*.5,sign*.4).box(0,0,0,.187,.139,.061,0x912b11);
 }
 const mesh=model(S,{crease:.44},wing);
 const point=gleam(0xff9d32,.99,.71,wing);point.position.set(2.258*side,.129,.88);
 const peak=gleam(0xffdd6e,1.791,.54,wing);peak.position.copy(point.position);
 return {side,wing,mesh,point,peak};
}
/* A flexible grip and two horn tips tied to one nock. Draw length
   changes the string, while the limbs recoil into the wind. */
function threadBow(parent){
 const bow=branch(parent);
 const S=new Sheet(false);
 const stripe=(y,z,r)=>[[-r*.61,y,z-r],[r*.56,y,z],[-r*.49,y,z+r]];
 for(const s of [-1,1]){
    const arc=[stripe(0,0,.035),stripe(.148*s,.004,.035),stripe(.35*s,.076,.069),
      stripe(.65*s,.232,.045),stripe(.744*s,.274,.032),stripe(.875*s,.257,.013)];
    for(let i=1;i<arc.length;i++){
       const [A,B,C]=arc[i-1],[D,E,F]=arc[i];
       S.quad(A,B,E,D,i===1?0x2a3857:0xffda56);
       S.quad(A,C,F,D,i%2?0xff6125:0xfba21a);
       S.quad(B,E,F,C,i===1?0x7c1c12:0x8f3319);
    }
    S.plate([.006,.402*s,.065],[.019,.665*s,.248],[.039,.638*s,-.015],.028,0xffd451,0xc6280e);
    S.plate([.039,.638*s,-.015],[.089,.734*s,.036],[.019,.665*s,.248],.017,0xff5727,0xffe831);
 }
 flatModel(S,bow);
 const pos=new THREE.BufferAttribute(new Float32Array(9),3);
 const geom=new THREE.BufferGeometry();geom.setAttribute('position',pos);
 const string=new THREE.Line(geom,new THREE.LineBasicMaterial({color:0xffefa0}));
 string.frustumCulled=false;bow.add(string);
 const center=gleam(0xffbb43,1.13,.7,bow);
 return (p,x,y,z,t)=>{
    const kick=sat(p.bow/.18);
    bow.position.set(x,y,z);
    bow.rotation.set(.037+.25*kick,.161*Math.sin(t*2.29),-.665+.25*kick,'YXZ');
    pos.setXYZ(0,0,.863,.26);pos.setXYZ(1,0,0,.569-.423*kick);pos.setXYZ(2,0,-.863,.26);
    pos.needsUpdate=true;
    center.material.opacity=.27+.61*kick+.175*p.charge;
    center.scale.setScalar(.93+.8*kick);
 };
}
function stormPilot(parent){
 const glider=branch(parent);
 const doll=courierDoll(glider,fightingTuck);
 const {root,body,j,cloth}=doll;
 root.position.set(0,-1.045,.028);
 body.position.set(0,.753,0);
 const paper=branch(glider,0,1.171,0);
 const spine=new Sheet(false);
 spine.plate([0,.17,-1.156],[-.124,-.166,.427],[.124,-.166,.427],.086,0xffeb95,0xd57925);
 spine.plate([0,.17,-1.156],[.06,-.139,.54],[0,.084,.692],.134,0xffcd42,0xf49327);
 model(spine,{crease:.61},paper);
 const left=stormLetter(paper,-1),right=stormLetter(paper,1);
 const bow=threadBow(glider);
 const lineGeo=new THREE.BufferGeometry();
 const pos=new THREE.BufferAttribute(new Float32Array(36),3);
 lineGeo.setAttribute('position',pos);
 const cords=new THREE.LineSegments(lineGeo,new THREE.LineBasicMaterial({color:0xffcf57}));
 cords.frustumCulled=false;glider.add(cords);
 const hand=new THREE.Vector3(),pin=new THREE.Vector3(),buckle=new THREE.Vector3();
 function anchor(obj,x,y,z,out){
    return glider.worldToLocal(obj.localToWorld(out.set(x,y,z)));
 }
 const glow=gleam(0xffd43e,4.3,.4,glider);glow.position.set(0,.09,-.58);
 const wings=[left,right];
 function pose(q,t,lens){
    glider.visible=lens.hero!==false;
    if(!glider.visible)return;
    const p=q.p;
    const rig=stormBrace(p,t,CALM),{drift,lift,idle,furl}=rig;
    const w=lens.pilot||p;
    glider.position.set(w.x,w.y,w.z||0);
    glider.rotation.set(rig.pitch+(w.pitch||0),rig.yaw+(w.yaw||0),rig.roll+(w.bank||0),'YXZ');
    glider.scale.setScalar(w.scale||1);
    doll.scarf.material=hemFabric(hemMask());
    body.rotation.set(...rig.body);
    j.torso.rotation.set(...rig.torso);
    j.head.rotation.set(.381+.039*idle+.065*lift,.171-.173*drift,.096*drift);
    j.aR.rotation.set(...rig.shoulder);j.eR.rotation.set(...rig.elbow);
    j.aL.rotation.set(2.11+p.bow*.5,.19,-.909);j.eL.rotation.set(.592,0,.24);
    paper.rotation.set(.158+.048*idle-.116*lift,.048*drift,-.073*drift);
    let index=0;
    for(const {wing,side,mesh,point,peak} of wings){
       const label=side===1?'R':'L',cycle=idle*side;
       wing.rotation.z=side*(.056*idle-.092+furl*.783)+drift*.043;
       wing.rotation.y=side*(-.042*furl+Math.sin(t*3.53)*.016);
       j['l'+label].rotation.set(.124+side*.264+cycle*.083-furl*.24,.07*side,.174*side+.243*drift);
       j['k'+label].rotation.set(-.926+cycle*.138+lift*.159-.186*side,0,0);
       anchor(j.torso,.223*side,.373,-.045,buckle);
       anchor(j.eL,0,-.255,0,hand);
       for(const k of [0,1]){
          if(k)anchor(wing,1.1*side,-.137,.46,pin);
          else anchor(wing,.768*side,.229,-.618,pin);
          const grip=side<0?hand:buckle;
          pos.setXYZ(index++,grip.x,grip.y,grip.z);pos.setXYZ(index++,pin.x,pin.y,pin.z);
          if(side<0){
             pos.setXYZ(index++,buckle.x,buckle.y,buckle.z);
             pos.setXYZ(index++,grip.x,grip.y,grip.z+(k?.03:-.03));
          }
       }
       mesh.material.userData.u.uFx.value.z=.094+.084*p.charge+p.dodge*1.47;
       point.material.opacity=.64+furl*.29;
       peak.visible=p.charge>0||p.flare>0;
       peak.material.opacity=.47+p.flare;
    }
    pos.needsUpdate=true;
    anchor(j.eR,0,-.262,-.036,hand);
    bow(p,hand.x,hand.y,hand.z,t);
    glow.material.color.setHex(p.flash>0?0xff4628:p.guard>0?0x88fff1:0xffb827);
    glow.material.opacity=.19+.311*furl+.08*p.charge+.526*p.flash;
    cloth.emissive.setRGB(.019+.42*p.flash,.014+.058*furl,.016+.052*furl);
    liftHem(doll,.965,t*1.41);
 }
 return Object.assign(pose,{doll,glider,wings});
}
