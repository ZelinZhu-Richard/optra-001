/* Creature paper. Each animal has a spine, hinged limbs and its own folded
   silhouette. Its horizontal position and facing come from the hit model. */
const gild=0xffbf48,paleGild=0xffea94,jet=0x192037,softInk=0x2c334f;
function jewel(s,x,y,z,rx,ry,rz,a,b,steps=8,twist=.13){
 const point=(u,v,k)=>[x+Math.cos(u+twist)*rx*k,y+ry*v,z+Math.sin(u+twist)*rz*k];
 for(let i=0;i<steps;i++){
   const p=i*TAU/steps,q=(i+1)*TAU/steps;
   const low=point(p,-.35,.89),low2=point(q,-.35,.89),high=point(p,.29,1),high2=point(q,.29,1);
   s.tri(low,[x,y-ry,z],low2,b);
   s.quad(low,high,high2,low2,i%2?a:b);
   s.tri(high,high2,[x,y+ry,z],i%3?a:b);
 }
}
/* A tapered folded vane through two points. The spine is raised above both faces. */
function vane(s,a,b,w,k,A,B,C=gild){
 const x=(b[0]-a[0]),z=b[2]-a[2],l=Math.max(.001,Math.hypot(x,z));
 const point=(f,side,y)=>[lerp(a[0],b[0],f)-z/l*w*side,lerp(a[1],b[1],f)+y,lerp(a[2],b[2],f)+x/l*w*side];
 const spine=point(.38,0,k),left=point(.39,1,0),right=point(.58,-.83,0);
 s.tri(a,left,spine,A).tri(a,spine,right,B);
 s.tri(left,b,spine,B).tri(spine,b,right,A);
 if(C!==null){
   const foot=(p,u,v)=>p.map((n,i)=>lerp(n,b[i],u)+(i===1?v:0));
   s.tri(foot(left,.73,.009),foot(spine,.68,.009),b,C);
   s.tri(foot(right,.69,.009),foot(spine,.68,.009),b,C);
 }
}
function paperEye(parent,x,y,z,hue,size){
 const eye=gleam(hue,size,.78,parent);
 eye.position.set(x,y,z);return eye;
}
function jointModel(parent,s,x=0,y=0,z=0,shine=0,stock={crease:.27}){
 const m=model(s,stock,parent);
 m.position.set(x,y,z);
 m.userData.shine=shine;
 if(shine)m.material.emissive.setHex(shine);
 return m;
}
function bodyGroup(){
 const root=branch(court.root),body=branch(root);
 root.visible=false;
 return {root,body};
}
/* The gold leaf and indigo share a single sheet. The colour of each
   face selects the stock before wet ink, pleats and the hit tint. The
   camera sees a moving reflection as the shoulders and wrists turn.
   The two lights travel with the gift or Blackfin's actual cords. */
const hawkStock={crease:.27,
 vertex:`
 attribute vec4 aFace,aReverse;
 uniform float uWingArc;
 varying vec4 vShelter;
 `,wave:`
 vec3 flex=vec3(1.-smoothstep(-.52,.217,uWingArc),0.,smoothstep(.217,1.06,uWingArc));
 flex.y=1.-flex.x-flex.z;
 vShelter=vec4(dot(aFace.xyz,flex),dot(aReverse.xyz,flex),aFace.w,aReverse.w);
 `,fragment:`
 varying vec4 vShelter;
 uniform vec3 uSky0,uSky2;
 uniform vec4 uPinionL,uPinionR;
 uniform float uPinionSize;
 uniform vec4 uHawkGaze,uNest;
 vec3 pinionLamp(vec4 at,vec3 face,vec3 toEye){
    if(at.w==0.)return vec3(0.);
    vec3 ray=((viewMatrix*vec4(at.xyz,1.)).xyz+toEye)/uPinionSize;
    float d=dot(ray,ray);
    float dotLight=abs(dot(ray,face))*inversesqrt(d+.014);
    float flux=(.39+.61*dotLight)/(1.+d*.96);
    return (at.w>0.?vec3(1.,.276,.034):vec3(.086,.743,1.))*abs(at.w)*flux;
 }
 `,extra:`
 {
    vec3 eye=normalize(vViewPosition),n=normalize(vNormal);
    vec3 ray=reflect(-eye,n);
    vec3 light=(viewMatrix*vec4(uSun,0.)).xyz;
    float up=dot(ray,viewMatrix[1].xyz);
    float rim=1.-clamp(abs(dot(n,eye)),0.,1.);
    float cut=min(vD.x,min(vD.y,vD.z));
    float line=1.-smoothstep(.002,.019+min(px,.059),cut);
    float foil=step(.35,vColor.r)*step(.164,vColor.g)*(1.-step(.27,vColor.b)*step(.5,vColor.g));
    float indigo=step(vColor.r*1.48,vColor.b);
    float sunlit=clamp(dot(ray,light),0.,1.);
    float band=1.-smoothstep(.014,.21,abs(up-.126));
    vec3 reflection=mix(uSky0,uSky2,smoothstep(-.02,.79,up));
    float gleam=.46*band+.33*rim*rim+1.4*pow(sunlit,46.);
    c*=1.-.181*foil;
    glow+=foil*(c*mix(vec3(.14,.068,.03),reflection,.37)+vec3(1.,.723,.285)*(gleam+.157*line));
    vec3 silk=mix(vec3(.025,.109,.24),vec3(.151,.416,.61),rim);
    glow+=indigo*silk*(.059+.174*line+.37*gleam+.139*rim);
    glow+=indigo*reflection*(.02+.092*rim)*rim;

    // A bright shoulder can lift a neighbouring dark fold. Sheltered
    // paper keeps a little warmth even when it faces away from the sun.
    vec2 mark=gl_FrontFacing?vShelter.xz:vShelter.yw;
    float veil=clamp(mark.x*1.167,0.,1.);
    float copper=clamp(mark.y,0.,mark.x);
    c*=mix(vec3(1.17,1.21,1.249),vec3(.152,.131,.167),veil*(1.-.193*foil));
    glow*=1.-.583*veil;
    glow+=vec3(.085,.036,.014)*copper*(.36+.641*indigo);
    glow+=vec3(.007,.021,.044)*indigo*(1.-veil);
    glow+=(pinionLamp(uPinionL,n,vViewPosition)+pinionLamp(uPinionR,n,vViewPosition))*(.272+.347*line+.412*rim+.372*foil);
    // The ivory triangles are 0.141 m high. Project both eyes onto
    // the sheet along its long fold, before turning the head.
    if(uNest.w>.0)glow+=pinionLamp(uNest,n,vViewPosition)*(.42+.3*rim+.274*foil);
    if(uHawkGaze.x>.5&&vColor.r>.99&&vColor.b>.411&&vColor.b<.442&&vColor.g>.84){
       vec3 local=vec3(abs(vL.x),vL.yz)-vec3(.38375,.16056,-.74730);
       vec2 paper=vec2(dot(local,vec3(.78553,.15889,.59808)),
                      dot(local,vec3(-.39338,.87428,.28441)));
       vec2 uv=paper-vec2(sign(vL.x)*uHawkGaze.y-.013,uHawkGaze.z);
       float soft=clamp(px*.41,.0014,.063);
       vec2 r=abs(uv*vec2(1.,1.097));
       float dist=max(max(r.x,r.y),dot(r,vec2(.70711)));
       float iris=1.-smoothstep(.106-soft,.106+soft,dist);
       float ring=1.-smoothstep(.092-soft,.092+soft,dist);
       float black=1.-smoothstep(.061-soft,.061+soft,dist);
       vec3 hue=mix(vec3(1.,.274,.029),vec3(.016,.762,1.),uHawkGaze.x-1.);
       float j=clamp(.48-uv.y*5.88,0.,1.);
       vec3 dark=vec3(.009,.013,.044);
       vec3 glass=mix(dark,hue*(.37+.63*j),ring);
       glass=mix(glass,dark+vec3(.004,.023,.061)*j,black);
       vec2 fleck=abs(uv-vec2(.019*sign(vL.x),.023));
       float gem=1.-smoothstep(.025-soft,.025+soft,max(fleck.x,fleck.y)+.34*min(fleck.x,fleck.y));
       float echo=1.-smoothstep(.011-soft,.011+soft,length(uv+vec2(.026*sign(vL.x),.037)));
       // A second point of light glides across the eye with the swallow.
       vec3 spark=(viewMatrix*vec4(uNest.xyz,1.)).xyz+vViewPosition;
       vec2 glint=spark.xy*inversesqrt(dot(spark,spark)+.007)*.043;
       glint.x*=-sign(vL.x);
       float gift=1.-smoothstep(.024-soft,.024+soft,length(uv-glint));
       float shut=uHawkGaze.w;
       float lid=smoothstep(.091-.108*shut-soft,.091-.108*shut+soft,abs(paper.y));
       c=mix(mix(c,glass,iris),dark,lid);
       glow=((1.-iris)*vec3(.29,.162,.041)+iris*glass*.21+vec3(1.,.99,.853)*(gem+echo*.61))*(1.-lid);
       glow+=vec3(1.,.58,.109)*uNest.w*iris*(.193+gift)*(1.-lid);
    }
 }
 `};
