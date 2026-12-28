/* Every envelope beneath a paper lantern corresponds to a real
   address on the flight home. Attach them to the house, so the
   lanterns and their trails share the parallax of the porch. */
function supperLantern(root,lamp){
 const s=new Sheet(false),c=supperInk,col=lamp.col;
 s.ring(8,.328,-.762,.676,-.092,col,c.cream);
 s.ring(8,.676,-.092,.639,.553,col,c.white);
 s.ring(8,.639,.553,.337,.905,col,c.straw);
 s.disc(8,.343,.904,c.orange);
 s.ring(8,.344,-.821,.378,-.692,c.wine,c.honey);
 s.ring(8,.39,.831,.353,.929,c.orange,c.wine);
 s.ring(8,.696,-.093,.693,-.014,c.honey);
 for(let j=0;j<8;j++){
    const point=(r,y)=>[Math.sin(j*TAU/8)*r,y,Math.cos(j*TAU/8)*r];
    const seam=[point(.34,-.771),point(.68,-.09),point(.643,.553),point(.343,.922)];
    for(let i=0;i<3;i++)spar(s,seam[i],seam[i+1],.014,c.straw);
 }
 for(const d of [-1,1]){
    spar(s,[.32*d,-.746,0],[.355*d,-1.352,0],.023,c.honey);
    vane(s,[.27*d,-1.67,0],[.57*d,-2.313,.21],.105,.033,col,c.orange,col);
 }
 jewel(s,0,-.748,0,.233,.274,.233,c.white,c.honey,6);
 clockEnvelope(s.at(0,-1.497,0),.531,col);
 return supperLamp(s,root,.278);
}
function supperLift(a,place,h){
 const {lines,shine}=a,c=supperInk,k=h?.film||0;
 const film=supperExterior();
 if(!film&&place.lanterns)for(const m of place.lanterns)m.visible=false;
 if(!film){
    if(supperBook().secret&&!inSupper()&&distanceTo(P,supper)<158){
       supperConstellation(a,1141,ss(158,64,distanceTo(P,supper)));
    }
    return;
 }
 const wide=ss(.771,1.514,camera.aspect);
 const split=h.secret?ss(682,966,k)*wide:0;
 const cards=place.lanterns??=nightLamps.map(l=>supperLantern(place.pivot,l));
 for(const [i,m] of cards.entries()){
    const lamp=nightLamps[i],age=k-372-i*49;
    m.visible=age>0;
    if(!m.visible)continue;
    const u=CALM?.76:sat(age/774),lift=ss(0,.411,u);
    const d=i%2?1:-1,t=CALM?0:age/120;
    const x=d*(.59+(i<2?4.734:1.132)*lift+u*(i<2?10.48:6.03)+split*(i<2?11.74:10.824))+.771*Math.sin(t*1.357+i*.637);
    const y=1.49+u*(i<2?30.041:27.51)+.45*Math.sin(t*2.671+i*1.27);
    const z=-7.561+(6.324+1.273*i)*ss(0,.237,u)-7.311*u;
    const size=ss(0,58,age)*(.572+.946*lift);
    m.position.set(x,y,z);m.scale.setScalar(size);
    m.rotation.set(.071*Math.cos(t*2.3),.61*Math.sin(t*.928+i),.122*Math.sin(i+t*1.939));
    const p=supperPoint(x,z,y);
    shine.dot(p.x,p.y,p.z,6.47*size,lamp.col,.829);
    shine.dot(p.x,p.y-.487*size,p.z,3.244*size,c.straw,.947);
    if(CALM)continue;
    for(let j=0;j<23;j++){
       const phase=j*2.437+i,v=(t*.397+j*.61803398875)%1;
       const f=moraFlourish(v)*sat(age/92);
       const skew=Math.sin(phase+t)*v*2.14-1.21*v*d;
       const q=supperPoint(x+skew,z+Math.cos(phase+v*3.81)*v,y-size*.913-v*8.17);
       lines.line(q.x,q.y,q.z,q.x,q.y+.203*f,q.z+.12*skew,.049,.009,j%3?c.straw:lamp.col,.947*f,.377*f);
    }
 }
 if(h.secret)supperConstellation(a,k,1);
}

/* Seven points on the back of the letter. The stars light in pairs,
   then the creases between them open into Mora's four wings. This
   drawing faces west and stays in the sky after the secret ending. */
