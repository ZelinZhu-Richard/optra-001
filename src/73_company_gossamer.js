/* Gossamer. A festival kite cut into a ray, with two opposing banks
   of wing spars. Each turns edge-on before a dive. The tail streamers
   follow the change of heading with successively later hinges. */
function crewGossamer(g){
 const petrol=0x10394e,sky=0x109088,jade=0x57e6b8,leaf=0xdffff0,scarlet=0xc9282d;
 g.joint('root','ray',0,.944,0,S=>{
    S.rod([0,0,-1.021],[0,.119,.982],.55,.282,petrol,9);
    S.jewel(0,-.066,-.367,.793,.391,.922,sky,9,6);
    S.plate([0,.736,-.121],[0,.117,-.852],[0,.134,1.523],.137,petrol,sky);
    S.gilt(1.591).rod([0,.724,-.129],[0,.141,1.529],.047,.017,jade,5).gilt(0);
    for(const d of [-1,1]){
       const line=[[d*.222,.246,-.519],[d*.657,.342,.211],[d*.88,.136,1.787]];
       S.strip(line,[.144,.258,.006],[.076,.072,.014],[0,1,0],scarlet,crewWine,crewGold);
       S.plate([d*.671,-.21,-.543],[d*.337,-.353,-.577],[d*1.317,-.207,1.178],.094,crewGold,sky);
       S.jewel(d*.881,.023,-.35,.306,.331,.511,crewBlack,8,4);
       S.hoop([d*1.039,0,-.347],[1,0,0],.293,.059,crewGold,12,5);
    }
 });
 g.joint('ray','brow',0,0,-1.036,S=>{
    S.jewel(0,.019,-.056,.662,.381,.412,crewBlack,9,5);
    S.strip([[0,.136,.393],[0,.382,-.15],[0,.061,-.719],[0,-.189,-1.12]],
       [.41,.616,.293,0],[.117,.175,.164,.019],[0,1,0],leaf,sky,crewGold);
    for(const d of [-1,1]){
       const tip=[d*1.352,.734,-.169];
       S.plate([d*.147,.279,-.458],[d*.549,.118,-.397],tip,.077,sky,crewGold);
       S.plate([d*.377,.293,-.427],tip,[d*1.163,.673,.433],.037,jade,sky);
       S.gilt(2.61).rod([d*.199,-.051,-.483],[d*.568,.027,-.276],.067,.101,crewRed,7);
       S.badge(.674*d,.051,-.092,.064,.211,-.037,crewGold,crewWine).gilt(0);
       S.line([[d*.397,-.221,-.134],[d*.706,-.291,-.776],[d*.672,-.327,-1.427]],
          [.061,.083,0],crewGold,6);
    }
    crewDial(S,0,.329,-.378,.192,-1,8);
 });
 for(const d of [-1,1]){
    const p='spar'+d;
    const panel=(S,a,b,c,h)=>{
       const crease=crewLerp3(a,b,.473);
       crease[1]+=.125;
       S.tri(a,crease,c,h);S.tri(crease,b,c,crewPaint(h,.847));
       S.rod(a,b,.053,.024,crewGold,5);
    };
    g.joint('ray',p,d*.755,0,-.449,S=>{
       const a=[-.271*d,.091,-.077],b=[1.223*d,.033,-.347],c=[1.223*d,.012,.686],
          e=[.144*d,.149,1.214],f=[1.223*d,-.061,1.719],k=[.52*d,.201,.521];
       panel(S,a,b,k,sky);panel(S,b,c,k,leaf);panel(S,c,f,k,sky);panel(S,f,e,k,petrol);panel(S,e,a,k,scarlet);
       S.rod(k,b,.043,.019,crewGold,5);
       S.rod(k,c,.051,.026,crewGold,5);
       S.gilt(1.763).rod(k,f,.047,.019,jade,5);
    });
    g.joint(p,'tip'+d,d*1.223,0,0,S=>{
       const a=[0,.033,-.347],b=[1.329*d,.059,-.631],c=[2.423*d,.13,-.249];
       const k=[d*.969,.071,.418],e=[d*.612,-.021,1.629],f=[0,-.061,1.719];
       panel(S,a,b,k,sky);panel(S,b,c,k,petrol);panel(S,a,k,e,leaf);
       panel(S,a,f,e,sky);panel(S,k,b,e,scarlet);
       S.gilt(1.471).rod(a,c,.054,.013,jade,6).gilt(0);
       for(let i=0;i<5;i++){
          const q=i/5,m=crewLerp3(k,c,q),o=crewLerp3(k,c,q+.191);
          const end=[d*(1.182+1.403*q),-.113+.214*q,2.157-q*1.926];
          S.plate(m,o,end,.041,i%2?sky:petrol,i%2?crewGold:jade);
          S.gilt(1.217).rod(m,end,.026,.019,leaf,4).gilt(0);
       }
       S.rod(a,b,.113,.086,petrol,7);
       S.strip([b,c,[d*2.819,.288,-.847]],[.169,.193,0],.067,[0,1,0],crewGold,sky);
       S.gilt(2).jewel(...b,.171,.147,.172,jade,8,4);
    });
    let joint='ray';
    for(let i=0;i<8;i++){
       const w=.136-i*.007;
       joint=g.joint(joint,'stream'+d+'-'+i,i?0:d*.353,i?0:-.077,i?.459:.686,S=>{
          S.quad([-w,0,0],[w,0,0],[w*.91,0,.478],[-w*.91,0,.478],i%3===0?crewGold:scarlet);
          S.tri([0,.008,.386],[w*.681,.008,.041],[-w*.681,.008,.041],leaf);
          if(i===7){
             S.gilt(1.93).jewel(0,.016,.628,.143,.121,.294,jade,6,4);
             for(const s of [-1,1])S.tri([0,0,.519],[s*.439,0,.2],[s*.276,.051,.911],crewGold);
          }
       });
    }
 }
}
function crewGossamerPose(r,a,v){
 const j=r.j,t=v.time;
 const run=1+v.run*.421,phase=t*6.2+a.id;
 const flap=Math.sin(phase),lunging=!!v.plan?.dash;
 const drag=clamp(angDiff(a.yaw,a.oyaw)*4,-1,1);
 j.ray.position.y=.936+.139*v.hop-.141*flap+v.wind*.434-v.slump*.487;
 j.ray.rotation.set(.067+.067*flap+v.wind*.517-v.hit*(lunging?.476:.179)-v.slump*.292,0,
    -.364*drag+.126*v.toss+.083*Math.sin(t*3.87),'YXZ');
 j.brow.rotation.set(-.167*v.hop-.36*v.wind,.089*Math.sin(t*3.08),.318*v.toss);
 for(const d of [-1,1]){
    j['spar'+d].rotation.set(.061-.252*flap-.291*v.wind,-d*(.183*v.run+v.hit*.451),
       d*(.117+flap*.273*run+v.wind*.58+v.rage*.53-v.slump*.363));
    j['tip'+d].rotation.set(.093*Math.sin(phase-.873),-d*(.056+v.wind*.317+v.hit*.661),
       d*(-.164+.441*Math.sin(phase-.93)-v.rage*.613+v.slump));
    for(let i=0;i<8;i++){
       const b=j['stream'+d+'-'+i];
       b.rotation.set(.175*Math.sin(phase*.781-i*.652+d*.41)+.176*v.slump,
          .156*Math.sin(phase*.491-i*.629)+drag*.113+(i?0:d*.271),
          d*.224*Math.sin(phase*.63-i*.48));
    }
 }
}
