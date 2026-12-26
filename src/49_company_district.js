function crewBellwater(options={}){
 const f=crewLayers(358,.416);
 Object.assign(f,{roads:[],stops:[],pins:[],gusts:[],beams:[],houses:[],towers:[],
    parcels:[],stalls:[],trees:[],quays:[],ferries:[],islets:[],trophies:[],doors:[],nests:[],orders:[]});
 crewTownBases(f);crewTownWays(f);crewTownHouses(f);crewTownMonuments(f);crewOutlying(f);
 crewSlipways(f);crewMill(f);crewMillVents(f);crewTownStalls(f);crewFerrymansHouse(f);crewPlanGardens(f);crewTendBells(f);
 f.zone=0;f.arts=true;f.routes=true;
 f.sea=crewSeaAt(options.clock||0);crewMoveQuays(f,options.clock||0);
 f.before=crewTideTick;
 f.lift=(x,y,z,clock)=>crewUpwind(f,x,y,z,clock);
 return f;
}
