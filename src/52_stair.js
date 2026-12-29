/* Palimpsest's climbing scales. Jump across each tear in the paper.
   A light can be caught with the quill at the top of a jump. Missing
   the light costs only that catch. Missing the landing calls a friend. */
const stairBells=[
 {at:37,x:0,half:1.613}, {at:76,x:-1.63,half:1.916},
 {at:122,x:1.94,half:2.141}, {at:172,x:-2.246,half:2.372},
 {at:223,x:2.315,half:2.486}, {at:275,x:-.46,half:2.736}
];
const stairSpring=144,stairMount=159,stairRescue=221,stairWall=3.345;
function stairNew(p){
 return {from:[p.x,p.y,p.z],tick:0,s:0,x:0,speed:0,dx:0,run:0,
    lift:0,buffer:0,power:0,press:0,cut:0,flash:0,slip:0,back:0,
    next:0,lit:0,gold:0,tries:0,falls:0,landing:0};
}
function stairCrack(q,i=q.next){
 const b=stairBells[i];
 if(!b)return;
 const near=b.at-b.half,far=b.at+b.half;
 const bridge=i===q.next&&q.tries>=2;
 const left=b.at-q.s,gap=b.x-q.x;
 return {near,far,bridge,left,gap,b};
}
function stairJump(q){
 const t=q.lift/stairSpring;
 return 12.76*t*(1-t);
}
function stairSpot(q){
 const time=q.tick*STEP;
 const a=stairAxis(q.s,time);
 const p=stairFoot(a,q.x,stairJump(q));
 if(q.tick<stairMount){
    const t=q.tick/stairMount,u=ss(0,1,t);
    p.x=lerp(q.from[0],p.x,u);p.y=lerp(q.from[1],p.y,u)+2.12*4*t*(1-t);
    p.z=lerp(q.from[2],p.z,u);
 }
 if(q.slip){
    const k=q.slip/stairRescue,g=stairCrack(q);
    const t=ss(.145,.953,k);
    const pos=stairAxis(lerp(q.back,g.near-9.83,t),time);
    const h=-1.486*ss(0,.235,k)*ss(.447,.23,k)+4.12*ss(.251,.596,k)*ss(1,.644,k);
    return stairFoot(pos,q.x*(1-t),h);
 }
 return p;
}
function stairWindow(q,g=stairCrack(q)){
 if(!g||!q.lift||q.slip||q.cut||q.lit&(1<<q.next))return 0;
 const h=stairJump(q),d=Math.abs(g.gap);
 if(h<.953||d>2.362||g.left>4.917||g.left< -2.54)return 0;
 return h>2.131&&d<1.488&&g.left<1.633&&g.left> -1.303?2:1;
}
function stairSpringAt(q,g=stairCrack(q)){
 if(!g||q.lift||q.slip||q.tick<stairMount)return false;
 // A running jump carries for twelve metres. Show the leading
 // edge of the safe interval, leaving time to press the key.
 return g.left<9.158&&q.s<=g.near+.89;
}
function stairAdvance(q,x,y,jump,cut,send=()=>{}){
 q.tick++;
 if(q.tick<=stairMount)return;
 for(const k of ['flash','landing','cut','press','buffer','power'])if(q[k])q[k]--;
 const g=stairCrack(q);
 if(q.slip){
    if(++q.slip>=stairRescue){
       q.s=g.near-9.83;q.x=q.dx=q.slip=q.back=0;
       q.landing=42;send('back',q);
    }
    return;
 }
 if(jump)q.buffer=24;
 if(!q.lift&&q.buffer){
    q.lift=1;q.buffer=q.landing=0;
    send('jump',q);
 }else if(q.lift)q.lift++;
 if(cut&&!q.cut&&q.lift)q.press=18;
 q.dx=damp(q.dx,clamp(x,-1,1)*6.578,11.526,STEP);
 q.x=clamp(q.x+STEP*q.dx,-stairWall,stairWall);
 if(q.dx*q.x>0&&Math.abs(q.x)>=stairWall)q.dx=0;
 const pace=clamp(y,-1,1),grant=q.power?ss(0,88,q.power):0;
 const goal=pace*(pace<0?4.06:9.924+grant*3.481);
 const vault=q.lift&&g&&g.left<10.31&&q.s<g.far+1;
 q.speed=vault?Math.max(10.3,q.speed):damp(q.speed,goal,pace?10.11:14.86,STEP);
 const start=q.next?stairBells[q.next-1]:null;
 const min=start?start.at+start.half:0;
 const prev=q.s;
 q.s=clamp(q.s+q.speed*STEP,min,stairHead);
 if(q.s===min&&q.speed<0)q.speed=0;
 q.run+=Math.abs(q.s-prev);
 if(q.press&&q.lift){
    const grade=stairWindow(q);
    if(grade){
       q.press=0;q.cut=64;q.flash=113;
       q.lit|=1<<q.next;
       if(grade===2)q.gold|=1<<q.next;
       send(grade===2?'silver':'catch',q);
    }else if(q.press===1){
       q.cut=29;send('miss',q);
    }
 }
 const down=q.lift>=stairSpring;
 if(down){q.lift=q.press=0;q.landing=39;}
 if(g&&!q.lift){
    if(q.s>=g.far){
       if(q.lit&1<<q.next)q.power=142;
       q.next++;q.tries=0;send('pass',q);
    }else if(!g.bridge&&q.s>g.near+(down?0:.89)){
       q.slip=1;q.back=q.s;q.flash=q.speed=q.buffer=q.landing=q.power=q.press=q.dx=0;
       q.tries++;q.falls=Math.min(999999,q.falls+1);
       q.lit&=~(1<<q.next);q.gold&=q.lit;
       send('fall',q);
    }
 }
 if(down&&!q.slip)send('land',q);
}
