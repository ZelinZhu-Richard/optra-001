/* The map carries the next invitation, never a new objective. Players
   following another letter keep its compass until they pick a post. */
function firstPostRow(){
 if(!canChallenge(0)||freeMora()||journal.wick?.wake)return '';
 const ride=!!journal.duels.kite;
 if(!ride&&!journal.wick?.fall)return '';
 return `<button class="firstPost" ${ride?'data-blackfin':'data-contest="0"'}>
    <i class="seal" aria-hidden="true"><svg viewBox="0 0 32 22">
      <path d="M0 0 11 6 16 4 21 6 32 0 26 12 21 14 16 21 11 14 6 12ZM8 6 14 12 12 8ZM24 6 18 12 20 8Z" fill-rule="evenodd"/>
    </svg></i>
    <span>${ride?'Blackfin':'Free Vesper'}</span><b>${ride?'Ride Vesper':'Duel'} →</b>
 </button>`;
}
function firstPostInvite(fall){
 const small=fall.save<0?'She caught your spark.':'She shielded your letter.';
 return `<button class="firstPostPrint" data-contest="0">
   ${firstPostWoodcut()}
   <span><small>Flyleaf Beach · Duel</small>
     <strong>Free Vesper</strong>
     <span>${small} The ink caught her.</span>
     <b>Earn Tailwind <svg aria-hidden="true"><use href="#iArrow"/></svg></b>
   </span>
 </button>`;
}
/* A two-colour sky, cut paper feathers and two loops of overprinted
   vermilion. The plate fits against the right edge even at large type. */
