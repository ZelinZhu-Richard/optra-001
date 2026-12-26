/* An updraught is only offered after losing height in a fight. Keep
   a recent footing in the actual level. Aim back over that lip rather
   than firing the glider vertically alongside an unclimbable wall. */
function crewPortLifeline(q){
 const c=q.port,h=crewLead(q),deck=q.field.solids[h.deck];
 if(c.threat&&h.ground&&!h.swim&&deck?.static&&!h.stun&&h.y>q.field.sea+4.11){
    if(!c.bank||q.t-c.bank.at>8){
       c.inner=c.bank&&crewGap(h,c.bank)<5.11&&Math.abs(h.y-c.bank.y)<.94?c.bank:null;
       c.bank={x:h.x,y:h.y,z:h.z,at:q.t};
    }
 }
 const b=c.inner||c.bank;
 if(!b||h.ground||h.climb||h.travel||h.glide||h.hp<=0||c.dialog||c.reward||
    q.t-b.at>426||h.y>b.y-1.636||h.y<b.y-34.416||q.t<(c.safeAt||0)||crewGap(b,h)>18)return false;
 c.focus={kind:'lifeline',label:'Catch the updraft'};
 if(!crewConsume(q,CREW_KEY.use)&&q.level!==0)return true;
 c.focus=null;
 c.safeAt=q.t+665;
 const delta=b.y-h.y,rise=clamp(Math.sqrt(2*17.43*(delta+6.18)),17.882,42.953);
 h.action=null;h.aim=false;h.stun=0;h.kx=h.kz=h.vx=h.vz=0;
 h.vy=rise;h.swim=h.ground=h.glide=false;h.safety=Math.max(99,h.safety);
 h.travel={kind:1,age:0,max:Math.ceil((rise*.79)/14.97*120),yaw:crewYaw(h,b),back:b,
    start:{x:h.x,y:h.y,z:h.z},trail:[],turn:0};
 h.flight=h.leap=0;
 q.vigor=Math.max(56,q.vigor);q.rest=0;
 crewClear(q);crewEvent(q,'catch',h,{slot:h.slot});return true;
}
