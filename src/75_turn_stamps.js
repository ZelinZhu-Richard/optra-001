/* Each arch stands in the very plane in which the match is judged. The
   outer feathers are decorative. The inner bright lip is the hit radius. */
function lockFrame(group,s,x,h,paper){
 const {point,right,up,aft}=foldedStamp(s,x,h,paper);
 group.position.copy(point);
 const basis=new THREE.Matrix4().makeBasis(right,up,aft);
 group.quaternion.setFromRotationMatrix(basis);
}
const flyWax=MAIL.map(m=>m.color);
function wingStamp(index,back){
 const sheet=new Sheet(false),wax=flyWax[index];
 const shade=back?0x164066:0x562d38;
 const tint=back?pearlPaint(0x34faee,.827):dartFoil;
 const paper=pearlPaint(0xfff1b9,.764),gold=pearlPaint(0xff9f2a,.872);
 const rad=(r,a,z=0)=>[r*Math.cos(a),r*Math.sin(a),z];
 function band(n,ra,rb,za,zb,light,shade){
    for(let i=0;i<n;i++){
       const a=TAU*i/n,b=TAU*(i+1)/n;
       const ink=i%2?light:shade;
       sheet.quad(rad(ra,a,za),rad(rb,a,zb),rad(rb,b,zb),rad(ra,b,za),ink);
    }
 }
 band(64,1.01,1.166,0,0,shade,shade);
 band(64,1.00,1.033,.101,.093,paper,paper);
 band(64,1.033,1.072,.093,.126,tint,tint);
 band(64,1.072,1.131,.126,.041,back?0x176d9c:wax,shade);
 band(64,1.131,1.162,.041,.061,tint,paper);
 band(64,1.,1.,-.063,.101,paper,tint);
 for(let i=0;i<32;i++){
    const a=TAU*i/32,r=i%4===0?1.307:1.22;
    sheet.tri(rad(1.151,a-.063,.04),rad(r,a,.027),rad(1.151,a+.063,.04),i%2?shade:gold);
 }
 // Paired quills spread from a folded rosette. An open centre keeps the
 // line of flight visible as the seal passes through the wings.
 for(const e of [-1,1]){
    for(let k=0;k<4;k++){
       const h=.395-.186*k,l=1.32-k*.157;
       const root=[e*1.084,h-.127,.021],tip=[e*(1.08+l),h+l*(.444-.073*k),-.251];
       const line=[e*(1.08+l*.739),h-.13+l*(.248-.052*k),.124];
       sheet.tri(root,tip,line,k%2===0?dartMilk:gold);
       sheet.tri(root,line,[e*(1.08+l*.677),h-.27+l*(.26-.061*k),.042],k%2===0?wax:shade);
    }
    sheet.tri([e*1.06,-.29,0],[e*1.163,-.318,.065],[e*1.26,-1.12,.196],wax);
    sheet.tri([e*1.163,-.318,.065],[e*1.24,-.25,.05],[e*1.26,-1.12,.196],gold);
 }
 const rosette=new Sheet(false);
 // The same wax die the player finds in the valley and in the chart.
 rosette.at(0,0,.02,0,Math.PI*.5);
 rosette.ring(18,.251,0,.235,.046,shade,wax,.037);
 rosette.disc(36,.236,.047,wax);
 rosette.ring(18,.234,.048,.218,.052,gold,paper);
 rosette.disc(36,.218,.053,back?0x133855:shade);
 stampWax(rosette,MAIL[index].seal,.191,.064,paper);
 return {sheet,rosette};
}
function twinArches(stage){
 const arches=[];
 const aura=chaseGlows(stage.scene,12,258);
 const dot=new THREE.Vector3();
 for(let j=0;j<12;j++){
    const hub=branch(stage.scene);
    const {sheet,rosette}=wingStamp(j%6,j>=6);
    const badge=turnMesh(stage,sheet,stage.silk,hub);
    const star=turnMesh(stage,rosette,stage.silk,hub);
    arches.push({hub,badge,star});
 }
 function update(q,t,map){
    aura.clear();
    for(const g of q.gates){
       const {hub,star}=arches[g.n],gap=g.s-q.s;
       const m=q.marks[g.n],age=m?q.time-m.time:0;
       // The seam has no visible side switch. In the pullback the
       // distant arches grow back out of the paper behind the flyer.
       const distanceFade=ss(-39,-17,gap)*(1-ss(423,605,gap));
       const scale=lerp(distanceFade,1,ss(.082,.675,map));
       hub.visible=scale>.003;
       if(!hub.visible)continue;
       const post=m?ss(0,.29,age)*(1-map):0;
       const starFade=lerp(ss(1,17,gap),1,map);
       star.visible=starFade>.01;
       star.scale.setScalar(starFade);
       star.rotation.z=.072*Math.cos(t*2.76+g.j);
       const pulse=!CALM?.019*Math.cos(t*4.13):0;
       const radius=g.r*lerp(1,1.76,post)*scale;
       lockFrame(hub,g.s,g.x,g.h,stage.u.fClose.value);
       hub.scale.setScalar(radius);
       const colour=g.n<6?0xffb832:g.n>=6&&q.marks[g.j]?.value?0xffc446:0x64fffb;
       if(gap<0&&!m?.value)continue;
       hub.updateMatrixWorld(true);
       const fade=(m?1-post:1)*scale;
       for(let i=0;i<18;i++){
          const phase=TAU*i/18+t*.388;
          dot.set(Math.cos(phase),Math.sin(phase),.066).applyMatrix4(hub.matrixWorld);
          aura.dot(dot.x,dot.y,dot.z,(.89+pulse)*g.r,colour,.64*fade);
       }
       dot.setFromMatrixPosition(hub.matrixWorld);
       aura.dot(dot.x,dot.y,dot.z,1.06*g.r,colour,.245*fade*starFade);
    }
    aura.finish();
 }
 return {update,arches};
}
