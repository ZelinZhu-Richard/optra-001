/* Plate IX. A parasol music box sits on the compass. Its ratchet
   draws the four quays in and out on folded strips. Each strip is
   four identical rigid leaves. Their long edges always meet. */
function folioPleatBridge(v,b,host,step,width,on){
 const S=new CrewClay(),h=width*.5,r=step*.5;
 S.box(0,-.034,0,step,.062,width,0x304a66);
 S.box(0,.001,0,step,.011,width*.91,b.cloth);
 for(const sign of [-1,1]){
    S.box(0,.009,sign*h*.804,step,.016,.032,b.ink);
    S.gilt(.711).box(0,.007,sign*h*.964,step,.027,.013,crewGold);
    S.gilt(.152).tri([-r*.656,.015,0],[0,.015,sign*h*.461],[r*.656,.015,0],sign<0?b.ink:folioCream);
    S.gilt(.94).rod([r*sign,-.036,-h-.016],[r*sign,-.036,h+.016],.017,.017,crewOld,6);
 }
 const leaf=folioSculpt(v,S,host);
 const leaves=[leaf];
 for(let j=1;j<4;j++){
    const mesh=leaf.clone();
    host.add(mesh);leaves.push(mesh);
 }
 const seam=.712,y=.262;
 const D=new CrewClay();
 D.rod([seam,y-.033,-h-.07],[seam,y-.033,h+.07],.044,.044,b.ink,7);
 for(const sign of [-1,1]){
    D.gilt(1.321).jewel(seam,y-.037,(h+.075)*sign,.057,.057,.047,on?b.trim:crewGold,8,4);
 }
 folioSculpt(v,D,host);
 return (t,platform,side)=>{
    const run=t*.992-b.i*1.688;
    const lift=ss(-.756,.756,Math.sin(run));
    const angle=CREW_PLEAT.pitch*(.017+.983*lift);
    const along=step*Math.cos(angle),rise=step*Math.sin(angle);
    for(let j=0;j<4;j++){
       const m=leaves[j];
       m.position.set(seam+(j+.5)*along,y+rise*.5,0);
       m.rotation.z=j%2?-angle:angle;
    }
    platform.position.x=seam+4*along+side;
 };
}
function folioPleatDistrict(v,root,b){
 const outer=b.i%2,side=outer?.717:.458,half=outer?.862:.933;
 const step=outer?.582:.308;
 const on=!!(v.data?.lamps&1<<b.i);
 const host=new THREE.Group(),port=new THREE.Group();
 root.add(host);host.add(port);
 host.rotation.y=(1-b.i)*Math.PI*.5;
 const drive=folioPleatBridge(v,b,host,step,outer?.514:.452,on);
 const S=new CrewClay(),axle=outer?.147:.027;
 const edge=.152;
 const outline=[[-side,-half+edge],[-side+edge,-half],[side-edge,-half],[side,-half+edge],
   [side,half-edge],[side-edge,half],[-side+edge,half],[-side,half-edge]];
 folioBank(S,outline,.019,.255,0xffddb1,b.ink);
 S.reset().box(0,.246,0,side*1.819,.036,half*1.858,b.cloth);
 S.box(-side*.722,.265,0,side*.555,.027,.418,b.ink);
 for(const d of [-1,1]){
    for(let j=-1;j<=1;j+=2){
       const x=(side-.112)*j,z=d*(half-.112);
       S.gilt(.474).rod([x,.095,z],[x,.348,z],.073,.059,folioBlue,8);
       S.gilt(1).jewel(x,.346,z,.062,.068,.062,crewGold,6,3);
    }
    const x=outer?-.296:-.111;
    S.reset().at(x,.26,d*.586,b.i===2?.4*d:Math.PI*.5);
    if(b.i===2)folioTree(S,.783,d===1?0xf0626d:0xff9e91,true);
    else folioHouse(S,outer?.453:.421,folioCream,b.ink,.637);
    S.reset();
    if(outer){
       S.at(.317,.252,d*.59,d*.073);
       folioHouse(S,.498,b.ink,folioRed,.918);S.reset();
    }
    const z=.351*d;
    S.gilt(.424).rod([-side+.042,.259,z],[-side+.042,.659,z],.022,.02,folioWine,6);
    S.gilt(on?1.95:.392).jewel(-side+.042,.682,z,.074,.097,.074,on?crewFoil:b.ink,7,4);
 }
 S.reset().box(-side+.042,.599,0,.061,.072,.776,b.ink);
 const roof=[1.812,1.653,.741,1.973][b.i];
 S.at(axle,.244,0);
 S.lathe([[0,.32],[.151,.352],[.211,.287],[roof*.796,.201],[roof*.837,.291],
     [roof*.868,.298],[roof,.173],[roof+.049,.204],[roof+.117,0]],8,
     (k,n)=>n===1||n===5?crewGold:n===3&&k%2===0?folioCream:b.ink,Math.PI/8);
 if(b.i===2){
    S.gilt(.612).lathe([[roof-.168,.371],[roof-.088,.384],[roof+.032,.227],[roof+.113,.292],
       [roof+.191,.109],[roof+.347,.019]],8,folioRed);
 }else{
    for(let i=0;i<6;i++){
       const x=.22*Math.cos(TAU*i/6),z=.22*Math.sin(TAU*i/6);
       S.gilt(on?1.531:.431).box(x,roof*.597,z,.087,.176,.082,on?crewGold:folioBlue);
    }
    S.reset().at(axle,.244,0);
    S.gilt(.581).lathe([[roof-.046,.229],[roof+.047,.339],[roof+.097,.356],[roof+.207,.153],
       [roof+.329,.078],[roof+.539,.016]],8,b.i===1?folioRed:b.ink);
 }
 const light=roof+(b.i===2?.627:.852);
 S.reset().gilt(on?1.776:.882).jewel(axle,light,0,.11,.147,.113,on?crewFoil:b.trim,7,4);
 if(on)S.gilt(1.4).hoop([axle,light,0],[1,0,0],.178,.018,crewGold,14,4);
 folioSculpt(v,S,port);
 const A=new CrewClay();
 if(b.i===0){
    for(let j=0;j<6;j++){
       const tilt=j*TAU/6;
       const p=(r,offset=0)=>[r*Math.cos(tilt)-offset*Math.sin(tilt),r*Math.sin(tilt)+offset*Math.cos(tilt),0];
       A.gilt(.646).rod(p(0),p(.686),.021,.009,crewGold,5);
       A.tri(p(.17),p(.493,.241),p(.688),j%2?folioRed:folioCream);
       A.tri(p(.17),p(.376,.173),p(.493,.241),b.ink);
    }
    A.gilt(1.14).jewel(0,0,0,.127,.122,.11,crewGold,8,4);
 }else if(b.i===1){
    A.rod([.006,0,0],[.536,.513,0],.044,.082,b.ink,7);
    A.rod([.536,.513,0],[.812,.441,0],.054,.03,crewGold,7);
    A.rod([.811,.434,0],[.811,-.039,0],.009,.009,folioWine,4);
    A.gilt(.883).jewel(.81,-.062,0,.101,.11,.087,crewGold,8,4);
    for(const d of [-1,1]){
       A.tri([.806,-.053,0],[.817+.182*d,-.139,0],[.822+.049*d,-.27,0],folioRed);
    }
 }else if(b.i===3){
    for(let k=0;k<2;k++)A.gilt(.998).hoop([0,0,0],[0,0,1],.328+k*.151,.027,crewGold,23,4);
    for(let j=0;j<12;j++){
       const p=l=>[Math.sin(TAU*j/12)*l,Math.cos(TAU*j/12)*l,.013];
       A.rod(p(.341),p(.46),.012,.019,crewOld,5);
       if(j%3===0)A.gilt(1.322).jewel(...p(.481),.049,.049,.056,crewFoil,7,3);
    }
    A.jewel(0,0,.021,.291,.291,.048,folioBlue,16,4);
    A.rod([0,0,.087],[0,.257,.087],.022,.01,crewGold,6);
    A.rod([0,0,.087],[-.163,-.061,.087],.032,.02,crewGold,6);
 }else{
    for(let j=0;j<7;j++){
       const t=.198+j*TAU/7;
       A.gilt(.687).jewel(.299*Math.cos(t),.299*Math.sin(t),0,.101,.097,.058,j%2?0xffa491:0xef5d58,8,4);
    }
    A.jewel(0,0,0,.226,.226,.11,crewGold,10,4);
 }
 const dial=folioSculpt(v,A,port);
 dial.position.set(axle-(b.i===0?.393:0),roof*.766+.237,b.i===0?0:b.i===1?.137:.293);
 if(b.i===0)dial.rotation.y=-Math.PI*.5;
 if(b.i===3){dial.position.z=-.289;dial.rotation.y=Math.PI;}
 if(b.i===2){dial.position.set(-axle,.553,-.082);dial.rotation.x=-Math.PI*.5;}
 v.play.push(t=>{
    drive(t,port,side);
    if(b.i===1)dial.rotation.y=.25+.516*Math.sin(.883*t);
    else dial.rotation.z=t*[-1.116,0,.343,.536][b.i];
 });
}

