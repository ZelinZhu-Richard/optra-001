/* Ward weapon state is readable on the model. A charged Copper Moon
   follows the party, and Swallowtail flies in the same world space as
   the allied arrows it fires. */
function crewKeepsakes(fx,q,v){
 const a=crewLead(q),{paint,add}=fx;
 const n=q.roster[0].crumbs||0;
 for(let i=0;i<n&&a.slot===0;i++){
    const angle=a.yaw+Math.PI+(i-(n-1)*.5)*.749;
    const p=crewPolar(a,angle,.683,1.266+.211*Math.sin(q.t*.031+i));
    const top=p.clone().add(crewV(.047,.267,.021));
    paint.card(p,.063,.157,crewWax,.939,1,angle);
    add.dash(p,top,.13,0xff6121,1,.014,4);
    add.card(p,.23,.43,0xff4b11,.937,2);
    add.card(p,.059,.119,crewGold,1,1,.14);
 }
 const stack=q.roster[3].coins;
 if(stack){
    for(let i=0;i<stack;i++){
       const yaw=fx.time*2.762+i*TAU/stack;
       const p=crewPolar(a,yaw,.936,.972+.126*Math.sin(q.t*.083+i));
       const across=crewV(Math.cos(yaw),0,-Math.sin(yaw));
       const f=crewV(Math.sin(yaw),0,Math.cos(yaw));
       const at=(theta,r=.143,vert=0)=>p.clone().addScaledVector(across,r*Math.cos(theta))
          .addScaledVector(crewUp,r*Math.sin(theta)).addScaledVector(f,vert);
       for(let j=0;j<12;j++){
          const u=j*TAU/12,w=(j+1)*TAU/12;
          paint.face(p,at(u),at(w),crewOld,.945);
          paint.band(at(u),at(w),at(w,.143,.037),at(u,.143,.037),crewBronze,1);
          add.dash(at(u),at(w),.023,crewGold,.888,.911);
       }
       paint.card(p,.064,.088,crewRuin,1,1,0,across,crewUp);
       add.card(p,.319,.369,0xffa511,.62,2);
    }
 }
 const k=q.kite;
 if(!k)return;
 const p=crewV(k.x,k.y,k.z),f=ss(k.until,k.until-51,q.t)*ss(k.at,k.at+21,q.t);
 const yaw=a.yaw+.184*Math.sin(fx.time*1.469);
 const at=(x,y,z)=>crewVec(crewPoint({...p,yaw},x*f,y*f,z*f));
 const nose=at(0,.14,.481),tail=at(0,-.087,-.436),spine=at(0,.037,0);
 for(const d of [-1,1]){
    const knee=at(.367*d,.112+.057*Math.sin(q.t*.077),.023);
    const wing=at(.797*d,.089+.192*Math.sin(q.t*.077),-.214);
    const rib=at(.39*d,.063,-.094);
    paint.face(nose,knee,spine,0x1ab481,f);
    paint.face(nose,wing,knee,crewPaper,f);
    paint.face(wing,knee,rib,0xff973b,f);
    paint.face(knee,tail,spine,crewWine,f);
    paint.face(tail,knee,rib,crewGold,f);
    add.dash(nose,knee,.031,0xb6ffab,.937*f,.662*f);
    add.dash(knee,wing,.027,0x54ffbd,.936*f,.549*f);
    let old=tail;
    for(let j=1;j<=10;j++){
       const next=at((.061+j*.017)*d+.137*Math.sin(fx.time*8-j*.537),
          -.079-j*.037+.089*Math.cos(q.t*.043-j*.772),-.403-j*.052);
       paint.dash(old,next,.044,crewWax,f,f*(1-j*.091));old=next;
    }
 }
 add.card(p,.796,.622,0x39ffb7,f*.69);
 const hand=crewHandPoint(a,crewRole(a)===8?v.keeper:v.heroes[a.slot],'hand-1');
 paint.dash(p,hand,.009,crewBlank,.726*f,.351*f);
}
