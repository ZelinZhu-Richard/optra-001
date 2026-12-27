function crewSatchel(S){
 const canvas=0xe5ad66,b=0x824026,v=0x542336,ivory=0xffedbd;
 S.slab([[-.192,-.137],[.192,-.137],[.218,-.099],[.218,.119],
   [.18,.142],[-.179,.142],[-.218,.119],[-.218,-.099]],.094,b,v);
 S.at(0,.003,.051).slab([[-.2,-.103],[-.181,-.126],[.176,-.126],[.204,-.103],[.204,.129],[-.201,.129]],.019,canvas,b);
 for(const d of [-1,1]){
    S.at(d*.169,-.004,.072).box(0,0,0,.031,.247,.016,b)
       .box(0,-.064,.009,.044,.039,.017,crewOld).box(0,-.064,.021,.023,.025,.012,crewGold);
    S.at(.219*d,.041,0,-d*Math.PI/2).hoop([0,0,-.008],[0,0,1],.031,.008,crewGold,9,5);
 }
 // Corners of old mail peek out of the flap.
 S.at(-.041,.129,.017,-.08,0,-.121).box(0,0,0,.278,.1,.012,ivory);
 S.at(.058,.123,.017,0,0,.19).box(0,0,0,.19,.146,.011,0xffdf86)
   .box(.044,.046,.01,.048,.034,.008,0xdc352a);
 S.at(0,0,.078).plate([-.205,.137,.005],[.205,.137,.005],[0,-.038,.041],.018,ivory,0xcb8552);
 S.quad([-.205,.136,.005],[.205,.136,.005],[.184,.149,-.053],[-.185,.149,-.053],ivory);
 for(const d of [-1,1]){
    S.tri([0,-.029,.016],[d*.142,-.111,.004],[-d*.137,-.111,.004],0xfad895);
    S.line([[d*.19,.132,.017],[.105*d,.064,.031],[.024*d,-.006,.049]],.003,0xb76f38,4);
 }
 S.jewel(0,-.024,.057,.051,.051,.022,0xd52318,12,5)
    .hoop([0,-.024,.077],[0,0,1],.032,.005,0xff5d22,12,4)
    .badge(0,-.024,.081,.013,.027,.008,crewGold,crewFoil);
 S.at(0,-.106,.102).rod([-.057,0,0],[.057,0,0],.004,.004,0x9f4a2c,5);
}
function crewQuiver(S){
 S.satin(.22).lathe([[-.198,.041,.051,0,0,crewGold],[-.164,.064,.071,0,0,0x633127],
    [.116,.074,.081,0,0,crewOld],[.133,.08,.082,0,0,0x126d66],[.188,.082,.086,0,0,crewGold],[.201,.083,.089]],12,0x633125);
 for(const d of [-1,1])S.line([[.036*d,-.184,.057],[.067*d,.031,.036],[.051*d,.184,.066]],.007,crewGold,5);
 for(let j=0;j<5;j++){
    const s=(j-2)*.023;
    S.at(s,.179,.047*Math.sin(j*2.41),0,0,-s*3.1);
    const h=.223+.015*Math.sin(4*j)+s*.47;
    S.rod([0,0,0],[0,h,0],.006,.007,crewPaper,5);
    for(const d of [-1,1])S.plate([0,h-.096,0],[.031*d,h+.008,.012*d],[0,h-.014,0],.004,d<0?0x21d99f:crewGold,0x087475);
 }
 S.reset();crewCrest(S,1,0,.036,.074,.04,1);
}
function crewFerrymanCoat(S){
 // A storm lantern hangs in a cage over a coil of rope.
 for(let j=0;j<3;j++){
    S.hoop([.024,.287,.145+.017*j],[0,0,1],.129-.009*j,.013,j%2?0xc88145:0xe2af67,18,5);
 }
 for(const d of [-1,1])S.line([[d*.056,.416,.126],[d*.084,.423,.169],[d*.057,.36,.201]],
    .01,0x52352d,6);
 S.at(-.074,.189,.189).lathe([[-.117,.029,.029,0,0,crewBronze],[-.096,.074,.069,0,0,crewGold],
    [-.074,.067,.061,0,0,0xff7718],[-.046,.058,.059,0,0,0xffbd34],
    [.043,.063,.064,0,0,crewFoil],[.064,.061,.061,0,0,crewBronze],[.079,.084,.077,0,0,crewOld],
    [.113,.036,.037,0,0,crewGold],[.126,.034,.034]],8,crewOld);
 for(let j=0;j<6;j++){
    const x=.062*Math.sin(j*TAU/6),z=.063*Math.cos(j*TAU/6);
    S.rod([x,-.081,z],[x,.084,z],.007,.006,crewBronze,5);
 }
 S.hoop([0,.148,0],[0,0,1],.027,.007,crewGold,10,5);
 S.gilt(1.95).badge(0,-.011,.06,.017,.04,.018,crewFoil,0xffb021);
}
const crewTies=[
 [['cape',-.096,.425,.114,.07,.954,-1,9],['tie',-.032,.426,.124,.036,.634,-1,7]],
 [['wing',-.138,.129,.073,.116,.853,-1,8],['wingR',.138,.129,.073,.116,.853,1,8]],
 [['ink',-.131,.159,.182,.094,.876,-1,9],['inkR',.131,.159,.182,.091,.705,1,7]],
 [['tail',-.082,.105,.103,.136,.472,-1,5],['tailR',.082,.105,.103,.136,.472,1,5]],
 [['ash',-.104,.381,.171,.063,.673,-1,7],['cinder',.097,.394,.175,.046,.513,1,5]],
 [['silkL',-.095,.343,.146,.076,1.13,-1,9],['silkR',.095,.343,.146,.076,1.13,1,9]],
 [['chartL',-.106,.39,.131,.148,1.21,-1,10],['chartR',.106,.39,.131,.148,1.21,1,10]],
 [['beltL',-.105,.083,.135,.093,.67,-1,6],['beltR',.105,.083,.135,.093,.61,1,6]]
];
function crewRibbon(g,i,[id,x,y,z,w,len,d,n]){
 const p=crewDye[i],c=i===3?p.base:i===1?p.base:p.trim,b=i===3?p.dark:p.deep;
 const dims=j=>w*(.548+.488*ss(0,2,j))*(1-.214*ss(n-3,n,j));
 for(let j=0;j<=n;j++){
    g.joint('coat',id+j,x,y,z);g.flatZ[g.map.get(id+j)]=j*len/n;
 }
 for(let k=1;k<=n;k++){
    const start=g.map.get(id+(k-1)),end=g.map.get(id+k),s=g.s.reset();
    const row=j=>{
       const edge=j===n,tail=edge?len/n*.493:0,r=dims(j),v=(j===k?1:0),h=.006+.026*r;
       return [[-r,0,v],[-r*.853,h*.41,v],[0,h,v-tail],[r*.853,h*.43,v],[r,0,v]];
    };
    const a=row(k-1),v=row(k);
    const band=k===n-1&&i!==3,h=band?p.lace:c,u=band?crewGold:b;
    s.quad(a[0],v[0],v[1],a[1],crewGold).quad(a[1],v[1],v[2],a[2],h)
       .quad(a[2],v[2],v[3],a[3],band?p.foil:crewPaint(c,.845))
       .quad(a[3],v[3],v[4],a[4],u);
    if(k===n-2){
       s.tri(a[2],[0,.011,1],[-w*.64,.009,1],p.lace);
       s.tri(a[2],[w*.64,.009,1],[0,.011,1],p.foil);
    }
    while(g.ids.length<s.p.length/3){
       const l=g.ids.length*3+2,to=s.p[l]>.5;
       const joint=to?end:start;
       s.p[l]+=g.flatZ[joint]-(to?1:0);
       g.ids.push(joint);
    }
 }
}
function crewOrnaments(g,i){
 if(!i)g.joint('coat','pack',0,.19,.18,crewSatchel);
 if(i===1){
    g.joint('coat','pack',-.042,.266,.157,crewQuiver);
    for(let k=0;k<9;k++){
       const f=1-k*.071;
       const x=k%2?.017:-.017;
       g.joint('head','braid'+k,0,0,0,S=>{
          S.satin(.31).rod([0,0,0],[0,0,.108],.049*f,.041*f,0x91c5bb,7);
          for(const d of [-1,1]){
             S.strip([[x*d,-.027*d*f,-.014],[-x*d*2,-.039*d*f,.043],
               [-x*d*1.6,-.019*d*f,.094],[x*d,-.023*d*f,.134]],
               [.031*f,.058*f,.048*f,0],[.026*f,.035*f,.031*f,0],[0,-d,0],0xf6efce,0x82afa0,0xfbffeb);
          }
          if(k===7||k===1)S.hoop([0,0,.106],[0,0,1],.069*f,.009,crewGold,12,5);
          if(k===8){
             for(const d of [-1,1])S.plate([0,0,.068],[.036*d,-.02,.111],[.065*d,-.031,.208],.009,0x22cca6,0x027578);
          }
       });
    }
 }
 if(i===3)g.joint('coat','pack',0,0,0,crewFerrymanCoat);
 for(const tie of crewTies[i])crewRibbon(g,i,tie);
}