// Each paper corner stores two sets of four bytes, front and back.
// The first three are occlusion with the wing down, level and raised.
// The last is the share of the hemisphere facing nearby warm paper.
// Breast, crown, tail, then each shoulder, pinion fan and foot.
const hawkExposure=[
 '29raAA4EBAKVlZUZR0dHMoeAfQIGAQEAPgkAANra2gHoNQEA/vv7AFVbEwC7yKgBOwkAANTU1AFhThIAvsKlASUKAgCGgX8D+fLyAP3//QDNu5wBBuWHAIiGiQYGCi8BjYeEAgIAAACQkJAdMC8vJJ+UkAECAAAAIQoCAH57eQRzSA8AucutAl1UDADPx7UBIAoCAH57eQRhTQsA0MS0ASkMAgCalJEC08OkAQLrjgDhu68BAfR1AIF/gwcCAyIAn5SRAQIAAACQj48dLS0tI5GKhgICAAAALAwCAJiRjgJaVAsA0ci3AXtLDQDBw6wBKgwCAJaQjQKFQg0Awr2pAiEKAgCDf30E4ruwAQD2dgDcvaUBAvCLAIB+gwcCAyEAioOAAQQBAQCVlZQaREREM8fGxgIMAwMCJwsDAIiDgQJ1WhkAxtyqAeE4AwD+/PwAJgsDAIaCgAPiNAIA/fv7ADkJAQDEw8MF18eeAQb4iwD08vIA/v/+AIeGigYFCC0AycjIAg8EBAKWlpUXS0tLOaOhoTwKAgIBQAkAAMrKygPnNAEA/vz8AHUbAAD86ekpPggAAMrKygTSFgAA/OXmIycFAACioaFC9fLyAP3//QD92dkf+o1HA4iHjAUOETMBpqSkOQUCAgGRkJAXOTk5L9/f4HNaWVlYFQIBAZ+enj4jDggE8unpJfz59gDk4t85EwIBAaCfn0Li+vc79uPgKvf39ufj4+N4/9fXEfmLWgHs6uUtw8G+BIB/hgQcHDEB29vcZ/Ly8uqLi4sYLCwsKOrq60T+/v5e/v7+wtPT01/59vAR5ePhL/j07knk4+Ew/v7+y9TT1Gj59vBE5uThMf39/Rju7u5h7+zoJLazrwvu7OcntbKtHHh4fwQmIy4B6urqLvPz89OQj48XNjY2Lq6trUwDAgIB/v7+4+Pj42j7+PMM5uTiNxwXFAnw7u4W9/f33erq6llUTk1H6eXlSw0DAgGop6dP7erlL7+8uQv//v4B////F39+gwQeHTEBq6qqUggCAgGWlZUXSUlJONva2gAPBAQDHgQAAKurq1cqFAYG6ObmOuMyAQD++/sAHwQAAKioqFLjLwEA/vv7AD4IAADY2NgA/9TUE/qNZAH68vIA/f/8AIiGigUQEzQB2tvcW/39/f3+//8A/v7/Fezs7Fn+/v769/bzA/39/fwODQ0E/v7+9fv09AD///8U/Pz8APr6+vXI/nEA////kP///wD///93/f39Afv7+/e3/9UB////af39/QT8/Pz3/O72AP///3hcW1sY/v7+9XFwcB/+/v75/PHxAP///2dwb28V/f399P3+/wD+//93ODg4M/39/ej7+vcz+vr69/39/fz/////OTk5Nf7+/vL9/f38//////7+/vz/////9/f4g/7+/gJW6uQA/v/+AL6+vgD///8A+/n5Af7+/gkjFhYH////AE30BgD+/v4AxMaqAP///AMH6mEA/P36AAhnaQH9//0AyMqtAP///wEI/msA/P78AMLEzAD///8BRehRAPr8+QBaVFQB/Pz8AGJcXAH///8APe5MAP39/ADExMQA/f39AzzqVAD7/vwAtbW1jvz8/ADf3+Ej/v7+EN3e3yn+/v4LtbW1Pf///wDa29wx/v7+F97e3gD///8A8vEBAP39/QATBQQB/f39AFAPAgD9/f0A/e/qAP39/QD5+fYA/f39ANDQ0AX9/f0A8vhsAPv8+wBhXFsC/v7+AFNMTAL+/v4A9OJpAPz//ABZUlEC/f39APT4VAD8/PwAUlJSGv39/QB9eHcA/f39AGVfXgD9/f0ASkpKGP7+/gBqZWQA/Pz8AEFBQRn+/v4ApptlAP39/QAm5VIA///8APz0RgD8/PwAspljAP39/QD78kUA/Pz8AKOLUQD9/f0A+fn+AJPB8gDm5uYT4ODieyIgIArLy8tP9vXyBP39/fz79fUA////Dw4NDQT+/v7029vdW/39/f3s7Oxa/v7++v7//wD+//8T/Pz8APr7+/T///8A////isf+cgD///+W/f39Bvz8/Pfb55AA////fPz8/AH7+/v3/f7/AP7//3dwb28e/v7++VxbWxn+/v71/f7+AP///4BgX18W/f397t6qggD///+G/v7++v/////9/f38//////v7+Tf6+vr3/v7+/P/////7+vc3+fn59TU1NTH+/v7x+vn5AP7+/glO4AcA/v7+ACQWFgH///8A9/f3g/7+/gK+vr6U/v7+Alf95AD+/v4AvcC7Af///wII7WkA/P79AAfpYQD+/v0Aw8XQAP///wAI52MA/P75AMnLpwD///4BRe1XAPv9/ABiXV0D////AFpUVAP///8APe1SAP3+/ABgWloC/Pz8AD3rSgD7/fkA6+vrIP///6jc3N4p/v7+DN7e3yT+/v4Q3Nzc3P///wDa2twq/v7+H7S0tHP8/PwA+vHqAP39/QDPz88H/f39APn6+QD9/f0A+/ECAP39/QBNDwIA/f39ABIEBAH9/f0A9vdVAPz8+wBSS0sC/v7+AGBbWgL+/v4A+PhUAPz8/ABoY2IC/f39APfdagD8//wAR0dHG/39/QBpY2IA/Pz8AIWBgAD8/PwAQUFBGf7+/gCXlJQB+/v7AEpKShn+/v4AfH5KAP39/QD89EQA/f38APziUQD8//wAen5KAP39/QD841AA/P/8AISPXwD9/f0AyLzyAPz4/gDg4OJ85+fnCszMzE8iISEK+Pj5B/39/QH9/f1f/v7+1Y+NjR////+U+/v8+/39/QEBAQIB/v7+KUxMTEz+/v5j8/P7wfv7+wdkaWlV////Quvr7Nf9/f2V8/P7wPv7+wf4+Pnf/Pz8WfT0+ob7+/sHRERERP///6xBQUFB/v7+AyYkJBL///8zTUxMTP///5UoJiYT////Vv///4j////u/v7+Ef7+/hH7+/sI+/v7Cfv7+wn7+/sJ/v7+Cf7+/gn7+/sJ+/v7Cv///x7///8f/v7+AP///4H6+vkB/v7+/P///wD////CBwcHB/7+/vQAAAAA////3QIBAgH+/v7rQUREIf7+/vpPTEsF/Pz865GOjQT9/f3vQURFIv7+/vuXlJME/f397v7+/vL///+xTklHA/39/eg7OTkT/////f///wD////+TklHA/39/er///8B////92lkYwH9/f3qgICBAf////yhoqMo/v7++/z8/A////98h4eIAP////37+/sK////df///2v////59/f3CP7+/i/+9O0B////F7KxsRb9/f0C9fX94/7+/yUkJyoc/f39Aj5AQAX///8d9PX8iP39/yvg4dwA////A/v62wD///8C9PT8jf7+/xbz/+UA////Bfb2/Vv+/v4QPCEbB////woLCAcB/Pz8CQ4LCgL8/PwIPh8YBf///wUQDAsB/Pz8Bv4zLgb///8FMzQ1Mvz8/AT29vzb/v7/Cfb2+aP///8HKissKfz8/AP29vmb/v7+FFtbW1j8/PwE8/P4RPf3+sf///8A////AO7u7lRDSlAe9vb3Qx0fIRjt4dsCHB0ZBO7u7k0REhQM+/v7+/39/QFMTExM/v7+YwEBAgH+/v4q+fn5CP39/QGPjY0f////lP7+/j3+/v7V9PT6h/v7+wjs7O1b/f39ZWRpaVX///9K9PT6ifv7+whqbm5e////bfPz+8L7+/sI/////f////AlIyMQ////KExMTEz+/v4D////qf////hERERE/v7+BEJBQUH///+C////Vf///1X7+/sJ+/v7Cfv7+wn7+/sI////KP///yj7+/sK+/v7Cf7+/gj+/v4IBwcHB/7+/vUCAQIB/v7++QAAAAD////d/v7+AP///4D///8A////wvX19QX+/v78////Iv///9KTkI8E/Pz88VBOTQX8/Pzw////x////81PTUwG/Pz88EFDRCL+/v77XlpZAv39/e3///8A/////js5ORP////8XlpZAv39/fE8OjoS////+U5JSAP9/f3w/v7+Af///+f8/PwO////hKWmpiH9/f38////df///+Surq5D/f39/Hx8fQD////99fX94f7+/yU+QEAF////HCQnKhz9/f0A9/f3Cf7+/i+op6cY/f39Af/d3SD///8D9vb9WP39/Qn7+toA////AuDh3AD///8D9vb9W/7+/g/65OAA////D/T0/I/+/v8T//X1AP/+/gIOCgoC/Pz8AQsIBwH8/PwB/llPA////wQMCQgB/Pz8AT0bFAX///8Ed3d3dPv7+wL29vmi////Bfb2/Nv+/v8JWFlYV/v7+wL29vza/v7/DSkqLCn7+/sB9/f6x/T0+ET///8A////AENLUSvu7u4dHR8hFff3+CkcHRkE7NvUAxESFAzt7e1Q2NjYJujo6Fj+/v7+////N/39/fr+/v6J19fYKO7u7m39/f36/v7+iNTU1Crp6epk0tLSKuXl5lP9/f35/v7+iP39/fv///+G0tLSK+np6mL8/Pz7////bNLS0i3i4uNS1NTUM+Dg4Ur8/Pz7/v7+jP///6n5+fkn1NTUNeHi41D+/v7Q+fn5Cd3d3Ubb29xB19fXOtvb3Tf+/v6O+fn5Kvz8/Cn6+voX5eXlWNvb3Tv8/Pwo+vr6Eevr63ba29w+6urqbdvb3Tv7+/se+fn5Hfz8/A77+/sX6+vrddvb3T38/PwO+/v7A+rq6nXa29w/6urqcNvb3Tr8/PwO+/v7Ffv7+x75+fka6urqddrb3D38/Pwf+fn5FOrq6nTa29w86urqbNvb3T78/Pwo+vr6G/7+/or5+fkq6+vrddrb3D/+/v6w+fn5DePj41Pb29090NDQLtvb3T3+/v6l+fn5J/z8/Pv///+I29vbQdvb3ED8/Pz7/v7+cdTU1DTi4uNQ09PTK9/f4Ez9/f39////if39/f3+/v6L0tLSLeLi41T9/f39/v7+h9LS0irp6epk1dXVJ+Tl5VX9/f39/v7+if7+/v7///841dXVKenp6WP+/v7y+fn5KNjY2Cju7u5s3t7fJOfn51z/////////NlVXWCPX2Nlp3t7fJ+3u7m9XWVse2tvdZuHh4h3d3d9G6OjpFtvc3UhUWVwt2drbZVpgaC/x8vbO6OjqFtvb3ExcY2sw8fL2z+bo7Q/c3d5H6uzyCNvc3U1mb3wv8vL11HSC6BnU3u2Z6uzyCNvb3E93hecY19/uluzv9wXc3N5L8PP7Atvb3EqJm/gZ1NnnmaK89kns7Px18PP7Atra3E2lv/ZI6+z8cPT36R7a2v039/rrItnZ/jmy1PRR7Oz9dr7v84DR1vpn9/rsKNnZ/ji/7vN91Nj6Yfn86yPY2P9z+fzrIdnZ/36+7/OA0db6Z7LV9VLs7P1z+fzrItjY/3Kz1fVP7Oz9bvj77CTZ2f439ffpHNra/TuivfdJ7Oz8d4qc9D3U2eiZ9fjpHdra/TqMnfcZ19vpmfHz+gPb29xO7O/2B9zc3kV1guoY1N7ul2dvfi/y8vbR7O/2Btzc3kdocYAv8vL20+rs8gjb3N1M5+jtDt3d30VaYGkv8fL2z1VZXC7Z2dpq5ujtD93d30dXW18n29zeXefo6Rbc3N1M4ODhHN7e30BVV1kk1tfYav////7///8p4ODiHd3e30L8/Py1+Pj4X93d3iju7u5t/v7+/v///xoLCQkH8PHzhAsKCgnl5eln/v7+/v///yMMCgoK7OzubP7+/tv///9p/v7+9P///2oLCQkJ5OToZgoJCQj09PV2////9P///2oLCQkJ9PT1df7+/v3///+C/v7+/f7+/pcNDAwK9fX2eBEQEAjl5edh/v7+/f7+/okSEREI7e3uZv7+/hD5+fkR/v7+HPn5+RAUExMI5OTmYBkYGAL09PVy/v7+Kvn5+RAaGRkB9PT1cf39/R36+voR/Pz8Evn5+RwgICAB9PT1ciUlJQDl5edf/Pz8Evn5+RkmJiYA7e3tZf39/Qf7+/sD/f39Hfv7+wglJSUA5OTmXiAgIAH09PVy/f39MPv7+wkhISEB9PT1cfz8/BL5+fkV/f39G/r6+hkZGRkC9PT1cxQTEwfl5edh/f39Hfr6+hYUExMI7e3uZv7+/hH5+fkP/v7+GPn5+Q0REREI5OTmYA0MDAr09PZ3/v7+Kfn5+Q8NDAwK9fX2dv7+/v3+/v6F/v7+/v///5QKCQkI9PT1dgsJCQnl5eln/v7+/v///4YLCgoK7OzubP///9v///9p/v7+9P///2gLCgoJ5OToZgsJCQjx8fOE/v7+9P///2YLCQkI8fHzg/7+/v7///8i////9////ysNDA0I8vL0fg4ODwng4up0////+P///ycODhAJ5+jteTY3OhTw8PNMJicqGfHx80sRERIK3uDocRQVFwzs7PObNjc7LPHx81AUFhgN7Ozzmx4hKBXy8/eyNT5NI/T0978qMjYb7u7ymDZFsijd3e2QNj9PJPT097w3Rrgl5OXwllVl6SDw8PaGVWryJ/Dw9Yc/U9Ml3Nzqj1Bz9Wvr6/18XnL0M/Dw9YVRdfVs6+v9eWeN9GHt7f1Nf7rwce7u/VNnpfB+7Oz+e23M7Z/c3P1mgLvwcu7u/U9tze2f4+P9ao/i75nt7f1Fi+Dup+3t/URtze2f29v9ZGel8H7r6/56j+Hvse3t/URopfB96+v+d4C68HHu7v1KZ431Ye3t/FVQdPVs6+v9fD9U2yPd3euQZ4z1YO3t/VE/U9Yk5OTull1x8yTw8PWHTV3mKu/v9Yc2Rrcl29ztjyoyNxzt7fKYVGTmPPDw9ogqMjcc7e3ymDY/TiT09Pe2HSEoFPLy9rkUFhgM7OzznBESEwrg4elzHiEoFPLz97cREhMK5+fsdzY3OxPw8PNOJSYpGe/v8kwODg8J3+DpdA0MDQjx8fN9Njc5LO/v8k0NDQ0I8vL0ff////n///8oSE6mafj4+hsBBBEH/Pz8cwMHGwv6+vpx8vP79fn5+hkBAgsE+/v7ZwEEEQf8/Pxy9/j8+fn5+hgBAgsE+/v7ZwECCwT7+/tn5un47fn5+hkBBBEH/Pz8cgECCwT7+/tnGR93Ovj4+hwDCBsL+vr6cQIEEQf8/PxzBw1uK/j4+h4IFDcX9fX3ngMIGwv5+fpxBg11Lfj4+iERN/ZL8vL9hwgVOxj19fegBg15L/f3+SEROfVM8vL8hxE59Uzy8vyGBg11Lfj4+iAIFTsY9PT3oxE39kvy8v2HCA9vLPj4+h4DCBsL+fn6cwgUNxf19fehBAxMG/////8JGlof/v7+/gcVTBv/////CRlTHf7+/v4EC00c/////wQNXCH/////AgYjDf////8DCUsb/////wMJOxb/////AwlKG/////8CBiMN/////wIGNhX/////AgQbCv////8BAw8G9/f39wIFJQ7/////',
 'q6mmBPj16wDKyMYrza+BiNDbpQWuqecV0c/UAba1sgQiMywBrKurByg8XwGtqaUH0s/SAbq3tAMqPWIBraikB9PetwXAyrMKs7KwAhMXGgW5sqsCFBorA/f398H29vb21N6kB46O3AzNysczspJqY8XR6AZgY44HrMGdAcjQrgwyOFoAq6imB081OwCyq6YFqb2eAcbOsA1VNzsAsqqlBXqS1AC6wtgMt7KsAg8SJQPEuK0CCwoVAvf398bz8/Pzx9LpB1ZahAXOysc1qopjWcvWqgZiZtkGa4WSALzFuwpoNi4AsaunBU00OgCuqaYGaoPGALzD2A1PNjwAraikBniSggDAyLQLw7itAQ4IEAG+tq0CDAoWAvj4+Mjx8fHxyNSsBXd52wnMyccwvJxycN7lpAe7tOwkm7KQAbvEswk2NFEAsqynBig6VAGop6UHm7GUAbvDtwopPFUBp6WkBtSorArQvrEIwLatAg0QIQKzsKwCExcnAvf398T09PT02eKkBdrQ5DvJx8Yn2r6NmqeprAT1+/oC9Le+EsnArgckPEcBrKmmB0dRSgGoqKgG9LzAFsjCsQd3gHsBpqanBvHx8wC1t7oEtLCrAhkeJwOtra4DJyopC/f398D39/f3qampBPj9/gTEw8Qd8dqpwKKz5wj3+fvM////ALS0swPDxsMBqqmoBXR0dG39/f0A////ALa2tgOVlZWO/f39APX19bevuuwLr66uA0tMSw/9/f0AKCgoIff398D29vb2orTmBvH0+NvBwMMV+um61Ku23jD6+vs94uLjpKuy5QRmZmZk/f39APT09PHIx8dP29vdtK246wTy8vLmzc3NXPb29rSxueMY/f39ACcnJyfR0dJhpaWlpfb29sTz8/PzrLffM/f3+z7AwMIT++u+2P39/dv9/f257e3vrLK65CLW1tbRxcXFP3d3d2rPz85K7e3vprK65h5paWlc2traMUpKTEfk5fKqz8/QV6+vr6/////8/Pz8/Pb29sby8vLy/f390f7+/sfCwcMY+OW0zv7+/gD+/v4AJCQtFuLk9bcyMjIv1NTUQEVFRUH///8AIyMtFuHl9rU2NjYy////AP///wD+/v4A9fX2UkZGRkb8/PwAREREHvb29sP19fX1/v7+AP39/gDGxcUh6dCesq6qpQT8+/UA/v7+AP7+/gAqKikO////ADA6MAGsqqgH/v7+AP7+/gAyPjMBqaelBvDw8QC+urID/Pz8AP39/QC0srACGRsbCPf397/39/f3////iP/////9/f39/////9ny7R7+/v9d6urqx////891dXUT////RxAQEA/+/v7++fn5+f///8wRERER9/f39v//////////+Pj4+P///+T////////////////////95eXl5fb29vZ2hKhM+fn5gYaW903///973d3d3f7+/v1xg/hC////f/z8/Pz/////uNzxBf7+/5vGxsY/////7cbGxjP/////u+HzAP7+/4DLy8su////5rvv6RP+/v6G6urqxP///8wQEBAP/v7+/mdnaRj+/v6O////nP/////a7fki/v7+rv39/f3///////////////X//////////xISEhL+/v79//////////4SEhIS9vb29fj4+Pj////g/Pz8xv////2Gl/dU/v7/n3eFq0D9/f2p/Pz8/P////9gcJ059/f3rNvb29v39/f2tuDoE/7+/oLIyMgy////+cTExED////tu+joE////0DJyck0////3fb4+xT29vbNCAgKBfv7/PsOEBcN+fn6+e32/i7////ECAgKBfv7/Pvy+v8Z////iw4QFw35+fr5AAAAAPv7+/oAAAAA9vb39gAAAAD29vf1AAAAAPv7+/sAAAAA9vb39QAAAAD7+/z7HSdCKff39/X+9vol////6/72+kX////JGyU9Jff39/X+//sS////6xskPSX39/f1wuLtLP///2UxMTEu+/v7+zMzMzD7+/v70PjsLv///7lAQEA9+/v7+8jk7S/////m////2/39/Y7//////Pz8xvj4+Pj/////+Pj4s/7+/nWXl5kF/v7+AOnt9ej+/v4Hpqampv7+/oUDAwMD/v7+LAUFBQX+/v4A/v7+/v///4tCQkIv/f39AEFBQSr9/f0A/v7+/v///91DQ0Ms/Pz8AP7+/v79/f0aGyIaAf39/QAzNDci/f39JkpKT0X+/v4XGiEZAf39/QBSUlZO/v7+IB4lHQH9/f0AOUJXOfz8/DiLi4yL/v7+campqqn+/v5eOEFVNvz8/CaVlZaU/f39NUJMY0L+/v4a/f39A////xfb29kB/////8PH0TP+/v7+CgoKCv7+/s0HBwcH/v7+/gEBAQH/////pqamg/f39+9oaGgo9/f393x8fCX+/v7+o6Ojhv7+/vd/f38l/v7+9/7+/m7///9rJCQhAff39/ccHiQK9fX19SAjKgv8/Pz8IyMgAf7+/v4hJCoK/Pz89SwsKAD+/v73MDM8MPX19fVaW1xb9/f37WxsbWz///+ELzI7L/z8/Pxra21r////kzM3QTP8/Pz14uPly//////9/f39//////T09PT/////AgICAv////8BAQEB/////wEBAQH/////kJCQkMHBwcGCgoKCwsLCwpKSkpL/////jY2NjfX19fWTk5OT/////5ubm5nw8PTsQEA/P8LCwsI1Njg2wcHBwU5OTk7+/v7+QEA/P/X19fVVVVVV/v7+/mFiYWH/////MDI3MsHBwcFERUdFwsLCwkpKTEr+/v76MDI3MvX19fVKSkxK/v7+9EBAQ0H+/v7+6urq2f////2srKxz/v7+/UFBQwb///////////////sBAwAA/////wwMDAv+/v78FhYWFv////8JCQkJ/Pz8+A0NDQ37+/v5FhYWFv////8ODg4O+/v7+TY2NjX+/v7+CwsLC/z8/PYEBAQC/////wUFBQP/////CgoKCvz8/PgFBQUD/////w4ODg78/Pz5LjUqAf////+np6ma/////cnJyq//////KzMnAf/////CwsOT/v7+/C02KgH///////////////4BAQEB/////y8vLy//////8/Lz1v/////r6+uA//////b29l7/////dXV2Z/////+GhoZY////93R0c1n/////dXV2af////90dXRa9fX19WdnaFz/////fn5+cv////VxcXFg////+F1dXV3/////e3t7bv/////+/v7+/v7++GRkZFz19fX1W1tbWf////aNjY2N/////kVFRUH////+WVlZV/////9GRkZC9vb29kBAQED29vb2rqyqTP7+/gARERgB/v7+Y7q3tAL///8A9vb2A/7+/gA/Pz8P/v7+AAEBAQH+/v5x9vb2ePz8/AAGBgcE/v7+QgYGCAT+/v4v8vLyffz8/AAGBwgE/v7+PvHx8Zj8/PwAAwkQAf7+/kQuOzcB/Pz8AKqqqwH+/v4AAwkQAf7+/jUxPz0B/Pz8AAMJEQH+/v4YvL2/A////wCkpacI/f39AJ+gogj9/f0Av8DBAv///wCenqEH/f39ALu8vQL///8ANjU8Bf////////8A/////EJBSgP///8O/v7+AP///2T+/v4A////cf///wD////8+vr6AP7+/m8NDQ8G+/v7dA4OEAb+/v6R+vr6AP7+/pf///8A////wqOkphLLy9FfAwkQAf///8H///8A/v7+iD1IUQD4+PiKAwgPAf///3o9SFEA1NTWTQMIEAH///9W+Pj4AP///6D4+PgA/v7+a8fIyBH29vaG+Pj4AP///+DHyMgQw8PIQs7OzgjDxMuQwcHCBv7+/gDe+uUA/v7+APb6/Qf+/v4FJygkAf7+/gDu7u7n/v7+AH7qAQD+/v4AKCssBPr6+gA16lIA/v7+ADrtWwD+/v4ANTk5BPv7+wA07l0A/f7+ADo+PgX7+/sA6PtnAP3+/gDw9/2t/Pz8Ae72/ZH8/PwB6PtkAP7+/gDt9fyH+/v7AOn6bAD//v4A8fP2lfz8/AH7+/sA+/v7AM/PzwX7+/sA8fT3nvz8/BjS0tIF+vr6AOzv8378/PwC+vr6AP///xrO1d0E/////+j1/Rb+///dCwoNAv///28PLf0W/v//1QMCDAD/////SEhHCuTk5HEzLyMB4+Pj4zYyKAH+/v7+R0dGC////6I1MikB/f3+41JSUg3///+iY3ikAePj4+Kh3ueL4uL/sqrl6Yj+/v/NYXWeAf7+/v6s4+N6/P3/tmh9qwH8/P3kgZn+LeLi/sR1dXcp5OTkmISEhCn////FgZ3/VP3+/tn7+/sA/v7+h4ml/if9/f67pqampv7+/oUFBQUF/v7+AAMDAwP+/v4s9vb2wv7+/nXp7fXo/v7+B5eYmgX+/v4A/v7+7v39/RVBQUEq/f39AEJCQi/9/f0A/v7+/v39/RxFRUUx/Pz8AP7+/v7///+DICcfAf39/QBLTFFG/v7+FjQ0OCP9/f0mHiUeAf39/QAzMzcb/Pz8MBshGQH9/f0ARE5mRv7+/iWpqaqp/v7+WI2Njo3///+NQkxjQv7+/hv/////////pDdBVTb8/PwlCgoKCv7+/s0BAQEB/////wcHBwf+/v7+/f39A////xfEyNEx/v7+/tvb2QH//////v7+S////3B8fHwk/v7+92lpaSj+/v7+/v7+bf///2Vqamop9/f396Kioof39/fxLS0pAP7+/vcgIyoL/Pz89RweJAr8/Pz8LCwoAP7+/v4dHyUJ9fX19SMjIAH39/f3NThDM/z8/PVtbW5t////jltbXFv+/v70MzdBMvz8/PxeXmBf9/f35y4yOy719fX1AgICAv////8BAQEB/////wEBAQH/////4uPl0P/////09PT0//////39/f3/////nZ2dne/w8+2SkpKS/////4KCgoL19fX1mpqamf7+/v6Dg4OCwsLCwo2NjYzCwsHCYWFhYf////9PT09P/v7+/jY2OTf19fX1YGBgYP////87Ozw7wcHBwUA/Pj7CwsLCPz9DQP7+/v5KSkxK/v7+9EVFR0X19fX1Pz9CQP7+/v5EREdEwsLCwjAyNzLBwcHB//////////sMDAwL/v7+/AEDAAD/////6enp2/////1BQUMG/////6ysrHX+/v79PT09PP7+/v4NDQ0N+/v79AkJCQn8/PzzNTU1NP////4JCQkJ/Pz89BUVFRX/////Dw8PD/z8/PAFBQUD/////wQEBAL/////Dg4ODvz8/PQEBAQD/////woKCgr8/PzzMTguAf/////IyMmv//////39/f3////9LTYqAf/////////2////syszJwH/////8vLy1//////19fVU/////+rq6or///////////////4vLy8v/////wEBAQH/////ZmZnW/////5zc3NZ9fX19YWFhVj/////Z2doXf////+Hh4dZ////9XZ2d2n/////ZWVlXfX19fVdXV1d9vb29nFxcWH/////ZGRkW/////9/f39t////+Xt7e2v////1QUFBQPb29vZFRUVA9vb29o2NjY3////+QUFBQP////+1tbW1/////lpaWlj////29vb2A/7+/gABAQEB/v7+cT09PQ/+/v4ArqyqTP7+/gC6t7MC/v7+ABERGAH+/v5j9vb2mPz8/AAGBggE/v7+LAYGBwT+/v5H8fHxmPz8/AAGBwgE/v7+RfLy8nz8/PwAAwkRAf7+/jP7+/sA/f39ADxIRQH9/f0AAwkQAf7+/horODUB/Pz8AAMJDwH+/v4uubq7A/7+/gCfoKII/f39AKSlpgj9/f0AvL2+Av7+/gCjpKYH/f39AMDBwgP+/v4A/v7+AP///2T///8A/////P7+/gD///9xNjU8Bf////9CQUoC////Dv///wD////8oaGjEcvL0KcNDhAG+/v7cg0NDwb+/v6Uo6OlEvf29s7///8A////wfr6+gD+/v5jAwkPAf///8E1QEkA1tbXWv///wD///+6AwgPAf///3n///8A/v7+bQMIDwH///9Wzs7PCMPEym3Hx8gQw8PHQ/j4+AD+/v6ezs7PCPb29r/4+PgA/v7+Z/j4+AD///+tJygkAf7+/gCt6gEA/v7+AO7u7uf+/v4Avb2+Bv7+/gD0+PwI/v7+BdP65QD+/v4AMDQ0Bvr6+gBM7VsA/v7+AL7qUgD+/v4AOz4/Bfv7+wA17FQA/f7+ADY5OgT7+/sA6fpvAP3+/gDt9fyZ/v7+AfD2/bP9/f0B6PpsAP7+/gDu9fyr/Pz8AOb7ZAD+/v4A6Ortc/39/QHQ0NAF+/v7AODg4AX7+/sA6uzvf/39/QLk5OQE+vr6APL09p38/P0TCwoNAv///28DAgwB/////hAt/hD+/v/V+vr6AP///xro9v0Y/v7/3c/W2gT/////+/v7AP7+/pI3MiYB/f7+4zMvIgH+/v7+UVJRDf///7AyLiMB4+Pj4kZHRgzk5OSIbIK0Afz8/uOq5uky/P3/uKLf6Dj+/v/Fan+jAf7+/v6k3eND4uL/tmN3nAHj4+PjiqP+V/39/seDg4Mp////snV1din///+xiaX9Of39/tl3d3go5OTkgYGc/jXi4/6+BQUFBf///////////////wQEBAT+/v7+29vcp//////R0dEO/v7+/vf39+7//////v7+/v///////////////////////////////////////////////1lZWVnj4+Pj9/f38/////9CQ0IT+/v74T0+PhL8/Pz89/f38/////88PTwR4eHh4fj4+PX/////kpOSP/v7++GSkpOC/Pz873p6em//////jo6OPfz8/PyFhYV44+Pj44KDgzzh4eHh29vcp//////39/fu/////9HR0Q7+/v7+BQUFBf////8EBAQE/v7+/v//////////WlpaWuPj4+P/////////////////////ZGRkZP//////////////////////////+Pj49f////89Pj4S4eHh4UJDQxL8/Pz8+Pj49f////9BQkIS+/v74ff39/P/////hoeGP+Hh4eF6enpu4+Pj45KSkoH/////g4SDPPz8/PydnZ6K+vr67I6Pjj37+/vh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AwMGAOvw7gAJCQkJy8vLBPn5+QDs7OwA+/v7ABEREQL29vYOCgoKAbi4uQgGBgYBAgIDAvX19QEBAQIB+/v7EgAAAADHx8cFDBQYATLd2wDv7+8Av8jKAAsLDADs8fMAAxkVAEbg9QAPEhgA7PH0AODj5QDBw8QB8fHxALzIywASEhIQtre4BQkJCgDs8fMAAwQIAOvw8wAHBwgHw8PDBPT09AC5wMIB+vr6AA4ODgH39/cNCAgIAbKztAcEBAQBAwMEAvT09AECAgMB+vr6EQEBAQC/v78FDhIVATHLxQHw8PAAt8DHAQoKDAC2x9ICARQXAE7O5wAABhAA1+DmAgAGFQCytbgB8vLyALPByAEPDw8NrrCxBAcHCACzx9MCAAEHAMPU3QIGBggGu7u8BAABCQCpsbcB+fn5AAsLCwHr7O4LBgYHAausrQUDAwMBAAADAPPz8wEAAAMA+fn6EAAAAgC3uLgFAAIBAP39/fQAAAAA/v7+/gQEBQD9/f3sREo8AP39/fz29/cA/f399g8PDwv+/v7+BwICAPv7++gAAAAA/v7+/gAAAAD+/v7+DAQCAPz8/PQAAAAA/v7+/gkCAgD8/PztJCQkIP7+/v5jZGYA/Pz82U5QUgD7+/vKCQkJCP////9TVFYA/Pz8rQ0NDQ3/////TVlbAPv7++A0TjQB/f39+y5ELgH+/v76TFhaAPz8/OEvRy8B/f39+DxLTAD7+/vVHB0cAP///9ABAQEB////ewMEAwD+/v4A/v7+vv///wjY2dgE/v7+AP39/f3////H+vr68f///xD6+vr5////Po+Pj4////8U+vr65f///wGOjo6O/v7+Kdvb2yL+/v5F/////////zwoKCgA+/v7ACMjIwD7+/sA/////////x4kJCQA+/v7ACcnJyX+/v4OLzExAvv7+wD7+/v4////EFxfYFz///89LjAvAvv7+wBZXV1Z/v7+VCgqKgL7+/sA',
 'Tk1NDq+vr3h9fHwUuLi4Mnd2dhC5ubkxSkhIDqampnd4eHgQvb28NEpISAyhoaFoSUdHBbOzs25sa2sHuLi4MWloaAW6urktRUNCBaqqqm5qaWkFvb29L0NBQQSlpaViPTk4ALOzs3JtbGwBtLSzQHJxcQC1tbU4OjY1AKmpqW9zcnIAubm4Ozg0MwCnp6dsLyknALGxsWeLiooArKyrOZmYmACtra0zLSYlAKenp2WampkAsbGwMyojIQCsrKxrIBYUALGxsW+/vr4Ao6OiQtPT0wClpKRAHxUTAKioqG3V1dUAqampQx0TEACvr694FAkHAK6urmTx8fEAnJubOf///wC2tbU0EwgGAKSkpGP+/v4Arq6uNxMIBgCpqaltFg0MCaioqGT7+/sAt7e3Lfj39wCXlpY9Fw4NCp2dnWL5+PgAnZ2cQCIaGRazs7ORSEREP76+voDv7u4CmJiXK+jo6AKVlZUuUExMSK2trXjq6uoCnJycMfr6+vL+/v7y+/v79P7+/v7c3NwNnZycMtjY2Babm5oy+/v78/7+/v7a2toUoqGhN/v7+/D+/v7+/Pz88v7+/vLJycklp6amJsTExDajo6Mn+/v78P7+/vPFxcUzqampK/v7+/P+/v7w+/v78/7+/v6xsbA5r66uLampqTisrKst+vr68v7+/v6qqqo1sbGxMnJyclOoqKh4VVRUJMfHx5eUlJQptLS0JI6OjiOzs7MmU1JSJaysrIGQkJAjuLi4KExMTBucnJxd6OjocP////waDQoB/f395xoRDgD///8h//////////8fHx8W/v7+hSoqKh39/f3z6+vrXf////88NjQI/Pz86zw1Mwj8/Pzb6+vrXP////8+NzQJ/Pz81urq6ln////+AgEBAPv7+/QICAgA/f394yYlJQD///+TAgEBAPv7+/YiISEA////hAQDAwD7+/v1IyMjAv39/bL//////////4eHh0T////+KysrAv39/b99fX0//////JKSkgD///+qFg4NDf///zgJAwEB////IQoCAQD///8X/f39/P///yFgX19S////EDw8PDD///8c/////////wcCAgIC////HgEBAQH///8d/////////wYBAQEB////LAYGBgX///8OAAAAAP///zcBAAAA////IAEAAAD///8nAAAAAP///ysBAAAA////KQAAAAD///8sW1JPNf///yH8/Pz7////CcjCwb////8JV09LMP///x3NyMjG////DU9GQiX///8d/v7+/f////9RSklG/f396T89PTT///95/v7+9/////9DQ0M1////eWVlZUj9/f3o6+vrXP////9KRkUL/f393kZCQQv8/Pzd6+vrWv////9IQ0IL/Pz81+rq6lv/////AQEBAfz8/PUcHBwB/v7+1SMjIwD+/v7QAQEBAfz8/PYbGxsB/v7+wwEBAQH8/Pz1SEhIAf7+/q7/////////////////////R0ZGAf7+/r///////////z08PAH+/v7E/////////3QxMC8p////GUhFRD3///8W/////////3RSUVFB////FjU1NSr///8ZAQEBAf///wMBAQEA/v7+GQEBAQD+/v4bAQEBAf///wIBAQEA/v7+IwEBAQH///8CAAAAAP///ygBAAAA////JgEAAAD///8nAAAAAP///ygBAAAA////KgAAAAD///8mhYGBav7+/iL8/Pz6////w/z8/Pn////dgn5+Zv///x78/Pz5////mX97emX///8e//////////8hHh4a/f398x4dHRX+/v6F6enpbf////1EQ0MT////IVZVVRv9/f3n6+vrWv////xVUlIK/Pz8201KSgr8/Pzr6urqWf////xPTEsK/Pz85uvr61z/////EA8PB/v7+/IqKioF////pgwMDAL9/f3gDg0NB/v7+/MMDAwC/f392ggICAT7+/v1////AP7+/pGIiIhG/////P//////////1tbWAP7+/rn//////////yYlJQL9/f3G/f39/P///yE7Ojow////HF1cXFH///8QPz09Jv///zgyMTEX////FyUlJRH///8hBgYGBv///yABAQEB////HAICAgL///8fBgYHBv///w8FBQUE////Jf////////8GAAAAAP///y8BAAAA////JgEAAAD///8hAAAAAP///y0BAAAA////JAAAAAD///8qc3FxLf7+/iLY19fC////Cfz8/Pr///8Jcm9vLP///x77+/v5////DXZ0dDj///8c',
 'wPE6cv3+/mYDAQEA9/f3AAMB4AD8/fwA9uvcE/38+mcCdtMA/P78ASIqGBP39/cA+fjhUv399CgCAgQB8PDwAAICAwHw8PAA9/b7f/39/iwCAgQB7e3tAPX/2bn9/v06PRsnIOzs7AAazN0N/f79ABlkwwL9/f0AORQbGu/v7wArZcQD/f39AC4PGhTv7+8APm+eKf3+/QCcgZck/v3/PIyD6RL+/v9cInKhE/3+/QCenP4H/f7+JR50pwP9/f0A8eG/BPz8/QABB0YA+Pj4B////wD7/fsDmd/+D/z7/wADAeUA////ABIRxwD39/cBfm/4Cf39/wBPlMEE8fH/Aj6P5hD09PQShHP5Cv7+/wBGi+Qa9PT0FpV2kBL+/v4AEjh7AO/v7wE+a8EB/v7+AD++3BD///8AFEaFAPDw8AL9/v0A/P38BQpCagH19fUKZ2HQAP7+/gDy/P4S/f3/APj8/Ab9/f4AW1fFAf7+/gD6/ewC/Pz8AJnb9zn///8AUZL4APTo2gYfrmUDjqq3AykskALy6uYAs0CeAfLu8QYoLF4A8ujJAOfn5wDz8/YAErVnAvymtgIe6f0GMWCmAAshlwH06+UADhFfAPHm9QAj9vwDT0ORAO7u7gD39/kA9P73AAc+9QD8/PwUBB6GACtInwBC5P4AhIitAPb2/QARFT8B+fv+HyDy/ABKNKAAIj+5AcC+xAD99O8A/unnAA0ZbADt7e0AFRlNAdvQ2AEnLTUA6urpAOjo6QD09PMA+/T7APHq5wBqdZcGk5O+AAkSXwDs7OwADRIlAOfn5wA6RFQDgIXWAO/v7wD39/cA/v7+AP39/QD8/PwTChROATUygQA0RHMA+Pj4BP7+/gASGSsB/f39HhwmOwFHR7sADxxjAsrJyQDz9PMA7OzsAAkQPgHu7u4AFxklAsnHxgEnMS4B6urqAOrq6wD19fQA9fX1AOnq6QAnLk4GNzXtAAcMNgDs7OwADRYaAOfn5wAUMUIDPznxAPPz8wDu7u4A/v7+APz8/AT8/PwTCxI0ASUj8AAWHUEA+vr6A/7+/gARJjgB/P39HgsnNwExKvMACRA1AtTU1ADz8/MA7u7uAAgLKADu7u4AGBwdBMjHxgAnPyoB6+vrAP7+/gDo6OgA9fX1AOzs7AASOYQGK/PiAAYKIwDt7e0ADSIVAejo6AAb8b0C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CAgJAPHz9AAMDAwKu7y8Be7u7gHX2dsA9/f3AAYGBgL4+PgLAwMDAcTExAUBAQEBCwsLAvr6+gAHBwcB+/v7EgQEBAG3uLgHAQ8PADji8gDu8fEAobjaDAQGDADz9PUAGCUrAT/Z0QAZGRoA8PLyAObm5gHEx8oA8PDxAJu62AwPDw8PwcHBBAUFCgDz9fUABgYHAPHz8wAKCgoItre3Be3t7QDO0tQA9vb2AAcHCAL39/cLAwMEAb29vQUBAQEBCQkJAvn5+QAFBQYB+/v7EQMDAwGys7QGAAsRAEPS4QAABxMAj6K6BwADCwDm6OkAHCQmAT/JvAEXGBgAy9HTAOXl5QC5vMAAAAIOAIekugcNDQ8Nurq6BAABCADm6ekABQUHANHW2AAICAgHr7CxBO7u7gDDyMwA9fX1AAAABAD29vYLAAADALa3twYAAAIABwcHAvj4+AAEBAUB8vP0EAICAgGsra4FREk7AP39/fwTExMN/v7+/vf4+AD9/f31AAIBAP39/fcEBAUA/f393wAAAAD+/v7+BQIBAPz8/N4AAAAA/v7+/gAAAAD+/v7+CAIBAPz8/PAAAAAA/v7+/gwEAgD8/Pz0Hh4eHf7+/v5MT1EA+/v7vWFjZQD8/PzXDQ0NDf////9wcHIA/f39vgoKCgj/////PEtLAPv7+8ktQy0B/f39+zJNNAH9/f38PUtLAPv7+84zUTYB/f39+0xYWQD8/Pzh/v7+5////0L9/f39////x9jY2AL+/v4AHB0dAP///08DBAMA/v7+AAEBAQH///97/v7+k////0KOjo6O/v7+E/r6+vj///9D3d3djf7+/jf6+vr3////avv7+9H///8IJSUlIf7+/iYjIyMA+/v7ACgoKAD7+/sAJycnJv///w8pKSkA+/v7AP////////8cKSsrAvv7+wBbXl9b/v7+Nf///yD///8EKCoqAvv7+wD7+/vd////Di4wLwH7+/sA',
 'EwgGALGxsXX///8As7OzPvLy8gCbm5o/EwgGAKioqHTy8vIAoqGhRBMJBgClpaVnHhQRALW1tWzU1NQApaSkMr+/vwCjoqI6HRMQAK6urm3AwL8AqKioPB8VEwCoqKhiLCUjALW1tXKZmZgArq2tP4uKigCrq6tDKiMiAKurq2+Mi4sAsbCwRi0nJQCoqKhsOzc2ALGxsWdycXEAtrW1NW1sbAGzs7M6ODQzAKampmVubW0BuLe3Ojo2NQCqqqprR0VFBK+vr3BpaGgFurq6Omxrawe4uLc7Q0FBBKSkpG1tbWwIvLu7PUVDQwarq6t5Tk1NDKurq2d3dnYQubm5LH18fBS4uLgsSkhIDKGhoWR+fn4UvLu7LUpISA6np6dvUE9PGqenp2iOjo4jtLS0MZSUlCm0tLQvTUxMG5ubm2WWlpYouLi4M1RTUyaysrKSb29vTr6+voKpqag4rKysKLCwsDmurq4ndXV1Vq2trXmysrI2s7OzKvr6+vL+/v7y+/v79P7+/v7ExMQ2pKOjM8nJySWmpqYx+/v78/7+/v7Ly8oiq6urNfv7+/D+/v7+/Pz88v7+/vLY2NgWm5ubLN3d3Q2dnJws+/v78P7+/vPf398MoqKhL/v7+/P+/v7w+/v78/7+/v7o6OgClpWVOO/u7gKYl5c4+vr68v7+/v7w8PACnp6dPU5JSUWoqKh3IBgXE8fHx5T4+PgAl5aWNfv7+wC0s7MrIRkYFaysrID7+/sAs7OzLRcODQqenp5b6enpbP////xWVVUb/f3950RDQxP///8h//////////8dHR0V/v7+hSEeHhv9/f3z6+vrXf////9NSkoK/Pz861VSUgr8/Pzb6+vrXP////9XVFQL/Pz81urq6ln////+CAgIBPv7+/QLCwsC/f394y4uLgX///+TCAgIBPv7+/YrKysF////hA4NDQf7+/v1IyIiAv39/bL//////////4eHh0T////+KyoqAv39/b99fX0//////JOTkwD///+qPz09Jv///zgmJSUR////ITIxMRf///8X/f39/P///yFdXFxQ////EDs6OjD///8c/////////wcCAgIC////HgEBAQH///8d/////////wYBAQEB////LAYGBgb///8OAAAAAP///zcBAAAA////IAEAAAD///8nAAAAAP///ysBAAAA////KQAAAAD///8seXZ2Ov///yH8/Pz7////Cdva2sf///8JdnNzNv///x3f3t7P////DXJvbyz///8d/v7+/f////9lZWVJ/f396UNDQzX///95/v7+9/////8/PT00////eVFKSUX9/f3o6+vrXP////9GQkEL/f393kpGRQv8/Pzd6urqW/////9MSEcM/Pz81+vr61v/////AQEBAfz8/PUcHBwA/v7+1SMjIwH+/v7QAQEBAfz8/PYbGxsB/v7+wwEBAQH8/Pz1R0ZGAf7+/q7/////////////////////RUREAf7+/r///////////z8+PgH+/v7E/////////3Q1NTUq////GVJRUUH///8W/////////3RIRUQ9////FjEwLyn///8ZAQEBAf///wMBAQEA/v7+GQEBAQD+/v4bAQEBAf///wIBAQEA/v7+IwEBAQH///8CAAAAAP///ygBAAAA////JgEAAAD///8nAAAAAP///ygBAAAA////KgAAAAD///8mgn59af7+/iL8/Pz6////w/z8/Pn////df3t6Zf///x78/Pz5////mYJ+fmX///8e//////////8qKioc/f398x8fHxb+/v6F6Ojocv////0aEQ4A////IRkNCgL9/f3n6urqWv////w8NTMI/Pz82zw2NAj8/Pzr6urqWf////w9NzUJ/Pz85uvr61z/////BQQEAPv7+/IhICAA////pgkJCQD9/f3gBAMDAPv7+/MICAgA/f392gIBAQD7+/v1////AP7+/pGIiIhG/////P//////////1tbWAP7+/rn//////////yYmJgL9/f3G/f39/P///yE8PDww////HGBfX1L///8QFg4NDf///zgKAgEA////FwkDAQH///8hBgYGBf///yABAQEB////HAICAgL///8fBgYGBv///w8EBAQE////Jf////////8GAAAAAP///y8BAAAA////JgEAAAD///8hAAAAAP///y0BAAAA////JAAAAAD///8qUEdDJv7+/iLDvby6////Cfz8/Pr///8JT0ZDJf///x77+/v5////DVhPTDP///8c'
].map(s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
function hawkEtch(mesh,index){
 const g=mesh.geometry,n=g.attributes.position.count;
 // The wax mark is the last thing pressed onto the breast. A plain
 // sheet can use the same prefix. The extra sky vanes face open air.
 const data=index<0?new Uint8Array(n*8):hawkExposure[index].subarray(0,n*8);
 if(data.length<n*8)throw Error('Vesper panel '+index);
 const inter=new THREE.InterleavedBuffer(data,8);
 for(const side of [0,1])g.setAttribute(side?'aReverse':'aFace',
    new THREE.InterleavedBufferAttribute(inter,4,side*4,true));
}
function hawkLeaf(root,bones){
 const left=new THREE.Vector4(0,0,0,0),right=left.clone();
 const gift=new THREE.Vector4(0,0,0,0);
 const lights={uNest:{value:gift},uHawkGaze:{value:new THREE.Vector4(0,0,0,0)},uPinionL:{value:left},uPinionR:{value:right},uPinionSize:{value:1}};
 return {
    press(index,parent,s,x=0,y=0,z=0,shine=0){
       const mesh=jointModel(parent,s,x,y,z,shine,hawkStock);
       hawkEtch(mesh,index);
       // Read after the rider, rescue and recoil poses have been applied.
       // Each side can bank independently. The breast follows the mean.
       const uWingArc={get value(){
          const left=-bones[0].arm.rotation.z,right=bones[1].arm.rotation.z;
          return index<3?(left+right)*.5:index<6?left:right;
       }};
       Object.assign(mesh.material.userData.u??={},lights,{uWingArc});
       return mesh;
    },
    nest(point,power){gift.set(point.x,point.y,point.z,power);},
    clear(){gift.set(0,0,0,0);left.set(0,0,0,0);right.copy(left);lights.uPinionSize.value=1;},
    light(side,point,amount){
       if(!amount||CALM)return;
       root.updateWorldMatrix(true,false);
       lights.uPinionSize.value=Math.max(.01,root.matrixWorld.getMaxScaleOnAxis());
       (side<0?left:right).set(point.x,point.y,point.z,amount);
    }
 };
}
/* The reverse side of a torn address is the same blue as the feather
   in Tuck's hat. Open the outer vanes only after their cord gives way. */
function hawkRelease(bone,amount){
 if(amount<=.001){
    if(bone.sky)bone.sky.visible=false;
    return;
 }
 if(!bone.sky){
    const {wing,d}=bone;
    const s=new Sheet(false).at(0,0,0);
    for(let i=0;i<9;i++){
       const u=i/8;
       const x=d*(3.697-u*2.57+.142*Math.sin(i*2.121)),z=1.037+u*2.841;
       for(const edge of [-1,1]){
          const a=[d*(.617-.29*u),.106-.209*u+.153*edge,u*1.723+.29];
          const y=.125-u*.658+edge*.117;
          const b=[x,y,z];
          vane(s,a,b,.384,.046*edge,i%2?0x3186d6:0x3379bb,edge<0?0x135192:0x46c5ee,i%2?0xffdf7a:0xd5ffff);
          const tip=(p,h)=>[lerp(x,a[0],p)+d*h*u,lerp(y,a[1],p)+edge*.022,z+(a[2]-z)*p-(1-u)*h];
          s.tri(b,tip(.234,-.143),tip(.168,.114),i%3?0x77fbff:0xffdc7e);
       }
    }
    bone.sky=bone.leaf.press(-1,wing,s,0,0,0,0x07304e);
    bone.sky.castShadow=bone.sky.receiveShadow=false;
 }
 const m=bone.sky;
 m.visible=true;
 m.scale.set(.034+.966*amount,.753+.247*amount,.15+.85*amount);
 m.rotation.y=(1-amount)*.62*bone.d;
}
function makeHawk(free=false){
 const {root,body}=bodyGroup();
 const bones=[],leaf=hawkLeaf(root,bones),eyes=[],tail=branch(body,0,.03,.61);
 const S=new Sheet(false).at(0,0,0),blue=0x345086,night=0x18253e,ink=0x212853,scarlet=0xe74222;
 jewel(S,0,0,0,.96,.94,1.55,ink,night,9);
 for(const d of [-1,1]){
   S.plate([0,.28,-1.41],[d*.81,.35,-.62],[0,-.86,-.47],.056,0xf3d8a3,0xb97933);
   S.plate([d*.73,.32,-.83],[d*.97,.62,.09],[d*.51,-.62,.13],.033,blue,ink);
   S.plate([d*.97,.46,.1],[d*.55,-.64,-.43],[d*.73,.03,.92],.06,night,jet);
   S.tri([.84*d,.48,-.49],[.21*d,-.13,-1.21],[0,-.7,-.81],gild);
 }
 // Two arcs of gold lock the lost address at her breast.
 // This fold sits under the wax. The collar follows the outer facets
 // of the breast and comes to a point behind the seal.
 for(const d of [-1,1]){
    const pin=[d*.307,-.261,-1.417],shoulder=[d*.816,.329,-.81];
    S.plate([0,-.239,-1.436],pin,[0,-.823,-.99],.059,night,ink);
    S.plate(pin,[d*.384,-.306,-1.28],[0,-.823,-.99],.051,bronzeQuill,gild);
    S.plate([0,-.155,-1.46],shoulder,[d*.416,-.266,-1.31],.052,ink,night);
    S.tri([d*.083,-.16,-1.509],shoulder,[d*.297,-.172,-1.417],paleGild);
    S.tri([d*.268,-.219,-1.45],[d*.847,.297,-.796],[d*.367,-.258,-1.37],gild);
 }
 S.at(0,-.243,-1.354,Math.PI,Math.PI/2+.54);
 S.ring(10,.225,-.192,.306,.04,0x873a20,bronzeQuill);
 S.ring(10,.306,.04,.277,.137,0xec852b,paleGild,.029).disc(10,.278,.138,scarlet);
 stampWax(S,'Wing',.214,.142,paleGild);
 leaf.press(0,body,S);
 const H=new Sheet(false).at(0,0,0);
 jewel(H,0,.12,.028,.75,.745,.78,night,blue,10);
 H.plate([0,.46,-.62],[0,-.276,-1.27],[.313,-.18,-.515],.031,gild);
 H.plate([0,.46,-.62],[0,-.276,-1.27],[-.313,-.18,-.515],.031,paleGild);
 H.plate([0,-.276,-1.266],[0,-.5,-1.051],[0,-.224,-.459],.12,0xc96b2a);
 H.tri([.3,-.18,-.558],[-.3,-.18,-.558],[0,-.28,-1.24],0x723224);
 for(const d of [-1,1]){
    H.plate([.09*d,.23,-.846],[.811*d,.51,-.117],[.638*d,-.211,-.417],.041,jet);
    H.plate([.127*d,.214,-.851],[.725*d,.348,-.379],[.45*d,.035,-.727],.031,0xff5a15,0xffa442);
    H.plate([.17*d,.186,-.868],[.61*d,.275,-.533],[.411*d,.1,-.767],.015,0xffefae);
    H.plate([.037*d,.192,-.89],[.17*d,.426,-.796],[1.012*d,.773,.052],.045,gild,bronzeQuill);
    H.plate([.038*d,.182,-.891],[.35*d,.337,-.711],[.11*d,.352,-.812],.03,paleGild);
    H.plate([d*.1,.671,-.064],[d*.525,1.42,.823],[d*.69,.342,.062],.039,night,blue);
    H.plate([d*.477,.93,.415],[d*.525,1.434,.828],[d*.611,.779,.385],.015,gild);
    H.plate([d*.744,.37,-.16],[d*1.026,-.256,.713],[d*.51,-.22,-.4],.036,blue);
    H.plate([d*.571,-.034,-.501],[d*.813,-.46,-.025],[d*.23,-.38,-.552],.024,0xffd481);
 }
 H.plate([0,.24,-.893],[0,.914,-.388],[.276,.613,-.491],.024,paleGild);
 H.plate([0,.24,-.893],[0,.914,-.388],[-.276,.613,-.491],.024,gild);
 H.plate([0,.873,-.468],[0,1.46,.312],[0,.446,.39],.084,scarlet);
 const head=leaf.press(1,body,H,0,.49,-1.02);
 const gaze=new THREE.Vector4(free?2:1,0,0,0);
 head.material.userData.u.uHawkGaze={value:gaze};
 for(const d of [-1,1]){
    eyes.push(paperEye(head,d*.402,.232,-.821,new THREE.Color(0xff7919).multiplyScalar(.244),.832));
 }
 function watch(point){
    const local=head.worldToLocal(point.clone()).normalize();
    gaze.y=.071*local.x;gaze.z=.039*local.y;
 }
 const fan=new Sheet(false);
 for(let i=-3;i<=3;i++){
    const w=Math.abs(i)/3;
    vane(fan,[.127*i,.214-.09*w,0],[.49*i,.33+.18*w,2.45-w*.62],.33,.19,w>.7?jet:ink,blue,gild);
 }
 leaf.press(2,tail,fan);
 for(const d of [-1,1]){
   const arm=branch(body,d*.61,.27,0),wing=branch(arm,d*1.58,.22,-.64);
   const a=new Sheet(false),b=new Sheet(false);
   a.plate([0,.025,-.64],[1.6*d,.27,-.82],[1.46*d,.14,1.27],.112,ink,night);
   a.plate([.05*d,0,-.49],[.54*d,.05,1.4],[1.52*d,.15,1.06],.12,blue,jet);
   for(let j=0;j<5;j++){
      vane(a,[d*(.14+j*.32),.29+.04*j,-.63],[d*(.41+j*.3),.03*j,1.46-.04*j],.341,.193,j%2?blue:ink,night,j%2?gild:0xed4930);
   }
   for(let j=0;j<9;j++){
     const u=j/8;
     vane(b,[d*(.4-u*.31),.09-.24*u,u*1.84],[d*(3.54-u*2.64),.11-u*.632,1.01+u*2.72],.47,.119,j%2?ink:jet,j%3?blue:0x243567,j%4?gild:scarlet);
   }
   for(let j=0;j<6;j++){
     const u=j/5;
     vane(b,[0,.26,u*1.28],[d*(2.55-u*1.26),.25-.231*u,.98+u*1.52],.42,.174,j%2?ink:blue,night,0xffeab4);
   }
   b.plate([0,.265,-.12],[d*3.59,.14,.907],[d*.47,.38,.64],.049,0xef9832,gild);
   b.plate([d*.334,.31,.17],[d*2.62,.236,.786],[d*1.01,.462,.713],.035,night,jet);
   const first=d<0?3:6;
   leaf.press(first,arm,a);leaf.press(first+1,wing,b);
   const foot=branch(body,.37*d,-.51,-.051);
   const toes=new Sheet(false).at(0,0,0);
   toes.ring(6,.135,-.56,.197,.115,0xae6329,gild);
   for(let i=-1;i<=1;i++){
      const u=i*.22;
      toes.plate([0,-.46,0],[u,-.577,-.358],[u,-.795,-.282],.072,gild);
      toes.plate([u,-.6,-.35],[u,-.815,-.288],[u,-.76,-.19],.044,0x452437);
   }
   leaf.press(first+2,foot,toes);
   const joint={arm,wing,foot,d,leaf};
    if(free)hawkRelease(joint,1);
    bones.push(joint);
 }
 const shadow=contact(root,6.34,5.16,.72);
 return {root,body,head,eyes,tail,shadow,leaf,watch,feathers:bones,move(d,t,v){
    leaf.clear();
    const {wind,attack,breakdown,charge,phase,release,intro}=v;
    const blink=CALM?0:ss(.078,.007,Math.abs(Math.sin(t*.791+.273)));
    gaze.set(free?2:1+ss(.08,.73,release||0),0,0,(1-wind)*(1-attack)*Math.max(blink,.673*breakdown));
    const surge=d.b.phase?(d.b.state==='change'?ss(.01,1.76,d.b.age):1):0;
    const beat=lerp(Math.sin(4.03*t),Math.sin(5.34*t),surge),low=d.b.move==='stoop';
    const {k=0,side=0,drop=0}=v.recoil||{};
    const tips=v.recoil?.wave(.068),fan=v.recoil?.wave(.123);
    body.position.y=2.09+.17*beat+wind*(low?.68:.46)+.64*phase-.81*breakdown-attack*(low?.7:.46)+release*7.16+intro*3;
    body.rotation.x=.18-.19*wind-.3*attack-.61*breakdown+.29*release;
    body.rotation.z=-.11*Math.sin(t*2.7)+(d.b.move==='wing'?.67*attack:0);
    head.rotation.x=-.27-.11*beat+.31*wind-.76*breakdown;
    head.rotation.y=.11*Math.cos(t*1.6);head.rotation.z=0;
    tail.rotation.x=.12+.19*beat+.57*attack-.661*(fan?.k||0);
    // Vesper takes the cut on a shoulder. The pinions follow the
    // leading edge and the tail fan is the last to change course.
    body.position.z=.41*k;body.position.y-=.247*drop;
    body.rotation.x-=.347*k+.184*drop;body.rotation.z+=.328*side;
    head.rotation.x-=.486*k+.231*drop;head.rotation.y+=.458*side;
    for(const {arm,wing,foot,d:s} of bones){
      let flap=(.17+.38*beat)*(1-.56*wind)+wind*.915-.71*attack;
      flap+=.27*phase-.475*breakdown;
      arm.rotation.z=s*flap;
      arm.rotation.y=-s*(.23*wind-attack*.29);
      wing.rotation.z=s*(.36*Math.cos(t*4.03+.186)-.42*charge+.13*wind);
      wing.rotation.y=-s*(.22+.25*wind-.17*attack);
      foot.rotation.x=-.47+.22*beat+attack*1.29+.51*k;
      arm.rotation.z+=.166*k*s+.489*side+.227*drop*s;
      if(tips){
         wing.rotation.y+=s*.694*tips.k+.173*tips.side;
         wing.rotation.z+=.31*tips.side+.113*tips.drop*s;
         foot.rotation.x+=.228*tips.drop;
      }
    }
    shadow.material.opacity=.65-.36*release-.35*intro;
 }};
}
const bronzeQuill=0xb46a21;

/* Carmine wears a red seal like a shield. Each half of the wax stamp is
   mounted on two hinges. Six other legs keep the shell level as it runs. */
function makeCrab(){
 const {root,body}=bodyGroup(),legs=[],arms=[],eyes=[];
 const red=0xb7221e,orange=0xfa5027,umber=0x631526,berry=0x891520,ink=0x371c2d,cream=0xffe8b3;
 const S=new Sheet(false);
 jewel(S,0,-.34,.09,2.12,.87,1.62,umber,ink,12);
 S.at(0,.06,.18,0,-.13);
 S.ring(12,1.79,-.59,2.13,-.38,red,umber,.03)
  .ring(12,2.13,-.38,2.18,-.22,gild,bronzeQuill,.03)
  .ring(12,2.18,-.22,2.27,.08,berry,orange,.065)
  .ring(12,2.27,.08,1.81,.65,red,orange,.035)
  .ring(12,1.81,.65,.98,1.00,red,0xe93e26,.033)
  .ring(12,.98,1,.89,1.1,gild,bronzeQuill)
  .disc(12,.895,1.108,berry);
 stampWax(S,'Star',.8,1.128,paleGild);
 for(let i=0;i<8;i++){
    const a=i*.56+.81,z=Math.cos(a),x=Math.sin(a);
    vane(S,[1.43*x,.74,1.43*z],[2.48*x,.48,2.48*z],.63,.34,orange,berry,i%2?gild:paleGild);
 }
 S.at(0,0,0);
 for(const side of [-1,1]){
    // Shoulder escutcheons, gill folds and mouthparts.
    S.plate([side*.32,.18,-1.79],[side*1.21,.51,-1.63],[side*.92,-.55,-1.79],.11,gild,red);
    S.plate([side*.53,-.14,-1.95],[side*.98,.32,-1.79],[side*.82,-.76,-1.89],.105,orange,berry);
    S.plate([side*.4,-.26,-1.98],[side*.74,-.51,-1.96],[side*.32,-.87,-1.93],.114,ink);
    S.plate([side*.21,-.51,-1.93],[side*.61,-.66,-2.03],[side*.24,-.91,-1.97],.074,cream);
    // Whiskers.
    S.plate([side*.59,-.25,-1.91],[side*1.69,.34,-2.41],[side*.77,-.24,-1.81],.031,gild);
    S.plate([side*1.6,.25,-2.36],[side*1.69,.34,-2.41],[side*1.93,.02,-2.53],.035,bronzeQuill);
    S.at(side*.814,.09,-1.28,0,-.2,-side*.21)
     .ring(6,.213,.04,.154,1.21,red,ink)
     .ring(6,.21,.72,.20,.82,gild,bronzeQuill);
    jewel(S,0,1.08,0,.46,.42,.45,jet,ink,8);
    S.at(0,0,0);
    const x=side*1.037,y=1.16,z=-1.53;
    jewel(S,x,y,z-.323,.26,.216,.151,0xff9421,0xf75c25);
    jewel(S,x,y,z-.428,.122,.162,.107,paleGild,cream);
    S.plate([x-side*.43,y+.035,z-.5],[x+side*.52,y+.411,z-.12],[x+side*.24,y+.39,z-.32],.084,orange,red);
    eyes.push(paperEye(body,x,y,z-.56,0xffc54a,1.64));
 }
 S.at(0,-.13,-1.933,Math.PI,Math.PI/2+.16);
 S.ring(10,.605,-.22,.569,.123,gild,bronzeQuill).disc(10,.57,.125,umber)
  .ring(10,.505,.125,.48,.147,orange).disc(10,.48,.15,red);
 stampWax(S,'Star',.46,.161,cream);
 jointModel(body,S);
 const bolt=branch(body,0,.936,.51);
 const handle=new Sheet(false);
 handle.ring(10,.67,0,.52,.27,bronzeQuill,gild,.13)
  .ring(10,.52,.27,.284,.63,0x682b28,ink)
  .ring(10,.284,.63,.476,1.326,ink,0x5f342e)
  .ring(10,.48,1.33,.615,1.37,gild,bronzeQuill)
  .ring(10,.615,1.37,.57,1.574,gild,paleGild)
  .disc(10,.57,1.576,red);
 stampWax(handle,'Star',.48,1.59,gild);
 jointModel(bolt,handle);
 for(const s of [-1,1]){
    for(let i=0;i<3;i++){
       const hip=branch(root,s*(1.16-.124*i),0,i*.73-.58);
       const knee=branch(hip,s*1.71,.14,.38*i),leg=new Sheet(false),toe=new Sheet(false);
       leg.plate([0,.11,0],[s*.53,-.39,.086],[s*1.83,.11,.38*i],.43,berry,ink);
       leg.plate([0,.17,0],[s*1.71,.33,.38*i],[s*1.81,.03,.38*i],.302,orange,red);
       jewel(leg,s*1.71,.14,i*.38,.389,.398,.421,red,berry,6);
       jewel(leg,s*1.71,.14,i*.38,.418,.238,.44,bronzeQuill,gild,6);
       toe.plate([s*.26,.23,.03],[-.17*s,.12,.025],[s*.69,-1.65,.221],.34,red,berry);
       toe.plate([s*.27,.23,.04],[s*.584,-.71,.13],[s*.12,-.61,.11],.39,orange,red);
       toe.plate([s*.67,-1.54,.221],[s*.43,-1.28,.18],[s*.631,-1.867,.2],.158,ink);
       jointModel(hip,leg);jointModel(knee,toe);
       legs.push({hip,knee,s,i});
    }
    const arm=branch(body,s*1.52,.025,-.48);
    const elbow=branch(arm,s*1.31,.263,-.92);
    const claw=branch(elbow,s*.324,.09,-.88);
    const thumb=branch(claw,-s*.31,-.176,-.27);
    const humerus=new Sheet(false),wrist=new Sheet(false),palm=new Sheet(false),nail=new Sheet(false);
    jewel(humerus,s*.63,0,-.54,1.04,.48,.65,red,berry,7);
    humerus.plate([s*.09,.26,-.472],[s*1.44,.57,-1.03],[s*1.49,-.38,-.936],.31,orange,berry);
    humerus.plate([s*.72,.18,-.74],[s*1.68,.55,.14],[s*1.25,.44,-.91],.136,orange,red);
    jewel(wrist,0,0,0,.535,.53,.54,gild,bronzeQuill);
    jewel(wrist,s*.211,.056,-.441,.47,.461,.701,ink,berry,7);
    wrist.at(s*.33,.067,-.78,0,-Math.PI/2).ring(10,.61,-.12,.59,.14,gild,bronzeQuill,.034);
    jewel(palm,0,.032,.037,.979,.943,.987,red,berry,9);
    jewel(palm,s*.126,.271,-.24,.96,.845,.857,orange,red,8);
    const profile=(poly)=>poly.map(([x,y])=>[x*s,y]);
    palm.at(0,.1,-.39,-s*.29);
    palm.slab(profile([[.81,-.21],[1.067,.32],[.91,.96],[.391,1.47],[-.26,1.72],[-.87,1.71],[-1.46,1.45],
      [-.784,1.36],[-.385,1.09],[-.212,1.24],[.17,.81],[.029,.536],[-.32,.342],[.07,-.18]]),.823,red,umber);
    palm.plate([s*.91,.81,-.427],[-s*.26,1.72,-.432],[s*.12,.79,-.622],.067,orange,red);
    palm.plate([s*.81,.29,-.426],[s*.12,.79,-.62],[s*.95,.833,-.412],.06,orange);
    palm.plate([-s*.049,1.411,-.447],[-s*.28,1.757,-.439],[-s*1.47,1.46,-.476],.087,gild,bronzeQuill);
    palm.at(s*.075,.098,-1.031,Math.PI,Math.PI/2);
    palm.ring(10,.595,-.27,.514,.085,gild,bronzeQuill).disc(10,.514,.093,red);
    stampWax(palm,'Star',.455,.105,paleGild);
    nail.at(0,0,-.17,-s*.265);
    nail.slab(profile([[.211,-.45],[-.41,-.52],[-.92,-.412],[-1.27,-.15],[-1.537,.39],[-1.602,1],
      [-1.081,.58],[-1.117,.367],[-.847,.416],[-.53,.086],[-.216,.197],[.11,.14]]),.585,red,berry);
    nail.plate([-s*.11,-.414,-.311],[-s*1.333,-.091,-.32],[-s*.53,.091,-.51],.036,orange);
    nail.plate([-s*1.41,.028,-.313],[-s*1.61,1.04,-.34],[-s*.985,.54,-.31],.127,gild,bronzeQuill);
    jointModel(arm,humerus);jointModel(elbow,wrist);
    jointModel(claw,palm);jointModel(thumb,nail);
    arms.push({s,arm,elbow,claw,thumb});
 }
 const shadow=contact(root,8.24,6.81,.83);
 return {root,body,eyes,shadow,legs,arms,bolt,move(d,t,v){
    const {wind,attack,breakdown,phase,release,intro}=v;
    const {b}=d;
    const stomp=['stamp','press','double'].includes(b.move);
    // Unfold the wax arms when the guard is broken. The two halves
    // stay wide during the follow-through before the shell shuts.
    const last=b.state==='recover'||b.state==='change'||b.state==='free'?
       d.events.findLast(e=>e.type==='sealbreak'):null;
    const pinned=b.state==='stagger'&&d.p.action==='finish'?ss(0,.249,b.age):0;
    const open=last?ss(.678,.314,t-last.t):Math.max(pinned,breakdown);
    const {k:impulse=0,side=0,drop=0}=v.recoil||{};
    const clasp=v.recoil?.wave(.054);
    const clock=b.step*2.87+t*1.21+(b.move==='scuttle'?attack*19:0);
    const breath=Math.sin(t*3.08);
    const height=1.695+.065*breath+wind*(stomp?1.08:.17)-attack*(stomp?.52:.12)
       +.24*phase-.482*breakdown+release*7.1+intro*2.31;
    body.position.y=height;
    body.rotation.x=(stomp?.175:0)*wind-.13*attack-.21*breakdown;
    body.rotation.z=.031*Math.sin(clock)+.091*wind*Math.sin(6*t);
    // The shell recoils against six planted legs. The hinged seal
    // separates visibly at the wrist before springing back.
    body.position.z=.186*impulse;
    body.rotation.x-=.242*impulse+.086*drop;body.rotation.z+=.224*side;
    bolt.rotation.x=.36+.16*Math.sin(t*1.42)-wind*.54+attack*.69+.643*impulse;
    for(const {hip,knee,s,i} of legs){
       const stride=Math.sin(clock+Math.PI*(i+(s>0?1:0)));
       hip.position.y=height+.18*Math.max(0,stride);
       hip.rotation.y=s*(.31*stride-.12*i);
       hip.rotation.z=s*((1.7-Math.min(2.6,height))*.437+.11*Math.max(0,stride));
       knee.rotation.z=-s*((1.7-height)*.361+.066*stride);
    }
    for(const {s,arm,elbow,claw,thumb} of arms){
       const lift=(1.16+Math.sin(5.71*t+s)*.09)*wind;
       const chop=b.move==='pincer'?attack:0;
       arm.rotation.z=s*(.075+.092*Math.sin(t*2.3+s)+lift+.43*phase-.51*breakdown-.29*attack);
       arm.rotation.y=s*(.104+chop*1.19-.41*wind-1.228*open);
       arm.rotation.z+=s*.31*open;
       elbow.rotation.x=.05+.142*breath+.67*wind-.271*attack;
       claw.rotation.z=-s*(.046+.21*wind-.28*attack-.417*open);
       claw.rotation.y=-s*(.12+chop*.61-.494*open);
       const swing=.68*impulse+.32*s*side;
       arm.rotation.y+=s*swing*(.63-.957*open);
       elbow.rotation.x+=.395*swing+.119*drop;
       thumb.rotation.z=s*(.25+.12*Math.sin(t*2.11+s)+.513*wind-.41*attack);
       if(clasp){
          const snap=.59*clasp.k+.41*s*clasp.side;
          claw.rotation.z+=s*snap*.936;
          thumb.rotation.z-=s*.472*snap;
       }
    }
    shadow.material.opacity=.81-.25*wind-.4*release-.49*intro;
 }};
}


/* Palimpsest. A long strip of paper is folded into a string of scales.
   Every link advances the same distance along a changing three-dimensional
   tangent, so a tight bend never separates one page from the next. */
function makeWyrm(stair=false){
 const {root,body}=bodyGroup(),eyes=[],spine=[],whiskers=[];
 const jade=0x0d7e86,ink=0x12324d,deep=0x05546a,mint=0x67e4d2;
 const cream=0xffedd0,amber=0xfc9329,red=0xc7392a;
 const mane=branch(body),skull=branch(body,0,0,-.43),jaw=branch(skull,0,-.32,-.51);
 const head=new Sheet(false),lower=new Sheet(false),fringe=new Sheet(false);
 jewel(head,0,.12,0,1.392,1.165,1.43,jade,ink,10);
 jewel(head,0,.021,-.993,.811,.595,1.13,cream,0xe3ae74,8);
 jewel(head,0,.024,-1.806,.694,.432,.61,jade,deep,8);
 jewel(head,0,-.29,-1.11,.782,.281,1.01,red,0x4f212c,10);
 jewel(lower,0,-.093,-.61,.682,.249,1.031,0xb32d2b,0x691d2b);
 jewel(lower,0,-.287,-.614,.733,.291,1.075,paleGild,0xcf8734);
 for(const s of [-1,1]){
    // Ridged nose, lacquer nostril and swept mask.
    head.plate([s*.51,-.12,-2.166],[s*.224,.11,-2.402],[s*.46,.355,-2.099],.03,ink);
    head.plate([s*.418,.079,-2.333],[s*.201,.19,-2.366],[s*.23,.03,-2.414],.03,0xff5028);
    head.plate([s*.15,.46,-1.91],[s*1.03,.56,-.741],[s*.733,.12,-1.06],.08,0xe9bd85,cream);
    head.plate([s*.179,.453,-1.98],[s*.087,.735,-1.184],[s*1.121,.64,-.638],.08,cream);
    head.plate([s*.37,.532,-1.316],[s*1.443,.75,-.482],[s*.97,-.254,-1.019],.083,ink);
    head.plate([s*.448,.459,-1.349],[s*1.349,.58,-.589],[s*.974,-.082,-1.013],.083,red);
    head.plate([s*.49,.398,-1.366],[s*1.241,.468,-.803],[s*.91,.104,-1.17],.086,0xffb944);
    head.plate([s*.607,.381,-1.359],[s*1.031,.37,-1.033],[s*.882,.155,-1.223],.055,0xfff6bf);
    eyes.push(paperEye(skull,s*.851,.285,-1.292,0xff4924,2.13));
    head.plate([s*.199,.39,-1.541],[s*.61,.817,-1.098],[s*1.957,1.254,-.063],.11,gild,bronzeQuill);
    head.plate([s*.199,.39,-1.542],[s*.317,.624,-1.45],[s*.982,.78,-.991],.036,paleGild);
    head.plate([s*.643,-.321,-1.233],[s*1.432,.031,-.674],[s*1.863,-.55,.074],.15,jade,deep);
    head.plate([s*.584,-.35,-1.214],[s*.934,.115,-1.058],[s*1.714,-.69,.041],.056,cream);
    for(let j=0;j<4;j++){
       const x=s*(.572-.04*j),z=-1.864+j*.27;
       head.plate([x,-.228,z],[x,-.3,z+.32],[x*.9,j?-.598:-.962,z-.066],.091,cream,paleGild);
       lower.plate([x*.84,-.142,z+.693],[x*.88,-.142,z+.993],[x*.82,j?.224:.49,z+.793],.093,cream);
    }
    // The antlers split twice. Each tine has a hot foil tip.
    const tine=(a,b,c,w)=>{
       const v=p=>[p[0]*s,p[1],p[2]];
       vane(head,v(a),v(b),w,.19,amber,gild,paleGild);
       vane(head,v(b),v(c),w*.76,.17,bronzeQuill,gild,paleGild);
       head.plate(v(a),v(b),v([b[0]-.148,b[1]+.212,b[2]]),.147,gild,bronzeQuill);
    };
    tine([.612,.81,.11],[1.671,2.09,1.27],[1.82,2.94,2.39],.248);
    tine([1.29,1.639,.82],[1.62,2.433,.54],[1.91,2.94,.463],.18);
    tine([1.627,1.92,1.14],[2.16,2.36,1.38],[2.732,2.71,1.9],.184);
    head.plate([s*.58,.614,.019],[s*1.342,1.66,.83],[s*.963,.531,.462],.28,bronzeQuill,gild);
    for(let i=0;i<7;i++){
       const a=i/6,dy=(a-.5)*2.62;
       vane(fringe,[s*.621,dy*.45,-.023],[s*(1.62+1.363*Math.sin(a*Math.PI)),dy*1.21+.4,1.325+.4*a],.593,.329,
         i%2?mint:jade,i%3?deep:ink,i%2?cream:gild);
    }
    vane(fringe,[s*.463,.327,.235],[s*2.34,2.411,1.884],.54,.527,ink,jade,mint);
    vane(fringe,[s*.071,.78,0],[s*.597,2.31,1.918],.51,.54,jade,deep,cream);
    // Whiskers follow the snout and stream backwards in the air.
    const whisker=branch(skull,s*.56,-.092,-1.868),ribbon=new Sheet(false);
    const pts=[[0,0,0],[.664,.111,-.512],[1.432,.35,-.542],[2.391,.52,-.347],[3.087,.323,.23],
       [3.47,-.27,1.184],[3.42,-.968,2.019],[3.012,-1.054,2.771],[2.732,-.781,2.939]];
    const v=(p,w)=>[p[0]*s,p[1]+w,p[2]];
    for(let j=1;j<pts.length;j++){
       const a=pts[j-1],b=pts[j],w=.092*(1-.093*j);
       ribbon.quad(v(a,-w),v(b,-w),v(b,w),v(a,w),paleGild);
       ribbon.quad(v(a,-w*1.4),v(b,-w*1.4),v(b,-w),v(a,-w),amber);
    }
    jointModel(whisker,ribbon,0,0,0,0x522607);whiskers.push({s,whisker});
 }
 // Moon-seal brow and fire-paper beard.
 head.plate([0,.461,-1.976],[.29,1.184,-.369],[-.29,1.184,-.369],.07,gild);
 head.at(0,.932,-1.004,Math.PI,Math.PI/2+.514)
    .ring(10,.366,-.309,.328,.093,gild,bronzeQuill)
    .disc(10,.328,.102,deep);
 stampWax(head,'Moon',.309,.115,cream);
 for(let i=-2;i<=2;i++){
   const x=i*.144;
   lower.plate([x-.158,-.336,-1.356],[x+.153,-.341,-1.427],[x*2,-1.37+Math.abs(x),-.526],.076,i%2?mint:jade,deep);
 }
 jointModel(skull,head);jointModel(jaw,lower);jointModel(mane,fringe);
 const breath=paperEye(jaw,0,.084,-1.651,0x69faf4,3.16);breath.visible=false;
 for(let i=0;i<24;i++){
    const t=i/23,r=1.026-.84*t**1.38;
    const scale=new Sheet(false);
    jewel(scale,0,0,0,r,r*.973,.91,i%2?jade:deep,i%2?ink:0x184860,8);
    scale.at(0,0,0,0,Math.PI/2);
    scale.ring(8,r*.9,-.104,r*1.016,.123,i%3?mint:gild,i%3?jade:amber,.05);
    scale.at(0,0,0);
    if(!stair||i<17)vane(scale,[0,r*.34,-.37],[0,r*(2.06+.38*Math.sin(i*.61)),.99],r*.28,r*.36,mint,deep,i%2?gild:cream);
    for(const s of [-1,1]){
       scale.plate([0,-r*1.01,-.563],[s*r*.767,-r*.493,.031],[0,-r*.917,.47],.064,cream,amber);
       vane(scale,[s*r*.34,r*.47,-.31],[s*r*1.52,r*.44,.98],r*.31,r*.19,deep,jade,i%2?gild:mint);
       if(i===3||i===12){
          const x=s*r;
          scale.plate([x*.31,-.54,0],[x*1.41,-.65,.117],[x*1.21,-1.71,.74],.356,jade,ink);
          scale.plate([x*1.42,-1.55,.67],[x*.89,-1.741,.02],[x*1.02,-1.85,-.81],.282,gild,jade);
          for(let k=-1;k<=1;k++){
             const u=x*(1.01+.37*k);
             scale.plate([x*1.01,-1.78,-.484],[u,-1.967,-1.04],[u,-2.36,-1.13],.15,paleGild,gild);
          }
       }
    }
    if(i===23&&!stair)for(let j=-3;j<=3;j++)vane(scale,[.011*j,.015,0],[.619*j,.22+.137*j,3.14-.213*Math.abs(j)],.542,.274,j%2?mint:deep,jade,gild);
    const bone=jointModel(body,scale);
    bone.rotation.order='YXZ';spine.push(bone);
 }
 const shadow=contact(root,7.01,5.8,.75);
 return {root,body,eyes,shadow,skull,jaw,mane,breath,whiskers,spine,move(d,t,v){
   const {wind,attack,breakdown,phase,release,intro,progress}=v;
   const {b}=d,cast=['script','rays','storm','stars'].includes(b.move),sweep=b.move==='tail';
   const spin=v.turn??(sweep&&b.state==='strike'?ss(0,.98,progress)*TAU:0);
   const a=1.81*t,roll=.097*Math.sin(a);
   body.position.y=2.363+.227*Math.sin(a)+wind*.796-attack*(cast?.28:.646)+.851*phase-.97*breakdown+release*8.15+intro*3.32;
   body.rotation.y=spin;
   skull.rotation.x=-.126+.069*Math.sin(a+.29)+wind*.402-.27*attack-.46*breakdown;
   skull.rotation.y=.104*Math.sin(a-.5);
   skull.rotation.z=roll;
   // The airborne bell encounter supplies its own single impulse
   // and keeps the original pitch, delay and shoulder.
   const strike=v.recoil?.k||0,wave=v.recoil?.wave;
   if(wave){
      const {side,drop}=v.recoil;
      skull.rotation.z+=side*.484;skull.rotation.x-=strike*.417+drop*.228;
      skull.rotation.y+=side*.206;
   }else{
      skull.rotation.z+=strike*(v.recoil?.side||1)*.44;skull.rotation.x-=strike*.439;
   }
   skull.position.z=-.442+.443*wind-.595*attack+strike*.637;
   mane.rotation.copy(skull.rotation);
   jaw.rotation.x=-.134-.079*Math.cos(a*2)-.471*wind-.63*attack*Number(cast)-.126*phase+.09*breakdown;
   breath.visible=cast&&(wind>0||attack>0);
   breath.material.opacity=Math.min(1,wind+attack)*.93;
   breath.scale.setScalar(2.96+attack*2.24);
   const thread=wave?.(.087);
   for(const {s,whisker} of whiskers){
     whisker.rotation.z=s*(.122*Math.sin(a+s)+.32*wind+.25*attack-.28*breakdown);
     whisker.rotation.y=s*(.117*Math.cos(1.24*a+s)-.26*attack);
     if(thread){
        whisker.rotation.z+=s*thread.drop*.429+.197*thread.side;
        whisker.rotation.y+=thread.side*.613;
     }
   }
   let x=0,y=.114,z=0;
   for(const [i,link] of spine.entries()){
      const u=i/23;
      let yaw=Math.sin(a*.783-u*7.62)*1.434+.61*Math.sin(u*3.94+a*.343);
      let pitch=.486*Math.sin(a*.93-u*8.01)-.495+.284*breakdown;
      pitch=lerp(pitch,0,(sweep?attack:0)*.81);
      // The dragon takes the strike down the spine one joint at a time.
      if(wave){
         const pulse=wave(i*.023);
         pitch+=(.264*pulse.k+.125*pulse.drop)*(1-u);
         yaw+=.371*pulse.side*(1-.867*u);
      }else if(v.recoil)pitch+=.336*edgeFlex(v.recoil.age-i*.023)*v.recoil.weight*(1-u);
      const step=.724-.221*u;
      x+=step*Math.sin(yaw)*Math.cos(pitch);
      y-=step*Math.sin(pitch);
      z+=step*Math.cos(yaw)*Math.cos(pitch);
      link.position.set(x,y,z);
      link.rotation.set(pitch,yaw,.285*Math.sin(a-u*5.61));
   }
   shadow.material.opacity=.71-.46*release-.35*intro;
 }};
}
const guardians=[makeHawk(),makeCrab(),makeWyrm()];
for(const actor of guardians){
  actor.panels=[];
  actor.body.parent.traverse(node=>{
    if(node.isMesh&&node.material.emissive)actor.panels.push(node);
  });
}
/* Breaks can interrupt a windup or a strike, and a finish can
   interrupt a stagger. Rebuild that last silhouette from its event
   so the limbs yield into the interruption instead of teleporting.
   The same paper folds back through a saved or reversed reel. */
function guardianBeat(d,t,u){
 const {b}=d;
 const phase=b.state==='change'?Math.sin(u*Math.PI):0;
 let strike=b.state==='strike',wind=b.state==='wind';
 let pressure=1,fold=b.state==='stagger'?u:-1,turn=0;
 const broken=b.state==='stagger'||b.state==='recover'||b.state==='free'||b.state==='change';
 if(broken&&b.age<.394&&d.events.length){
    const hit=d.events.findLast(e=>e.type==='sealbreak'||e.type==='stagger'||e.type==='free');
    if(hit&&t>=hit.t&&t-hit.t<.394){
       const before=d.events.findLast(e=>e.type==='stagger'||e.type==='cast'||e.type==='warning');
       if(hit.type==='sealbreak'||hit.type==='free'&&(before?.type==='stagger'||d.p.action==='finish')){
          // A committed finish holds the open seal, even if its
          // original stagger has aged out of the two-second log.
          fold=.5;
          pressure=ss(.362,.011,t-hit.t);
       }else if(hit===before||hit.type==='free'){
          const from=d.events.findLast(e=>e.type==='cast'||e.type==='warning');
          const move=INK_MOVES[from?.text];
          if(move&&from.text===b.move){
             const cast=from.type==='cast';
             const span=cast?move.span:move.wind*d.rules.wind*(b.phase?.89:1);
             const elapsed=hit.t-from.t;
             if(elapsed>=0&&elapsed<=span+.0084){
                pressure=ss(.221,.006,t-hit.t);
                strike=cast;wind=!cast;u=sat(elapsed/span);
             }
          }
       }
    }
 }
 const lift=strike?ss(.263,0,u):wind?ss(0,.76,u):0;
 const attack=strike?ss(0,.201,u)*ss(1,.618,u):0;
 const breakdown=fold<0?0:ss(0,.12,fold)*ss(1,.88,fold)*(b.state==='stagger'?1:pressure);
 if(strike&&b.move==='tail'){
    const angle=ss(0,.98,u)*TAU;
    turn=(angle>Math.PI&&b.state!=='strike'?angle-TAU:angle)*pressure;
 }
 return {wind:lift*pressure,attack:attack*pressure,charge:(wind?u:strike?lift:0)*pressure,
    breakdown,phase,turn,progress:u};
}
function poseGuardian(d,t,entry=0,freed=0){
 const {b,index}=d,actor=guardians[index],u=sat(b.age/Math.max(b.duration,.01));
 for(let j=0;j<guardians.length;j++)guardians[j].root.visible=j===index;
 actor.root.position.set(b.x,0,b.z);
 actor.root.rotation.y=b.yaw;
 const beat=guardianBeat(d,t,u),{breakdown,phase,charge}=beat;
 actor.move(d,t,{...beat,release:freed,intro:entry,recoil:courtRecoil(d,t)});
 if(index===0)actor.watch(court.root.localToWorld(crewV(d.p.x,1.117,d.p.z)));
 const flashAge=b.state==='free'?Math.max(0,t-d.time):0;
 const hot=ss(.026,.158,b.flash-flashAge)*(CALM?.046:.21),flame=phase*.121+(b.phase?.013:0)+charge*.066;
 for(const m of actor.panels){
   const e=m.material.emissive.setHex(m.userData.shine||0);
   e.r+=.862*hot+flame+freed*.28;
   e.g+=.364*hot+flame*(index===2?1.62:.25)+freed*.205;
   e.b+=.156*hot+flame*(index===2?1.78:.066)+freed*.108;
 }
 for(const eye of actor.eyes)eye.material.opacity=(.56+charge*.43+.097*Math.cos(t*4))*(1-.83*breakdown);
 return beat;
}

