/* Airmail is thin enough to read against the sun. The printed track,
   airmail border and stamp are the game map, even on the reverse side.
   Wet pulp loses its warm transmitted light. Raised folds catch the sun. */
function canopyPaper(map){
 const m=new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide,flatShading:true});
 m.userData.u={uPageWeather:{value:new THREE.Vector4()},uPressureMap:{value:0}};
 return inject(m,
    'varying vec3 vLeafWorld;varying float vLoad;attribute float aPressure;',
    'vLeafWorld=(modelMatrix*vec4(position,1.)).xyz;vLoad=aPressure;',
    'varying vec3 vLeafWorld;varying float vLoad;uniform vec4 uPageWeather;uniform float uPressureMap;',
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
