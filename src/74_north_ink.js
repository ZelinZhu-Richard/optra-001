/* Every blot is a crossing-out shaped like a split nib. The open
   compass is in the flight plane. Once a parry is committed, the nib
   bends from that printed point into the edge of the moving blade. */
function northNib(parent){
 const root=branch(parent),body=new Sheet(false).at(0,0,0),wings=[];
 for(const d of [-1,1]){
    const fin=branch(root,d*.119,0,0);
    const s=new Sheet(false).at(0,0,0),pt=(x,y,z)=>[d*x,y,z];
    const tip=pt(.061,0,-1.562),over=pt(.735,.306,-.311);
    s.plate(tip,over,pt(.281,0,.842),.073,0x14102a,0x650e2c);
    s.plate(pt(.238,.067,-1.212),pt(1.047,.091,-.108),over,.08,0x411735,0x170d28);
    s.plate(tip,over,pt(.19,.123,-.643),.056,0xf1370b,0xffc22b);
    for(let j=0;j<5;j++){
       const a=j/4,p=pt(.647-.323*a,.124,.462*a-.118);
       const last=pt(.153,.066,.425+.356*a);
       const wing=pt(1.654-1.08*a,.688-.514*a,-.172+a*1.819);
       s.plate(p,wing,last,.059,j%2?0x451450:0x1b102d,0x9e2135);
       s.plate(wing,pt(.912-.422*a,.312-.25*a,.277+a*.98),last,.026,j%2?0xe72a24:0xef6212);
    }
    s.plate(pt(.079,.131,-.331),pt(.664,.413,-.156),pt(.158,.223,.416),.049,0xfb9223,0xd01f1b);
    flatModel(s,fin);wings.push(fin);
 }
 jewel(body,0,.129,-.156,.277,.501,.76,0xffba26,0xd94800,6);
 body.plate([0,-.272,.021],[.221,0,1.211],[0,.274,2.56],.042,0x2a143b,0x9f1325);
 flatModel(body,root);
 return {root,wings};
}
function northArc(v,c,h,r,w,ink,alpha,a=0,b=TAU,count=38){
 if(alpha<=.003||r<.007)return;
 const yaw=h.yaw,cs=Math.cos(yaw),sn=Math.sin(yaw);
 const k=h.a.pitch*.67,cp=Math.cos(k),sp=Math.sin(k);
 let X,Y,Z;
 for(let j=0;j<=count;j++){
    const u=lerp(a,b,j/count),x=r*Math.cos(u),y=r*Math.sin(u);
    const xx=c.x+x*cs+y*sn*sp,yy=c.y+y*cp,zz=c.z-x*sn+y*cs*sp;
    if(j)v.lines.line(X,Y,Z,xx,yy,zz,w,w,ink,alpha);
    X=xx;Y=yy;Z=zz;
 }
}
function northDial(v,h,c,r,progress,edge,show){
 const warm=edge>0;
 const col=edge===2?0xffd035:warm?0x55fffa:0xff6b28;
 const a=Math.PI*.5+(CALM?0:.31*(1-progress)),s=1-progress;
 // Fixed gold notches. Two shorter ivory strokes close toward twelve.
 for(let j=0;j<4;j++){
    const b=a+j*TAU/4;
    for(const d of [-1,1]){
       northArc(v,c,h,r,.079,0x221327,.771*show,b+d*.035,b+d*.738,6);
       northArc(v,c,h,r,.045,col,show,b+d*.035,b+d*.708,6);
       northArc(v,c,h,r+.187,.027,0xfff5b7,show,b+d*.051,b+d*.311,5);
    }
 }
 if(!CALM&&progress>.01)for(const d of [-1,1]){
    const b=Math.PI*.5+Math.PI*d*s,rc=r+.384;
    northArc(v,c,h,rc,.084,0x391635,.821*show,b,b+d*.349,6);
    northArc(v,c,h,rc,.048,0xffecb1,show,b,b+d*.329,6);
    northArc(v,c,h,rc,.11,0xfffcde,show,b,b+d*.043,2);
 }
 if(edge){
    northArc(v,c,h,r*.917,.022,0xfffbea,.871*show);
    v.shine.dot(c.x,c.y,c.z,3.36,col,.196*show);
 }
}
function northComet(v,A,B,u,bend,colour,hot,fade,tail,wide){
 const p=crewV(),last=crewV();
 for(let j=0;j<=19;j++){
    const s=j/19,k=clamp(u-s*tail,0,1);
    p.copy(A).lerp(B,k).addScaledVector(bend,Math.sin(Math.PI*k));
    if(j){
       const w=(1-s)*wide;
       wickStitch(v,last,p,w+.073,w,colour,fade*(1-s));
       wickStitch(v,last,p,w*.42+.019,w*.39,hot,fade*(1-s));
    }
    last.copy(p);
 }
 return p.copy(A).lerp(B,u).addScaledVector(bend,Math.sin(Math.PI*u));
}

