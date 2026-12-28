/* Pomme keeps the orchard, Keel the little harbour. The hands, eyes
   and paper collars are separate from the bodies for the conversation. */
function supperMouse(s){
 const c=supperInk;
 jewel(s,0,.063,.01,.556,.548,.473,c.wood,c.clay,11);
 for(const d of [-1,1]){
    jewel(s,.431*d,.384,-.095,.292,.324,.169,c.toast,c.clay,10);
    jewel(s,.443*d,.391,.011,.216,.247,.096,c.pink,c.poppy,9);
    jewel(s,.299*d,-.123,.354,.219,.178,.121,c.cream,c.toast,8);
    jewel(s,.349*d,-.104,.446,.074,.05,.061,c.poppy,c.pink,7);
    for(let j=0;j<3;j++)spar(s,[.206*d,-.163,.439],[d*(.69+.033*j),-.104-.072*j,.563],.009,c.cream);
    for(let j=0;j<2;j++)vane(s,[d*.31,.186,.296],[d*(.662+.096*j),-.151+.221*j,.281],.077,.058,c.wood,c.clay,c.toast);
 }
 jewel(s,0,-.121,.409,.279,.213,.164,c.cream,c.toast,8);
 jewel(s,0,-.052,.561,.102,.061,.076,c.coal,c.wine,7);
 spar(s,[-.069,-.213,.561],[0,-.243,.565],.012,c.wine);
 spar(s,[.069,-.213,.561],[0,-.243,.565],.012,c.wine);
 for(let i=-1;i<=1;i++){
    const a=[i*.211,.517,.04],b=[i*.13-.082,.231+.04*i,.469];
    vane(s,a,b,.135,.088,c.pine,c.wood,c.honey);
 }
 // A peach leaf tied to a checked handkerchief.
 vane(s,[-.083,.523,-.119],[-.44,.913,-.026],.149,.083,c.lime,c.green,c.pear);
 jewel(s,-.059,.567,-.01,.153,.196,.147,c.peach,c.poppy,8);
}
function supperPuffin(s){
 const c=supperInk;
 jewel(s,0,.113,.046,.541,.573,.477,c.iron,c.night,11);
 for(const d of [-1,1]){
    jewel(s,.232*d,.052,.314,.281,.378,.202,c.white,c.cream,8);
    jewel(s,.416*d,.01,.417,.063,.109,.041,c.honey,c.orange,6);
    vane(s,[.376*d,.139,.107],[.606*d,.526,-.055],.093,.061,c.lapis,c.slate,c.ice);
 }
 const b=[0,.221,.496],tip=[0,-.143,.974],jaw=[0,-.28,.491];
 for(const d of [-1,1]){
    const edge=[d*.241,-.103,.483];
    s.tri(b,edge,tip,d>0?c.orange:c.honey).tri(tip,edge,jaw,d>0?c.red:c.clay);
    spar(s,[d*.076,.102,.742],[d*.15,-.12,.673],.019,c.cherry);
    spar(s,edge,tip,.012,c.pine);
 }
 s.ring(12,.531,.399,.496,.646,c.green,c.yew);
 s.ring(12,.539,.412,.551,.487,c.honey,c.orange);
 jewel(s,0,.627,-.015,.526,.189,.461,c.lime,c.green,11);
 jewel(s,0,.444,.471,.492,.069,.306,c.yew,c.iron,9);
 jewel(s,0,.583,.524,.107,.098,.054,c.honey,c.straw,6);
 for(let i=0;i<3;i++)vane(s,[.392,.574,.057],[.652+i*.063,1.142-.138*i,-.33],.092,.131,
    i===0?c.white:c.lime,c.green,c.straw);
}
function supperGuest(parent,index){
 const bird=index===2,c=supperInk;
 const root=branch(parent),torso=branch(root,0,.186,0),head=branch(torso,0,.972,.117);
 const [x,z,yaw]=supperChairs[index];
 root.position.set(x,.984,z);root.rotation.y=yaw;
 const s=new Sheet(false),eyes=[],arms=[];
 const paint=(sheet,node)=>{
    const m=model(sheet,{crease:.087,extra:'glow+=c*.238;'},node);
    m.castShadow=false;return m;
 };
 const coat=bird?c.blue:c.poppy,back=bird?c.lapis:c.wine;
 jewel(s,0,.287,0,.489,.609,.399,coat,back,11);
 jewel(s,0,.237,.272,.379,.43,.13,bird?c.white:c.cream,bird?c.ice:c.toast,8);
 for(let i=0;i<3;i++)jewel(s,0,.432-i*.124,.417,.041,.045,.034,c.straw,c.honey,6);
 // Small boots over the rim of the chair.
 for(const d of [-1,1]){
    jewel(s,d*.254,-.19,.436,.162,.139,.271,bird?c.orange:c.pine,bird?c.clay:c.coal,8);
    const node=branch(torso,d*.381,.461,.073),arm=new Sheet(false);
    const a=[0,0,0],b=[.133*d,-.285,.217],end=[.011*d,-.33,.551];
    spar(arm,a,b,.164,coat,back);
    spar(arm,b,end,.114,coat,back);
    jewel(arm,.063*d,-.31,.431,.151,.146,.089,c.honey,c.straw,6);
    jewel(arm,...end,.136,.148,.179,bird?c.iron:c.toast,bird?c.evening:c.wood,7);
    paint(arm,node);arms.push(node);
 }
 s.ring(11,.441,.548,.483,.71,bird?c.honey:c.green,bird?c.orange:c.yew);
 for(const d of [-1,1])vane(s,[0,.632,.427],[.216*d,.283,.552],.139,.053,
    bird?c.orange:c.lime,bird?c.honey:c.green,c.straw);
 paint(s,torso);
 const face=new Sheet(false);
 if(bird)supperPuffin(face);else supperMouse(face);
 paint(face,head);
 for(const d of [-1,1]){
    const eye=new Sheet(false);
    jewel(eye,0,0,0,.083,.134,.054,c.night,c.coal,8);
    jewel(eye,-.019,.048,.044,.031,.033,.019,c.white,c.cream,6);
    const m=paint(eye,head);m.position.set(d*.228,bird?.13:.107,bird?.51:.438);
    m.rotation.y=.324*d;eyes.push(m);
 }
 return {root,torso,head,eyes,arms,bird};
}
