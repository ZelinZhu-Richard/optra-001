/* Ida's last pattern. The seal, envelope, neck, three ranks of
   primaries and streaming address ribbons share one skinned sheet.
   The same hinges play forwards and backwards on the shore and in
   combat. As on the other paper figures the beak points down -Z. */
function crewLetterwingRig(gold=false){
 const cream=0xfff5d5,white=0xfffdf0,shade=0xecc07e,red=0xd9291e,ink=0x1a2542;
 const edge=gold?0xffb52a:0x203354,inner=gold?0xa82823:0x41618c;
 const goldfoil=gold?0xffe54a:0xffcd57;
 const r=crewTailor('letterwing-'+(+gold),g=>{
    g.joint(null,'root');
    g.joint('root','paper',0,0,-.09,S=>{
       S.quad([-.52,-.334,0],[.52,-.334,0],[.52,.334,0],[-.52,.334,0],shade,7);
       S.quad([-.524,-.329,-.024],[.524,-.329,-.024],[.225,-.022,-.026],[-.225,-.022,-.026],cream,7);
       for(const d of [-1,1]){
          S.tri([d*.523,-.334,-.018],[d*.523,.334,-.018],[d*.037,.024,-.031],white,7);
          S.gilt(1.39).rod([d*.491,-.296,-.034],[d*.491,.281,-.034],.009,.009,goldfoil,4).gilt(0);
       }
    });
    g.joint('paper','flap',0,.334,-.037,S=>{
       S.tri([-.523,0,0],[.523,0,0],[0,-.441,-.027],white);
       S.line([[-.51,-.006,-.013],[0,-.437,-.037],[.51,-.006,-.013]],[.018,.012,.018],goldfoil,5);
       S.jewel(0,-.392,-.068,.124,.121,.044,red,11,4);
       S.gilt(1.65).hoop([0,-.392,-.101],[0,0,1],.094,.0058,goldfoil,21,5);
       // The stamp is a tiny impression of the bird.
       for(const d of [-1,1]){
          S.tri([0,-.374,-.116],[.076*d,-.354,-.111],[.047*d,-.404,-.113],goldfoil);
          S.tri([0,-.374,-.116],[.047*d,-.404,-.113],[0,-.423,-.116],cream);
       }
       S.line([[-.044,-.349,-.117],[0,-.334,-.115],[0,-.416,-.118],[.013,-.449,-.116]],
          [.002,.009,.011,.001],crewFoil,4);
       for(const d of [-1,1])for(let i=0;i<5;i++){
          const x=(.171+i*.061)*d;
          S.quad([x,-.062,-.018],[x,-.068,-.018],[x-.042*d,-.099,-.018],[x-.042*d,-.093,-.018],shade,7);
       }
    });
    g.joint('root','spine',0,0,0,S=>{
       for(const d of [-1,1]){
          const p=(x,y,z)=>[x*d,y,z];
          crewLeafFold(S,p(0,.094,-.464),p(.253,.082,-.039),p(0,.034,.579),p(.084,-.202,.127),
             white,cream,p(.117,-.08,0),.009);
          crewLeafFold(S,p(0,-.105,-.364),p(.158,.022,-.177),p(0,-.044,.449),p(.037,-.221,.097),
             cream,shade,p(.086,-.074,0));
          S.gilt(1.36).line([p(0,.108,-.459),p(.246,.083,-.023),p(0,.056,.58)],
             [.014,.011,.003],goldfoil,5).gilt(0);
          S.plate(p(.012,.175,.047),p(.171,.092,-.237),p(.024,.117,-.396),.027,white,cream);
       }
       crewBeastStamp(S,0,-.077,-.357,.087,red);
       S.gilt(1.47).badge(0,-.047,-.377,.029,.083,-.018,goldfoil,red);
    });
    g.joint('spine','neck',0,.024,-.296,S=>{
       S.strip([[0,-.071,0],[0,.136,-.144],[0,.376,-.206],[0,.56,-.156]],
          [.088,.107,.071,.066],[.114,.107,.076,.058],[1,0,0],cream,shade,goldfoil);
       for(const d of [-1,1]){
          S.plate([.098*d,.117,-.154],[.061*d,.421,-.216],[.101*d,.082,-.049],.011,white,cream);
          S.line([[.086*d,.145,-.189],[.047*d,.369,-.258],[.043*d,.577,-.204]],[.02,.014,.009],ink,5);
       }
    });
    g.joint('neck','throat',0,.539,-.158,S=>{
       S.strip([[0,-.036,-.012],[0,.158,.054],[0,.252,-.028],[0,.287,-.186]],
          [.063,.057,.067,.083],[.071,.065,.073,.078],[1,0,0],white,cream,shade);
       for(const d of [-1,1])S.line([[.042*d,-.016,-.045],[.044*d,.132,.008],[.05*d,.221,-.063],[.061*d,.237,-.137]],
          [.012,.01,.009,.013],ink,5);
    });
    g.joint('throat','crown',0,.279,-.162,S=>{
       S.jewel(0,.018,-.011,.132,.119,.165,white,7,4);
       S.jewel(0,.091,-.009,.106,.066,.112,red,9,4);
       for(const d of [-1,1]){
          const p=(x,y,z)=>[x*d,y,z];
          crewLeafFold(S,p(0,.015,-.127),p(.061,.016,-.113),p(.002,-.049,-.563),p(.044,-.055,-.137),
             ink,goldfoil,p(.019,-.004,-.012),.004);
          S.plate(p(.046,.03,-.14),p(.111,.072,-.003),p(.047,.068,.179),.026,ink,inner);
          crewBeastEye(S,.089*d,.039,-.098,.68);
          S.plate(p(.032,.108,.014),p(.062,.103,.117),p(.039,.189,.324),.013,red,goldfoil);
          S.gilt(1.57).rod(p(.068,.082,-.053),p(.11,.074,.021),.009,.012,goldfoil,5).gilt(0);
       }
    });
    for(const d of [-1,1])crewLetterwingSide(g,d,white,cream,red,edge,inner,goldfoil);
 },gold?0xffbe41:0xffe6a1);
 r.gold=gold;
 return r;
}
function crewLetterwingSide(g,d,white,cream,red,edge,inner,foil){
 const p=(x,y,z)=>[x*d,y,z];
 g.joint('spine','shoulder'+d,.14*d,.073,-.181,S=>{
    crewLeafFold(S,p(-.097,.029,0),p(.604,.094,-.179),p(.765,.018,.453),p(.028,-.037,.616),
       white,cream,p(.089,.103,.057),.008);
    for(let i=0;i<5;i++){
       const k=i*.117;
       crewLeafFold(S,p(k,.031,.167-i*.04),p(k+.174,.061,.146-i*.032),
          p(.202+i*.156,-.048,.769-i*.056),p(k+.061,-.01,.632-i*.034),
          i%2?cream:white,i===4?inner:cream,p(.026,.089,.011),.004);
    }
    S.gilt(1.59).line([p(0,.041,-.02),p(.323,.096,-.111),p(.612,.091,-.179)],
       [.012,.018,.013],foil,5).gilt(0);
 });
 g.joint('shoulder'+d,'elbow'+d,.592*d,.089,-.133,S=>{
    crewLeafFold(S,p(-.079,.023,-.048),p(.477,.008,-.054),p(.94,-.057,.188),p(.092,-.016,.513),
       white,cream,p(.031,.098,.061),.011);
    for(let i=0;i<9;i++){
       const t=i/8;
       const v=p(.249+t*.977,-.153+.105*t,.836-t*.444-.14*t*t);
       const start=p(.057*t+i*.041,0,.364-(i*.049));
       const a=p(.112+i*.058,.034,.303-i*.04);
       const b=p(.039+i*.102,-.072,.643-i*.05);
       const mid=crewLerp3(start,v,.584);
       crewLeafFold(S,start,a,v,b,i%3?edge:inner,edge,[0,.038,.031],.004);
       crewLeafFold(S,start,a,crewLerp3(start,v,.679),crewLerp3(start,b,.66),
          i%2?cream:white,cream,[0,.073,.013],.003);
       S.gilt(1.65).rod(mid,v,.009,.001,foil,4).gilt(0);
    }
    S.plate(p(.041,.056,-.006),p(.62,.018,.036),p(.39,.094,.17),.019,red,foil);
 });
 g.joint('elbow'+d,'end'+d,1.213*d,-.052,.253);
 g.joint('spine','train'+d,.056*d,.044,.352,S=>{
    for(let i=0;i<3;i++){
       const a=i*.128;
       crewLeafFold(S,p(.01*i,0,0),p(a+.132,.031,.277),p(a+.103,-.012,.901-.14*i),
          p(a-.057,-.007,.401),i===2?edge:white,i?inner:cream,[0,.077,.06],.009);
    }
 });
 for(let i=0;i<4;i++){
    const parent=i?'silk'+d+'-'+(i-1):'train'+d;
    g.joint(parent,'silk'+d+'-'+i,i?0:d*.153,i?0:-.043,i?.346:.442,S=>{
       const end=i===3?.004:.057;
       S.strip([[0,0,-.014],[0,.009,.167],[0,0,.351]],[.056,.061,end],[.014,.009,.006],[1,0,0],red,inner,foil);
       S.gilt(1.83).badge(0,.018,.171,.032,.063,.016,foil,crewPaper);
    });
 }
}
function crewLetterwingPose(r,n,time,scale=1){
 const {mesh,j,root}=r,x=sat(n.open),s=ss(.046,.934,x);
 const fold=1-ss(.194,.54,x);
 const wave=Math.sin(time*6.19),bank=n.bank||0,diving=n.path?.attack;
 mesh.position.set(n.x,n.y,n.z);mesh.visible=true;
 root.rotation.set(clamp(n.pitch||0,-1.26,1.26)*.86,n.yaw,bank,'YXZ');
 root.scale.setScalar(scale);
 j.paper.scale.setScalar(Math.max(.0001,fold));
 j.paper.rotation.set(-1.037*(1-fold),0,(1-fold)*1.338);
 j.flap.rotation.x=ss(0,.36,x)*2.58;
 j.spine.scale.set(Math.max(.0001,s),Math.max(.0001,ss(.169,.91,x)),Math.max(.0001,s));
 j.spine.rotation.x=.069*wave-(1-s)*.513;
 j.neck.rotation.x=lerp(-.223,diving?-1.21:-.541,s)+.101*Math.sin(3.628*time);
 j.throat.rotation.x=-.327+.117*wave;
 j.crown.rotation.set((diving?1.516:.77)+.066*Math.sin(time*5.56),.237*Math.sin(time*1.78),-.069*wave);
 for(const d of [-1,1]){
    j['shoulder'+d].rotation.set(.093*wave,1.27*d*(1-s),d*((1-s)*1.42+s*(.263+.467*wave)));
    j['elbow'+d].rotation.set(.035,-.14*d,d*(1.618*(1-s)+s*(-.173+.544*Math.sin(time*6.19-1.214))));
    j['train'+d].rotation.set(.077+.194*Math.sin(time*4.162+d*.12),d*(1-s)*.233,d*.191);
    for(let k=0;k<4;k++){
       const t=time*6.19-.616*k+d*.237;
       j['silk'+d+'-'+k].rotation.set(.181*Math.sin(t),.173*Math.cos(t*1.29)+d*.036,d*.172*Math.sin(t));
    }
 }
 r.show.set(n.opacity??1,0,.257+.641*(n.light||0),0);
 r.aperture.w=0;r.secondAperture.w=0;
}
