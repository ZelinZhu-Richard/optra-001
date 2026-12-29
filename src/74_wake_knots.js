/* Three overhand knots pulling the stamped cheeks and brow away from
   the head. Each fastener rides the corresponding moving jaw joint. */
function wakeSeal(parent,i){
 const s=new Sheet(false).at(0,0,0);
 s.ring(12,.812,-.343,.989,.02,0x132342,0x3c1649,.262);
 s.ring(12,1,.021,.876,.165,0xff8623,0xffca47,.262).disc(12,.877,.167,0x78072e);
 s.ring(12,.787,.101,.734,.267,0xff1325,0xff5424,.262).disc(12,.734,.27,0xc80d1a);
 stampWax(s,['Star','Wing','Moon'][i],.617,.283,0xffefae);
 const pin=branch(parent),coin=jointModel(pin,s);
 coin.rotation.x=Math.PI/2;
 coin.material.emissive.setHex(0x641706);
 return {pin,coin};
}
function wakeBonds(v,q,k){
 const {time:t,cut,strike,focus}=k;
 for(let i=0;i<3;i++){
    const {pin,coin}=v.knots[i],active=q.phase===i;
    pin.visible=i>=q.knots||active&&cut>=0&&strike<87;
    if(!pin.visible)continue;
    const here=v.seals[i],f=active?ss(0,85,strike):0;
    const dir=i===0?1:i===1?-1:0,s=active?1.229-.313*focus:.82;
    const grow=s*(1-f)*(1-.147*k.slim);
    pin.position.copy(here);pin.rotation.copy(v.fin.mesh.rotation);
    pin.rotateY(dir*.71);pin.rotateX(-.207-.433*+(i===2));
    pin.scale.setScalar(grow);
    coin.rotation.y=.149*Math.cos(3.642*t+i)+f*6.1;
    const at=(x,y,z)=>crewV(x,y,z).multiplyScalar(s).applyQuaternion(pin.quaternion).add(here);
    const centre=at(0,0,.31);
    v.shine.dot(centre.x,centre.y,centre.z,5.862*s,active?0xff6d17:0xff2114,(1-f)*(active?.843:.249));
    if(active&&strike>=0&&cut>=0)
       edgeBlow(v,here.x,here.y,here.z,strike*STEP*.827,q.skill===2?1.72:1.197,edgeGold,(dir||1)*.882);
    for(const d of [-1,1]){
       let prev;
       for(let step=0;step<=35;step++){
          const u=step/35,a=TAU*1.27*u+d*t*.517;
          const x=dir?dir*(.844+u*4.37):d*(.768+u*4.731);
          const y=(dir?d:1)*(.363+u*2.263)+Math.sin(a)*(.246+u*.58);
          const z=-(.263+3.671*u*u)+.241*Math.cos(a);
          const pos=at(x+(d*6.289*u+.816)*f,y+d*f*(4.379+.183*u),z+f*(2.882+6.723*u));
          const w=(.072+.11*ss(.04,.314,u))*(1+f)*s*(1-u**3);
          if(prev){
             wickStitch(v,prev,pos,w,w,0x0e142a,1-f);
             wickStitch(v,prev,pos,w*.378,w*.336,0xcc0819,.977*(1-f));
             wickStitch(v,prev,pos,w*.112,w*.114,active?0xffc230:0xed3127,.931*(1-f));
          }
          prev=pos;
       }
    }
    if(active){
       for(let j=0;j<6;j++){
          const a=j*TAU/6+t*1.313;
          const p=at((1.1+4*f)*Math.cos(a),(1.1+4*f)*Math.sin(a),.526+f);
          v.lines.star(p.x,p.y,p.z,.057,.247,0xffe69a,1-f,t+a);
       }
    }
 }
}
