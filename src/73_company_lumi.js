/* Lumi, Mother of Pearl. Eight ribs carry a four-layer Japanese
   umbrella fold. The little lantern between the eyes is the same
   lamp as on the quays. Dimensions here are in metres at half breath. */
const CREW_LUMI_SILK=[0x345891,0x8281c6,0x6bdccf,0xe797c5,0xa3befe,0xc6f8e8,0x5ca9d0,0xffd9c0];
function crewLumiParasol(S){
 const c=CREW_LUMI_SILK;
 S.satin(.347).gilt(.243).lathe([[-.639,3.141],[-.452,5.461],[-.39,6.626],[.07,7.134],[.83,7.013],
    [2.732,6.52],[4.397,5.493],[5.848,4.04],[6.718,2.341],[6.96,.883],[6.997,0]],48,
    (k,n)=>n===1?c[4]:n===2?c[0]:n===3?crewFoil:n===4?c[k%2?6:2]:
       n===10?c[5]:c[[1,4,6,2,5,4,1,3,4,6,2,4][k%12]],0,.064);
 // Enamelled scallops. A split between two flutes catches the last
 // edge of the sun even when the underlying dome is in shadow.
 for(let j=0;j<24;j++){
    const yaw=j*TAU/24;
    S.at(0,0,0,yaw);
    const tip=[0,-1.264+(j%3)*.253,-7.49];
    const rib=[[0,6.928,-1.052],[0,6.781,-2.37],[0,5.915,-4.09],[0,4.426,-5.556],
       [0,2.762,-6.609],[0,.847,-7.081],[0,.071,-7.242],tip];
    S.satin(.041).gilt(.74).line(rib,j%3?.044:.097,j%3?0xc4f5ff:crewGold,4);
    for(const d of [-1,1]){
       const low=[.94*d,.197,-6.601],mid=[.887*d,1.407,-6.58];
       const vein=[.391*d,.356,-7.093];
       S.gilt(.169).tri(rib[4],rib[5],mid,c[d===1?2:5]);
       S.tri(mid,rib[5],vein,c[j%3?4:2]).tri(low,mid,vein,c[d===1?0:6]);
       S.tri(low,vein,tip,c[d===1?1:3]).tri(vein,tip,rib[5],c[j%3?6:4]);
       S.gilt(.832).rod(low,tip,.039,.059,crewGold,4,false);
    }
    if(j%3===0){
       S.gilt(1.452).badge(0,1.172,-7.126,.33,.717,-.188,crewShine,0xffdb88);
       S.gilt(.773).badge(0,2.717,-6.635,.248,.496,-.179,crewGold,0xe68085);
       S.gilt(.351).jewel(0,4.472,-5.589,.159,.15,.132,crewPaper,6,3);
    }else S.gilt(1.311).badge(0,.398,-7.302,.148,.248,-.113,crewShine);
 }
 S.reset().gilt(.949).lathe([[6.592,2.33],[6.884,2.414],[7.076,1.573],[7.268,1.517]],24,
    (k,n)=>n===2?0x623665:crewFoil,0,.077);
}
function crewLumiCrown(S){
 const g=crewGold;
 S.gilt(.72).lathe([[-.312,.969],[.071,1.147],[.29,.966],[1.646,.87],[1.745,1.218],[1.871,1.113],
    [2.26,.589],[2.527,.176],[3.252,.056]],12,(k,n)=>n===3?0x3b4679:n>5?0x775671:g,0,.116);
 S.gilt(1.924).jewel(0,.986,0,1.052,.926,1.052,crewFoil,12,6);
 S.gilt(1.97).jewel(0,3.399,0,.249,.324,.249,0xfff2b4,8,4);
 for(let i=0;i<8;i++){
    S.at(0,0,0,i*TAU/8);
    const tip=[0,1.231,-2.346],foot=[0,-.16,-1.236],heart=[0,.592,-1.669];
    for(const d of [-1,1]){
       const hi=[d*.426,.386,-1.631];
       S.gilt(.552).tri(tip,heart,hi,d===1?0x385f91:0x93588b);
       S.gilt(.313).tri(hi,heart,foot,d===1?0x96cee2:0x78a3e6);
       S.gilt(.954).line([foot,hi,tip],.043,g,5);
    }
    S.gilt(.93).rod([0,.053,-1.015],[0,1.859,-1.102],.071,.064,g,6);
    S.gilt(1.522).jewel(...tip,.119,.14,.114,crewFoil,6,3);
 }
}
function crewLumiFace(g){
 g.joint('root','pearl',0,-1.188,0,S=>{
    S.satin(.873).gilt(.43).lathe([[-2.427,.21],[-2.357,1.267],[-2.013,2.346],[-1.34,3.195],
       [-.44,3.89],[.248,3.95],[1.146,3.591],[1.528,3.106]],
       32,(k,n)=>n===1?crewGold:n===2?0xffd4aa:n===3?0xffdbd3:0xfff4da);
    S.satin(.142).gilt(.24).lathe([[-2.837,.418],[-2.572,1.166],[-2.168,1.972],[-2.154,2.183],[-1.929,2.324]],24,
       (k,n)=>n===1||n===4?crewGold:k%2?0x334574:0x7857b4,0,.107);
    S.gilt(1.477).jewel(0,-2.869,0,.36,.494,.36,0xffda7c,10,5);
    S.gilt(.977).badge(0,-1.994,-2.475,.226,.392,-.216,crewGold);
    S.gilt(.061).line([[-.318,-.798,-3.681],[-.157,-.885,-3.631],[0,-.921,-3.602],
       [.157,-.885,-3.631],[.318,-.798,-3.681]],.042,0x733448,6);
    for(const d of [-1,1]){
       S.at(0,0,0,-d*.606);
       S.gilt(.027).jewel(0,-.722,-3.684,.503,.147,.108,0xf38680,9,3);
       for(let j=0;j<3;j++)S.gilt(.606).jewel(.208*d*(j-1),-.668,-3.791,.047,.046,.037,crewShine,5,2);
    }
 });
 for(const d of [-1,1]){
    g.joint('pearl','eye'+d,1.334*d,-.358,-3.623,S=>{
       S.at(0,0,0,-d*.333);
       S.gilt(.027).jewel(0,0,-.021,.391,.541,.25,0x23203e,14,6);
       S.gilt(.036).jewel(.011*d,-.187,-.174,.219,.211,.093,0x493759,10,4);
       S.gilt(1.347).jewel(-.09,.116,-.246,.094,.106,.039,crewShine,7,3);
       S.gilt(.69).jewel(.093,-.11,-.244,.042,.042,.022,crewFoil,6,2);
       S.gilt(.022).line([[.147*d,.299,-.159],[.433*d,.288,-.061],[.611*d,.439,-.04]],
          [.076,.046,.008],0x372847,5);
    });
 }
}

