import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {duelKit} from './duel-riglib.mjs';

const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const doll=read('66_courier'),look=read('60_look'),dress=read('74_first_brass');
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
const k=rigBoot({
 source:[
    read('12_solids').split('const SX =')[0],read('59_canopy'),
    'const scene=new THREE.Scene(),paper=()=>new THREE.MeshBasicMaterial();',
    cut(look,'const fxAttr =','/* ---------- light'),
    doll.split('/* A narrow silk')[0],cut(doll,'function makeBridle(','const drawBridle='),
    read('72_court').split('function flatModel')[0],read('74_first_catch'),dress,
    cut(read('63_daybreak'),'function sparkAperture(', 'function daybreakLevel('),
    read('74_storm_ink')
 ].join('\n'),
 exports:['chaseInk','chaseGlows','sparkOrbit','sparkAperture','makeBridle','sparkBrass','sparkSleeve','TK','makeCanopy','leafTable','pressLeaf','resetCanopy']
});
const {THREE,TK}=k,M=()=>new THREE.Matrix4(),V=(...a)=>new THREE.Vector3(...a);
function rig(){
 const g=new THREE.PlaneGeometry(3.3,2.35,12,8).rotateX(-Math.PI/2).toNonIndexed();
 const arr=g.attributes.position.array,grp=new THREE.Group();
 const leaf={grp,base:arr.slice(),mesh:new THREE.Mesh(g),W:3.3,D:2.35,open:1,table:k.leafTable(arr)};
 const cloth=k.makeCanopy();k.resetCanopy(cloth);TK.root.add(grp);grp.position.y=1.98;
 const cables=k.makeBridle(leaf,TK.j),bars=k.sparkBrass(leaf);
 const xyz=grp.children[0].geometry.attributes.position;
 const coat=k.crewHillRig();TK.body.add(coat.mesh);
 const render=(t,side,release,toss,metal=true)=>{
    const q=Object.freeze({save:side,saveAge:t});
    const key=side<0?'L':'R';
    const grip=release>0?{hand:TK.j['e'+key],reach:release}:null;
    TK.root.rotation.y=1.864*t;TK.root.position.set(192*Math.cos(t),121+t,-188+.23*t);
    TK.body.rotation.set(-.373,.186,.36*Math.sin(3*t));
    TK.j.torso.rotation.set(.083,.173*Math.cos(t),.07);
    for(const d of [-1,1]){
       const l=d<0?'L':'R';
       TK.j['a'+l].rotation.set(2.88-.127*t,0,.482*d+.257*Math.sin(7.76*t));
       TK.j['e'+l].rotation.x=.229+.175*Math.cos(4.13*t);
    }
    k.crewHillPose(coat,TK.j,t,.773,.21);
    grp.rotation.set(-.247,.013,.44*Math.cos(2.138*t));
    k.pressLeaf(cloth,leaf.table,arr,1,.79*Math.sin(4.5*t),.437*Math.cos(t));
    const before=arr.slice(),inputs=cloth.q.slice();
    cables(grip,toss,metal?bars.pose(q,toss):null);
    TK.root.updateMatrixWorld(true);
    assert.deepEqual(arr,before);
    assert.deepEqual(cloth.q,inputs);
    function socket(which,end){
       const pos=V();
       for(let j=0;j<5;j++)pos.add(V().fromBufferAttribute(xyz,10*which+5*end+j));
       return pos.multiplyScalar(.2);
    }
    return {xyz:xyz.array.slice(),socket};
 };
 return {bars,leaf,coat,render};
}
function near(a,b,hint){
 const e=a.distanceTo(b);
 assert.ok(Number.isFinite(e)&&e<2e-6,hint+' gap '+e);
}
test('four cords meet the curled finger pads and the pinned canopy at arbitrary banks',()=>{
 const {bars,leaf,coat,render}=rig();
 for(let f=0;f<=234;f++){
    const {socket}=render(.237+f/120,f%2?1:-1,0,1);
    for(const side of [-1,1]){
       const hand=coat.j['hand'+side];
       const i=side<0?0:1,bar=M();
       bars.bars.getMatrixAt(i,bar);
       for(const edge of [-1,1]){
          const j=2*i+(edge>0?1:0),stud=M();
          bars.rivets.getMatrixAt(j,stud);
          const hold=V(0,edge*.076,-.005);
          near(socket(j,0),leaf.grp.worldToLocal(hand.localToWorld(hold)),'glove');
          near(socket(j,0),V(0,edge*.076,0).applyMatrix4(bar),'bar');
          const source=leaf.mesh.geometry.attributes.position;
          const index=leaf.table.indexOf(((4+3*edge)*13+6+4*side)*3);
          const anchor=V().fromBufferAttribute(source,index);
          near(socket(j,1),anchor,'paper');
          near(socket(j,1),V().setFromMatrixPosition(stud),'rivet');
          const first=index-index%3;
          const tri=new THREE.Triangle(...[2,1,0].map(j=>V().fromBufferAttribute(source,first+j)));
          const under=tri.getNormal(V());
          assert.ok(under.y<0);
          near(V(0,1,0).transformDirection(stud),under,'rivet underside');
       }
    }
 }
});
test('both releases slide down a sleeve and leave the other grip steady, even in reverse',()=>{
 const {bars,leaf,render}=rig(),takes=[];
 for(const side of [-1,1])for(let f=0;f<=120;f++){
    const release=f/120,t=f/160+.237;
    const now=render(t,side,release,1);
    const hand=TK.j[side<0?'eL':'eR'],which=side<0?0:2;
    const at=now.socket(which,0).lerp(now.socket(which+1,0),.5);
    const seam=leaf.grp.worldToLocal(k.sparkSleeve(V(),hand,release));
    assert.ok(at.distanceTo(seam)<.0051);
    const pair=now.socket(which===0?2:0,0).distanceTo(now.socket(which===0?3:1,0));
    assert.ok(Math.abs(pair-.152)<1e-6);
    if(release>.73)near(at,seam,'sleeve');
    if(f%8===0)takes.push([t,side,release,now.xyz,bars.bars.instanceMatrix.array.slice()]);
 }
 for(const [t,d,u,data,rod] of takes.reverse()){
    assert.deepEqual(render(t,d,u,1).xyz,data);
    assert.deepEqual(bars.bars.instanceMatrix.array,rod);
 }
});
test('the extra rim uses the unetched stock and leaves all nine original panels untouched',()=>{
 const g=duelKit(read('73_guardians')+'\n'+dress,['makeHawk','sparkSealingWax','hawkExposure']);
 const h=g.makeHawk(),old=g.hawkExposure.map(x=>x.slice());
 const rim=g.sparkSealingWax(h);
 assert.equal(rim.parent,h.body);assert.equal(rim.castShadow,false);
 assert.deepEqual(g.hawkExposure,old);
 const a=rim.geometry.attributes;
 assert.equal(a.aFace.count,a.position.count);
 assert.ok(a.aFace.data.array.every(x=>x===0));
 assert.equal(a.position.count,660);
 const centre=V(0,-.243,-1.354),axis=V(0,-Math.sin(.54),-Math.cos(.54));
 for(let i=0;i<a.position.count;i++){
    const p=V().fromBufferAttribute(a.position,i).sub(centre),y=p.dot(axis);
    const radius=p.addScaledVector(axis,-y).length();
    // Halfway along a straight edge, the radius is the apothem.
    assert.ok(y>.134-1e-6&&y<.16+1e-6);
    assert.ok(radius>.246*Math.cos(Math.PI/10)-1e-6&&radius<.284+1e-6);
 }
});

