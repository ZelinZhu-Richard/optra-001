/* Foldsmith's patterns. The small figures use bone-local sheet
   geometry, one skin apiece, from the bench to the battlefield.
   Their nose points down -Z. Origin is the centre of the ribcage. */
function crewBeastEye(S,x,y,z,R=1){
 const d=Math.sign(x)||1;
 S.jewel(x,y,z,.037*R,.045*R,.031*R,0x171426,8,4);
 S.gilt(1.39).jewel(x+.013*R*d,y+.016*R,z-.021*R,.012*R,.013*R,.011*R,crewShine,6,3).gilt(0);
}
function crewBeastStamp(S,x,y,z,size,c){
 S.hoop([x,y,z],[0,0,1],size,.009,crewGold,12,4);
 S.jewel(x,y,z,size,size,.017,c,9,3);
 S.gilt(1.57).badge(x,y,z-.017,size*.53,size*.86,-.014,crewPaper,crewGold).gilt(0);
}
function crewBeastFeet(g,ram=false){
 for(let i=0;i<4;i++){
    const d=i%2?1:-1,hind=i>=2;
    const x=ram?.142:.096,z=hind?.194:-.189;
    const coat=ram?crewPaper:0xf14a16,cuff=ram?0x553043:0x6c1b32;
    g.joint('body','leg'+i,x*d,-.011,z,S=>{
       const k=hind?.076:-.033;
       S.lathe([[-.214,.037,.041,0,k,crewGold],[-.181,.048,.052,0,k,coat],
          [-.07,ram?.087:.071,.092],[.016,.063,.072],[.062,.014]],6,coat);
       S.plate([0,0,-.051],[.061*d,-.03,.089],[0,-.208,k+.005],.028,cuff,coat);
    });
    g.joint('leg'+i,'ankle'+i,0,-.194,hind?.076:-.033,S=>{
       S.lathe([[-.203,.045,.059,0,-.021,cuff],[-.161,.042,.051,0,-.027,crewGold],
          [-.135,.033,.035,0,-.002,cuff],[.011,.038,.041]],6,cuff);
    });
 }
}
function crewFoxBody(g){
 const red=0xf2440e,wine=0x91192c,amber=0xff961b;
 g.joint('root','body',0,0,0,S=>{
    S.jewel(0,.017,0,.142,.171,.343,red,7,4);
    S.jewel(0,.051,-.191,.184,.192,.164,crewPaper,7,4);
    for(const d of [-1,1]){
       crewLeafFold(S,[0,.162,-.218],[.182*d,.064,-.148],[0,-.14,-.358],
          [.087*d,.027,-.319],crewShine,0xffb358,[.057*d,0,-.045],.005);
       crewLeafFold(S,[0,.146,-.192],[.107*d,.136,-.082],[0,.06,.312],
          [.092*d,-.075,.132],wine,amber,[.095*d,.04,0]);
    }
    crewBeastStamp(S,0,-.038,-.361,.049,wine);
 });
 crewBeastFeet(g);
 g.joint('body','face',0,.144,-.236,S=>{
    S.jewel(0,.087,-.044,.205,.177,.173,red,7,4);
    for(const d of [-1,1]){
       const p=(x,y,z)=>[x*d,y,z];
       crewLeafFold(S,p(0,.073,-.147),p(.253,.11,-.05),p(.103,-.057,-.097),
          p(0,.009,-.322),crewPaper,0xffcf72,[.062*d,.014,-.135]);
       S.plate(p(.014,.248,-.107),p(.217,.106,-.061),p(.02,.068,-.233),.017,red,wine);
       crewBeastEye(S,d*.098,.104,-.181,.972);
    }
    S.badge(0,.174,-.211,.033,.086,-.021,crewShine,amber);
    S.jewel(0,.023,-.311,.045,.029,.031,0x2f142a,6,3);
 });
 for(const d of [-1,1]){
    g.joint('face','ear'+d,d*.119,.184,-.011,S=>{
       crewLeafFold(S,[-.079*d,-.028,-.019],[.104*d,-.037,0],[d*.077,.225,.029],
          [.018*d,.077,-.066],wine,red,[.071*d,.025,-.044],.004);
       S.plate([-.041*d,.012,-.064],[.081*d,.007,-.046],[d*.074,.17,-.017],.01,crewPaper,amber);
    });
 }
 g.joint('body','brush',0,.041,.231,S=>{
    S.strip([[0,0,0],[0,.077,.217],[0,.143,.402]],[.062,.131,.166],[.056,.121,.132],[1,0,0],red,wine,amber);
 });
 g.joint('brush','tip',0,.143,.399,S=>{
    S.strip([[0,0,0],[0,.076,.138],[0,.212,.319]],[.166,.145,0],[.132,.128,0],[1,0,0],crewPaper,amber,crewShine);
    for(const d of [-1,1])S.plate([d*.128,.037,.081],[d*.037,.157,.039],[d*.108,.138,.227],.018,crewShine,red);
 });
}
function crewRamBody(g){
 const wool=0xffe8bb,coal=0x392141,navy=0x292533,top=0xcd7622;
 g.joint('root','body',0,0,0,S=>{
    S.jewel(0,.026,.014,.253,.222,.373,wool,8,5);
    for(const d of [-1,1])for(let j=0;j<4;j++){
       const z=j*.131-.166;
       S.jewel(d*.157,.104,z,.129,.145,.123,j%2?wool:crewShine,6,3);
       crewLeafFold(S,[d*.199,.148,z-.076],[d*.269,.016,z],[d*.209,-.142,z],
          [d*.221,.074,z+.092],j%2?coal:top,crewGold,[d*.096,0,0],.004);
    }
    S.jewel(0,.093,.361,.097,.114,.086,wool,6,4);
 });
 crewBeastFeet(g,true);
 g.joint('body','face',0,.107,-.273,S=>{
    S.lathe([[-.204,.077,.09,0,-.079,coal],[-.124,.143,.167,0,-.121,navy],
       [.052,.207,.192,0,-.034,coal],[.164,.222,.136],[.229,.089]],8,coal);
    for(const d of [-1,1]){
       crewBeastEye(S,d*.119,.012,-.189,1.16);
       const horn=[],r=[];
       for(let k=0;k<=20;k++){
          const a=k*.355-.69,f=1-k/27;
          horn.push([(d*(.177+k*.008)),.077+.233*f*Math.cos(a),.259*f*Math.sin(a)]);
          r.push(.086*f+.01);
       }
       S.strip(horn,r,r,[1,0,0],crewGold,crewBronze,top);
       for(let k=3;k<20;k+=3)S.rod(horn[k-1],horn[k],r[k-1]*1.14,r[k]*1.14,top,7);
       S.gilt(1.85).rod(horn[20],[d*.374,.215,-.039],.035,0,0xffba29,6).gilt(0);
       S.plate([d*.085,.041,-.206],[d*.198,.119,-.117],[d*.078,.114,-.179],.027,crewFoil,top);
       S.jewel(d*.047,-.119,-.282,.023,.014,.018,0xc45e31,6,3);
    }
    crewBeastStamp(S,0,.119,-.191,.067,top);
 });
}