function supperConstellation(a,tick,fade){
 if(tick<572||fade<=0)return;
 const {lines,shine}=a,c=moraInk;
 const t=CALM?1.649:clock;
 const k=ss(572,962,tick),width=CALM?1:.813+.187*k;
 const r=ss(1.204,.424,camera.aspect);
 const scale=1.148-.296*r;
 const mist=scale*fade;
 const ink=(x,y,z=0)=>[supper.x+14.181+z-Math.abs(x)*(.038+.161*(1-k)),supper.y+29.24+y*scale,supper.z+x*width*scale];
 const stitch=(a,b,w,u,col=c.light)=>{
    if(u>0)lines.line(...ink(...a),...ink(...b),w*scale,w*.796*scale,col,u*fade);
 };
 const star=(x,y,r,u,col=c.light)=>{
    if(u<=0)return;
    const p=ink(x,y);
    const height=r*(1+.126*Math.cos(2.12*t+x*.461+y*1.32));
    for(let j=0;j<8;j++){
       const size=height*(j%2?.386:j%4?.769:1);
       const q=ink(x+Math.sin(j*TAU/8)*size,y+Math.cos(j*TAU/8)*size);
       lines.line(...p,...q,height*.11*scale,.006,col,u*fade,.612*u*fade);
    }
    shine.dot(...p,5.96*height*scale,col,u*fade*.746);
    shine.dot(...p,height*scale*2.941,c.snow,u*fade);
 };
 const stroke=(path,start,end,w,col,alpha)=>{
    const u=sat((tick-start)/(end-start))*(path.length-1);
    for(let j=1;j<path.length&&j<u+1;j++){
       const a=path[j-1],b=path[j],v=sat(u-j+1);
       stitch(a,v>=1?b:[lerp(a[0],b[0],v),lerp(a[1],b[1],v)],w,alpha*v,col);
    }
 };
 const light=ss(591,782,tick),full=ss(835,981,tick);
 const flare=moraFlourish((tick-729)/299);
 star(0,.221,1.842+.536*flare,ss(572,657,tick));
 for(const d of [-1,1]){
    const pts=path=>path.map(([x,y])=>[d*x,y]);
    const trace=(path,...options)=>stroke(pts(path),...options);
    const pin=[[0,.221],[9.1,4.6],[17.7,10.42],[6.29,-4.24]];
    const top=[[.638,.549],[3.53,4.384],[6.443,6.53],[12.777,8.493],pin[2],[16.63,6.04],[14.485,1.606],[11.723,-.049],[7.275,-.514],[.798,-.282]];
    const low=[[.704,.086],[7.004,-.471],[10.493,-1.763],[10.804,-4.677],[9.719,-7.326],[8.893,-10.76],[9.826,-12.595],[8.207,-12.054],[6.531,-8.418],[4.417,-7.141],[2.738,-4.742],[.693,-.92]];
    trace([...pin,pin[0]],627,889,.024,c.honey,.524);
    trace(top,714,901,.091,c.glass,.877);
    trace(low,789,973,.083,0xeaa8fe,.995);
    trace([[.113,.384],[.528,1.887],[1.816,3.37],[3.012,3.966],[3.863,3.791]],694,844,.082,c.light,.901);
    trace([[.824,.433],[.442,-1.71],[0,-3.46]],649,858,.124,c.honey,.942);
    for(const [j,i] of [3,5,6,7,8].entries()){
       const p=top[i];
       trace([[.639,.396],[p[0]*.427,p[1]*.31+.614],p],787+j*13,937+j*14,.036,c.glass,.52);
    }
    for(const i of [2,5,9])trace([[.584,-.185],[4.816,-1.739],low[i]],819,977,.037,c.peony,.796);
    for(const [i,[x,y]] of pin.entries()){
       if(!i)continue;
       const u=ss(546+i*68,656+i*68,tick);
       star(x*d,y,(i===2?1.723:1.246)+.241*flare,u,i===3?c.peony:c.light);
       if(i===2)continue;
       for(const j of [0,1]){
          const p=[];
          for(let n=0;n<=24;n++){
             const a=n*TAU/24,r=(i===1?2.53:1.86)-j*.442;
             p.push([x+Math.sin(a)*r,y+Math.cos(a)*r*.747+.288*Math.sin(a)]);
          }
          trace(p,726+i*23+j*35,892+i*21+j*32,.062-j*.016,j?c.light:c.honey,.927);
       }
    }
    for(let j=0;j<8;j++){
       const p=top[j+1];
       star(p[0]*d,p[1],.347+j%3*.128,full*.943,c.glass);
    }
    for(let j=0;j<53;j++){
       const f=(j*.618033989)%1,v=j*1.731,y=8.26*Math.sin(v)*f;
       const x=(2.11+j%13)*d;
       const u=light*(.428+.269*Math.cos(v+t*1.309));
       const p=ink(x,y);
       lines.line(...p,...ink(x+.082,y+.116),.061*mist,.012,c.snow,u*fade);
    }
 }
}
