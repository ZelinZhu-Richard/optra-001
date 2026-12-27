/* The same flight paths drive the knots, the travellers and the
   closing tracking shot. Time is measured from the release of a reel,
   so a hit stop freezes the child and their kite together. */
const CREW_CATCH_AT=176,CREW_SAFE_AT=538;
function crewFloodPath(i,tail,tick){
 const u=tail?tick-tail.at:-1,age=tick/120;
 const lane=i%2?1:-1,k=Math.floor(i*.5),side=(9-k)*.967+.684;
 const source=crewV(lane*(side*.677+.486),-1.262+(k%2)*.306,-44.34-(k%2)*1.456);
 if(i===19)source.set(.227,-1.262,-43.036);
 if(i===18)source.set(-.843,-1.262,-43.697);
 const home=crewV(lane*(side*1.226+.024),.201,-26.184+(k%2)*.831);
 const lift=sat((u-CREW_CATCH_AT)/(CREW_SAFE_AT-CREW_CATCH_AT));
 const chord=ss(0,1,lift);
 const arc=Math.sin(lift*Math.PI),h=5.784+hash2(i,148)*2.146;
 const child=source.clone().lerp(home,chord);
 child.y+=arc*(5.489+1.461*hash2(i,64));
 child.x+=lane*arc*(1.335+.573*Math.sin(3.04*age+i));
 const wind=age*1.879+i*4.833,flutter=.31*Math.sin(wind)+.083*Math.cos(wind*2.979);
 const sent=ss(CREW_SAFE_AT,CREW_SAFE_AT+427,u);
 const kite=child.clone().add(crewV(lane*(1.142+flutter),h+flutter,-1.77+.871*flutter));
 if(tail&&u<CREW_CATCH_AT){
    const f=sat(u/CREW_CATCH_AT);
    kite.lerp(tail,(1-f)**1.743);
    kite.y+=Math.sin(f*Math.PI)*6.712;
    kite.x+=lane*Math.sin(f*Math.PI)*6.224;
 }
 kite.x+=sent*(lane*(5.327+side*.986)+Math.sin(wind*.813)*1.242);
 kite.y+=sent*(6.718+(i%5)*1.943+Math.sin(wind)*.729);
 kite.z-=sent*(9.49+hash2(i,89)*8.797);
 return {u,age,i,source,home,child,kite,lift,flutter,wind,arc,sent,lane};
}
function crewFloodPlay(v,q,tick){
 const t=q.thread,j=v.flood?.j;
 const rows=[];
 if(j?.letterEyes){
    j.letterEyes.scale.y=1-.916*ss(.116,.019,Math.abs(tick/120%3.106-2.71));
    j.letterSmile.scale.set(1,1,1);
 }
 for(let i=0;i<20;i++){
    const tail=t.tails[i],m=crewFloodPath(i,tail,tick);
    const {u,age,child,lift,wind,flutter,arc}=m;
    const up=ss(CREW_CATCH_AT-64,CREW_CATCH_AT,u)*ss(CREW_SAFE_AT+23,CREW_SAFE_AT-2,u);
    if(j){
       const h=i===19?.89:.858+hash2(i,68)*.331,p=j['c'+i];
       const cheer=i===19?0:ss(CREW_SAFE_AT-9,CREW_SAFE_AT+121,u);
       p.position.copy(child);
       p.scale.setScalar(h);
       p.rotation.set(-.039-.074*up,Math.PI+.154*Math.sin(wind*.633)+
          (i===19?.228:0)+2.873*cheer-.131*arc,.071*flutter+.19*m.lane*arc);
       const sway=age*4.272+i*4.674;
       const wave=(.5+.5*Math.cos(age*.883+i*3.074))**3;
       for(const d of [-1,1]){
          const arm=j['hand'+d+'_'+i],leg=j['boot'+d+'_'+i];
          const call=wave*(i%2?d>0:d<0);
          const grip=d===1?up:0;
          arm.scale.set(1,1+.424*grip,1);
          arm.rotation.set(lerp(.317+flutter*.343,-.211,grip),.071*d,
             d*lerp(.163+call*(2.213+.56*Math.cos(sway)),d===1?2.534:1.154+.21*Math.sin(sway),up));
          leg.rotation.x=.113+arc*(.34+d*.676*Math.cos(3.314*age+i));
          leg.rotation.z=d*(.061+.215*arc);
       }
       if(tail&&u>=0){
          p.updateWorldMatrix(true,true);
          m.grip=crewV(.143,-.404,-.04).applyMatrix4(j['hand1_'+i].matrixWorld);
          // Keep the strand to the outside of the outstretched hand.
          // The line can swing in the wind without cutting the face.
          const bias=ss(CREW_CATCH_AT-52,CREW_CATCH_AT+42,m.u)*ss(CREW_SAFE_AT+164,CREW_SAFE_AT,m.u);
          m.kite.x=lerp(m.kite.x,m.grip.x-1.217+.561*flutter,bias);
       }
    }
    rows.push(m);
 }
 return rows;
}
function crewWindKite(fx,m,distant=false){
 const {kite,wind,flutter,i,u}=m,{paint,add}=fx;
 const ruby=i===19||i%4===0||distant;
 const red=ruby?0xe30f19:[0xbe1b2c,0x106a83,0xff8024,0xfc4a44][i%4];
 const gold=ruby?0xff7826:0xffd069;
 const dark=ruby?0x8f0724:0x102346;
 const span=(m.width||(distant?1.286:i===19?1.536:1.214))*ss(0,25,u);
 const a=.284*Math.cos(wind*1.113)+.11*flutter;
 const c=Math.cos(a),s=Math.sin(a),z=.314*Math.sin(wind);
 const point=(x,y,f=0)=>crewV(kite.x+span*(c*x+s*y),kite.y+span*(c*y-s*x),kite.z+span*(f+x*z-y*.292));
 const top=point(0,1.121),b=point(0,-1.409),nose=point(0,.146,.322);
 for(const d of [-1,1]){
    const tip=point(d,.057,-.031),low=point(d*.653,-.413,.092);
    paint.face(nose,top,tip,d<0?gold:red,1);
    paint.face(nose,tip,b,d<0?red:dark,1);
    // Ivory swallow cut from the kite's fold.
    const heart=point(0,-.076,.318),wing=point(.678*d,.334,.113);
    paint.face(wing,heart,point(.067*d,.243,.317),crewShine,.938);
    paint.face(heart,point(.234*d,.056,.279),point(0,-.471,.216),crewFoil,.912);
    paint.dash(tip,low,.036*span,crewGold,.969);
    paint.dash(low,b,.031*span,gold,.94);
    add.dash(top,tip,.023*span,crewFoil,.814);
 }
 add.dash(nose,b,.021*span,crewGold,.55);
 add.card(nose,.466*span,.466*span,red,.676);
 add.card(nose,.187*span,.176*span,crewFoil,.974,1);
 let root=b;
 const n=distant?18:fx.level?12:7;
 const reach=m.tail||(distant?5.794:2.26);
 for(let k=1;k<=n;k++){
    const t=k/n;
    const x=(.591+.413*Math.sin(wind+7*t))*t;
    const next=point(x,-1.409-reach*t,.11*Math.sin(7*t+wind)+.668*t);
    const w=span*(.058-.039*t);
    paint.dash(root,next,w,red,.993,.961,0);
    if(k%4===3){
       for(const sign of [-1,1])paint.face(root,next,point(x+sign*.173,-1.406-reach*t+.043,.524*t),gold,.944);
    }
    root=next;
 }
 return nose;
}
// Ink on the two actual platforms. Let it dissipate over the water
// instead of carrying a dark circle through the air beside each kite.
function crewBalconyShade(fx,v,children,near=false){
 for(const m of children){
    const prop=v.flood?.j['c'+m.i];
    if(!prop)continue;
    const basis=m.lift>.5?m.home:m.source;
    const at=prop.position;
    const lift=Math.max(0,at.y-basis.y);
    const strength=ss(1.754,.013,lift);
    if(strength<.013)continue;
    const w=prop.scale.x*1.067+.373*lift;
    const mid=crewV(at.x,basis.y+.012,at.z);
    fx.paint.card(mid,w,w*.827,0x100e22,.731*strength,7,prop.rotation.y,crewAside,crewBack);
    if(near){
       for(const d of [-1,1]){
          const leg=v.flood.j['boot'+d+'_'+m.i];
          leg.updateWorldMatrix(true,false);
          const toe=crewV(.021*d,-.371,-.043).applyMatrix4(leg.matrixWorld);
          toe.y=mid.y+.002;
          fx.paint.card(toe,w*.29,w*.413,0x141325,.868*strength,7,prop.rotation.y,crewAside,crewBack);
       }
    }
 }
}
function crewKitesInk(fx,v,q){
 const tick=q.t+(v.floodClock||0);
 const t=q.thread;
 const rows=v.riders&&v.ridersAt===tick?v.riders:crewFloodPlay(v,q,tick);
 crewBalconyShade(fx,v,rows,q.outcome==='won');
 for(const m of rows){
    if(m.u<0)continue;
    const nose=crewWindKite(fx,m);
    const waiting=m.u<CREW_CATCH_AT;
    const over=ss(CREW_SAFE_AT+41,CREW_SAFE_AT,m.u);
    const take=ss(CREW_CATCH_AT-75,CREW_CATCH_AT,m.u);
    if(over>0){
       const wrist=m.grip||m.child.clone().add(crewV(0,1,0));
       const root=waiting?nose.clone().lerp(wrist,take):wrist;
       fx.paint.dash(root,nose,.038,0x960b1a,over,over,0);
       fx.add.dash(root,nose,.015,0xffc560,over*.869,over*.931);
       const ring=root.clone();ring.y+=.078;
       fx.paint.card(ring,.129,.183,0xec2b1c,over*take,1,-.317);
       fx.add.card(ring,.374,.36,crewFoil,.641*over*take);
    }
    if(m.u<152){
       const f=1-m.u/152;
       fx.add.card(nose,1.446,1.513,0xff7c18,.741*f);
       const origin=t.tails[m.i];
       fx.add.dash(origin,nose,.167,0xff2941,f*.037,f*.43);
    }
 }
}


