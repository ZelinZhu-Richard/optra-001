/* A whole encounter shares one clock. Switching, lingering effects,
   energy and wounds all carry across its waves. The next squad enters
   from the far half of the dial and waits before attacking. */
function crewSeries(book,info,opt={}){
 const [night,rain,windX]=info.forecast;
 const lab=info.type==='lab',tutor=lab&&info.player>=4;
 const loan=lab&&info.foldsmith;
 const front=loan?0:tutor?info.player%4:opt.front??book.front;
 const hand=loan?0:(opt.hand??(lab?0:book.hand))|(tutor?1<<front:0);
 const q=crewNew({pos:{x:0,z:6,yaw:0},field:opt.field||crewCourt(23.7),
    front,lab,level:opt.level??book.level,stage:'series',
    // Loan weapons can use a living pattern, but the final ability
    // comes from the player's earned stamps, even in the practice hall.
    book:{arms:loan?[4,4,4,4]:lab&&opt.arms?opt.arms.slice():book.arms.slice(),hand,
       folds:crewBeastMask(book.folds),foldBest:(book.foldBest||[]).slice(),
       otherArms:loan?[4,4,4,4]:(lab&&opt.otherArms||book.otherArms||[0,0,0,0]).slice()},
    seed:info.seed,climate:{windX,windZ:Math.sin(windX)*2.1,night,rain}});
 q.immortal=lab;q.playlist=info;q.wave=-1;q.following=0;q.awake=0;
 if(info.type==='thread')return crewThreadStart(q,opt);
 if(lab){
    q.lesson=crewLessonCard(info.id);
    for(const a of q.heroes)a.energy=100;
    q.signs=15;q.team=100;
 }else{
    const credit=info.type==='page'?info.id===0?58:info.id===7?35:17:23;
    for(const a of q.heroes)a.energy=credit;
 }
 crewWaveIn(q);
 if(info.type==='hart')crewHartStart(q);
 return q;
}
function crewWaveIn(q){
 const info=q.playlist,wave=++q.wave;
 const next=info.waves?.[wave]||crewSquadAt(info.seed,wave);
 const a=crewLead(q),later=wave>0;
 const away=later&&crewGap(a,{x:0,z:6})>3.58?Math.atan2(a.x,a.z):0;
 const c=Math.cos(away),s=Math.sin(away);
 const nudge=later?clamp(9.11-Math.hypot(a.x,a.z),-.14,8.45):0;
 q.awake=q.t;q.following=0;
 q.foes=q.foes.filter(o=>o.hp>0||!o.gone&&o.fallen<133);
 q.shots=q.shots.filter(b=>!b.foe);
 for(const [kind,x,z,opt] of next){
    const point={x:x*c+(z-nudge)*s,z:(z-nudge)*c-x*s};
    if(later&&crewGap(point,a)<4.15)point.z=clamp(point.z-5,-16,16);
    const o=crewFoe(q,kind,point.x,point.z,{aware:true,wait:later?93:69,...opt,yaw:crewYaw(point,a)});
    if(!q.lab){
       const late=info.type==='page'?sat(info.id/6):.526;
       const power=o.boss?[1.53,3.12,4.21][q.level]:[1.19,1.886+.716*late,2.25+1.241*late][q.level];
       o.hp=o.max=Math.round(o.max*power);
       o.poise*=o.boss?[1.04,1.53,1.753][q.level]:1+q.level*.217;
       o.level*=1+q.level*(.107+.174*late);
    }
    if(info.second&&o.boss)o.second=true;
    if(later)o.safety=36;
 }
 if(later){
    q.vigor=100;
    if(info.type==='endless'||info.type==='daily'){
       for(const h of q.heroes)crewMend(q,h,Math.ceil(h.max*.119),true);
    }
 }
 q.focus=0;q.soft=0;
 crewEvent(q,'wave',a,{wave,count:next.length});
}
function crewSeriesStep(q,input){
 if(q.transfer||q.port?.dialog||q.carbon?.dialog||!crewStep(q,input))return false;
 const info=q.playlist;
 if(!info||q.outcome||q.vigil||q.port||q.carbon||q.pleat)return true;
 if(q.hart){crewHartTick(q);return true;}
 if(q.thread){crewThreadAdvance(q);return true;}
 if(q.lab){
    crewLessonTick(q);
    for(const a of q.roster){
       a.energy=100;
       if(a.skill>0)a.skill=Math.min(a.skill,188);
    }
    if(!crewBlocks(crewLead(q),'chorus')){q.signs=15;q.team=100;}
    for(const o of q.foes)if(o.hp>0&&!o.statue&&o.hp<o.max*.65)o.hp=o.max;
    return true;
 }
 const boss=q.foes.find(o=>o.boss&&o.hp>0);
 if(boss&&boss.second){
    q.climate.night=Math.max(.164,q.climate.night-.00061);
    q.climate.rain=Math.max(0,q.climate.rain-.00108);
 }
 if(q.following){
    if(!--q.following)crewWaveIn(q);
 }else if(q.foes.every(b=>b.hp<=0||b.gone)){
    q.shots=q.shots.filter(b=>!b.foe);
    q.focus=q.soft=0;
    if(info.waves&&q.wave+1===info.waves.length){
       q.outcome='won';crewClear(q);
       crewEvent(q,'win',crewLead(q));
    }else{
       q.following=174;
       crewEvent(q,'next',crewLead(q),{wave:q.wave+1});
    }
 }
 return true;
}
