/* After the Star is delivered, Carmine can ferry a return letter
   across the real swells. The little birds stay at Vesper's post. */
let redStage=null;
function redRig(){
 const root=branch(scene);
 return {root,board:redRaft(root),foe:redShears(root),letter:redLetter(root),allies:{},birds:[],
    blade:makeQuill(root),sweep:ribbonTrail(root,16,0xffcc4d),
    lines:chaseInk(root,10,971),shine:chaseGlows(root,11,114)};
}
function redWake(v,q){
 const {board}=v,n=q.tick;
 const w=ss(0,22,n)*ss(redEnd,1665,n);
 const {ride,drift}=redSurf(q);
 board.visible=true;
 board.position.copy(TK.root.position);board.quaternion.copy(TK.root.quaternion);
 board.scale.setScalar(w);
 if(n<38){
    const u=ss(0,38,n);
    board.position.lerp(redPromise(),1-u);
    board.scale.setScalar(lerp(.299,1,u));
    board.rotateX(1.166*(1-u));
 }
 for(let j=-1;j<=1;j++){
    const lit=q.lit&1<<(j+1);
    if(!lit)continue;
    const p=board.localToWorld(crewV(.44*j,.093,1.019-.104*j*j));
    const col=q.gold&lit?0xffe238:0x95fff9;
    v.shine.dot(p.x,p.y,p.z,1.411*w,col,.913);
    v.lines.star(p.x,p.y,p.z,.036*w,.128*w,col,1,.459);
 }
 const glow=board.position;
 v.shine.dot(glow.x,glow.y,glow.z,4.183*w,0xff4b14,.581);
 if(CALM||n<38)return;
 // Trace the previous bends of the coast, allowing the two ends of
 // the silk to lay back as we lean over. White spray hugs the waves.
 const heat=ss(38,117,n)*ss(1689,1587,n);
 for(const d of [-1,1]){
    const hook=board.localToWorld(crewV(d*.971,-.092,.779));
    let a=hook,b=hook;
    for(let j=1;j<=16;j++){
       const t=j/16;
       const follow=redSpot(q,n-34*t,q.lane-drift*1.52*t);
       const x=follow.x+Math.cos(follow.yaw)*d*(.974+.529*t);
       const z=follow.z-Math.sin(follow.yaw)*d*(.974+.529*t);
       const y=Math.max(follow.y-.174-.466*ride,seaLevel(x,z)+.199);
       const p=crewV(x,y+.187*Math.sin(n*.124-t*12.41),z).lerp(hook,ss(.131,0,t));
       const g=(1-t)*ss(1.738,4.236,camera.position.distanceTo(p));
       wickStitch(v,a,p,.108*g+.011,.107*g,0xf32715,heat*g);
       wickStitch(v,a,p,.035*g,.029*g,0xffd136,heat*g);
       a=p;
       if(ride>.002){
          const X=x+Math.cos(follow.yaw)*d*2.694*t,Z=z-Math.sin(follow.yaw)*d*2.694*t;
          const foam=crewV(X,seaLevel(X,Z)+.089,Z);
          wickStitch(v,b,foam,.199*g,.157*g,0xd3ffff,g*ride);
          b=foam;
       }
    }
    if(ride>.001)for(let j=0;j<32;j++){
       const t=(n*.015+hash2(77,j))%1,dt=t*(1-t)*4;
       const h=hash2(j,73),k=d*(1.147+t*(1.133+2.743*h));
       const p=redFrame(P.yaw,k,0,-.164-t*(2.342+2.928*hash2(543,j)));
       p.y=seaLevel(p.x,p.z)+.169+dt*(.853+h*.769+d*drift*.46);
       const f=ride*(1-t)*(.63+.637*h);
       v.lines.star(p.x,p.y,p.z,.063*f,.136*f,0xe4ffff,f,-d*.59);
    }
 }
}
function redPromise(){
 const b=duelPosts[1].warden?.crab;
 if(b?.root.visible)return b.bolt.localToWorld(crewV(0,2.863,-.251));
 return crewV(137,groundAt(137,64.7)+1.929,64.7);
}
function redGift(v){
 const t=CALM?.722:clock,p=redPromise();
 p.y+=.133*Math.sin(t*3.149);
 v.board.visible=true;v.board.position.copy(p);v.board.scale.setScalar(.299);
 v.board.rotation.set(1.166,Math.atan2(P.x-p.x,P.z-p.z),.147*Math.sin(t*2.251),'YXZ');
 v.shine.dot(p.x,p.y,p.z,2.914,0xff9918,.711);
}
function redNest(i){
 const home=guardiansHome[0],t=CALM?.611:clock;
 const a=t*.798+i*TAU/3;
 const x=home.x+2.674*Math.cos(a),z=home.z+2.674*Math.sin(a);
 const y=home.y+3.214+.446*Math.sin(a*3.431+i)+i*.311;
 return {p:crewV(x,y,z),yaw:Math.PI-a,t};
}
function redArrived(v,record){
 const fade=ss(25,16,horiz(P,guardiansHome[0]));
 for(let i=0;i<3;i++){
    if(!(record.lit&1<<i))continue;
    const {p,yaw,t}=redNest(i);
    const size=fade*ss(1.307,4.465,camera.position.distanceTo(p));
    redLoose(v,i,p,yaw,-.312,.442*size,t,!!(record.gold&1<<i));
 }
}
function redDraw(){
 const live=mode==='play'||mode==='photo';
 const q=live&&trip.redStar;
 const offer=live&&!q&&canUseGifts()&&horiz(P,guardiansHome[1])<4&&redReady();
 const home=live&&!q&&journal.wick?.red?.lit&&canUseGifts()&&horiz(P,guardiansHome[0])<25;
 if(!q&&!offer&&!home){if(redStage)redStage.root.visible=false;return;}
 const v=redStage??=redRig();
 v.root.visible=true;
 v.board.visible=v.blade.root.visible=v.foe.root.visible=v.letter.visible=false;
 for(const bird of v.birds)if(bird)bird.visible=false;
 for(const r of Object.values(v.allies))r.mesh.visible=false;
 if(q!==v.last||!q||q.tick<v.tick||CALM)v.sweep.clear();
 v.last=q;v.tick=q?.tick||0;
 v.lines.clear();v.shine.clear();
 if(offer)redGift(v);
 else if(home)redArrived(v,journal.wick.red);
 else if(q){
    redWake(v,q);
    const tip=redQuill(v,q),m=q.marks[q.next];
    if(m&&m.at-q.tick<247){
       const head=redHunt(v,q,m);
       redReply(v,q,m,head,tip);
       redAlly(v,q,m,head,tip);
    }
    redFlock(v,q);
 }
 v.lines.finish();v.shine.finish();
}
