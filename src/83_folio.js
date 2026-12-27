/* The plates are a directory of the same world and its surviving mail.
   Reading a plate never opens a chapter or claims a save slot. */
const FOLIO_TABS=['Quire','Bellwater','Archive','Sky train','Tide Post','Ribbon','Kites','Flight','Pleat'];
function folioStory(page,record,crew){
 const go=record?'Continue adventure':'Start adventure',lit=!!record?.S?.done;
 const p=crew.port,mailed=p.archive?.clears;
 switch(page){
   case 0:return ['Island adventure',lit?'The lamp is lit. A new sea route waits at the foot of the mountain.':
     'Climb a paper mountain. Strike a match and ride the rising air to the lamp.',go,'Daily ascent'];
   case 1:return ['Party combat','Lead eight couriers into a flooded city. Combine their powers to ring all eight bells.',
     p.bells>1?'Return to Bellwater':'Visit Bellwater','The Drowned Press'];
   case 2:return ['Mounted pursuit',mailed?'Race the clock across the water. Beat two minutes to earn wings for Aster.':
     'Ride a stag across the bay. Board a walking post office and deliver fifty-seven birthday cards.',
      mailed?'Meet Mara again':'Meet Mara','Visit Bellwater'];
   case 3:return ['Interactive film','Take the night train across the clouds. When the sky breaks, reach for the controls.',
     'Board the train','Practice the rescue'];
   case 4:return ['Open ocean',lit?'Fold your letter into a skiff at any shore. Follow the bells to four distant islands.':
     'Light the summit lamp to unlock sailing. Try the sea on a playable postcard while the lamp is dark.',
     lit?go:'Play a postcard',lit?'Postcards':go];
   case 5:return ['Time trial','Dive around a flying ribbon of paper. Pass through the fold to race on the other side.',
     'Fly the ribbon','Play trailer'];
   case 6:return ['One or two players','Run a red thread through the Tailorbird’s wings. Free twenty kites above the flooded mill.',
     'Play with an ally','Local co-op'];
   case 7:return ['Flight & song','Fly from Bellwater to Mount Quire. Answer a call from the sky rays and they’ll show you the way.',
     'Fly the Sound','Visit the Hangar'];
   case 8:return ['The folding harbour',crew.pleat?.lit===15?
     crew.pleat.reply?'Visit the lamps again. Race the kite, try for gold or collect the four gliders.':
     'Ring the bell on the compass. Swim beneath a folded street to find a promise in a pearl.':
     'Fold a street to cross the harbour. Help four little lamps and collect a new glider at each market.',
     crew.pleat?.visited?'Return to Pleat':'Fly to Pleat','The Foldsmith'];
 }
}
function folioPageText(d){
 const page=d.s.page;
 const [mark,tale,start,alt]=d.routes?d.routes[page]:folioStory(page,d.record,d.crew);
 const ink=FOLIO_INKS[page];
 setText('foMark',ink[2]+'   /   '+mark);
 setText('foName',ink[3]);setText('foStory',tale);
 $('foGo').firstElementChild.textContent=d.routes?start[0]:start;setText('foAlt',d.routes?alt[0]:alt);
 for(const node of $('foNav').children){
    if(+node.dataset.plate===page)node.setAttribute('aria-current','page');
    else node.removeAttribute('aria-current');
 }
 d.bounds=true;
}
function folioMode(d,inspect){
 folioInspect(d.s,inspect);
 $('foInspect').setAttribute('aria-pressed',String(inspect));
 $('foInspect').lastElementChild.textContent=inspect?'Done':'Inspect';
 $('foInspect').querySelector('use').setAttribute('href',inspect?'#iX':'#iPlus');
 $('foRoom').hidden=!inspect;
 $('foInspect').setAttribute('aria-label',inspect?'Done':'Inspect');
 $('foBook').querySelector('h2').childNodes[1].textContent=inspect?FOLIO_INKS[d.s.page][3]:'World atlas';
 $('foLink').hidden=!/^https?:$/.test(location.protocol)||!navigator.clipboard?.writeText;
 $('foNotice').hidden=true;
 $('foLegend').hidden=false;
 if(inspect){folioClockUI(d);if(padUI)padFocus($('foPlay'));}
 else if(d.s.frozen&&!CALM)d.s.frozen=false;
 if(inspect)setText('foLegend',padUI?'Right stick to rotate   ·   Triggers to zoom':TOUCHY?'Drag to turn   ·   Pinch to zoom':'Drag to turn   ·   Scroll to zoom');
 $('foBook').classList.toggle('looking',inspect);
 d.bounds=true;
}
function folioMeasure(d){
 const r=$('foView').getBoundingClientRect();
 const {width,height}=r,edge=width<648?12:34;
 d.slot={width:Math.max(1,width-edge),height:Math.max(1,height-29),y:r.top+19};
 d.w=innerWidth;d.h=innerHeight;d.bounds=false;
}
