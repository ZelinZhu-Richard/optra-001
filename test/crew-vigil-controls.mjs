/* Controller for the test tower. Read distance, visible tells and
   cooldowns. Issue ordinary moves, with no edits to the fight. */
export function plan(C,q,limit=true){
 const h=C.crewLead(q),K=C.CREW_KEY;
 const o=q.foes.filter(o=>o.hp>0&&!o.gone).sort((l,r)=>C.crewGap(h,l)-C.crewGap(h,r))[0];
 if(!o)return {};
 const range=C.crewGap(h,o)-o.r;
 const yaw=C.crewYaw(h,o);
 const m=q.vigil,t=C.crewVigilTime(q),a=h.action;
 const cmd={y:range>1.55?1:0,yaw,held:K.cut};
 if(a?.key==='draw'){cmd.held=a.age<59?K.heavy:0;return cmd;}
 const prep=t<96&&h.role===8&&q.vigor>20;
 if(prep){
    cmd.y=0;cmd.held=0;
    if(t<24)cmd.tap=K.heavy;
    return cmd;
 }
 const atRisk=o.phase==='wind'&&o.plan?.wind-o.plan?.age<18&&o.plan?.wind>o.plan?.age;
 if(atRisk&&q.vigor>25&&!C.crewBusy(h))return {...cmd,tap:h.role===8?K.heavy:K.evade};
 if(C.crewBusy(h))return cmd;
 if(range<6){
    if(!h.skill)cmd.tap=K.skill;
    else if(h.energy>=100&&!h.burstWait)cmd.tap=K.burst;
    else if(h.rain===3&&q.vigor>30)cmd.tap=K.heavy;
    else if(!q.tagCool&&(!limit||h.hp<h.max*.21)){
       const idx=[1,2,3,0][q.front],to=q.heroes[idx];
       if(to.hp>0)cmd.tap=idx===0?K.keeper:C.CREW_TAGS[idx];
    }
 }
 return cmd;
}
