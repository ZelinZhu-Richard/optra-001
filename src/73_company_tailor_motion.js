/* The feet keep purchase on the roof during the wind-up. On takeoff
   the knees fold back and the tips of the primaries lag the wrist. */
function crewBird(g){
 const c=CREW_BIRD_INK;
 g.joint('root','breast',0,2.476,0,crewBirdChest);
 crewBirdNeck(g);
 for(const d of [-1,1]){
    crewBirdWing(g,d);
    g.joint('root','thigh'+d,0,0,0,S=>{
       S.rod([0,0,0],[0,-1,0],.283,.093,c.ink,8);
       S.rod([0,-.34,0],[0,-.82,0],.213,.141,c.glaze,8);
       for(const k of [-1,1])S.line([[.149*k,0,0],[.2*k,-.413,0],[.084*k,-1,0]],.044,crewGold);
       S.hoop([0,-.757,0],[0,1,0],.15,.058,c.scarlet,9,4);
       S.jewel(0,-1,0,.221,.174,.164,crewOld);
    });
    g.joint('root','shin'+d,0,0,0,S=>{
       S.rod([0,0,0],[0,-1,0],.083,.087,crewGold,7);
       S.rod([0,-.426,0],[0,-.857,0],.119,.112,c.red,7);
       for(const f of [.201,.422,.83])S.hoop([0,-f,0],[0,1,0],.111,.043,crewFoil,8,4);
       S.jewel(0,0,0,.096,.143,.181,c.porcelain);
    });
    g.joint('root','claw'+d,0,0,0,S=>{
       S.jewel(0,.211,0,.193,.174,.194,c.ink,7,5);
       for(let i=-1;i<3;i++){
          const u=i===2?.093:i*.413,z=i===2?.461:i?-.518:-.722;
          const points=[[0,.182,0],[u*.63,.079,z*.548],[u,.146,z*.921],[u,.011,z*1.233]];
          S.line(points,[.087,.107,.069,.019],crewOld,6);
          S.rod(points[1],points[2],.085,.073,crewGold,6);
          S.jewel(...points[2],.082,.083,.08,c.red,5,4);
       }
    });
    for(let i=0;i<4;i++){
       const len=2.648+i*.632;
       const vane=g.joint('breast','tail'+d+'_'+i,d*(.032+.127*i),-.098+.083*i,1.167,S=>{
          const up=[0,1,0];
          S.strip([[0,0,0],[d*.136,0,.91],[d*.163,-.148,len*.85],[d*.255,-.126,len]],
             [.116,.348,.242,.052],[.082,.153,.079,.022],up,
             [c.glaze,c.blue,i===3?c.red:c.ink],c.ink,crewGold);
          S.strip([[0,.11,0],[d*.136,.174,.924],[d*.176,-.041,len*.84],[d*.255,-.098,len]],
             [.045,.104,.073,.002],[.024,.041,.02,.01],up,i===3?c.rose:c.porcelain,c.ink,crewFoil);
          S.hoop([d*.153,-.006,len*.746],[0,1,.064],.166,.043,crewGold,10,4);
       });
       if(i===3)g.joint(vane,'train'+d,d*.255,-.126,len,S=>{
          const edge=[[0,0,0],[d*.151,-.091,.792],[d*.048,-.168,1.701],[d*.163,-.119,2.237]];
          S.strip(edge,[.051,.107,.336,0],[.012,.054,.129,.004],[0,1,0],c.scarlet,c.wine,crewGold);
          S.jewel(d*.048,-.03,1.701,.078,.051,.177,crewFoil);
       });
    }
 }
}
function crewBirdFeet(j,d,a,v,soar){
 const hip=crewV(.489*d,-.417,.153).applyQuaternion(j.breast.quaternion).add(j.breast.position);
 const step=a.stride*1.94+Math.PI*(d===1),pad=Math.max(0,Math.sin(step))*v.run;
 const foot=j['claw'+d],base=foot.position;
 base.set(d*(.721+.262*v.slump),pad*.554,-.086+d*.202+.811*Math.cos(step)*v.run);
 base.lerp(crewV(.453*d,.977+.083*d,1.274+.082*d),soar);
 foot.rotation.set(-.91*soar-.31*pad,.136*d,-.081*d*soar);
 const heel=crewV(0,.198,0).applyQuaternion(foot.quaternion).add(base);
 const knee=crewBend(hip,heel,crewV(.212*d,.032,1),1.107,1.401);
 crewPoseLink(j['thigh'+d],hip,knee,1,1);
 crewPoseLink(j['shin'+d],knee,heel,1,1);
}
function crewBirdPose(r,a,v){
 const {p,time,run,wind,hit,slump,toss}=v,j=r.j,k=v.key;
 const bank=a.sail?.bank||0,pitch=a.sail?.pitch||0,soar=ss(0,4.34,a.y);
 const low=v.plan?.form==='beak',lash=low?wind*.879+hit:0;
 const dash=k==='shuttle'?hit:0;
 const whirl=k==='spoolSpin'?hit:0;
 const pose=k==='bobbins'||k==='skein'||k==='selvedge'?wind:0;
 const stride=Math.sin(a.stride*1.94),bob=Math.sin(3.191*time);
 const flight=Math.sin(10.526*time+.716),lift=Math.max(soar,pose,v.rage);
 const wing=lift*(.23+.649*flight)+.087*bob-.49*slump+.071*run*stride;
 const neck=ss(0,1,lash),sleep=Math.max(slump,neck);
 j.breast.position.set(.116*stride*run,2.476+.103*bob+.17*run*Math.abs(stride)+
     lift*(.19-.224*flight)-1.426*sleep-.324*dash,-.451*neck+.32*slump-.177*run);
 j.breast.rotation.set(.062*bob+pitch-.453*neck-.354*dash-.213*run-.18*slump+.276*pose,
    .107*run*stride+.053*bob+whirl*.654,bank+run*.116*stride-.38*toss);
 j.nape.rotation.set(-.193+.126*v.hop-.653*neck+.433*wind*(1-neck)-.124*run-
    .712*slump+.34*toss-.667*dash-soar*.278,
    .162*Math.sin(time*1.961)*(1-ss(0,.414,wind))*(1-hit),-.121*stride*run);
 j.head.rotation.set(-.254+.083*v.hop+.872*neck-.633*slump+.14*dash+.194*soar+.11*toss,
    -.196*j.nape.rotation.y,-.73*bank+.093*bob+.397*slump);
 const jaw=low&&p?crewJawAngle(p)*ss(0,.484,p.age/p.wind):.031+.018*bob+.314*pose+.11*lift;
 for(const d of [-1,1]){
    j['shear'+d].rotation.y=-d*jaw;
    crewBirdFeet(j,d,a,v,soar);
    const close=sat(.248+.399*run+.583*dash+.83*slump+.09*v.hop-.876*lift-.217*wind-.491*whirl);
    const roll=d*(wing+.092*wind+.367*neck+.091*whirl);
    j['elbow'+d].rotation.set(.091*bob+.047*d-.14*neck,-d*close*.97,roll,'ZXY');
    j['fan'+d].rotation.set(-.086*lift,-d*(.533*close+.124*bob+.144*neck),
        d*(.087+.398*lift*Math.sin(10.526*time-.424)+.129*close),'ZXY');
    for(let i=0;i<10;i++){
       const f=i/9;
       j['quill'+d+'_'+i].rotation.set(.012*i+.084*close,
          -d*(-.129+f*1.423+(.217-.533*f)*close+.023*Math.cos(3.4*time+i*.624)),
          d*(.097+.141*lift*Math.sin(10.526*time-1.07-.609*f)-.237*f+.049*bob),'YZX');
    }
    for(let i=0;i<3;i++){
       const loop=j['eyelet'+d+'_'+i],n=2*i+(d===1?0:1);
       loop.scale.setScalar(n<(a.spool?.left??6)?1:.0001);
       loop.rotation.x=.22*bob-.219*flight+.061*i;
    }
    for(let i=0;i<4;i++){
       const θ=.029+.137*i-.023*i*close+.031*lift;
       j['tail'+d+'_'+i].rotation.set(.012+pitch*.367+.071*bob-.18*slump+.124*dash,
          d*θ+.053*stride*run,-.56*bank+d*.071*i,'YXZ');
    }
    j['train'+d].rotation.set(.181*Math.sin(time*5.404+d*.817)+.102-.198*slump,
       -.248*Math.sin(time*3.141+d*.217),.157*d+.31*bank);
 }
}
