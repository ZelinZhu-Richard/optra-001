/* Three contacts: quill against brass, brass against paper and a
   softer tail at the distant end of a returned wave. */
function edgeSound(kind,g){
 if(!AC||muted||AC.state!=='running')return;
 if(kind==='return'||kind==='deflect'){
    const hook=kind==='deflect',accent=hook?g.bright:g.perfect||g.kind===0;
    const v=accent?1:.73;
    tone(hook?259:308,62,.142,.115*v);
    noise(.084,.209*v,'bandpass',4290,1081,.714);
    tone(2161,1483,.084,.037*v,'triangle',.012,.122);
    noise(.292,.097*v,'highpass',760,3632,.669,.032);
    if(g.kind===0)paperDrum(.624,.139);
    if(hook)noise(.167,.113,'bandpass',843,1891,1.11,.087);
 }else if(kind==='breaker'||kind==='strike-lock'){
    paperDrum(kind==='breaker'?1:.624);
    noise(.133,.147,'highpass',3781,309,.59,.022);
 }else if(kind==='over'){
    noise(.174,.086,'bandpass',631,2937,.729);
 }else if(kind==='mora-hurt'||kind==='snagged'){
    tone(157,42,.293,.103);
 }
}
