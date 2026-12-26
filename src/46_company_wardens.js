/* The four district keepers and the animal that ate the addresses.
   The second phase is a change of rhythm. In particular the ebb and
   closing shutters travel towards the safe ground, not away from it. */
Object.assign(CREW_PLANS,{
 kiln:{name:'Ash rake',form:'rake',wind:147,late:68,hit:41,rest:139,reach:18.71,width:.767,gap:3.61,
    low:true,power:186,lift:7.19,push:9.2},
 ram:{name:'Furnace door',form:'line',wind:92,late:51,hit:41,rest:171,reach:15.72,width:1.614,power:209,dash:11.131,push:14.21},
 vent:{name:'Open flue',form:'shell',wind:155,late:85,hit:31,rest:132,reach:10.74,safe:3.67,power:211,lift:8.63},
 turnstile:{name:'Tailwind',form:'spokes',wind:132,late:55,hit:161,rest:123,reach:16.83,width:.738,power:156,
    rays:3,turn:2.784,low:true},
 shear:{name:'Kite string',form:'arrows',wind:91,late:44,hit:1,rest:105,reach:23.52,width:.243,power:101,
    shots:5,angle:.219,speed:16.311,steer:.301},
 squall:{name:'Fold in',form:'shutter',wind:98,late:67,hit:153,rest:148,reach:15.31,width:.836,spread:10.37,
    low:true,power:197,push:13.627},
 triple:{name:'Three copies',form:'print',wind:146,late:93,hit:119,rest:138,reach:3.64,range:21,width:0,
    skip:48,length:22,power:163,push:8.31},
 stroke:{name:'Brushstroke',form:'fan',wind:83,late:36,hit:29,rest:87,reach:6.742,half:1.901,power:168,push:5.31},
 drip:{name:'Pen nibs',form:'rake',wind:129,late:56,hit:36,rest:127,reach:19.41,width:.932,gap:4.174,
    power:192,push:7.61},
 ebb:{name:'Ebb tide',form:'wave',wind:128,late:79,hit:163,rest:122,reach:17.63,width:.782,power:184,low:true,inward:true},
 pinch:{name:'Pincer',form:'shutter',wind:117,late:74,hit:129,rest:141,reach:15.57,width:.787,spread:8.94,power:184,lift:4.41},
 buoy:{name:'Sinker',form:'disc',wind:147,late:94,hit:24,rest:142,reach:6.18,power:231,lift:8.72},
 missing:{name:'Missing names',form:'print',wind:162,late:97,hit:111,rest:102,reach:4.271,range:27,width:0,
    skip:43,length:24,power:187,push:9.74},
 crop:{name:'The shear',form:'shutter',wind:117,late:73,hit:158,rest:105,reach:22.311,width:.741,spread:12.681,
    power:211,lift:4.83,double:true,low:true},
 hunger:{name:'Mouth of the press',form:'fan',wind:105,late:43,hit:38,rest:107,reach:8.191,half:2.536,power:237,push:12.41},
 redSnow:{name:'Red snow',form:'arrows',wind:97,late:33,hit:1,rest:107,reach:28,width:.28,power:136,shots:9,angle:.256,speed:17.611}
});
Object.assign(CREW_FOES,{
 cinder:{name:'Brindle',title:'Warden of the winter kiln',hp:4530,r:1.232,h:3.087,mass:6,pace:4.37,poise:306,boss:2,
    pattern:['ram','knock','kiln','vent','sweep'],second:['kiln','ram','vent','crash','ram','kiln','sweep'],
    tone:0,weak:2},
 winder:{name:'Gossamer',title:'Collector of lost kites',hp:4127,r:1.14,h:2.437,mass:5,pace:4.86,poise:269,boss:3,range:9.37,flying:.846,
    pattern:['shear','soar','squall','shear','cross'],second:['turnstile','shear','squall','soar','turnstile','shear'],
    tone:1,weak:3},
 lacquer:{name:'The Palimpsest',title:'Keeper of the Last Library',hp:4321,r:.932,h:3.542,mass:5.2,pace:4.117,poise:248,boss:4,range:8.14,
    pattern:['triple','stroke','drip','stroke'],second:['drip','triple','shear','stroke','triple','vent'],
    tone:2,weak:0},
 toll:{name:'Tuppence',title:'The brass cashier',hp:4988,r:1.327,h:3.412,mass:6.7,pace:3.742,poise:361,boss:5,guard:'front',
    pattern:['pinch','buoy','ebb','lance','knock'],second:['ebb','gong','pinch','sweep','buoy','pinch','hammer'],
    tone:3,weak:1},
 errata:{name:'Errata',title:'The eater of addresses',hp:14200,r:1.716,h:5.153,mass:8.4,pace:5.1,poise:561,boss:6,
    pattern:['ram','hunger','missing','redSnow','vent','kiln','turnstile'],
    second:['crop','ram','recoil','missing','turnstile','redSnow','hunger','ebb','stamp','shear','drip'],
    tone:4,weak:-1}
});
function crewPrintedStep(p,index,t=p.age-p.wind){
 return t-p.skip*index;
}
function crewRailOffset(p,t=p.age-p.wind){
 return p.spread*(1-sat(t/(p.hit-1))*(p.double?2:1));
}
function crewRails(p,t=p.age-p.wind){
 if(p.form==='rake')return [-2*p.gap,-p.gap,0,p.gap,2*p.gap];
 const w=crewRailOffset(p,t);return [-w,w];
}
function crewLineOrigin(p,gap){
 return {x:p.x+gap*Math.cos(p.dir),y:p.y,z:p.z-gap*Math.sin(p.dir)};
}
function crewInkFootprint(p,h){
 const j=p.prints.length;
 if(j>=3||p.age<(j===0?0:j===1?.294:.606)*p.wind)return;
 p.prints.push({x:h.x,y:h.y,z:h.z});
}
