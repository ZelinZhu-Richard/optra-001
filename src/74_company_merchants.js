function crewTraders(v,q){
 if(!v.trade){
    v.trade=[];
    v.live.push(()=>v.trade.forEach(crewDropRig));
 }
 const a=crewLead(q),time=q.clock*CREW_DT;
 for(const s of q.field.stalls){
    const d=crewGap(s.desk,a);
    let r=v.trade[s.id];
    if(d>(v.level?48:26)){
       if(r)r.mesh.visible=false;
       continue;
    }
    if(!r){
       r=v.trade[s.id]=crewMerchantRig(s);v.sc.add(r.mesh);
    }
    const p=r.mesh.position,inside=Math.abs(angDiff(crewYaw(a,p),s.yaw))<1.743;
    const here=inside?ss(11,4,d)*ss(5,1,Math.abs(s.y-a.y)):0;
    const meet=here*clamp(angDiff(crewYaw(a,p),s.yaw),-.847,.847);
    crewMerchantPose(r,time,meet,0,here*ss(-.3,.847,Math.cos(time*2.15+s.id)));
 }
}
function crewTradeScene(v,q,t,k){
 for(const r of v.heroes)if(r)r.mesh.visible=false;
 const r=v.trade[q.port.counter],s=r.stall;
 const eye=crewPoint(s,.526-k*.967,2.39-.349*k,-5.314+.517*k);
 const at=crewPoint(s,0,1.816,-1.233);
 crewMerchantPose(r,q.clock*CREW_DT+t,.158-.349*k,
    t>3.279?0:Math.max(0,Math.sin(t*19)),ss(.181,.579,t)*ss(2.378,1.748,t));
 const view=crewVec(eye),center=crewVec(at);
 const f=q.field.clip(center,view,.249);
 if(f<1)view.lerpVectors(center,view,f*.941);
 return [center,view];
}
function crewStampInk(fx,v,q){
 const now=q.clock*CREW_DT,a=crewLead(q);
 if(q.port)for(const r of v.trade||[]){
    if(!r?.mesh.visible)continue;
    const s=r.stall,d=crewGap(a,s.desk);
    if(d>28||crewBit(q.port.log.album,s.stamp))continue;
    const at=crewPoint(s,0,3.81+.081*Math.sin(now*3.141+s.id),-3.523);
    const colour=CREW_STAMPS[s.stamp].hue;
    const wave=.866+.131*Math.cos(2.826*now+s.id);
    fx.add.card(crewVec(at),1.329,1.251,colour,.66*wave);
    fx.paint.card(crewVec(at),.61,.646,crewMidnight,.975,2,0);
    fx.add.card(crewVec(at),.592,.62,colour,.946,5,0);
    fx.add.card(crewVec(at),.249,.277,crewFoil,.977,5,.17);
 }
 for(const event of (q.port||q.carbon).presses.strikes){
    const {x,y,z,t,i}=event;
    const h=(q.t-t)/132,col=CREW_STAMPS[i].hue;
    const k=ss(1,.138,h),r=.427+(i===6?3.971:1.19)*ss(0,.822,h);
    for(let j=0;j<7;j++){
       const b=TAU*j/7+h;
       const at=crewV(x+Math.sin(b)*r,y+.12+2.27*h+.22*Math.cos(j),z+Math.cos(b)*r);
       fx.add.card(at,.172,.291,col,k,5,.607*j-now*2);
       fx.add.card(at,.731,.819,col,k*.443);
    }
    if(h<.741)crewMarkArc(fx,fx.add,event,r,r+.143,col,k*.659,now*3,Math.PI,.147,31);
 }
}


function crewMarkedArrow(fx,q,b,origin,ray,wide){
 const fish=b.kind==='shoal',hot=fish?0x9fefff:0xffeb81,deep=fish?0x126989:0x9f5c1b;
 const {paint,add}=fx;
 const rise=crewV().crossVectors(wide,ray).normalize();
 const fin=fish?Math.sin(q.t*.343+b.id)*.142:0;
 const point=(f,w,h)=>origin.clone().addScaledVector(ray,f).addScaledVector(wide,w).addScaledVector(rise,h);
 const nose=point(.247,0,0),tail=point(fish?-.247:-.169,fin,0);
 if(fish){
    for(const d of [-1,1]){
       const a=point(-.531,fin*2.627,d*.137),p=point(-.416,fin*2,.016);
       paint.face(tail,a,p,hot,1);
       paint.face(point(.123,.036*d,.071),origin,point(-.157,.25*d,.046),deep,.97);
       add.dash(a,tail,.033,hot,.819,.57);
    }
 }
 const theta=fish?.74:q.t*.193;
 for(let j=0;j<4;j++){
    const x=theta+j*TAU/4,y=x+Math.PI*.5;
    const wing=angle=>point(0,(fish?.122:.251)*Math.cos(angle),(fish?.161:.251)*Math.sin(angle));
    const a=wing(x),b=wing(y);
    paint.face(nose,a,b,j===2?hot:deep,.976);
    paint.face(tail,a,b,j%2?hot:deep,.976);
    add.dash(a,nose,.024,hot,.763,.639);
 }
 add.card(origin,.96,.81,hot,.739,fish?0:5,theta);
}
