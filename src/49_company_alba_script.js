/* One more circle. All marks are relative to the paper underfoot.
   The same marks can be reached on either downstroke of a wing. */
const CREW_ALBA_LINES={
 arrive:[
    [349,679,'Iro','One more circle, Alba.'],
    [715,1069,'Iro','There’s a girl still out in this rain.'],
    [1088,1421,'Iro','You want the night watch, courier?'],
    [1441,1647,'Iro','Take it.']
 ],
 change:[
    [48,317,'Iro','Her mittens were red.'],
    [376,648,'Iro','I tied them together with string.']
 ],
 lost:[[71,481,'Iro','It’s all right. I’ll sit up with you.']],
 quiet:[[201,527,'Iro','Will you watch for her while I sleep?']],
 home:[
    [78,367,'Iro','I know that crooked little W.'],
    [408,803,'Wing','“…I’d never have found the village.”'],
    [912,1112,'Iro','Oh, Alba.'],
    [1229,1587,'Iro','She beat us home.']
 ]
};
const CREW_ALBA_ANSWER=[
 [561,891,'Courier','Leave the lamp. I have the watch.'],
 [561,891,'Courier','A letter for you. Sorry about the water.']
];
function crewAlbaLine(w){
 const t=w.moment;
 if(w.mode==='quiet'&&t>=561&&t<891)return CREW_ALBA_ANSWER[+!!w.home];
 return CREW_ALBA_LINES[w.mode]?.find(l=>t>=l[0]&&t<l[1])||null;
}
function crewAlbaCurtain(q){
 const w=q.alba,o=w.keeper,h=crewLead(q),m=w.mode;
 o.iro.film=null;
 if(m==='duel'||m==='lift')return;
 const pose=o.iro.film={t:0,scene:m,look:0,chin:0,eyes:0,breath:0,arm:0,soft:0,
    lean:0,flourish:0,say:0,offer:0,smile:0,rest:0,wind:0,present:0};
 if(m==='arrive'){
    o.yaw=w.pose.yaw;
    o.iro.canopy=1;
    w.storm=.074;w.bank=w.storm;
    pose.chin=.123;
 }
 if(m==='change'||m==='quiet'||m==='lost'){
    w.hold={hero:crewIroLocal(w,h),keeper:crewIroLocal(w,o),storm:w.storm};
    // Resolve any airborne finish before directing the next shot.
    // The living bird keeps its full translation and turn.
    const at=crewIroLimit(w.hold.hero.x,w.hold.hero.z,1,40.1);
    w.hold.shoe=at;
    crewAlbaBoard(q,h,at.x,at.z,h.yaw);
    o.gone=false;
    o.yaw=crewYaw(o,h);h.yaw=crewYaw(h,o);
    o.iro.canopy=0;
    w.bolts.length=0;w.curtain=null;w.gaze=w.call=0;
    o.fracture=0;o.coat=-1;o.tint=o.root=0;
 }
 if(m==='won'){
    w.storm=w.thunder=w.bank=0;w.rise=1;
    pose.smile=w.home?.91:.47;pose.rest=1;
    w.call=w.gaze=0;
 }
}
function crewAlbaStagePair(q,x,z,u,v){
 const h=crewLead(q),o=q.alba.keeper;
 crewAlbaBoard(q,h,x,z);crewAlbaBoard(q,o,u,v);
 h.yaw=crewYaw(h,o);o.yaw=crewYaw(o,h);
}
function crewAlbaAct(q,w,h,o,m){
 const p=o.iro.film,t=w.moment,L=CREW_ALBA_SCENES[m]||0;
 const ease=(a,b)=>ss(a,b,t);
 const beat=(a,b,c,d)=>ease(a,b)*ease(d,c);
 const line=crewAlbaLine(w);
 p.t=t;
 if(line?.[2]==='Iro'){
    const n=t-line[0];
    p.say=ss(0,23,n)*ss(line[1]-34,line[1]-78,t)*(.487+.311*Math.sin(.253*n)+.174*Math.cos(.436*n));
 }else p.say=0;
 if(w.hold&&t<210&&(m==='quiet'||m==='change'||m==='lost')){
    const k=ease(93,0);
    const start=w.hold.hero,base=w.hold.shoe;
    const b=crewAlbaPoint(w.pose,lerp(base.x,start.x,k),lerp(base.z,start.z,k),k*start.lift,w.mark);
    h.x=b.x;h.y=b.y;h.z=b.z;
    const from=w.hold.keeper;
    o.y=crewAlbaPoint(w.pose,from.x,from.z,k*from.lift,w.mark).y;
 }
 if(m==='arrive'){
    o.iro.canopy=ease(1538,1441);
    w.call=beat(402,519,617,697);
    w.gaze=.672*beat(349,539,752,998);
    const turn=ease(763,989);
    o.yaw=angDiff(w.pose.yaw+Math.PI*turn,0);
    w.storm=.074+ease(381,1013)*.11;
    p.look=.773*beat(688,818,893,1025)-.184*beat(1128,1164,1222,1276);
    p.chin=.123+.147*beat(328,471,667,906)-.178*ease(688,943)+.146*beat(1172,1196,1296,1346);
    p.eyes=beat(710,789,873,927)+.913*beat(1326,1353,1397,1438);
    p.soft=.931*ease(1086,857);
    p.flourish=beat(1379,1468,1531,1649);
    if(t>=L){w.storm=.184;crewAlbaRelease(q,98);}
 }else if(m==='change'){
    w.storm=lerp(w.hold.storm,.962,ease(33,L-75));
    o.iro.canopy=beat(57,151,L-94,L-29);
    w.call=beat(73,204,369,529);
    w.gaze=-.419*beat(94,233,516,608);
    p.chin=-.27*ease(197,8)+.324*beat(68,167,303,435);
    p.eyes=beat(9,38,372,443);
    p.arm=beat(33,121,342,472);
    p.wind=beat(57,143,527,L);
    p.lean=.728*ease(191,14);
    if(t===286){
       crewAlbaStagePair(q,1.37,3.7,-5.17,-2.46);
       crewHealParty(q,[373,199,83][q.level]);
    }
    if(t===313||t===374)w.thunder=t===313?.493:.764;
    if(t>=L){w.storm=.962;crewAlbaRelease(q,73);}
 }else if(m==='quiet'){
    w.storm=w.hold.storm*ease(621,17);w.rise=ease(138,L)*.916;
    p.lean=beat(0,76,149,376);
    p.chin=-.387*ease(411,11)+.054*ease(303,379);
    p.eyes=beat(31,74,271,349)+.34*beat(473,523,683,766);
    p.soft=ease(19,207);
    p.rest=ease(118,319);
    p.look=.271*beat(333,362,432,556);
    p.arm=.327*beat(266,443,586,801);
    p.smile=w.home?0:.73*ease(681,857);
    p.present=w.home?ease(713,910):0;
    if(t===190)crewAlbaStagePair(q,-.9,1.4,.744,-.996);
    if(t===667)w.call=.01;
    if(t>=L)crewAlbaMode(q,w.home?'home':'won');
 }else if(m==='home'){
    w.storm=0;w.rise=.916+.084*ease(331,878);
    p.rest=1;p.soft=1;p.present=ease(1048,847);
    p.chin=-.39*ease(971,798)+.264*beat(926,1137,1397,1598);
    p.look=-.12*ease(839,167)+.649*beat(894,1067,1431,1571);
    p.eyes=beat(789,839,937,989)+.891*beat(1197,1337,1422,1584);
    p.smile=ease(841,1101);p.offer=ease(1091,752);
    w.call=beat(1033,1187,1306,1492);
    w.gaze=.919*beat(869,1102,1313,1547);
    if(t>=L)crewAlbaMode(q,'won');
 }else if(m==='lost'){
    o.iro.canopy=ease(67,149);p.chin=-.21;p.soft=ease(0,84);
    if(t===61)crewAlbaStagePair(q,.144,1.06,-.196,-.581);
    w.storm*=.996;
    if(t>=L)crewAlbaMode(q,'retry');
 }else if(m==='retry'){
    o.iro.canopy=1;p.chin=-.21;p.soft=1;
 }
}
