/* Four vertical runs and three rest stops. The mesh, the stitched line
   and the hands read the same list of tabs, in their island order. */
function toySpire(v){
 const steps=[[-1.276,.14,1.143],[-.641,.684,1.349],[.655,1.381,1.189],[-.358,2.159,.962],[.228,2.659,.378]];
 const tabInk=[0x8aac45,0xf3ac1a,0xed424a,0x1cbeac];
 toyPart(v,v.floor,s=>{
    toyReef(s,-1.1,.141,.691,.98,0xca9222);
    // An offshore stack built from successive weathered strata.
    s.reset();
    for(let j=0;j<17;j++){
       const x=.154*Math.cos(1.6*j)+.1,h=.043+j*.151,r=1.553-.0482*j;
       s.at(x,0,-.352,.13*Math.sin(j*.927));
       s.lathe([[h,r,r*.971],[h+.037,r+.031,r*.972],[h+.152,r-.034,r*.961],[h+.175,r-.053,r*.96]],9,
          (i,k)=>k===1?[0x734139,0x966345,0x924c2f][j%3]:[0x143451,0x306070,0x5d514d,0x9a6743,0xb17541][i%5],.217);
    }
    s.at(.131,2.452,-.307);
    s.lathe([[0,.873,.812],[.112,.808,.772],[.199,.727,.713]],9,0xfbb834);
    s.reset();
    for(let i=1;i<4;i++){
       const [x,y,z]=steps[i];s.at(x,y-.039,z-.236);
       s.box(0,0,-.106,.762,.081,1.201,0x732632,tabInk[i]);
       s.gilt(.418).box(0,0,.473,.702,.045,.067,toyFoil);
       s.gilt(.166).box(0,-.133,.465,.501,.286,.052,tabInk[i]);
       s.gilt(.811).box(0,-.077,.494,.392,.029,.017,toyFoil);
       s.box(0,-.162,.494,.184,.028,.021,toyCream);
    }
    s.reset();
    for(let i=0;i<4;i++){
       const [x,y,z]=steps[i],[a,b,c]=steps[i+1];
       for(let j=0;j<7;j++){
          const u=j/7;
          s.at(lerp(x,a,u),lerp(y,b,u),lerp(z,c,u)-.066,0,0,-Math.atan2(a-x,b-y));
          for(let d of [-1,1])s.rod([.085*d,0,0],[.085*d,.076,0],.022,.018,toyFoil);
          s.gilt(.887).box(0,.013,.012,.161,.031,.039,toyGold);
       }
    }
    // Moored marker buoys and two little boats.
    for(let d of [-1,1]){
       s.at(d*1.948,.044,.37*d,-.33);
       s.gilt(.091).lathe([[0,.329,.17],[.187,.456,.212],[.22,.462,.209]],7,toyRed);
       s.gilt(.613).rod([0,.22,0],[0,.964,0],.024,.016,toyGold);
       s.tri([.024,.917,0],[.356,.339,.077],[.024,.324,.166],toyCream);
       s.tri([-.324,.324,0],[-.031,.763,.167],[-.03,.291,.033],toyFoil);
    }
 });
 v.shade.visible=false;
 v.tuck.root.scale.setScalar(.678);
 return t=>{
    const at=clamp((t-.36)/1.819,0,3.978),i=Math.floor(at),f=at-i;
    const move=ss(.101,.836,f);
    const a=steps[i],b=steps[i+1];
    const x=lerp(a[0],b[0],move),y=lerp(a[1],b[1],move),z=lerp(a[2],b[2],move)+.336*Math.sin(move*Math.PI);
    const up=ss(.026,.167,f)*ss(.91,.712,f),finish=ss(7.141,8.028,t);
    toyAct(v.tuck,t,x,y+.019,z+.046,{angle:Math.PI-.445*Math.sign(b[0]-a[0])*(1-finish)-2.619*finish,
       climb:up,look:.308,lean:-.057,reach:finish*.632});
    if(i<3){
       const w=.713+.221*Math.cos(t*8.73);
       v.shine.dot(b[0],b[1]+.044,b[2]+.161,.893,toyGold,.834*w);
       v.lines.star(b[0],b[1]+.032,b[2]+.256,.037*w,.416*w,toyCream,.91,t*2.041);
    }
    toyFind(v,t,.571,2.946,.056,7.486,.739);
 };
}

