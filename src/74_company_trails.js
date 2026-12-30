/* Time belongs to the fight, even during frame stops. Store only the
   part of each moving edge that painted the last fraction of a second.
   A 30 Hz display receives the same curved path as a 120 Hz one. */
function crewBindFX(v,q){
 const fx=v.fx||crewPaintFX(v);
 if(fx.q&&fx.q!==q)fx.q.onSample=null;
 fx.pair=null;fx.tandem=false;
 fx.q=q;fx.runs=[];fx.swim=[];fx.sailWake=[];fx.tick=-1;fx.swipes.length=0;fx.last=0;
 fx.shots.clear();fx.past.clear();fx.sheets.clear();fx.shapes.clear();
 for(const r of fx.spirits)if(r)r.mesh.visible=false;
 fx.ground=q.field;fx.flat=q.field.key==='court';
 q.onSample=state=>crewSamplePaint(fx,state);
 crewSamplePaint(fx,q);
 return fx;
}
function crewSamplePaint(fx,q){
 if(fx.tick===q.t)return;
 const now=fx.tick=q.t;
 if(fx.tandem&&q.carbon)crewTandemMark(fx,q);
 if(fx.swim?.length||crewLead(q).swim)crewSwimMark(fx,q);
 if(fx.sailWake?.length||crewLead(q).sail&&q.book?.pleat?.wing)crewGliderMark(fx,q);
 if(q.field.arts)crewTravelMark(fx,q);
 while(fx.swipes.length&&fx.swipes[0].t<now-32)fx.swipes.shift();
 for(const a of q.people||q.roster){
    if(!a.fade||a.hp<=0||!a.action)continue;
    const u=a.action,m=crewFormOf(a);
    const age=u.age;
    if(!crewRanged(a))for(const e of m.strikes){
       if(!e.arc||age<e.at||age>e.end+3)continue;
       const side=e.side||1;
       const start=crewBladeWorld(a,side,age-1,{x:a.ox,y:a.oy,z:a.oz,yaw:a.oyaw});
       const tip=crewBladeWorld(a,side,age);
       const span=e.end-e.at,cut=(age-e.at+1)/(span+4);
       const strong=!!(u.element||e.element||u.perfect);
       fx.swipes.push({t:now,slot:a.slot,before:start,after:tip,strength:u.force,
          size:e.wide||0,ink:strong,start:cut-1/(span+4),end:cut,tail:strong?26:19});
    }
    if(m.through||u.key==='dodge'){
       const n=(m.through?33:39);
       if(age>n)continue;
       const begin=crewV(a.ox,a.oy+a.height*.527,a.oz),end=crewV(a.x,a.y+a.height*.527,a.z);
       const k=u.key==='dodge'?.79:1.18;
       fx.swipes.push({t:now,slot:a.slot,dash:true,begin,end,age,side:u.heading,value:k,tail:19});
    }
 }
 for(const b of q.shots){
    let list=fx.shots.get(b.id);
    if(!list){
       list={id:b.id,slot:b.slot,foe:b.foe,size:b.r,kind:b.kind,
          rider:b.hit?.cast?.role,at:b.born,relay:!!b.hit?.cast?.relay,
          pieces:[{p:crewV(b.ox,b.oy,b.oz),t:now-1}]};fx.shots.set(b.id,list);
    }
    list.t=now;
    list.pieces.push({p:crewVec(b),t:now});
    if(list.pieces.length>22)list.pieces.shift();
 }
 for(const [id,data] of fx.shots)if(now-data.t>=25)fx.shots.delete(id);
}
function crewBladeInk(fx,q){
 const {add,paint}=fx;
 for(const s of fx.swipes){
    const age=q.t-s.t,fade=ss(s.tail,0,age);
    const c=crewDyeFor(s.slot),hot=crewDyeFor(s.slot,'bright'),dark=crewDyeFor(s.slot,'ink');
    if(fade<.008)continue;
    if(s.dash){
       const width=s.value;
       for(const sign of [-1,1]){
          const x=crewV(Math.cos(s.side),0,-Math.sin(s.side)).multiplyScalar(.212*sign);
          const lo=.071*Math.sin(.33*s.age)-.31*sign;
          const a=s.begin.clone().add(x),b=s.end.clone().add(x);a.y+=lo;b.y+=lo;
          add.dash(a,b,width*(.034+.049*fade),c,.291*fade,.67*fade);
       }
       if(!(s.age%2)){
          const seed=s.age+s.slot*55;
          const pos=s.begin.clone();
          pos.x+=hash2(6,seed)-.5;pos.y+=hash2(2,seed)-age*.027;pos.z+=hash2(1,seed)-.5;
          add.card(pos,.057,.169,hot,fade*.78,1,s.age);
       }
       continue;
    }
    const strength=s.ink?.91:.627;
    const a=fade*strength;
    const at=(blade,u)=>{
       const taper=ss(0,.241,u)*ss(1.016,.795,u);
       const offset=s.size*(.182+.593*taper);
       const end=crewVec(blade.tip),axis=crewV().subVectors(blade.tip,blade.heel).normalize();
       const outer=end.addScaledVector(axis,offset);
       const inner=outer.clone().lerp(blade.heel,clamp((.174+taper*.884)*(.25+.75*fade),.02,.972));
       const back=outer.clone().lerp(blade.heel,.161*fade*taper);
       const rim=outer.clone().addScaledVector(axis,.041+.129*taper);
       return {inner,outer,back,rim};
    };
    const x=at(s.before,s.start),y=at(s.after,s.end);
    const v=sat(s.start*4+.19)*ss(1.12,.9,s.start),u=sat(s.end*4+.19)*ss(1.12,.9,s.end);
    paint.band(x.inner,x.outer,y.outer,y.inner,dark,a*.673*v,4,a*.624*u,s.start,s.end,c);
    add.band(x.inner,x.outer,y.outer,y.inner,c,a*v,4,a*u,s.start,s.end);
    add.band(x.back,x.outer,y.outer,y.back,hot,a*v,3,a*u,s.start,s.end);
    add.dash(x.rim,y.rim,.017+.019*fade,c,a*v,a*u);
    if(s.ink&&s.end<.89&&s.start>.168){
       const seed=s.t*2+s.slot,spark=crewVec(s.after.tip);
       spark.y+=age*(.011+.033*hash2(seed,2));
       spark.x+=age*.02*(hash2(seed,7)-.5);spark.z+=age*.031*(hash2(seed,6)-.5);
       add.card(spark,.031+.034*fade,.111,c,fade,1,age*.12+seed);
    }
 }
}
function crewArrowsInk(fx,q){
 const {paint,add}=fx;
 for(const b of fx.shots.values()){
    const live=b.t===q.t,c=crewDyeFor(b.slot),hot=crewDyeFor(b.slot,'bright');
    const pts=b.pieces,n=pts.length-1;
    const origin=pts[n].p;
    for(let i=1;i<=n;i+=2){
       const p=pts[i-1],r=pts[Math.min(n,i+1)];
       const t=ss(22,0,q.t-p.t),w=ss(22,0,q.t-r.t);
       if(!w)continue;
       const k=live?1:ss(23,0,q.t-b.t);
       const dark=b.foe?0xb50433:crewDyeFor(b.slot,'ink');
       paint.dash(p.p,r.p,b.size*(.39+.43*t),dark,t*.61*k,w*.81*k);
       add.dash(p.p,r.p,b.size*(.32+.37*t),c,t*.487*k,w*.774*k);
       add.dash(p.p,r.p,.037,hot,t*.78*k,w*k);
    }
    if(!live)continue;
    const ray=crewV().subVectors(origin,pts[n-1].p).normalize(),wide=crewV().crossVectors(ray,crewUp).normalize();
    if(b.rider!=null){
       crewStagArrow(fx,q,b,origin,ray,wide);continue;
    }
    if(b.kind==='shoal'||b.kind==='star'){
       crewMarkedArrow(fx,q,b,origin,ray,wide);
       continue;
    }
    const back=origin.clone().addScaledVector(ray,-b.size*1.97);
    const eye=origin.clone().addScaledVector(ray,-b.size*.37);
    const front=origin.clone().addScaledVector(ray,b.size*.79);
    for(const side of [-1,1]){
       const edge=back.clone().addScaledVector(wide,side*b.size*.974);
       paint.face(front,edge,eye,b.foe?0xce2042:c,1);
       add.dash(front,edge,.027,hot,1,.49);
    }
    add.card(origin,b.size*3.28,b.size*2.42,c,.79);
    add.card(origin,b.size*2.26,b.size*1.45,b.foe?0xff9673:hot,.947,5,-.31);
 }
}
function crewFootInk(fx,q,a){
 if(!a.foe&&!a.fade||a.gone||a.asleep)return;
 const t=q.t,at=crewPrintAt(fx,a.x,a.z,q.alba?.129:.024,q.alba?Infinity:fx.levelY),r=a.r;
 const {paint,add}=fx;
 const h=ss(7.91,0,a.y-at.y);
 const shade=h*(a.foe?ss(170,0,a.fallen):a.fade);
 const size=r*(2.54+(1-h)*2.91);
 if(!q.alba)paint.card(at,size,size*.827,0x1e1c31,.586*shade,7,a.yaw,crewAside,crewBack);
 if(a.hp<=0)return;
 if(a.foe){
    if(a.coat>=0){
       const c=crewDyeFor(a.coat),n=a.coat===0?3:5;
       const k=ss(0,59,a.tint);
       for(let j=0;j<n;j++){
          const s=crewPolar(a,t*.018+j*TAU/n,.171+r*1.198,.64+.476*Math.sin(t*.029+4.28*j));
          add.card(s,.051,.142,c,.88*k,1,t*.046+j);
       }
       add.card(at,r*2.27,r*2.27,c,k*.527,2,0,crewAside,crewBack);
    }
    if(a.etched||a.open){
       const c=a.etched?0x93caff:0xffb441;
       const n=a.etched?6:3;
       const base=a.open?a.height*.72:.253;
       for(let i=0;i<n;i++){
          const j=t*.027+i*TAU/n;
          const pos=crewPolar(a,j,r*1.33,base);
          if(a.open)add.card(pos,.179,.144,0xffed94,.933,5,t*.061);
          else add.dash(pos,crewPolar(a,j+TAU/n,r*1.33,base+.039),.037,c,.93);
       }
    }
    if(a.shield){
       const dir=a.yaw+Math.sin(t*.041)*.08,rad=r*1.41;
       for(let i=0;i<3;i++)crewArc3D(add,a,rad,rad+.052,0xfca056,.735,dir,2.36,.324+i*.214,19,.081);
    }
    return;
 }
 const no=a.slot,c=crewDyeFor(no),u=a.action,s=ss(0,19,a.tagged);
 if(s)add.card(at,.64,.64,c,s*.476,2,0,crewAside,crewBack);
 if(a.swim||a.wet){
    for(let i=0;i<2;i++){
       const k=((t+50*i)%100)/100;
       crewArc3D(add,at,.25+.71*k,.278+.71*k,0xb3fffa,.64*(1-k),0,Math.PI,0,19);
    }
 }
 if(crewLead(q)!==a)return;
 if(q.ward>0&&q.wardLeft>0){
    const fade=ss(0,88,q.wardLeft),r=a.r+.429;
    const angle=t*.013;
    for(let i=0;i<6;i++){
       const u=angle+i*TAU/6;
       const p=crewPolar(a,u,r,.566+.093*Math.sin(3*u)),y=crewPolar(a,u+.27,r,p.y-a.y+.18);
       const z=crewPolar(a,u-.27,r,p.y-a.y+.18),x=crewPolar(a,u,r,p.y-a.y+.57);
       paint.band(p,y,x,z,0xffbc3d,.171*fade,0);
       add.dash(p,y,.027,0xffb43c,.849*fade,.32*fade);
       add.dash(p,z,.027,0xffeb7c,.849*fade,.32*fade);
       add.card(p,.052,.138,0xffeb99,fade,1);
    }
 }
 if(!u)return;
 const m=crewFormOf(a);
 if(u.key==='draw'||m.cinema&&u.age<=m.cinema){
    const end=m.cinema||crewDrawTime(a),amt=sat(u.age/end),perfect=u.age>=end&&u.age<=end+32;
    const high=perfect?0xfffce8:c;
    const spark=crewRole(a)===1?(u.eight?crewPoint(a,-.513,1.657,.284):crewPoint(a,.08,a.height*.677,.876)):crewBladeWorld(a).tip;
    const brightness=amt*(perfect?1.45:1);
    add.card(spark,.72,.72,c,.63*brightness);
    add.card(spark,.626,.295,high,.981*brightness,5,t*.034);
    const radius=1.38-.43*amt;
    for(let i=0;i<3;i++){
       const d=t*.028+i*2.0944;
       crewArc3D(add,a,radius-.065,radius,c,.69*amt,d,.854,.107,14,.049,3);
    }
    for(let i=0;i<17;i++){
       const s=((i*73+t)%49)/49;
       const f=crewPolar(a,2.39996*i+s*.53,(1-s)*1.891,.54+(1-s)*Math.sin(i*1.485));
       f.lerp(spark,s*s);add.card(f,.021,.107,high,amt*ss(0,.3,s),1,t*.01+i);
    }
 }
 if(m.parry&&u.age<=m.parry[1]&&!u.retaliate){
    const x=crewPoint(a,0,a.height*.635,.733);
    add.card(x,.824,.431,0xff842b,.619,5,u.age*.037);
 }
}
