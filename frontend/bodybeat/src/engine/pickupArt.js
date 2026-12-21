import {gleam,glow} from "./kingdomArt.js";

const sun=["#ffea62","#ff8d26","#e63679","#8536b5"];
const sky=["#79fff4","#56beff","#9450ff","#ff64df"];

// Local units are relative to the enamel disk. Draw the lower feathers
// first so the gold leading edge overlaps the base of each one.
function wing(c,colors,spread){
  c.save();
  c.translate(.69,0);
  c.scale(spread,1);
  c.rotate(.32-.48*spread);
  for(let i=3;i>=0;i--){
    const x=2.37-i*.39,y=-1.25+i*.65;
    const paint=c.createLinearGradient(.12,.28,x,y);
    paint.addColorStop(0,colors[3]);
    paint.addColorStop(.43,colors[i]);
    paint.addColorStop(.78,"#fffbe3");
    paint.addColorStop(1,"#ffffff");
    c.beginPath();c.moveTo(0,-.44+i*.21);
    c.bezierCurveTo(.55,-.75+i*.32,x*.74,y+.52,x,y);
    c.bezierCurveTo(x-.14,y+1.02,.54,.77+i*.09,0,.5);
    c.closePath();
    c.lineWidth=.115;c.strokeStyle="#542254";c.stroke();
    c.lineWidth=.061;c.strokeStyle="#ffdf81";c.stroke();
    c.fillStyle=paint;c.fill();
    c.beginPath();c.moveTo(.11,.05+i*.12);
    c.quadraticCurveTo(x*.72,y+.77,x-.11,y+.18);
    c.quadraticCurveTo(x*.6,y+.96,.11,.05+i*.12);
    c.fillStyle="#ffffffad";c.fill();
  }
  c.restore();
}

export function pickupArt(c,r,x,y,radius,calm,sprite){
  if(!r?.pickup)return;
  const age=(r.clock-r.pickup.time)/.82;
  if(age<0||age>=1)return;
  const key=r.pickup.key,colors=key?sky:sun;
  const open=calm?1:1-(1-Math.min(1,age*4))**3;
  const fade=calm?1:Math.min(1,(1-age)*3);
  const size=radius*(.52+.48*open)*(.76+.24*fade);
  c.save();
  c.translate(x,y+radius*(calm?0:1.1*(1-open)-.64*age));
  c.scale(size,size);
  c.globalAlpha=fade;
  glow(c,0,0,2.48,colors[0]);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    wing(c,colors,.26+.74*open);
    if(!calm)for(let i=0;i<7;i++){
      const t=(age+i*.14)%1;
      const u=.8+t*2.65,v=.72*Math.sin(i*3.6)-1.38*t*t;
      const s=(i%2?.12:.24)*Math.sin(t*Math.PI);
      glow(c,u,v,s*2,colors[i%4]);
      gleam(c,u,v,s,"#ffffed");
    }
    c.restore();
  }
  function disk(rad,fill){
    c.beginPath();c.arc(0,0,rad,0,2*Math.PI);c.fillStyle=fill;c.fill();
  }
  const rim=c.createLinearGradient(-.4,-1,.4,1);
  ["#fffde4","#ffa52a","#fff5ac","#b45817","#fff590"].forEach((color,i)=>rim.addColorStop(i/4,color));
  disk(1.08,"#492050");disk(1.02,rim);disk(.88,"#28144e");
  glow(c,0,0,.89,colors[2]);
  sprite(c,key?"magic":"items",key?2:11,0,.8,1.65);
  if(key){
    c.beginPath();c.arc(0,-.07,.17,0,Math.PI*2);
    c.moveTo(0,.1);c.lineTo(0,.58);
    c.moveTo(0,.48);c.lineTo(.19,.48);
    c.moveTo(0,.31);c.lineTo(.13,.31);
    c.strokeStyle="#ffdf60";c.lineWidth=.1;c.stroke();
    gleam(c,-.11,-.19,.12,"#fff");
  }
  gleam(c,-.68,-.67,.28,"#fff");
  gleam(c,.74,.61,.18,"#fff");
  c.restore();
}
