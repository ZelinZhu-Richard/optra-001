/* Garnet. A painted lobster folded from the red customs ledger.
   The hands and legs solve in the frame of the thorax. The first
   pincers are a crusher and a slimmer hook. The long feelers unwind
   from two little capstans the moment the gilded carapace comes off. */
const crewShellRed=0xcf2922,crewShellLight=0xff5833,crewShellDark=0x6a1729;
const crewShellSea=0x007a87,crewShellBlue=0x11354a,crewShellGlass=0x4cfaec;
function crewGarnet(g){
 const red=crewShellRed,hot=crewShellLight,dark=crewShellDark;
 const sea=crewShellSea,blue=crewShellBlue,glow=crewShellGlass;
 g.joint('root','thorax',0,1.25,0,S=>{
    S.lathe([[-.614,.519,.817,0,-.033,blue],[-.487,.83,.953,0,.008,sea],
       [-.237,1.021,1.169,0,-.041,crewGold],[-.167,1.038,1.211,0,-.094,red],
       [.211,.997,1.206,0,-.13,hot],[.533,.731,.82,0,-.122,red],[.67,0,0,0,-.291]],
       14,red,.157,.094);
    S.strip([[0,.14,.84],[0,.66,.117],[0,.617,-.82],[0,.212,-1.33],[0,.481,-1.937]],
       [.077,.466,.261,.128,0],[.129,.271,.277,.127,0],[0,1,0],sea,blue,crewGold);
    for(const d of [-1,1]){
       S.plate([d*.62,.216,-.486],[d*1.403,.527,-.987],[d*.911,-.337,-.131],.167,red,dark);
       S.rod([d*.491,.126,-.94],[d*.651,.713,-1.107],.21,.165,blue,8);
       S.hoop([d*.721,.647,-.98],[0,0,1],.176,.054,crewGold,11,5);
       S.strip([[d*.18,-.071,-1.12],[d*.41,-.328,-1.311],[d*.154,-.317,-1.589]],
         [.159,.267,.013],[.179,.171,0],[0,1,0],crewFoil,dark,crewGold);
       for(let i=0;i<4;i++){
          const k=i%2,h=.279+k*.13;
          S.gilt(1.91).jewel(d*(.936-k*.131),h,-.271+i*.222,.061,.055,.06,glow,6,3);
       }
    }
 });
 g.joint('thorax','carapace',0,.093,-.067,S=>{
    S.lathe([[.052,1.096,1.317,0,-.12,crewGold],[.172,1.143,1.343,0,-.12,crewOld],
      [.212,1.147,1.341,0,-.16,crewGold],[.491,1.039,1.218,0,-.148,hot],
      [.816,.676,.771,0,-.117,red],[.912,.397,.55,0,-.113,crewGold],[.921,0]],
      16,(i,j)=>i%2?hot:red,Math.PI/8,.116);
    for(const d of [-1,1]){
       S.plate([d*.264,.754,-.443],[d*.587,1.517,.687],[d*.811,.639,.524],.172,hot,red);
       S.gilt(.759).rod([d*.263,.769,-.398],[d*.59,1.494,.665],.083,.017,crewFoil,4);
    }
    S.gilt(2.368).jewel(0,.907,-.688,.231,.317,.22,glow,7,4);
    S.gilt(.616).hoop([0,.926,-.596],[0,.157,1],.289,.057,crewGold,12,5);
 });
 for(const d of [-1,1]){
    g.joint('thorax','eye'+d,d*.633,.742,-1.144,S=>{
       S.jewel(0,0,0,.252,.241,.293,blue,10,6);
       S.gilt(1.82).jewel(-.017*d,.012,-.233,.135,.139,.114,glow,9,4);
       S.gilt(.082).jewel(.006*d,.004,-.319,.043,.085,.046,blue,8,4);
       S.box(0,.19,-.133,.573,.107,.387,hot,crewGold);
    });
    let joint='thorax';
    for(let i=0;i<5;i++){
       joint=g.joint(joint,'whisker'+d+'x'+i,i?0:d*.257,i?0:.553,i?-.628:-1.127,S=>{
          S.gilt(.87).rod([0,0,.049],[0,0,-.684],.063-.0071*i,.058-.0071*i,i%2?hot:crewGold,5);
          if(i===4)S.gilt(2.11).jewel(0,0,-.673,.077,.092,.179,glow,8,3);
       });
    }
    g.joint('root','forearm'+d,0,0,0,S=>{
       S.lathe([[0,.196],[-.154,.27],[-.393,.246,.246,0,0,crewGold],
          [-.488,.249,.249,0,0,red],[-.907,.217,.217,0,0,dark],[-1,.217]],8,blue);
       S.rod([0,-.517,0],[.438*d,-.837,0],.186,.006,hot,5);
    });
    g.joint('root','wrist'+d,0,0,0,S=>{
       S.rod([0,.05,0],[0,-1,0],.197,.258,blue,8);
       for(let i=0;i<4;i++)S.rod([0,-i*.22,0],[0,-i*.22-.119,0],.239+i*.017,.231+i*.017,i%3?red:crewGold,8);
       S.jewel(0,0,0,.331,.317,.329,crewOld,8,4);
    });
    crewGarnetClaw(g,d);
 }
 for(let i=0;i<8;i++)crewGarnetFoot(g,i);
 crewGarnetTail(g);
}
function crewGarnetClaw(g,d){
 const red=crewShellRed,dark=crewShellDark,hot=crewShellLight;
 const blue=crewShellBlue;
 g.joint('root','claw'+d,0,0,0,S=>{
    S.hoop([0,0,-.08],[0,0,1],.333,.083,crewGold,12,5);
    S.strip([[0,0,.121],[.041*d,0,-.48],[d*.297,.074,-1.141],[d*.507,.037,-1.702],
       [d*.413,.018,-2.184],[d*.144,0,-2.679]],[.281,.621,.658,.417,.209,.011],
       [.246,.573,.544,.367,.239,.013],[0,1,0],[dark,red,hot,red,crewFoil],dark,hot);
    S.plate([d*.132,.553,-.391],[d*1.011,.34,-.977],[d*.524,.44,-1.706],.086,hot,red);
    S.gilt(.818).rod([d*.338,.416,-1.78],[d*.124,.538,-.486],.037,.068,crewGold,5);
    S.gilt(.231).strip([[d*.038,0,-.667],[d*-.287,-.014,-1.147],[d*.058,0,-1.731],[d*.167,.017,-2.108]],
       [.267,.1,.092,0],[.371,.266,.176,.023],[0,1,0],crewFoil,crewOld);
    for(let j=0;j<3;j++){
       const z=-1.316-j*.292,x=(.013+j*.092)*d;
       S.plate([x+.071*d,.032,z+.168],[x-.237*d,.047,z],[x+.073*d,.051,z-.168],.164,crewFoil,crewBronze);
    }
    S.gilt(.841).hoop([d*.13,.574,-.81],[0,1,0],.221,.056,crewGold,12,5);
    S.gilt(1.784).jewel(d*.13,.56,-.81,.17,.092,.17,crewShellGlass,8,3);
 });
 g.joint('claw'+d,'thumb'+d,-d*.226,-.071,-.674,S=>{
    S.strip([[0,0,0],[-d*.327,-.037,-.51],[-d*.316,0,-1.073],[d*.068,.043,-1.771]],
       [.227,.249,.173,.004],[.247,.307,.162,.005],[0,1,0],red,blue,crewGold);
    for(let j=0;j<2;j++){
       const z=-.5-j*.387;
       S.plate([-d*.271,0,z+.254],[-d*.273,.041,z-.166],[d*.124,.021,z+.064],.136,crewFoil,crewOld);
    }
 });
}

