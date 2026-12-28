/* Drive a real flight with ordinary hand samples. No script shortcuts,
   forced damage, invincibility or state edits past the setup screen. */
import {crewBoot} from './crew-core.mjs';
import {boot} from './core.mjs';

export function flight({C=crewBoot(),home=false,level=1,front=0,hand=0,record=true,opts={},kit=null}={}){
 const W=boot('2026-12-27',C),paper=W.quirePaper(false,true),K=C.CREW_KEY;
 const b=C.crewReadRecord({level,front,hand}),p=W.readCarbonLedger({visited:true,lead:b.front});
 if(kit){b.arms=kit.slice(0,4);b.otherArms=kit.slice(4,8);b.pleat.wing=kit[8]||0;}
 const q=C.crewCarbonBegin(paper,b,p,{x:0,y:paper.bed(0,187),z:187,yaw:0},{quiet:true});
 const w=C.crewAlbaBegin(q,{arrive:true,home,...opts}),o=w.keeper;
 if(record&&!C.crewWatchRecord(q))throw Error('could not record');
 let evaded=-1,last=-170;
 const pilot=(source=q)=>{
    const q=source,w=q.alba,o=w.keeper;
    const a=C.crewLead(q),t=q.t;
    if(w.mode==='lift')return {tap:w.moment===36?K.cut:0};
    if(w.mode!=='duel')return {};
    const p=o.plan,g=C.crewGap(a,o),left=p?.wind-p?.age;
    const range=C.crewRanged(a)&&!o.iro.cover?7.8:1.81;
    const key={y:g>range?1:0,yaw:C.crewYaw(a,o),held:g<range+1.71?K.cut:0};
    if(q.halt)return key;
    if(p?.key==='stone'&&left<11&&left>-11&&a.ground)key.tap=K.jump;
    else if(p&&left>=1&&left<=13&&t>=evaded&&!a.evade){
       key.tap=K.evade;evaded=t+54;
    }else if(q.real%7===0){
       if(q.team>=100&&q.signs===15&&!q.sealWait)key.tap=K.chorus;
       else if(a.energy>=100&&!a.burstWait&&g<5.6)key.tap=K.burst;
       else if(!a.skill&&g<7)key.tap=K.skill;
       else if(t>last+145&&!q.tagCool&&a.skill&&q.assist){
          key.tap=q.stats.switches%4===3?K.handoff:K.next;last=t;
       }
    }
    return key;
 };
 function run({skip=false,idle=false,check}={}){
    while(!['won','retry'].includes(w.mode)&&q.real<60000){
       if(check)check(q);
       if(skip&&w.mode!=='duel'&&w.mode!=='lift')w.skip=true;
       C.crewSeriesStep(q,idle?{}:pilot());
    }
    if(check)check(q);
    return q;
 }
 return {C,q,w,o,pilot,run};
}
