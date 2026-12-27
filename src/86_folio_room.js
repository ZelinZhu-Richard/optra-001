function folioClockUI(d){
 const s=d.s;
 const fixed=!!s.frozen;
 if(d.pausedUI!==fixed){
    const play=$('foPlay');
    play.setAttribute('aria-label',fixed?'Play miniature':'Pause miniature');
    play.querySelector('use').setAttribute('href',fixed?'#iPlay':'#iHold');
    d.pausedUI=fixed;
 }
 const base=fixed&&d.scrubBase!=null?d.scrubBase:60*Math.floor(s.time/60);
 const bar=$('foTime');
 if(!fixed||document.activeElement!==bar)bar.value=String(s.time-base);
 const clock=fmtTime(s.time)+'.'+Math.floor((s.time%1)*10+.0000001)%10;
 setText('foMoment',clock);
 bar.setAttribute('aria-valuetext',clock);
}
function folioStatus(text){
 $('foNotice').hidden=!text;$('foLegend').hidden=!!text;
 if(text)setText('foNotice',text);
}
function folioEndPrint(d){
 if(!d.url)return;
 const url=d.url;
 if($('imageCard').src===url)$('imageCard').removeAttribute('src');
 setTimeout(()=>URL.revokeObjectURL(url),30000);
 d.url=null;
}
function folioStamp(d){
 const {s}=d;
 s.frozen=true;
 s.lean=s.yaw;s.pitch=s.tilt;s.zoom=s.magnify;
 folioClockUI(d);
 return folioPacket(s,d.view.data,CALM);
}
$('foPlay').onclick=()=>{
 const d=folioReader;if(!d?.s.look)return;
 d.s.frozen=!d.s.frozen;d.scrubBase=null;folioStatus('');folioClockUI(d);
};
$('foTime').oninput=()=>{
 const d=folioReader;if(!d?.s.look)return;
 const s=d.s;
 d.scrubBase??=60*Math.floor(s.time/60);
 s.frozen=true;s.time=d.scrubBase+Number($('foTime').value);
 folioStatus('');folioClockUI(d);
};
$('foTime').onblur=()=>{if(folioReader)folioReader.scrubBase=null;};
$('foLink').onclick=async()=>{
 const d=folioReader;if(!d?.s.look)return;
 const code=cardLinkCode(folioStamp(d));
 const link=location.origin+location.pathname+'#atlas='+code;
 try{
    await navigator.clipboard.writeText(link);
    if(d===folioReader)folioStatus('Link copied. It opens this miniature at this moment.');
 }catch{
    if(d===folioReader)folioStatus('Could not copy the link. The original PNG also opens in Deckle.');
 }
};
