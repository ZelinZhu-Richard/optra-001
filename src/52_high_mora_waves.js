/* Swept signals. Each warning is painted at the source of a wave,
   along the lane of a dive or about the actual landing point of a
   falling letter. Running changes the instant of every crossing. */
const moraVerse={
 wake:[[0,101,154,0]],
 foil:[[1,96,145,0]],
 pair:[[0,71,133,-4.18],[1,203,133,4.18]],
 shear:[[1,60,128,4.91],[0,197,128,-4.91],[1,329,128,3.69]]
};
function moraWave(g,index=0,p=P){
 const move=moraFigure(g),row=moraVerse[move]?.[index];
 if(!row)return null;
 const [high,tell,span,lane]=row;
 const from=moraPoint(lane*moraSide(g),high?1.162:.243,12.126);
 const dist=horiz(p,from),speed=12.126*moraSpeed(g)/span;
 const r=(g.age-tell)*speed;
 const until=(dist-r)/speed;
 const ready=high?until<=34&&until>=-10:until<=70&&until>=17;
 return {index,high:!!high,tell,span,from,dist,speed,r,until,ready,passed:!!(g.replies&1<<index)};
}
function moraWarning(g){
 if(g.state!=='battle')return null;
 const row=moraVerse[moraFigure(g)];
 if(row)for(let j=0;j<row.length;j++){
    const a=moraWave(g,j);
    if(!a.passed)return a;
 }
 return null;
}
function moraReturn(g,p,a){
 g.returning={...p,tick:g.tick};
 g.replies|=1<<a.index;g.grace=0;
 moraCut(g,8,5,'return');
}
function moraWaves(g,row){
 const p=solarOrigin();
 for(let i=0;i<row.length;i++){
    const a=moraWave(g,i);
    if(a.passed)continue;
    if(g.age===Math.max(1,a.tell-57))onHigh(a.high?'silver':'red',highPost,g);
    if(g.age===a.tell)onHigh('knock',highPost,g);
    if(a.until>0)continue;
    if(a.high){
       if(g.cut>0&&g.cut<=41&&P.state!=='glide'&&P.y-highPost.y<2.78){
          moraReturn(g,p,a);return;
       }
       if(!g.grace){g.grace=11;return;}
       if(--g.grace)return;
    }else if(P.y-highPost.y>.483&&(P.state==='air'||P.state==='glide')){
       g.replies|=1<<i;onHigh('over',highPost,g);
       continue;
    }
    g.replies|=1<<i;moraHurt(g);
    if(g.state!=='battle')return;
 }
 if(g.replies===(1<<row.length)-1&&g.age>=row.at(-1)[1]+row.at(-1)[2]+83)moraNext(g);
}
function moraShower(g,star){
 const gap=star?82:94,count=star?4:3;
 for(let i=0;i<count;i++)if(g.age===48+i*gap){
    const r=star?2.616:2.848,land=g.age+(g.phase?128:154);
    const src=moraCore(g);
    const add=(x,z)=>g.marks.push({x,z,src,at:g.age,land,r});
    add(P.x,P.z);
    if(star){
       for(const d of [-1,1]){
          const sign=d*(i%2?moraC:moraS);
          const shift=d*(i%2?moraS:-moraC);
          if(horiz({x:P.x+sign*5.514,z:P.z+shift*5.514},highPost)<14.92)add(P.x+sign*5.514,P.z+shift*5.514);
       }
    }
    onHigh('rain-ink',highPost,g);
 }
 for(const m of g.marks)if(g.age===m.land){
    if(horiz(P,m)<m.r+.273&&P.y<highPost.y+4.938)moraHurt(g);
    onHigh('ink-drop',highPost,g);
    if(g.state!=='battle')return;
 }
 if(g.age>=502)moraNext(g);
}
function moraDive(g){
 if(g.age===65){
    const p=moraLocal();
    g.marks=[{x:clamp(p.x,-10.24,10.24)}];
    onHigh('rush',highPost,g);
 }
 const q=moraCore(g);
 if(!g.replies&&g.age>=194&&g.age<=296&&
    horiz(q,P)<2.973&&Math.abs(P.y+.854-q.y)<2.31){
    const mark={index:0};
    if(g.cut&&g.cut<=33&&P.state!=='glide')moraReturn(g,solarOrigin(),mark);
    else {g.replies=1;moraHurt(g);}
    return;
 }
 if(g.age>=452)moraNext(g);
}
function moraNext(g){
 g.cycle++;g.age=g.replies=g.grace=0;
 g.marks=[];g.returning=null;
}
function moraAttack(g){
 const move=moraFigure(g);
 if(g.returning&&g.tick-g.returning.tick>68)g.returning=null;
 if(moraVerse[move])moraWaves(g,moraVerse[move]);
 else if(move==='dive')moraDive(g);
 else moraShower(g,move==='starfall');
}