function crewGarnetFoot(g,i){
 const d=i%2?1:-1;
 g.joint('root','upper'+i,0,0,0,S=>{
    S.lathe([[0,.148],[-.426,.197,.181,0,0,crewShellLight],
       [-.81,.119,.143,0,0,crewGold],[-.951,.141],[-1,.13]],6,crewShellRed);
    S.gilt(.038).jewel(0,-.967,0,.181,.21,.169,crewShellBlue,7,3);
 });
 g.joint('root','lower'+i,0,0,0,S=>{
    S.lathe([[-.067,.132],[-.147,.177,.159,0,0,crewShellLight],[-.541,.114,.086,0,0,crewShellDark],
       [-.739,.076,.066,0,0,crewGold],[-1,.016]],6,crewShellSea);
    S.plate([0,-.193,0],[.323*d,-.086,.084],[0,-.473,0],.079,crewShellRed,crewShellDark);
 });
}
function crewGarnetTail(g){
 let joint='thorax';
 for(let i=0;i<6;i++){
    const r=.766-.069*i;
    joint=g.joint(joint,'back'+i,0,i?0:-.17,i?.519:.911,S=>{
       S.at(0,0,.09,0,Math.PI*.5);
       S.lathe([[-.233,r*.784,r*.593,0,0,crewShellBlue],[-.071,r*.92,r*.83,0,0,crewShellRed],
          [.067,r*1.093,r*.911,0,0,crewShellLight],[.39,r,r*.827,0,0,crewGold],[.441,r,r*.799,0,0,crewShellSea],
          [.518,r*.681,r*.531]],10,crewShellRed,.317,.127);
       S.reset();
       for(const d of [-1,1]){
          S.plate([d*r,.073,.017],[d*(r+.178),.107,.681],[d*.56*r,-.304,.311],.127,crewShellLight,crewShellDark);
       }
       S.gilt(1.516).jewel(0,r*.875,.247,.079,.067,.117,crewShellGlass,6,3);
    });
 }
 for(let i=-2;i<=2;i++){
    g.joint(joint,'fin'+i,0,0,.416,S=>{
       const edge=1.416-Math.abs(i)*.077;
       S.strip([[0,0,0],[0,.139,.563],[0,.216,edge*.851],[0,.103,edge]],
       [.128,.296,.431,.044],[.127,.204,.134,.019],[0,1,0],[crewShellRed,crewShellSea,crewShellGlass],crewShellBlue,crewGold);
       S.gilt(1.466).rod([0,.237,.422],[0,.151,edge],.061,.013,crewGold,5);
    });
 }
}

