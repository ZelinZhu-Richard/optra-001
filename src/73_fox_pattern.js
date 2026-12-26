/* The Wild Post · cut patterns. All three foxes use the same arrangement
   of mountain and valley folds, with different paper and brush tips. */
const foxPapers=[
 [0xe64c16,0xff8629,0xa12c1c,0x6b2030,0xffcd5c,0x352234,0xfff2cf,0xf7c186],
 [0x116980,0x1da9b1,0x203e68,0x282459,0x66f4e6,0x221c3c,0xe2feec,0x85dacf],
 [0x45346a,0x855198,0x232344,0x361e47,0xffad57,0x18152b,0xffeacb,0xe59399],
 [0xffc568,0xffefbc,0xe66032,0xb43728,0x59bbca,0x302034,0xfff9de,0xfbb15e]
].map(([coat,lit,burn,shade,star,ink,milk,cream])=>({coat,lit,burn,shade,star,ink,milk,cream}));
function foxMask(s,q){
 const {coat,lit,burn,shade,star,ink,milk,cream}=q;
 const crown=[0,.572,-.103],brow=[0,.291,.496],brow2=[0,.095,.635];
 const chin=[0,-.43,.511],snout=[0,-.106,1.03],end=[0,-.261,1.053];
 const back=[0,.126,-.66],throat=[0,-.5,-.252];
 for(const sign of [-1,1]){
    const v=(x,y,z)=>[x*sign,y,z];
    const ear=v(.517,.329,-.203),side=v(.65,.107,.165),p=v(.417,.242,.405);
    const jaw=v(.474,-.276,.22),rim=v(.616,-.073,.213),corner=v(.178,-.037,.578);
    const bridge=v(.175,-.127,.82),mouth=v(.152,-.255,.827);
    s.tri(back,crown,ear,burn).tri(ear,crown,p,lit).tri(crown,brow,p,coat)
     .tri(brow,brow2,p,lit).tri(p,brow2,corner,coat).tri(brow2,bridge,corner,lit)
     .tri(brow2,snout,bridge,coat).tri(snout,end,bridge,cream)
     .tri(end,mouth,bridge,ink).tri(mouth,bridge,corner,milk)
     .tri(corner,p,rim,coat).tri(p,side,rim,burn).tri(p,ear,side,coat)
     .tri(ear,back,side,burn).tri(side,back,jaw,shade).tri(rim,side,jaw,burn)
     .tri(corner,jaw,rim,milk).tri(jaw,corner,mouth,milk).tri(mouth,jaw,chin,cream)
     .tri(chin,mouth,end,milk).tri(back,jaw,throat,shade).tri(jaw,chin,throat,cream);
    // A broad cream cheek tucked behind the eye, with sharp tips.
    const tuft=v(.96,-.064,-.14),low=v(.78,-.362,-.21),cheek=v(.574,-.121,.341);
    s.tri(corner,cheek,jaw,milk).tri(cheek,v(.609,.045,.242),tuft,milk)
     .tri(cheek,tuft,low,cream).tri(jaw,low,cheek,milk)
     .tri(ear,tuft,v(.609,.045,.242),lit).tri(ear,tuft,v(.447,-.16,-.42),coat)
     .tri(low,tuft,v(.447,-.16,-.42),burn).tri(jaw,low,v(.447,-.16,-.42),cream)
     .tri(v(.65,-.102,.313),v(.845,-.10,.04),v(.54,-.164,.368),cream);
    // Narrow bridge and white blaze. Small cut above each eye.
    s.tri([0,.556,-.031],[0,.319,.474],v(.094,.375,.32),milk)
     .tri(v(.108,.216,.561),v(.233,.15,.526),v(.145,.144,.585),star);
    // Outside sweeps up, pupil reflects a fleck of the bright paper.
    const a=v(.139,-.014,.621),b=v(.509,.157,.417),hi=v(.277,.136,.569),lo=v(.334,-.069,.528);
    s.tri(hi,b,a,ink).tri(a,b,lo,ink).tri(b,v(.555,.236,.319),hi,shade)
     .tri(lo,b,v(.535,.067,.373),ink);
    s.tri(v(.222,.015,.599),v(.392,.105,.52),v(.289,-.018,.57),star)
     .tri(v(.392,.105,.52),v(.289,-.018,.57),v(.371,.009,.531),star);
    s.tri(v(.292,.056,.586),v(.332,.082,.569),v(.319,-.022,.568),ink);
    jewel(s,.264*sign,.061,.59,.027,.027,.023,0xffffe0,0xfff2c1,5);
    // Fine whisker marks and paired corners of the smiling mouth.
    s.tri(v(.204,-.145,.733),v(.31,-.126,.572),v(.235,-.172,.7),burn)
     .tri(v(.277,-.184,.629),v(.35,-.165,.531),v(.295,-.202,.598),burn)
     .tri(v(.091,-.255,.919),v(.391,-.221,.404),v(.123,-.286,.871),shade);
 }
 jewel(s,0,-.142,1.006,.182,.132,.145,ink,0x171528,6,.26);
 s.tri([-.124,-.091,1.088],[.021,-.07,1.13],[-.038,-.058,1.117],0xffe6c2);
 // Little gold star in the middle of the blaze.
 s.quad([0,.253,.537],[-.069,.144,.614],[0,.051,.706],[.069,.144,.614],star);
}
function foxEar(s,q,sign){
 const {lit,coat,burn,shade,ink,milk,cream}=q;
 const p=(x,y,z)=>[x*sign,y,z];
 const a=p(-.263,-.06,.124),b=p(.337,-.158,-.042),t=p(.364,.921,-.124);
 const spine=p(.141,.377,.153),back=p(.114,.233,-.277),tip=p(.276,.626,-.023);
 s.tri(a,spine,b,lit).tri(spine,a,tip,milk).tri(spine,tip,b,burn)
  .tri(tip,a,t,ink).tri(tip,t,b,ink).tri(a,t,back,shade).tri(b,t,back,ink)
  .tri(a,b,back,coat).tri(a,back,p(.121,.705,-.168),burn);
 const base=p(-.115,-.08,.167),outer=p(.248,-.098,.053),w=p(.243,.538,.058);
 s.tri(base,spine,outer,cream).tri(base,spine,w,0xf28264).tri(outer,spine,w,shade)
  .tri(p(.031,-.102,.22),p(.138,.203,.18),p(.169,-.095,.172),milk);
}
function foxCoat(s,q){
 const {coat,lit,burn,shade,star,ink,milk,cream}=q;
 const profile=[
   [-1.584,.006,.11,.166],[-1.152,.054,.581,.614],[-.644,-.028,.529,.641],
   [.148,-.02,.588,.616],[.806,.099,.656,.774],[1.191,.124,.591,.74],[1.532,.241,.233,.52]
 ];
 const point=(i,k)=>{
    const [z,h,a,b]=profile[i],t=k*TAU/8;
    return [Math.sin(t)*a,h+Math.cos(t)*b,z];
 };
 for(let i=0;i<profile.length-1;i++)for(let j=0;j<8;j++){
    const k=j>3?7-j:j,up=k===0,belly=k===3;
    const a=point(i,j),b=point(i,j+1),c=point(i+1,j+1),d=point(i+1,j);
    const paper=belly?cream:k===2?burn:up?lit:coat;
    s.tri(a,b,c,paper).tri(a,d,c,belly?milk:up?coat:k===2?shade:i%2?coat:lit);
 }
 for(const sign of [-1,1]){
    const p=(x,y,z)=>[x*sign,y,z];
    // An overlapping white breast, laid over the shoulder seam.
    const v=p(.672,.425,1.21),a=p(.531,.26,1.592),b=p(.497,-.234,1.435);
    const n=[0,.718,1.476],chest=[0,.106,1.811],peak=[0,-.751,1.281];
    s.tri(v,n,a,milk).tri(a,n,chest,cream).tri(b,a,chest,milk)
     .tri(b,chest,peak,cream).tri(v,b,a,cream)
     .tri(v,p(.889,.104,.773),b,milk).tri(v,p(.519,.661,.58),p(.889,.104,.773),milk)
     .tri(p(.883,.096,.791),p(.466,-.393,1.064),b,cream)
     .tri(p(.48,.347,1.581),p(.18,.129,1.774),p(.591,-.136,1.661),milk)
     .tri(p(.195,.141,1.793),p(.471,-.343,1.553),[0,-.539,1.49],milk);
    // Lozenge cuts on the flank, repeated in the tail.
    for(let j=0;j<3;j++){
       const z=-.48+j*.211,h=.207+j*.102;
       s.tri(p(.56,h,z),p(.604,h-.139,z+.158),p(.584,h-.093,z-.022),j===1?star:cream);
    }
 }
}

