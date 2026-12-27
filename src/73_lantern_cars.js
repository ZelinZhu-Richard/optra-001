/* The nine mail coaches. Walls, tiled ledges and signboards share a
   print. Brass handwheels turn separately with the eccentric pins. */
function vermCoach(s){
 const {sumac,ox,red,scarlet,navy,black,pine,jade,honey,light,gold,cream,indigo,wick,dark}=vermInk;
 // Two stepped sills, with a folded keel under the suspended chassis.
 s.box(0,-3.85,0,13.62,5.16,7.64,ox,navy);
 s.box(0,-1.25,0,13.84,.41,8.97,navy,red);
 s.box(0,-1.56,0,13.93,.171,8.77,gold,honey);
 s.box(0,-6.25,0,14.32,.69,8.67,navy,gold);
 s.box(0,-6.71,0,14.41,.219,8.48,red,honey);
 s.box(0,-7,0,14.08,.33,7.92,black,navy);
 vermBody(s,[[-6.97,-5.97,2.18,1.27],[-4.57,-6.01,3.08,2.31],
   [4.57,-6.01,3.08,2.31],[6.97,-5.97,2.18,1.27]],[dark,navy,indigo,ox,honey,red,gold],12);
 s.box(0,-7.98,0,11.28,.608,1.71,pine);
 for(const sign of [-1,1]){
    const v=(x,y,z)=>[x,y,sign*z];
    const strip=(l,r,u,y,z,t,c)=>s.quad(v(l,u,z),v(r,u,z),v(r,y,t),v(l,y,t),c);
    const line=(x,y,z,w,h,c)=>strip(x-w*.5,x+w*.5,y-h*.5,y+h*.5,z,z,c);
    // The outside fascia and wavy rafter tips.
    strip(-6.9,6.9,-1.58,-.68,3.75,4.879,pine);
    strip(-6.9,6.9,-1.34,-1.19,4.69,4.76,gold);
    strip(-6.94,6.94,-1.02,-.89,4.78,5.086,red);
    strip(-6.96,6.96,-1.36,-1.02,4.78,4.78,navy);
    strip(-6.98,6.98,-1.238,-1.17,4.813,4.813,honey);
    for(let j=-7;j<=7;j++){
       const x=j*.936;
       s.tri(v(x-.23,-1.4,4.816),v(x+.23,-1.4,4.816),v(x,-.989,4.883),j%2?red:gold);
    }
    line(0,-3.85,3.828,13.51,4.36,sumac);
    line(0,-4.31,3.847,13.48,2.59,dark);
    line(0,-5.87,3.869,13.53,.218,red);
    // Five windows with luminous paper and a diamond lattice. The
    // centre opening carries a different round seal in every third car.
    for(let j=-2;j<=2;j++){
       const x=j*2.58,w=j===0?1.102:1.021;
       line(x,-3.592,3.88,w*2+.33,3.512,honey);
       line(x,-3.623,3.891,w*2+.16,3.36,navy);
       const corner=(a,b)=>v(x+a,-3.51+b,3.939);
       s.quad(corner(-w,1),corner(w,1),corner(w,-.86),corner(-w,-.86),j===0?light:wick);
       s.quad(corner(-w,-.86),corner(w,-.86),corner(w,-1.39),corner(-w,-1.39),cream);
       s.quad(corner(-w*.71,1.364),corner(w*.71,1.364),corner(w,1),corner(-w,1),light);
       line(x,-3.41,3.986,.101,2.86,ox);
       for(const k of [-1,1])line(x+k*w*.713,-3.515,3.969,.093,2.601,ox);
       line(x,-4.38,4.006,w*2,.097,sumac);
       line(x,-2.691,4.011,w*2,.102,sumac);
       for(const k of [-1,1]){
          const a=x+w*k*.733;
          s.quad(v(a,-2.72,4.044),v(a,-2.91,4.044),v(x,-2.234,4.044),v(x,-2.126,4.044),sumac);
       }
       s.quad(v(x-.57,-3.55,4.048),v(x,-4.14,4.048),v(x+.57,-3.55,4.048),v(x,-2.96,4.048),red);
       s.quad(v(x-.32,-3.55,4.073),v(x,-3.88,4.073),v(x+.32,-3.55,4.073),v(x,-3.22,4.073),gold);
       line(x,-5.253,4.101,2.417,.148,gold);
       line(x,-5.47,4.128,2.47,.29,pine);
    }
    for(let j=0;j<6;j++){
       const x=(j-2.5)*2.58;
       s.box(x,-3.762,sign*3.991,.218,4.31,.333,red);
       s.box(x,-1.97,sign*4.04,.45,.58,.49,jade,gold);
       s.box(x,-2.28,sign*4.08,.47,.105,.49,gold);
       s.box(x,-5.6,sign*4.019,.35,.52,.37,navy,gold);
    }
    // Gold bumper and a varnished footing. A long scale at each end
    // breaks the parallel lines of the coach when the train banks.
    line(0,-6.38,4.394,13.67,.097,gold);
    for(const j of [-1,1]){
       vermPlume(s,v(j*4.71,-1.399,4.27),v(j*6.61,-1.128,5.113),v(j*7.875,.554,6.1),.563,.397*sign,
        [gold,honey,light,ox]);
       vermPlume(s,v(j*3.98,-5.68,4.027),v(j*6.31,-5.71,4.83),v(j*7.42,-4.36,5.12),.434,.443*sign,
        [red,ox,gold,honey]);
    }
    s.box(0,-7.021,sign*3.58,12.48,.527,.42,navy);
    s.box(0,-7.65,sign*3.1,10.416,.363,.37,honey);
    s.box(0,-7.322,sign*3.042,10.916,.278,.43,black);
    for(const a of [-1,0,1]){
       s.box(3.05*a,-6.98,sign*2.97,.63,1.77,.87,sumac);
       s.box(3.05*a,-7.74,sign*2.97,.62,.257,.91,gold);
    }
 }
}
function vermHinge(s){
 const {navy,black,indigo,honey,red}=vermInk;
 s.box(0,-3.74,0,4.31,4.598,6.14,navy);
 for(let i=-3;i<=3;i++){
    s.box(i*.429,-3.727,0,.2,4.61,6.593,Math.abs(i)===3?honey:indigo);
 }
 s.box(0,-6.341,0,4.612,.478,5.61,black);
 s.box(0,-.943,0,3.874,.47,7.33,red,navy);
}
function vermWheel(s){
 const {navy,black,red,scarlet,honey,gold,light,jade,pine}=vermInk;
 // Wheels are cut in XY. The drive shaft is parallel to local Z.
 const n=20;
 for(let j=0;j<n;j++){
    const point=(f,r,z)=>[Math.cos(f*TAU/n)*r,Math.sin(f*TAU/n)*r,z];
    for(const d of [-1,1]){
       for(const [r,a,col] of [[1.62,1.48,black],[1.487,1.357,gold],[1.364,1.11,red],[1.12,1.016,honey]]){
          s.quad(point(j,r,.23*d),point(j+1,r,.23*d),point(j+1,a,.23*d),point(j,a,.23*d),col);
       }
    }
    for(const [r,c] of [[1.62,navy],[1.016,scarlet]]){
       s.quad(point(j,r,-.23),point(j+1,r,-.23),point(j+1,r,.23),point(j,r,.23),c);
    }
    if(j%2)continue;
    s.quad(point(j-.32,.31,0),point(j+.32,.31,0),point(j+.26,1.152,0),point(j-.26,1.152,0),gold);
    s.quad(point(j,.31,.023),point(j-.22,.31,.023),point(j-.22,1.11,.023),point(j,1.11,.023),honey);
 }
 vermRod(s,[[0,0,-.44,.26],[0,0,-.32,.47],[0,0,.32,.47],[0,0,.44,.26]],[pine,jade],9);
 vermRod(s,[[0,0,-.52,.185],[0,0,.52,.185]],[gold,light],8);
 vermRod(s,[[.7,0,-.5,.167],[.7,0,.5,.167]],[gold,light],6);
}