function crewRaptor(g,flame){
 const dark=flame?0xa51036:0x14335a,bright=flame?0xff4b1d:0x158c7a;
 const hot=flame?0xffc32c:0x40ffb9,light=flame?0xff8b2b:crewPaper;
 g.joint('root','body',0,0,0,S=>{
    S.jewel(0,.017,0,.162,.151,.331,bright,8,5);
    S.jewel(0,-.039,-.089,.136,.126,.203,light,7,4);
    for(const d of [-1,1]){
       S.plate([0,.146,-.209],[d*.171,.023,-.081],[0,.062,.37],.042,dark,bright);
       for(let j=-1;j<=1;j++){
          const x=(.087+j*.013)*d;
          S.line([[x,-.093,.119],[x,-.168,.189],[x,-.18,.123]],[.014,.015,0],crewGold,5);
       }
    }
    crewBeastStamp(S,0,-.086,-.286,.056,dark);
 });
 g.joint('body','face',0,.039,-.236,S=>{
    S.jewel(0,.039,-.029,.155,.149,.163,dark,8,5);
    S.jewel(0,.024,-.095,.136,.103,.116,light,7,4);
    for(const d of [-1,1]){
       crewBeastEye(S,.09*d,.041,-.184);
       S.plate([0,.116,-.176],[d*.191,.187,-.053],[.036*d,.038,-.211],.023,bright,dark);
       S.plate([.036*d,.154,-.099],[.11*d,.111,.083],[.086*d,flame?.301:.199,flame?.206:.132],
          .019,hot,bright);
    }
    S.gilt(1.39).strip([[0,.042,-.173],[0,.011,-.272],[0,-.098,-.259]],
       [.054,.037,0],[.058,.027,0],[1,0,0],crewGold,crewBronze,crewFoil).gilt(0);
 });
 for(const d of [-1,1]){
    g.joint('body','arm'+d,d*.092,.064,-.113,S=>{
       const p=(x,y,z)=>[x*d,y,z];
       crewLeafFold(S,p(0,0,0),p(.277,.057,-.11),p(.422,.023,.021),p(.061,-.013,.391),
          bright,dark,[0,.07,0],.008);
       for(let j=0;j<3;j++){
          const x=.132*j;
          crewLeafFold(S,p(x,.023,.026),p(x+.11,.054,.003),p(x+.139,-.043,.394-j*.023),p(x+.033,0,.226),
             j%2?bright:light,dark,[0,.029,0],.005);
       }
    });
    g.joint('arm'+d,'wing'+d,d*.348,.053,-.031,S=>{
       const p=(x,y,z)=>[x*d,y,z];
       crewLeafFold(S,p(-.066,-.02,0),p(.273,-.017,-.057),p(.592,-.083,0),p(.016,-.023,.228),
          dark,bright,[0,.076,0],.009);
       for(let j=0;j<6;j++){
          const tip=p(.221+.11*j,-.088-.012*j,.436-.068*j);
          const start=p(.031*j,0,.169-.035*j);
          const front=p(.108+.042*j,-.013,.128-.027*j);
          crewLeafFold(S,start,front,tip,p(.132+.069*j,-.057,.335-.045*j),
             j%2?bright:light,flame?dark:0x27999b,[0,.058,0],.003);
          S.gilt(1.82).rod(crewLerp3(front,tip,.52),tip,.008,0,hot,4).gilt(0);
       }
    });
 }
 for(let i=-1;i<=1;i++){
    g.joint('body','tail'+i,.052*i,.021,.221,S=>{
       const n=flame?i?.662:.819:.339;
       crewLeafFold(S,[0,.024,0],[.099,.014,.167],[.125*i,-.026,n],[-.114,0,.179],
          i?bright:dark,light,[0,.044,0],.006);
       S.gilt(1.95).line([[0,.047,.066],[.044*i,.051,n*.47],[.125*i,-.022,n]],[.013,.018,.001],hot,5);
    });
    if(flame)g.joint('tail'+i,'ribbon'+i,.125*i,-.026,i?.662:.819,S=>{
       crewLeafFold(S,[0,0,-.086],[.077,0,.107],[0,.095,.451],[-.079,0,.203],bright,hot,[0,.036,0],.007);
       S.gilt(1.73).jewel(0,.068,.174,.046,.033,.096,hot,6,4);
    });
 }
}
function crewCarpBody(g){
 for(const d of [-1,1]){
    const gold=d===1,coat=gold?0xff811d:0x288ff5,trim=gold?0xae2634:0x33217b;
    g.joint('root','fish'+d,0,0,0,S=>{
       S.jewel(0,0,-.024,.164,.176,.351,coat,8,5);
       S.jewel(0,-.071,-.057,.134,.117,.255,crewPaper,7,4);
       S.jewel(0,0,-.246,.137,.126,.152,crewShine,8,4);
       for(const s of [-1,1]){
          crewBeastEye(S,s*.101,.019,-.325,.862);
          S.line([[s*.054,-.066,-.36],[s*.131,-.099,-.434],[s*.243,-.049,-.473]],[.011,.007,0],crewGold,4);
          for(let j=0;j<4;j++){
             const z=.109*j-.177;
             crewLeafFold(S,[0,.151,z],[s*.146,.055,z-.094],[s*.138,-.016,z+.069],
                [0,.138,z+.12],j%2?crewPaper:coat,j%2?coat:trim,[s*.096,.071,0],.005);
          }
       }
       S.plate([0,.114,-.13],[0,.109,.209],[0,.268,.246],.021,trim,crewGold);
       S.gilt(1.66).jewel(0,.113,-.287,.039,.021,.073,coat,6,3);
    });
    for(const s of [-1,1])g.joint('fish'+d,'fin'+d+','+s,.112*s,-.021,-.122,S=>{
       crewLeafFold(S,[0,0,0],[s*.157,.039,.046],[s*.206,.021,.226],[s*.062,-.013,.137],
          coat,crewPaper,[0,.046,0],.005);
    });
    g.joint('fish'+d,'tail'+d,0,0,.177,S=>{
       S.jewel(0,0,.074,.081,.092,.142,trim,6,4);
       for(const s of [-1,1]){
          crewLeafFold(S,[0,0,.107],[0,.117*s,.211],[0,.184*s,.466],[0,.016*s,.324],
             coat,crewPaper,[.043*s,0,0],.008);
          S.gilt(1.71).rod([0,.039*s,.312],[0,.184*s,.466],.016,.001,crewGold,4).gilt(0);
       }
    });
 }
}

