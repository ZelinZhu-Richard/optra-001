/* The crown rings before the hooves turn. Each tell has its own
   recovery and a different way through it, even with a single courier. */
Object.assign(CREW_PLANS,{
 knell:{name:'First toll',form:'wave',wind:152,late:87,hit:156,rest:206,reach:21.6,width:.737,power:142,low:true},
 hartRun:{name:'The old crossing',form:'line',wind:122,late:68,hit:58,rest:179,reach:16.41,width:1.841,power:181,dash:13.36,jump:1.26,push:11},
 hartRake:{name:'Golden bough',form:'fan',wind:94,late:46,hit:34,rest:149,reach:5.86,half:1.264,slant:.717,power:149,push:8.12},
 snowPrint:{name:'Letters in the snow',form:'print',wind:164,late:111,hit:159,rest:154,reach:3.31,range:25,width:0,
    skip:58,length:31,power:166,push:6.26},
 hartSpin:{name:'The bell tower',form:'spokes',wind:157,late:73,hit:161,rest:169,reach:17.6,width:.623,power:162,rays:4,turn:-1.621,low:true},
 hartRing:{name:'Come closer',form:'shell',wind:189,late:128,hit:28,rest:199,reach:16.61,safe:4.825,power:188,lift:5.53},
 hartFall:{name:'Unbroken promise',form:'disc',wind:155,late:78,hit:28,rest:183,reach:7.53,power:205,lift:7.37},
 hartRain:{name:'Gilt feathers',form:'arrows',wind:125,late:64,hit:1,rest:138,reach:24,width:.283,power:139,shots:5,angle:.323,speed:11.39,steer:.174}
});
CREW_FOES.aster={name:'Aster',title:'Bearer of the eighth bell',hp:15300,r:1.846,h:4.511,mass:10.22,pace:4.68,
 poise:527,boss:8,range:9.2,tone:4,weak:-1,
 pattern:['knell','hartRun','hartRake','snowPrint','hartFall','knell','hartRake'],
 second:['hartRing','hartRain','hartRun','hartSpin','hartRake','snowPrint','hartFall','knell']};
