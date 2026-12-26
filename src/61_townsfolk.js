/* A neighbourhood shares one skinned mesh, including the umbrella
   and everything in the walkers' hands. Every fold belongs to exactly
   one joint, so paper can hinge at a seam without going soft. */
const promenades=[],townMaterial=paper({
 crease:.097,extra:`glow+=c*(.13+.45*uDusk);
 glow+=vec3(.56,.23,.025)*uDusk*smoothstep(.84,.99,c.r)*smoothstep(.24,.43,c.g)*(1.-smoothstep(.046,.136,c.b));`
});
const streetShade=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.47,1.29),
 new THREE.MeshBasicMaterial({map:spotTex,color:0x26172a,opacity:.73,transparent:true,depthWrite:false}),townsfolk.length);
streetShade.frustumCulled=false;streetShade.count=0;streetShade.visible=false;
streetShade.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(streetShade);
function neighbourBatch(r){
 const S=new Sheet(false),bones=[],parents=[],ends=[];
 const joint=(parent,x=0,y=0,z=0,paint=null)=>{
   const b=new THREE.Bone();
   b.position.set(x,y,z);
   if(parent)parent.add(b);else parents.push(b);
   if(paint)paint(S.at(0,0,0));
   bones.push(b);ends.push(S.p.length/3);
   return b;
 };
 const rigs=townsfolk.slice(r*3,r*3+3).map(w=>dressNeighbour(w,joint));
 const geo=sheetGeo(S),n=geo.attributes.position.count,indices=new Uint16Array(n*4),weights=new Uint8Array(n*4);
 let first=0;
 for(let k=0;k<bones.length;k++)while(first<ends[k]){
   indices[4*first]=k;weights[4*first]=255;first++;
 }
 geo.setAttribute('skinIndex',new THREE.BufferAttribute(indices,4));
 geo.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4,true));
 const mesh=new THREE.SkinnedMesh(geo,townMaterial);
 // The rest shape is authored in joint space, hence identity inverse binds.
 mesh.add(...parents);
 mesh.bind(new THREE.Skeleton(bones,bones.map(()=>new THREE.Matrix4())),new THREE.Matrix4());
 mesh.receiveShadow=mesh.castShadow=true;mesh.frustumCulled=false;
 scene.add(mesh);
 return {mesh,rigs};
}
function dressNeighbour(w,joint){
 const root=joint(null),[leather,skin,hair,coat]=w.ink,k=w.look;
 const silk=[0xe65531,0xffb62b,0xff8663,0xffb640,0xef5845,0xffcc76,0x67d6b7,0xe74b3f,0x77dbdb][w.id<9?k:(w.id*2+1)%9];
 const gold=0xffb436,cream=0xffedc2,ink=0x2e1e2d;
 const hem=[-.18,-.14,-.23,-.24,-.18,-.19,-.26,-.15,-.27][k];
 const body=joint(root,0,.65,0,s=>{
    const width=[.3,.31,.37,.335,.35,.32,.34,.32,.36][k];
    s.ring(8,width,hem,.202,.124,coat,coat,.153)
     .ring(8,width+.005,hem-.004,width-.004,hem+.033,silk,silk,.15)
     .disc(12,width*.873,hem,leather,-1)
     .ring(8,.208,.116,.262,.392,coat,coat,.033)
     .ring(8,.262,.392,.177,.484,coat,silk)
     .ring(8,.221,.081,.22,.154,leather,leather,.033)
     .ring(9,.214,.431,.278,.486,silk,silk,.083)
     .ring(9,.278,.486,.13,.534,silk,cream,.083)
     .disc(18,.134,.53,skin);
    s.box(0,.117,.222,.107,.075,.023,gold).box(0,.117,.237,.066,.044,.013,leather);
    for(const y of [.218,.311,.389])s.at(0,y,.185+.21*y,0,Math.PI/2).disc(7,.019,0,gold);
    if(k===2||k===5){
       s.at(0,0,0).quad([-.167,hem+.045,width*.872],[.167,hem+.045,width*.872],[.094,.378,.255],[-.094,.378,.255],cream);
       s.box(0,.002,width*.835,.192,.117,.027,0xeacc8a);
       s.box(0,.061,width*.834,.205,.021,.027,silk);
    }
    if(k===0||k===7){
       s.at(0,.235,-.246).box(0,0,0,.413,.396,.17,leather);
       s.box(0,.049,-.087,.434,.165,.058,0xc07c40);
       for(const d of [-1,1])s.box(d*.127,.018,-.116,.029,.148,.021,gold);
       s.at(0,.218,.224,.09,-.11,-.76).box(0,0,0,.058,.633,.036,leather);
    }
    s.at(-.075,.438,.243).plate([0,.05,.004],[-.148,-.141,.035],[.009,-.072,.05],.013,silk);
    s.at(-.18,.144,.198,0,Math.PI/2).ring(7,.048,-.005,.042,.059,leather)
     .disc(7,.042,.06,gold);
 });
 const head=joint(body,0,.508,.01,s=>neighbourHead(s,k,hair,skin,coat,silk));
 const eyes=joint(head,0,.193,.228,s=>{
   for(const d of [-1,1]){
     s.at(.093*d,0,0,.332*d).box(0,0,0,.044,.069,.014,0x241627);
     s.box(-.007,.017,.009,.016,.016,.005,0xfff2cf);
   }
 });
 const limbs=[];
 for(const d of [-1,1]){
   const thigh=joint(body,.119*d,-.004,0,s=>s.ring(6,.083,-.326,.097,.018,leather));
   const leg=joint(thigh,0,-.303,0,s=>s.ring(6,.062,-.291,.07,.035,cream)
      .ring(6,.079,-.3,.091,-.132,leather).ring(6,.094,-.145,.094,-.11,silk));
   const shoe=joint(leg,0,-.301,0,s=>s.box(0,-.018,.047,.155,.112,.269,leather)
      .box(0,-.062,.048,.16,.035,.28,ink).box(0,.039,.111,.153,.021,.053,gold));
   const arm=joint(body,.227*d,.386,.016,s=>s.ring(7,.087,-.239,.113,.014,coat).disc(14,.113,.014,coat));
   const fore=joint(arm,0,-.219,0,s=>{
      s.ring(7,.105,-.187,.085,.035,coat).ring(7,.109,-.209,.11,-.149,silk)
       .ring(7,.11,-.158,.109,-.151,cream);
      s.at(0,-.252,.003).lump(.086,1.14,k+31,skin);
      s.at(-.037*d,-.238,.061).lump(.047,.97,k+2,skin);
   });
   limbs.push({d,thigh,leg,shoe,arm,fore});
 }
 const prop=joint(limbs[1].fore,0,-.259,.029,s=>neighbourWare(s,k,silk,leather,w.ware));
 const roof=joint(body,0,1.474,-.123,s=>{
    s.at(-.147,-.703,-.153,0,.2,-.18).box(0,0,0,.03,1.51,.032,leather);
    s.at(0,0,0).ring(12,.788,-.221,.507,-.048,coat,coat,.086)
     .ring(12,.507,-.048,.054,.081,silk,silk,.086)
     .ring(12,.789,-.243,.788,-.219,cream,gold,.086)
     .ring(6,.068,.075,.026,.163,gold).disc(12,.027,.164,ink);
    for(let j=0;j<12;j++){
       const a=j/12*TAU;
       s.at(0,0,0,a).tri([.774,-.228,0],[.69,-.155,.064],[.69,-.155,-.064],gold);
    }
 });
 return {root,body,head,eyes,limbs,prop,roof};
}

