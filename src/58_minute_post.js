/* DM1. Nine bits per scene. Values 0–492 are playable input ticks,
   493 lends the control to the pilot, 494 never presses. The whole film,
   including shutter time, version and CRC, needs exactly eighteen bytes.
   Only decisions can travel. A stamp is always played back into existence. */
const minuteBytes=18;
function minutePack(hands,shutter=0){
 if(hands?.length!==8||!Number.isInteger(shutter)||shutter<0||shutter>MIN_END)return null;
 const out=new Uint8Array(minuteBytes),view=new DataView(out.buffer);
 out.set([68,77,1]);view.setUint16(3,shutter,true);
 for(let j=0;j<8;j++){
    const u=hands[j];
    if(!minuteValid(u))return null;
    const code=u===MIN_AUTO?493:u===MIN_MISS?494:u-MIN_START;
    out[5+j]=code;out[13]|=(code>>8)<<j;
 }
 view.setUint32(14,cardCrc(out,0,14));
 return out;
}
function minuteUnpack(b){
 if(!(b instanceof Uint8Array)||b.length!==minuteBytes||b[0]!==68||b[1]!==77||b[2]!==1)return null;
 const view=new DataView(b.buffer,b.byteOffset,b.byteLength);
 const shutter=view.getUint16(3,true);
 if(shutter>MIN_END||view.getUint32(14)!==cardCrc(b,0,14))return null;
 const hands=new Uint16Array(8);
 for(let j=0;j<8;j++){
    const code=b[5+j]|((b[13]>>j)&1)<<8;
    if(code>494)return null;
    hands[j]=code===493?MIN_AUTO:code===494?MIN_MISS:code+MIN_START;
 }
 return {hands,shutter};
}
function minuteCode(hands,t=0){
 const b=minutePack(hands,t);return b?cardLinkCode(b):'';
}
function minuteReadCode(code){
 if(typeof code!=='string'||!/^[a-zA-Z0-9_-]{24}$/.test(code))return null;
 try{return minuteUnpack(Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0)));}
 catch{return null;}
}
/* An unvisited cut has no result. The first new press replaces only its
   own scene. Rehearsing the middle of the film leaves the ending intact. */
function minuteStrip(hands=minutePilot()){
 if(!minutePack(hands))return null;
 return {hands:Uint16Array.from(hands),proof:new Uint8Array(8),at:0,m:null};
}
function minuteScene(r,index){
 if(!r.m||r.m.index!==index){
    r.m=null;
    r.m=minuteTake(index);
 }
 return r.m;
}
const MIN_PRINT=705;
function minuteResult(r){
 const m=r.m;
 if(!m||r.hands[m.index]!==m.hand)return 0;
 return m.step>=MIN_PRINT?r.proof[m.index]:m.seal?2:0;
}
function minuteShow(r,t){
 if(!Number.isFinite(t))return false;
 const at=clamp(Math.floor(t),0,MIN_END),i=minuteIndex(at);
 const m=minuteScene(r,i);
 if(!minuteSeek(m,at-i*MIN_CUT,r.hands[i]))return false;
 r.at=at;
 // Once the action has landed, keep it if the viewer jumps straight
 // to another shot. Replacing the action still clears this mark.
 if(m.seal)r.proof[i]=2;
 else if(m.step===MIN_CUT)minuteProof(r);
 else if(m.step>=MIN_PRINT&&!r.proof[i]){
    // The thermal and bridge take almost all seven seconds to arrive.
    // Resolve the actual final state, then return to the shutter. This
    // gives the verdict time on screen without guessing from an altitude.
    const u=m.step;
    minuteProof(r);
    minuteSeek(m,u,r.hands[i]);
 }
 return true;
}
function minuteProof(r){
 const m=r.m;
 if(m.step!==MIN_CUT||m.hand!==r.hands[m.index])minuteSeek(m,MIN_CUT,r.hands[m.index]);
 r.proof[m.index]=m.seal?2:1;
 return m.seal;
}
function minuteCross(r,at){
 if(!Number.isFinite(at))return false;
 if(r.m&&minuteIndex(at)>r.m.index)minuteProof(r);
 return minuteShow(r,at);
}
function minuteChoice(r,index,t){
 if(!Number.isInteger(index)||index<0||index>=8||!minuteValid(t))return false;
 if(r.hands[index]!==t){
    r.hands[index]=t;r.proof[index]=0;
 }
 return true;
}
function minuteScore(r){
 let guided=0,seals=0,attempts=0,checked=0;
 for(let i=0;i<8;i++){
    if(!r.proof[i])continue;
    checked++;
    if(r.hands[i]===MIN_AUTO)guided++;
    else{
       if(r.hands[i]!==MIN_MISS)attempts++;
       if(r.proof[i]===2)seals++;
    }
 }
 return {checked,seals,attempts,guided};
}

