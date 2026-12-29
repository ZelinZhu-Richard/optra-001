/* The same bird as on the beach. It catches up under a ledge and
   runs the other way along the leading edge when the letter fills.
   Only watch a real drop. A low press can still be a ground jump. */
function skyDrop(p,clearance,offRoof){
 return p.state==='air'&&p.airT>.1&&p.stam>2&&!p.tired&&!p.carry&&
    !p.on&&p.fade<=0&&p.stun<=0&&p.burning<=0&&p.match<=0&&p.vy<=.35&&
    clearance>2.72&&(offRoof||p.airT>.373&&p.vy<-5.64&&clearance>5.8);
}
function skyReach(r,p,t,book,eligible){
 // Changing a run, jumping in the timeline or opening below the lip
 // never borrows the outgoing pilot's successful catch.
 if(r.book!==book||r.last>t||t-r.last>.22){
    r.book=book;r.open=null;r.start=null;
 }
 r.last=t;
 if(eligible){
    r.start??=t;
    r.open=null;
 }else if(p.state==='glide'&&r.start!==null){
    r.open??=t;
    if(t-r.open>1.34)r.start=r.open=null;
 }else r.open=r.start=null;
}
const ledge={start:null,open:null,last:-1,book:null};
let ledgeArt=null;
function readLedge(){
 if(mode==='pause'||mode==='photo')return;
 if(mode!=='play'||(P.state!=='air'&&P.state!=='glide')||!canUseGifts()||P.carry||
    passage||caravan.call||caravan.duty||
    trip.cut||trip.noon||trip.sun||trip.road||trip.firefly||trip.wing||
    P.on||(trip.wild?.phase&&trip.wild.phase!=='roam')||onSilkLine()||isHeronZone()||
    inBelfry()||inMora()||nacreFight()||wingGlass.active){
    ledge.start=ledge.open=null;return;
 }
 const free=P.state==='air'&&skyDrop(P,P.y-Math.max(waterAt(P.x,P.z),groundAt(P.x,P.z)),caravan.grace>0);
 const wasOpen=ledge.open;
 skyReach(ledge,P,clock,journal,free);
 if(wasOpen===null&&ledge.open!==null&&journal.wick?.fall&&clock-ledge.start>.21){
    const side=journal.wick.fall.side;
    hillVoices(()=>{
       paperVoice(5,8,.059,1.21,.039,side*.34);
       paperVoice(0,5,.172,1.62,.056,side*-.384);
    });
 }
}
function ledgePose(w){
 if(CALM||mode!=='play'||ledge.start===null)return;
 const t=clock-ledge.start;
 if(ledge.open===null){
    const dive=ss(.011,.471,t);
    const stretch=.093*Math.sin(t*6.29);
    w.bx-=.781*dive;w.tx-=.159*dive;w.hx+=.713*dive;
    w.ty+=.215*dive;w.bz+=.29*dive;
    w.lLx-=.676*dive;w.lRx-=.228*dive;
    w.kL+=.438*dive;w.kR-=.247*dive;
    w.aLz-=.327*dive;w.aLx+=.372*dive;
    w.aRx+=2.714*dive;w.aRz=lerp(w.aRz,.78+stretch,dive);
    w.eR+=.217*dive;
 }else{
    const s=clock-ledge.open;
    const pull=ss(0,.17,s)*ss(.63,.243,s);
    w.bx+=.324*pull;w.hx-=.27*pull;
    w.lLx+=.54*pull;w.kL-=.367*pull;
    w.lRx+=.955*pull;w.kR-=.754*pull;
 }
}
function ledgePoint(p,fall,u,side,out){
 const rise=ss(0,.36,u),away=ss(.24,1.3,u),settle=ss(0,.45,fall);
 const across=side*((2.41-1.461*settle+.173*Math.sin(fall*6.217))*(1-rise)+
    rise*(1.617-4.64*ss(.168,.83,u)-1.692*away));
 const height=2.611-1.323*settle+.226*Math.cos(fall*5.609)+1.557*rise+.94*away+.446*Math.sin(u*9.4);
 const fore=.245+.227*Math.sin(fall*2.336)+.7*rise+8.72*away;
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 out.x=p.x+across*c-fore*s;
 out.y=p.y+height;
 out.z=p.z-across*s-fore*c;
 return out;
}
function ledgeBird(){
 if(ledgeArt)ledgeArt.root.visible=false;
 if(CALM||ledge.start===null||ledge.book!==journal||!TK.root.visible||
    !['play','pause','photo'].includes(mode)||!journal.wick?.fall)return;
 const v=ledgeArt||(ledgeArt=sparkYardArt());
 const side=journal.wick.fall.side;
 const fall=(ledge.open??clock)-ledge.start,u=ledge.open===null?0:clock-ledge.open;
 const visible=ss(0,.187,fall+u)*ss(1.3,.761,u);
 if(visible<.01)return;
 const b=v.bird,p=ledgePoint(P,fall,u,side,b.position);
 v.root.visible=true;
 const flap=.224+.603*Math.cos(11.62*(fall+u)),up=ss(.017,.304,u);
 b.children[0].rotation.z=-flap;b.children[1].rotation.z=flap;
 b.rotation.set(-.493*(1-up)+.274*up,P.yaw-side*(.688+.725*Math.sin(u*3)),
    side*(.327-.81*Math.sin(u*5.61)),'YXZ');
 b.scale.setScalar(.685*visible);v.halo.material.opacity=.32*visible;
 const ink=journal.wick.fall.side<0?0x98fcff:0xffd14c;
 v.lines.clear();v.shine.clear();
 const trail=(s,out)=>{
    const h=Math.min(fall+u,s*.476);
    ledgePoint(P,fall+Math.min(0,u-h),Math.max(0,u-h),side,out);
    out.y+=h*(1-up)*3.84;
    out.z+=h*.719;
 };
 v.lines.trail(trail,23,.043*visible,ink,.83*visible);
 v.lines.trail(trail,23,.016*visible,0xfffee5,visible);
 v.shine.dot(p.x,p.y,p.z,2.96*visible,ink,.41*visible);
 if(u>0&&u<.826){
    const k=ss(.007,.254,u)*ss(.826,.369,u);
    for(let i=0;i<16;i++){
       const h=TAU*i/16+.685*u,a=.371+u*(3.041+.741*Math.cos(71*i));
       const x=P.x+a*Math.cos(h),y=P.y+2.462+u*Math.sin(i*64.12)-u*u*3.51,z=P.z+a*Math.sin(h);
       v.lines.star(x,y,z,.038*k,.462*k,ink,k,h);
       v.shine.dot(x,y,z,.86*k,ink,.75*k);
    }
 }
 v.lines.finish();v.shine.finish();
}
