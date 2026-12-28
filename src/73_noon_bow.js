/* Bow of Hours. Bound with the signature blue wax of the post. The two
   limbs hinge in opposite directions. Each tip is a joint, so a drawn
   string can be joined exactly at the serving and at both nocks. */
function hourLimb(S,d){
 const c=orielInk,p=(h,z)=>[0,d*h,z];
 S.gilt(.29).strip([p(.103,.012),p(.266,-.061),p(.636,.051),p(.883,.298),p(1.079,.233)],
    [.028,.073,.081,.041,0],[.027,.046,.041,.023,0],[1,0,0],c.copper,c.umber,c.honey);
 S.gilt(1.181).strip([p(.118,-.024),p(.323,-.144),p(.634,-.129),p(.773,.074),p(.851,.278)],
    [.017,.049,.064,.042,0],[.021,.031,.036,.034,0],[1,0,0],c.gold,c.honey,c.light);
 S.gilt(.713).strip([p(.376,.004),p(.546,.154),p(.719,.193),p(.895,.301)],
    [.026,.047,.044,0],[.017,.029,.014,0],[1,0,0],c.teal,c.blue,c.foam);
 S.gilt(1.257).line([p(.163,.025),p(.357,-.057),p(.654,.038),p(.9,.314)],
    [.008,.014,.023,.011],c.light,5);
 for(let i=0;i<3;i++){
    const y=.417+i*.103,z=-.034+.022*i;
    S.gilt(1.037).strip([p(y,z),p(y+.046,z-.074),p(y+.124,z-.248+i*.034)],
       [.018,.043,0],[.014,.017,0],[1,0,0],c.honey,c.red,c.cream);
 }
 for(const side of [-1,1]){
    S.gilt(1.061).hoop([side*.044,.337*d,-.074],[1,0,0],.076,.013,c.gold,12,4);
    S.gilt(1.774).jewel(side*.051,.335*d,-.073,.029,.056,.056,c.foam,7,4);
 }
 S.gilt(1.236).jewel(0,d*.884,.292,.055,.043,.051,c.gold,7,4);
 if(d<0){
    S.gilt(.287).strip([p(.876,.276),p(.918,.407),p(1.046,.451),p(1.167,.553)],
       [.025,.048,.034,0],[.017,.027,.014,0],[1,0,0],c.red,c.umber,c.pink);
 }
}
function hourBowCut(g){
 const c=orielInk;
 g.joint(null,'root');
 g.joint('root','grip',0,0,0,S=>{
    S.gilt(.34).rod([0,-.178,0],[0,.178,0],.044,.044,c.pitch,8);
    for(let i=0;i<7;i++){
       S.gilt(.572).hoop([0,(i-3)*.048,0],[0,1,0],.045,.009,i%2?c.gold:c.red,8,4);
    }
    S.gilt(1.048).hoop([0,.088,-.098],[0,0,1],.139,.024,c.gold,18,5)
       .gilt(1.431).hoop([0,.086,-.128],[0,0,1],.11,.012,c.foam,16,4);
 });
 for(const d of [-1,1]){
    g.joint('grip','limb'+d,0,0,0,S=>hourLimb(S,d));
    g.joint('limb'+d,'tip'+d,0,.887*d,.288);
    g.joint('root','string'+d,0,0,0,S=>{
       S.gilt(1.368).rod([0,0,0],[0,1,0],.0081,.0061,c.light,4);
    });
 }
 g.joint('root','shaft',0,0,0,S=>{
    S.gilt(1.879).rod([0,0,-.886],[0,0,0],.0148,.012,c.foam,6);
    for(let i=0;i<4;i++){
       S.at(0,0,0,0,0,i*TAU/4);
       S.gilt(2.343).tri([0,0,-1.233],[0,.082,-.814],[0,0,-.908],c.light)
          .tri([0,0,-.902],[0,.059,-.829],[0,0,-.742],c.foam);
       S.gilt(1.683).quad([0,0,-.07],[0,.053,-.025],[0,.05,-.162],[0,0,-.243],c.gold);
    }
 });
}
function noonBowPose(w,n){
 const dash=n.dash,swipe=ss(.297,.074,n.kick),lift=ss(.04,.634,n.bow);
 const grip=ss(.0,.199,n.bow)+swipe*.416;
 if(P.state==='glide'||P.state==='climb'||P.state==='swim')return;
 const t=n.point||noonTarget(n),pi=Math.atan2(t.y-P.y-1.328,horiz(P,t));
 const focus=ss(0,.096,n.bow);
 const step=dash?Math.sin(Math.PI*sat(dash.t/.425)):0;
 const spring=ss(.058,.327,n.ring);
 const dir=dash?dash.dx*Math.cos(P.yaw)-dash.dz*Math.sin(P.yaw):0;
 w.ty=-.462-.321*focus-.263*lift+.133*swipe;
 w.tx+=.073-.089*lift-.264*step+.191*spring;
 w.tz-=dir*step*.487;
 w.hx+=clamp(pi,-.654,.787)*.883;
 w.hy+=clamp(angDiff(Math.atan2(P.x-t.x,P.z-t.z),P.yaw),-.716,.716);
 w.by-=.31*step+.058*lift+.076*spring;
 w.lLz-=.21+.086*grip;w.lRz+=.252+.139*grip;
 w.lLx+=.271*lift+.428*step;w.lRx+=.218*step-.136*grip;
 w.kL-=.243*lift+.676*step;w.kR-=.169*lift+.312*step;
}