/* Until the first input, waiting hands the decision to Tuck. That input
   puts every untouched shot that follows into the player's hands.
   Preserve retakes and the future choices of a visiting film. */
function minuteAudience(hands){
 const reel=minuteStrip(hands);
 if(!reel)return null;
 return {reel,auto:!hands,shared:!!hands,own:new Uint8Array(8),warm:-1};
}
function minuteLend(d,auto){
 const r=d.reel,i=Math.floor(r.at/MIN_CUT),t=r.at-i*MIN_CUT;
 d.auto=!!auto;
 for(let k=i;k<8;k++){
    if(d.own[k]||r.proof[k]||k===i&&t>MIN_LATE)continue;
    const h=r.hands[k];
    if(h===MIN_MISS||h===MIN_AUTO)minuteChoice(r,k,d.auto?MIN_AUTO:MIN_MISS);
 }
}
function minuteSlot(d){
 const r=d.reel,i=Math.floor(r.at/MIN_CUT),t=r.at-i*MIN_CUT;
 if(i>=8)return 'home';
 const u=r.hands[i];
 if(u!==MIN_MISS&&minutePulse(u)<t)return u===MIN_AUTO?'pilot':'taken';
 if(t>MIN_STOP)return 'missed';
 if(t<MIN_START)return 'ready';
 return t<MIN_EARLY?'early':t<=MIN_LATE?'gold':'late';
}
function minuteHand(d){
 const slot=minuteSlot(d);
 if(slot!=='early'&&slot!=='late'&&slot!=='gold')return false;
 const r=d.reel,i=minuteIndex(r.at),t=r.at-i*MIN_CUT;
 d.own[i]=1;
 minuteChoice(r,i,t);
 // A shared recording retains every other scene, including the pilot.
 if(d.auto&&!d.shared)minuteLend(d,false);
 return true;
}
function minuteRedo(d,i){
 if(!Number.isInteger(i)||i<0||i>7)return false;
 d.own[i]=0;d.reel.proof[i]=0;
 return minuteChoice(d.reel,i,MIN_MISS);
}
function minuteCredit(d){
 let own=0,medals=0;
 const {proof,hands}=d.reel;
 for(let i=0;i<8;i++){
    if(d.own[i]&&hands[i]!==MIN_AUTO&&hands[i]!==MIN_MISS&&proof[i]){
       own++;if(proof[i]===2)medals++;
    }
 }
 return {own,medals};
}

/* Keep only completed, successful actions by this player. An imported
   take can help someone learn a shot, but it cannot fill an empty one. */
function minuteKeep(d){
 const h=d.reel.hands.map((v,i)=>d.own[i]&&d.reel.proof[i]===2&&v!==MIN_AUTO?v:MIN_MISS);
 const medals=h.reduce((n,v)=>n+(v!==MIN_MISS),0);
 return medals?{medals,code:minuteCode(h)}:null;
}
function minuteSaved(slot){
 if(!slot||!Number.isInteger(slot.medals)||slot.medals<1||slot.medals>8)return null;
 const x=minuteReadCode(slot.code);
 if(!x||x.shutter||x.hands.includes(MIN_AUTO)||x.hands.filter(h=>h!==MIN_MISS).length!==slot.medals)return null;
 return x;
}
