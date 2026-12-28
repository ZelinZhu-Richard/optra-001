/* The chart is drawn on the same stationery as the three seals. A
   dotted line is the fastest trip, red ink the one in progress. */
const relayProjection=(a,d,h)=>[470+d*4.17,463-a*4.08-h*1.15];
function drawRelayChart(b,r,{c,line,dot,label,project,ink,teal,ivory,gold,red}){
 const echo=showWingTrace(r),trace=r.trace;
 const crumb=(g,t)=>{
    const p=tracePlace(g,t);
    return relayProjection(p.a,p.d,p.h);
 };
 function route(g,best){
    if(!g||g.path.length<6)return;
    const a=[];
    for(let i=0;i<g.path.length;i+=3)a.push(relayProjection(g.path[i]*.1,g.path[i+1]*.1,g.path[i+2]*.1));
    if(best)c.setLineDash([9,14]);
    line(a,ivory,best?10:11);line(a,best?teal:red,best?6:5);
    c.setLineDash([]);
 }
 route(echo,true);
 route(trace,false);
 label('Wing to Wing',228,79,ink,'600 italic 52px Book');
 label('PALE FINCH     •     FLIGHT LOG',201,125,teal,'700 18px Body');
 label(r.time.toFixed(2)+' s',783,76,ink,'600 41px Book');
 label(r.beats+' '+(r.beats===1?'beat':'beats'),785,122,teal,'700 22px Body');
 for(let n=0;n<silkNests.length;n++){
    const flown=n<r.n,aim=n===r.n,perfect=trace?.eyes&(1<<n),tick=trace?.splits[n];
    const [x,y]=tick?crumb(trace,tick*STEP):project(silkNest(b,n,r.time));
    const hue=flown?teal:aim?red:ink;
    const side=n===0?-1:1,base=n===1?1:-1;
    if(aim)dot(x,y,34,ivory,gold,5);
    dot(x,y,25,hue,ivory,4);
    label(perfect?'★':flown?'✓':String(n+1),x,y,perfect?gold:ivory,'700 28px Body');
    const title=silkNests[n].name+(tick?'  '+(tick*STEP).toFixed(1)+' s':'');
    const tx=clamp(x+side*111,142,794),ty=Math.max(168,y+base*54);
    c.font='700 25px Body';
    const w=c.measureText(title).width+32;
    c.fillStyle=ivory;c.strokeStyle=hue;c.lineWidth=3;
    c.beginPath();c.roundRect(tx-w/2,ty-21,w,41,9);c.fill();c.stroke();
    label(title,tx,ty,hue,'700 25px Body');
 }
 if(echo){
    const [ex,ey]=crumb(echo,r.time);
    dot(ex,ey,10,teal,ivory,4);
 }
 const [x,y]=project(P);
 dot(x,y,15,ink,ivory,4);dot(x,y,8,gold);
 line([[64,815],[127,815]],ivory,10);line([[64,815],[127,815]],red,5);
 label('Your flight',212,816,ink,'700 23px Body');
 if(echo){
    c.setLineDash([9,12]);line([[349,815],[421,815]],teal,6);c.setLineDash([]);
    label(wingPrintRival()?'Visitor':'Best',485,816,teal,'700 23px Body');
 }
 label(r.centres+' perfect',795,816,red,'700 25px Body');
}
