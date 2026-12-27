/* Move sheets. Each cut names its part of the actual blade path.
   open is the first frame in which the next ordinary attack can
   replace recovery. A switch never deletes an outgoing attack. */
function crewCut(at,end,power,guard,arc,options={}){
 return {kind:'edge',at,end,power,guard,arc,...options};
}
function crewCast(at,kind,power,guard,options={}){
 return {kind,at,end:at,power,guard,...options};
}
function crewForm(name,total,open,travel,strikes,options={}){
 return {name,total,open,travel,strikes,...options};
}
const CREW_MOVES=[
 {
    one:crewForm('Tinder',43,31,1.51,[crewCut(10,20,75,13,[109,-96,14,-15])]),
    two:crewForm('Hone',44,31,1.65,[crewCut(10,21,82,14,[-106,116,-25,16])]),
    three:crewForm('Rising sun',57,44,1.84,[crewCut(16,29,111,18,[51,-46,-49,63],{lift:4.6,element:1})]),
    four:crewForm('Sunset',74,55,2.29,[
       crewCut(10,19,51,8,[-84,90,25,-9]),
       crewCut(28,43,163,33,[139,-128,13,-24],{element:1,push:8,wide:.42})]),
    tag:crewForm('Flint',49,29,2.58,[crewCut(7,19,94,15,[97,-112,-19,19],{element:1})]),
    heavy:crewForm('Flame wheel',77,59,2.34,[
       crewCut(11,31,134,29,[151,-208,4,-6],{element:1,wide:.57}),
       crewCast(34,'wheel',82,19,{element:1})]),
    skill:crewForm('Kindle',85,63,2.25,[
       crewCut(21,37,176,42,[57,-41,-65,74],{element:1,lift:9,wide:.42}),
       crewCast(35,'pillar',112,26,{element:1})],{parry:[1,31],armor:41}),
    burst:crewForm('Sunbreak',159,132,2.2,[
       crewCut(65,81,244,52,[166,-174,13,-12],{wide:.81,element:1}),
       crewCast(77,'sun',226,47,{element:1})],{cinema:59,armor:145}),
    air:crewForm('Firefall',61,44,2.48,[crewCut(10,27,118,26,[9,-23,85,-87],{wide:.42,element:1})],{drop:16})
 },
 {
    one:crewForm('Sparrow',40,29,.13,[crewCast(13,'arrow',81,12)]),
    two:crewForm('Heron',44,32,.12,[crewCast(14,'arrow',90,13)]),
    three:crewForm('Kestrel',57,44,.15,[
       crewCast(12,'arrow',56,9),crewCast(26,'arrow',59,9,{element:1})]),
    four:crewForm('Formation',77,54,-.81,[crewCast(28,'flock',148,23,{element:1})]),
    tag:crewForm('Headwind',47,29,-.63,[crewCast(9,'arrow',103,16,{element:1})]),
    heavy:crewForm('Long draw',58,39,-.44,[crewCast(8,'pierce',177,37,{element:1})]),
    skill:crewForm('Crosswind',84,57,-2.79,[crewCast(24,'funnel',132,26,{element:1})],{guard:[6,35]}),
    burst:crewForm('Eye of the storm',154,134,0,[crewCast(68,'storm',192,41,{element:1})],{cinema:57,armor:141}),
    air:crewForm('Lark',52,37,-.38,[crewCast(12,'flock',99,16,{element:1})])
 },
 {
    one:crewForm('Dot',35,25,1.8,[crewCut(7,15,63,10,[104,-89,9,-8])]),
    two:crewForm('Comma',36,25,1.66,[crewCut(8,16,66,10,[-121,96,16,-11],{side:-1})]),
    three:crewForm('Cursive',51,39,1.86,[
       crewCut(8,17,54,9,[92,-116,-18,21]),
       crewCut(19,28,57,11,[-102,111,-19,26],{side:-1,element:1})]),
    four:crewForm('Underline',49,37,1.6,[crewCut(11,25,106,18,[-129,107,-6,4],{side:-1,wide:.32})]),
    five:crewForm('Full stop',72,54,2.28,[
       crewCut(18,35,109,17,[120,-136,38,-11],{element:1,wide:.41}),
       crewCut(24,41,118,18,[-111,127,34,-13],{side:-1,element:1,push:6,wide:.41})]),
    tag:crewForm('Signature',45,28,3,[crewCut(8,22,99,15,[138,-143,9,-9],{wide:.3,element:1})]),
    heavy:crewForm('Undertow',75,55,4.45,[
       crewCut(9,21,82,14,[-132,124,-17,22],{side:-1,wide:.27,element:1}),
       crewCut(26,41,144,25,[144,-149,30,-29],{wide:.5,element:1})],{through:true,guard:[9,29]}),
    skill:crewForm('Carbon copy',73,45,6.63,[
       crewCast(7,'copy',66,12,{element:1}),
       crewCut(9,33,164,24,[171,-190,9,-19],{element:1,wide:.59})],{through:true,guard:[2,46]}),
    burst:crewForm('High water',165,140,0,[
       crewCast(68,'water',201,44,{element:1}),
       crewCut(77,98,131,21,[178,-185,9,-21],{element:1,wide:.64})],{cinema:60,armor:148}),
    air:crewForm('Flying ink',56,41,2.65,[
       crewCut(7,23,90,14,[144,-137,5,-32],{element:1}),
       crewCut(13,28,99,13,[-111,112,12,-37],{side:-1})],{drop:21})
 },
 {
    one:crewForm('Haul',64,48,1.71,[crewCut(19,32,139,36,[108,-111,14,-14],{wide:.43})],{armor:26}),
    two:crewForm('Swing',75,55,2.05,[crewCut(23,41,167,44,[-135,129,-9,13],{element:1,wide:.5})],{armor:35}),
    three:crewForm('Soundings',101,78,2.42,[
       crewCut(33,48,184,51,[13,-21,87,-55],{wide:.52,element:1}),
       crewCast(47,'impact',110,28,{element:1})],{armor:63}),
    tag:crewForm('Dead weight',63,40,2.5,[crewCut(12,27,133,32,[121,-133,-2,16],{element:1,wide:.54})]),
    heavy:crewForm('Keelhaul',98,71,2.26,[
       crewCut(10,32,134,42,[181,-181,1,24],{element:1,wide:.67}),
       crewCut(38,56,179,53,[-37,25,87,-61],{element:1,wide:.64}),
       crewCast(56,'impact',84,32,{element:1})],{armor:59}),
    skill:crewForm('Weigh anchor',103,76,.7,[crewCast(26,'hook',191,63,{element:1})],{armor:80}),
    burst:crewForm('The ninth bell',191,165,2,[crewCast(98,'bell',611,169,{element:1})],{cinema:78,armor:173}),
    air:crewForm('Plummet',71,57,2.15,[crewCut(9,30,141,48,[8,-18,93,-83],{wide:.67,element:1})],{drop:21,armor:47})
 }
];
const CREW_CHAIN=[4,4,5,3,5,4,4,3,4];
const CREW_NAMES=['one','two','three','four','five'];
const CREW_STANCE={
 dodge:crewForm('Sidestep',55,32,4.78,[],{guard:[1,32]}),
 draw:crewForm('Charge',215,215,0,[]),
 chorus:crewForm('Four signatures',229,211,0,[crewCast(130,'seal',806,172)],{cinema:124,armor:221})
};
const CREW_EIGHTFOLD=crewForm('Eightfold',339,312,0,[crewCast(238,'seal',806,172)],{cinema:232,armor:313});
const crewEightReady=q=>!!(q.duetMask&(q.duetMask-1));
const crewTeamName=q=>crewEightReady(q)?'Eightfold':'Four Signatures';
const crewFormOf=(a,state=a.action)=>state&&(state.eight?CREW_EIGHTFOLD:CREW_STANCE[state.key]||crewMoveTable(a)[state.key]);
const crewRange=a=>[3.03,25,2.55,3.94,2.08,4.17,25,2.86,3.42][crewRole(a)];
const crewDrawTime=a=>[70,66,61,82,49,55,76,65,55][crewRole(a)];
function crewDrawQuality(a,t){
 const n=crewDrawTime(a);
 return t<n?.68+.42*ss(0,n,t):t<=n+32?1.68:1.27;
}
const crewFormPart=(a,state=a.action)=>state?state.age/crewFormOf(a,state).total:0;
const crewBusy=a=>a.action&&a.action.age<crewFormOf(a).open;
const crewBlocks=(a,key)=>a.action?.key===key&&a.action.age<crewFormOf(a).open;
function crewProtected(a){
 const u=a.action,m=crewFormOf(a);
 return a.safety>0||m&&(m.guard&&u.age>=m.guard[0]&&u.age<=m.guard[1]||m.cinema&&u.age<=m.cinema+19);
}
