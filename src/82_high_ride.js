/* Fold the fifth address into the existing pocket map. The flight
   trace comes from the ride itself, including the bend at the mill. */
function nightAtlas(pin,path){
 if(!supperOpen())return;
 const book=supperBook();
 if(!freeMora()&&(trip.focus===supper.id||nightFlying()||highFeet()===supper)){
    const curve=[];
    for(let t=0;t<nightSpan;t+=61){
       const q=nightLine(t);
       curve.push([q.x,q.z]);
    }
    curve.push([supper.x,supper.z]);
    path(curve,'#ffefbdca',7);path(curve,'#2f466b',3.8,[3,7]);
    for(const a of supperStars){
       const {x,z}=nightHoop(a);
       const diamond=[[x,z-4],[x+3,z],[x,z+4],[x-3,z],[x,z-4]];
       path(diamond,'#263453',8);
       path(diamond,book.stars&1<<a.i?'#ffc147':'#f4fffb',4);
    }
 }
 pin(supper.id,supper,book.home?'✓':supper.icon,supper.ink);
}
function supperGuide(){
 const b=supperBook(),r=nightFlying(),[bow,jump,use]=solarKeys();
 if(freeMora())return roamGuide();
 if(r){
    const lift=touchUI?'Beat':jump,free=touchUI?'Glide':padUI?'B':'Q';
    const fly='Steer left or right. '+lift+' lifts Mora through the high stars. '+free+' leaves her wing.';
    return r.back&&b.home?'Draw '+bow+' beside each lantern. Release on white to shoot through a closed shutter. '+fly:fly;
 }
 if(highFeet()!==supper){
    const go=touchUI?'Tap Ride':'Press '+use;
    if(highFeet()===highPost)return go+' on the centre seal to fly with Mora. Visit the counter to face her again.';
    return 'Meet Mora on the centre seal of the High Post. Her night flight passes seven stars on the way home.';
 }
 if(!b.open)return 'Walk up to the blue door. Knock three times and listen.';
 if(!b.home)return 'Find the empty chair at the table. Someone has set out a bowl for you.';
 if(supperGold()&&!b.secret)return 'A line of stars has appeared on the back of the letter. Take it to your chair.';
 if(b.post!==15)return 'Take the four replies back on Mora’s wing. Shoot each lantern as it opens, or release on white.';
 if(!b.secret)return 'Earn gold at all three addresses and find the seven stars. Bring the letter back to the table.';
 return 'Your chair is always here. Visit the family, or fly back to the High Post.';
}
function supperJournal(log){
 if(!supperOpen())return '';
 const b=supperBook(),sent=solarPop(b.post),stars=solarPop(b.stars);
 const moon=b.secret?'A night of our own':b.home?'A place for five':'Mora’s crossing';
 const starNames=supperStars.filter(q=>!(b.stars&1<<q.i)).map(q=>q.title);
 const papers=nightLamps.map(a=>{
    if(!(b.post&1<<a.i))return '';
    const seal=b.white&1<<a.i?'White seal':'Delivered';
    return `<li><b>${a.who} → ${a.title}</b><small>${seal}</small><q>${a.line}</q></li>`;
 }).join('');
 return `<div id="nightLeaf">
    <div class="cap">${stars} / 7 stars · ${sent} / 4 replies</div>
    <h3>${moon}</h3>
    <p>${supperGuide()}</p>
    <button data-dock="4" aria-pressed="${trip.focus===supper.id}">☾  The Supper House</button>
    ${b.flights?`<p>${b.flights} ${b.flights===1?'flight':'flights'} · Best crossing ${b.best} / 7</p>`:''}
    ${b.flights&&starNames.length?`<p><b>Missing stars</b> · ${starNames.join(', ')}</p>`:''}
    ${b.home&&!b.secret?`<p>The back of the letter needs three gold seals and seven stars. You have ${solarPop(log.gold)} seals and ${stars} stars.</p>`:''}
    ${b.post===15?`<p><b>Mora’s gift</b> · ${roamGuide()}</p>${nacreJournal()}`:''}
    ${sent?`<ol>${papers}</ol>`:''}
 </div>`;
}
