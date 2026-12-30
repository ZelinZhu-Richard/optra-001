/* A wheel of twenty folded pennants. The gaps and the two long
   swallow tails leave the player's line of sight open on a close pass. */
function classRing(){
 const s=new Sheet(false).at(0,0,0),gold=0xffb51a,ivory=0xfff4b7,red=0xd13118;
 const at=(r,a,z=0)=>[r*Math.cos(a),r*Math.sin(a),z];
 for(let i=0;i<20;i++){
    const a=i*TAU/20,b=(i+.958)*TAU/20,m=(a+b)/2;
    const x=at(.957,a),y=at(.957,b),u=at(1.018,a),v=at(1.018,b),k=at(1.093,m,.067);
    s.quad(x,y,v,u,i%2?0xd34010:0x842922);
    s.quad(at(.938,a,.005),at(.938,b,.005),y,x,ivory);
    s.quad(at(1.017,a,.004),at(1.017,b,.004),at(1.047,b),at(1.047,a),gold);
    s.tri(x,y,k,i%5===2?0xe85511:gold);
    s.tri(x,k,u,ivory).tri(y,v,k,red);
    s.tri(at(.973,a,.033),at(.973,b,.033),at(1.04,m,.071),i%5===2?ivory:0xffd736);
 }
 for(const d of [-1,1]){
    for(let i=0;i<3;i++){
       const l=-.14*i,span=.616-.147*i;
       const base=[d*.989,l,0],tip=[d*(1.023+span),l+.23,-.176],k=[d*1.26,l-.018,.117];
       s.tri(base,k,tip,i===0?ivory:gold);
       s.tri(k,[d*1.087,l-.116,.026],tip,i===0?0xf2920c:red);
       s.tri(k,[d*1.087,l-.116,.026],base,0xaa2816);
    }
    const a=at(.978,d>0?.002:Math.PI,.026);
    s.tri(a,[d*.851,.104,0],[d*.729,0,.014],ivory);
    s.tri(a,[d*.851,-.104,0],[d*.729,0,.014],gold);
 }
 for(const d of [-1,1]){
    const s1=[0,d*1.169,.054],s2=[0,d*.85,.083],center=[0,d*1.028,.195];
    for(const k of [-1,1]){
       const p=[k*.155,d*1.028,.066];
       s.tri(s1,p,center,k>0?0xfa4819:0xfa851e);
       s.tri(p,s2,center,k>0?0x8f2113:0xce3214);
    }
 }
 return s;
}
function classSwallow(){
 const s=new Sheet(false).at(0,0,0);
 for(const d of [-1,1]){
    const beak=[0,.195,.29],tip=[d*.802,.38,-.07],tail=[d*.394,-.392,-.16];
    const joint=[d*.292,-.072,.07],ridge=[0,-.134,.149];
    s.tri(beak,tip,joint,0xffe479).tri(beak,joint,ridge,0xf29006);
    s.tri(joint,ridge,tail,0xffc423);
    s.tri([d*.243,.049,.207],tip,beak,0xfff5c5);
    s.tri(joint,tip,[d*.51,.157,-.029],0xef4017);
 }
 return s;
}
function prepareClassArt(){
 const hoops=flock(classRing(),classCount,{shadow:false,crease:.23});
 const birds=flock(classSwallow(),classCount,{shadow:false,crease:.13});
 const dash=new Sheet(false).at(0,0,0);
 dash.tri([-.75,0,0],[0,.36,.1],[.75,0,0],0xffcd4e)
     .tri([.75,0,0],[0,-.36,.1],[-.75,0,0],0xfff4b7);
 const flicker=flock(dash,178,{shadow:false});
 flicker.material.emissive.setHex(0xea6f0b);
 const glow=gleam(0xffb131,4.3,.611);
 for(const m of [hoops,birds,flicker,glow])m.visible=false;
 return {hoops,birds,flicker,glow,front:new THREE.Vector3(0,0,1),n:new THREE.Vector3(),q:new THREE.Quaternion(),xyz:new THREE.Vector3()};
}
let flyArt=null;
function drawFirstClass(t){
 const game=classIsland()&&trip.trial<0&&['play','photo','pause','postcard'].includes(mode);
 const run=game&&trip.classRun?.gates?trip.classRun:null;
 const gilded=game&&journal.firstClass?.perfect&&P.state==='glide'&&letter.open>.5;
 if(!run&&!gilded&&!flyArt)return;
 const art=flyArt||(flyArt=prepareClassArt());
 const {hoops,birds,flicker,glow,front,n,q,xyz}=art;
 const show=(m,count)=>{
    m.visible=count>0;m.count=count;
    if(count)m.instanceMatrix.needsUpdate=m.fx.needsUpdate=true;
 };
 glow.visible=false;
 let h=0,b=0,k=0;
 if(run){
    const flash=wingmate?.q===run?wingmateFlash(run):run.flash;
    for(let i=0;i<classCount;i++){
       const g=run.gates[i],hot=i===run.next;
       const caught=i===run.next-1&&flash>0&&run.bits&1<<i;
       if(i<run.next&&!caught)continue;
       const x=g.x,y=g.y+1.234,z=g.z;
       const pulse=CALM?1:Math.sin(t*4.6+i);
       const start=ss(0,63,run.tick-i*9);
       const finish=caught?1-flash/.59:0;
       const r=g.r*start*(1+.42*ss(0,.6,finish));
       if(r<.06)continue;
       q.setFromUnitVectors(front,n.set(-g.nx,-g.ny,-g.nz));
       const fore=classDistance(P,g);
       setInst(hoops,h,x,y,z,q,r);
       hoops.fx.setXYZW(h++,caught?ss(.056,.48,finish):0,0,caught?1.69:hot?.439+.118*pulse:.159,i*.42);
       if(!caught){
          const height=y+.174*Math.cos(i+t*2.18);
          const size=(hot?1:.79)*Math.max(.013,Math.min(1,r*.268))*ss(.12,4.02,-fore);
          if(size>.024){
             Q4.setFromEuler(E3.set(0,0,pulse*.166));
             setInst(birds,b,x,height,z,q.clone().multiply(Q4),size);
             birds.fx.setXYZW(b++,0,0,hot?.975:.386,.742*i);
             if(hot){
                glow.position.set(x,height+.046,z);
                glow.scale.setScalar(5.214*size);glow.material.opacity=.55+.073*pulse;
                glow.visible=true;
             }
          }
       }
       if(caught&&!CALM){
          for(let m=0;m<61;m++){
             const a=m*2.4,rad=g.r*(1.018+finish*(1.28+.27*hash2(m,9)));
             xyz.set(Math.cos(a)*rad,Math.sin(a)*rad,finish*2.93*(1-2*hash2(m,54))).applyQuaternion(q);
             const s=(.123+.674*hash2(m,47))*(1-finish);
             setInst(flicker,k++,x+xyz.x,y+xyz.y,z+xyz.z,Q4.setFromEuler(E3.set(a*1.721+t*5,a+finish*4.13,a*.5)),s);
          }
       }
       if(i>=run.next&&i<Math.min(run.next+2,classCount-1)&&!CALM){
          const next=run.gates[i+1];
          for(let j=0;j<17;j++){
             const u=(j+t*5.9)%17/17,s=Math.sin(Math.PI*u);
             setInst(flicker,k++,lerp(x,next.x,u),lerp(y,next.y+1.234,u)+s*.29,lerp(z,next.z,u),
               Q4.setFromEuler(E3.set(j*.231+t*3,j*.399,j*1.3472)),(.101+.227*s)*start);
          }
       }
    }
 }
 if(gilded&&!CALM)k=classWake(flicker,k,t);
 show(hoops,h);show(birds,b);show(flicker,k);
}

