
/* A last crossing. Edda follows the old mail road around the island.
   Left and right move her across it. Up and down change altitude. Stars
   live in that same moving frame. Missing one never stops the journey. */
const northPost=seaStop('hush');
const libraryReady=()=>callCount()===3;
const onLibrary=()=>isPassage('hush')&&passage.stage==='run';
const starSpan=76.8;
const nightStars=[
 // Distance right and above the line, optional copper plate.
 [0,0], [24,6], [34,23], [1,29,1], [-28,12],
 [-36,-13], [-8,-23], [22,-7], [32,19,2], [2,26],
 [-39,16], [-18,-12], [23,-24], [12,8,4], [0,0]
].map(([x,y,seal=0],i)=>({x,y,seal,i,t:4.92+4.783*i}));
const libraryLamp=[0,16.21,32.7],libraryDeck=[0,10.62,22.37];
// The reading rooms and their folding rooftops use the same plan.
const libraryPlan=[
 // x, z, width, height, floor, roof, tower?
   [0,15.3,3.81,3.67,10.285,0],[5.37,9.32,3.81,4.62,10.83,1],[-5.53,9.64,3.5,3.73,10.83,0],
   [0,8.53,5.04,6.93,10.83,2,1],[-5.21,4.81,4.156,5.67,10.83,0],[5.19,3.755,3.82,6.98,10.83,2],
   [-5.057,-.45,4.05,3.93,10.83,3],[5.267,-1.129,3.92,4.65,10.83,0],
   [0,-.46,5.314,10.31,10.83,3,1],
   [-5.25,-6.14,3.775,6.79,10.83,1,1],[5.21,-6.258,3.931,5.66,10.83,0],
   [-4.74,-10.433,3.131,4.2,10.83,0],[4.772,-10.31,3.136,3.74,10.83,2],
   [0,-9.341,5.174,7.583,10.83,0,1],[0,-15.901,4.918,4.67,10.04,3]
 ];
function libraryPoint(o,x,y,z,out={}){
 // Same ordered yaw, pitch and roll as the paper model.
 const a=x*Math.cos(o.roll)-y*Math.sin(o.roll);
 const b=x*Math.sin(o.roll)+y*Math.cos(o.roll);
 const c=z*Math.cos(o.pitch)-b*Math.sin(o.pitch);
 out.x=o.x+a*Math.cos(o.yaw)+c*Math.sin(o.yaw);
 out.y=o.y+b*Math.cos(o.pitch)+z*Math.sin(o.pitch);
 out.z=o.z-a*Math.sin(o.yaw)+c*Math.cos(o.yaw);
 return out;
}
function libraryWay(t,right=0,up=0,out={}){
 const a=-.333+TAU*t/starSpan;
 const bx=Math.sin(a),bz=Math.cos(a);
 const scope=ss(0,9.8,t)*(1-ss(65,starSpan,t));
 const r=301-9*Math.cos(3*a)-(1-scope)*41-right*(.526+.474*scope);
 const high=ss(0,14,t)*(1-ss(59,starSpan,t));
 const lift=ss(0,11,t)*(1-ss(67,starSpan,t));
 // Rise over the organ. Keep a full wingspan clear of the rook even
 // at the outer limit and lowest altitude of a hard turn.
 const reach=ss(46,56,t)*(1-ss(66,76.8,t));
 const level=58+high*(80+21*Math.sin(a*2.5)+16*Math.cos(a-2.1))+reach*54;
 out.x=bx*r;out.z=-bz*r;
 out.y=level+up*lift+1.28*Math.sin(1.29*t);
 out.yaw=Math.PI*.5-a;
 out.pitch=.037*Math.cos(t*1.29)+.185*Math.sin(Math.PI*sat(t/14))-.192*Math.sin(Math.PI*sat((t-59)/(starSpan-59)));
 out.roll=-.103+.029*Math.sin(.81*t);
 out.lift=lift;out.scope=.526+.474*scope;
 return out;
}
function libraryPose(p,t){
 const w=libraryWay(t,p.right,p.up,p.body);
 w.roll+=clamp(-p.vr*.019,-.389,.389);
 w.pitch+=p.vu*.013*w.lift;
 w.yaw-=p.vr*.0127;
 const q=libraryPoint(w,...libraryDeck,p.rider);
 Object.assign(P,{px:P.x,py:P.y,pz:P.z,x:q.x,y:q.y,z:q.z,
     yaw:w.yaw-Math.PI,state:'ground',vy:0,vx:0,vz:0,speed:0,stam:P.max,wet:0,airT:1,on:null});
 P.air.x=Math.sin(w.yaw)*-8.42;P.air.z=Math.cos(w.yaw)*-8.42;
}
function holdReins(p){
 Object.assign(p,{right:0,up:0,vr:0,vu:0,charge:0,echo:0,sideView:false,ready:true,
     body:{},rider:{},caught:0,lit:0,streak:0,last:null,near:null,high:0});
 libraryPose(p,0);
 P.px=P.x;P.py=P.y;P.pz=P.z;IN.cam=P.yaw;
}
function libraryInput(p){
 const call=IN.jump||IN.grab;
 if(IN.use){p.sideView=!p.sideView;onChime('changeSeat',p);}
 if(!p.started){
   if(call||Math.hypot(IN.x,IN.y)>.083){
     p.started=true;p.ready=false;onChime('wake',p);
   }
 }else if(call&&p.charge<=0){
   p.echo=1.684;p.charge=3.19;onChime('echo',p);
 }
 IN.sprint=false;clearHandPress();IN.gust=IN.slash=0;
}
function drawInStar(p,target){
 const dx=(target.x-p.right)*p.body.scope,dy=(target.y-p.up)*p.body.lift;
 const gap=Math.hypot(dx,dy),sealed=!!target.seal;
 const lit=gap<(p.echo>0?25.6:12.86);
 p.last={t:p.elapsed,i:p.stamp,gap,lit,seal:lit&&sealed};
 p.flash=1.43;
 if(lit){
   p.lit|=1<<target.i;p.caught++;
   p.marks|=target.seal;p.streak++;
 }else p.streak=0;
 p.stamp++;onChime(lit?'star':'passing',p);
}
function libraryStep(p,dt){
 if(!p.started)return;
 const t=p.elapsed;
 p.echo=Math.max(p.echo-dt,0);p.charge=Math.max(p.charge-dt,0);
 const x=clamp(IN.x,-1,1),y=clamp(IN.y,-1,1);
 // An eased bank into the turn and a small amount of coast.
 p.vr=damp(p.vr,20.768*x,x?3.284:5.23,dt);
 p.vu=damp(p.vu,16.071*y,y?3.621:5.71,dt);
 p.right=clamp(p.right+p.vr*dt,-48.76,48.76);
 p.up=clamp(p.up+p.vu*dt,-32.87,34.64);
 if(Math.abs(p.right)>48.72)p.vr*=.68;
 if(Math.abs(p.up)>32.83&&p.up<0||p.up>34.59)p.vu*=.68;
 libraryPose(p,t);
 const target=nightStars[p.stamp];
 if(target&&t>=target.t)drawInStar(p,target);
 if(t>=starSpan){p.elapsed=starSpan;finishCall();}
}
seaCalls.set('hush',{
 post:northPost,name:'The Night Library',start:holdReins,input:libraryInput,step:libraryStep,
 available:libraryReady,call:'Call the Night Library',
 hint:'Light the three instruments at South Bell, Glasswake and the Rookery.'
});
