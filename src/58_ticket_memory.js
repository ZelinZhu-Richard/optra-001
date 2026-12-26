/* A checkpoint stores the phase of both decks. Rebuild their rigid
   frames and the wind shadow on seek. Shared display objects, the
   direction of the camera, and the solver's work arrays stay local. */
function ticketBody(p){
 return {...p,air:{...p.air},safe:p.safe.slice()};
}
function ticketStat(s){
 return {...s,track:s.track.slice(),up:{...s.up},regions:s.regions.slice(),found:s.found.slice(),delivered:s.delivered.slice()};
}
function ticketBits(s){
 return {...s,swoop:s.swoop&&{...s.swoop},firefly:s.firefly&&{...s.firefly}};
}
function ticketTrain(r){
 const {grace,aboard,awake,offset,skip,cam,change,dx,dy,dz}=r;
 return {grace,aboard,awake,offset,skip,cam,change,dx,dy,dz,
    rider:r.rider&&{...r.rider},duty:r.duty&&{...r.duty},call:r.call&&{...r.call}};
}
function ticketBook(b){
 return {...b,best:b.best.slice()};
}
function ticketAnchor(q){
 const {tick,exit,won,stop,stride,open}=q;
 return {tick,exit,won,stop,stride,open,clock,leeAngle,driver:{...q.driver},player:ticketBody(P),stats:ticketStat(STAT),
    controls:{...IN},trip:ticketBits(trip),silk:{...lineRide},now:caravan.now.s,last:caravan.last.s,
    train:ticketTrain(caravan),book:ticketBook(journal.line)};
}
function ticketBack(q,a){
 const {tick,exit,won,stop,stride,open}=a;
 Object.assign(q,{tick,exit,won,stop,stride,open,driver:{...a.driver}});
 for(const k in P)if(!(k in a.player))delete P[k];
 for(const k in STAT)if(!(k in a.stats))delete STAT[k];
 Object.assign(P,ticketBody(a.player));Object.assign(STAT,ticketStat(a.stats));
 Object.assign(IN,a.controls);Object.assign(trip,ticketBits(a.trip));Object.assign(lineRide,a.silk);
 Object.assign(caravan,ticketTrain(a.train));journal.line=ticketBook(a.book);
 lineDeck(caravan.now,a.now);lineDeck(caravan.last,a.last);
 if(leeAngle!==a.leeAngle){
    SKY.a=a.leeAngle;SKY.dx=Math.cos(SKY.a);SKY.dz=Math.sin(SKY.a);castLee(true);
 }
 clock=a.clock;readWeather(clock);
}
