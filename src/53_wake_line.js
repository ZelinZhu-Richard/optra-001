/* The open reach between the coast and the Tide Post. Local -Z points
   along its tangent. Left and right are always the rider's, even when
   the current carries her around Quire in the opposite direction. */
function wakeLine(q,aspect,calm=false){
 const time=q.at*STEP,slim=1-ss(.48,1.51,aspect);
 const track=lerp(9.383,4.716,slim),angle=q.side*(.137+.0756*time);
 const rise=q.state==='rise'?q.t:361;
 const end=q.state==='dawn'?q.t:q.state==='won'?1110:0;
 const lost=q.state==='fall'?q.t:q.state==='lost'?213:0;
 const cut=q.state==='dive'?q.t:end||q.state==='dawn'?364+end:-1;
 const d=q.lane?q.lane.end-q.at:999;
 const lane=q.lane,door=lane&&!wakeQuill(lane);
 const strike=cut-wakeStrike,n=q.phase,side=[1,-1,q.side][n];
 const blend=ss(223,448,cut),act=n+(n<2?blend:0);
 const storm=ss(.061,.95,act)*ss(2.28,1.19,act),east=ss(1.08,2,act);
 const focus=ss(0,114,cut)*ss(390,247,cut);
 const rush=ss(81,186,cut)*ss(269,205,cut);
 const snap=cut<0?0:ss(-12,0,strike)*ss(117,0,strike);
 const wash=ss(43,334,end);
 const arc=ss(19,160,rise);
 const danger=ss(165,34,d)*ss(-26,6,d);
 const swell=door?danger:0;
 const laneSign=lane?.side||0;
 const recoil=q.last?.grade>0?ss(27,44,q.at-q.last.when)*ss(96,41,q.at-q.last.when):0;
 const intro=1-ss(85,344,rise),drift=ss(24,127,lost);
 return {time,slim,calm,track,angle,x:251*Math.sin(angle),z:251*Math.cos(angle),yaw:angle-q.side*Math.PI/2,
    rise,intro,end,lost,drift,cut,d,door,strike,side,act,storm,east,focus,rush,snap,wash,
    arc,danger,swell,laneSign,recoil};
}
function wakeMonster(q,k){
 const {time:t,focus,cut,strike,side,snap,slim,arc,danger,swell,laneSign,recoil,intro,end,wash}=k;
 const hiss=q.lane?.kind==='wave'?1:0;
 const push=ss(14,59,strike)*ss(194,71,strike);
 const inky=1-wash;
 const glide=ss(84,289,end),leap=ss(111,289,end)*ss(554,311,end);
 const plunge=ss(22,119,end)*ss(256,139,end);
 const wake=ss(182,363,end);
 const x=(8.23-4.126*slim)*Math.sin(t*.914+.34)*wakeSway(k);
 const y=14.566+2.412*Math.cos(t*1.967)+1.803*q.phase;
 const z=-37.61-2.985*Math.cos(1.839*t);
 const aim=ss(26,124,cut)*ss(367,222,cut);
 const a=lerp(x,-side*3.67,aim)-laneSign*5.626*swell;
 const h=lerp(y,14.17+q.phase*1.147,aim);
 const b=lerp(z,-28.32,aim);
 return {
    x:lerp(a,side*(9.221-4.349*slim+.864*Math.cos(end*.01731)),glide)+intro*12*q.side,
    y:lerp(h,9.356+5.156*leap+Math.cos(end*.012)*1.384,glide)-32.232*plunge
       -29.651*(1-arc)+6.18*intro*arc-6.112*swell+6.24*push+1.81*recoil+1.672*hiss*danger,
    z:lerp(b,-20.126+30.435*wake-2.558*Math.cos(end*.011),glide)+6.17*intro+12.319*swell+3.271*danger-5.23*push,
    yaw:lerp(-a*.018,-side*.154,aim)+laneSign*.428*swell+ss(165,367,end)*side*(Math.PI+.26+.191*Math.cos(end*.0093)),
    pitch:lerp(.162+.18*danger+.117*Math.sin(t*2.877),-.037,aim)
       -1.23*(1-arc)-.818*push-.31*recoil-.246*wash+.136*leap+.616*ss(42,114,end)*ss(281,175,end),
    roll:side*(.229*Math.cos(t*1.846)-.389*push)+.54*laneSign*swell-.49*intro*q.side,
    size:(3.786+q.phase*.231+.437*focus)*(1-.219*slim)*(1-.441*ss(77,177,end)),
    gape:(.169+.082*Math.cos(5.723*t)+danger*.59+.196*intro)*(1-.66*focus)*(1-.907*wash),
    flare:.787+.164*Math.sin(t*2.814)+.215*snap,
    sweep:side*(.58+.668*Math.sin(t*1.922))+.484*wash,sink:1.337-.263*wash,
    kick:Math.max(snap,.771*recoil),glow:inky
 };
}
function wakeSway(k){
 return (1-k.focus*.229)*(1-k.swell*.757)*(1-k.danger*.339);
}
function wakeBird(q,k){
 const {time:t,track,cut,strike,side,calm,end,intro,drift}=k;
 const seed=ss(0,142,cut),home=ss(229,452,cut);
 const bank=q.bank*(1-seed),wing=q.wing;
 const x=q.x*track*(1-seed),y=4.655+.211*Math.cos(t*5.117);
 const charge=ss(5,98,cut)*ss(205,114,cut);
 const after=ss(201,308,cut)*ss(461,312,cut);
 const dive=ss(75,196,cut)*ss(313,214,cut),streak=ss(198,223,cut)*ss(372,252,cut);
 const beat=ss(218,295,cut)*ss(467,327,cut);
 const pitch=.017*Math.sin(t*4.812)+.191*wing+.224*charge-.16*dive+.427*streak;
 const driftX=-side*(2.302-.672*k.slim+.769*Math.sin(end*.0097))*ss(114,342,end);
 return {
    x:x+side*(8.615*charge+8.682*after)+driftX,
    y:y+wing*2.57+Math.abs(bank)*.566+12.76*charge+7.16*after+3.97*intro-3.272*drift,
    z:-16.828*seed*(1-home)+2.774*intro-3.65*after,
    pitch:pitch-.183*intro-.546*drift,
    yaw:-.116*q.turn*(1-seed)+side*(.573*charge-.276*after)-.41*drift,
    tilt:bank+side*(.653*charge-.806*streak-.393*after)+drift*.977,
    bank:bank+side*(.653*charge-.806*streak-.393*after)+drift*.977+
       (calm?0:.117*q.bruise*Math.sin(42*t)+side*TAU*ss(249,409,cut)),
    size:lerp(.692,.527,k.slim),wing,beat,charge,dive,streak,
    clash:ss(102,207,cut)*ss(337,207,cut),
    wind:1-ss(-4,14,strike)*ss(76,26,strike)
 };
}