/* The foil breaks into small pieces in the actual wingtip vortices.
   The old air stays where the canopy left it during a banking turn. */
function classWake(batch,start,t){
 const wake=turnAir;
 for(let d=0;d<2;d++){
    for(let j=0;j<Math.min(wake.count,55);j+=2){
       const e=wakeSection(wake,j),n=d*3+6*(1+((j>>1)&1));
       const a=e.age,f=.1+.9*ss(.91,.12,a);
       const size=(.083+.057*Math.sin(j*6.87+t*9.14))*f;
       if(a>.92||e.ink<.01)continue;
       setInst(batch,start++,e.p[n],e.p[n+1],e.p[n+2],Q4.setFromEuler(E3.set(t*2+j,j*2.418,a*9)),size);
    }
 }
 return start;
}
function classTicket(c,car){
 c.save();c.translate(635,238);c.rotate(-.169);
 c.beginPath();c.moveTo(-55,-32);
 for(let i=-50;i<=50;i+=10){c.lineTo(i,-38);c.lineTo(i+5,-32);}
 c.lineTo(55,-9);c.bezierCurveTo(42,-9,42,9,55,9);c.lineTo(55,32);
 for(let i=50;i>=-50;i-=10){c.lineTo(i,38);c.lineTo(i-5,32);}
 c.lineTo(-55,9);c.bezierCurveTo(-42,9,-42,-9,-55,-9);c.closePath();
 c.fillStyle='#af3022';c.fill();
 c.strokeStyle='#ffbd54';c.lineWidth=1.84;c.strokeRect(-42,-26,84,52);
 c.fillStyle='#fff3c4';c.textBaseline='middle';c.textAlign='center';
 c.font='600 39px Deck,serif';c.fillText('0'+car,0,2);
 for(const d of [-1,1]){
    c.beginPath();c.moveTo(35*d,0);c.lineTo(31*d,-5);
    c.lineTo(27*d,0);c.lineTo(31*d,5);c.fill();
 }
 c.restore();
}
function classMark(c){
 const book=journal.firstClass;
 if(book?.changes)classTicket(c,book.car);
 if(!book||book.best<3)return;
 const gold=book.perfect;
 c.save();c.translate(84,258);c.rotate(.173);
 c.beginPath();
 for(let i=0;i<48;i++){
    const n=i*TAU/48,r=i%2?53:48;
    c.lineTo(Math.cos(n)*r,Math.sin(n)*r);
 }
 c.closePath();c.fillStyle=gold?'#db8112':'#426b82';c.fill();
 c.beginPath();c.arc(0,0,43,0,TAU);c.lineWidth=3;c.strokeStyle='#fff3b4';c.stroke();
 c.beginPath();c.arc(0,0,40,0,TAU);c.fillStyle=gold?'#8f2818':'#1d3c52';c.fill();
 c.fillStyle=gold?'#ffd143':'#fff5d2';
 for(const path of dies.Wing){
    c.beginPath();
    for(const [x,y] of path)c.lineTo((x-12)*2.61,(y-12)*2.61);
    c.closePath();c.fill();
 }
 c.restore();
}
/* Give a pilot time to take the next bend. The compass alone remembers
   the interval between showing a turn and seeing it on the stick. Never
   change the gates, the recorded heading, the camera or the controls. */
