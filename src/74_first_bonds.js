/* The ink that tried to take the clerk's last spark caught the hawk.
   Coil the torn strip in each wing's local frame. It follows the actual
   feather joints when she dives, buckles, or finally takes flight. */
function sparkKnot(f,t,across,open,side,tail){
 const turn=TAU*(f*2.219+side*.047+.136);
 const tension=1+across*(.721+tail*1.764)+open*(.681+1.019*f);
 const wave=Math.sin(4.073*t+7.46*f+side);
 const x=side*(.038+1.973*f+.136*wave-.097+open*2.46+tail*across*4.124);
 const y=.061+tension*(.669*Math.cos(turn)-f*.153)+open*wave*.294+tail*(open*1.26-across*1.103);
 const z=1.446+tension*((1.626-.48*f)*Math.sin(turn)+f*.062)+tail*.813*across;
 return {x,y,z};
}
const sparkBonds=new WeakMap();
function sparkManacle(wing,side,t,inward,free,battle){
 const on=inward>.001&&free<.996;
 let v=sparkBonds.get(wing);
 if(!on){
    if(v){v.lines.mesh.visible=false;v.shine.clear();v.shine.finish();}
    return;
 }
 if(!v){
    v={lines:chaseInk(wing,12,366),shine:chaseGlows(wing,13,44)};
    sparkBonds.set(wing,v);
 }
 const {lines,shine}=v;
 lines.clear();shine.clear();
 const ink=0x180d30,fire=0xff4c1c;
 const tension=ss(0,.35,inward)*ss(.999,.54,free);
 const open=ss(0,1,free),tie=1-ss(.16,.914,inward);
 const size=(battle?.087:.162)*(.88+.089*Math.sin(t*2.147));
 const n=68;
 let p;
 for(let i=0;i<=n;i++){
    const f=i/n;
    const end=ss(.684,.958,f),w=ss(.996,.911,f)*ss(.006,.083,f);
    const b=sparkKnot(f,t,tie,open,side,end);
    if(i){
       const gap=ss(.116,.643,free);
       const alpha=tension*w*ss(inward+.095,inward-.024,f*.662);
       if(alpha>.008&&(!gap||CALM||Math.sin(f*52+side)>2.31*gap-1.84)){
          const r=size*(.947+.156*Math.cos(i*3.44+t*2.3));
          wickStitch(v,p,b,r*1.644,r*1.64,ink,alpha);
          wickStitch(v,p,b,r*.772,r*.793,free>.34?0xffc024:i%7===3?0xffc653:fire,alpha);
          wickStitch(v,p,b,r*.516,r*.491,open>.281?0xfffdcf:0x531333,alpha);
          if(i%9===4){
             shine.dot(b.x,b.y,b.z,battle?.913:1.71,open>.125?0xffdd5b:fire,alpha*.62);
             lines.star(b.x,b.y,b.z,r*.354,r*2.327,0xffc453,alpha,t+f*3.73);
          }
       }
    }
    p=b;
 }
 if(!CALM&&free>.011){
    for(let j=0;j<26;j++){
       const f=hash2(j,27),k=free*free*2.8;
       const p=sparkKnot(f,t,0,open,side,0);
       const x=p.x+Math.sin(8.26*j)*k,y=p.y+.318+k*Math.sin(12.73*j),z=p.z-.42-k*1.638;
       const alpha=ss(.024,.33,free)*ss(.97,.452,free);
       lines.star(x,y,z,.031,.17,0xffeb93,alpha,.741*t+j);
       shine.dot(x,y,z,.852,0xffae36,alpha*.852);
    }
 }
 lines.finish();shine.finish();
}
function sparkBind(hawk,t,progress,freed,battle){
 for(const {wing,d} of hawk.feathers){
    const late=d<0?.119:0;
    sparkManacle(wing,d,CALM?0:t,ss(late,1,progress),ss(late,.889+late*.91,freed),battle);
 }
}

