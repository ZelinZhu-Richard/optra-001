function crewSleeve(S,i,d){
 const p=crewDye[i],old=i===3;
 const cloth=i===1?p.skin:p.base;
 S.satin(.53).lathe([[-.309,.03],[-.28,.058,.06],[-.225,.056,.066],[-.103,.064,.07],
    [-.048,.076,.077],[.004,.078,.083],[.059,.055,.068],[.071,.034]],11,cloth);
 if(old||i===0){
    // Overlapping deck plates over the ferryman's left arm.
    const guard=old&&(d<0);
    S.satin(.27).lathe([[-.239,.072,.076,0,0,p.lite],[-.209,.086,.089,0,0,p.base],
       [-.141,.086,.097,0,0,p.deep],[-.128,.086,.1,0,0,crewGold],
       [-.117,.086,.099,0,0,p.base],[-.071,.081,.094]],10,p.base);
    S.satin(.18).lathe([[-.091,.101,.111,0,0,crewOld],[-.075,.106,.112,0,0,guard?crewGold:p.dark],
       [-.062,.105,.112,0,0,guard?0xb35f2a:p.lite],[-.024,.101,.113,0,0,guard?crewOld:p.base],
       [.014,.096,.108,0,0,guard?0xf8b63e:p.base],[.068,.078,.078,0,0,guard?crewGold:p.lite],
       [.076,.068,.071]],12,p.base);
    S.at(d*.104,-.028,0,-d*1.571);crewCrest(S,i,0,0,0,.034);
    S.reset();
    if(guard){
       for(let k=0;k<2;k++){
          const p0=d*(.121+.02*k),y=-.134-.061*k;
          S.plate([p0,y,0],[p0*.51,y+.083,-.105],[p0*.83,y+.093,.099],.019,crewOld,crewGold);
          S.rod([p0,y,0],[p0*.51,y+.083,-.105],.007,.009,crewGold,5);
       }
    }else if(old){
       for(const z of [-.073,-.038,0,.038,.073])
          S.line([[d*.095,-.019,z],[d*.113,-.057,z],[d*.122,-.129+Math.abs(z)*.59,z]],[.012,.014,.004],crewGold);
    }
 }else if(i===1){
    S.lathe([[-.196,.069,.072,0,0,crewGold],[-.182,.071,.076,0,0,p.dark],
       [-.136,.08,.08,0,0,p.trim],[-.126,.084,.081,0,0,crewGold],[-.113,.084,.084]],12,p.base);
    S.satin(.23).lathe([[-.083,.101,.106,0,0,p.trim],[-.066,.112,.104,0,0,p.base],
       [-.024,.111,.107,0,0,p.lite],[.019,.095,.111,0,0,p.lace],[.067,.059,.061]],10,p.lite,.182,.045);
    for(let n=0;n<3;n++){
       const x=d*(.136+n*.017),z=.055*(n-1);
       S.strip([[d*.052,.064,z*.66],[d*.09,.016,z],[x,-.052,z*1.18],[x*1.16,-.095+.03*n,z*1.56]],
          [.016,.043,.03,0],[.009,.022,.014,0],[d,0,0],p.lace,p.deep,n===1?crewGold:p.lite);
    }
 }else{
    S.satin(.23).lathe([[-.297,.086,.093,0,0,p.deep],[-.279,.102,.108,0,0,p.trim],
       [-.255,.109,.109,0,0,p.lite],[-.237,.109,.106,0,0,p.base],
       [-.111,.094,.097],[-.021,.097,.099],[.048,.075,.068],[.069,.048,.047]],12,p.base,.26,.046);
    S.at(d*.101,-.077,0,-d*1.571);crewFlower(S,p.lite,p.trim);
 }
}
function crewGauntlet(S,i,d){
 const p=crewDye[i],old=i===3,light=i===1||i===2;
 const c=old?0x4c2c2e:i===0?0x753128:i===2?p.dark:p.deep;
 S.satin(.446).lathe([[-.282,.046],[-.249,.049,.051],[-.146,.059,.064],
    [-.063,.064,.067],[.028,.056,.063],[.052,.035,.041]],11,i===1?p.skin:i===2?p.deep:p.base);
 S.satin(.2).lathe([[-.258,.058,.059,0,0,crewOld],[-.247,.061,.062,0,0,c],
   [-.208,.059,.066,0,0,old?crewGold:p.trim],[-.193,.067,.067,0,0,c],
   [-.154,.069,.071,0,0,c],[-.107,.072,.077,0,0,crewOld],[-.096,.073,.076]],11,c);
 if(i===2){
    S.lathe([[-.178,.132,.138,0,.046,p.deep],[-.169,.14,.142,0,.046,crewGold],
       [-.157,.138,.14,0,.043,p.trim],[-.122,.124,.129,0,.042,p.lite],
       [-.104,.118,.122,0,.041,p.base],[-.061,.105,.106,0,.029],[.023,.092,.114,0,.016],
       [.042,.074,.092,0,.012]],12,p.base,.261,.077);
    for(let k=0;k<5;k++){
       const a=k*TAU/5;
       S.at(.113*Math.sin(a),-.12,.042-.113*Math.cos(a),-a,.18).badge(0,0,0,.019,.029,-.009,p.deep,p.foil);
    }
 }else{
    S.strip([[.051*d,-.258,0],[.079*d,-.196,0],[.074*d,-.131,0],[.067*d,-.067,0]],
       [.01,.059,.069,0],[.009,.014,.013,0],[d,0,0],old?crewOld:p.deep,crewBronze,light?p.lite:crewGold);
    S.at(d*.088,-.151,0,-d*1.571).badge(0,0,0,.017,.028,-.011,crewFoil,p.trim);
 }
}
function crewPalm(S,i,d){
 const p=crewDye[i],old=i===3,tone=old?0x422631:i===0?0x5c2224:p.dark;
 S.satin(.62).jewel(.032*d,0,.012,.041,.063,.049,tone,9,5);
 // Four separate finger pads curl around a 3 cm grip.
 for(let k=0;k<4;k++){
    const y=.037-.025*k,r=.016-k*.0008;
    S.line([[.042*d,y,-.013],[.026*d,y,-.035],[-.016*d,y,-.034],[-.037*d,y,-.017],[-.033*d,y,.009]],
       [r*1.27,r*1.11,r,r*.92,r*.7],tone,6);
    S.jewel(-.034*d,y,-.012,r,.014,.018,old?tone:p.skin,6,3);
    if(!k||old)S.jewel(.038*d,y,-.039,.015,.011,.009,old?crewGold:p.trim,6,3);
 }
 S.line([[d*.035,.029,.026],[d*.013,.048,.029],[-d*.023,.031,.026],[-d*.047,.012,-.006]],
    [.024,.022,.023,.014],tone,7);
 S.jewel(-.046*d,.011,-.008,.016,.019,.018,old?crewOld:p.skin,6,4);
 S.at(.074*d,.003,.011,-d*1.571).badge(0,0,0,.022,.032,-.008,crewOld,crewGold);
}
function crewSleeves(g,i){
 for(const d of [-1,1]){
    g.joint('root','upper'+d,0,0,0,S=>crewSleeve(S,i,d));
    g.joint('root','fore'+d,0,0,0,S=>crewGauntlet(S,i,d));
    g.joint('root','hand'+d,0,0,0,S=>crewPalm(S,i,d));
 }
}
