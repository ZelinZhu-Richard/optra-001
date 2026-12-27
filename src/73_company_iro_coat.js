function crewIroJacket(S){
 const C=CREW_IRO_DYE;
 S.satin(.551).lathe([[.511,.081],[.627,.074],[.702,.072]],12,C.skin);
 S.satin(.316).lathe([[-.094,.216,.163],[.03,.202,.161],[.169,.157,.135],
    [.237,.168,.141],[.347,.207,.192,0,-.029],[.429,.219,.173,0,-.019],
    [.498,.213,.151],[.549,.133,.12],[.583,.117,.097]],
    18,(i,j)=>j<3?C.sea:j>6?C.teal:i%3?C.night:C.sea);
 for(const d of [-1,1]){
    S.strip([[d*.123,.557,-.035],[d*.124,.47,-.152],[d*.074,.389,-.204],
       [d*.017,.321,-.205],[-d*.144,.171-d*.029,-.126]],
       [.044,.062,.054,.051,.068],[.016,.021,.021,.032,.021],[0,0,-1],
       [C.hair,C.hair,C.mid,C.mid],C.teal,crewPaper);
    S.gilt(.716).line([[d*.101,.547,-.092],[d*.092,.478,-.17],[d*.059,.402,-.226],
       [0,.323,-.242],[-d*.102,.191,-.161]],.007,crewGold);
    S.gilt(.131);
 }
 S.lathe([[.009,.213,.177],[.027,.206,.177],[.062,.191,.171],[.126,.177,.152],
    [.162,.186,.16],[.184,.178,.156]],18,(i,j)=>j===1||j===5?crewGold:j===3?C.wine:C.scarlet);
 S.gilt(.774).line([[-.171,.14,-.085],[0,.081,-.193],[.159,.149,-.101]],.014,crewGold,8);
 S.hoop([0,.112,-.178],[0,.21,-1],.071,.013,crewOld);
 S.gilt(.117).jewel(0,.11,-.19,.053,.056,.031,C.sea,10,4);
 S.gilt(1.62).badge(0,.113,-.218,.034,.052,-.019,C.pool,C.sky);
 S.gilt(.306).lathe([[.518,.126,.113],[.541,.149,.136],[.581,.128,.111],
    [.602,.122,.104]],14,(i,j)=>j===2?C.wine:crewGold);
 S.gilt(.113).lathe([[.509,.216,.177],[.542,.203,.17],[.581,.163,.141]],18,C.sea);
}
function crewIroTrain(S,i){
 const C=CREW_IRO_DYE,d=i%2?-1:1,side=i<2;
 const color=side?C.sea:C.teal;
 const w=side?.157:.231;
 S.satin(.081);
 const pt=(x,t)=>{
    const u=1-.21*t;
    return [x*(.092+w*t)*u,-t*(side?.771:.964)*(1-.193*x*x),Math.sin(t*1.013)*.334+t*.092+x*x*.016];
 };
 for(let k=-2;k<2;k++){
    const l=k*.5,r=l+.5;
    let j=0;
    for(const [t,h] of [[.47,color],[.645,k%2?C.sea:color],[.711,C.night],[.756,crewGold],[.851,C.scarlet],
          [.874,crewFoil],[.911,C.wine],[.926,crewGold],[1,C.night]]){
       S.gilt(h===crewGold?.721:.083).quad(pt(l,j),pt(r,j),pt(r,t),pt(l,t),h);
       j=t;
    }
 }
 const u=pt(.217*d,.574);
 S.at(...u,0,-.371).gilt(.834).badge(0,0,.011,.032,.072,.016,crewGold,crewOld);
 S.badge(0,0,.028,.016,.044,.014,C.pool,C.sky);
}
function crewIroSkirts(S){
 const C=CREW_IRO_DYE;
 const pt=(i,t)=>{
    const a=i*TAU/32,c=Math.cos(a),s=Math.sin(a);
    const front=ss(-.319,.907,c),r=(.21+.272*t)*(i%2?.911:1);
    return [r*s,.044-t*(.651-.394*front+.028*Math.cos(4*a)), -r*.848*c+t*.083*(1-front)];
 };
 for(let i=0;i<32;i++){
    let a=0;
    for(const [b,h] of [[.57,i%2?C.night:C.sea],[.713,C.teal],[.741,crewOld],
       [.793,i%2?C.sea:C.pool],[.832,C.night],[.863,crewGold],[.962,i%2?C.wine:C.scarlet],[1,C.ink]]){
       S.gilt(h===crewGold?.851:.071).quad(pt(i,a),pt(i+1,a),pt(i+1,b),pt(i,b),h);
       a=b;
    }
 }
}
function crewIroSleeve(S,d){
 const C=CREW_IRO_DYE;
 S.satin(.493).lathe([[-.361,.082,.086],[-.31,.097,.097],[-.249,.11,.113],[-.157,.112,.113],
    [-.08,.127,.117],[-.014,.121,.133],[.052,.086,.079],[.081,.041,.037]],
    12,(i,j)=>j<=1?C.teal:j===2?crewOld:j>5?C.sea:i%2?C.night:C.sea);
 for(let i=0;i<4;i++){
    const t=(i-1.4)*.64,c=Math.cos(t),s=Math.sin(t);
    const y=-.189-.056*Math.cos(t);
    S.satin(.127).strip([[d*c*.067,.061,s*.067],[d*c*.129,.01,s*.139],
       [d*c*.142,-.11,s*.138],[d*c*.174,y,s*.143]],
       [.021,.064,.062,0],[.011,.024,.018,0],[d*c,0,s],
       [C.mid,C.hair,crewPaper],C.shadeHair,C.gloss);
 }
 S.gilt(.781).rod([d*.136,0,0],[d*.169,-.164,.01],.008,.015,crewGold,6);
}
function crewIroCuff(S,d){
 const C=CREW_IRO_DYE;
 S.satin(.224).lathe([[-.319,.041],[-.285,.068],[-.209,.077],[-.184,.084],
   [-.143,.082],[-.12,.091],[-.092,.086],[-.034,.067],[.007,.068]],12,
    (i,k)=>k===3||k===5?crewGold:k===4?C.scarlet:i%2?C.teal:C.sea);
 S.gilt(.692).line([[.033*d,-.27,-.041],[.037*d,-.161,-.077],[.041*d,-.051,-.061]],.006,crewGold,4);
 S.gilt(1.246).badge(.034*d,-.161,-.086,.026,.041,-.012,C.sky,C.pool);
}
function crewIroLeg(S,d){
 const C=CREW_IRO_DYE;
 S.satin(.327).lathe([[-.382,.065,.073],[-.321,.071,.069],[-.302,.078,.082],
    [-.209,.086,.098],[-.12,.092,.097],[0,.097,.112],[.046,.078,.086]],
    12,(i,j)=>j===3?C.teal:j===2?crewOld:i%2?C.sea:C.night);
}
function crewIroBoot(S,d){
 const C=CREW_IRO_DYE;
 S.satin(.224).lathe([[-.383,.048,.052],[-.319,.053,.056],[-.227,.061,.069],
   [-.161,.069,.082,0,.01],[-.107,.08,.087],[-.081,.081,.089],[-.047,.073,.079],
   [.016,.068,.067],[.048,.038,.036]],12,(i,j)=>j===5||j===2?crewGold:j===7?C.wine:i%2?C.night:C.sea);
 S.strip([[0,-.324,-.063],[0,-.174,-.072],[0,-.084,-.083],[0,-.009,-.074],[0,.028,-.063]],
    [.021,.042,.067,.044,0],[.009,.022,.031,.019,0],[0,0,-1],C.teal,C.sea,C.night);
 S.gilt(.768).badge(0,-.074,-.117,.022,.047,-.012,crewGold,crewOld);
 S.gilt(1.598).badge(0,-.074,-.128,.012,.026,-.007,C.sky,C.pool);
 S.gilt(.68).line([[.04*d,-.229,-.049],[.063*d,-.173,-.068],[.067*d,-.086,-.057]],.006,crewOld,4);
}
function crewIroSole(S,d){
 const C=CREW_IRO_DYE;
 S.lathe([[-.108,.078,.142,0,-.055],[-.09,.082,.146,0,-.053],
   [-.076,.087,.153,0,-.061],[-.061,.083,.151,0,-.059],[-.028,.079,.141,0,-.061],
   [.016,.066,.098,0,-.024],[.043,.062,.067]],12,
   (i,j)=>j===2?C.scarlet:j===3?crewGold:j===5?C.teal:C.ink);
 S.gilt(.49).rod([-.075,-.023,-.159],[.075,-.023,-.159],.009,.009,crewGold,5);
 S.gilt(1.173).badge(0,-.025,-.2,.018,.019,-.013,C.pool,C.sky);
}
