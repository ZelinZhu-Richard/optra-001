/* Sockets use +Y along a hilt and -Z along an arrow. A gem with a
   finish above one catches light from the character's own element. */
function crewGrip(S,i,lo,hi,w){
 const p=crewDye[i],h=(hi-lo)/12;
 S.rod([0,lo,0],[0,hi,0],w,w,p.dark,8);
 for(let j=0;j<12;j++){
    const y=lo+j*h;
    S.rod([0,y,0],[0,y+h*.57,0],w+.003,w+.001,j%3?p.deep:crewOld,8,false);
 }
 for(const t of [lo,hi])S.lathe([[t-.015,w+.006],[t-.01,w+.013,undefined,0,0,crewGold],
    [t+.011,w+.012],[t+.014,w+.003]],9,crewOld);
}
function crewGem(S,x,y,z,w,c,d,glow=1.77){
 S.hoop([x,y,z],[0,0,1],w,.006+w*.057,crewGold,12,5);
 S.gilt(glow).jewel(x,y,z,w*.91,w*.946,w*.551,c,9,5);
 for(const s of [-1,1])S.badge(x,y,z+s*w*.51,w*.37,w*.64,s*.008,d,crewFoil);
 S.gilt(0);
}
/* A bevel changes width, direction, metal and heat along a spine.
   The very last tip is its actual sweep endpoint. */