function firstPostWoodcut(){
 const feather=(x,y,a,b,t,u,shade)=>`<path fill="#0d2037" d="M${x} ${y}L${t} ${u} ${a} ${b}Z"/>
   <path fill="${shade}" d="M${x} ${y}L${t} ${u} ${(a+x)*.5} ${(y+b)*.5}Z"/>
   <path fill="#ffce66" d="M${lerp(x,t,.35)} ${lerp(y,u,.35)}L${t} ${u} ${lerp((x+a)*.5,t,.67)} ${lerp((y+b)*.5,u,.67)}Z"/>`;
 const glints=[[101,76,3],[181,84,6],[219,109,2],[202,145,4],[287,29,6],[329,139,4],[359,21,3],[405,59,4],[392,130,8],[441,96,3],[368,164,3]];
 return `<svg class="vesperCut" viewBox="0 0 470 192" preserveAspectRatio="none" aria-hidden="true">
   <defs>
     <linearGradient id="vesperDusk" x2="0" y2="1"><stop stop-color="#bb5051"/><stop offset=".37" stop-color="#ff9b51"/><stop offset=".72" stop-color="#ffcd74"/><stop offset="1" stop-color="#d63a24"/></linearGradient>
     <linearGradient id="postNight"><stop stop-color="#112940"/><stop offset=".21" stop-color="#17283d" stop-opacity=".87"/><stop offset=".55" stop-color="#46293f" stop-opacity="0"/></linearGradient>
   </defs>
   <path fill="url(#vesperDusk)" d="M0 0H470V192H0Z"/>
   <path fill="#e36f44" d="M66 95 177 74 127 78 267 61 149 51 213 48 41 30ZM399 86 470 69V58L367 77 438 73Z"/>
   <path fill="#ffe698" d="M46 104 224 92 172 101 271 103 67 112ZM389 38 470 26V30L409 40 470 37V38L368 46ZM378 116 470 104 470 111Z"/>
   <circle fill="#fff4bf" cx="286" cy="85" r="76"/>
   <circle fill="none" stroke="#ffe89a" cx="286" cy="85" r="80"/>
   <path fill="#b24c39" d="M0 128 185 105 171 114 195 118 239 140 281 143 345 134 369 119 380 124 395 113 422 101 470 87V192H0Z"/>
   <path fill="#65313a" d="M0 102 153 104 208 136 308 152 357 138 395 137 445 112 470 116V192H0Z"/>
   <path fill="#fe9c4e" d="M0 142 229 143 319 148 434 138 470 145V183H0Z"/>
   <path fill="#ffdc83" d="M140 148 354 149 280 155 316 159 228 173 268 159 168 151 254 151ZM360 158 428 152 386 158Z"/>
   <path fill="#1b2437" d="M0 101 147 123 188 148 275 149 228 154 197 155 218 169 306 172 368 164 407 152 397 151 438 140 470 117V192H0Z"/>
   <path fill="#1b2437" d="M413 151 423 127 424 95 430 95 434 126 446 144ZM417 103H437L432 107H420ZM417 95 425 86 427 78 428 87 437 95ZM420 96H422V104H420ZM432 96H434V104H432Z"/>
   <path fill="#fff6c4" d="M427 93 430 99 427 105 424 99Z"/>
   ${glints.map(([x,y,r])=>`<path transform="translate(${x} ${y}) scale(${r})" fill="#fff8dd" d="M0-1 .2-.15 1 0 .2.15 0 1-.2.15-1 0-.2-.15Z"/>`).join('')}
   <g fill="#15233c">
     <path d="M254 105 203 46 106 11 195 31 213 20 274 72Z"/>
     ${feather(221,39,220,63,91,3,'#364573')}
     ${feather(228,40,238,73,120,30,'#284574')}
     ${feather(221,49,250,92,153,54,'#52497c')}
     ${feather(240,70,250,97,196,77,'#336094')}
     <path d="M262 93 212 26 181 24 219 57 252 100Z"/>
     <path fill="#4867a4" d="M261 79 208 24 229 54 229 47 247 79Z"/>
     <path fill="#ffd775" d="M269 84 213 20 225 27 279 79ZM226 53 212 43 254 86Z"/>
     ${feather(293,85,279,103,409,95,'#4a5891')}
     ${feather(295,91,274,102,388,119,'#384b74')}
     ${feather(299,89,278,97,354,134,'#3e5f98')}
     <path d="M241 90 255 69 313 67 338 87 283 114 253 116Z"/>
     <path fill="#b6512f" d="M245 96 261 111 311 95 291 112 265 121Z"/>
     <path fill="#ffe594" d="M253 109 271 105 288 111 307 100 274 119Z"/>
     <path d="M265 90 309 40 366 49 443 15 403 73 302 97 268 110Z"/>
     ${feather(345,47,363,70,475,4,'#445288')}
     ${feather(356,54,343,77,456,34,'#3a5290')}
     ${feather(354,59,330,82,431,58,'#3866a2')}
     ${feather(346,60,321,90,412,81,'#1b4977')}
     ${feather(317,73,294,98,379,102,'#304878')}
     <path d="M268 88 312 39 376 47 344 71 350 74 307 91 310 95 265 111Z"/>
     <path fill="#4367a2" d="M265 88 312 39 376 47 329 54 338 60 303 59Z"/>
     <path fill="#fed371" d="M258 87 310 37 322 41 310 42 267 86ZM296 81 340 63 317 76 329 75 295 88Z"/>
     <path fill="#749abe" d="M286 76 326 55 315 68Z"/>
     <path fill="#f9a642" d="M312 43 319 48 309 51 303 49Z"/>
     <path d="M234 114 230 86 257 68 286 60 276 72 292 72 274 96 285 94 255 112 245 115Z"/>
     <path fill="#335684" d="M230 87 257 68 286 60 250 83Z"/>
     <path fill="#fcd371" d="M229 88 269 78 251 96 235 94Z"/>
     <path d="M231 91 261 84 247 100 230 102Z"/>
     <path fill="#fff6ca" d="M237 92 250 90 244 96 240 96Z"/>
     <path fill="#fffada" d="M233 87 226 90 219 104 225 116 234 103 246 97Z"/>
     <path fill="#ffbf45" d="M230 91 219 104 225 116 228 101 247 98Z"/>
     <path fill="#cc4b26" d="M229 101 245 98 233 104 225 116Z"/>
     <path fill="#fbcd77" d="M262 99 253 109 260 112 270 103Z"/>
     <path fill="#d5381e" d="M262 102 257 108 260 110 266 104Z"/>
   </g>
   <path fill="none" stroke="#691635" stroke-width="5" d="M23 154Q212 46 206 26T189 44Q182 85 211 74L231 35M336 48Q361 93 339 95T319 67Q332 29 366 51T489 105M318 58Q333 139 466 183"/>
   <path fill="none" stroke="#ff3c1b" stroke-width="2.3" d="M23 153Q212 45 206 25T189 43Q182 84 211 73L231 34M336 47Q361 92 339 94T319 66Q332 28 366 50T489 104M318 57Q333 138 466 182"/>
   <path fill="#feffcd" d="M334 57 337 69 349 72 337 74 334 86 332 74 321 72 332 69ZM198 58 200 64 206 66 200 67 198 74 196 67 189 66 196 64Z"/>
   <path fill="url(#postNight)" d="M0 0H470V192H0Z"/>
 </svg>`;
}

/* The first kite can also be cast from the path to Vesper. Make room
   for her call there, until the player pins a destination or casts. */
function firstPostNear(){
 if(!journal.wick?.fall||journal.duels.kite||!canUseGifts()||P.state!=='ground'||P.on||
    P.fade||P.stun>0||P.burning||P.carry||P.match>0||P.tumble>0||trip.noon||lineRide.mask||
    !['lamp','none','court0'].includes(trip.focus))return false;
 const p=guardiansHome[0];
 const d=distanceTo(P,p);
 if(d>10.508||activeDelivery()||atCarbonSignal()||atLineStop()||pickupTarget()||readyGrate())return false;
 return d<3.24||Math.cos(CAM.yaw-Math.atan2(P.x-p.x,P.z-p.z))>.654;
}
const hawkCalls=new WeakMap();
function firstPostVoice(){
 if(hawkCalls.has(journal))return;
 hawkCalls.set(journal,true);
 const p=guardiansHome[0];
 sfx('hawkCry',p.x,p.y+3.76,p.z);
}
