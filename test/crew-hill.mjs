import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
const read=key=>fs.readFileSync(new URL('../src/'+key+'.js',import.meta.url),'utf8');
// Construct the actual joints and pivot offsets of the island courier.
const doll=read('66_courier').split('/* A narrow silk')[0];
const ink=read('12_solids').split('const SX =')[0];
const source=[
 'const scene=new THREE.Scene(),paper=()=>new THREE.MeshBasicMaterial();',
 ink,doll,read('65_bookmark')
].join('\n');
const c=rigBoot({source,exports:['TK','moveBookmark','makeBookmark']});
const {THREE:T,crewV:V,TK}=c;
const p=(node,x=0,y=0,z=0)=>node.localToWorld(V(x,y,z));
const near=(a,b,epsilon=1e-6)=>assert.ok(a.distanceTo(b)<epsilon,'gap '+a.distanceTo(b));
const attach=()=>{
 const r=c.crewHillRig();
 TK.body.add(r.mesh);
 return r;
};
const finite=r=>{
 r.mesh.updateWorldMatrix(true,true);
 for(const j of Object.values(r.j))assert.ok(j.matrixWorld.elements.every(Number.isFinite),j.name);
};

test('the island outfit follows the old grips, elbows and boot positions through every rotation',()=>{
 const r=attach(),j=r.j,J=TK.j;
 assert.ok(r.mesh.isSkinnedMesh&&!r.mesh.geometry.groups.length);
 assert.equal(r.mesh.skeleton.bones.length,Object.keys(j).length);
 assert.ok(r.mesh.geometry.attributes.position.count<66000);
 for(let f=0;f<=720;f++){
    const a=f*Math.PI/180;
    TK.root.rotation.set(.87*Math.cos(a*3),a,2*a,'YXZ');
    TK.body.scale.set(1+.1*Math.cos(a),1+.15*Math.sin(a*3),1);
    TK.body.rotation.set(.25*Math.sin(2*a),.178,-.3*Math.cos(a));
    J.torso.rotation.set(-.46*Math.cos(a*2),Math.sin(a*3),.431*Math.cos(a*1.43));
    J.head.rotation.set(.21*Math.cos(a*5),.44*Math.sin(a),-.34);
    for(const d of [-1,1]){
       const k=d>0?'R':'L';
       J['a'+k].rotation.set(d*a,0,.421*d*Math.cos(a));
       J['e'+k].rotation.x=.24+Math.sin(a*2+d);
       J['l'+k].rotation.set(.71*Math.sin(a*3+d),0,.13*d);
       J['k'+k].rotation.x=-1-.67*Math.cos(a*3+d);
    }
    c.crewHillPose(r,J,a,.55,.35);
    finite(r);
    near(p(j.pack),p(J.bag));
    for(const d of [-1,1]){
       const k=d>0?'R':'L';
       near(p(j['hand'+d]),p(J['e'+k],0,-.255,0));
       near(p(j['fore'+d]),p(J['e'+k]));
       near(p(j['knee'+d]),p(J['k'+k]));
       near(p(j['foot'+d]),p(J['k'+k],0,-.278,0));
    }
 }
 c.crewDropRig(r);
 TK.root.rotation.set(0,0,0);
 TK.body.scale.setScalar(1);
 TK.body.rotation.set(0,0,0);
 for(const node of Object.values(J))node.rotation.set(0,0,0);
});
test('Pip settles on a moving hand and the fox emerges from the fold',()=>{
 const r=attach(),fox=c.crewBeastRig(0);
 let contacts=0,high=0,stretch=0;
 TK.root.rotation.y=1.897;
 const glove=r.j.hand1;
 let prior=null;
 for(let i=0;i<=2208;i++){
    const t=i/120,beat=c.crewHillStory(t);
    c.crewHillPose(r,TK.j,t);
    c.crewHillWatch(r,beat);
    const seat=p(glove).add(V(0,.046,0)),bird=c.crewHillPip(seat,beat);
    c.crewHillFriend(fox,beat);
    c.crewHillGaze(r,bird.position,bird.scale);
    finite(r);finite(fox);
    if(beat.perch===1){near(bird.position,seat);contacts++;}
    assert.ok(bird.scale>0&&Number.isFinite(bird.yaw));
    if(prior&&bird.scale>.03)assert.ok(prior.distanceTo(bird.position)<.093);
    for(const d of [-1,1]){
       const reach=p(r.j['upper'+d]).distanceTo(p(r.j['hand'+d]));
       stretch=Math.max(stretch,reach);
    }
    if(fox.mesh.visible)high=Math.max(high,fox.mesh.position.y);
    prior=bird.position;
 }
 assert.ok(contacts>497);
 assert.ok(high>.859);
 assert.ok(stretch<.678,'arm span '+stretch);
 c.crewDropRig(fox);c.crewDropRig(r);
});