function crewEdgeFold(S,rows,c,d,e,shine=1.55){
 const profiles=rows.map(([x,y,w,v,h])=>[
   [x-w,y,0],[x-w*.68,y,h*.56],[x,y,h],[x+v*.69,y,h*.56],
   [x+v,y,0],[x+v*.69,y,-h*.56],[x,y,-h],[x-w*.68,y,-h*.56]]);
 for(let j=1;j<rows.length;j++){
    const from=profiles[j-1],to=profiles[j];
    for(let k=0;k<8;k++){
       const l=(k+1)%8,v=k===0||k===7?0:k===3||k===4?3:k===1||k===6?1:2;
       S.gilt(v===3?shine:v===1?.86:.66);
       S.quad(from[k],from[l],to[l],to[k],[d,c,crewPaint(c,.69),e][v]);
    }
 }
 S.gilt(0);
}
function crewSabre(S,a){
 if(a===4)return crewFoxfire(S);
 if(a===3)return crewBreadknife(S);
 const red=[0xd71d14,0x922922,0x632137][a],heat=[0xff8a27,0xffdf50,0xff3d0a][a];
 crewGrip(S,0,-.134,.117,.023);
 S.lathe([[-.225,.0],[-.189,.042,.042,0,0,crewGold],[-.165,.04,.04,0,0,red],[-.144,.027]],7,crewOld);
 const form=[
    [[0,.122,.043,.059,.027],[0,.25,.058,.063,.035],[0,.54,.047,.063,.034],[-.014,1.06,.044,.057,.029],
      [-.031,1.316,.034,.05,.024],[-.026,1.43,.018,.036,.014],[0,1.53,0,0,0]],
    [[0,.151,.05,.044,.019],[.014,.376,.088,.071,.043],[.017,.58,.041,.049,.024],
      [-.012,.84,.038,.062,.021],[-.049,1.21,.063,.094,.032],[0,1.53,0,0,0]],
    [[0,.134,.054,.069,.044],[0,.37,.094,.104,.045],[.014,.667,.069,.089,.043],
      [-.023,.914,.095,.113,.044],[-.039,1.147,.12,.106,.04],[-.022,1.366,.049,.109,.027],[0,1.53,0,0,0]]
 ][a];
 crewEdgeFold(S,form,red,crewGold,heat,1.991);
 for(const d of [-1,1]){
    const p=form.slice(1).map(([x,y,w,k,h])=>[x,y,d*(h+.001)]);
    S.gilt(1.87).line(p,p.map((q,k)=>k===p.length-1?.001:.006),a===1?crewFoil:heat,5).gilt(0);
    S.badge(0,.293,d*.046,.025,.069,.011*d,crewGold,crewFoil);
    S.badge(0,.421,d*.049,.014,.025,.009*d,crewGold,crewOld);
    S.strip([[.011*d,.106,0],[.104*d,.141,0],[.167*d,.211,0],[d*(a===2?.218:.169),.291,0]],
       [.021,.038,.026,0],[.032,.028,.021,0],[0,0,-1],crewGold,crewBronze,crewOld);
    if(a===2){
       for(let j=0;j<3;j++){
          const x=d*(.116+j*.01),y=.38+j*.235;
          S.plate([x*.34,y-.15,0],[x,y,0],[x*1.12,y+.137,0],.022,j%2?red:heat,crewOld);
       }
    }
 }
 if(a===1){
    S.hoop([0,.291,0],[0,0,1],.178,.011,crewGold,30,6);
    for(let j=0;j<12;j++){
       const x=Math.sin(j*TAU/12),y=Math.cos(j*TAU/12),d=j%3?.204:.241;
       S.rod([.157*x,.291+.157*y,0],[d*x,.291+d*y,0],.018,0,j%3?crewOld:crewFoil,5);
    }
 }
 if(a===0){
    S.line([[0,-.171,0],[-.082,-.131,0],[-.13,-.014,0],[-.131,.09,0],[-.087,.147,0]],
       [.008,.014,.018,.019,.012],crewGold,7);
    for(let j=0;j<3;j++){
       const y=.197+j*.066;
       S.plate([-.064,y,0],[-.108,y+.047,0],[-.059,y+.121,0],.012,crewFoil,red);
    }
 }
 crewGem(S,0,.142,0,.072,red,heat);
}
function crewTwin(S,a,d){
 if(a===4)return crewCarpKnife(S,d);
 if(a===3)return crewMargins(S,d);
 const ice=[0x79deff,0xb48afd,0x64fbf4][a],c=[0x2841a9,0x241051,0x005897][a];
 const metal=a===1?crewGold:0xd0e9ee;
 crewGrip(S,2,-.119,.119,.019);
 S.hoop([0,-.159,0],[0,0,1],.042,.012,metal,12,5);
 S.gilt(1.94).badge(0,-.161,0,.014,.026,.01,ice,c).gilt(0);
 const form=[
    [[0,.11,.037,.044,.024],[0,.227,.053,.069,.033],[-.047,.49,.047,.056,.028],
      [-.063,.772,.057,.079,.026],[-.047,.918,.031,.046,.019],[0,1.04,0,0,0]],
    [[0,.11,.033,.048,.029],[-.062,.341,.057,.042,.031],[-.111,.616,.069,.086,.033],
      [-.088,.81,.053,.048,.028],[0,1.04,0,0,0]],
    [[0,.11,.04,.027,.018],[.013,.335,.071,.059,.027],[-.013,.57,.058,.084,.037],
      [-.021,.674,.044,.048,.026],[.016,.834,.074,.051,.029],[0,1.04,0,0,0]]
 ][a];
 if(d===-1)for(const v of form){v[0]*=-1;[v[2],v[3]]=[v[3],v[2]];}
 crewEdgeFold(S,form,c,metal,ice,1.943);
 for(const side of [-1,1]){
    S.strip([[0,.113,0],[.097*side,.129,0],[.141*side,.224,0],[.131*side,.299,0]],
       [.022,.026,.018,0],[.029,.024,.012,0],[0,0,-1],metal,c,ice);
    if(a===2){
       S.gilt(1.71).strip([[.012*side,.31,0],[.106*side,.477,0],[.129*side,.641,0],[.114*side,.831,0]],
          [.029,.039,.026,0],[.02,.028,.019,0],[0,0,-1],c,metal,ice).gilt(0);
    }else{
       S.badge(-.01*d,.31,.034*side,.016,.041,.009*side,metal,crewFoil);
       S.hoop([-.038*d,.174,.029*side],[0,0,1],.077,.008,metal,17,5,.37,4.16);
    }
 }
 if(a===1){
    S.strip([[0,.178,0],[-.131*d,.268,0],[-.183*d,.408,0],[-.173*d,.518,0]],
       [.027,.027,.017,0],[.022,.014,.01,0],[0,0,-1],ice,metal,c);
 }
 crewGem(S,0,.151,0,.051,c,ice,2.11);
}
function crewQuill(S,i=0){
 const c=i===1?0xffac39:i===2?0x59d8ff:0x49ffbc;
 S.rod([0,0,.043],[0,0,-.848],.011,.008,crewGold,6);
 for(let j=0;j<3;j++){
    const x=Math.cos(j*TAU/3),y=Math.sin(j*TAU/3);
    S.plate([0,0,.019],[x*.049,y*.049,.033],[0,0,-.153],.005,c,crewPaper);
    S.gilt(1.784).plate([0,0,-.973],[x*.061,y*.061,-.762],[0,0,-.824],.008,crewFoil,c).gilt(0);
 }
}
function crewArcLimb(S,a,d){
 if(a===4)return crewKestrelLimb(S,d);
 if(a===3)return crewSwallowLimb(S,d);
 const green=[0x077a64,0x245642,0x005486][a],blue=[0x25ffc1,0xc4f665,0x73efff][a];
 const copper=a===2?0x9db5c9:crewGold;
 const at=(y,z,x=0)=>[x,y*d,z];
 const shaft=[at(0,.016),at(.164,-.066),at(.311,-.093),at(.493,-.038),at(.673,.143),at(.764,.203),at(.841,.138)];
 S.strip(shaft,[.037,.052,.044,.046,.041,.029,0],[.029,.034,.032,.025,.021,.019,0],[1,0,0],green,crewOld,copper);
 for(const side of [-1,1]){
    S.gilt(1.417).line(shaft.map(([x,y,z],k)=>[x+side*(.034-.014*k/6),y,z]),[.007,.009,.008,.007,.007,.006,.001],blue,5);
    S.gilt(0).badge(.036*side,.321*d,-.096,.012,.044,.009*side,crewGold,green);
 }
 S.hoop(at(.313,-.093),[1,0,0],.066,.01,copper,12,5);
 S.gilt(1.91).jewel(0,.313*d,-.094,.042,.054,.052,blue,8,4).gilt(0);
 if(!a){
    // Three independent feathers make the profile of a diving tern.
    for(let h=0;h<3;h++){
       const y=.225+h*.119;
       S.strip([at(y,-.084),at(y+.066,-.146),at(y+.121,-.191),at(y+.209,-.254+.027*h)],
          [.012,.044,.027,0],[.008,.021,.019,0],[1,0,0],crewPaper,green,h===2?blue:crewFoil);
       S.rod(at(y+.064,-.166,.019),at(y+.207,-.25+.027*h),.006,0,copper,5);
    }
    S.strip([at(.588,.064),at(.704,.008),at(.812,.067),at(.967,.099)],
       [.028,.047,.03,0],[.027,.021,.017,0],[1,0,0],crewPaper,green,copper);
 }else if(a===1){
    for(let j=0;j<4;j++){
       const h=.144+.161*j,k=.027*j*j-.107,t=j%2?1:-1;
       S.strip([at(h,k),at(h+.047,k+t*.079),at(h+.117,k+t*.124),at(h+.192,k+t*.121)],
          [.017,.061,.057,0],[.021,.026,.023,0],[1,0,0],green,crewOld,blue);
       S.hoop(at(h+.122,k+t*.109),[1,0,0],.043,.007,crewGold,9,5);
    }
    S.hoop(at(.51,-.026),[1,0,0],.145,.009,crewGold,15,5);
    S.rod(at(.724,.184),at(.826,.308),.039,0,blue,7);
 }else{
    for(let h=0;h<2;h++){
       const y=.182+.229*h;
       S.gilt(1.621).strip([at(y,-.091),at(y+.071,-.146),at(y+.183,-.241),at(y+.129,-.044),at(y+.32,-.159)],
          [.014,.048,.017,.052,0],[.011,.032,.018,.021,0],[1,0,0],blue,green,copper);
    }
    S.gilt(0).hoop(at(.784,.187),[1,0,0],.104,.012,copper,13,6);
    S.plate(at(.744,.159),at(.798,.102),at(.977,.243),.028,blue,crewOld);
 }
 S.gilt(1.94).jewel(0,.76*d,.199,.032,.032,.031,copper,7,4).gilt(0);
}
function crewBow(g,a){
 g.joint('root','weapon-1',0,0,0,S=>{
    crewGrip(S,1,-.115,.118,.021);
    S.strip([[0,-.12,0],[0,-.067,-.106],[0,.043,-.116],[0,.127,0]],
       [.018,.027,.029,.019],.025,[1,0,0],0x1ba394,crewBronze,crewGold);
    S.jewel(0,-.026,-.129,.035,.054,.024,crewGold,9,5);
 });
 for(const d of [-1,1]){
    g.joint('weapon-1','limb'+d,0,.114*d,0,S=>crewArcLimb(S,a,d));
    g.joint('weapon-1','string'+d,0,0,0,S=>S.gilt(1.63).rod([0,0,0],[0,-1,0],.003,.0038,0x97fff6,4,false));
 }
 g.joint('weapon-1','nock',0,0,0,S=>crewQuill(S,a));
}
function crewBowTension(r){
 const {j,nock,ready,draw}=r;
 j.nock.position.copy(nock);j.nock.scale.setScalar(ready?1:.0001);
 for(const d of [-1,1]){
    const limb=j['limb'+d];
    limb.rotation.x=draw*.183*d;
    const end=crewV(0,.76*d,.199).applyQuaternion(limb.quaternion).add(limb.position);
    crewPoseLink(j['string'+d],nock,end,1,1);
 }
}
function crewAnchor(S,a){
 if(a===4)return crewBrassHorn(S);
 if(a===3)return crewCopperMoon(S);
 const ink=[0x213955,0xa34724,0x262034][a],bright=[crewGold,0xffb329,0xd0e9ee][a],edge=a===2?0x506784:crewOld;
 crewGrip(S,3,-.492,.246,.041);
 S.hoop([0,-.586,0],[0,0,1],.093,.026,bright,14,6);
 S.lathe([[.217,.054,.054,0,0,crewOld],[.263,.084,.084,0,0,bright],
    [.331,.086,.086,0,0,ink],[.61,.062,.062,0,0,edge],[.67,.067,.067,0,0,ink],
    [1.22,.062,.062,0,0,bright],[1.29,.091,.091,0,0,ink],[1.58,.096,.096,0,0,edge],
    [1.69,.176,.139,0,0,ink],[1.877,.164,.146,0,0,bright],[1.96,.078],[2.09,0]],10,ink);
 for(const d of [-1,1]){
    S.line([[.064*d,.297,0],[.066*d,.98,0],[.094*d,1.49,0],[.053*d,1.884,0]],
       [.011,.014,.011,.021],bright,5);
    S.rod([0,.591,0],[.269*d,.591,0],.064,.047,ink,8);
    S.rod([.216*d,.591,0],[.272*d,.591,0],.059,.074,bright,8);
    S.rod([.267*d,.591,0],[.336*d,.591,0],.059,0,edge,7);
    S.badge(0,.882,.077*d,.032,.16,.029*d,bright,crewFoil);
    const profile=[
       [[0,1.755,0],[.183*d,1.814,0],[.398*d,1.692,0],[.514*d,1.508,0],[.556*d,1.263,0]],
       [[0,1.816,0],[.216*d,1.738,0],[.342*d,1.618,0],[.356*d,1.401,0],[.265*d,1.209,0]],
       [[0,1.81,0],[.271*d,1.769,0],[.448*d,1.61,0],[.494*d,1.396,0],[.621*d,1.162,0]]
    ][a];
    S.strip(profile,[.129,.111,.116,.073,0],[.129,.119,.091,.092,0],[0,0,1],ink,edge,bright);
    S.line(profile,[.033,.036,.037,.021,.008],edge,6);
    const fluke=profile[4],tip=profile[3];
    if(a!==2){
       S.plate(fluke,[tip[0]+d*.129,tip[1]+.073,0],[tip[0]-d*.203,tip[1]-.071,0],.087,bright,edge);
       for(const side of [-1,1])S.plate([fluke[0],fluke[1]+.016,.046*side],
           [tip[0]+d*.079,tip[1]+.035,.047*side],[tip[0]-d*.131,tip[1]-.057,.052*side],.02,ink,crewOld);
    }else{
       S.plate([.16*d,1.573,0],fluke,[.642*d,1.684,0],.124,ink,edge);
       S.plate([.251*d,1.744,0],[.642*d,1.684,0],[.584*d,1.993,0],.11,edge,crewOld);
       S.plate([.563*d,1.472,0],fluke,[.708*d,1.773,0],.137,bright,crewGold);
       S.badge(.467*d,1.646,.099,.131,.211,.047,bright,crewGold);
    }
    S.rod([.084*d,1.771,0],[.224*d,1.948,0],.074,.006,edge,6);
    if(a===1)S.hoop([.353*d,1.52,0],[0,0,1],.164,.023,crewGold,16,6);
 }
 if(a===1){
    S.lathe([[1.12,.109,.11,0,0,crewOld],[1.173,.177,.171,0,0,bright],[1.206,.179,.173,0,0,ink],
       [1.348,.169,.158,0,0,crewOld],[1.459,.21,.173,0,0,crewGold],[1.523,.264,.21,0,0,crewOld],[1.588,.263,.213]],13,edge);
    S.gilt(1.56).jewel(0,1.646,0,.11,.143,.126,crewFoil,9,5).gilt(0);
 }else{
    for(let j=0;j<6;j++){
       const t=j*.94;
       S.hoop([.069*Math.cos(t),.402+.043*j,.069*Math.sin(t)],
          [Math.sin(t),.717,Math.cos(t)],.049,.012,bright,10,5);
    }
 }
 crewGem(S,0,1.801,.062,.154,ink,0xffcb34,1.51);
 crewGem(S,0,.591,0,.088,ink,0xffb222);
}
function crewEquip(g,i,arm){
 if(i===1)crewBow(g,arm);
 else for(const d of i===2?[-1,1]:[1]){
    g.joint('root','weapon'+d,0,0,0,S=>{
       if(!i)crewSabre(S,arm);
       if(i===2)crewTwin(S,arm,d);
       if(i===3)crewAnchor(S,arm);
    });
 }
}
function crewPoseGear(r,a,v){
 const {i,j}=r;
 for(const d of [-1,1]){
    const sword=j['weapon'+d];if(!sword)continue;
    const hand=j['hand'+d];
    sword.position.copy(hand.position);sword.quaternion.copy(hand.quaternion);
    sword.scale.setScalar(a.climb||a.travel?.kind===3||a.travel?.kind===1||a.swim||a.glide&&!crewWingShot(a)||a.hp<=0||v.relax?.00001:1);
 }
 if(crewPartner(r))return crewOtherGear(r,a,v);
 if(i===1)crewBowTension(r);
 if(i===3&&a.travel?.kind===3)crewHurlAnchor(r,a,a.travel);
}
