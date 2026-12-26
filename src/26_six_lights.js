/* Six stamped impressions leave the foot of Quire. The final approach
   lies in an inclined plane, tangent to a horizontal ring. Sample these
   curves at any time so the fine threads never jump after a slow frame. */
function answerFlight(i,age,festival,out={}){
 const life=age-4.58-i*.212;
 const t=Math.max(0,life);
 const live=festival?ss(0,1.38,t):1;
 const height=festival?ss(.22,8.86,t):.84;
 const phase=TAU*i/6;
 const angle=phase+age*(festival?.672:.201);
 const r=4.421+6.18*live+4.865*height+1.334*Math.sin(t*2.01+phase);
 const rise=1.78*Math.cos(t*1.384+phase);
 const x=r*Math.sin(angle),y=-4.268+23.17*height+rise,z=r*Math.cos(angle);
 const fan=festival?ss(11.977+i*.047,15.367+i*.101,age):0;
 const turn=phase-.244+.126*(age-15);
 const u=Math.cos(turn)*16.583,v=Math.sin(turn)*11.339;
 const depth=18.43+1.704*Math.sin(turn*3+age);
 out.x=overQuire.x+lerp(x,depth-.322*v,fan);
 out.y=overQuire.y+lerp(y,21.56+.944*v,fan);
 out.z=overQuire.z+lerp(z,-u-.103*v,fan);
 out.size=live*(.534+.177*height+.344*fan);
 out.roll=.168*Math.sin(1.82*t+phase)+.292*Math.cos(2.57*t+i)*(1-fan);
 out.flap=.243+Math.sin(4.316*t+phase)*.517;
 return out;
}