function crewLumiFlute(i){
 const a=(i+.5)*TAU/16;
 return a+.531*Math.sign(Math.sin(a))*ss(.127,1,Math.cos(a));
}
function crewLumiSkirts(g){
 const n=10;
 for(let i=0;i<16;i++){
    const a=crewLumiFlute(i),swing=i%2;
    const end=swing?.621:.816;
    const key='stream'+i+'-',w=swing?.322:.465;
    for(let j=0;j<=n;j++){
       const y=-end*j;
       const last=j===n;
       g.joint(j?key+(j-1):'root',key+j,j?0:Math.sin(a)*4.883,j?-end:-.281,j?0:-Math.cos(a)*4.883,
          !last?null:S=>{
             S.gilt(1.58).badge(0,y-.126,0,.162,.29,-.093,swing?0xffbb99:0x9cf8ff);
             S.gilt(.743).jewel(0,y+.026,0,.098,.109,.096,crewGold,5,2);
          });
       g.flatY[g.map.get(key+j)]=y;
       if(!j)continue;
       const size=u=>w*(1.12-.914*u+.128*Math.sin(u*21));
       const b=size(j/n),h=size((j-1)/n),up=y+end;
       g.join(key+(j-1),key+j,S=>{
          const v=[0,y,-.096],l=[0,up,-.096];
          S.gilt(j>8?1.125:.119);
          S.quad([-h,up,.053],l,v,[-b,y,.053],swing?0xb274c4:0x3878bf);
          S.quad(l,[h,up,.053],[b,y,.053],v,swing?0xff8fc0:0x5eceda);
          S.gilt(1.247).quad([-.036,up,-.098],[.036,up,-.098],[.036,y,-.098],[-.036,y,-.098],
             swing?0xffe39e:0xabf6f0);
       },(x,v)=>v<y+end*.5);
    }
 }
}
function crewLumiPattern(g){
 g.joint(null,'root');
 g.joint('root','dome',0,0,0,crewLumiParasol);
 g.joint('dome','light',0,7.169,0,crewLumiCrown);
 crewLumiFace(g);
 crewLumiSkirts(g);
}
function crewLumiMake(v){
 const r=crewTailor('mother-of-pearl',crewLumiPattern,0xc4e9ff);
 // Thin-film colour at grazing angles and a pulse up the enamel
 // with each stroke. Preserve dark ink and the gilded trim.
 const mat=r.mesh.material,bind=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 r.tide=mat.userData.u.uMother={value:0};
 mat.onBeforeCompile=s=>{
    bind(s);
    s.fragmentShader='uniform float uMother;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    float incidence=abs(dot(n,v));
    float pearlWave=.75*vPlace.y+2.6*incidence+.42*sin(vPlace.z*.77+vPlace.x*.38)+uMother*.483;
    float nacre=.5+.5*cos(pearlWave);
    float lightBand=pow(nacre,7.);
    vec3 coat=.5+.5*cos(1.824*pearlWave+vec3(2.4,0.,4.2));
    float shell=smoothstep(.097,.594,max(tone.g,tone.b));
    vec3 lustre=coat*(.083+.39*edge)+vec3(.38,.77,.94)*lightBand*.218;
    outgoingLight+=shell*(lustre+.153*tone);
    #include <opaque_fragment>`);
 };
 mat.customProgramCacheKey=()=>key+'-lumi';
 v.sc.add(r.mesh);v.live.push(()=>crewDropRig(r));return r;
}
function crewLumiPose(r,m,q){
 const {j}=r,p=m.pose,t=p.t,k=p.beat;
 const win=m.mode==='out'||m.mode==='won',age=q.t-m.since;
 const high=win?(m.mode==='won'?1:ss(126,525,age)):0;
 r.mesh.position.copy(p);
 j.root.rotation.y=Math.PI-p.yaw;
 j.dome.scale.set(p.r/7.048,p.h/7.249,p.r/7.048);
 j.dome.rotation.x=.034*Math.sin(t*.947);
 j.dome.rotation.z=.041*Math.sin(t*.733);
 j.light.rotation.y=t*.24;
 j.pearl.rotation.x=-.471+.162*Math.sin(.811*t)+high*.206;
 j.pearl.rotation.y=.265*Math.sin(t*.544);
 j.pearl.position.y=-1.192+.133*Math.sin(k-.761);
 const open=m.mode==='call'?ss(354,422,age):1;
 const blink=1-.943*ss(.963,.999,Math.sin(t*1.246+.487));
 for(const d of [-1,1])j['eye'+d].scale.y=(.043+.957*open)*blink;
 for(let i=0;i<16;i++){
    const turn=crewLumiFlute(i),toward=Math.cos(turn),side=Math.sin(turn);
    const out=ss(.139,1,toward);
    for(let n=0;n<10;n++){
       const v=j['stream'+i+'-'+n],wave=k*.807-n*.517+.683*side;
       const flex=(.15*Math.cos(wave+turn)+.066*Math.sin(.731*k-.22*n))*(1-out*.662);
       const tilt=(n?.012:.459+.218*out)+.149*Math.sin(wave)+.116*high*(n<4?1:-.947);
       v.rotation.set(tilt,n?.114*flex:-turn,flex+.053*side,'YXZ');
    }
 }
 r.show.set(ss(0,.13,p.call),0,.396+.133*Math.sin(k)+.238*high,0);
 r.tide.value=k;
}