test('crosswinds, rolling jumps and sudden turns keep all stitches outside the mailbag',()=>{
 const matrix=new T.Matrix4(),pos=V(),wind=V(),v=V(),tail=V();
 for(const fps of [10,30,60,120,144]){
    const s=c.makeBookmark(),inv=matrix.clone();
    let contacts=0,edge=0,width=0;
    for(let i=0;i<fps*8;i++){
       const t=i/fps;
       wind.set(11*Math.cos(t*3),2*Math.sin(7*t),Math.sin(t*8)*8);
       pos.set(6*Math.sin(t*2),Math.cos(t*7)*.78,-8*t);
       const angle=t>6?i%fps<fps/2?0:Math.PI:t*2;
       matrix.makeRotationFromEuler(new T.Euler(-.71,angle,t*9.73,'YXZ')).setPosition(pos);
       c.moveBookmark(s,matrix,wind,-500,t/8,1/fps);
       inv.copy(matrix).invert();
       for(let row=0;row<3;row++){
          let length=0;
          for(let j=0;j<s.cols;j++){
             const k=3*(row*s.cols+j);
             v.fromArray(s.p,k);
             if(j){
                const d=v.distanceTo(tail.fromArray(s.p,k-3))/s.h;
                length+=d;edge=Math.max(edge,d);
             }
             if(row)width=Math.max(width,v.distanceTo(tail.fromArray(s.p,k-3*s.cols))/s.w);
             v.applyMatrix4(inv);
             const x=Math.max(0,Math.abs(v.x-.02)-.226),y=Math.max(0,Math.abs(v.y-.2125)-.1285);
             const z=Math.max(0,Math.abs(v.z-.252)-.095),radius=Math.hypot(x,y,z);
             if(radius<.06201)contacts++;
             assert.ok(radius>=.06199,'point inside the bag at '+fps+' Hz, '+t+' s');
          }
          assert.ok(length/s.n<1.088,'row tension '+length/s.n);
       }
    }
    assert.ok(contacts>5);
    assert.ok(edge<1.28&&width<1.41,'longest edges '+edge+' / '+width+' at '+fps+' Hz');
 }
});
test('a still frame has no drift and a doorway never tows silk across the island',()=>{
 const s=c.makeBookmark(),m=new T.Matrix4(),wind=V(.12,.2,0);
 for(let i=0;i<600;i++)c.moveBookmark(s,m,wind,-.7,1,1/60);
 assert.ok(s.p.every((x,i)=>i%3!==1||x>=-.70001));
 const held=s.p.slice();
 for(let i=0;i<120;i++)c.moveBookmark(s,m,wind,-.7,1,0);
 assert.ok(held.every((x,i)=>x===s.p[i]));
 m.makeTranslation(-173,52,230);
 c.moveBookmark(s,m,wind,51,0,1/60);
 for(let i=0;i<s.p.length;i+=3)assert.ok(V().fromArray(s.p,i).distanceTo(V(-173,52,230))<2.19);
 assert.ok(s.v.every(n=>Number.isFinite(n)&&Math.abs(n)<57.001));
});


