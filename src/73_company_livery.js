/* The four special editions share the airframe and cockpit. Their
   outer fittings belong to the wing bones, including through a fold. */
const CREW_LARK_EDITIONS=[
 null,
 {white:0xffeab7,ivory:0x70e9ff,honey:0xff881a,poppy:0x1051cd,tomato:0x1573c5,rose:0x152990,
    wine:0x0c1738,midnight:0x101533,blue:0x2c64c3,water:0x21d4fa,glass:0x73ffff,brass:0xbd451f},
 {white:0xfff7d1,ivory:0xd8fff0,honey:0xffb332,poppy:0x069688,tomato:0x14989f,rose:0x104e69,
    wine:0x182644,midnight:0x152544,blue:0x345fa4,water:0x34e0d7,glass:0xffe76b,brass:0x915232},
 {white:0xffd68e,ivory:0x393777,honey:0xffba47,poppy:0x28184c,tomato:0x3b3573,rose:0x171335,
    wine:0x110e26,midnight:0x0e1232,blue:0x392357,water:0xff4834,glass:0xff5533,brass:0x6b3541},
 {white:0xffefd6,ivory:0x83fff6,honey:0xffbc4f,poppy:0x884ede,tomato:0xf288d2,rose:0x6039a7,
    wine:0x330d64,midnight:0x18104f,blue:0x188aa7,water:0x42ffea,glass:0xbaf3ff,brass:0x8a4268},
 {white:0xfff1d0,ivory:0xffdaad,honey:0xffd83b,poppy:0xf1544b,tomato:0xec3557,rose:0xae214d,
    wine:0x550f39,midnight:0x16193c,blue:0x3a4788,water:0x70fff0,glass:0xffcd5b,brass:0xaa4825}
];
function crewLarkColor(i){return CREW_LARK_EDITIONS[i]||CREW_LARK;}
function crewLarkLamp(S,x,y,z,c){
 const dl=(a,b,r,h,paint)=>S.rod([x,y+a,z],[x,y+b,z],r,h,paint,8);
 S.gilt(.551);dl(.127,.268,.108,.036,crewOld);dl(.15,.184,.154,.151,crewGold);
 dl(-.159,-.13,.132,.137,crewGold);dl(-.27,-.15,0,.126,crewOld);
 S.gilt(2.476).jewel(x,y,z,.114,.168,.114,c.glass,7,4);
 for(let k=0;k<4;k++){
    const co=Math.cos(k*TAU/4),si=Math.sin(k*TAU/4);
    S.gilt(.784).rod([x+.101*co,y-.128,z+.101*si],[x+.134*co,y+.169,z+.134*si],.013,.015,crewOld,4);
 }
 S.reset();
}
function crewLarkTrim(S,d,i,c){
 const wing=(x,y,z)=>[d*x,y,z];
 if(i===1){
    // High-speed split tips and double white racing chevrons.
    for(let n=0;n<3;n++){
       const a=wing(.823+.16*n,.194,-.731+n*.032);
       const b=wing(1.317+.084*n,.328+n*.14,-.087+n*.13);
       const tip=wing(1.689-n*.147,.406+.284*n,.718+.277*n);
       S.strip([a,b,tip],[.088,.199,.009],[.039,.058,.002],[0,1,0],n===1?c.honey:c.poppy,c.rose,n===1?c.tomato:c.water);
       S.line([a,b,tip],[.021,.017,.003],c.white,4);
    }
 }
 if(i===2){
    const top=wing(1.467,.315,-.241),bottom=wing(1.467,-.011,-.241);
    S.gilt(.627).line([wing(.914,.198,-.586),top,wing(1.156,.246,.042)],[.034,.066,.029],crewGold);
    S.rod(top,bottom,.021,.031,crewOld,6);
    crewLarkLamp(S,d*1.467,-.248,-.241,c);
    S.strip([wing(1.131,.267,-.114),wing(1.491,.488,.067),wing(1.534,.647,.341),wing(1.161,.73,.626)],
       [.094,.215,.177,.003],[.049,.088,.062,.002],[0,0,1],c.poppy,c.rose,c.ivory);
 }
 if(i===3){
    const ring=wing(1.294,.406,-.277);
    S.gilt(.72).hoop(ring,[0,0,1],.315,.037,crewGold,16,4);
    S.rod(wing(1.294,.406,-.312),wing(1.294,.406,-.237),.261,.261,c.rose,12);
    S.hoop(ring,[0,0,1],.177,.059,crewOld,12,4);
    for(let n=0;n<8;n++){
       const u=n*TAU/8;
       const at=r=>wing(1.294+r*Math.cos(u),.406+r*Math.sin(u),-.279);
       S.rod(at(.29),at(n%2?.357:.424),.041,.014,crewFoil,4);
    }
    S.gilt(1.891).jewel(...ring,.148,.142,.125,c.glass,8,4);
    for(let n=0;n<3;n++){
       const base=wing(1.212,.221,-.276+n*.062);
       const arc=wing(1.462-n*.142,.329-n*.086,.219);
       const tip=wing(2.054-n*.282,.616-n*.166,.71+n*.125);
       S.gilt(.439).strip([base,arc,tip],[.076,.174,.006],[.039,.066,.001],[0,1,0],c.ivory,c.wine,crewGold);
    }
 }
 if(i===4){
    const base=wing(1.179,.312,-.431);
    S.gilt(1.91).hoop(base,[0,0,1],.186,.032,c.white,9,4);
    for(let n=0;n<5;n++){
       const arc=wing(1.469-n*.116,.316+n*.093,-.084+n*.058);
       const tip=wing(1.919-n*.26,.286+n*.257,.478+n*.287);
       const color=[c.ivory,c.blue,c.poppy,c.tomato,c.white][n];
       S.gilt(1.648).strip([base,arc,tip],[.052,.117,.003],[.078,.136,.002],[0,0,1],color,c.rose,c.glass);
       S.gilt(2.176).jewel(...tip,.038,.038,.038,c.white,5,3);
    }
 }
 S.reset();
}
function crewLarkPlume(S,d,i,c){
 const crest=[d*-.047,.597,.31];
 if(i===1){
    S.strip([crest,[-.07*d,.781,.753],[.142*d,.857,1.162]],[.079,.091,.006],[.044,.049,.003],[1,0,0],c.honey,c.rose,c.white);
 }else if(i===2){
    S.line([crest,[-.114*d,.914,.424],[-.121*d,.996,.167]],[.046,.031,.014],crewGold,4);
    S.gilt(2.197).jewel(-.121*d,.996,.167,.061,.088,.06,c.glass,6,4);
 }else{
    const last=i===3?crewOld:c.glass;
    for(let k=0;k<3;k++){
       const root=[d*.011,.311+.163*k,.44];
       const tip=[d*(.119+k*.081),.717+.231*k,.952+.124*k];
       S.gilt(.918).strip([root,crewLerp3(root,tip,.416),tip],[.075,.167,.002],[.062,.087,.004],
          [1,0,0],k===1?c.poppy:last,c.rose,crewFoil);
    }
 }
 S.reset();
}
