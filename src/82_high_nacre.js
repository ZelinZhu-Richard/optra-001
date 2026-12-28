const nacreInvite=()=>nacreLog()?.cuts?'Resume the rescue':nacreLog()?.wins?'Replay the rescue':'Answer the bell';
function nacreGuide(){
 const [bow,jump,use]=solarKeys();
 const call=freeMora()?'':'Call Mora with '+moraKey()+'. ';
 const auto=touchUI?'Guide':use;
 const go=freeMora()?.leg&&moraOnCourse(freeMora())?'':call+'Choose '+auto+' in flight to follow the bell. ';
 const guard=touchUI?'Guard':use;
 return go+'On white, '+guard+' returns a hook. '+(touchUI?'Beat':jump)+' clears low chains. Steer clear of high or side sweeps. Shoot the open brass clasp with '+(padUI?'RB':bow)+'.';
}
function nacreJournal(){
 const book=nacreLog();
 const records=[book?.best&&'Best time '+solarTime(book.best),book?.clear&&'No lights lost',book?.pearls&&'All white shots'].filter(Boolean);
 const title=book?.cuts?book.cuts+' / 3 cables cut':book?.wins?'Nacre is free':'A bell above Windrow Shore';
 return `<p><b>${title}</b> · ${book?.wins?'In free flight, dive and beat your wings for a pearl wake. ':''}${nacreGuide()}</p>
    <button data-dock="nacre" aria-pressed="${trip.focus===nacreSite.id}">◎  ${nacreInvite()}</button>
    ${records.length?`<p>${records.join(' · ')}</p>`:''}`;
}