function neighbourHead(s,k,hair,skin,coat,silk){
 const cream=0xffedc1,gold=0xffb337,blush=k===1||k===4||k===6?0xa5392c:0xe97351;
 s.ring(10,.136,-.023,.251,.143,skin,skin,.018)
  .ring(10,.251,.143,.246,.318,skin)
  .ring(10,.246,.318,.148,.405,skin)
  .disc(10,.14,-.022,skin,-1).disc(10,.15,.401,hair);
 s.at(0,.221,-.078,.03).lump(.28,1.045,k*3+2,hair);
 for(const d of [-1,1]){
   s.at(d*.144,.139,.201,.571*d,Math.PI/2).disc(9,.023,0,blush);
   s.at(d*.09,.258,.239,d*.343,0,d*[-.1,.026,.05,-.058,.03,-.147,-.078,.14,-.097][k]).box(0,0,0,.079,.015,.014,k===5?0x8f694e:hair);
   s.at(d*.245,.171,.019).lump(.058,1.126,42,skin);
   if(k!==5&&k!==7)s.at(d*.253,.116,.048).lump(.039,k===3?1.73:.998,27,gold);
   s.at(.219*d,.287,.073).lump(.085,k===1?1.05:1.733,k,hair);
   s.at(.026*d,.078,.202,d*.16,0,d*.246).box(0,0,0,.056,.016,.015,0x723033);
 }
 s.at(0,.146,.248).lump(.034,.847,13,skin);
 // Three torn points across the brow.
 for(let a=-1;a<2;a++){
   const x=a*.127;
   s.at(x,.334,.27-a*a*.034,.56*a).plate([-.112,.043,-.01],[.091,.062,-.019],
      [-.028+.055*a,-.053-.021*a,.012],.039,hair);
 }
 if(k===0){
    s.at(0,0,0,0,-.05,.077).ring(10,.311,.331,.327,.419,coat)
     .ring(10,.328,.419,.067,.471,coat,silk).disc(10,.067,.472,gold)
     .ring(10,.312,.341,.317,.36,silk);
    s.at(.014,.327,.191,-.054,.221).box(0,0,0,.455,.036,.327,0x302c3a);
    s.at(.017,.393,.323,0,Math.PI/2).disc(7,.047,0,gold);
 }else if(k===1){
    s.at(0,0,0,.09,-.061).ring(10,.335,.326,.358,.418,silk,gold,.04)
     .ring(10,.31,.411,.184,.552,coat,coat,.133).disc(10,.186,.554,coat);
    s.at(-.06,.582,-.036).lump(.112,1,13,cream);
    for(let i=-1;i<=1;i++)s.at(.303*i,.273,.021).lump(.107,1.055,51+i,hair);
 }else if(k===2||k===6){
    const twin=k===6;
    for(const d of twin?[-1,1]:[1]){
       const x=twin?d*.216:0;
       s.at(x,.441,-.106).lump(.181,twin?.89:1.291,54+d,hair);
       s.at(x,.464,-.086).ring(10,.174,0,.172,.037,silk);
    }
    s.at(-.084,.393,.249,0,.186,-.154).box(0,0,0,.467,.063,.05,silk);
    for(const d of [-1,1])s.at(-.189,.413,.25).plate([0,0,0],[-.118*d,.095,.023],[-.131*d,-.018,.037],.039,silk);
    s.at(-.189,.411,.285).lump(.061,.91,33,gold);
 }else if(k===3){
    s.at(0,0,0,0,-.036,.109).ring(12,.465,.329,.108,.566,coat,coat,.099)
     .ring(12,.47,.303,.464,.329,gold,silk,.099).ring(8,.111,.551,.031,.669,0xffd056);
    s.at(0,.686,0).lump(.068,1,1,silk);
    for(const d of [-1,1])s.at(.21*d,.104,-.116).lump(.144,1.469,3,hair);
 }else if(k===4||k===7){
    s.at(0,0,0,0,-.049,-.073).ring(11,k===4?.473:.363,.316,.283,.374,0xf5c66b,0xe5ac4c,.047)
     .ring(11,.283,.374,.25,.508,0xe8aa39).disc(22,.251,.508,0xffcf6e)
     .ring(11,.29,.365,.279,.422,silk);
    if(k===4)for(let i=0;i<5;i++){
       const a=i/5*TAU;
       s.at(-.209+.061*Math.cos(a),.407+.055*Math.sin(a),.237).lump(.061,.896,15,cream);
    }
    if(k===4)s.at(-.209,.407,.283).lump(.052,.9,32,silk);
    if(k===7)for(const d of [-1,1])s.at(.135*d,.077,.009).lump(.133,1.327,11+d,hair);
 }else if(k===5){
    s.at(0,0,0).ring(8,.298,.322,.288,.411,cream).ring(8,.298,.34,.297,.372,coat);
    for(let i=0;i<5;i++){
       const a=i/5*TAU;
       s.at(.188*Math.cos(a),.497,.178*Math.sin(a)).lump(.194,.958,i,0xfff8e7);
    }
    s.at(0,.487,0).lump(.216,1.045,4,cream);
    for(const d of [-1,1])s.at(d*.068,.112,.234,0,0,-d*.198).lump(.084,.431,1,hair);
 }else{
    s.at(0,0,0,0,-.043,-.117).ring(12,.407,.323,.24,.408,coat)
      .ring(9,.247,.402,.075,.71,coat,coat,.061)
      .ring(12,.34,.352,.317,.372,gold);
    s.at(.116,.657,-.066,0,-.031,-1.073).ring(7,.1,0,.027,.334,coat).disc(14,.101,.001,coat,-1);
    s.at(.076,.68,-.07).lump(.094,.83,89,coat);
    s.at(.407,.796,-.069).lump(.065,1.073,25,gold);
    s.at(.049,.525,.207,0,.4);
    for(const d of [-1,1])s.plate([0,.102*d,0],[.062,-.037*d,0],[-.062,-.037*d,0],.013,cream);
 }
 if(k===7||k===8){
    for(const d of [-1,1]){
      s.at(d*.105,.193,.248,d*.294,Math.PI/2);
      s.ring(11,.086,-.013,.086,.017,0xbb7634).ring(11,.086,.017,.073,.022,gold);
    }
    s.at(0,.197,.278).box(0,0,0,.071,.012,.021,gold);
 }
}

