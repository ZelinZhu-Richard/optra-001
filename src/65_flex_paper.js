/* Airmail is thin enough to read against the sun. The printed track,
   airmail border and stamp are the game map, even on the reverse side.
   Wet pulp loses its warm transmitted light. Raised folds catch the sun. */
function clearPageLight(stock){
 stock.uPageSpark.value.set(0,0,0,0);
 stock.uPageWing.value.set(0,0);
}
function canopyPaper(map){
 const m=new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide,flatShading:true});
 m.userData.u={uPageWeather:{value:new THREE.Vector4()},uPressureMap:{value:0},
    uPageSpark:{value:new THREE.Vector4(0,0,0,0)},uPageWing:{value:new THREE.Vector2()}};
 return inject(m,
    'varying vec3 vLeafWorld;varying float vLoad;attribute float aPressure;',
    'vLeafWorld=(modelMatrix*vec4(position,1.)).xyz;vLoad=aPressure;',
    'varying vec3 vLeafWorld;varying float vLoad;uniform vec4 uPageWeather,uPageSpark;uniform vec2 uPageWing;uniform float uPressureMap;',
    `
     vec2 pagePoint=vMapUv;
     vec2 fibre=texture2D(uNoise,pagePoint*vec2(1.6,2.4)).rb;
     vec2 ridge=abs(fract(pagePoint*vec2(4.,2.)+.5)-.5);
     vec2 foldSize=max(vec2(.002),fwidth(pagePoint)*vec2(3.7,1.67));
     vec2 score=(1.-smoothstep(vec2(.0),vec2(.007)+foldSize,ridge));
     float insidePage=smoothstep(.037,.074,min(min(pagePoint.x,1.-pagePoint.x),min(pagePoint.y,1.-pagePoint.y)));
     float pageInk=insidePage*max(score.x,score.y);
     float wet=uPageWeather.x,hot=uPageWeather.y;
     float grain=(fibre.x-.5)*.14+(fibre.y-.5)*.065;
     diffuseColor.rgb*=vec3(1.+grain-.143*pageInk);
     diffuseColor.rgb*=mix(vec3(1.),vec3(.736,.823,.9),wet);
    `,'',`
     vec3 paperN=normalize(cross(dFdx(vLeafWorld),dFdy(vLeafWorld)));
     vec3 eye=normalize(cameraPosition-vLeafWorld);
     float facing=dot(paperN,uSun);
     float through=max(-facing,0.)*(.93-.72*uDusk);
     vec3 body=diffuseColor.rgb;
     float heat=max(hot,uPageWeather.z);
     float caught=clamp(vLoad*.022,0.,1.);
     outgoingLight=outgoingLight*.713+body*(.16+.043*caught);
     outgoingLight+=body*(vec3(1.,.65,.29)*through*(.88-.47*wet)+vec3(.31,.119,.037)*heat);
     float skim=pow(clamp(1.-abs(dot(eye,paperN)),0.,1.),3.);
     float glint=pow(max(dot(paperN,normalize(eye+uSun)),0.),42.);
     outgoingLight+=vec3(1.,.96,.83)*((.21*skim+pageInk*.14)*(.44+.56*abs(facing))+
                       wet*(glint*.81+smoothstep(.74,.97,fibre.y)*.14));
     // Compress the sunlit end of the scale without washing the stamp white.
     float shine=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
     outgoingLight/=1.+.763*max(0.,shine-.85);
     float rim=1.-smoothstep(.0,.021,min(min(pagePoint.x,1.-pagePoint.x),min(pagePoint.y,1.-pagePoint.y)));
     outgoingLight+=rim*vec3(.96,.62,.16)*(.37*through+.173*uPageWeather.w+.663*heat);
     // The borrowed light touches the real trailing corner. Carry a
     // trace of it along the fibres, including on the reverse face.
     if(uPageSpark.w>.0){
        vec3 gap=uPageSpark.xyz-vLeafWorld;
        float touch=uPageSpark.w/(1.+3.631*dot(gap,gap));
        outgoingLight+=vec3(.116,.712,.854)*touch*(.52+pageInk+rim);
     }
     if(uPageWing.y>.0){
        // Seven paired pinions, folded into the map. Quantize the
        // slope of the vane before testing its two tapered halves.
        vec2 p=vec2(abs(pagePoint.x*2.-1.)-.183,pagePoint.y-.421);
        float band=p.y/max(.051,p.x)*5.38;
        float i=floor(band+.5);
        float along=p.x/max(.21,.771-.018*i*i+.023*i);
        float across=(band-i)*p.x;
        float side=.196*min(1.72*along,2.38*(1.-along));
        float dist=abs(across)-side;
        float front=1.-smoothstep(.417,1.174,uPageWing.x);
        float tooth=.86+.28*fibre.x;
        float f=1.-smoothstep(.001,.028,dist);
        float cap=1.-smoothstep(.0,.083,abs(dist));
        float pulse=1.-smoothstep(.0,.497,abs(along-1.34*front));
        if(abs(i)<=3.&&along>0.&&along<1.){
           float power=uPageWing.y*f*tooth*smoothstep(.0,.169,along);
           vec3 dye=mix(vec3(.042,.257,.386),vec3(.38,.845,1.01),smoothstep(-.01,.01,across));
           outgoingLight=mix(outgoingLight,dye,power*(.387+.367*pulse));
           outgoingLight+=power*(cap*.31+.516*pulse)*vec3(.638,1.,1.06);
        }
     }
     if(uPressureMap>.5){
        float flow=clamp(vLoad/29.,-1.,1.);
        vec3 signColor=flow>0.?vec3(1.,.48,.045):vec3(.033,.65,.99);
        float density=sqrt(abs(flow));
        vec3 tint=mix(vec3(.045,.092,.157),signColor,density);
        float line=.1+.062*cos(flow*35.);
        outgoingLight=outgoingLight*line+tint*.94+vec3(pageInk*.182);
     }
    `);
}
