let minuteLab=null;
async function minuteLaboratory(d){
 const post=!!d?.post;
 if(!d||d.busy||minuteLab||(post?!d.post.pane||d.post.play||d.post.printing:!d.menu))return;
 const lab=minuteLab={d,post,job:null,url:null,choices:[],leave:false};
 setText('minuteLabName',post?'The Last Post':'The Minute Mail');
 setText('minuteLabInfo',post?'Save the 90-second film or a photograph. Drop the original on Deckle’s title screen to take control.':
    'Watch the whole minute as a video. Drop the original MP4 on Deckle’s title screen to enter at this frame.');
 const menu=$('minuteSize');
 menu.replaceChildren();show('minuteSetup',false);show('minutePreview',false);show('minuteWork',false);
 setText('minuteStatus','Checking local film formats…');
 $('minuteCover').disabled=false;$('minuteMake').disabled=true;
 setText('minuteMake','Make MP4');show('minuteMake',true);
 $('minuteLab').showModal();
 for(let i=0;i<printSizes.length;i++){
    const spec=printSizes[i],codec=await filmOptions(spec);
    if(minuteLab!==lab)return;
    if(!codec)continue;
    const key=lab.choices.length;
    lab.choices.push({codec,spec});
    menu.add(new Option(spec.height+'p  ·  '+spec.rate+' fps',String(key)));
    if(i===1||!key)menu.value=String(key);
 }
 if(!lab.choices.length){
    setText('minuteStatus','This browser can print a playable photograph. Making an MP4 needs a local H.264 encoder.');
    show('minuteMake',false);return;
 }
 show('minuteSetup',true);minuteCodec();
 $('minuteMake').disabled=false;
 if(padUI)padFocus($('minuteMake'));
}
function minuteCodec(){
 if(!minuteLab)return;
 const choice=minuteLab.choices[+$('minuteSize').value];if(!choice)return;
 const audio=!!choice.codec.audio;
 $('minuteMusic').disabled=!audio;$('minuteMusic').checked=audio&&!muted;
 setText('minuteStatus',audio?'Keep this tab open while the frames are being drawn. Playback lasts '+(minuteLab.post?'90 seconds.':'exactly one minute.'):
    'This browser exports a silent MP4. Keep the tab open while it renders.');
}
function minuteLabBack(){
 if(minuteLab?.job){
    minuteLab.leave=true;minuteLab.job.cancel=true;
    setText('minuteStatus','Stopping the film…');
 }else $('minuteLab').close();
}
function clearMinuteLab(){
 const l=minuteLab;if(!l)return;
 if(l.job){l.leave=l.job.cancel=true;return;}
 minuteLab=null;
 const p=$('minutePreview');
 if(l.url){p.pause();p.removeAttribute('src');p.load();setTimeout(()=>URL.revokeObjectURL(l.url),30000);}
 if(l.d===minuteDesk&&padUI)padFocus($('minuteMovie'));
 if(l.post&&l.d===companyDesk&&padUI){
    const button=$('crPage').querySelector('[data-post="movie"]');
    if(button)padFocus(button);
 }
}
async function minuteMakeFilm(){
 const l=minuteLab;
 if(!l)return;
 if(l.job){l.job.cancel=true;setText('minuteStatus','Stopping the film…');return;}
 if(l.url){
    const a=document.createElement('a');a.href=l.url;a.download=l.post?'Deckle-The-Last-Post.mp4':'Deckle-The-Minute-Mail-'+l.d.reel.at+'.mp4';
    document.body.append(a);a.click();a.remove();setText('minuteStatus','Look for '+a.download+' in your downloads.');return;
 }
 const choice=l.choices[+$('minuteSize').value];if(!choice)return;
 const {spec,codec}=choice,audio=$('minuteMusic').checked?codec.audio:null;
 const d=l.d,j=l.job={post:l.post,minute:!l.post,room:d,cancel:false};
 d.busy=true;show('minuteSetup',false);show('minuteWork',true);
 const meter=$('minuteWork');meter.value=0;
 $('minuteCover').disabled=true;setText('minuteMake','Cancel');
 const progress=(i,n,mix)=>{
    if(j.cancel)return;
    const bank=l.post&&audio?.101:0;
    meter.value=mix==null?bank+(1-bank)*i/n:bank*mix;
    const note=mix==null?'Mixing the score…':'Mixing the score  ·  '+Math.round(mix*100)+'%';
    setText('minuteStatus',!i?note:i===n?(l.post?'Binding the eight scenes…':'Sealing the eight decisions…'):'Drawing frame '+i+' of '+n+'  ·  '+Math.round(100*i/n)+'%');
 };
 try{
    const render=l.post?recordLastPost:recordMinute;
    const file=await render(j,spec,{...codec,audio},progress);
    if(j.cancel)return;
    $('minutePreview').src=l.url=URL.createObjectURL(file);
    show('minutePreview',true);setText('minuteMake','Save MP4');
    setText('minuteStatus','Playable film  ·  '+spec.height+'p  ·  '+(file.size/1e6).toFixed(1)+' MB'+(audio?'  ·  Stereo':'  ·  Silent'));
 }catch{
    setText('minuteStatus',j.cancel?'Film stopped. Your frame is restored.':'The encoder stopped. Try a smaller film or save a PNG.');
    show('minuteSetup',true);setText('minuteMake','Make MP4');
 }finally{
    d.busy=false;l.job=null;$('minuteCover').disabled=false;show('minuteWork',false);
    if(l.leave){if($('minuteLab').open)$('minuteLab').close();else clearMinuteLab();}
 }
}
$('minuteMovie').onclick=()=>minuteLaboratory(minuteDesk);
$('minuteMake').onclick=minuteMakeFilm;
$('minuteSize').onchange=minuteCodec;
$('minuteDismiss').onclick=minuteLabBack;
$('minuteCover').onclick=()=>{
 const l=minuteLab;if(!l||l.job)return;
 $('minuteLab').close();
 if(l.post)crewLastSave(l.d);else minutePrint(l.d);
};
$('minuteLab').addEventListener('cancel',e=>{e.preventDefault();minuteLabBack();});
$('minuteLab').addEventListener('close',clearMinuteLab);