function crewDragonflyBody(g){
 const blue=0x0f536f,green=0x1ddcb4;
 g.joint('root','body',0,0,0,S=>{
    S.jewel(0,0,0,.101,.1,.276,blue,8,5);
    for(let i=0;i<4;i++)S.hoop([0,0,.104-i*.077],[0,0,1],.097,.014,i%2?crewGold:green,9,4);
    for(const d of [-1,1])for(let k=-1;k<=1;k++){
       const z=.114*k;
       S.line([[.046*d,-.057,z],[.159*d,-.147,z*1.5],[.115*d,-.23,z*2]],[.014,.012,0],blue,4);
    }
 });
 g.joint('body','face',0,.017,-.239,S=>{
    S.jewel(0,0,0,.15,.113,.117,0x073559,7,4);
    for(const d of [-1,1]){
       S.gilt(1.84).jewel(.119*d,.018,-.024,.086,.096,.097,green,9,5).gilt(0);
       crewBeastEye(S,.123*d,.024,-.109,1.103);
       S.line([[.051*d,.096,-.011],[.086*d,.182,-.083],[.144*d,.22,-.109]],[.009,.007,.004],crewGold,4);
       S.jewel(.144*d,.22,-.109,.013,.013,.013,crewShine,5,3);
    }
    crewBeastStamp(S,0,.024,-.131,.048,blue);
 });
 for(const d of [-1,1])for(const k of [-1,1]){
    g.joint('body','wing'+d+','+k,.059*d,.053,.081*k,S=>{
       const p=(x,y,z)=>[x*d,y,z*k];
       const a=p(0,0,0),f=p(.498,.063,.201),h=p(.717,.014,.062);
       const t=p(k>0?.743:.924,.042,.233),spine=p(.361,.056,.096);
       crewLeafFold(S,a,f,t,h,k>0?green:0x6bffe1,0x147eac,[0,.074,0],.007);
       S.line([a,f,t,h,a],[.011,.009,.008,.005,.009],crewGold,4);
       S.line([f,spine,h],.004,crewFoil,4);
       S.gilt(2).jewel(d*.709,.067,.151*k,.051,.017,.031,crewShine,7,3);
    });
 }
 for(let i=0;i<6;i++){
    g.joint(i?'joint'+(i-1):'body','joint'+i,0,0,i?.128:.167,S=>{
       const r=.059-i*.006;
       S.rod([0,0,-.006],[0,0,.148],r,r*.83,i%2?green:blue,7);
       S.gilt(1.96).hoop([0,0,.11],[0,0,1],r,.008,crewGold,7,4);
       if(i===5)S.jewel(0,0,.152,.043,.039,.092,green,6,4);
    });
 }
}