function crewRelayInk(fx,v,q){
 crewThreadPostInk(fx,v,q);
 const a=crewLead(q),s=q.relay,{paint,add}=fx;
 if(s){
    const h=crewV(a.x,a.y+a.height*.689,a.z);
    const age=q.t-s.at,k=ss(0,48,age),wind=fx.time*4.127;
    const r=crewPoint(a,1.313+.637*Math.cos(wind),4.936+.23*Math.sin(wind),4.61);
    const kite=h.clone().lerp(r,k),w=q.climate;
    kite.x+=w.windX*.099*k;kite.z+=w.windZ*.099*k;
    if(s.flight){
       const nose=crewWindKite(fx,{i:19,kite,wind,flutter:.14,u:age});
       paint.dash(h,nose,.041,0xaf000e,.972,.942,0);
       add.dash(h,nose,.017,crewGold,.748,.832);
    }
    const st=.53+.119*Math.sin(wind);
    for(let d=0;d<2;d++){
       const b=wind*1.547+Math.PI*d,p=crewPolar(h,b,st,.341);
       const u=crewPolar(h,b-.649,st,.124);
       add.dash(p,u,.048,d?crewFoil:0xff3914,.924,.393,3,.141);
       add.card(p,.136,.146,crewShine,.863,1);
    }
    const y=crewFloor(q,a.x,a.z,a.y+.31);
    if(a.y-y<12&&y>crewWaterline(q,a.x,a.z)-.38){
       const spot=crewV(a.x,y,a.z);
       const r=4.091+sat((s.high-y)/12)*2.371;
       crewMarkArc(fx,add,spot,r-.071,r,crewGold,.347,0,Math.PI,.094,46,6);
    }
 }
 for(let i=q.events.length-1;i>=0;i--){
    const e=q.events[i],age=q.t-e.t;
    if(age>119)break;
    if(e.type!=='kitefall')continue;
    const u=age/120,r=e.r*ss(0,.716,u),alpha=1-ss(.063,.916,u);
    crewMarkArc(fx,paint,e,r-.322,r+.17,0xcc1322,alpha*.739);
    crewMarkArc(fx,add,e,r-.291,r+.226,0xff9126,alpha*.866,0,Math.PI,.152,57,3);
    crewArc3D(add,e,r-.18,r+.04,crewShine,alpha,0,Math.PI,.312,53,0,6);
    crewSplinters(fx,e,e.id,u,17,0xe52329,crewGold,e.r*.573,.082,.139,true);
 }
}