function neighbourWare(s,k,silk,leather,ware){
 const gold=0xffbb33,light=0xffe49f,cream=0xfff6d4,ink=0x2d2033,brass=0xb76523;
 if(ware==='gull'){
    s.at(.063,.281,.012,0,0,-.184).box(0,0,0,.03,.933,.03,brass);
    s.at(.146,.726,.016,-.167,.093,-.071);
    for(const d of [-1,1]){
       s.plate([0,0,.134],[.212*d,.069,.056],[.136*d,.038,-.162],.016,cream,light)
        .plate([.212*d,.069,.056],[.136*d,.038,-.162],[.435*d,.213,-.152],.016,cream,light)
        .plate([.136*d,.038,-.162],[.435*d,.213,-.152],[.296*d,.121,-.326],.016,0xebe3ca);
    }
    s.box(0,.03,-.032,.132,.116,.361,cream);
    s.at(.172,.822,.197).lump(.108,.959,44,cream);
    for(const d of [-1,1])s.at(.17+.044*d,.833,.276).lump(.017,1,23,ink);
    s.at(.17,.779,.283).plate([-.041,0,0],[.041,0,0],[0,-.008,.154],.053,gold);
 }else if(ware==='lantern'){
    s.at(.03,.031,.033).box(0,0,0,.036,.327,.036,leather)
     .ring(6,.091,.101,.14,.179,leather)
     .ring(6,.14,.179,.16,.281,0xf57d36,0xffb632,.087)
     .ring(6,.16,.281,.134,.429,0xffbb35,0xffff98,.087)
     .ring(6,.134,.426,.063,.505,leather,gold)
     .ring(6,.071,.501,.04,.552,gold);
    s.at(.03,.567,.032).lump(.043,1.37,1,silk);
    for(let i=0;i<6;i++){
       const a=i*TAU/6;
       s.at(.03+.152*Math.sin(a),.306,.033+.152*Math.cos(a),a).box(0,0,0,.013,.259,.029,leather);
    }
 }else if(ware==='compass'){
    s.at(.032,.201,.042,.187,Math.PI/2-.234);
    s.ring(11,.206,-.086,.206,.04,brass,gold)
     .disc(22,.205,-.084,brass,-1).disc(22,.206,.044,gold).disc(22,.169,.049,ink);
    for(let j=0;j<8;j++){
       const v=j*TAU/8,r=j%2?.094:.145,c=Math.cos(v),t=Math.sin(v);
       s.tri([r*c,.054,r*t],[.04*t,.071,-.04*c],[-.04*t,.071,.04*c],j===2?0xff5335:cream);
    }
    s.at(.047,.211,.111).lump(.035,.88,1,gold);
 }else if(k===0){
    s.at(0,.026,.052,-.32,-.131,.13).box(0,0,0,.385,.27,.129,leather);
    s.box(.006,.047,.075,.409,.138,.023,0xc17543);
    s.box(0,-.021,.091,.055,.102,.019,gold);
    s.at(.066,.167,.068,-.25,-.132,.23).box(0,0,0,.241,.153,.022,cream);
    s.tri([-.121,.077,.014],[.121,.077,.014],[0,-.018,.021],0xeac391);
    s.box(0,0,.021,.04,.039,.013,0xc53125);
 }else if(k===1){
    // A windsock with the pleated cheeks of a blue bream.
    s.at(.04,.387,.011,0,0,-.102).box(0,0,0,.029,1.158,.032,brass);
    s.at(.098,.976,.016).lump(.053,.929,7,gold);
    s.at(.292,.863,.028).plate([-.196,.111,0],[-.101,.038,0],[-.104,-.034,0],.008,light);
    const top=[.059,.146,0],bot=[.053,-.136,0],nose=[-.138,.006,0],tail=[.374,.016,0];
    for(const d of [-1,1]){
       const g=[.059,.008,.115*d];
       s.tri(nose,g,top,0x00a7e2).tri(nose,g,bot,0x72d5e8)
        .tri(g,tail,top,0x105abb).tri(g,tail,bot,0x06b2d2);
       s.tri(g,[.126,.042,.098*d],[.211,-.031,.142*d],gold);
       s.tri([.118,.135,0],[.234,.2,.014*d],[.243,.07,0],0x006cb9);
       s.tri([.315,.017,0],[.509,.147,.041*d],[.442,.011,.023*d],0x0675c3);
       s.tri([.315,.017,0],[.509,-.142,-.041*d],[.442,.011,.023*d],0x148dce);
    }
    for(const d of [-1,1]){
       s.at(.268,.893,.03+.074*d,-.56*d,1.55*d).disc(9,.049,0,cream).disc(9,.029,.007,ink);
       s.at(.268,.896,.029+.083*d).lump(.01,.889,3,cream);
    }
 }else if(k===2){
    s.at(.038,.084,-.051).ring(9,.103,0,.16,.101,0x448c78)
     .ring(9,.16,.101,.086,.213,0x41886c).ring(9,.162,.105,.162,.124,light)
     .disc(18,.091,.214,gold);
    s.at(.038,.31,-.051).lump(.041,1.01,5,ink);
    s.at(.165,.184,-.038,0,0,-.818).ring(7,.062,0,.029,.172,0x488d77)
     .ring(7,.037,.172,.048,.206,cream).disc(14,.042,.207,ink);
    for(let i=0;i<7;i++){
       const a=i/7*TAU;
       s.at(-.085+.083*Math.cos(a),.19+.09*Math.sin(a),-.063,0,0,a)
        .box(0,0,0,.026,.091,.03,0xd29439);
    }
 }else if(k===3){
    s.at(.086,.16,.018,0,0,-.438).box(0,0,0,.046,.738,.041,brass);
    s.at(.235,.482,.018).box(0,0,0,.551,.036,.044,brass);
    for(let j=0;j<3;j++){
       const x=.032+.203*j,h=.374-.071*(j%2);
       s.at(x,.491,.018).lump(.047,.9,j,gold);
       s.box(0,(h-.491)/2,0,.014,.491-h,.015,0x9d3933);
       s.at(x,h,.018).ring(7,.091,-.108,.059,-.021,gold,0xfcc658)
        .ring(7,.059,-.021,.023,.017,light).ring(7,.1,-.14,.092,-.108,brass)
        .disc(14,.089,-.139,ink,-1);
       s.at(x,h-.154,.018).lump(.029,1.06,j,light);
    }
 }else if(k===4){
    s.ring(7,.038,-.128,.163,.296,0xffce77,light,.19);
    for(let i=-1;i<2;i++){
       s.at(i*.119,.393-.143*Math.abs(i),.066,0,0,-i*.74);
       for(let d=0;d<6;d++){
          const a=d/6*TAU;
          s.tri([0,0,0],[.135*Math.cos(a),.135*Math.sin(a),.079],
             [.124*Math.cos(a+1),.124*Math.sin(a+1),.036],i<0?0xf46d69:i?0xffefe3:0xe13641);
       }
       s.at(i*.119,.393-.143*Math.abs(i),.131).lump(.056,.87,2,gold);
    }
 }else if(k===5){
    s.at(.032,.121,.035,0,0,-.44).ring(8,.045,-.309,.108,-.218,brass)
     .ring(8,.109,-.219,.091,.237,0xe99637,0xeebc69)
     .ring(8,.091,.237,.026,.32,0xd58339)
     .ring(8,.112,-.204,.129,.031,cream).ring(8,.127,-.042,.131,-.01,silk);
    for(let j=0;j<4;j++)s.at(.036+j*.031,.149+j*.063,.136,0,0,-.039).box(0,0,0,.123,.019,.012,light);
 }else if(k===6){
    s.at(.043,.212,.009,0,0,-.311);
    for(const y of [0,.227])s.ring(8,.138,y-.017,.138,y+.017,0xb05c25)
      .disc(16,.137,y+.018,gold).disc(16,.137,y-.019,brass,-1);
    for(let i=0;i<7;i++)s.ring(10,.112,.018+.029*i,.107,.049+.029*i,i%2?silk:0xfb4435);
    s.box(0,.056,0,.041,.508,.047,brass);
 }else if(k===7){
    s.at(.072,.168,.033,0,0,-.433).ring(8,.093,-.314,.094,.32,cream)
      .ring(8,.097,-.098,.097,-.034,silk).ring(8,.094,.242,.094,.271,0xcd9336)
      .ring(8,.094,.32,.057,.32,light).disc(16,.057,.312,brass);
 }else{
    s.at(.053,.04,.013,.281,.397,-.489).ring(9,.046,-.237,.053,.029,0x322333)
     .ring(9,.066,-.029,.068,.061,brass)
     .ring(9,.074,.05,.082,.267,0x542d29)
     .ring(9,.088,.243,.088,.431,0xdf8a28)
     .ring(9,.097,.32,.097,.357,ink)
     .ring(9,.119,.425,.121,.617,brass,gold)
     .ring(9,.139,.579,.14,.646,gold)
     .disc(18,.14,.646,ink).disc(18,.105,.648,0x45bcbf)
     .ring(9,.055,-.289,.056,-.221,gold).disc(18,.054,-.286,ink,-1);
 }
}

