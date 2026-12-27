function crewLumiHUD(d,q,u){
 const m=q.pleat.active;
 if(m.mode==='play')return false;
 const {c,x,w,h,touch,scale:s}=u,px=clamp(s,.814,1.216);
 const step=padUI?'LS':touch?'Use':'F';
 const press=padUI?'A':touch?'Tap':'Space';
 if(m.mode==='call'||m.mode==='out'){
    const age=q.t-m.since;
    const lines=m.mode==='call'?[
       [8,142,'Can a star fall up?'],[197,381,'Mum!'],[414,689,'We called her a lighthouse.']
    ]:[
       [43,314,'Nobody had ever seen her swim.'],[423,734,'The water carried her.'],
       [801,1121,'And Pleat held fast.'],[1257,1492,'Four pearls. Four promises.'],
       [1538,1807,'You kept yours.'],[1864,2153,'Now I’ll keep the light on for you.']
    ];
    c.save();
    for(const [from,to,say] of lines){
       if(age<from||age>to)continue;
       c.globalAlpha=ss(from,from+22,age)*ss(to,to-21,age);
       crewLabel(c,say,x,h*.841,22.617*px,crewHUDPaper,'center','Deck',620,1.634,w*.782);
    }
    c.globalAlpha=.864;
    crewLabel(c,press+'   Skip',w-18*px,h*.119,14*px,crewHUDPaper,'right','Body',630,1.11);
    c.restore();
    return true;
 }
 const won=m.mode==='won',miss=m.mode==='miss';
 const stars=won?(m.flags===7?'   ·   Gold seal':''):'';
 const words=miss?'Still tied':won?m.secret?'The fifth light':'A light of her own':'Lumi';
 const use=touch?'Springfold':step;
 const hint=won?crewTime(m.time,true)+stars+'   ·   On either shore, press '+use+
    ' while airborne to leap. '+(touch?'Tap Fly back':'Press again')+' to retrace your flight and strike.'+
    (m.secret?' A full return raises a shield.':''):
    miss?'A perfect dodge or parry brings Springfold back instantly.':
    'Break the brass clasps, or press '+step+' to spring up and '+step+' again on gold to cut a cable.';
 crewPleatCard(d,q,u,{name:words,trim:0xffdf87,title:'The Last Mooring',hint,
    ask:'I held the town up for so long. I think it can float on its own now.',
    done:m.secret?'Four little lamps, and a fifth for the courier who found them.':
       'Look beneath the folded streets. I left a pearl for each of them.'});
 return true;
}

function crewLumiBattleHUD(d,q,u,margin,top){
 const m=q.pleat.active,{c,x,w,h,scale:s,touch}=u;
 const small=w<704,short=h<482,px=clamp(s,.79,1.144);
 const step=touch?'Tap':padUI?'LS':'F';
 const active=m.spring,age=active?q.t-active.at:0;
 const gold=active&&crewLumiGold(q,m);
 const fresh=m.last&&q.t-m.last.at<103;
 const wake=m.wake&&q.t-m.wake.at<73;
 const timing=active&&!active.dash;
 const ready=q.t>=m.again;
 const words=m.interval?['Pipkin   ·   Skills ready','Yori   ·   Shield','Merle   ·   Healing song'][m.wave]:
    timing?(age<23?'Watch the gold':gold?step+'   Golden cut':age>148?'Strike now':step+'   Cut cable'):
    fresh?'Cable cut':active?.dash?.gold||wake&&m.wake.gold?'Golden cut':
    ready?step+'    Springfold':'Springfold    '+((m.again-q.t)*CREW_DT).toFixed(1)+' s';
 const range=Math.min((short?122:161)*px,w*(short?.19:.346));
 const mx=short?x-16:x;
 const y=small&&!short?top+58*px:top+(short?2:7)*px;
 const title=small||short?'Moorings':'The Last Mooring';
 const color=gold?'#ffdc58':m.interval||fresh?'#90ffeb':crewHUDPaper;
 c.save();
 const shade=c.createLinearGradient(0,0,0,top+103*px);
 shade.addColorStop(0,'#081c30ca');shade.addColorStop(.861,'#081c3000');
 c.fillStyle=shade;c.fillRect(0,0,w,top+103*px);
 crewLabel(c,title+'   '+m.broken+' / 8',margin,top+1,short?13.1:small?16.14:20.418*px,crewHUDPaper,
    'left','Deck',670,1.619,small?w*.461:w*.326);
 for(let j=0;j<8;j++){
    const right=m.lines[j],lost=right.cut>=0;
    const bright=crewFind(q,right.foe);
    const lit=crewColorHex(CREW_PLEAT_WARDS[j>>1].trim);
    const k=margin+(5.76+14*j+6.2*Math.floor(j/2))*px;
    const dy=top+(short?19:25)*px;
    crewLozenge(c,k,dy,4.39*px,6.439*px,lost?lit:bright?'#ec4e33':'#0d2334',lost||bright?'#fff4bd':lit);
 }
 c.fillStyle=timing?'#0a1326ee':'#09152fc0';c.beginPath();
 c.roundRect(mx-range,y-14*px,range*2,(timing?39:29)*px,8*px);c.fill();
 crewLabel(c,words,mx,y,(short?15.1:small?16.417:17.731)*px,color,'center','Body',710,.967,range*1.877);
 if(timing){
    const k=range*.851,xx=t=>mx-k+2*k*t/148;
    const hot=[124,112,104][q.level],cursor=xx(Math.min(148,age));
    c.fillStyle='#66808a';c.fillRect(mx-k,y+11*px,2*k,4*px);
    c.fillStyle=gold?'#fff6bb':'#ffc23d';c.fillRect(xx(64),y+10*px,xx(hot)-xx(64),6*px);
    crewLozenge(c,cursor,y+13*px,5.161*px,7.59*px,gold?'#ff9b23':'#abcbea','#fffada');
 }
 c.restore();
}
