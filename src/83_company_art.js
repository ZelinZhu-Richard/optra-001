/* Shapes from the courier's die set. The same element marks appear
   in the gear list, the chemistry guide and the combat gauges. */
const CREW_DIES={
 canopy:'M2 13a10 10 0 0 1 20 0l-3-1-3 1-4-1-4 1-3-1-3 1M12 2v2m0 0q-4 3-4 9m4-9q4 3 4 9m-4-1v7a2 2 0 0 1-4 0',
 crane:'M3 7l5 2 3 4 1-10 4 7 6-2-4 6 3 4-11-2-5-5H1l2-4M11 13l5-3m-4 4 6 .2-5 5',
 lark:'M12 2Q14 2 14 7L22 10V13L14 12 13 18 17 20V22L12 21 7 22V20L11 18 10 12 2 13V10L10 7Q10 2 12 2ZM7 2H17',
 fold:'M3 15 12 4 21 15 12 12Z M12 12V20M6 11l6 9 6-9',
 dive:'M5 4l7 7 7-7M3 11l9 9 9-9',
 climb:'M5 20l7-7 7 7M3 13l9-9 9 9',
 roll:'M16 12l4 2 2-5M20 14A9 9 0 1 0 18 19 M8 11h7l-3 4Z',
 mirror:'M3 4l9-2 9 2v6q0 6-9 12-9-6-9-12ZM12 6l1.5 3.5L17 11l-3.5 1.5L12 16l-1.5-3.5L7 11l3.5-1.5Z',
 octavo:'M2 4l5 2 5-1 5 1 5-2-2 6v4a8 8 0 0 1-16 0v-4ZM5 11a3 3 0 1 0 6 0 3 3 0 1 0-6 0Zm8 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0ZM8 10v1m8-1v1m-5 4 1 2 1-2',
 eight:'M12 1L15 8L21 3L16 10L23 12L16 14L21 21L14 16L12 23L10 16L3 21L8 14L1 12L8 10L3 3L10 8Z M12 8L15 12L12 16L9 12Z',
 piston:'M5 13 3 9a2 2 0 0 1 3-2l1 1V5a1.8 1.8 0 0 1 3.5 0v2-3a1.8 1.8 0 0 1 3.5 0v3-2a1.8 1.8 0 0 1 3.5 0v4-1a1.7 1.7 0 0 1 3.4 0v4l-3 5H8l-3-4ZM7 17h12v5H7Zm4-7 2 2-2 2-2-2Z',
 lance:'M2 22 17 7m-7 2 5 5M13 8l4 4 5-10-9 6ZM7 13l-4-1m8 5 1 4',
 orrery:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM2 18c4 5 24-11 19-13S-1 15 2 18ZM12 8l1.6 2.4L16 12l-2.4 1.6L12 16l-1.6-2.4L8 12l2.4-1.6Z',
 gong:'M20 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-5 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM16 6l4-4 2 2-4 4m-3 1-3 3',
 print:'M8 2h14v14h-4V6H8ZM2 8h14v14H2ZM6 15l3-4 3 4-3 4Z',
 chart:'m2 5 6-3 8 3 6-3v17l-6 3-8-3-6 3ZM8 2v17m8-14v17',
 bell:'M5 10c0-9 14-9 14 0v5l2 2v1H3v-1l2-2Zm7-8v2M9 20a3.5 3.5 0 0 0 6 0M6 14h12',
 ember:'M14 2c.8 5.2-4 6-4 9 0 1.2.7 2 1.7 2.8-3.3-.5-4.6-2.7-4.2-5.5C4.2 11.8 3 14.2 4.9 18.1A8 8 0 0 0 12 22c5.2 0 8.4-3.2 8-8.1C19.8 10 17.2 7 14 2Zm-.9 11.7c-3.1 2.7-4.2 4.4-2.7 7m3.5-.1c1.8-1.7 1.2-3.8.1-5.4',
 wind:'M2 9h10c3 0 3.5-5 0-5-1.4 0-2 1-2 1M5 12h14c3.6 0 3.5-5.5.2-5.5-1.2 0-2 .5-2.4 1.5M3 15h10c4 0 3.4 5.8.1 5.8-1.8 0-2.5-1.1-2.5-2.3M7 18H4',
 ink:'M12 2c-.4 4.1-7.9 9-7.9 13.2A7.5 7.5 0 0 0 12 22a8 8 0 0 0 8.1-7.4c0-4.4-7-10-8.1-12.6ZM8 13c-1.4 2.5.2 5.2 2.3 5.6M15.6 6l3.2-3.2m-2.9 12 1.8 1.8m-1.8-1.8-1.8-1.8m1.8 1.8-1.8 1.8m1.8-1.8 1.8-1.8',
 brass:'M12 2v2m-7 6c0-3.7 3-6 7-6s7 2 7 6v4l2 3H3l2-3zM9 20c1.2 2.3 4.8 2.3 6 0M5 14h14M12 7l2 2.5L12 12l-2-2.5z',
 sword:'m19.4 2 2.6.1-.9 4.4L9 17l-2-2.5ZM4 12l8 8M3 21l5-5M2 19l3 3',
 bow:'M3 3c9.3 1.1 6.2 5.3 12.3 5.7C16 15 20 12 21 21L3 3ZM2 22 21.5 2.5m-.4 5 .4-5-5 .4M3 16l3.4-2.1m1.6 7.2L10 18',
 knives:'M3 2c.4 7.8 3.5 10.7 13 16l2-2C9 9.3 7 6 3 2ZM13 20l7-7m-3 4 4 4M9 11 4 8c.2 3.3 1.5 6.4 6 10m1 1 2 3M4 21l5-5',
 anchor:'M12 6a2 2 0 1 1 .02-4.01A2 2 0 0 1 12 6Zm0 0v16m-5-12h10M2 13c.5 5.1 4 6.3 10 9 6-2.7 9.5-4 10-9m-20 0 5 2m15-2-5 2',
 sigil:'M12 1.6 15 9l7.5 3-7.5 3-3 7.4L9 15l-7.5-3L9 9Zm0 5-1.4 4L7 12l3.7 1.4L12 17l1.4-3.6L17 12l-3.6-1.4ZM4 4l1.6 1.6m12.8 0L20 4m0 16-1.6-1.6M4 20l1.6-1.6',
 dash:'M2 12h9L6 18l15-8H11l6-7-15 9ZM3 16h2m11 0h4M6 6h4',
 jump:'M5 12 12 4l7 8m-14 6 7-8 7 8M12 12v9',
 lock:'M4 9V4h5m6 0h5v5M9 20H4v-5m16 0v5h-5M12 7l5 5-5 5-5-5z',
 sun:'M12 2v3m10 7h-3m-7 7v3M5 12H2m3-7 2 2m10 10 2 2M5 19l2-2M17 7l2-2M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8Z',
 pawl:'M2 7h9m5 0h6M2 17h4m5 0h11M16 7a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0ZM11 17a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0Z',
 seal:'M5 14a8 8 0 1 1 14 0l1 8-5-2-3-4-3 4-5 2Zm7-9 1.7 3.4L17 10l-3.3 1.4L12 15l-1.7-3.6L7 10l3.3-1.6z',
 study:'M12 3c-7 0-10 3-10 8s4 8 10 8c2 0 4.4-.5 5.2-1l4 2-1.1-4c1.2-1.6 2-2.7 2-5 0-5-5.1-8-10.1-8Zm-2.1 5.4a2.2 2.2 0 1 1 3.5 1.6L12 11.5m0 3v.1',
 close:'M5 5l14 14M5 19 19 5',
 back:'M10 5l-7 7 7 7M3 12h18',
 ok:'m4 13 5 5L20 6',
 right:'M14 5l7 7-7 7M21 12H3',
 guard:'M12 2 3 6c0 7 1.1 11.5 9 16 7.9-4.5 9-9 9-16ZM12 6v12'
};
const crewToneID=['ember','wind','ink','brass'];
const crewArmID=['sword','bow','knives','anchor','piston','lance','orrery','gong','canopy'];
function crewIcon(name){
 const content=CREW_DIES[name]?`<path d="${CREW_DIES[name]}"/>`:`<use href="#i${name}"/>`;
 return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${content}</svg>`;
}
const crewColorHex=n=>'#'+n.toString(16).padStart(6,'0');
const crewStyle=i=>`--tone:${crewColorHex(crewCharacter(i).color)};--cloth:${crewColorHex(crewCharacter(i).cloth)};--shine:${crewColorHex(crewCharacter(i).bright)}`;
const crewIndex=i=>String(i+1).padStart(2,'0');
function crewTime(ticks,small=false){
 const s=ticks/120,n=Math.floor(s/60);
 return n+':'+String(Math.floor(s%60)).padStart(2,'0')+(small?'':'.'+String(Math.floor((ticks%120)/1.2)).padStart(2,'0'));
}
function crewFaceArt(i){
 if(i===8)return '<span class="crFace crIroPrint" aria-hidden="true" style="'+crewStyle(8)+'"></span>';
 return `<span class="crFace" aria-hidden="true" style="${crewStyle(i)};--cell:${i*100/(CREW_ROSTER.length-1)}%;--spread:${CREW_ROSTER.length*100}%"></span>`;
}
function crewPlate(flags,label='ribbons'){
 return `<span class="crSeals" aria-label="${crewCount(flags)} out of 3 ${label}">${[0,1,2].map(i=>`<i class="${flags&(1<<i)?'gold':''}"></i>`).join('')}</span>`;
}
function crewButton(action,label='',icon='',classes='',extra=''){
 return `<button type="button" data-cr="${action}" class="${classes}" ${extra}>${icon?crewIcon(icon):''}${label}</button>`;
}
const crewRound=(action,icon,label)=>crewButton(action,'',icon,'crRound',`aria-label="${label}" title="${label}"`);
const crewPrime=(action,label,icon='right')=>crewButton(action,`<b>${label}</b>${crewIcon(icon)}`,'','crMain');
function crewSigil(){
 return `<svg class="crCrest" viewBox="-40 -40 80 80" aria-hidden="true">
   <g fill="none" stroke="#fee6b6" stroke-width="1"><circle r="32"/><circle r="27" stroke-dasharray="1 3.24"/><path d="M-40 0h80M0-40v80"/></g>
   ${CREW_CAST.map((h,i)=>`<g transform="rotate(${i*90})"><path d="M1 0 15-17 0-32-10-18Z" fill="${crewColorHex(h.color)}"/><path d="M1 0 0-32 15-17Z" fill="${crewColorHex(h.bright)}"/></g>`).join('')}
   <path d="M-8 0 0-8 8 0 0 8Z" fill="#391f28" stroke="#ffe0a3"/><circle r="3" fill="#ffe0a3"/>
 </svg>`;
}