const streetPortrait={id:-1,yaw:0,weight:0,reply:0,greet:1};
function soleAt(x,z){
 const y=groundAt(x,z),d=rayHit(x,y+.357,z,0,-1,0,.363);
 return d<.35&&RAY.ny>.66?y+.357-d:y;
}
function walkNeighbour(p,rig,u,t){
 const {root,body,head,eyes,limbs,prop,roof}=rig,{size,id,look}=p.who;
 const pause=streetPortrait.id===id?streetPortrait.weight:0;
 const x=lerp(p.ox,p.x,u),z=lerp(p.oz,p.z,u),y=soleAt(x,z);
 let yaw=p.oldYaw+angDiff(p.yaw,p.oldYaw)*u;
 yaw+=angDiff(streetPortrait.yaw,yaw)*pause;
 const c=Math.cos(yaw),s=Math.sin(yaw),f=p.oldFoot+angDiff(p.foot,p.oldFoot)*u;
 const walk=p.active*(1-pause),hello=Math.max(p.notice*.89,pause);
 const beat=CALM?0:Math.sin(t*2.8+id),lean=p.mood?walk*.135:0;
 root.position.set(x,y,z);root.rotation.y=yaw;root.scale.setScalar(size);
 const hip=.638-.088*walk+Math.sin(2*f+.11)*.017*walk;
 body.position.y=hip+.008*beat;
 body.rotation.set(lean,.073*Math.sin(f)*walk,.021*beat+.047*walk*Math.cos(f));
 const nod=pause*streetPortrait.reply;
 head.rotation.set(-.096*hello-.01*beat+.163*nod-lean,.134*beat*(1-.85*hello),.056*beat-.095*hello);
 const blink=((t+.47*id)%(3.087+.127*look));
 eyes.scale.y=CALM?1:Math.max(.063,ss(.021,.067,Math.abs(blink-.08)));
 for(const L of limbs){
    const {d,thigh,leg,shoe,arm,fore}=L;
    const a=(f+(d>0?Math.PI:0))%TAU;
    // Stance travels back at the walker's advance. During recovery
    // the toe lifts and swings ahead. Solve the knee in its sagittal plane.
    const slide=(a<Math.PI?1-2*a/Math.PI:-Math.cos(a-Math.PI));
    const reach=slide*.299*walk,lift=Math.max(0,-Math.sin(a))*.146*walk;
    const fx=x+size*(d*.119*c+reach*s),fz=z+size*(reach*c-d*.119*s);
    const h=(soleAt(fx,fz)-y)/size;
    const down=clamp(body.position.y-.083-h-lift,.222,.76),r=Math.hypot(reach,down);
    const bend=Math.acos(Math.min(1,r/.604));
    const angle=-Math.atan2(reach,down)-bend;
    thigh.scale.y=Math.max(1,r/.604);
    thigh.rotation.x=angle-lean;leg.rotation.x=2*bend;
    shoe.rotation.x=-angle-2*bend+.19*lift;
    if(d<0){
       const wave=CALM?0:hello*(1-nod*.49)*(pause?streetPortrait.greet:1);
       arm.rotation.set(-.159-.67*slide*walk-.5*wave,0,-.241-wave*(1.74+.157*Math.sin(t*6.4)));
       fore.rotation.set(-.236-.36*wave,0,-.385*wave);
    }else{
       arm.rotation.set(-.219-.126*slide*walk-.169*nod,0,.229+.023*beat);
       fore.rotation.set(-1.104-.182*hello,0,.131);
       prop.quaternion.copy(arm.quaternion).multiply(fore.quaternion).invert();
       prop.rotateZ(-.034*beat-.063*(look===1?1:0)+.032*slide*walk);
       prop.rotateX(.017*beat+.072*nod);
    }
 }
 const spread=Math.max(.00001,lerp(p.oldRoof,p.umbrella,u));
 roof.scale.set(spread,Math.sqrt(spread),spread);
 roof.position.y=.186+1.316*Math.sqrt(spread);
 roof.rotation.set(-.164-lean,0,.031*beat);
 const n=footNormal.set(groundAt(x-.18,z)-groundAt(x+.18,z),.36,groundAt(x,z-.18)-groundAt(x,z+.18)).normalize();
 Q4.setFromUnitVectors(V3.set(0,0,1),n);
 setInst(streetShade,streetShade.count++,x,y+.04,z,Q4,size);
}
function drawVillages(t){
 streetShade.count=0;
 const present=village.awake&&isAdventure()&&trip.trial<0&&!duel&&!passage&&!airborneShoal&&mode!=='title';
 const u=sat((simAcc+stepAccum)/.1);
 for(let r=0;r<wards.length;r++){
   let park=promenades[r];
   const {x,z}=wards[r];
   const near=present&&(x-camera.position.x)**2+(z-camera.position.z)**2<102**2;
   if(!near){if(park)park.mesh.visible=false;continue;}
   if(!park)park=promenades[r]=neighbourBatch(r);
   park.mesh.visible=true;
   for(const p of village.groups[r])walkNeighbour(p,park.rigs[p.who.j],u,t);
 }
 streetShade.visible=streetShade.count>0;
 if(streetShade.visible)streetShade.instanceMatrix.needsUpdate=true;
}
