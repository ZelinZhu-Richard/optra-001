/* Brindle. Four cast-iron pistons carry a tiled oven. The flue,
   bellows jaw and two spiral horns all move with its weight. The
   stride is measured from real ground travel, not elapsed time. */
function crewStoveLeg(g,label){
 g.joint('root','crank'+label,0,0,0,S=>{
    S.lathe([[-1,.172,.192,0,0,crewGold],[-.93,.205,.21,0,0,crewBlack],
       [-.74,.18,.169,0,0,crewWine],[-.47,.29,.321,0,0,0xc53a21],[-.17,.36,.327,0,0,crewBronze],
       [-.121,.371,.361,0,0,crewOld],[0,.315]],10,crewCoal);
    S.jewel(0,-.956,0,.23,.236,.236,crewBronzed,8,4);
    for(const d of [-1,1])S.rod([d*.172,0,0],[d*.282,-.814,.027],.091,.052,crewGold);
 });
 g.joint('root','shaft'+label,0,0,0,S=>{
    S.rod([0,-1,0],[0,0,0],.213,.142,crewBlack,8);
    for(const d of [-1,1]){
       S.rod([d*.19,-.953,.031],[d*.156,-.086,.031],.072,.044,crewGold,6);
       S.gilt(1.862).rod([d*.086,-.81,-.171],[d*.071,-.18,-.116],.053,.039,crewRed,6).gilt(0);
    }
    S.lathe([[-.997,.241,.263,0,0,crewGold],[-.872,.311,.281,0,0,crewWine],[-.661,.237]],8,crewRed);
 });
 g.joint('root','hoof'+label,0,0,0,S=>{
    S.lathe([[-.19,.337,.462,0,-.071,crewBlack],[-.106,.389,.422,0,-.069,crewOld],
       [-.001,.361,.433,0,-.051,crewWine],[.181,.248,.291]],8,crewGold,.391);
    S.box(0,-.092,-.451,.078,.233,.211,crewBlack,crewGold);
 });
}
function crewBrindle(g){
 g.joint('root','stove',0,1.531,0,S=>{
    S.rod([0,0,-1.131],[0,0,.958],.883,.734,crewCoal,12);
    for(const z of [-.917,-.589,.612,.863])S.hoop([0,0,z],[0,0,1],.833,.071,crewOld,12,6);
    for(const d of [-1,1]){
       S.jewel(d*.676,.124,.144,.337,.492,.871,crewBlack,9,4);
       S.gilt(2.388);
       for(let i=-2;i<=2;i++){
          const x=d*(.961-.023*i*i);
          S.rod([x,-.139,i*.218],[x+.033*d,.438,i*.218+.119],.062,.083,i%2?crewRed:0xff731d,6);
       }
       S.gilt(0);
       for(const h of [-1,1]){
          S.jewel(.677*d,.23,h*.811,.536,.676,.611,0xb62b21,10,6);
          S.hoop([d*1.079,.204,h*.817],[1,0,0],.289,.062,crewOld,12,5);
          S.rod([d*.982,.204,h*.817],[d*1.236,.204,h*.817],.224,.096,crewGold,8);
       }
       S.at(.374*d,.638,.513,0,.274,-.127*d);
       S.lathe([[0,.327,.327,0,0,crewBronzed],[.283,.257,.257,0,0,crewWine],
          [.712,.196,.196,0,0,crewGold],[.783,.297,.297,0,0,crewCoal],[.88,.318]],10,crewBlack);
       S.gilt(3).rod([0,.877,0],[0,.931,0],.247,.221,crewRed,8);
       S.reset();
    }
    S.line([[0,.317,.671],[0,.445,1.338],[0,.62,1.633]],.134,crewBronze,8);
 });
 g.joint('stove','muzzle',0,.218,-1.026,S=>{
    S.jewel(0,.168,-.146,.799,.731,.732,0xa52c24,12,6);
    S.lathe([[-.266,.473,.324,0,-.634,crewBronze],[-.161,.599,.391,0,-.504,crewBlack],
       [.337,.671,.454,0,-.41,crewGold],[.417,.621,.374,0,-.449,crewRed],[.76,.192,.13,0,-.23]],10,crewWine);
    S.jewel(0,-.21,-.795,.387,.162,.333,crewBronzed,9,5);
    S.rod([0,-.231,-1.073],[0,-.242,-1.147],.144,.094,crewGold,7);
    for(const d of [-1,1]){
       const spine=[],w=[];
       for(let j=0;j<=25;j++){
          const a=j/25*6.57-.314,r=.77-.45*j/25;
          spine.push([d*(.866-.338*Math.exp(-j*.214)+.061*j*.33),.157+r*Math.cos(a),-.353+r*Math.sin(a)]);
          w.push(j===25?0:.307-.214*j/25);
       }
       S.strip(spine,w,w,[1,0,0],crewGold,crewBronze,crewOld);
       for(let j=2;j<=22;j+=4)S.rod(spine[j],crewLerp3(spine[j],spine[j+1],.48),w[j]*1.13,w[j]*1.13,crewCoal,8);
       S.plate([d*.09,.166,-.962],[d*.712,.593,-.66],[d*.653,.371,-.806],.077,crewGold,crewBronze);
       S.gilt(2.636).strip([[d*.129,.069,-.944],[d*.297,.127,-.902],[d*.601,.248,-.744]],
          [0,.083,.032],.042,[0,0,-1],crewFoil,crewRed).gilt(0);
       S.rod([d*.421,-.11,-.786],[d*.298,-.473,-.941],.111,.011,crewFoil,7);
    }
    crewDial(S,0,.561,-.769,.214,-1,9);
 });
 g.joint('muzzle','flap',0,-.273,-.351,S=>{
    S.box(0,-.094,-.349,.713,.174,.786,crewWine,crewBronze);
    S.gilt(2.374).box(0,.001,-.363,.603,.044,.661,0xff7719).gilt(0);
    S.box(0,-.036,-.799,.763,.147,.146,crewGold);
 });
 let prev='stove';
 for(let k=0;k<5;k++)prev=g.joint(prev,'link'+k,0,k?0:.583,k?.373:1.412,S=>{
    S.rod([0,0,-.069],[0,0,.412],.144,.066,k%2?crewOld:crewWine,7);
    if(k===4){
       S.gilt(2.201).jewel(0,0,.466,.221,.231,.351,crewRed,8,4);
       S.strip([[0,0,.491],[.094,.126,.674],[.013,.165,.993]],[.173,.194,0],.174,[1,0,0],crewGold,crewOld);
    }
 });
 for(let i=0;i<4;i++)crewStoveLeg(g,i);
}
function crewBrindlePose(r,a,v){
 const {j}=r,t=v.time,head=j.muzzle,body=j.stove;
 const dash=v.plan?.dash;
 const lo=v.wind*(dash?.39:.13)+v.slump*.894;
 body.position.set(0,1.456-lo+v.hop*.061+v.run*v.beat*.073+.081*v.rage,-v.hit*.21);
 body.rotation.set(.069*v.run*v.beat-v.wind*.126+.296*v.hit,0,.047*Math.sin(a.stride)*v.run-.123*v.toss);
 head.rotation.set(-v.wind*.53+v.hit*.48+.056*v.hop+.48*v.rage-.636*v.slump,.161*Math.sin(t*2.82),v.pain*.146);
 j.flap.rotation.x=-.042-.141*Math.pow(v.hop,2)-v.wind*.323-v.hit*.64-v.rage*.76;
 for(let i=0;i<5;i++)j['link'+i].rotation.set(i===0?-.744:.043,.273*Math.sin(t*4.762-i*.716),.097);
 for(let i=0;i<4;i++){
    const d=i%2?1:-1,s=i<2?-1:1,phase=a.stride*1.26+(s*d===1?Math.PI:0);
    const start=crewV(.776*d,.067,s*.812).applyQuaternion(body.quaternion).add(body.position);
    const foot=crewV(d*(.901+.131*v.slump),.19+.337*Math.max(0,Math.sin(phase))*v.run,
       .86*s-.494*Math.cos(phase)*v.run+.092*v.wind);
    const knee=crewBend(start,foot,crewV(.37*d,-.194,s),.821,.716);
    crewPoseLink(j['crank'+i],start,knee,1,1);
    crewPoseLink(j['shaft'+i],knee,foot,1,1);
    j['hoof'+i].position.copy(foot);j['hoof'+i].rotation.set(-.221*Math.sin(phase)*v.run,-.113*d,0);
 }
}