function crewMantaBody(g){
 const blue=0x3c4eb5,ink=0x1a1c5d,glow=0x79c5ff;
 g.joint('root','body',0,0,0,S=>{
    S.jewel(0,.021,0,.351,.124,.484,blue,8,5);
    S.jewel(0,-.045,-.04,.314,.095,.432,crewPaper,8,5);
    for(const s of [-1,1]){
       const p=(x,y,z)=>[x*s,y,z];
       crewBeastEye(S,s*.215,-.023,-.382,1.17);
       S.strip([p(.177,0,-.245),p(.213,.016,-.397),p(.147,.073,-.517),p(.081,.109,-.647)],
          [.085,.073,.034,0],[.056,.04,.021,0],[0,1,0],ink,blue,crewFoil);
       crewLeafFold(S,p(0,.101,-.322),p(.343,.019,-.173),p(0,.091,.375),
          p(.086,.149,.08),ink,blue,[s*.083,.134,0],.006);
       for(let i=0;i<3;i++)S.line([p(.064,-.135,-.146+i*.069),p(.176,-.102,-.197+i*.075)],
          [.009,.003],ink,4);
    }
    S.gilt(1.97).jewel(0,.162,-.091,.067,.046,.137,glow,7,4);
 });
 for(const s of [-1,1]){
    g.joint('body','arm'+s,s*.237,0,-.065,S=>{
       const p=(x,y,z)=>[x*s,y,z];
       crewLeafFold(S,p(-.086,.057,-.274),p(.452,.011,-.207),p(.487,.009,.178),
          p(-.137,.027,.452),blue,ink,[0,.096,0],.008);
       S.plate(p(-.076,.016,-.27),p(.479,.019,-.214),p(.214,-.021,.237),.034,glow,crewPaper);
       for(let i=0;i<6;i++){
          const r=i%2?.029:.017;
          S.gilt(1.72).jewel((.043+i*.073)*s,.096-i*.009,-.186+Math.sin(i*2)*.047,r,r*.5,r,i%2?glow:crewFoil,6,3);
       }
    });
    g.joint('arm'+s,'wing'+s,s*.433,.012,-.051,S=>{
       const p=(x,y,z)=>[x*s,y,z];
       crewLeafFold(S,p(-.079,0,-.151),p(.147,.011,-.23),p(.634,.044,-.391),p(.007,-.007,.241),
          0x5075d6,blue,[0,.044,0],.007);
       S.gilt(1.68).line([p(.056,.011,.137),p(.243,.031,.021),p(.634,.044,-.391)],[.006,.023,.002],glow,5);
    });
 }
 for(let i=0;i<5;i++){
    g.joint(i?'joint'+(i-1):'body','joint'+i,0,0,i?.211:.296,S=>{
       const r=.042-i*.006;
       S.rod([0,0,-.018],[0,0,.221],r,r*.79,i%2?blue:ink,6);
       S.gilt(1.83).hoop([0,0,.086],[0,0,1],r,.011,glow,8,4);
       if(i===4)S.jewel(0,0,.21,.031,.032,.074,crewGold,7,4);
    });
 }
}
function crewTortoiseBody(g){
 const jade=0x136357,deep=0x173948;
 g.joint('root','body',0,0,0,S=>{
    S.lathe([[-.169,.123,.219,0,0,crewPaper],[-.131,.32,.337,0,0,crewOld],
       [-.024,.412,.448,0,0,jade],[.02,.388,.423],[.081,.319,.349,0,0,deep],[.137,0,0]],9,deep);
    crewShellFace(S,jade,crewGold);
    S.reset().rod([0,0,.304],[0,-.055,.554],.072,0,jade,6);
 });
 g.joint('body','face',0,-.017,-.327,S=>{
    S.jewel(0,0,-.125,.159,.133,.192,jade,8,5);
    S.jewel(0,-.068,-.165,.143,.08,.153,crewPaper,7,4);
    for(const s of [-1,1]){
       crewBeastEye(S,.111*s,.013,-.248,1.08);
       S.plate([0,.093,-.231],[.124*s,.081,-.214],[0,.101,-.079],.026,crewOld,crewGold);
    }
    S.gilt(1.7).jewel(0,.111,-.18,.053,.052,.047,0xffb42e,7,4);
 });
 for(let i=0;i<4;i++){
    const s=i%2?1:-1;
    g.joint('body','leg'+i,.203*s,-.076,i<2?-.197:.189,S=>{
       S.strip([[0,0,0],[.131*s,-.043,0],[.182*s,-.126,-.027],[.187*s,-.244,-.048]],
          [.065,.101,.085,.069],[.067,.095,.08,.084],[0,0,1],jade,deep,crewGold);
       for(let k=-1;k<=1;k++){
          const x=.184*s+.046*k;
          S.rod([x,-.219,-.074],[x,-.258,-.174],.03,0,crewFoil,5);
       }
    });
 }
}
function crewBeastRig(role){
 const r=crewTailor('living-fold-'+role,g=>{
    g.joint(null,'root');
    if(role===0)crewFoxBody(g);
    else if(role===1||role===4)crewRaptor(g,role===4);
    else if(role===2)crewCarpBody(g);
    else if(role===3)crewRamBody(g);
    else if(role===5)crewDragonflyBody(g);
    else if(role===6)crewMantaBody(g);
    else crewTortoiseBody(g);
 },CREW_BEASTS[role].tone);
 r.role=role;
 return r;
}

