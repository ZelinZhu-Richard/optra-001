/* The shopkeepers all belong to the air mail. Bill, feathers, cap,
   glasses, wattle and apron are part of the same articulated figure.
   Their bright faces look out from the shadow beneath the canvas. */
const CREW_BIRDS=[
 [0xa44e27,0xffeda2,0x8d2522,0xe98a19,.301,.105],
 [0x293648,0xffcd39,0xb12719,0xf16a24,.594,.224],
 [0xed847e,0xffd1b2,0xb6375e,0x743850,.457,.091],
 [0x693849,0xffe4c0,0x8a6386,0xcf6d14,.224,.116],
 [0x377ca1,0xeddbca,0x2b4b68,0xe9a365,.291,.119],
 [0x2b324a,0x98aabd,0x32304e,0x302431,.42,.149],
 [0x1c665f,0xcfe9c7,0x273459,0xeb9f1a,.314,.083],
 [0xf1dbc2,0xfff6d7,0x384f77,0xef8a17,.641,.164]
];
function crewTradeHat(S,i,plum,soft,edge){
 const high=i===3?.227:.201;
 if(i===0){
    S.lathe([[.223,.283],[.366,.321]],12,crewBlank);
    for(let j=0;j<6;j++){
       const theta=j*TAU/6;
       S.jewel(.193*Math.sin(theta),.398,.194*Math.cos(theta),.197,.151,.187,crewBlank,7,4);
    }
    S.jewel(0,.444,0,.243,.141,.257,crewPaper,8,4);
    S.lathe([[.234,.306],[.28,.293]],12,edge);
 }else if(i===3){
    for(const side of [-1,1]){
       S.plate([side*.112,.186,.047],[side*.394,.086,.029],[side*.398,.441,-.146],.098,plum,edge);
       S.plate([side*.182,.221,.133],[side*.362,.162,.091],[side*.374,.398,-.068],.038,soft,edge);
    }
 }else if(i===4||i===5||i===7){
    const sail=i!==5,col=i===7?0x226979:sail?crewSalt:0xb75531;
    S.at(.043,.051,.011,.121,.037,-.118);
    S.lathe([[.136,.331,.33,0,.059,edge],[.162,.381,.372,0,.067,crewGold],
       [.196,.347,.337,0,0,edge],[.237,.331,.326,0,0,col],[.339,.339,.332,0,0,col],
       [.416,.193,.172,0,0,col],[.427,0]],12,col);
    S.badge(0,.24,.351,.066,.091,.034,crewFoil,crewOld);
    S.reset();
 }else if(i===2){
    for(const side of [-1,1])for(let j=0;j<3;j++){
       const a=side*.431*j;
       S.rod([a*.131,.173,-.106],[a*.234,.587-.097*j,-.373],.054,.024,plum,5);
       S.jewel(a*.234,.587-.097*j,-.373,.061,.114,.051,j%2?edge:crewGold,6,4);
    }
    for(let j=0;j<6;j++){
       const t=TAU*j/6;
       S.jewel(-.236+.111*Math.cos(t),.19+.104*Math.sin(t),.223,.081,.081,.064,crewBlank,6,4);
    }
    S.jewel(-.236,.19,.277,.089,.083,.068,crewOld,6,4);
 }else{
    for(let j=-1;j<=1;j++){
       const d=i===6?.284:.164;
       S.strip([[j*.107,.187,.039],[j*.11,.287,-.024],[j*.153,.331+d*(1-Math.abs(j)*.477),-.317]],
          [.087,.104,0],.071,[0,0,1],j===0?edge:plum,crewMidnight,soft);
    }
 }
}
function crewTradeHead(S,i,plum,soft,edge,bill,len,rad){
 const owl=i===3,big=i===1;
 S.jewel(0,0,0,.391,.323,.337,plum,12,7);
 for(const d of [-1,1]){
    S.jewel(d*.154,-.04,.204,.194,owl?.233:.195,.137,soft,9,5);
    if(owl||i===5){
       S.hoop([d*.162,.025,.348],[d*.188,0,1],.138,.014,crewGold,12,4);
       S.rod([d*.298,.032,.316],[d*.372,.079,.016],.016,.017,crewOld,5);
    }
    S.jewel(d*.258,-.081,.31,.051,.027,.021,i===1?0xe7291f:0xe2866b,7,3);
    S.plate([d*.193,.099,.323],[d*.118,.104,.351],[d*.322,.176,.184],.012,edge,plum);
 }
 const bend=big?.121:i===2?.172:0;
 const b=big?0x2a2030:i===2?crewEdge:bill;
 const point=[0,-.069-bend,.32+len];
 S.rod([0,-.062,.29],[0,-.031,.335+len*.591],rad,rad*.666,bill,7);
 S.rod([0,-.031,.335+len*.591],point,rad*.666,.019,b,7);
 if(big)S.rod([0,-.031,.318],[0,.047,.647],rad*.831,.131,crewOld,7);
 for(const d of [-1,1]){
    S.jewel(.637*rad*d,-.036+.756*rad,.371,.019,.018,.029,edge,5,3);
 }
 crewTradeHat(S,i,plum,soft,edge);
}
function crewMerchantRig(s){
 const i=s.stamp;
 const [plum,soft,edge,bill,len,rad]=CREW_BIRDS[i];
 const [apron,lace]=CREW_BAZAAR[s.type];
 const r=crewTailor('trader-'+i,g=>{
    g.joint(null,'root',0,0,0,S=>{
       S.box(0,.391,0,.721,.76,.56,crewBronze,crewOld);
       S.box(0,.79,0,.957,.109,.563,crewOld,crewGold);
       for(const d of [-1,1]){
          S.rod([d*.15,.834,0],[d*.16,1.198,0],.04,.059,bill,5);
          S.jewel(.15*d,.86,.08,.093,.054,.137,bill,7,3);
       }
    });
    g.joint('root','breast',0,1.413,0,S=>{
       S.jewel(0,-.047,0,.426,.419,.361,plum,11,6);
       S.jewel(0,.034,.122,.364,.409,.311,soft,11,6);
       S.lathe([[-.409,.211,.204,0,0,apron],[-.346,.31,.326,0,.031,apron],
          [-.197,.418,.398,0,.028,lace],[-.162,.431,.417,0,.027,apron],
          [.003,.452,.421,0,.037,apron],[.133,.413,.417,0,.037]],13,apron);
       S.gilt(.566).hoop([0,.303,0],[0,1,0],.296,.074,apron,11,5).gilt(0);
       for(const d of [-1,1]){
          S.plate([0,.231,.398],[.191*d,.362,.309],[.271*d,.124,.361],.041,lace,crewGold);
       }
       S.badge(0,.169,.437,.088,.127,.046,crewGold,crewOld);
       S.badge(0,.169,.482,.044,.069,.019,apron,plum);
    });
    g.joint('breast','head',0,.573,.064,S=>crewTradeHead(S,i,plum,soft,edge,bill,len,rad));
    g.joint('head','jaw',0,-.089,.292,S=>{
       const z=len*.539,k=i===7;
       S.jewel(0,-.057,z,rad*.864,k?.154:rad*.53,z,k?0xe26b19:crewBronze,8,4);
    });
    for(const d of [-1,1]){
       g.joint('head','eye'+d,.159*d,.022,.336,S=>{
          const k=i===3?1.214:1;
          S.jewel(0,0,0,.076*k,.092*k,.028,0x1b1721,10,5);
          S.jewel(.021*d,.039,.026,.026,.03,.013,crewShine,7,3);
          S.jewel(-.017*d,-.026,.026,.012,.012,.008,crewShine,5,3);
       });
       g.joint('breast','wing'+d,d*.348,.148,.013,S=>{
          S.jewel(.046*d,-.134,0,.153,.219,.263,plum,8,4);
          for(let j=0;j<4;j++){
             const z=(j-1.5)*.101;
             S.strip([[.051*d,-.14,z],[.126*d,-.261,z+.037],[.092*d,-.366-.049*j,z+.17]],
                [.076,.101,0],.053,[d,0,0],j%2?edge:plum,edge,soft);
          }
       });
    }
 },plum);
 r.stall=s;
 const point=crewPoint(s,0,0,-1.121);
 r.mesh.position.set(point.x,point.y,point.z);r.mesh.rotation.y=s.yaw;
 return r;
}
function crewMerchantPose(r,t,yaw,talk=0,greet=0){
 const {j,stall}=r;
 t+=stall.id*2.337;
 const nod=Math.sin(t*3.073),breath=Math.sin(t*4.163);
 r.mesh.visible=true;
 j.breast.position.y=1.408+.017*breath+.071*greet;
 j.breast.rotation.set(.039*nod,.11*Math.sin(t*1.831),.04*Math.cos(t*2.47));
 j.head.rotation.set(-.064+.064*nod+talk*.09,yaw-j.breast.rotation.y,
    .073*Math.sin(t*2.519)+.139*greet,'YXZ');
 j.jaw.rotation.x=.211*talk+.057*Math.max(0,nod);
 for(const d of [-1,1]){
    const b=j['eye'+d];b.scale.y=1-.919*ss(.081,0,Math.sin(t*1.34)**2*10);
    b.rotation.y=.277*d;
    const w=j['wing'+d];
    const tilt=(d<0?.229:1)*greet;
    w.rotation.set(-.133+tilt*.901,.24*d+tilt*.193,d*(.174+.079*nod+tilt*(1.691+.231*Math.cos(t*11))));
 }
 r.show.set(1,0,0,0);
}
