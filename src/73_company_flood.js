/* Twenty names on one sheet. Each child can signal the players, hold
   a loop and land on the dry balcony without adding another draw. */
const CREW_FLOOD_TONES=[0xb32428,0xf28b1f,0x0d847b,0x24436d,0xd04865,0x562e5c,0x377662];
function crewFloodCoat(S,i,c,skin,hair){
 const kid=i===19;
 const collar=i%3?0xffcb5e:0x99efda;
 S.lathe([[.294,.235,.204,0,0,crewOld],[.343,.272,.226,0,0,c],
    [.393,.266,.221,0,0,c],[.782,.202,.157,0,0,c],[.94,.217,.146,0,0,collar],[1,.114,.093]],9,c);
 for(let j=0;j<3;j++)S.jewel(0,.811-.161*j,-.169-j*.019,.029,.029,.036,crewGold,5,3);
 S.jewel(0,1.142,0,.254,.256,.237,skin,9,6);
 S.jewel(0,1.273,.061,.269,.209,.237,hair,9,6);
 for(const d of [-1,1]){
    S.jewel(.225*d,1.108,0,.048,.074,.062,skin,5,4);
    if(!kid)S.jewel(.097*d,1.143,-.217,.023,.034,.02,crewEdge,5,4);
    else S.line([[.061*d,1.198,-.232],[.096*d,1.207,-.212],[.139*d,1.202,-.184]],.009,0x63332a,5);
    S.jewel(.142*d,1.092,-.18,.044,.017,.026,0xc56244,6,3);
    S.jewel(.216*d,1.223,-.067,.077,.124,.096,hair,5,5);
    if(i%4===0)S.jewel(.248*d,1.198,.208,.115,.131,.113,hair,7,4);
 }
 if(!kid)S.line([[-.056,1.053,-.209],[0,1.038,-.221],[.062,1.057,-.205]],.01,0x612536,4);
 if(i%3===1||kid){
    S.lathe([[1.224,.286,.276,0,0,crewOld],[1.294,.29,.298,0,0,c],
       [1.456,.222,.24,0,.046,c],[1.507,.038,.041]],9,c);
    S.jewel(0,1.511,.033,.078,.066,.083,crewPaper,6,4);
    S.jewel(0,1.297,-.285,.074,.041,.043,crewGold,6,4);
 }else if(i%3===0){
    S.lathe([[1.255,.416,.379,0,0,crewOld],[1.302,.384,.352,0,0,0xe6a53a],
       [1.361,.251,.245,0,0,crewGold],[1.474,.206,.221,0,0,crewGold],[1.495,.014,.018]],11,crewGold);
 }else{
    S.jewel(.018,1.283,-.161,.19,.088,.111,hair,7,5);
    S.hoop([0,.992,0],[0,1,.219],.191,.047,c,11,4);
 }
 if(kid){
    S.rod([.156,.906,-.106],[-.174,.369,-.189],.036,.061,0x5b2b1b,5);
    S.box(-.23,.473,-.158,.212,.201,.138,0x924027,crewOld);
    S.jewel(-.237,.468,-.239,.049,.038,.029,crewGold,6,4);
    S.hoop([0,.986,0],[0,1,.14],.161,.042,0xffecac,11,4);
    S.strip([[.147,.947,.041],[.321,.917,.291],[.674,.853,.491]],
       [.05,.071,.092],[.026,.027,.014],[0,1,0],0xffecac,crewOld,crewGold);
 }
}
function crewFloodPeople(){
 return crewTailor('twenty-at-needle-point',g=>{
    g.joint(null,'roll');
    for(let i=0;i<20;i++){
       const c=i===19?0xe52b28:CREW_FLOOD_TONES[(i*5)%7];
       const skin=[0xf4b47d,0xbf724b,0x894634,0xffdab2,0xdf9261,0xaa5c3f][(i*5+1)%6];
       const hair=[0x462334,0x1f1c32,0xf8ba51,0x762b21,0x332036][i%5];
       const child=g.joint('roll','c'+i,0,0,0,S=>crewFloodCoat(S,i,c,skin,hair));
       if(i===19){
          g.joint(child,'letterEyes',0,1.143,0,S=>{
             for(const d of [-1,1]){
                S.jewel(.097*d,0,-.217,.027,.039,.021,0x18232e,9,6);
                S.jewel(.097*d,-.012,-.227,.022,.022,.017,0x167070,7,4);
                S.jewel(.094*d,.003,-.232,.016,.029,.011,0x0a283a,7,5);
                S.jewel(.091*d-.006,.016,-.241,.009,.01,.006,0xffffff,6,5);
             }
          });
          g.joint(child,'letterSmile',0,1.061,-.216,S=>{
             S.line([[-.044,.003,.006],[0,-.006,-.005],[.044,.003,.006]],.009,0x702233,6);
             S.jewel(0,-.006,-.005,.034,.006,.008,0x53192d,7,5);
          });
       }
       for(const d of [-1,1]){
          g.joint(child,'hand'+d+'_'+i,d*.179,.843,0,S=>{
             S.rod([0,0,0],[d*.127,-.316,.008],.102,.072,c,7);
             S.rod([d*.127,-.316,.008],[d*.14,-.364,-.018],.084,.078,crewFoil,6);
             S.jewel(d*.143,-.403,-.041,.072,.087,.076,skin,6,4);
          });
          g.joint(child,'boot'+d+'_'+i,d*.1,.422,0,S=>{
             S.rod([0,0,0],[.021*d,-.299,0],.078,.057,crewOcean,7);
             S.rod([.019*d,-.213,0],[.021*d,-.35,0],.081,.074,crewEdge,6);
             S.jewel(.021*d,-.355,-.039,.084,.074,.132,crewEdge,7,4);
          });
       }
    }
 },0xe6321d);
}
