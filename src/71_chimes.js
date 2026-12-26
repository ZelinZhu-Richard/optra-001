/* Bell metal has a low, slow hum and several much shorter upper modes.
   Their decays overlap, with a small beat about the first partial. */
function bronzeNote(pitch=122,weight=1,delay=0){
 if(!AC||muted||AC.state!=='running')return;
 noise(.222,.139*weight,'bandpass',1740,460,2.01,delay);
 tone(64,41,.39,.107*weight,'sine',delay);
 for(const [f,vol,tail] of [[.502,.116,4.83],[1,.14,5.47],[1.005,.069,4.6],[1.181,.04,2.38],
    [1.531,.027,2.93],[2.006,.038,3.62],[2.64,.032,1.88],[3.15,.026,1.48],[4.06,.028,.836],[6.22,.008,.68]]){
   tone(pitch*f*1.002,pitch*f,tail*Math.max(.38,Math.min(weight*1.26,1)),vol*weight,'sine',delay+.011,1);
 }
}
function gateVoice(n,sealed){
 if(!AC||muted||AC.state!=='running')return;
 noise(.279,.124,'bandpass',861,3572,.67,.014);
 const pitch=329.63*Math.pow(2,[0,4,9,7,4,7,12,11,7,11,16,12][n%12]/12);
 tine(pitch,.09,0,1.53);
 if(sealed){tine(pitch*1.5,.068,.093,2.04);tine(pitch*2,.047,.174,1.74);}
 else tone(pitch*.5,pitch*.51,.462,.037,'triangle',.025,1);
}