// Limb patterns lie on the local -y axis. Motion stretches only the axis,
// preserving each facet's cross section all the way through a charge.
function foxShank(s,q,fore,segment){
 const {coat,lit,burn,shade,ink,star}=q;
 const rings=segment===0?[
    [.222,fore?.22:.26],[.004,fore?.307:.404],[-.61,fore?.221:.29],[-1.101,.142]
 ]:segment===1?[[.13,.17],[-.56,.135],[-.72,.121],[-1.114,.108]]:[[.13,.139],[-1.069,.103]];
 for(let i=1;i<rings.length;i++)for(let j=0;j<6;j++){
    const v=(r,k)=>{
       const a=k*TAU/6,[y,h]=rings[r];
       return [Math.sin(a)*h,y,Math.cos(a)*h*(segment?1:1.25)];
    };
    const color=segment===2||segment===1&&i===3?ink:segment===1&&i===2?star:segment?shade:coat;
    const hue=color===coat?j<2?lit:burn:color===ink?shade:color;
    s.quad(v(i-1,j),v(i,j),v(i,j+1),v(i-1,j+1),j%2?hue:color);
 }
}
function foxMitten(s,q){
 jewel(s,0,.063,.069,.192,.16,.283,q.ink,q.shade,6,.54);
 for(const d of [-1,1])s.tri([d*.022,.096,.356],[d*.079,.064,.351],[d*.042,.149,.328],q.cream);
}
// Flat brush pattern, longitudinal stations are also the animation joints.
const brushBands=[0,.47,1.05,1.731,2.403,2.906,3.49,4.13];
function foxBrush(s,q,index){
 const widths=[.214,.371,.548,.744,.698,.583,.318,.009];
 const {coat,lit,burn,shade,star,milk,cream}=q;
 const v=(k,j)=>{
    const a=j*TAU/8+(k%2?.087:0),r=widths[k]*(index===0?1:.866);
    return [Math.cos(a)*r*.86,Math.sin(a)*r,-brushBands[k]];
 };
 for(let k=0;k<brushBands.length-1;k++)for(let j=0;j<8;j++){
    const a=v(k,j),b=v(k,j+1),c=v(k+1,j+1),d=v(k+1,j);
    const g=j<4;
    const p=k>=5?g?milk:cream:g?lit:burn;
    const color=k>=4?g?milk:cream:g?coat:shade;
    s.tri(a,b,d,p).tri(b,c,d,k===3&&j%2===1?star:color);
 }
}
function foxCord(s,q,n){
 const red=0xde2219,low=0x78152a,light=0xff7e36;
 for(const side of [-1,1]){
    const p=(x,y,z)=>[side*x,y,z];
    const offset=-.79+n*.441;
    const band=[p(0,.739,.243+offset),p(.515,.573,.141+offset),p(.701,.036,offset),
      p(.556,-.431,offset-.181),p(0,-.683,offset-.331)];
    for(let i=1;i<band.length;i++){
       const a=band[i-1],b=band[i];
       spar(s,a,b,.055,red,i%2?low:light);
       spar(s,[a[0],a[1],a[2]+.093],[b[0],b[1],b[2]+.093],.019,q.star,light);
    }
 }
}

function kitPin(s){
 s.at(0,.173,1.779,0,Math.PI/2);
 s.ring(9,.31,-.07,.29,.067,0xd14219,0xf69e3a).disc(9,.29,.075,0xce3019);
 stampWax(s,'Star',.23,.089,0xfff9b4);
 for(const d of [-1,1]){
    s.at(0,0,0);
    spar(s,[0,.133,1.883],[d*.643,.573,1.237],.088,0x205678,0x37afbf);
    spar(s,[d*.643,.573,1.237],[d*.316,.855,.723],.086,0x205678,0x2697a9);
 }
}
function kitFan(s,d){
 for(let i=0;i<5;i++){
    const z=.525-.231*i,y=.126+Math.sin(Math.PI*i/5)*.3;
    const a=[0,0,z],b=[d*(3.016-i*.319),y,-i*.643];
    vane(s,a,b,.492,.27,i%2?0xfff3c6:0x66cfc3,i%2?0xffb347:0x207696,0xf04827);
 }
}
