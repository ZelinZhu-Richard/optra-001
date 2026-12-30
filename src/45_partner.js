/* Special Delivery. Opening the three portraits is a pause owned by
   the court. Only signing a courier onto the letter spends the Gust
   and enters the duel. Their arrival and the optional second signature
   belong to the same immutable frames as everything else in the review. */
const partnerLetters=[
 null,
 {name:'Sen',weapon:'Wind bow',job:'Strike at range',color:0x53efbe,damage:59,guard:16,extra:23,crack:6},
 {name:'Miri',weapon:'Twin knives',job:'Restore health',color:0x81caff,damage:28,guard:14,extra:11,crack:6},
 {name:'Orris',weapon:'Brass anchor',job:'Break guard',color:0xffc342,damage:33,guard:61,extra:11,crack:29}
];
const partnerGold=.206,partnerLast=.361;
function partnerTerms(role,force,sign=0){
 const m=partnerLetters[role],n=sign===2?1:sign===1?.356:0;
 return {damage:Math.round((m.damage+m.extra*n)*force),guard:m.guard+m.crack*n,heal:role===2?18+Math.round(13*n):0};
}
function partnerGrade(age){
 return age>=partnerGold&&age<=partnerLast?2:1;
}
function partnerReady(d){
 const {p,b}=d;
 return !d.outcome&&d.stop<=0&&!d.partner&&!d.dive&&!d.rally&&!d.parry&&!d.rebound&&
    p.ink===100&&!p.action&&!p.stun&&!p.hurt&&!d.input.held&&
    !(d.input.press&&d.input.until>=d.real)&&b.state!=='stagger'&&b.state!=='change'&&
    (b.phase===1||b.hp>d.card.hp*d.card.shift);
}
function partnerCall(d,role){
 if(!Number.isInteger(role)||!partnerLetters[role]||!partnerReady(d))return false;
 const {p,b}=d;
 p.ink=0;p.action='partner';p.combo=0;p.age=p.spent=p.step=0;
 p.vx=p.vz=0;p.yaw=toward(p,b);p.swings++;
 p.iframes=Math.max(p.iframes,SWORD_MOVES.partner.span+.087);
 d.slow=Math.max(d.slow,1.551);
 d.input.press='';
 d.record.cuts++;
 const start=duelEvent(d,'partner',p,role,partnerLetters[role].name);
 d.partner={start,sign:null};
 return true;
}
function partnerWind(d,dt,yaw){
 const {p,partner}=d;
 p.yaw=partner.start.yaw+angDiff(yaw,partner.start.yaw)*ss(.35,.487,p.age+dt);
 if(p.age<.383&&p.age+dt>=.383)duelEvent(d,'dispatch',p,partner.start.k);
 if(!partner.sign&&p.age<partnerGold&&p.age+dt>=partnerGold)duelEvent(d,'signedReady',p,partner.start.k);
}
function partnerSign(d){
 const {partner,p}=d;
 if(d.outcome||!partner||partner.sign||p.spent||p.age<.051)return false;
 const sign=duelEvent(d,'sign',p,partnerGrade(p.age),partner.start.text);
 d.partner={...partner,sign};
 return true;
}
function partnerStrike(d){
 const {partner,p,b,card,record}=d;
 const {start,sign}=partner,role=start.k,gold=sign?.k===2;
 const {damage:amount,guard:crack,heal}=partnerTerms(role,d.rules.force,sign?.k);
 p.reward=0;
 if(role===2){
    const restore=Math.min(100-p.hp,heal);
    if(restore){
       p.hp+=restore;
       duelEvent(d,'mend',p,1,String(restore));
    }
 }
 b.hp=Math.max(0,b.hp-amount);b.flash=.176;b.guardHold=3.85;
 record.hits++;
 d.stop=Math.max(d.stop,gold?.119:.082);
 const hit=duelEvent(d,'hit',b,gold?1.93:1.31,String(amount));
 hit.courier=role;hit.gold=gold;
 hit.yaw=toward(p,b);
 hit.x+=card.radius*.83*Math.sin(hit.yaw);
 hit.z+=card.radius*.83*Math.cos(hit.yaw);
 d.deliveries={last:role,hits:(d.deliveries?.hits||0)+1,gold:(d.deliveries?.gold||0)+Number(gold)};
 if(!b.hp){releaseGuardian(d);return;}
 addGuardCrack(d,crack);
}