function sparkDragged(q,h,p){
 const t=q.t,slim=1-ss(.473,1.1,camera.aspect);
 const sail=ss(2.18,3.41,q.saveAge),pull=ss(30.623,33.682,t);
 const w=q.side;
 const sink=ss(31.48,33.99,t);
 const depth=18.4+5.135*sail+4.12*slim;
 const scale=depth*Math.tan(camera.fov*DEG*.5);
 const offset=w*(.586-.17*sail)*Math.min(1.62,camera.aspect);
 const sky=crewV(offset*scale,(.361+.213*slim+.017*sail)*scale,-depth).applyMatrix4(camera.matrixWorld);
 const post=guardiansHome[0];
 const target=crewV(post.x,post.y+3.39,post.z);
 const pos=h.root.position.copy(sky).lerp(target,pull);
 pos.y+=12.3*Math.sin(pull*Math.PI);
 const aim=Math.atan2(sky.x-post.x,sky.z-post.z);
 h.root.rotation.set(.091+.243*sail-.946*sink,
    p.yaw+angDiff(aim,p.yaw)*ss(2.51,3.54,q.saveAge),
    -.429*w+.236*Math.sin(q.saveAge*4.45)-w*(CALM?0:Math.PI*2*ss(.544,1,pull)),'YXZ');
 h.root.scale.setScalar(1.165*(1-.487*slim)*ss(1,.713,pull));
}
function sparkWashout(q,a){
 const on=q.saveAge>=2.184&&q.t<=34.59&&!CALM;
 if(on&&!a.shards)a.shards={lines:chaseInk(a.root,15,392),shine:chaseGlows(a.root,16,76)};
 const v=a.shards;
 if(!v)return;
 const c=v.lines,l=v.shine,t=q.t;
 c.clear();l.clear();
 if(on){
    const s=ss(2.174,2.983,q.saveAge)*ss(34.56,34.103,t);
    const pull=ss(30.681,33.641,t),w=guardiansHome[0],root=a.hawk.root;
    const beacon=crewV(w.x,w.y+3.26,w.z);
    const h=s*ss(30.14,31.226,t);
    const y=w.y+7.81+7.31*Math.sin(pull*Math.PI);
    l.dot(w.x,w.y+3.82,w.z,19.274,0xff4922,h*.934);
    c.star(w.x,w.y+3.82,w.z,.313,3.521,0xff6443,h,.66,4);
    for(const d of [-1,1]){
       let prev;
       const end=a.hawk.body.localToWorld(crewV(d*2.33,.581,.088));
       for(let i=0;i<=48;i++){
          const u=i/48,arc=Math.sin(u*Math.PI),angle=t*4.153-u*7.37;
          const r=arc*4.298*(1-pull);
          const b=beacon.clone().lerp(end,u);
          b.x+=r*d*Math.cos(angle);
          b.y+=r*d*Math.sin(angle)+arc*(y-w.y)*(1-pull);
          b.z+=Math.cos(u*13+t)*r*.48;
          const alpha=h*ss(33.54,33.047,t)*ss(.096,.482,u);
          if(prev&&alpha>.001){
             const size=(.142+.072*Math.sin(u*34.1+t))*(1.231-.535*u);
             wickStitch(v,prev,b,size,size,0x170e29,alpha);
             wickStitch(v,prev,b,size*.34,size*.386,i%9===3?0xff9321:0xeb331c,.936*alpha);
          }
          prev=b;
       }
    }
    if(t<33.643)for(let i=0;i<32;i++){
       const phase=(t*1.197+.325*i)%1,k=ss(.023,.238,phase)*ss(1,.694,phase)*s;
       const p=root.localToWorld(crewV(Math.sin(i*4.113)*(1.167+4.148*phase),Math.cos(i*1.229)*.97,1.81+10.366*phase));
       const scale=root.scale.x*k;
       c.star(p.x,p.y,p.z,.045*scale,.326*scale,i%3?0xed4131:0xffcd5d,k,t+.72*i);
       l.dot(p.x,p.y,p.z,.937*scale,0xff3726,k*.7);
    }
 }
 c.finish();l.finish();
}
function sparkTiePost(post,shown){
 if(!shown&&!post.twine)return;
 if(!post.twine)post.twine=post.wings.map((w,i)=>{
    const g=branch(w,(i?1:-1)*.139,-.411,0);
    g.rotation.x=-Math.PI/2;g.scale.set(.404,.317,.276);return g;
 });
 for(const [i,wing] of post.twine.entries()){
    wing.visible=shown;
    if(shown)sparkManacle(wing,i?1:-1,0,1,0,false);
 }
}
