/* Blackfin, made from the carbon paper between the letters. The jaw
   hinges, cuts on the gill covers and the curve of every paper rib travel
   with the same single skin, including when we turn across the sun. */
const finBlack=0x0f1022,finLake=0x192a4e,finNight=0x311736,finEdge=0x52538b;
const finWine=0x811336,finRed=0xff391b,finAmber=0xffab33,finBone=0xffdd9c;
function finIvory(s,sign){
 // The facing edges are offset so the paper teeth interleave on the snap.
 const lip=a=>[Math.sin(a)*1.137,(.018+Math.cos(a)*.039)*sign,.61+1.364*Math.cos(a)];
 let last=lip(-1.571);
 for(let i=0;i<14;i++){
    const a=(i-6)*Math.PI/14,q=lip(a),w=lip(a-.103),k=lip(a-.158);
    const deep=i===3||i===10,j=deep?.558:i%2?.197:.286;
    const e=sign===1?w:k;
    const point=[e[0]*.839,-sign*j,e[2]-.088];
    const peak=[e[0]*1.044,-.029*sign,e[2]+.032];
    s.gilt(.427).tri(last,point,peak,deep?finBone:0xf4a369)
       .tri(peak,point,q,deep?0xff8c38:0xbb5241)
       .tri(last,q,point,finWine);
    if(i%2===0)s.gilt(1.42).tri(last,peak,q,finRed);
    last=q;
 }
 s.gilt(0);
}
function finJaw(s,sign,free=false){
 const down=sign<0,tip=down?.74:1;
 const row=(a,i)=>{
    const w=[1.19,1.26,.963,.2][i];
    const y=[.002,.183,.568,1.19][i]*sign;
    const z=[1.4,1.426,1.286,.652][i];
    return [Math.sin(a)*w,y*(1-.314*Math.cos(a))*tip,.61+z*Math.cos(a)-i*i*.04];
 };
 for(let i=0;i<16;i++){
    const a=(i-8)*Math.PI/16,b=a+Math.PI/16;
    for(let j=0;j<3;j++){
       const p=row(a,j),q=row(b,j),r=row(a,j+1),v=row(b,j+1);
       const dark=down?finNight:finBlack;
       const first=j===0?(i%4===0?finAmber:finRed):j===1?(i%2?dark:finLake):finBlack;
       const second=j===0?finWine:j===1?finNight:i%3?dark:finLake;
       s.gilt(j===0?1.44:.113).tri(p,q,r,first).tri(q,r,v,second);
    }
    s.gilt(0).tri(row(a,0),row(b,0),[0,sign*.134,.071],i%2?0x360d23:0x54112a)
       .tri(row(a,3),row(b,3),[0,sign*.471,-.53],finLake);
 }
 for(const d of [-1,1]){
    for(let j=0;j<3;j++){
       const y=sign*j*.247*tip;
       const m=(x,h,z)=>[x*d,y+h*tip*sign,z];
       const a=m(1.19-.14*j,.047,.749),b=m(1.33,.34,-.412);
       const c=m(1.49+.316*j,.333+j*.13,-1.261),f=m(.81,.416,.865);
       crewLeafFold(s,a,b,c,f,j===1?finWine:finLake,finNight,[.196*d,.05,0]);
    }
 }
 if(down){
    if(free){
       s.gilt(.906).line([[0,-.232,1.927],[0,-.455,1.869],[0,-.552,1.761],[0,-.355,1.611]],
          [.091,.071,.063,.057],0xdc5125,6);
       s.gilt(0).jewel(0,-.265,1.914,.107,.114,.077,0x602739,8,4);
    }
    for(const d of [-1,1]){
       crewLeafFold(s,[0,-.33,1.877],[d*.604,-.266,1.671],[d*.383,-1.023,.146],
          [0,-.79,.473],finLake,finBlack,[0,-.087,.198]);
       s.line([[0,-.288,1.932],[d*.689,-.24,1.846],[d*1.226,-.225,1.112]],[.033,.052,.018],finAmber,5);
    }
 }else finMask(s,free);
 if(!free)finIvory(s,sign);
}
function finMask(s,free=false){
 for(const d of [-1,1]){
    const p=(a,b,c)=>[a*d,b,c];
    const A=p(.234,.277,1.989),B=p(.772,.647,1.777);
    const C=p(1.556,1.122,.892),D=p(1.217,.227,1.057);
    crewLeafFold(s,A,B,C,D,finWine,finNight,[d*.136,-.124,.13]);
    if(free)finKindEye(s,d);
    else{
    const eye1=p(.292,.363,2.022),eye2=p(1.369,.888,1.29),eye3=p(.949,.326,1.67);
    s.gilt(1.97).tri(eye1,eye2,eye3,finRed);
    s.gilt(3.8).tri(p(.368,.391,2.023),p(1.284,.797,1.45),p(.859,.391,1.819),finBone);
    s.gilt(.1).tri(p(.743,.57,1.94),p(.816,.384,1.945),p(.848,.633,1.885),finBlack);
    }
    const low=p(.198,.409,2.06),arch=p(.596,.835,1.755),high=p(1.94,1.418,.366);
    crewLeafFold(s,low,arch,high,p(.941,.701,1.698),finLake,finBlack,[d*.07,.154,.144]);
    s.gilt(1.36).line([low,p(1.087,.81,1.592),high],[.021,.054,.016],finAmber,4);
    s.gilt(.168);
    crewLeafFold(s,p(.375,.711,1.47),p(.962,.792,.162),p(1.486,2.053,-1.443),
       p(.562,1.226,.36),finEdge,finLake,[d*.046,.328,.316]);
    crewLeafFold(s,p(.173,.9,.421),p(.864,.949,.01),p(1.133,2.293,-1.699),
       p(.596,1.814,.174),finWine,finBlack,[0,.179,.098]);
    s.gilt(1.61).line([p(.68,1.381,.61),p(1.082,1.742,-.275),p(1.486,2.053,-1.443)],
       [.022,.068,.011],finRed,5);
 }
 s.gilt(.09);
 crewLeafFold(s,[0,.116,2.066],[-.513,.924,1.573],[0,1.551,-.728],
    [.513,.924,1.573],finLake,finBlack,[0,.412,.566]);
 // A broken postmark above the eyes.
 s.gilt(.442).rod([0,.765,1.743],[0,.829,1.842],.324,.271,finWine,12);
 s.gilt(1.525).hoop([0,.822,1.87],[0,.536,.814],.237,.027,finRed,17,5,.12,5.428);
 s.gilt(2.37).tri([.138,1.096,1.753],[-.102,.817,1.875],[.065,.844,1.883],finAmber)
   .tri([-.126,.553,2.03],[.085,.86,1.889],[-.101,.852,1.872],finAmber);
 s.gilt(0);
}