function folioPleatLantern(v,root){
 const S=new CrewClay();
 S.lathe([[.013,.694],[.116,.866],[.162,.822],[.215,.861],[.256,.794]],16,
   (k,n)=>n===2?crewOld:n===4?folioBlue:k%2?0x9b3733:folioWine,Math.PI/16);
 S.gilt(.782).hoop([0,.261,0],[0,1,0],.762,.017,crewGold,32,4);
 for(let j=0;j<8;j++){
    S.reset().at(0,.264,0,TAU*j/8);
    for(const d of [-1,1]){
       S.tri([0,0,0],[d*.135,0,-.327],[0,0,j%2?-.543:-.713],d<0?crewFoil:crewOld);
    }
    if(j%2){
       S.gilt(.75).rod([0,0,-.711],[0,.287,-.711],.023,.017,crewBronze,6);
       S.gilt(1.23).jewel(0,.342,-.711,.064,.104,.064,CREW_PLEAT_WARDS[j>>1].trim,7,4);
    }
 }
 const colors=[0x186271,0xe7552a,0x304b89,0x9a5421];
 if(!v.data?.mother){
    S.reset().gilt(.634).lathe([[.233,.221],[.367,.143],[.457,.079],[1.842,.061],[2.39,.127]],12,crewGold);
    S.gilt(.551).hoop([0,1.198,0],[0,1,0],.415,.028,crewGold,16,4);
 }
 folioSculpt(v,S,root);
 if(v.data?.mother){
    const r=crewTailor('mother-of-pearl',crewLumiPattern,0xc4e9ff);
    // Keep the city pattern in the common cache when the reader
    // flips a page and disposes of this miniature's materials.
    r.mesh.geometry=r.mesh.geometry.clone();
    r.mesh.material.dispose();r.mesh.material=v.stock;
    r.mesh.scale.setScalar(.159);
    // The viewer looks down at the book. Cant the whole pattern
    // back on its pin so the scalloped edge clears her eyes.
    r.mesh.rotation.x=-.733;
    root.add(r.mesh);r.tide={value:0};
    v.play.push(t=>{
       const turn=t*.767,wave=t*2.174;
       const pose={x:.109*Math.cos(turn),y:2.573+.137*Math.sin(wave),z:-.077+.124*Math.sin(turn),t,
          yaw:-.144+.327*Math.sin(turn),beat:wave,r:7.479+.676*Math.cos(wave),
          h:7.271-.667*Math.cos(wave),call:1};
       crewLumiPose(r,{mode:'won',pose,since:0},{t:t*120});
    });
    return;
 }
 const hoop=new THREE.Group();
 root.add(hoop);
 const dome=new CrewClay(),crown=new CrewClay(),R=new CrewClay();
 crewLumiParasol(dome);crewLumiCrown(crown);
 const bell=folioSculpt(v,dome,hoop),tip=folioSculpt(v,crown,hoop);
 bell.scale.setScalar(.171);
 tip.scale.setScalar(.171);tip.position.y=1.201;
 R.gilt(.68).lathe([[-.971,.038],[-.888,.122],[-.827,.213],[-.688,.147],[-.208,.543],
     [-.042,.542],[0,.36]],12,(k,n)=>n===4?k%2?folioRed:0xffbf60:crewGold);
 for(const [y,r] of [[-.064,1.158],[-.142,1.104],[-.737,.197]])R.gilt(.975).hoop([0,y,0],[0,1,0],r,.023,crewGold,36,5);
 for(let j=0;j<8;j++){
    const i=j>>1,b=CREW_PLEAT_WARDS[i],lit=!!(v.data?.lamps&1<<i);
    const x=1.031*Math.cos(j*Math.PI/4),z=1.031*Math.sin(j*Math.PI/4);
    const h=j%2?.8:1.01;
    R.reset().gilt(.71).rod([x,0,z],[x,-h,z],.016,.012,crewGold,5);
    R.at(x,-h,z);
    if(j%2){
       R.gilt(1.171).lathe([[-.166,.014],[-.039,.09],[.026,.079],[.163,.007]],6,crewFoil);
       continue;
    }
    R.gilt(lit?1.292:.43).lathe([[-.214,.036],[-.166,.093],[-.134,.178],[.136,.191],
       [.162,.098],[.232,.087]],9,(n,k)=>k===3?n%2?lit?crewFoil:b.trim:colors[i]:crewGold);
    R.gilt(.76).rod([0,-.15,0],[0,-.368,0],.028,.012,b.ink,6);
    R.gilt(1.111).jewel(0,-.38,0,.027,.042,.027,crewGold,6,3);
 }
 folioSculpt(v,R,hoop);
 v.play.push(t=>{
    hoop.position.set(0,2.428+.099*Math.sin(t*1.989),0);
    hoop.rotation.y=.311*t;
 });
}
function folioPleatBoats(v,root){
 const reply=!!v.data?.reply;
 for(const d of [-1,1]){
    const side=new CrewClay();
    for(const s of [-1,1]){
       for(let k=0;k<3;k++){
          const length=1.667+.549*k,z=d*(1.131+.423*k);
          for(let j=0;j<21;j++){
             const pt=i=>{
                const u=i/21,x=s*(1.147+u*length);
                return [x,.134+.117*Math.sin(i*.76+d*k)+.196*Math.sin(u*Math.PI),z+.079*Math.sin(u*6)];
             };
             const a=pt(j),b=pt(j+1);
             side.quad([a[0],.026,z],[b[0],.026,z],b,a,[0x164a6f,0x338c9e,0x63c4bd][k]);
             side.gilt(.644).rod(a,b,.012,.012,crewFoil,4,false);
          }
       }
    }
    const waves=folioSculpt(v,side,root);
    v.play.push(t=>{waves.scale.y=.844+.148*Math.sin(t*2.281+d);});
    for(const sign of [-1,1]){
       const boat=new CrewClay();
       const l=[-.47,0,0],r=[.474,.063,0],mast=[0,.829,0];
       for(const x of [-1,1]){
          const mid=[0,.086,.187*x],front=[.251,-.14,.104*x],back=[-.18,-.147,.118*x];
          boat.tri(l,back,mid,0xd36a39).tri(mid,front,r,crewPaper);
          boat.tri(back,mid,front,folioRed);
       }
       boat.gilt(.226).rod([0,0,0],mast,.022,.008,crewGold,6);
       boat.tri(mast,[-.367,.13,0],[-.021,.137,.077],crewFoil);
       boat.tri(mast,[.023,.164,.071],[.344,.148,0],sign*d===1?folioRed:folioCream);
       boat.gilt(.78).tri(mast,[0,.739,0],[.216,.758,0],folioRed);
       if(reply){
          boat.gilt(1.937).jewel(...mast,.111,.107,.113,0xbcf9ff,9,6);
          boat.hoop(mast,[0,0,1],.173,.011,crewGold,16,4);
       }
       const skiff=folioSculpt(v,boat,root);
       v.play.push(t=>{
          skiff.position.set((2.856+.687*Math.cos(.743*t+d))*sign,.51+.089*Math.cos(2.11*t+sign),d*1.786);
          skiff.rotation.set(.13*Math.sin(t*1.848),sign*d*.247+(sign===1?Math.PI:0),.174*Math.cos(1.739*t+d));
       });
    }
 }
}
function folioPleat(v){
 const sheet=folioLayer(v,0,0,0,.106);
 const spire=folioLayer(v,0,0,0,.236,.121);
 folioPleatLantern(v,spire);
 for(const [i,b] of CREW_PLEAT_WARDS.entries())folioPleatDistrict(v,sheet,{...b,i});
 folioPleatBoats(v,sheet);
}
