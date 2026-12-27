/* The wait is shared. While a moth is circling, time to the next
   echo takes precedence over the longer wait to recast. */
function crewGliderCue(q,a){
 const wing=q.book.pleat.wing,e=q.glider;
 if(!wing&&!e||!crewGliderAccess(q))return null;
 const wait=Math.max(0,(q.gliderNext||0)-q.t);
 const can=crewGliderReady(q,a);
 if(!a.glide&&!wait&&!e)return null;
 const m=CREW_GLIDERS[e?.i||wing];
 const color=crewColorHex(m.ink);
 if(can)return {name:m.art,label:touchUI&&!padUI?'Ready':crewWingDevice()[1],color,value:1};
 if(e?.i===4){
    const target=e.marks.find(k=>!k.hit);
    if(target){
       const boost=target.role!==crewRole(a),span=79-(q.t-target.at);
       return {name:boost?'Echo doubled':'Switch for ×2',label:boost?'×2':'↻',
          color:boost?'#ffec9d':'#edbeff',value:sat(span/79),accent:true};
    }
    if(e.left&&q.t-e.at<469)return {name:'Hits to echo',label:e.left+'',
       color:'#f2c4ff',value:sat(1-(q.t-e.at)/469)};
 }
 if(e&&e.i!==4&&q.t-e.at<e.span-26)
    return {name:m.art,label:e.i===3?e.beat+' / 4':'◆',color,value:sat(1-(q.t-e.at)/e.span)};
 if(!wait)return a.glide?{name:'Land to reset',label:'↓',color,value:1}:null;
 const goal=q.gliderStart??q.t;
 const value=sat(1-wait/Math.max(1,q.gliderNext-goal));
 return {name:m.name,label:Math.ceil(wait/120)+'s',color,value};
}
function crewGliderGauge(q,u,a,margin,slim,boss){
 const note=crewGliderCue(q,a);
 if(!note)return;
 const {c,h,w,scale:s,touch,compact}=u;
 const z=clamp(s,h<479?.791:.889,1.15);
 const line=slim?(boss?149:101):compact?92:133*s;
 const x=margin,y=Math.min(h*(touch?.47:.61),line+56*z);
 const size=Math.min(165*z,w*(slim?.439:.334));
 c.save();
 c.fillStyle='#061b2fe6';
 c.beginPath();c.roundRect(x,y-size*.11,size,35*z,8*z);c.fill();
 const cy=y-size*.11+15*z;
 crewGauge(c,x+6*z,cy+12*z,size-12*z,3.14*z,note.value,note.color,'#517288ae');
 crewLabel(c,note.name,x+9*z,cy,13.39*z,note.accent?note.color:crewHUDPaper,'left','Body',680,.44,size-57*z);
 crewLabel(c,note.label,x+size-9*z,cy,13.8*z,note.color,'right','Body',740,.62,41*z);
 c.restore();
}
function crewGliderTell(d,e){
 const m=CREW_GLIDERS[e.i];
 switch(e.type){
    case 'gliderWear':crewLiveWords(d,m.name+' equipped. '+m.move);return true;
    case 'sailCast':crewLiveWords(d,m.art+'. '+m.move);return true;
    case 'sailCross':crewLiveWords(d,'Both blades connected.');return true;
    case 'sailWind':crewLiveWords(d,'Hit stored. Switch courier for double power.');return true;
    case 'sailEcho':crewLiveWords(d,e.swap?'Double echo.':'Echo.');return true;
    case 'sailPulse':return true;
 }
 return false;
}