function finEar(s,d){
 const p=(x,y,z)=>[d*x,y,z];
 // Pleats run all the way back to the gill, so light catches alternate faces.
 for(let i=0;i<7;i++){
    const k=i/6;
    const x=.63+2.787*Math.sin((1-k)*1.27+.193),y=1.452-2.623*k;
    const a=p(0,.198-k*.477,.154-k*.289);
    const b=p(.455+x*.42,y*.704+.227,-1.06-1.117*k);
    const c=p(x,y+.47-.817*k,-1.366-2.461*k);
    const h=p(x*.616,y*.367-.205,-1.34-1.454*k);
    const x0=p(.264,y*.18,-.1);
    s.gilt(.161);
    crewLeafFold(s,a,b,c,h,[finWine,finBlack,finLake][i%3],i%2?finNight:finLake,[.54*d,.072,-.18]);
    s.gilt(.673).tri(b,c,p(x*.793,y*.934+.14-.54*k,-1.267-2.235*k),i%3?finRed:finAmber);
    s.gilt(1.162).line([x0,b,c],[.012,.041,.002],i%2?finRed:finAmber,4);
 }
 s.gilt(.327);
 crewLeafFold(s,p(0,.051,.323),p(.742,.59,.044),p(.954,1.411,-.716),
    p(.621,-.596,-.41),finLake,finBlack,[.36*d,.048,.047]);
 for(let j=0;j<3;j++){
    s.gilt(2.1).line([p(.347+j*.13,.446,.198),p(.51+j*.17,-.024,.127-j*.158),
       p(.381+j*.19,-.377,-.209-j*.134)],[.002,.068,.001],j?finRed:finAmber,4);
 }
}
const finRibs=18,finPitch=1.064;
function finWidth(i){return .133+1.13*(1-ss(1.21,finRibs,i))+.096*Math.sin(i*.874);}
function finSpine(g){
 const point=(k,i)=>{
    const a=k*TAU/12,w=finWidth(i);
    return [Math.sin(a)*w,Math.cos(a)*w*.864,-i*finPitch];
 };
 for(let i=0;i<=finRibs;i++){
    const z=-i*finPitch,w=finWidth(i);
    const id='rib'+i;
    g.joint('root',id,0,0,z,s=>{
       if(i===finRibs){
          for(const d of [-1,1]){
             const p=(x,y,l)=>[x,y*d,z-l];
             crewLeafFold(s,p(0,0,-.3),p(.12,.681,.176),p(0,2.323,3.46),p(0,.263,1.66),
                finWine,finLake,[.198,.29,0]);
             s.gilt(2.3).line([p(.12,.681,.176),p(0,2.323,3.46)],[.035,.006],finRed,4);
          }
          return;
       }
       const top=.221+1.11*w;
       s.gilt(.537);
       crewLeafFold(s,[0,w*.69,z+.47],[-.146*w,w*1.06,z-.28],[0,top+.327,z-1.29],
          [.146*w,w*.81,z-.77],i%2?finRed:finWine,finBlack,[.046,.16,0]);
       for(const d of [-1,1]){
          const p=(x,y,h)=>[d*x*w,y*w,z-h];
          s.gilt(.116);
          crewLeafFold(s,p(.8,.084,-.531),p(1.093,.528,-.033),p(1.377,.306,1.363),
              p(1.008,-.524,.394),i%3===2?finWine:finLake,finNight,[d*.136,.07,0]);
          if(i%4===1){
             crewLeafFold(s,p(.78,.111,0),p(1.572,.318,.741),p(2.24,.584,2.484),
                p(1.364,-.183,.787),finLake,finRed,[d*.137,.244,0]);
          }
          s.gilt(1.85).line([p(1.032,-.089,-.111),p(1.326,.236,.995),p(1.378,.311,1.371)],
             [.034*w,.059*w,.001],i%3?finRed:finAmber,4);
       }
    });
    g.flatZ[g.map.get(id)]=z;
    if(!i)continue;
    g.join('rib'+(i-1),id,s=>{
       for(let k=0;k<12;k++){
          const a=point(k,i-1),b=point(k+1,i-1),c=point(k+1,i),f=point(k,i);
          const side=Math.abs(k-5.5),v=side===.5;
          s.gilt(v?.771:.16).tri(a,b,f,v?finWine:side<2?finNight:finBlack)
           .tri(b,c,f,v&&i%3===1?finRed:k%3?finNight:finLake);
       }
    },(x,y,p)=>p<z+.44);
 }
}
function finRig(free=false){
 const r=crewTailor(free?'brightfin':'blackfin',g=>{
    g.joint(null,'root');
    g.joint('root','crown',0,0,0,s=>finJaw(s,1,free));
    g.joint('root','chin',0,0,0,s=>finJaw(s,-1,free));
    g.joint(free?'chin':'root','throat',0,0,0,s=>{
       if(free)return finBell(s);
       s.jewel(0,0,0,1.209,1.006,.718,finBlack,12,6);
       for(let i=0;i<4;i++){
          const x=.188*(4-i)+.143;
          s.gilt(.49).hoop([0,0,.604+i*.046],[0,0,1],x,.048-i*.007,i%2?finNight:finWine,15,4,.114+i*1.67,5.573+i*1.67);
       }
       s.gilt(.06).jewel(0,0,.699,.279,.279,.188,finBlack,8,4);
    });
    for(const d of [-1,1]){
       g.joint('root','ear'+d,d*1.022,.125,.277,s=>finEar(s,d));
       g.joint('root','fork'+d,d*.794,-.222,.018,s=>{
          crewLeafFold(s,[0,.21,1.098],[d*.472,.092,.683],[d*.924,-.968,-1.768],
             [d*.012,-.659,.061],finBlack,finLake,[d*.354,-.033,.128]);
          s.gilt(1.624).line([[0,-.412,.044],[d*.511,-.765,-.431],[d*.924,-.968,-1.768]],
            [.032,.082,.018],finRed,4);
       });
    }
    finSpine(g);
    if(free)finRinse(g.s);
 },free?0x1590a8:0xe33314);
 r.free=free;
 r.mesh.castShadow=r.mesh.receiveShadow=false;
 return r;
}