function crewGarnetPose(r,a,v){
 const j=r.j,t=v.time,body=j.thorax,second=+a.second;
 const {wind,hit,p,hop,slump,run,key}=v;
 const across=key==='lowTail',wave=key==='tidePool';
 const turn=across?TAU*v.swipe:0;
 const twist=Math.sin(turn);
 body.position.set(.029*run*Math.sin(a.stride),1.216+.093*hop+run*.117*v.beat
    -.583*slump-.174*hit+wind*(wave?.49:.146),-.117*hit);
 body.rotation.set(.067*hop+wind*.237-.223*hit-slump*.189,turn+.141*run*Math.sin(a.stride),
    .058*hop-.109*hit+.191*v.toss,'YXZ');
 j.carapace.scale.setScalar(second?.0001:1);
 for(let i=0;i<6;i++){
    const trigger=p?ss(-.7,.26,2*p.age/p.wind-1-i*.119):0;
    j['back'+i].rotation.set((i===0?.279:-.097)-.104*second-.236*wind*trigger
       +.186*v.hit+.069*Math.sin(t*5.613-i*.783)-.061*slump,
       .113*Math.cos(t*2.816-i*.59)+.161*twist,0);
 }
 for(let k=-2;k<=2;k++)j['fin'+k].rotation.set(.077*Math.sin(t*5.36+k),k*(.432+.214*wind+.085*hop),.116*k);
 for(const d of [-1,1]){
    const eye=j['eye'+d];
    eye.rotation.set(.126*hop-.22*wind+.462*slump,.252*Math.sin(t*2.686+d*.063)-d*.187,
       d*(.28-.232*wind)-v.toss*.393);
    for(let i=0;i<5;i++){
       const base=i===0,phase=t*3.782-i*.697+d*.817;
       j['whisker'+d+'x'+i].rotation.set(
          (base?.892:-.186)+.089*Math.sin(phase)+.294*slump-.119*hit+.137*wind-.097*second,
          -d*((base?.541:.043)+.107*Math.cos(phase)),0,'YXZ');
    }
    crewGarnetArms(j,a,v,d);
 }
 for(let i=0;i<8;i++){
    const d=i%2?1:-1,row=(i>>1)-1.5;
    const phase=a.stride*1.178+row*Math.PI+(i%2?Math.PI:0);
    const leg=crewV(.774*d,-.245,.431*row+.218).applyQuaternion(body.quaternion).add(body.position);
    const step=Math.sin(phase),stride=run*.567;
    const foot=crewV(d*(1.986-.131*Math.abs(row)+slump*.194),
       .031+stride*Math.max(0,step),.849*row+.414-stride*Math.cos(phase));
    if(turn)foot.applyAxisAngle(crewV(0,1,0),turn);
    const pole=crewV(d,1.533,row*.413).applyQuaternion(body.quaternion);
    const knee=crewBend(leg,foot,pole,.951,1.34);
    crewPoseLink(j['upper'+i],leg,knee,1,1);
    crewPoseLink(j['lower'+i],knee,foot,1,1);
 }
}
function crewGarnetArms(j,a,v,d){
 const {wind,hit,key,p,slump,time:t}=v,body=j.thorax;
 const jaw=key==='clawShut',hook=key==='tugHook',turn=key==='lowTail',wave=key==='tidePool';
 const power=jaw?1:hook?.83:turn?.431:wave?.13:.551;
 const active=d===(p?.sign||a.direction);
 const start=crewV(.849*d,-.097,-.746).applyQuaternion(body.quaternion).add(body.position);
 const distance=(active?1.293:.426)*power;
 const h=1.161+.169*Math.sin(t*3.141+d)+wind*(wave?1.219:.784)-.456*hit-slump*.781;
 const x=d*(1.84+.296*wind-.591*hit+.191*Math.sin(t*2.247+d)+.32*slump);
 const hand=crewV(x,h,-.733+wind*.713-hit*distance);
 const claw=j['claw'+d];
 const size=d>0?.954:.797;
 const flare=jaw?0:wind*.319;
 let yaw=d*(.347-flare)+hit*(active?.499:-.291);
 let pitch=.179*Math.sin(t*2.83)+wind*.56-hit*.193;
 let roll=d*(-.281+.167*wind-.217*hit-.434*slump);
 if(jaw&&p){
    const angle=crewJawAngle(p);
    const k=ss(-p.wind*.69,-6,p.age-p.wind);
    // On the active stroke the bright tip sits on the same ray
    // and hinge as the printed threat. Keep space for the joint
    // as the claws meet and the player jumps between them.
    const length=p.reach-CREW_TAILOR_HINGE;
    const turn=d*(.229-angle);
    const end=crewV(d*length*Math.sin(angle),.462+.135*d,-CREW_TAILOR_HINGE-length*Math.cos(angle));
    end.sub(crewV(d*.144,0,-2.679).multiplyScalar(size).applyAxisAngle(crewV(0,1,0),turn));
    hand.lerp(end,k);
    yaw=lerp(yaw,turn,k);pitch*=1-k;roll*=1-k;
 }else if(hook&&p&&active){
    const raise=ss(-16,4,p.age-p.wind);
    hand.lerp(crewV(d*.331,.947,-3.213),raise);yaw*=1-raise;pitch*=1-raise;
 }else if(turn){
    hand.applyAxisAngle(crewV(0,1,0),TAU*v.swipe);
    yaw+=TAU*v.swipe;
 }
 claw.position.copy(hand);
 claw.rotation.set(pitch,yaw,roll,'YXZ');claw.scale.setScalar(size);
 j['thumb'+d].rotation.y=d*(.169+.507*wind-.201*hit+.099*Math.sin(t*4.65+d)+.361*slump);
 const pole=crewV(d*1.311,.57+.461*wind,.31).applyQuaternion(body.quaternion);
 const elbow=crewBend(start,hand,pole,.981,1.272);
 crewPoseLink(j['forearm'+d],start,elbow,1,1);
 crewPoseLink(j['wrist'+d],elbow,hand,1,1);
}