test('the dual focus window closes before every camera cut and never carries state',()=>{
 const at=(t,save=0,age=0,open=false)=>k.sparkAperture(Object.freeze({t,save,saveAge:age,open,opened:.75}));
 for(const t of [-1,0,3.7,12,18,26.54])assert.equal(at(t,0,0,t>2),0);
 assert.ok(at(.611)>.7);
 for(const grade of [-1,1,2]){
    for(const u of [-.342,0,.237,2.184,3.311])assert.equal(at(27.48+u,grade,u,true),0);
    for(const u of [.43,.61,.83,1.044,1.311])assert.equal(at(27.48+u,grade,u,true),1);
    let previous=0;
    for(let j=0;j<360;j++){
       const u=j/120,value=at(27.48+u,grade,u,true);
       assert.ok(value>=0&&value<=1&&Math.abs(value-previous)<.067);
       previous=value;
    }
 }
});
test('the two catch arcs and six stars rewind in glove space and fit the live ink buffers',()=>{
 const root=new THREE.Group(),camera=new THREE.PerspectiveCamera();
 camera.position.set(.38,.1,3.49);
 const ink=k.chaseInk(root,12,357,false,camera),light=k.chaseGlows(root,13,47);
 const flakes=root.children[1].geometry,e={ink,light};
 const g=ink.mesh.geometry,seen=[];
 function draw(t,silver,d){
    ink.clear();light.clear();k.sparkOrbit(e,t,silver,d);ink.finish();light.finish();
    const n=ink.used();
    assert.ok(n>=72&&n<357);
    assert.ok(flakes.instanceCount<=9);
    const path=g.attributes.position.array.slice(0,n*12);
    for(const v of path)assert.ok(Math.abs(v)<.421);
    const lights=flakes.attributes.anchor.array.slice(0,flakes.instanceCount*4);
    assert.ok(lights.every(Number.isFinite));
    return [path,lights];
 }
 for(const d of [-1,1])for(const silver of [true,false])for(let i=0;i<70;i++){
    const t=i/120,result=draw(t,silver,d);
    if(i%7===0)seen.push([t,silver,d,result]);
 }
 for(const [t,silver,d,result] of seen.reverse())assert.deepEqual(draw(t,silver,d),result);
});
