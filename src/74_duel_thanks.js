/* One reverse across the falling seal. The two shots share its
   angular size, spin and location in the frame. The last stamp lands
   on the travelling quill, not a copy drawn over the letterbox. */
const giftCut=.524;
function courtThanksLens(d,u){
 const {b,index:i}=d,slim=ss(1.22,.431,camera.aspect);
 if(u<giftCut){
    const open=ss(0,.557,u),spin=b.yaw-Math.PI-.417+.763*open;
    const depth=[8.839,9.913,10.146][i]+open*3.724+4.938*slim;
    const high=guardians[i].body.position.y;
    courtEye.set(b.x+Math.sin(spin)*depth,1.633+open*1.76,b.z+Math.cos(spin)*depth);
    courtLook.set(b.x,high+[.61,.402,.215][i],b.z);
    courtFraming(-.181*(1-slim)*ss(.158,.511,u),.064);
    return 46.8+slim*11.316;
 }
 const meet=ss(.468,.805,u),lift=ss(.788,.996,u);
 const z=2.353-.377*meet+.321*lift+.342*slim;
 const pan=-.448+.542*meet-.341*lift;
 courtEye.set(z*Math.sin(pan),1.072+.181*lift,-z*Math.cos(pan));
 const star=i===1?meet:0;
 courtLook.set(.236-.068*lift+.036*star,1.357-.047*meet+.149*lift-.084*star,-.226);
 courtFraming(0,.076);
 const lens=39.841+11.88*slim+3.25*star;
 return 2/DEG*Math.atan(Math.tan(lens*DEG*.5)*Math.max(1,.516/camera.aspect));
}
function courtThanksPose(index,u,first){
 const land=ss(.533,.763,u),lift=ss(.786,.993,u);
 const hit=ss(.751,.791,u)*ss(.883,.791,u);
 const pending=first&&u<.784?index:-1;
 return {thanks:true,weight:1,over:true,face:1-.923*hit,land,lift,hit,pending,star:index===1?land:0,
    bound:first&&index===0&&u<.871};
}
function courtThanksPlayer(d){
 // Reverse on a clean part of the court even if the final strike was
 // underneath a rope or a lantern. Never move either recorded fighter.
 const p={...d.p,x:0,z:0,yaw:0,action:'',age:0,vx:0,vz:0,moved:0,speed:0,hurt:0,reward:0};
 return {...d,p,b:{...d.b,x:0,z:-8}};
}
function courtReceive(actor,o){
 const {blade,j,body}=actor,{land,lift,hit,star}=o;
 const q=blade.root;
 body.position.y-=.047*hit+.027*land;
 j.torso.rotation.y=.182-.303*lift;
 j.head.rotation.set(.013-.183*land+.369*lift,-.343+.278*lift,.078-.113*lift);
 q.position.set(.283+.073*land-.045*lift-.034*star,.921+.043*land-.043*hit-.071*lift+.033*star,-.331-.036*land);
 q.rotation.set(.693+.137*land-.101*lift,-1.621-.171*land+.352*lift,1.421+.213*land,'YXZ');
 if(hillClassic){
    courtPlainHand(actor,1,q.position,1);
    courtPlainHand(actor,-1,courtSecondGrip(q),1);
 }
}
function courtSealTarget(i){
 const p=quillSeat(i);p.y+=.024;
 return court.root.worldToLocal(fightingTuck.blade.root.localToWorld(p));
}

function courtSealInk(v,p,d,u){
 if(u<.682)return;
 const {lines,shine}=v;
 const q=ss(.706,.776,u)*ss(.903,.779,u);
 const spark=d.index===0?0x6bfff9:d.card.accent;
 const {x,y,z}=p;
 shine.dot(x,y,z,.576,spark,.767*q);
 lines.star(x,y,z,.026,.149,0xffffd3,q,u*11.6);
 const k=ss(.749,.931,u),r=.107+.561*k;
 const point=edgePlane(lines,x,y,z,r);
 for(let i=0;i<18;i++){
    const a=i*2.391,m=hash2(i,d.index+67)*.63+.419;
    const at=w=>point(Math.cos(a)*m*w,Math.sin(a)*m*w,.163);
    lines.line(...at(.681+.284*k),...at(1),.01*q,0,i%2?spark:0xfffbc1,.924*q);
 }
 const feather=fightingTuck.pin;
 if(d.index||!feather?.mesh.visible)return;
 const end=court.root.worldToLocal(feather.j.vane7.localToWorld(crewV(0,.058,0)));
 const move=ss(.774,.902,u);
 const strength=ss(.756,.839,u)*ss(.995,.902,u);
 const tip=p.clone().lerp(end,move);
 shine.dot(tip.x,tip.y,tip.z,.435,spark,.928*strength);
 lines.star(tip.x,tip.y,tip.z,.024,.151,0xfffbe6,strength,-u*11.9);
}
