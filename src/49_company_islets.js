/* From the water the outlying wards read as four different shorelines.
   No pair of circuits has the same tide, pitch or skyline. A rider can
   cut across everywhere, including between the roads. */
const CREW_ISLE=[
 // district, name, east, south, top, radius, form
 [2,'Loaf End',-141,184,10.44,24,'hearth'],
 [2,'Candle Orchard',-206,168,5.93,21,'copse'],
 [2,'The winter kiln',-236,88,21.7,27,'hearth'],
 [2,'Ash jetty',-229,22,5.26,22,'dock'],
 [3,'Water paper',139,191,5.02,25,'pool'],
 [3,'The violet steps',203,161,12.86,21,'copse'],
 [3,'Last Library',243,92,25.32,27,'archive'],
 [3,'The silent cloister',237,18,6.48,23,'pool'],
 [4,'Cloud seam',-238,-78,47.4,27,'loft'],
 [4,'Needle Point',-229,-151,63.12,21,'loft'],
 [4,'Whistler',-163,-184,39.76,31,'copse'],
 [4,'Blue ribbon hill',-92,-198,20.74,19,'loft'],
 [5,'The penny berth',239,-78,8.12,26,'dock'],
 [5,'Little breakwater',226,-150,5.08,20,'dock'],
 [5,'The foundry',163,-184,16.67,29,'forge'],
 [5,'Ebb watch',91,-201,22.84,21,'dock'],
 [0,'Folded sail',-67,213,7.12,13,'dock'],
 [0,'Sailor’s rest',77,228,6.31,15,'copse'],
 [7,'The last address',0,-276,21.37,25,'pool']
];
function crewIsleShape(r,n=12,squash=1){
 const p=[];
 for(let i=0;i<n;i++){
    const a=TAU*(i+.5)/n;
    p.push([Math.cos(a)*r,Math.sin(a)*r*squash]);
 }
 return p;
}
function crewIsland(f,id){
 const [town,name,x,z,y,r,type]=CREW_ISLE[id];
 f.zone=town;
 const n=type==='dock'?8:type==='archive'?16:12;
 const p={x,y,z,r,type,town,name,id,n};
 f.islets.push(p);
 const shelf=crewSlab(f,x,1.11+hash2(id,730)*1.289,z,crewIsleShape(r+4.5,n),
    {kind:'shoal',extra:p,yaw:.123});
 p.shelf=shelf.id;
 const s=crewSlab(f,x,y,z,crewIsleShape(r,n),{kind:'island',extra:p,base:shelf.y-.36,tag:name});
 p.main=s.id;
 const sign=x<0?1:-1;
 if(id<16){
    const u=.521*r,v=.472*r;
    if(type==='hearth'){
       crewTowerAt(f,x-u,y,z-v,3.51,11+id*3.07,'stack',1);
       crewTowerAt(f,x+u,y,z-v,2.65,8.318+id*2.97,'stack',0);
    }else if(type==='loft'){
       crewTowerAt(f,x-u,y,z+v*.757,3.79,9+id*.717,'wind');
    }else if(type==='pool'){
       for(const d of [-1,1])crewTowerAt(f,x+u*d,y,z+v,2.7,8.14,'pagoda',1);
    }else if(type==='archive'||type==='forge'){
       crewTowerAt(f,x+u,y,z-v,4.31,19.23,type==='archive'?'pagoda':'crane',1);
       crewHouseAt(f,x-u,y,z+v,9,9,9,0,type==='archive'?1:2);
    }else if(type==='dock'){
       crewTowerAt(f,x-u*.961,y,z-v,2.71,11.39,'crane',1);
       crewHouseAt(f,x+u,y,z+v,6.47,8.23,5,1,2);
    }
 }
 if(type==='pool'||type==='copse'||type==='loft'){
    const span=Math.min(5.63,r*.206);
    crewDisk(f,x,y+.061,z,span,{kind:type==='pool'?'pond':'garden',deep:.079,sides:12,pass:true});
 }
 const u=r-3.66;
 crewChimney(f,x+u*sign*.749,z-u*.38,y+(type==='loft'?31:22.3),3.12,'vent',y);
 const outer=x-sign*(r+10.16);
 crewChimney(f,outer,z,Math.max(30,y+11),5.961,'river');
 crewSoarPost(f,x-sign*(r-2.43)*.684,y+.31,z+(r-3.03)*.634,'rock');
 return p;
}
function crewIslandLink(f,a,b,type='high',width=5.33){
 const u=f.islets[a],v=f.islets[b];
 const angle=crewYaw(v,u);
 const cant=p=>p.r*Math.cos(Math.PI/p.n)-1.03;
 const post=(p,dir)=>({x:p.x+Math.sin(angle)*cant(p)*dir,y:p.y,z:p.z+Math.cos(angle)*cant(p)*dir});
 const start=post(u,1),end=post(v,-1);
 f.zone=v.town;
 if(type==='low'){
    // Stones become a wake at high water. Their outside steps return
    // above the tide before the next rise.
    const d=crewGap(start,end);
    const n=Math.max(4,Math.floor(d/4.87));
    for(let i=0;i<=n;i++){
       const t=i/n,j=Math.sin(t*TAU)*1.316;
       crewDisk(f,lerp(start.x,end.x,t)+Math.cos(angle)*j,1.812+.201*Math.cos(4.86*t),
          lerp(start.z,end.z,t)-Math.sin(angle)*j,width*.571,{sides:8,kind:'stone'});
    }
    return;
 }
 crewSpan(f,start,end,width,{kind:type==='high'?'boardwalk':'bridge',step:true,extraLength:.17});
}
function crewOutlying(f){
 for(const [id] of CREW_ISLE.entries())crewIsland(f,id);
 for(const [n,start,side] of [[2,0,1],[2,2,-1],[3,4,1],[3,6,1],[4,8,-1],[4,10,-1],[5,12,1],[5,14,-1]]){
    f.zone=n;
    const t=CREW_QUARTERS[n],p=f.islets[start];
    const alongX=start===2||start===6||start===8||start===12;
    const a=crewTownPt(n,alongX?t.w*.5*side:0,alongX?0:t.d*.5*side);
    const r=p.r*Math.cos(Math.PI/p.n);
    const b={x:alongX?p.x-r*side:p.x,y:p.y,z:alongX?p.z:p.z-r*side};
    crewSpan(f,a,b,5.794,{kind:'bridge',extraLength:.071});
 }
 for(const [u,v,type] of [[0,1],[1,2,'low'],[2,3],[4,5],[5,6],[6,7,'low'],
    [8,9],[9,10],[10,11],[12,13,'low'],[13,14],[14,15],[3,8,'low'],[7,12]]){
    crewIslandLink(f,u,v,type);
 }
}