/* Solve from the jaw backwards. Each pair of hoops is the same distance
   apart even when the tail breaks the surface and curls through a full turn. */
function finBend(r,t,gape,flare,sweep,sink,kick=0){
 const {j}=r;
 const wave=Math.cos(2.704*t);
 j.crown.rotation.x=-.071-.326*gape-.153*kick;
 j.chin.rotation.x=.104+.911*gape-.216*kick;
 if(r.free){
    const bell=j.throat;
    bell.position.set(0,-.408,1.813);
    bell.rotation.set(-.236-j.chin.rotation.x-.716*r.mesh.rotation.x+.093*Math.cos(t*2.75),.118*Math.sin(t),.316*Math.sin(4.967*t)-.762*r.mesh.rotation.z);
    bell.scale.setScalar(.968);
 }else{
    j.throat.rotation.z=1.242*t;
    j.throat.scale.setScalar(.92+.117*gape);
 }
 for(const d of [-1,1]){
    j['ear'+d].rotation.set(-.223+.171*wave,
       d*(.689-.964*flare-.24*gape-.114*wave),d*(.317-.231*flare+.113*wave),'YXZ');
    j['fork'+d].rotation.set(-.22,d*(-.11-.71*gape),d*(-.164-.138*Math.cos(6*t)));
 }
 r.show.z=.273+.537*gape+.08*wave;
 r.show.y=kick*.818;
 const back=crewV(),step=crewV();
 for(let i=0;i<=finRibs;i++){
    const b=j['rib'+i],f=i/finRibs,u=ss(0,4.73,i);
    const x=u*(-sink*(1.051+.242*Math.sin(f*5.116))+.317*Math.sin(t*2.677-f*6.414));
    const y=u*(sweep*(1.046-.38*f)+(.374+.81*f)*Math.sin(f*9.02-t*3.126));
    b.rotation.set(x,y,u*.441*Math.sin(t*2.176-i*.371),'YXZ');
    b.position.copy(back);
    back.add(step.set(0,0,-finPitch).applyQuaternion(b.quaternion));
 }
}