function vermRoll(parent,cloth){
 const group=(fn,n,cast=false)=>{
    const s=new Sheet(false);fn(s);return vermBatch(parent,cloth,s,n,cast);
 };
 const carts=group(vermCoach,9,true),joints=group(vermHinge,8);
 const wheels=group(vermWheel,36);
 const rod=group(s=>s.box(0,0,0,8.75,.29,.149,vermInk.honey,vermInk.light),18);
 const m=new THREE.Matrix4(),v=new THREE.Matrix4(),o=new THREE.Matrix4();
 function pose(bed,time,travel=null){
    const phase=-(travel??(time*lanternSpeed+caravan.offset))/1.616;
    const c=.7*Math.cos(phase),d=.7*Math.sin(phase);
    let wi=0,bi=0;
    for(let k=0;k<9;k++){
       const frame=bed.cars[k];
       if(k)joints.setMatrixAt(k-1,vermMatrix(m,bed.joints[k]));
       carts.setMatrixAt(k,vermMatrix(m,frame));
       if(travel===null&&camera.position.distanceToSquared(frame)>186*186)continue;
       for(const sign of [-1,1]){
          for(const x of [-4.25,4.25]){
             v.makeRotationZ(phase).setPosition(x,-7.54,sign*3.98);
             wheels.setMatrixAt(wi++,o.multiplyMatrices(m,v));
          }
          v.makeTranslation(c,-7.54+d,4.42*sign);
          rod.setMatrixAt(bi++,o.multiplyMatrices(m,v));
       }
    }
    wheels.count=wi;rod.count=bi;
    for(const part of [carts,joints,wheels,rod])part.instanceMatrix.needsUpdate=true;
 }
 return pose;
}
