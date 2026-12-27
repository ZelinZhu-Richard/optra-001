/* One departure board serves the map, keyboard and thumb controls. */
function lineRow(icon){
 const riding=!!caravan.rider||!!caravan.call||!!caravan.duty,book=journal.line;
 const action=riding?'resume':mayCallLine()?'board':'track';
 const label=riding?'Resume':action==='board'?'Board':'Find bell';
 const time=i=>shiftTime(book.best[i])+(book.clean&1<<i?' ✦':'');
 const detail=book.wins?time(0)+(book.best[1]?'   ·   Expert '+time(1):'   ·   Expert unlocked'):
    book.lights?'Orra’s night shift':'Fly with the dragon';
 let html='<button class="waterSlip" data-line="'+action+'">'+icon('◈','#a93720')+
    '<span>The Lantern Line<small>'+detail+'</small></span><b>'+label+'</b></button>';
 if(mayReturnLine())html+='<button data-line="orra">'+icon('↶','#a93720')+
    '<span>Back to Orra</span><b>Car 1</b></button>';
 return html;
}
function useRailTicket(action){
 if(mode!=='pause'||!lineAllowed())return;
 if(action==='track'||action==='board'&&!mayCallLine()){
    track('train');return;
 }
 if(action==='resume'){resume();return;}
 if(action!=='board'&&(action!=='orra'||!mayReturnLine()))return;
 startSound();resume();
 if(!(action==='orra'?returnToOrra():callLine(true,CALM)))return;
 CAM.bearing=null;lineLensReset();moveCamera(1);draw(0);guidance(0);drawVane(0);fanHud();saveRun();
}
function lineBrief(){
 const b=journal.line,d=caravan.duty;
 if(d)return d.phase==='finish'?'You brought the light back. The Firefly Fan is yours.':
    'Turn gold sparks back with the fan. Jump the red thread and step clear of blue. Glide away to leave the shift.';
 if(caravan.call)return 'Catch the tassel and swing up onto the last carriage. Orra is waiting by the first lamp.';
 if(!b.wins)return 'The lamps are dark. Orra needs a second pair of hands on the last carriage. Help her or catch a breeze from any roof.';
 const gain=b.rise>0?'Best fan climb '+(b.rise*.01).toFixed(1)+' m. ':'Open your fan to raise a column of air. ';
 return gain+'Orra keeps your best time for each shift. A star marks a flawless run.';
}
function printTrain(c,path,map){
 const dots=lineCourse.dots,pts=[];
 for(let k=0;k<dots.length;k+=8)pts.push([dots[k].x,dots[k].z]);
 pts.push(pts[0]);
 path(pts,'#fff2d5ac',7);
 path(pts,'#862714af',3,[5,10]);
 const {joints,cars}=linePose(lineSkeleton(),lineDistance());
 path(joints.map(p=>[p.x,p.z]),'#fff7d8',16);
 path(joints.map(p=>[p.x,p.z]),'#7e3221',10);
 // Read the head and the lit carriages even on the small touch map.
 c.save();
 for(let i=0;i<lineCars;i++){
    const q=cars[i],lit=journal.line.lights&1<<Math.floor(i/3);
    c.save();c.translate(...map(q.x,q.z));c.rotate(Math.atan2(q.az,q.ax));
    c.fillStyle='#792619';c.fillRect(-11,-7,22,14);
    c.fillStyle=lit?'#ffdf63':'#f28655';c.fillRect(-8,-4,16,8);
    c.restore();
 }
 const q=joints[lineCars];
 c.translate(...map(q.x,q.z));c.rotate(Math.atan2(q.az,q.ax));
 c.beginPath();c.moveTo(24,0);c.lineTo(-6,-16);c.lineTo(1,0);c.lineTo(-6,16);c.closePath();
 c.lineWidth=5;c.strokeStyle='#fff7d8';c.stroke();c.fillStyle='#a73114';c.fill();
 c.restore();
}
function liftClothes(){
 shiftClothes();
 const on=mode==='play'&&!!caravan.call;
 if($('lineLift').hidden===on){
    show('lineLift',on);
    document.body.classList.toggle('lineBoarding',on);
 }
 if(on){
    const tick=caravan.call.tick;
    $('liftName').style.opacity=String(ss(165,217,tick)*(1-ss(413,512,tick)));
    $('liftSkip').hidden=tick<72;
 }
}
$('liftSkip').onclick=()=>{if(mode==='play'&&caravan.call)IN.grab=1;};
function linePrompt(sayKey){
 const r=caravan;
 liftClothes();
 if(r.call)return {target:null,obj:'',cap:'',call:''};
 if(r.duty)return shiftPrompt(r.duty);
 if(atLineStop()){
    if(touchUI){show('pGrab',true);setText('pGrab','Board');}
    return {target:null,cap:'Flyleaf Halt',obj:'The Lantern Line',
       call:sayKey('E','Board','Ring for the flying train')};
 }
 if(!r.rider&&!(r.grace>0&&P.state==='air'&&r.awake))return null;
 const q=r.rider||lineFloor(r.now,P.x,P.y,P.z,5,lineLens.foot);
 if(!q)return null;
 if(lineWaiting()){
    const wins=journal.line.wins;
    if(touchUI){show('pGrab',true);setText('pGrab',wins?'Play':'Help');}
    const again=wins&&(!touchHints()?sayKey('Shift + E','Expert','Expert'):'');
    const call=sayKey('E',wins?'Play':'Help',wins?'Take the night shift':'Help Orra light the train');
    return {target:null,cap:'The Lantern Line   ·   1 / 9',obj:wins?'Orra’s night shift':'The last flame',call:call+(again?'   ·   '+again:'')};
 }
 const car=q.car+1;
 if(r.through&&r.aboard<362&&r.rider){
    return {target:null,cap:'Special delivery  ·  Car '+journal.firstClass.car,
       obj:'Through ticket earned',call:''};
 }
 const cap='The Lantern Line  ·  '+car+' / 9';
 const obj=car===1?'The last carriage':car===9?'The dragon’s crown':Math.round(P.y)+' m above the sea';
 const call=car===1?sayKey('W','Move','Run towards the head'):
   car===9&&r.rider?sayKey('Space','Jump','Jump and glide in the dragon’s breath'):
   car===9||r.aboard>0&&r.aboard<497?
   P.state==='air'?sayKey('Space','Open','Open your letter'):sayKey('Space','Jump','Jump, then glide away'):'';
 return {target:null,cap,obj,call};
}
onLantern=(type,a)=>{
 lineSonic(type,a);
 if(type==='start'||type==='saved'||type==='free'){
    IN.cam=caravan.cam;IN.pitch=-.15;lineLensReset();
    sayT=0;sayLast='';$('say').classList.remove('on');
    noteT=0;$('note').classList.remove('on');
 }
 if(['start','free','off','win','light','saved','aboard'].includes(type)){
    saveT=6.11;liftClothes();
 }
 if(type==='bell'){
    CAM.bearing=null;CAM.flyleaf=0;
    sayT=0;sayLast='';$('say').classList.remove('on');
    noteT=0;$('note').classList.remove('on');
    liftClothes();
 }
 if(type==='land'&&!caravan.call){CAM.bearing=null;}
 if(type==='aboard'){
    lineLensReset();liftClothes();
    puff(P.x,P.y+.32,P.z,CALM?2:16,'star');
 }
};
