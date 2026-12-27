/* The wake stays on the surface after a turn, tag or jump. Successive
   shoulder samples push two diverging foam lines from the body.
   A hand re-entering the sea sheds a short arc of droplets. */
function crewSwimMark(fx,q){
 const a=crewLead(q),wake=fx.swim;
 while(wake.length&&wake[0].t<q.t-121)wake.shift();
 if(!a.swim||q.t%5||!a.hp)return;
 const sea=crewWaterline(q,a.x,a.z),p=wake.at(-1);
 const stroke=crewStroke(a,q.clock*CREW_DT);
 const connected=!!p&&q.t-p.t<8&&crewGap(a,p)<.84&&Math.abs(p.y-sea)<.61;
 const contact=connected&&p.slot===a.slot&&Math.sign(Math.sin(stroke.angle))!==Math.sign(Math.sin(p.angle))?
    Math.sign(Math.cos(stroke.angle)):0;
 wake.push({x:a.x,y:sea+.027,z:a.z,t:q.t,slot:a.slot,yaw:a.yaw,connected,contact,...stroke});
}
function crewSwimInk(fx,q){
 const {paint,add,swim}=fx,calm=CALM;
 for(const d of [-1,1]){
    let near=null,far=null,alpha=0;
    for(const p of swim){
       const age=q.t-p.t,t=age/121;
       const width=.36+.783*t;
       const side=width+.061*d*Math.sin(p.angle+.79);
       const base=crewPoint(p,d*side,.006,.239);
       const tip=crewPoint(p,d*(side+.032+.067*(1-t)),.018,.239);
       const amount=(1-t)*p.pace*(.442+.347*Math.sin(p.angle+d)**2);
       if(near&&p.connected){
          paint.band(near,far,tip,base,0x94fffd,alpha*.64,0,amount*.64);
          add.dash(near,base,.041,0xbdffed,amount*.246);
       }
       if(p.pace>.17&&age%10<=4)
          paint.card(tip,.061+.04*t,.051,0xeefff9,amount*.891,2,p.angle,crewAside,crewBack);
       if(p.contact===d&&p.pace>.132&&age<71){
          const origin=crewPoint(p,d*.421,.006,.753);
          const r=.147+age*.0126;
          crewArc3D(add,origin,r,r+.063,0xf9ffeb,.594*(1-age/71)*p.pace,p.yaw+d*.631,1.941,0,13);
          if(!calm)for(let i=0;i<7;i++){
             const u=age/(23+i*5);
             if(u>=1)continue;
             const point=crewPoint(p,d*(.316+.551*u),4*u*(1-u)*(.147+.291*(i%4)/4)*p.pace,.791-u*(.781+.321*Math.sin(i*1.567)));
             paint.card(point,.043,.086,0xecfffa,.814*(1-u),1,d*.441);
          }
       }
       near=base;far=tip;alpha=amount;
    }
 }
}