// The missing wall on the Old Post gives a clean section through the
// chimney. Let the folded awning open before the flame takes hold.
function toyLoft(v){
 const x=.327;
 toyPart(v,v.floor,s=>{
    s.box(x,1.503,-.744,1.947,2.976,.099,0x271e39);
    for(let d of [-1,1]){
       s.reset();const xx=x+.923*d;
       s.box(xx,1.461,-.178,.221,2.891,1.132,0x1e5262,0xe48a3c);
       for(let j=0;j<13;j++){
          s.box(xx, .093+.222*j,.394+(j%2)*.041,.222,.183,.073,j%2?0x9b2826:0xc33414);
       }
       s.gilt(.572).box(xx,2.909,-.146,.339,.143,1.231,toyGold);
       s.box(xx,2.742,.052,.295,.062,.827,toyFoil);
       const front=x+1.491*d;
       s.gilt(0).box(front,.693,-.406,.971,1.317,1.446,0xecac66);
       s.box(front,.631,.342,.813,1.244,.126,0x5a2b34);
       s.box(front,.793,.412,.523,.613,.039,0xffad27);
       s.gilt(.319).box(front,.794,.445,.071,.67,.031,0x9c3d2e);
       s.box(front,.786,.445,.594,.06,.031,0x95221b);
       s.box(front,.408,.433,.697,.061,.133,toyGold);
       s.gilt(.052).at(front,1.518,-.116,0,0,-d*.417);
       s.box(0,0,0,1.279,.132,1.621,0xb82218);
       for(let j=0;j<9;j++)s.box(-.612+.151*j,.078,0,.077,.081,1.616,0xe64219);
       s.gilt(.527).box(0,.012,.814,1.335,.133,.074,toyFoil);
    }
    s.reset();
    s.box(x+.46,2.269,-.332,.883,.089,.778,0xcb8c41,toyCream);
    s.box(x+.457,2.197,.078,.901,.082,.101,0xca1f11);
    s.box(x,.104,.661,1.611,.134,1.442,0x763425);
    for(let j=0;j<9;j++)s.box(x+.148*(j-4),.183,.542,.081,.057,.814,0x2c2837);
 });
 const awning=toyPart(v,v.floor,s=>{
    for(let j=0;j<11;j++)s.box(-.992+j*.198,-.036,.606,.192,.096,1.211,j%2?0xf34a1d:0xbd2216);
    s.gilt(.67).box(0,-.056,1.211,2.228,.119,.067,toyFoil);
    s.gilt(.316);toyDisk(s,0,-.077,1.294,.207,.044,toyRed,10);
    s.at(0,-.076,1.325,0,Math.PI*.5);
    stampWax(s,'Moon',.183,0,toyFoil);
 },x,1.317,.442);
 const wing=toyPart(v,v.floor,s=>{
    for(let j=0;j<10;j++){
       const p=k=>[-.876+.175*k,.224-.0122*(k-5)**2,.247-.049*(k%2)];
       const q=k=>[p(k)[0],p(k)[1],-.279];
       s.quad(p(j),p(j+1),q(j+1),q(j),j%2?toyCream:0xffcc7a);
       s.rod(p(j),p(j+1),.023,.023,toyRed,4);
    }
    for(let d of [-1,1])for(let k of [-1,1])s.rod([.111*d,-.292,.135*k],[.716*d,-.014,.202*k],.013,.013,toyCream);
 });
 v.tuck.root.scale.setScalar(.625);v.shade.visible=false;
 return t=>{
    const inDoor=ss(.249,1.981,t),lit=ss(2.11,2.633,t);
    const rise=ss(3.196,6.163,t),land=ss(5.38,6.495,t);
    const spread=ss(3.628,4.113,t)*ss(6.156,5.664,t),walk=ss(6.643,7.663,t);
    const px=x-.239-(1-inDoor)*1.737+.334*land+.557*walk;
    const y=.063+.172*inDoor+2.276*rise-.181*land,z=1.131-inDoor*.328-.609*rise-.265*land;
    awning.rotation.x=-.276+ss(.614,1.817,t)*1.862;
    toyAct(v.tuck,t,px,y,z,{reach:spread*1.83,both:true,angle:1.198-.894*rise+.543*walk,
       walk:ss(.162,.526,t)*ss(2.051,1.726,t)+.614*Math.sin(Math.PI*walk),
       look:.366*lit,curl:.281*Math.sin(land*Math.PI)});
    wing.position.set(px,y+.774,z);
    wing.visible=spread>.01;wing.scale.setScalar(spread);
    wing.rotation.set(0,.019,-.136*Math.sin(3.441*t));
    v.spot.position.set(x,.513,.638);v.spot.intensity=lit*2.721;
    v.shine.dot(x,.218,.556,4.768,0xff8935,lit*.816);
    for(let j=0;j<39;j++){
       const u=(t*.47+j*.199)%1,angle=t*3+j*2.398;
       const h=.263+2.536*u,r=.497+.089*Math.sin(angle*3),a=x+r*Math.cos(angle),b=.491+r*Math.sin(angle);
       const f=Math.sin(u*Math.PI)*lit;
       v.shine.dot(a,h,b,.476*f,toyGold,f);
       v.lines.line(a,h,b,a+.049,h+.125,b,.018,.009,toyGold,f);
    }
    toyFind(v,t,x+.567,2.64,.121,7.422,.736);
 };
}
