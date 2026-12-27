/* Evaluate a pin from the old control samples without rewinding
   the whole rig or keeping any WebGL resources in the flight log. */
function crewPiperWakePoint(w,d,time){
 const turn=clamp(w.bank*1.268,-1,1);
 const beat=crewPiperWingTime(w.clock==null?time:w.clock*CREW_DT);
 const span=crewPiperPower(w)*(1+.126*d*turn);
 const n=CREW_RAY_SPANS,step=17.256*d/n;
 let x=3.984*d,y=0;
 for(let i=0;i<n;i++){
    const theta=crewRayArc(d,(i+.5)/n,beat,span,turn);
    x+=step*Math.cos(theta);y+=step*Math.sin(theta);
 }
 const tilt=crewRayArc(d,1,beat,span,turn),yaw=-.182*span*Math.cos(beat-2.319);
 const tip=crewV(0,1.74,3.884).applyEuler(new THREE.Euler(yaw,0,tilt,'ZXY'));
 const tuck=1-(w.open??1);
 return crewWingPoint(w,(x+tip.x)*(.168-.12*tuck),-.084+.014*Math.cos(beat)+(y+tip.y)*.168,tip.z*(.168-.139*tuck));
}
function crewPiperWake(fx,q,r){
 const {paint,add}=fx,f=q.plane;
 const life=f.open*ss(19,72,f.age),trail=f.trails;
 const tip=crewRayPin(r,'tail14',[0,.281,29.71]);
 const tail=r.gilt?0xffb638:0x75e6ff;
 add.card(tip,.617,.727,tail,life*.342);
 paint.card(tip,.129,.266,crewPaper,life*.74,1);
 const points=r.spray||(r.spray=new WeakMap());
 for(const d of [-1,1]){
    const prev=crewRayPin(r,'fin'+d+'.12',[21.24*d,1.74,3.884]);
    const power=clamp(f.speed/35,.37,1),hue=r.gilt?d===1?0xffab35:0xffed7b:d===1?0xfda897:0x6afffc;
    add.card(prev,.613,.642,hue,life*.543);
    paint.card(prev,.135,.41,crewShine,life,1);
    if(CALM||life<.25)continue;
    const total=Math.min(trail.length,24+Math.floor(15*power));
    const line=crewSilkLine(fx);
    line.put(prev,.031+.031*power,life);
    for(let i=0;i<total;i++){
       const w=trail[trail.length-1-i];
       if(w.t-f.at<31)break;
       let pair=points.get(w);
       if(!pair){
          const t=fx.time-(q.t-w.t)*CREW_DT;
          points.set(w,pair=[crewPiperWakePoint(w,-1,t),crewPiperWakePoint(w,1,t)]);
       }
       const b=pair[d>0?1:0];
       const a=life*(1-i/total)**2;
       const z=.031+.031*power+.018*i/total;
       line.put(b,z,a);
       if(!(w.t%18)){
          add.card(b,.62,.641,hue,a*.451);
          paint.card(b,.071,.148,crewShine,a*.78,1,i*.021);
       }
    }
    line.draw(paint,hue,1,.798);
    line.draw(add,hue,2.727,.376);
 }
}