/* The reply is printed on the other side of the very same sheet. */
function finKindEye(s,d){
 const at=(u,v,w=0)=>[d*(.881+.774*u+.59*w),.544+v,1.832-.582*u+.807*w];
 for(let i=0;i<16;i++){
    const a=i*TAU/16,b=(i+1)*TAU/16;
    const dot=(q,r,h)=>at(Math.cos(q)*r,Math.sin(q)*r*.898,h);
    for(const [r,h,c] of [[.309,.01,0xf8b941],[.237,.028,0x122b38],[.193,.054,0x429899],[.151,.067,0x142243]]){
       s.gilt(.134).tri(dot(a,r,h),dot(b,r,h),at(0,0,h+.012),c);
    }
 }
 s.gilt(1.536).jewel(...at(-.062,.082,.095),.044,.042,.036,0xffffff,6,3);
 s.gilt(0);
}
function finRinse(s){
 const dye=new Map([[finBlack,0xe3eee1],[finLake,0x41baae],[finNight,0x247b98],[finEdge,0xefd885],
    [finRed,0xff9637],[finWine,0x125e69],[finBone,0xfff4d5],[finAmber,0xffd65e],
    [0x360d23,0x653055],[0x54112a,0x992741]]);
 for(let i=0;i<s.c.length;i++)s.c[i]=dye.get(s.c[i])??s.c[i];
}

/* Freed from the knot, the black spindle at the throat unfolds into
   the bell from the clerk's boat. One bone carries both sides. */
function finBell(s){
 const ink=0x561e2c,dark=0x9e4121,light=0xffdc75;
 s.gilt(1.281).hoop([0,-.123,0],[0,0,1],.133,.042,light,12,5);
 s.gilt(.31).jewel(0,-.268,0,.182,.096,.144,ink,10,4);
 const row=[[.097,-.243],[.294,-.382],[.361,-.786],[.48,-.926],[.49,-1.006],[.434,-1.044],[.266,-.663]];
 const point=(j,k)=>{
    const a=TAU*(k+.5)/12;
    return [row[j][0]*Math.sin(a),row[j][1],row[j][0]*Math.cos(a)];
 };
 for(let i=0;i<12;i++){
    for(let j=0;j<6;j++){
       const c=[light,i%3?0xffae31:0xff8227,dark,light,0xe38c47,ink][j];
       const a=point(j,i),b=point(j+1,i),t=point(j,i+1),u=point(j+1,i+1);
       s.gilt(j===1?.678:j===3?1.727:.231).tri(a,b,t,c).tri(t,b,u,j===1&&i%2?0xffca5d:c);
    }
 }
 s.gilt(.096).rod([0,-.623,0],[0,-1.097,0],.053,.07,ink,6);
 s.gilt(1.236).jewel(0,-1.121,0,.145,.171,.144,0x5cfff8,9,5);
 for(const d of [-1,1]){
    const p=(x,y,h=0)=>[d*x,-.586+y,d*(.342+h-.121*y)];
    for(const [w,c,h] of [[.177,ink,.008],[.119,0xfff8dc,.039]]){
       s.gilt(h>.01?1.432:0);
       for(const k of [-1,1])s.tri(p(0,w,h),p(k*w*.692,0,h),p(0,-w,h),c);
    }
 }
 s.gilt(0);
}
