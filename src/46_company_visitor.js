/* Iro is the ninth person, not a fifth colour. Keep the regular
   roster, equipment, formation, eightfold seal and pilot indices
   unchanged, including while a previous fighter finishes a move. */
const CREW_KEEPER={
 id:'iro',name:'Iro',element:'Ember',role:'Conductor',class:'Parasol',job:'The keeper of the flock',
 color:0xff624d,bright:0xffefcb,ink:0x711d42,cloth:0xbb2845,
 hp:1250,atk:1,weight:1.08,reach:1.481,height:1.88,radius:.376,run:7.38,
 skill:'Live wire',burst:'Eye of the storm',heavy:'Cloudburst',cd:988,
 practice:'Open the parasol just before a hit. Release heavy to send the rain back.',
 gift:'Pin one end of a live wire. Run around your enemies or switch hands to drag it through them.',
 finish:'Three lanterns circle your target. Their lines close in and the triangle collapses in a single strike.',
 bio:'Iro carried the same unopened letter around the mountain for thirty winters. Today she is going to deliver it.',
 line:'Good. A little rain.',
 arms:[
    ['Hibiscus','Catching an attack restores health to the party.'],
    ['Rain glass','Switch to a new colour while Live wire lasts to call down lightning.']
 ]
};
const CREW_KEEPER_MOVES={
 one:crewForm('Cane',39,28,1.46,[crewCut(8,18,71,14,[97,-71,-18,13])]),
 two:crewForm('Crook',42,31,1.34,[crewCut(9,21,86,15,[-88,119,18,-11])]),
 three:crewForm('Two petals',55,43,1.61,[
    crewCut(7,18,51,9,[101,-62,-24,21]),
    crewCut(23,34,61,12,[-96,69,20,-17],{element:1})]),
 four:crewForm('Opening day',73,53,1.88,[
    crewCut(16,35,169,34,[154,-187,1,7],{element:1,lift:5.3,push:5.1,wide:.385})]),
 tag:crewForm('Crosswind',49,30,2.94,[crewCut(8,21,95,21,[-96,109,-31,16],{element:1,lift:3.9})]),
 air:crewForm('Downpour',69,54,1.58,[crewCut(13,32,133,31,[90,-57,42,-61],{element:1,wide:.39})],{drop:19}),
 heavy:crewForm('Cloudburst',72,54,1.76,[
    crewCut(12,27,131,32,[86,-87,22,-13],{element:1,wide:.38}),
    crewCast(27,'cloudburst',117,26,{element:1})],{armor:27}),
 skill:crewForm('Live wire',71,46,0,[crewCast(24,'weatherwire',171,39,{element:1})],{armor:31}),
 burst:crewForm('Eye of the storm',173,145,0,[crewCast(94,'thunderhead',267,64,{element:1})],{cinema:88,armor:141})
};
function crewKeeper(q){
 if(!q.keeper){
    const a=crewActor(0,crewLead(q),q.book,q.level,8),core=q.roster[0];
    crewBindVitals(a,core);
    a.rain=0;
    q.people=q.roster.concat(a);q.keeper=a;
 }
 return q.keeper;
}
function crewKeeperSeat(q,guest){
 if(guest){q.ember=q.heroes[0];q.heroes[0]=q.keeper;}
 else if(q.ember){q.heroes[0]=q.ember;q.ember=null;}
}
function crewKeeperFall(q,current){
 for(const a of [q.keeper,q.ember]){
    if(!a)continue;
    if(a!==current){a.stay=a.entry=a.fade=0;a.action=null;}
    a.rain=0;
 }
 q.weatherwire=null;
}
// The explicit menu choice can arrive in the middle of a switch
// cooldown or a cinematic. Leave the next tag free to replace it.
function crewKeeperReturn(q){
 if(q.ember||!crewRainStreet(q)||!q.heroes[0].hp)return;
 for(let i=q.queue.length-1;i>=0;i--)if(q.queue[i].tag)q.queue.splice(i,1);
 q.queue.push({key:CREW_KEY.keeper,tag:true,at:q.t,expires:q.t+240});
}
function crewKeeperOrders(q){
 const k=CREW_KEY;
 const cmd=q.queue.find(x=>x.key===k.keeper||q.ember&&(x.key===k.tuck||x.key===k.handoff));
 if(!cmd)return false;
 if(!crewRainStreet(q)){
    crewConsume(q,cmd.key);
    crewDeny(q,0,q.book?.crane?.clear?'Call Iro on foot in Bellwater or on Mount Quire':'Win One More Circle to call Iro');
    return false;
 }
 const a=q.ember||crewKeeper(q);
 if(!a.hp){
    crewConsume(q,cmd.key);crewDeny(q,0,'Ember at rest  ·  Return to a lantern');return false;
 }
 if(a.action||a.entry||a.stay||q.tagCool)return false;
 crewConsume(q,cmd.key);
 return crewTag(q,0,false,false,!q.ember);
}
// Piloting and riding belong to the eight couriers. Give the active
// Ember courier the same foothold without granting a second safety
// window, healing, cancelling a strike or advancing an assist.
function crewKeeperRetire(q){
 if(!q.ember)return true;
 const h=crewLead(q),b=q.ember;
 if(b.action||h.action||h.stun||h.travel||b.stay||!h.hp)return false;
 for(const k of ['x','y','z','yaw','vx','vy','vz','kx','kz','ground','swim','wet','glide','airDodge','flight',
    'sail','airCuts','stride','deck','safety','leap','climb','rideWind'])b[k]=h[k];
 b.ox=b.x;b.oy=b.y;b.oz=b.z;b.oyaw=b.yaw;b.fade=1;b.stun=b.entry=b.chain=b.fallen=0;
 h.stay=h.fade=0;h.climb=null;h.glide=false;
 crewKeeperSeat(q,false);
 return true;
}
// Solve the haft in the same space as the cutting edge. A running
// blade lies behind the sleeve. An open canopy becomes the glider.
function crewKeeperGrip(a,m,t,arc,g){
 const key=a.action?.key,run=ss(0,6.37,Math.hypot(a.vx,a.vz)),step=Math.sin(a.stride*1.516);
 const w=arc?.alpha||0;
 const mix=(u,r,h,f,s,p)=>{
    g.r=lerp(g.r,r,u);g.h=lerp(g.h,h,u);g.f=lerp(g.f,f,u);
    g.swing+=angDiff(s,g.swing)*u;g.pitch=lerp(g.pitch,p,u);
 };
 mix(1-w,.451+.041*run,1.03+.07*run-.062*step,.279-.258*step*run,2.512+run*.343,.72-run*1.096);
 if(key==='dodge')mix(ss(0,10,t)*ss(51,30,t),.58,.79,-.21,2.931,-.206);
 if(key==='draw')mix(ss(0,9,t),.193,1.15,.584,.061,.086+.223*ss(0,58,t));
 if(key==='skill')mix(ss(0,17,t)*ss(65,38,t),.367,1.169,.686,.16,.073);
 if(key==='burst'||key==='chorus'){
    const k=ss(0,39,t)*ss(m.total,m.cinema+17,t);
    mix(k,.472,1.51+.16*ss(34,76,t),.257,2.381+.832*ss(0,67,t),1.34);
 }
 if(a.climb)mix(1,.286,1.413+.247*step,.447,2.569,.774);
 if(a.glide||a.sail)mix(a.glide?1:sat(a.sail/25),.201,1.79,.312,.496,1.514);
 return g;
}
