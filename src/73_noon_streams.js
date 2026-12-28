/* A knotted tail and four strips cut from the red ribbon of a parcel.
   Let neighbouring folds share both hinge and vertex. One band is
   wide enough to print a gilt border. The other runs through the holes. */
const orielStreamCount=15;
function orielSilk(g,index){
 const name='wake'+index+'q',tail=!index,wide=index<3;
 const n=orielStreamCount,c=orielInk;
 const width=k=>{
    const u=k/n;
    return tail?.487-.296*u:(wide?1.107:.376)*(.729+.325*Math.sin(u*Math.PI))*ss(1.03,.76,u);
 };
 for(let i=0;i<=n;i++){
    g.joint('root',name+i);
    g.flatY[g.map.get(name+i)]=i;
    if(i===0)continue;
    g.join(name+(i-1),name+i,S=>{
       if(tail){
          for(let m=0;m<7;m++){
             const pt=(v,k)=>[width(k)*Math.cos(v*TAU/7),k,width(k)*Math.sin(v*TAU/7)];
             S.gilt(i===n-1?.51:0).quad(pt(m,i-1),pt(m+1,i-1),pt(m+1,i),pt(m,i),
                i>=n-1?m%2?c.honey:c.gold:m<2?c.teal:m<4?c.lapis:c.night);
          }
       }else{
          const at=(w,k)=>[w*width(k),k,width(k)*(.058-.186*Math.abs(w))];
          for(const d of [-1,1]){
             S.gilt(.048).quad(at(0,i-1),at(d*.84,i-1),at(d*.84,i),at(0,i),
                wide?d>0?c.red:c.rust:d>0?c.flame:c.copper);
             S.gilt(1.06).quad(at(d*.84,i-1),at(d,i-1),at(d,i),at(d*.84,i),i%5?c.gold:c.light);
          }
          if(wide&&i%3===1)S.gilt(1.184).tri(at(-.338,i-1),[0,i,width(i)*.116],at(.338,i-1),c.light);
       }
    },(x,y)=>y>i-.5);
 }
 if(tail){
    g.joint(name+n,'tailLamp',0,0,0,S=>{
       S.gilt(1.148).hoop([0,.627,0],[0,1,0],.461,.097,c.gold);
       for(let j=0;j<9;j++){
          S.at(0,0,0,j*TAU/9);
          S.gilt(.55).wash(-1).strip([[0,.37,.185],[0,1.346,.693],[.13,2.376,.938],[.24,3.764+.91*hash2(j,2),.069]],
             [.21,.586,.394,0],[.236,.424,.353,0],[0,0,1],j%2?c.copper:c.gold,c.rust,c.honey);
       }
    });
 }
}
function orielThreads(g){
 for(let i=0;i<5;i++)orielSilk(g,i);
}
function orielFoldFrame(){
 const along=crewV(),lat=crewV(),front=crewV(),x=crewV(0,0,1),m=new THREE.Matrix4();
 const pts=Array.from({length:orielStreamCount+1},()=>crewV());
 return (j,b)=>{
    const n=orielStreamCount,t=b.t;
    const curl=t*.673+.49*Math.sin(t*.992),pounce=b.paw*.72;
    for(let i=0;i<5;i++){
       const k='wake'+i+'q',d=i%2?1:-1,wide=i<3;
       for(let q=0;q<=n;q++){
          const f=q/n,turn=t*2.761-f*6.831+i*1.093,wave=Math.sin(turn),rise=b.reach*(1-f*.46)+b.twist;
          let px,py,pz;
          if(!i){
             const a=f*4.256-.887+.288*Math.sin(curl-f);
             px=14.74*Math.sin(f*1.941)+3.03*Math.sin(f*1.791+curl)*f;
             py=-3.486+f*9.23+Math.sin(a)*6.19*f+Math.sin(turn*.617)*f*1.45;
             pz=-14.49-6.37*Math.sin(a)*f+f*f*5.01*Math.sin(curl);
          }else{
             const w=wide?1:.82;
             px=d*(3.44+f*(wide?15.34:17.34)+.163*wave+3.4*f*rise);
             py=-3.13+Math.sin(Math.PI*(1-f))*w*5.123+wave*(.67+1.252*f)-3.39*f+
                rise*(1.139+6.163*f)-pounce*f*2.91+(wide?0:1.561);
             pz=-3.41-f*(wide?4.847:7.27)+Math.cos(turn*.74)*f*2.383+rise*3.8;
          }
          const p=noonJoint(b,px,py,pz);pts[q].set(p.x,p.y,p.z);
       }
       x.set(Math.sin(b.yaw),.17,Math.cos(b.yaw));
       for(let q=0;q<=n;q++){
          const joint=j[k+q];joint.position.copy(pts[q]);
          along.copy(pts[Math.min(n,q+1)]).sub(pts[Math.max(q-1,0)]).normalize();
          lat.crossVectors(along,x).normalize();
          front.crossVectors(lat,along).normalize();
          m.makeBasis(lat,along,front);joint.quaternion.setFromRotationMatrix(m);
          if(i)joint.rotateY(.74*Math.sin(2.913*t-q*.623+i*.92));
       }
    }
 };
}
