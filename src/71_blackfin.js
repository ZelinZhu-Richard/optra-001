/* A low, buckling paper horn. A quicker version of the same call crosses
   the tower. The high edge of the catch is deliberately much quieter. */
function finHorn(power,side,span){
 const t=AC.currentTime;
 const pan=AC.createStereoPanner?.();
 if(pan){
    pan.pan.setValueAtTime(side,t);
    pan.pan.linearRampToValueAtTime(-.384*side,t+span*.67);
    pan.connect(OUT);
 }
 for(const [n,weight,offset] of [[1,.093,0],[1.516,.058,.048],[2.027,.024,.028],[3.682,.013,.068]]){
    const horn=AC.createOscillator(),a=t+span*offset,gain=AC.createGain();
    const f=horn.frequency,g=gain.gain;
    horn.type=n>2?'sine':'triangle';
    f.setValueAtTime(58*n,a);
    f.exponentialRampToValueAtTime(154*n,a+.214*span);
    f.exponentialRampToValueAtTime(119*n,a+.383*span);
    f.exponentialRampToValueAtTime(138*n,a+.432*span);
    f.exponentialRampToValueAtTime(46*n,a+span);
    g.setValueAtTime(0,a);
    g.linearRampToValueAtTime(weight*power,a+.124*span);
    g.linearRampToValueAtTime(weight*power*.734,a+.417*span);
    g.exponentialRampToValueAtTime(.0001,a+span);
    horn.connect(gain);gain.connect(pan||OUT);gain.connect(WET);
    horn.start(a);horn.stop(a+span+.01);
 }
 noise(.841*span,.139*power,'lowpass',570,124,.88,.014);
 noise(.58*span,.061*power,'bandpass',1690,241,1.5,.093);
}
function finSound(f,q){
 const heard=f.heard||0,t=q.t;
 let now=0;
 if(t>=-1.918)now|=1;
 if(t>=16.012)now|=64;
 if(t>=21.926)now|=2;
 if(t>=24.67)now|=4;
 if(t>=26.356)now|=8;
 if(!q.save&&sparkWindow(q)===2)now|=16;
 if(q.save)now|=32;
 const strike=now&~heard;
 if(!strike)return;
 f.heard=heard|now;
 hillVoices(()=>{
    if(strike&1)finHorn(.749,.72,1.41);
    if(strike&64&&t<16.451)guardianVoice(0,.566);
    if(strike&2){
       noise(1.294,.23,'highpass',420,2970,.816);
       noise(1.87,.312,'bandpass',376,1261,.81,.137);
       finHorn(1.113,-.69*q.side,1.827);
    }
    if(strike&4)guardianVoice(0,.72);
    if(strike&8){
       for(let j=0;j<3;j++)tone(158-j*4,42,.226,.128,'triangle',j*.346);
    }
    if(strike&16){
       const reed=scaleFor();
       tine(reed(12),.059,0,.54);tine(reed(14),.046,.062,.527);
    }
    if(strike&32){
       noise(.147,.198,'highpass',1673,301,.728,.049);
       tone(950,121,.201,.045,'triangle',.095,.28);
    }
 });
}
