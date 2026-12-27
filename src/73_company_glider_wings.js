/* The decoration stays physical at the edges. Wingtips double as
   pointers in a bank, so each shape needs a clear underside too. */
function crewPetrelWing(S,v,p){
 for(let k=0;k<7;k++){
    const u=k/6;
    const root=v(.021,.073,-.302+u*.849),mid=v(.676-u*.263,.138-.067*u,-.506+1.436*u);
    const tip=v(1.967-1.463*u**1.46,.35-.437*u+.129*Math.sin(u*6),-.666+2.018*u);
    const knee=crewLerp3(mid,tip,.524);
    knee[1]+=.112;knee[2]-=.102;
    const near=crewLerp3(knee,tip,.532);
    S.strip([root,mid,knee,near,tip],[.049,.217,.167,.089,0],[.019,.089,.058,.031,0],
       [0,1,0],[p.mid,k%2?p.bright:p.ink,k%3?p.base:crewFoil,k%2?p.mid:crewGold],p.base,
       k%2?p.bright:crewShine);
    S.gilt(.991).line([root,mid,knee,tip],[.026,.031,.021,0],crewGold,4);
    S.gilt(.13);
 }
 S.rod(v(0,0,-.455),v(.974,.27,-.678),.042,.029,crewGold,6);
 S.gilt(1.256).rod(v(.974,.27,-.678),v(1.967,.35,-.666),.031,0,crewFoil,6);
}
function crewWindmill(S,p){
 S.hoop([0,-.006,0],[0,1,0],.372,.027,crewGold,19,5);
 S.hoop([0,-.027,0],[0,1,0],.304,.019,p.base,17,4);
 for(let n=0;n<6;n++){
    const a=n*TAU/6;
    const pt=(r,off,y)=>[Math.cos(a+off)*r,y,Math.sin(a+off)*r];
    const x=pt(.103,-.51,.01),tip=pt(.37,.15,.038),mid=pt(.326,.661,.091);
    S.tri([0,0,0],x,tip,crewShine).tri([0,0,0],tip,mid,p.bright);
    S.rod(x,tip,.014,.007,crewGold,4);
 }
 S.jewel(0,.042,0,.112,.067,.112,p.base,9,4);
 S.gilt(1.66).jewel(0,.112,0,.07,.061,.07,p.ink,7,4);
}
function crewClawWing(S,v,p){
 const points=[v(.013,0,-.174),v(.438,.124,-.368),v(.896,.168,-.572),
    v(1.317,.163,-.641),v(1.721,.153,-.482),v(1.922,.119,-.273)];
 S.strip(points,[.138,.439,.453,.356,.171,0],[.073,.208,.173,.131,.068,0],[0,1,0],
    [p.mid,p.mid,p.bright,p.bright,crewGold],p.base,p.bright);
 const tip=points[5];
 S.line([v(.046,.019,-.529),v(.836,.157,-1.013),v(1.33,.181,-.978),tip],
    [.015,.061,.046,0],crewGold,6);
 for(let n=0;n<3;n++){
    const a=points[n+1],b=points[n+2];
    const pin=crewLerp3(a,b,.561);
    pin[1]+=.156;
    const tooth=v(.597+.38*n,.134,.267-n*.164);
    const spine=v(.816+.347*n,.168,-.842-n*.012);
    S.strip([tooth,pin,spine],[0,.163,0],[0,.067,0],[0,1,0],n===1?crewFoil:p.mid,p.base,p.bright);
    S.line([tooth,pin,spine],[0,.022,.007],crewGold,5);
 }
 for(let k=0;k<3;k++){
    S.rod(v(.813+k*.284,.131,-.239),v(.891+k*.241,.156,.069-k*.059),.087,0,crewFoil,5);
 }
}
function crewPincer(S,v,p){
 const tip=v(1.619,.043,-.236),crest=v(.992,-.023,.243);
 S.strip([v(-.124,0,0),v(.29,.021,.191),crest,v(1.351,.03,.08),tip],
    [.006,.337,.281,.159,0],[.024,.146,.139,.084,0],[0,1,0],p.mid,p.base,p.bright);
 S.line([v(.077,-.033,.281),v(.46,.012,.584),v(.956,.021,.511),tip],
    [.011,.039,.046,0],crewGold,6);
 for(let k=0;k<3;k++){
    S.rod(v(.625+k*.266,.045,.13),v(.706+k*.271,.054,-.164-k*.027),.083,0,crewPaper,5);
 }
 S.jewel(0,.021,0,.218,.17,.217,p.base,10,4);
 S.hoop([0,.136,0],[0,1,0],.183,.026,crewGold,12,5);
 S.gilt(1.463).jewel(0,.206,0,.106,.069,.107,p.ink,8,4);
}
function crewLilyWing(S,v,p){
 // A recurved crest and staggered outer petals, tipped with water.
 for(let k=0;k<6;k++){
    const theta=-1.14+k*.417,c=Math.cos(theta),s=Math.sin(theta);
    const l=1.316+Math.sin(k*2.118)*.194;
    const mid=v(.319+.863*c,.14+.156*Math.cos(k*3.14),.033+.778*s);
    const tip=v(.386+c*l,.494+.152*Math.cos(k*3.14),s*l*.991);
    const root=v(.123,.139,k*.117-.341);
    const h=crewLerp3(mid,tip,.641);h[1]-=.108;
    S.strip([root,mid,h,tip],[.152,.373,.161,0],[.029,.151,.09,0],[0,1,0],
       [p.mid,p.bright,crewShine],k%2?0x6c3782:0xa43879,k%2?crewPaper:p.bright);
    const line=[root,[mid[0],mid[1]+.131,mid[2]],tip];
    S.line(line,[.04,.02,.002],crewGold,5);
    S.gilt(1.198).jewel(...h,.057,.099,.061,p.ink,6,3).gilt(.11);
 }
}
function crewDew(S,v,p){
 for(let n=0;n<3;n++){
    const x=.33+.351*n;
    const o=v(.063,.044,.027),m=v(x*.86,.023,.687),f=v(x,-.081,1.292-n*.233);
    S.strip([o,m,f],[.093,.213,0],[.081,.11,0],[0,1,0],0x59c5c7,p.base,0x14969c);
    S.rod(m,f,.033,.014,crewGold,5);
    S.gilt(1.541).strip([f,[f[0],-.213,f[2]],[f[0],-.334,f[2]]],[0,.099,0],[0,.061,0],
       [0,0,1],p.ink,0x2f78ff,crewFoil).gilt(.031);
 }
}
function crewMothWing(S,v,p){
 const pivot=v(.036,.042,.018);
 const rim=[v(0,0,-.455),v(.653,.056,-.962),v(1.39,.34,-1.41),v(1.771,.37,-1.423),
    v(1.648,.341,-.719),v(1.433,.298,-.18),v(1.098,.159,.238),
    v(1.346,.041,.498),v(1.156,.007,1.017),v(.732,.053,1.289),v(.343,.094,1.183),v(0,0,.802)];
 for(let k=1;k<rim.length;k++){
    const a=rim[k-1],b=rim[k];
    const r=crewLerp3(pivot,a,.747),s=crewLerp3(pivot,b,.747);
    const t=crewLerp3(pivot,a,.809),u=crewLerp3(pivot,b,.809);
    S.tri(pivot,r,s,k%2?p.mid:p.bright).quad(r,s,u,t,k===7?p.base:crewGold).quad(t,u,b,a,p.base);
    S.rod(a,b,.018,.017,crewGold,5,false);
    S.rod(pivot,a,.024,.007,p.base,4);
    const gem=crewLerp3(crewLerp3(a,b,.5),pivot,.09);
    S.gilt(1.412).jewel(...gem,.046,.051,.044,k%2?p.bright:crewShine,6,3).gilt(.189);
 }
 const tail=[v(.563,.12,.778),rim[9],v(.712,.101,1.632),v(1.082,.296,1.941),v(1.242,.437,1.887)];
 S.strip(tail,[.191,.117,.073,.163,0],[.087,.066,.044,.092,0],[0,1,0],
    [p.base,p.mid,crewOld,p.bright],p.base,p.bright);
 S.line(tail,[.018,.016,.019,.042,.002],crewGold,5);
 crewMothDial(S,v(.89,.268,-.577),.26,p.base,p.bright);
 crewMothDial(S,v(.671,.149,.779),.241,p.base,p.bright);
}
function crewMothDial(S,o,r,base,bright){
 const [x,y,z]=o;
 S.rod([x,y-.073,z],o,r,r,base,16);
 S.hoop(o,[0,1,0],r,.019,crewGold,19,4);
 const point=(a,radius,h)=>[x+Math.cos(a)*r*radius,y+h,z+Math.sin(a)*r*radius];
 for(let n=0;n<12;n++){
    const a=n*TAU/12;
    S.rod(point(a,n%3?.731:.556,.026),point(a,.863,.026),.013,.009,n%3?bright:crewFoil,4);
 }
 S.gilt(1.664).jewel(x,y+.043,z,.099,.067,.099,crewGold,8,4).gilt(.067);
}
function crewMothHands(S,v,p){
 S.rod(v(0,0,0),v(.079,0,-.291),.039,.006,crewGold,5);
 S.rod(v(0,0,0),v(-.178,0,.041),.04,0,p.bright,5);
 S.gilt(1.611).jewel(0,.062,0,.041,.047,.043,p.ink,6,3);
}
