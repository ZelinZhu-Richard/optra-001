/* Small characters keep the same eye construction and folds as the
   heroes, with a different hairline, cut of coat and work tools. */
function crewBellLook(o){
 const p=crewDye[o.face];
 const i=o.town;
 const tones=[
    [0xdc9d75,0x93534f,0xb45143],[0xa25238,0x673130,0x893326],
    [0xf2aa7f,0xb8634d,0xe7644a],[0xffd4ad,0xd58972,0xeb9872],
    [0xd57842,0x9e4332,0xad4021],[0xf8ac79,0xc96d46,0xe56e57],
    [0xb87051,0x7c3c45,0xa94832],[0xeeba91,0xad6151,0xd35c46]
 ];
 const [skin,shade,red]=tones[i];
 return {...p,skin,shade,red,base:o.coat,hair:o.hair,brow:o.hair,
    trim:o.sash,deep:crewPaint(o.sash,.61),shadeHair:crewPaint(o.hair,.731),
    gloss:o.light,lace:o.linen};
}
function crewBellHair(S,o,p){
 const n=o.town,old=n===0||n===6;
 const hat=p.base,fringe=p.hair;
 S.satin(.46).jewel(0,.084,.063,.197,.169,.184,fringe,12,6);
 for(const d of [-1,1]){
    const t=d*.154;
    S.strip([[.032*d,.13,-.094],[.113*d,.121,-.094],[t,.051,-.027],[.158*d,-.058,-.021]],
      [.06,.071,.049,0],.039,[0,0,-1],fringe,p.shadeHair,p.gloss);
    const h=.161*d;
    if(n===1||n===2||n===4){
       for(let k=0;k<4;k++){
          const theta=k*.61-.791;
          S.jewel(h*.446+.092*Math.sin(theta)*d,.119-.037*k,-.056+.074*k,.09,.092,.101,
             k%2?p.hair:p.shadeHair,8,4);
       }
    }
    if(n===0||n===6){
       S.strip([[0,-.087,-.164],[.047*d,-.092,-.166],[.112*d,-.096,-.136],[.147*d,-.067,-.108]],
          [.024,.029,.023,0],.019,[0,0,-1],p.gloss,p.hair,crewFoil);
       if(n===0)S.plate([0,-.131,-.146],[.141*d,-.088,-.108],[0,-.244,-.095],.048,p.gloss,p.hair);
    }
 }
 if(!old)for(let j=0;j<6;j++){
    const d=j-2.5,x=d*.045,y=.021+.016*Math.sin(j);
    S.strip([[x*.57,.189,-.096],[x,.14,-.134],[x+.016,.089,-.157],[x+.046,y,-.155+.009*d*d]],
       [.041,.048,.027,0],.019,[0,0,-1],j%3?fringe:p.gloss,p.shadeHair,p.hair);
 }
 if(n===2||n===3||n===6){
    const r=n===2?.053:.062;
    for(const d of [-1,1]){
       S.hoop([d*.07,-.023,-.183],[d*.113,0,-1],r,.0059,crewBronze,18,5);
       S.rod([d*(.068+r),-.015,-.177],[d*.196,-.011,.004],.005,.008,crewGold,5);
       S.rod([.052*d,.007,-.186],[.038*d,-.013,-.189],.002,.003,crewFoil,4);
    }
    S.rod([-.014,-.013,-.193],[.014,-.013,-.193],.006,.006,crewGold,5);
 }
 if(n===2){
    S.lathe([[.081,.211,.189,0,.008,p.trim],[.173,.229,.203,0,.007,p.lace],[.216,.196]],13,p.lace);
    for(let j=0;j<7;j++){
       const a=j*TAU/7;
       S.jewel(Math.sin(a)*.134,.246+.026*Math.cos(a),Math.cos(a)*.117,.134,.133,.117,
          j%3?p.lace:crewShine,9,5);
    }
    S.jewel(0,.294,.021,.159,.127,.161,p.lace,10,5);
 }else if(n===1||n===6){
    const r=n===1?.371:.258;
    S.at(0,.128,0,0,.064,.079).lathe([[-.012,r],[.006,r,undefined,0,0,p.lace],
       [.039,.18,.18,0,0,p.trim],[.078,.178,.178,0,0,hat],[n===6?.297:.16,.193],[n===6?.309:.198,.049]],15,hat);
    S.gilt(.83).hoop([0,.063,0],[0,1,0],.18,.011,crewGold,17,5);
    S.reset();
 }else if(n===3){
    S.jewel(0,.203,.181,.143,.137,.132,p.hair,12,6);
    S.hoop([0,.191,.17],[1,0,0],.142,.012,crewGold,13,5);
    S.rod([-.229,.14,.193],[.243,.297,.156],.009,.008,crewGold,6);
    S.jewel(.239,.298,.16,.041,.047,.037,p.lace,7,4);
 }else if(n===4){
    for(const d of [-1,1])S.strip([[d*.054,.131,.079],[d*.137,.234,.051],[d*.237,.291,.166],[d*.268,.413,.194]],
       [.067,.093,.049,0],.033,[0,0,-1],hat,p.trim,p.lace);
    S.at(0,.084,0,0,.136).lathe([[.008,.183,.19,0,.006,p.trim],[.053,.209],[.064,.207]],15,p.trim);
    S.reset();
 }else{
    S.at(0,.109,0,0,.051,-.093);
    S.lathe([[-.018,.204,.194],[.045,.208,.203,0,0,crewGold],[.063,.214,.208,0,0,hat],
       [.137,.247,.244,0,0,p.lace],[.173,.207,.206],[.181,.031]],12,n===7?p.trim:p.lace,.31,.013);
    S.jewel(0,.012,-.141,.212,.023,.147,crewEdge,13,4);
    if(n===5)for(const d of [-1,1]){
       S.hoop([d*.091,.095,-.202],[d*.31,.033,-1],.073,.014,crewOld,15,6);
       S.jewel(d*.091,.096,-.204,.069,.066,.027,0x498690,9,4);
       S.badge(.072*d,.11,-.231,.021,.032,-.008,crewShine,crewGold);
    }
    else S.badge(0,.089,-.241,.048,.067,-.022,crewGold,p.trim);
    S.reset();
 }
}