const classCompass={};
function classHeadingCue(cue,q,yaw,follow,hand,speed){
 const turn=Math.PI/4,same=cue.leg===q&&q.tick>=cue.shown;
 const age=same?q.tick-cue.shown:0;
 if(!same)cue.wait=.28;
 else if(!cue.answered&&age>0&&Math.hypot(hand.x,hand.y)>.24&&
    Math.abs(angDiff(Math.atan2(hand.x,hand.y),cue.sector*turn))<turn*.54){
    cue.answered=true;
    // An input already moving as the ink appears tells us nothing.
    if(age>=8&&age<=78)cue.wait=lerp(cue.wait,age/120,.6);
 }
 // The guide is a damped correction around the original flight path.
 // Lead the bend, preserve the correction. Off course, trust the live
 // bearing to the seal instead of the tangent we would have flown.
 const slow=sat((cue.wait-.16)/.32);
 const course=t=>Math.asin(classBearing(q.hand,q.tick/120+t,q.axis,q.beat));
 const here=course(.09),guide=q.guide??here;
 const drift=angDiff(guide,here);
 const ahead=course(lerp(.22,.47,slow))+drift*lerp(.75,.54,slow);
 const aim=ahead+angDiff(guide,ahead)*sat((Math.abs(drift)-.39)/.82);
 const pan=follow?shoulderTurn(hand.x,hand.y,speed,lerp(.08,.19,slow)):0;
 // In a headwind the long legs give the player time to correct.
 // Following the live bearing matters more than seeing the next bend.
 const wide=ss(26,37,q.beat);
 const angle=aim+angDiff(guide,aim)*wide+yaw+pan*(1-wide);
 const gap=same?Math.abs(angDiff(angle,cue.sector*turn))/turn:2;
 // Hold diagonals for a third of a second. Let large turns through.
 if(gap>1.5||(age>=40||cue.shown<0)&&gap>lerp(.58,.639,wide)){
    cue.leg=q;cue.shown=same?q.tick:-40;cue.answered=!same;
    cue.sector=(Math.round(angle/turn)%8+8)%8;
 }
 return cue.sector;
}
function classStrip(q,w){
 const follow=mode==='play'&&!CALM&&CAM.idle>1&&!wantsAim()&&(touchUI||dragLook)&&!padUI;
 const classSector=classHeadingCue(classCompass,q,CAM.yaw,follow,IN,P.speed);
 const dirs=['W','W + D','D','S + D','S','S + A','A','W + A'];
 const k=padUI?'LS':touchHints()?'Steer':dirs[classSector];
 let icons='';
 const ring=w&&wingmateCue(w,q.tick);
 for(let i=0;i<classCount;i++){
    const name=q.bits&1<<i?'hit':i<q.next?'past':i===q.next?'aim':'';
    const pair=(w?.bits&1<<i)?' paired':i===q.next&&ring?' silver':'';
    icons+='<b class="'+name+pair+'"></b>';
 }
 const s=classSector*45;
 return '<span class="classStrip"><span class="classString" aria-hidden="true">'+icons+
   '</span><i style="transform:rotate('+s+'deg)"></i>'+k+'</span>';
}
function classLegend(b){
 const how='Light the sheltered grate. Jump and open your letter, then steer inland.';
 if(!b?.best)return how+' Each gold seal restores a pleat. Pass through three in one flight for a wing stamp.';
 const best='First Class · '+b.best+' / 5. ';
 const record=b.ticks?' Fastest flight '+(b.ticks/120).toFixed(2)+' s.':'';
 if(b.changes)return best+'Through tickets × '+b.changes+' · Last on car '+b.car+'.'+record+' Catch two seals and land on the train to punch another.';
 if(b.perfect)return 'First Class · Gold × '+b.perfect+'.'+record+' After the first seal, try diving onto the moving train through a second.';
 return best+(b.best<3?'Three in one flight earn a wing stamp.':'Wing stamp earned. Pass through all five for a golden wake.')+' '+how;
}
function firstClassPrompt(q){
 if(!q?.gates||!classAvailable()||trip.focus==='road'||trip.focus==='mark')return null;
 const star=q.hit===5,w=wingmateOf(q);
 if(q.end){
    if(!q.hit)return null;
    const prize=star?'Golden wake earned':q.hit>=3?'Wing stamp earned':'Stamina restored';
    return {cap:'First Class  ·  '+q.hit+' / 5',obj:prize,call:w?wingmateMessage(w):'',icon:'',target:null};
 }
 const target=q.gates[q.next];
 if(!target)return null;
 const ahead=classDistance(P,target),d=distanceTo(P,target);
 const guided=q.tick<320||q.hit>0;
 if(ahead>2.21||d>32||!guided&&d>15)return null;
 const outside=(target.x-P.x)*-Math.sin(CAM.yaw)+(target.z-P.z)*-Math.cos(CAM.yaw)<d*.55;
 const call=q.tick<236&&!q.hit?'Optional · Gold seals restore stamina':
   q.hit===3&&q.bits===7&&q.since<1.23&&!journal.firstClass.perfect?'Wing stamp earned · Two more for gold':'';
 return {cap:'First Class  ·  '+q.hit+' / 5',obj:classStrip(q,w),call:w?wingmateMessage(w):call,icon:'✦',target:outside?target:null};
}
onFirstClass=(what,q)=>{
 const reel=mode==='postcard'&&trip.firstPost;
 if(!reel&&mode!=='play'||reel&&cardDesk.seeking)return;
 if(!reel&&mode==='play')wingmateEvent(what,q);
 if(what==='change'){
    printPage();
    if(reel&&cardDesk.rendering)return;
    puff(P.x,P.y+.367,P.z,CALM?3:29,'star');
    hillVoices(()=>{
       noise(.092,.263,'bandpass',421,1173,1.1);
       paperVoice(5,0,.011,2.11,.098,-.28);
       paperVoice(0,5,.169,3.16,.094,.25);
       paperVoice(4,3,.17,2.84,.092,-.21);
    });
    return;
 }
 if(what!=='caught')return;
 if(q.hit===3||q.hit===5)printPage();
 if(reel&&cardDesk.rendering)return;
 classChime(q);
};