function crewThreadBobbin(v){
 const s=new CrewClay(),red=0xd62721;
 s.lathe([[-.019,.31,.33,0,0,crewOld],[.104,.416,.416,0,0,crewSlate],
    [.171,.374,.374,0,0,crewGold],[.226,.257,.258,0,0,crewSlate],
    [.573,.223,.223,0,0,crewTeal],[.64,.387,.387,0,0,crewGold],
    [.733,.392,.392,0,0,crewOld],[.793,.188,.188,0,0,crewOld],[1.165,.168,.168],
    [1.198,.356,.356,0,0,crewGold],[1.26,.356,.356,0,0,crewOld],[1.32,.136,.136,0,0,crewGold]],14,crewOld);
 for(let j=0;j<7;j++)s.hoop([0,.777+.062*j,0],[.041*j/7,1,-.021],.251-j%3*.008,.049,red,20,5);
 s.gilt(1.17).hoop([0,1.453,0],[.121,0,1],.161,.037,crewGold,19,6);
 for(const i of [-1,1])s.at(0,.443,.257*i,i<0?Math.PI:0).badge(0,0,0,.096,.157,.04,red,crewGold);
 s.reset();
 return crewStack(v,s,{shadows:false});
}
function crewThreadPostInk(fx,v,q){
 const p=crewThreadPost(q),a=crewLead(q),d=crewGap(a,p);
 if(d>82||v.chapter||q.archive?.line){
    if(v.bobbin)v.bobbin.visible=false;
    return;
 }
 const spool=v.bobbin||(v.bobbin=crewThreadBobbin(v)),{add}=fx;
 const s=fx.time,t=s*2.263,k=ss(.411,1.36,d);
 spool.visible=k>.001;
 spool.scale.setScalar(k);
 spool.position.set(p.x,p.y,p.z);
 const held=(q.port||q.carbon).focus?.kind==='thread';
 const wave=.5+.5*Math.cos(s*2.961),glow=ss(52,13,d);
 const root=crewV(p.x,p.y+k*1.496,p.z);
 const reached=crewThreadWon(q.book),height=reached?3.861:4.751;
 const point=crewV(p.x+.849+.419*Math.cos(s*1.117),p.y+height+wave*.483,p.z-.16+.28*Math.cos(t*.917));
 const kite=crewWindKite(fx,{kite:point,i:19,wind:t,flutter:Math.sin(s*3.446)*.123,u:126,width:reached?.634:.936,tail:1.317});
 crewThreadCord(fx,root,kite,s,.138,.019);
 if(d>47)return;
 add.card(root,.693,.693,crewGold,.751*glow);
 const rad=held?1.18+wave*.47:.881;
 crewArc3D(add,p,rad,rad+.032,crewGold,.811*glow,0,Math.PI,.193,36);
 for(let j=0;j<7;j++){
    const f=(j*.142857+s*.153)%1;
    const at=root.clone().lerp(kite,f);at.y-=.138*Math.sin(f*Math.PI);
    add.card(at,.086,.127,0xffce6b,.934*glow*Math.sin(f*Math.PI));
 }
}