// Open from the paper's spine, then ease weight back into the paws.
// Each hinge receives an absolute pose. Sampling in reverse is valid.
function crewBeastPose(r,b,time,scale=1,rest=false){
 const i=r.role,{j,mesh,root}=r,d=b.dive,age=b.age??100;
 const t=time+i*.749,phase=d?d.age-d.at:-90;
 const opening=ss(0,33,age),close=rest?1:d?ss(51,26,phase):ss(CREW_BEAST_TIME,CREW_BEAST_TIME-42,age);
 const lunge=d?ss(-29,-5,phase)*ss(37,14,phase):0;
 const spread=opening*close,flare=(b.glow||0)/45;
 const size=scale*(1+lunge*.48+flare*.18)*(1+.116*Math.sin(Math.PI*spread));
 mesh.position.set(b.x,b.y,b.z);
 mesh.visible=spread>.004;
 root.rotation.set(clamp(b.pitch||0,-.89,.89)*.71,b.yaw,
    .06*Math.sin(t*2.43)+lunge*(i%2?.42:-.32),'YXZ');
 root.scale.set(size*(.034+.966*spread),size*(.13+.87*spread),size*(.29+.71*spread));
 r.show.set(ss(0,.4,spread),.12*flare,.226+.774*Math.max(flare,lunge,1-spread),0);
 const sway=Math.sin(2.64*t);
 if(j.body)j.body.rotation.set(.063*sway,0,.036*sway);
 if(j.face)j.face.rotation.set(.13*Math.sin(t*3.46)-.27*lunge,.167*Math.cos(t*2.081),-.056*sway);
 if(i===0||i===3||i===7){
    const gait=rest?.04:i===7?.42:.79,cycle=t*(i===7?5.38:13.417);
    const lift=i===7?.004:.041;
    j.body.position.y=(rest?.013*sway:Math.sin(cycle*2)*lift)-(i===3?.04:0)*lunge;
    for(let n=0;n<4;n++){
       const arc=cycle+n*Math.PI+(n>1?1.617:0);
       j['leg'+n].rotation.set(gait*Math.sin(arc)+(n<2?1:-1)*.806*lunge,0,
          (n%2?1:-1)*(i===7?.089:.186)*(1-spread));
       if(i!==7)j['ankle'+n].rotation.x=-gait*(.29+.42*Math.cos(arc));
    }
    if(i===0){
       j.brush.rotation.set(-.26+.156*sway,Math.sin(t*4.167)*.51,0);
       j.tip.rotation.set(.126*Math.sin(t*3.611),Math.sin(t*4.167-1.14)*.29,0);
       for(const s of [-1,1])j['ear'+s].rotation.x=-.18+.249*Math.max(0,Math.sin(t*5+s))**5-.43*lunge;
    }
    if(i===7)j.face.position.z=-.327+.038*Math.sin(t*2.77)+.222*lunge;
 }else if(i===2){
    for(const s of [-1,1]){
       const fish=j['fish'+s],u=t*2.462+s*Math.PI/2;
       fish.position.set(.441*Math.sin(u),.276*s+.117*Math.sin(u*2+s),.428*Math.cos(u));
       fish.rotation.set(.381*Math.cos(u*2+s),u-Math.PI/2,.227*Math.sin(u));
       fish.rotation.order='YXZ';
       j['tail'+s].rotation.y=.678*Math.sin(11.4*t+s);
       for(const a of [-1,1])j['fin'+s+','+a].rotation.z=a*.381*Math.sin(t*8+s);
    }
 }else{
    const bug=i===5,ray=i===6;
    const speed=ray?3.81:bug?71:i===1?15.02:9.32;
    const stroke=t*speed;
    j.body.position.y=.061*Math.cos(stroke);
    for(const s of [-1,1]){
       if(bug){
          for(const k of [-1,1])j['wing'+s+','+k].rotation.set(.136,-s*k*.264,
             s*(.183+.437*Math.sin(stroke+k*1.441)-(1-spread)*1.28));
       }else{
          j['arm'+s].rotation.z=s*(.087+(ray?.491:.692)*Math.sin(stroke)-.398*lunge);
          j['wing'+s].rotation.set(.087,-s*(.163+lunge*.53),s*((ray?.61:.457)*Math.sin(stroke-1.12)-.13+(1-spread)*1.317));
       }
    }
    if(ray||bug){
       for(let n=0;n<(bug?6:5);n++)j['joint'+n].rotation.set(
          -.087+.123*Math.sin(t*4.71-n*.617),.192*Math.cos(t*4.33-n*.561),0);
    }else for(let k=-1;k<=1;k++){
       j['tail'+k].rotation.set(.137+.223*Math.sin(6.23*t+k),k*.304+.151*sway,k*.087);
       if(i===4)j['ribbon'+k].rotation.set(.384*Math.sin(t*6.23+k-1.7),.294*sway,0);
    }
 }
}