function northIncoming(v,q,h,local){
 const {g,side,n,t}=h,blade=v.nib??=northNib(v.root);
 blade.root.visible=false;
 if(!g||!v.mouth||g.left>292)return;
 const second=h.m?.grade?ss(137,184,h.mark):1;
 const show=ss(292,227,g.left)*ss(213,415,n)*second;
 const centre=local(g.x,g.y+1.491,1.159);
 const aimed=northWindow(g)&&q.cut>=g.at-northEarly&&g.gap<=g.r;
 const edge=g.gap<=g.r?northWindow(g):0;
 const k=ss(215,0,g.left);
 const bind=aimed?ss(56,11,g.left)*ss(0,14,h.cut):0;
 northDial(v,h,centre,1.421+.256*(1-k),k,edge,show*(1-.615*bind));
 if(g.left>=208)return;
 const u=sat(1-g.left/192),f=ss(208,176,g.left);
 const to=centre.clone().lerp(v.tip,bind);
 const bend=local(side*(q.next%2?-1:1)*2.831,1.277,0).sub(local(0,0,0));
 const here=northComet(v,v.mouth,to,u,bend,0x29132b,0xf24a21,.974*f,.581,.386);
 const look=to.clone().sub(v.mouth).addScaledVector(bend,Math.PI*Math.cos(Math.PI*u)).normalize();
 const a=blade.root;
 a.visible=f>.001;a.position.copy(here);
 const roll=(CALM?.117:.624*Math.sin(t*4.488))+.37;
 a.rotation.set(Math.asin(look.y),Math.atan2(-look.x,-look.z),roll,'YXZ');
 a.scale.setScalar(f*lerp(1.201,.518,u)*ss(-19,-5,g.left));
 for(const [i,fin] of blade.wings.entries())fin.rotation.z=CALM?0:(2*i-1)*(.357+.489*Math.sin(6.61*t+4*u));
 v.shine.dot(here.x,here.y,here.z,5.13-2.514*u,0xff3713,.396+.309*u);
 if(aimed)wickStitch(v,v.tip,here,.089,.046,0xfff4a1,.92*ss(72,27,g.left));
}
// The echo can still be played when an early stroke hit on the edge
// of the zone. The arc always finds the actual moving clapper.
function northReturn(v,q,h,local){
 const {m,side,mark,echo}=h;
 if(!m||!v.bell||mark>211)return;
 const g=northInk[q.next-1];
 const impact=local(g.x*side,g.y+1.474,1.2);
 if(!m.grade){
    const end=local(g.x*side,g.y-2.614,-7.3);
    northComet(v,impact,end,sat(mark/51),crewV(),0x38142a,0xf13b15,ss(47,2,mark),.58,.43);
    return;
 }
 const free=ss(0,29,mark);
 const start=v.tip.clone().lerp(impact,free);
 const aim=local(side*3.642,2.287,0).sub(local(0,0,0));
 const gold=m.grade===2,color=gold?0xff9d12:0x39ffff;
 const u=ss(8,113,mark),fade=ss(141,109,mark);
 const at=northComet(v,start,v.bell,u,aim,color,0xfffdd1,.99*fade,.662,.192);
 const flash=ss(57,14,mark);
 starFan(v,m,at,h.n,1);
 if(fade>.01){
    v.shine.dot(at.x,at.y,at.z,3.247+2.32*flash,color,.832*fade);
    v.lines.star(at.x,at.y,at.z,.177,.841+.6*flash,0xfff5bf,.995*fade,h.t,4);
 }
 if(flash>.01)northArc(v,start,h,1+2*free,.093*flash,color,flash);
 if(m.echo){
    const r=ss(0,84,echo),k=1-r,c=m.echo===2?0xffbc18:0x67e9fa;
    northArc(v,v.bell,h,.78+8.312*r,.166*k,c,k);
    northArc(v,v.bell,h,.657+6.314*r,.079*k,0xffffdf,k);
    v.shine.dot(v.bell.x,v.bell.y,v.bell.z,6.774,c,.878*k);
    starFan(v,{grade:m.echo,at:m.ring},v.bell,h.n,k);
 }else if(mark>=45&&mark<164){
    const yes=northEcho(q),a=ss(45,72,mark)*ss(164,145,mark);
    northDial(v,h,v.bell,2.028,ss(55,122,mark),yes,a);
 }
}
function northShots(v,q,h){
 const local=northAxes(h);
 northIncoming(v,q,h,local);northReturn(v,q,h,local);
}
