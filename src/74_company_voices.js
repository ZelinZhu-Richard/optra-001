/* Lighter than foil. The song can still be read against a bright
   reflection on the sea, even with the bloom pass turned off. */
function crewSongHalo(fx,g,q,t,eye){
 const {paint,add}=fx,p=q.pod,a=crewLead(q);
 const distance=crewAirDistance(g,a);
 if(distance>326)return;
 const focus=g===p.call||g===p.aim;
 const late=p.reply&&p.reply.i===g.i?q.t-p.reply.at:1e6;
 const fresh=late<142;
 const answer=!!(p.notes&1<<g.i);
 const gold=!!(p.gold&1<<g.i);
 const voice=CREW_SOUND_VOICES[g.family],light=gold?0xffc030:voice.light;
 const col=gold?0xff8d18:voice.color;
 const alpha=ss(326,207,distance)*(focus?1:.591)*(fresh?1:answer?.611:.921);
 const go=fresh?ss(0,142,late):0;
 const r=8.64+9.071*go;
 const dir=crewVec(g),right=crewV(0,0,1);
 const before=g.i?CREW_SOUND_NOTES[g.i-1]:p.gates[0];
 const after=g.i===8?p.gates[1]:CREW_SOUND_NOTES[g.i+1];
 const axis=crewVec(after).sub(crewVec(before)).normalize();
 right.crossVectors(axis,crewUp).normalize();
 const up=crewV().crossVectors(right,axis);
 const point=(u,k,h=0)=>dir.clone().addScaledVector(right,k*Math.sin(u)).addScaledVector(up,k*Math.cos(u)).addScaledVector(axis,h);
 const strong=focus||fresh,dim=answer&&!fresh;
 const N=strong?48:24;
 let prev=point(0,r);
 for(let j=1;j<=N;j++){
    const angle=j*TAU/N,tip=point(angle,r);
    if(!dim||j%3){
       paint.dash(prev,tip,strong?.471:.313,crewEdge,alpha*.81,alpha*.81,0);
       paint.dash(prev,tip,strong?.312:.191,col,alpha,alpha,0);
       add.dash(prev,tip,strong?.691:.431,light,alpha*.361);
    }
    if(strong){
       const u=angle+.542*t;
       const len=.217+.761*Math.abs(Math.sin(u*(g.family+2)+3*t));
       const edge=point(u,r+len*.931+1.1);
       paint.dash(point(u,r+1.03),edge,.177,0xffe7a8,alpha*.84);
       if(!(j%6)){
          const shine=alpha*ss(2,14,edge.distanceTo(eye));
          paint.card(edge,.819,1.694,light,shine,1,-u,right,up);
          add.card(edge,3.417,3.417,light,shine*.58);
       }
    }
    prev=tip;
 }
 const see=ss(8,37,distance)*alpha*ss(4,15,dir.distanceTo(eye));
 const midpoint=point(0,r+3.751,.14);
 add.card(midpoint,10,10,light,.451*alpha*ss(3,19,midpoint.distanceTo(eye)));
 paint.card(midpoint,4.624,5.56,crewEdge,alpha,1);
 paint.card(midpoint,4.062,4.976,light,alpha,1);
 for(let i=0;i<3;i++){
    const k=g.family*3+i;
    const glow=!!(p.notes>>k&1);
    const o=point((i-1)*.235,r+4.285);
    paint.card(o,1.481,1.827,glow?0xffca56:i===g.i%3?col:crewEdge,alpha,1);
 }
 if(see>.005){
    add.card(dir,9.411,9.411,light,see*.254);
    paint.card(dir,.61,1.289,crewFoil,see*.865,1);
 }
 if(!fresh)return;
 for(let j=0;j<(fx.level?49:21);j++){
    const h=hash2(j,601),u=2.399978*j+.34*go;
    const o=point(u,8.64+h*1.47+go*(6+21*h),go*(hash2(j,432)-.5)*18);
    // Keep the centre free for the plane as it crosses the circle.
    const fade=alpha*(1-go)*ss(3,20,o.distanceTo(eye));
    paint.card(o,.331,.691,j%3?light:0xfffbe5,fade,0,u+4.752*go);
    add.card(o,1.842,1.842,light,fade*.597);
 }
}
function crewSongLights(fx,v,q){
 const {paint,add}=fx,p=q.pod,a=crewLead(q),time=q.t*CREW_DT;
 for(const g of CREW_SOUND_NOTES)crewSongHalo(fx,g,q,time,v.cam.position);
 // Each singer and its reflection leave a different line of ink.
 for(const o of p.rays){
    const r=v.soundSea.rays[o.i];
    if(!r?.mesh.visible)continue;
    const k=ss(345,138,crewAirDistance(a,o))*o.fade;
    if(k<.002)continue;
    const light=CREW_RAY_INK[o.i][4],size=o.size;
    const companion=!!(p.friends>>o.i&1);
    const halo=companion?.656:.296;
    const far=crewV(o.x,v.sea+.261,o.z);
    if(o.y<99){
       const tilt=crewV(Math.cos(o.yaw),0,-Math.sin(o.yaw));
       const hp=crewV(Math.sin(o.yaw),0,Math.cos(o.yaw));
       const visible=ss(99,37,o.y)*k;
       paint.card(far,38*size,18*size,0x11213d,visible*.34,7,0,tilt,hp);
       paint.card(far,19*size,25*size,0x11213d,visible*.58,7,0,tilt,hp);
    }
    for(const side of [-1,0,1]){
       const pin=side?crewRayPin(r,'fin'+side+'.12',[side*21.24,1.74,3.884]):crewRayPin(r,'tail14',[0,.281,29.71]);
       const scale=size*(1+.323*o.pulse);
       add.card(pin,6*scale,6*scale,light,k*(halo+o.pulse*.551));
       paint.card(pin,.976*scale,1.576*scale,crewFoil,k*.967,1);
       if(!companion&&side)continue;
       const n=fx.level>0?20:11;
       const line=crewSilkLine(fx);line.put(pin,scale,k);
       const course=crewV(Math.sin(o.yaw),-Math.sin(o.pitch),Math.cos(o.yaw));
       const across=crewV(Math.cos(o.yaw),0,-Math.sin(o.yaw));
       for(let i=1;i<=n;i++){
          const u=i/n;
          const rise=u*6.537;
          const h=rise*Math.cos(3.117*time-u*7+side*2.99);
          const pt=pin.clone().addScaledVector(course,scale*u*(side?26:37)).addScaledVector(across,h*scale*.382);
          pt.y+=rise*scale*Math.sin(time*2.116-u*6.71+o.i);
          const weight=(1-u)*k;
          line.put(pt,scale*(1-.273*u),weight);
          if(i%3===1)add.card(pt,1.732,1.732,light,weight*.891);
       }
       line.draw(paint,light,.154,.756,0);
       line.draw(add,light,.631,.326);
    }
 }
 for(const b of q.field.rocks){
    if(b.kind!=='light')continue;
    const d=Math.hypot(b.x-a.x,b.z-a.z);
    const alpha=ss(435,68,d);
    if(alpha<.02)continue;
    const lamp=crewV(b.x,b.y+26.726,b.z);
    add.card(lamp,24,24,0xffc453,alpha*.54);
    const dir=.436*time+b.id*2.473,extent=123;
    const lead=lamp.clone().add(crewV(extent*Math.sin(dir),-3.643,extent*Math.cos(dir)));
    add.dash(lamp,lead,2.114,0xffe2a1,alpha*.238,0,4,7.827);
 }
}
