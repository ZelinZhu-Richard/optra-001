/* The first beat of an interrupted Sun Road screening. Read the actual
   travelling wave. A still frame in the middle of a catch must keep the
   action the recorded courier has already committed to. */
function sunThreat(){
 const h=trip.high?.game,n=nacreFight();
 if(n?.state==='fight'){
    const a=nacreAttack(n);
    if(a.move!=='hook'||a.left<=0||nacreSafe(n,'hook'))return null;
    return {g:n,type:'Guard',id:n.turn,left:a.left,ready:a.soon,guard:n.guard>a.left,wait:n.wait};
 }
 if(h?.kind!==0&&h?.kind!==3||h.kind===3&&h.wait)return null;
 const b=h.kind===3,v=b?belfryWave(h):moraWarning(h);
 if(!v)return null;
 const high=b?v.q.high:v.high;
 const passed=high?h.cut>0&&h.cut+Math.max(0,Math.ceil(v.until))<=(b?(h.retries>=2?47:37):41):
    b?v.jumping:P.y-highPost.y>.48;
 return {g:h,type:high?'Parry':'Jump',id:b?h.next:h.cycle*4+v.index,left:v.until,ready:v.ready,guard:passed,wait:high&&h.cut};
}
function sunFirstBeat(){
 if(!solarPractice())return null;
 const a=sunThreat();
 if(!a||a.left>156||a.guard||a.wait||a.type==='Jump'&&a.left<12)return null;
 return {g:a.g,id:a.id,type:a.type,age:0,queued:false,done:false};
}
function sunStillHere(f){
 if(!f||f.done||!solarPractice())return null;
 const a=sunThreat();
 return a&&a.g===f.g&&a.id===f.id&&a.type===f.type&&!a.guard&&!a.wait?a:null;
}
// Only a voluntary handoff from the film gets this breath. At most one
// early press is carried to the first white band. No guessed button,
// free perfect return, modified collision window or saved simulation state.
function sunBreath(f,dt,hands){
 const a=sunStillHere(f);
 if(!a||hands.drop){f.done=true;return dt;}
 const jump=f.type==='Jump',press=jump?hands.jump:hands.grab||f.type==='Parry'&&hands.slash;
 if(press)f.queued=true;
 if(f.queued){
    if(a.ready||a.left<=(jump?18:0)){
       hands[jump?'jump':'grab']=1;
       f.done=true;
    }else if(jump)hands.jump=0;
    else hands.grab=hands.slash=0;
    return dt;
 }
 f.age+=dt;
 return dt*(.086+.914*ss(1.14,1.83,f.age));
}