test('the heel and toe land flush on slopes in all directions without sliding or overstretching',()=>{
 for(const slope of [0,.35,.83,1.26]){
    const ny=1/Math.hypot(1,slope),floor=(x,z)=>-z*slope;
    for(let d=0;d<16;d++){
       const yaw=d*Math.PI/8;
       for(const speed of [0,1.15,2,4.11,7.2,9.3,10.73]){
          let old=null,contacts=0;
          for(let i=0;i<120;i++){
             const dt=i/60;
             const x=-speed*dt*Math.sin(yaw),z=-speed*dt*Math.cos(yaw);
             const at={x,y:floor(x,z)+.42*(1/ny-1),z,yaw,speed,nx:0,ny,nz:slope*ny};
             const phase=dt*(3.6+1.45*speed);
             const f=c.crewHillWalk(at,phase,floor,at.y+.713+Math.abs(Math.cos(phase-.64))*.071,old);
             for(const [k,g] of f.feet.entries()){
                const s=k?.097:-.097;
                const len=Math.hypot(g.x-x-s*Math.cos(yaw),g.y-f.y,g.z-z+s*Math.sin(yaw));
                assert.ok(len<.733&&len>.19&&f.y>g.y+.072);
                const toe=V(0,-.104,-.195).applyQuaternion(g.q),heel=V(0,-.104,.063).applyQuaternion(g.q);
                for(const pt of [toe,heel]){
                   const height=g.y+pt.y-floor(g.x+pt.x,g.z+pt.z);
                   assert.ok(height>.0009);
                   if(g.planted||!speed)assert.ok(height<.004);
                }
                if(!g.planted&&speed)continue;
                contacts++;
                const last=old?.feet[k];
                if(last?.planted){
                   assert.equal(g.x,last.x);assert.equal(g.z,last.z);
                }
             }
             old=f;
          }
          assert.ok(contacts>20);
       }
    }
 }
});
test('running the first beach in eleven directions fits the real island and keeps both knee chains attached',()=>{
 const w=boot(undefined,c),paper=w.quirePaper(),r=attach();
 let contacts=0,ground=0,grades=0;
 for(const cam of [0,-.42,.32,-1.3,1.77,.96,-.63,.16,1.5,2.69,-2.6]){
    w.resetRun();w.IN.y=1;w.IN.cam=cam;w.IN.sprint=true;
    let old=null,phase=0;
    for(let i=0;i<1092;i++){
       w.step(w.STEP);if(i%2)continue;
       const a=w.P;if(a.state!=='ground'){old=null;continue;}
       ground++;if(a.ny<.8)grades++;
       const h=a.y+.71+Math.abs(Math.cos(phase-.69))*.061;
       if(a.speed>.4)phase+=1/60*(3.6+1.45*a.speed);
       const f=c.crewHillWalk(a,phase,paper.floor,h,old);
       TK.root.position.set(a.x,a.y-.02,a.z);
       TK.root.rotation.set(0,a.yaw,0);TK.body.position.y=f.y-a.y+.02;
       c.crewHillPose(r,TK.j,i/120,a.speed/9.3);
       c.crewHillStand(r,f);
       for(const [k,b] of f.feet.entries()){
          const d=k?1:-1,j=r.j;
          const thigh=j['thigh'+d],knee=j['knee'+d],foot=j['foot'+d];
          near(p(foot),V(b.x,b.y,b.z));
          near(p(knee,0,-.355,0),p(foot));
          near(p(thigh,0,-.356,0),p(knee));
          assert.ok(thigh.scale.y<1.06&&knee.scale.y<1.06);
          if(!b.planted)continue;
          contacts++;
          const y=paper.floor(b.x,b.z,a.y+.32);
          assert.ok(Math.abs(y-(b.y-.106/b.normal.y))<1e-5);
          const prev=old?.feet[k];if(prev?.planted){assert.equal(b.x,prev.x);assert.equal(b.z,prev.z);}
       }
       old=f;
    }
 }
 assert.ok(contacts>1500&&ground>4800&&grades>20);
 c.crewDropRig(r);
 TK.root.position.set(0,0,0);TK.root.rotation.set(0,0,0);TK.body.position.y=.76;
});
test('terrain support chooses the walkable layer, even under a roof and on its edge',()=>{
 const under=(x,z,top)=>top>=2.2&&x<.028?2.2:0;
 for(const y of [0,2.2]){
    const a={x:-.04,y,z:0,yaw:.13,ny:1,nx:0,nz:0,speed:0};
    const f=c.crewHillWalk(a,0,under,y+.74,null);
    for(const b of f.feet)assert.ok(Math.abs(b.y-y-.106)<.0001);
 }
});

test('crossing the heel strike between frames still leaves one imprint on the correct side',()=>{
 const floor=()=>0;
 for(const speed of [1.3,3,6,9.3,10.7]){
    let count=null;
    for(const fps of [15,20,24,30,50,60,90,120,144]){
       let hits=0,old=null,last=-1;
       for(let i=0;i<=11*fps;i++){
          const p={speed,x:0,y:0,z:-speed*i/fps,ny:1,nx:0,nz:0,yaw:0};
          const f=c.crewHillWalk(p,(3.6+1.45*speed)*i/fps,floor,.74,old);
          const hit=c.crewHillBeat(p,f,old);
          if(hit){
             assert.notEqual(last,hit.k);
             assert.equal(Math.sign(hit.foot.x),hit.k?1:-1);
             const m=c.crewHillMark(p,hit.foot);
             assert.ok(Math.abs(m.pos.y)<1e-6);
             near(m.right.clone().cross(m.ahead),m.normal);
             last=hit.k;hits++;
          }
          old=f;
       }
       if(count===null)count=hits;
       assert.equal(hits,count);
    }
    assert.ok(count>=20);
 }
});
test('sand holds the tread longest, water ripples disperse and rain erases the trail',()=>{
 const stamp=(wet=0,sand=false,soft=false,sea=false)=>c.crewHillPress({age:0},wet,sand,soft,0,0,sea);
 const dry=stamp(),damp=stamp(.9),surf=stamp(1,true,false,true),beach=stamp(0,true);
 const grass=stamp(.3,false,true);
 const all=[dry,damp,surf,beach,grass];
 assert.ok(dry.strength<.1&&beach.strength>damp.strength&&damp.strength>grass.strength);
 c.crewHillFade(all,1,0);assert.equal(all.length,4);assert.ok(!all.includes(surf));
 c.crewHillFade(all,5,0);assert.equal(all.length,1);assert.equal(all[0],beach);
 c.crewHillFade(all,3.1,1);assert.equal(all.length,0);
});
