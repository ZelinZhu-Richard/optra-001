/* Partners use the same contact timeline and charge buffers as the
   original four. Cast markers that scatter paper or plant a charge
   have their own ticks so the hand can leave before the blast. */
const CREW_OTHER_MOVES=[
 {
    one:crewForm('Check',31,21,1.52,[crewCut(6,13,53,10,[-40,13,5,-2],{side:-1,wide:.074})]),
    two:crewForm('Cross',34,23,1.38,[crewCut(7,14,64,11,[53,-15,-7,8],{wide:.077})]),
    three:crewForm('Piston',47,34,1.41,[
       crewCut(7,13,46,7,[-51,14,5,-4],{side:-1}),
       crewCut(19,27,53,8,[55,-17,-11,10],{element:1})]),
    four:crewForm('Steam hook',50,38,1.7,[crewCut(12,25,112,20,[-95,56,-18,16],{side:-1,element:1,wide:.216})]),
    five:crewForm('Recoil',66,49,2.18,[crewCut(14,27,152,36,[54,-22,-36,44],{element:1,lift:4.2,wide:.294})]),
    tag:crewForm('Jump start',48,27,3.68,[crewCut(8,19,107,24,[70,-41,-24,31],{element:1,wide:.29})]),
    heavy:crewForm('Piston cross',70,52,3.46,[
       crewCut(14,27,126,29,[65,-23,4,-10],{element:1,wide:.32}),
       crewCast(23,'vent',47,18,{element:1})],{armor:31}),
    skill:crewForm('Flashpoint',83,51,2.82,[
       crewCut(15,29,155,32,[-46,18,-57,65],{side:-1,element:1,lift:8,wide:.414}),
       crewCast(23,'vent',95,27,{element:1})],{armor:40}),
    burst:crewForm('Full steam',189,156,3.21,[
       ...Array.from({length:8},(_,i)=>crewCut(58+8*i,65+8*i,61,11,i%2?[51,-19,2,-14]:[-47,16,-18,11],{side:i%2?1:-1,element:1,wide:.624})),
       crewCut(128,143,145,29,[62,-11,-26,18],{element:1,wide:.673}),
       crewCut(128,143,145,29,[-62,11,-26,18],{side:-1,element:1,wide:.673}),
       crewCast(139,'boiler',266,49,{element:1})],{cinema:54,armor:167}),
    air:crewForm('Drop hammer',56,39,2.51,[crewCut(10,21,112,24,[45,-45,44,-71],{wide:.47,element:1})],{drop:14})
 },
 {
    one:crewForm('Reed',42,30,1.12,[crewCut(9,21,81,12,[85,-78,8,-12])]),
    two:crewForm('Pennant',47,33,1.29,[crewCut(13,23,95,17,[-61,57,-27,12])]),
    three:crewForm('Weathervane',60,46,1.54,[crewCut(13,33,134,17,[177,-180,-2,4],{element:1,wide:.218})]),
    four:crewForm('Throat',73,54,2.16,[crewCut(19,31,155,33,[17,-8,14,-18],{element:1,wide:.279}),
       crewCast(23,'needle',89,13,{element:1})]),
    tag:crewForm('Fly past',45,26,2.7,[crewCut(6,18,96,15,[-102,105,-14,18],{wide:.265,element:1})]),
    heavy:crewForm('Corkscrew',87,67,3.07,[
       crewCut(7,23,125,18,[179,-180,-14,-19],{element:1,wide:.381}),
       crewCut(24,36,83,17,[28,-19,14,-67],{element:1,wide:.297}),
       crewCast(36,'groundDrill',44,15,{element:1})],{armor:40,drop:14}),
    skill:crewForm('Pole vault',71,29,2.28,[
       crewCut(8,23,135,35,[38,-29,3,-84],{element:1,wide:.372}),
       crewCast(17,'vault',119,31,{element:1})],{armor:34}),
    burst:crewForm('Cloud migration',169,138,1.31,[crewCast(76,'lances',227,42,{element:1})],{cinema:65,armor:146}),
    air:crewForm('Skylark',45,31,1.49,[crewCut(9,23,117,19,[132,-137,-11,-21],{element:1,wide:.48,lift:5.89})])
 },
 {
    one:crewForm('Venus',45,33,.13,[crewCast(12,'nova',82,12)]),
    two:crewForm('Sirius',52,37,.17,[crewCast(15,'nova',93,13)]),
    three:crewForm('Twins',57,44,.14,[crewCast(9,'nova',57,10),crewCast(25,'nova',65,12,{element:1})]),
    four:crewForm('Red giant',77,56,-.83,[crewCast(21,'giant',159,28,{element:1})]),
    tag:crewForm('Shooting star',47,29,-.74,[crewCast(10,'nova',99,17,{element:1})]),
    heavy:crewForm('Parallax',81,62,-.91,[crewCast(24,'ray',178,34,{element:1})]),
    skill:crewForm('Little bear',79,56,-1.3,[crewCast(28,'chart',106,21,{element:1})]),
    burst:crewForm('Night chart',179,144,.15,[crewCast(79,'planetarium',271,56,{element:1})],{cinema:68,armor:149}),
    air:crewForm('Satellite',47,37,-.62,[crewCast(12,'giant',101,19,{element:1})])
 },
 {
    one:crewForm('Knock',55,38,2.08,[crewCut(13,27,102,26,[95,-98,14,-17],{wide:.214})]),
    two:crewForm('Clapper',60,42,1.81,[crewCut(15,31,116,39,[-81,69,12,-8],{side:-1,wide:.336})],{armor:27}),
    three:crewForm('Angelus',86,62,2.42,[
       crewCut(25,41,153,54,[55,-41,84,-69],{element:1,wide:.316}),
       crewCast(39,'toll',71,37,{element:1})],{armor:44}),
    tag:crewForm('March',55,32,2.76,[crewCut(10,23,117,33,[-54,38,-15,18],{side:-1,element:1,wide:.374})]),
    heavy:crewForm('Reverberate',88,66,1.58,[crewCast(26,'resound',151,51,{element:1})],{armor:40}),
    skill:crewForm('Sound check',92,68,1.24,[crewCast(37,'sounding',217,87,{element:1})],{armor:46}),
    burst:crewForm('Grand peal',197,163,1.32,[crewCast(93,'cathedral',364,121,{element:1})],{cinema:79,armor:179}),
    air:crewForm('Downbeat',62,48,2.26,[crewCut(10,26,131,43,[-26,31,72,-79],{side:-1,wide:.621,element:1})],{drop:16,armor:43})
 }
];
