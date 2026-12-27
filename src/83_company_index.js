function crewIndexTitle(q,u,cut){
 const {c,x,w,h,scale:s,compact,touch}=u;
 const {act,tick,n}=cut;
 const k=Math.max(.874,s),ending=act===3;
 const a=ss(0,27,tick)*ss(n,n-31,tick);
 const bar=Math.min(h*.098,69*k)*ss(0,21,tick)*ss(n,n-21,tick);
 const y=h-(touch?.263:.193)*h;
 const lines=['Break the wing clasps','Break the four seals','Aim for the eye','No one had written tomorrow.'];
 const name=['The Index','The orrery','The blank page','The last word'][act];
 c.save();
 c.fillStyle='#060c18';
 c.fillRect(0,0,w,bar);c.fillRect(0,h-bar,w,bar);
 const g=c.createLinearGradient(0,y-h*.169,0,h);
 g.addColorStop(0,'#05102600');g.addColorStop(.61,'#06122891');g.addColorStop(1,'#05132700');
 c.globalAlpha=a;c.fillStyle=g;c.fillRect(0,y-h*.169,w,h*.531);
 const span=w*(compact?.84:.687);
 const size=Math.min(h*.075,(compact?33.617:52.133)*k);
 const rise=ss(n,0,tick)*5.613*k;
 const mark=ending?'N I G H T   M A I L':['I','II','III'][act];
 crewLabel(c,mark,x,y-size*.891+rise,Math.max(12.347,15.31*k),crewHUDGold,'center','Body',700,1.171,span);
 crewLabel(c,name,x,y+rise,size,crewHUDPaper,'center','Deck',600,1.687,span);
 crewLabel(c,lines[act],x,y+.704*size+rise,Math.max(13,17.378*k),crewHUDPaper,'center','Body',600,1.163,span);
 c.restore();
}
function crewIndexMeter(d,q,u,t,left,top){
 const {c,x,w,h,scale:s,compact,touch}=u,f=q.plane,m=t.index;
 const k=Math.max(.824,s),wide=w>(touch?981:762)&&h>=448;
 const slim=w<552||h<448;
 const span=Math.min((wide?332:243)*k,w*(wide?.313:.596)),half=span*.5;
 const cy=wide?top+11*k:top+(slim?91:129)*k;
 const cx=wide?x:left+half;
 if(!f.lock&&!f.sky.target){
    const b=crewAirBearing(u,d.view.cam,m.body,8);
    if(!b.front)crewAirPointer(u,b,crewHUDGold,'The Index');
 }
 const z=m.attack,live=m.nodes;
 const page=CREW_INDEX_SECTIONS[m.act];
 const count=live.filter(o=>o.hp).length;
 const health=live.reduce((n,o)=>n+o.hp+o.shell,0)/Math.max(1,live.reduce((n,o)=>n+o.max+o.shield,0));
 const track=page?.title||'The Index';
 const moving=z&&!z.fired;
 const spec=z?CREW_INDEX_MARKS[z.kind]:null;
 const stall=!!m.broken;
 const hint=stall?'Spine broken':t.muster?'Approach':moving?spec.name:!t.sent?'Unfolding':page.count-count+' / '+page.count;
 const hue=stall?crewHUDGold:moving?'#ffbe98':crewHUDPaper;
 const stop=z?.kind==='stop'&&moving;
 c.save();c.translate(cx,cy);
 crewCloudPanel(c,-half-7*k,-23*k,span+14*k,45*k,7*k,'#0b152ce3');
 crewLabel(c,track,-half,-11*k,14.731*k,crewHUDPaper,'left','Deck',600,.932,span*.521);
 crewLabel(c,hint,half,-11*k,13.231*k,hue,'right','Body',700,.747,span*.459);
 crewGauge(c,-half,1.743*k,span,5.812*k,t.sent?health:1,stall?'#ffd053':'#ff7852','#4e2831',true);
 crewGauge(c,-half,11.212*k,span,3.719*k,stall?m.broken/303:stop?m.strain/z.goal:m.pressure,stall?'#88fdff':crewHUDGold,'#564151');
 if(moving){
    const prompt=spec.tip;
    const y=36*k;
    crewCloudPanel(c,-half,y-10*k,span,20.75*k,4.721*k,'#39152ac9');
    crewLabel(c,prompt,0,y-1.728*k,13.27*k,hue,'center','Body',700,.67,span-7*k);
    crewGauge(c,-half,y+9*k,span,2.863*k,z.age/z.delay,hue,'#301722');
 }
 c.restore();
}
