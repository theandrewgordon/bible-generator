// All lengths are in saddle coordinates. The chest continues below the
// viewport even at maximum lift, with both forelegs pivoting from it.
const coats=[
  ["#fff6ff","#bda6e4","#e23eac"],["#ffebf3","#dc82aa","#fd59b0"],
  ["#e9fbff","#79a1db","#279ce0"],["#7452b0","#301755","#c476ff"],
  ["#ffb894","#b32d29","#f92c42"],["#fff1db","#dd9b90","#e42564"],
  ["#fff0dd","#c28c84","#be0833"],["#e9a767","#89482c","#f76842"],
  ["#83efe5","#2074a1","#12b5a4"],["#ceffea","#87b6b1","#d98bf5"],
  ["#ffde8a","#b65c25","#ff9120"],["#e09a62","#893926","#d34c1e"],
  ["#fffaff","#aecad8","#da1332"],["#ffceb3","#965136","#ff65ae"],
  ["#c7874c","#61331b","#1cad69"]
];
export const isDeer=id=>id===7||id===13||id===14;
export const bells=["#fa274c","#ff8216","#ffdf18","#36d368","#428dff","#aa57ff"];
export function tack(c,x,y,t,color,s){
  c.save();c.translate(x,y);c.rotate(Math.sin(t*9+x)*.18);
  for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    c.fillStyle=color;
    c.beginPath();c.moveTo(0,0);c.lineTo(s*1.4,s*2.2);c.lineTo(s*.65,s*2);c.lineTo(s*.26,s*2.55);c.closePath();c.fill();
    c.beginPath();c.ellipse(.76*s,-.43*s,.84*s,.52*s,-.44,0,Math.PI*2);c.fill();
    c.strokeStyle="#fff3ae";c.lineWidth=s*.09;c.stroke();c.restore();
  }
  const g=c.createLinearGradient(-s,0,s,0);
  [color,"#fffadc",color,"#6c303e"].forEach((v,i)=>g.addColorStop([0,.27,.54,1][i],v));
  c.fillStyle=g;c.beginPath();c.arc(0,s*.62,s*.84,0,Math.PI*2);c.fill();
  c.strokeStyle="#ffde72";c.lineWidth=s*.13;c.stroke();
  c.fillStyle="#471e40";c.beginPath();c.arc(0,s*.9,s*.2,0,Math.PI*2);c.fill();c.fillRect(-s*.08,s,s*.16,s*.47);
  c.restore();
}
export function mountView(c,w,h,mount,arc,t,calm,sprite){
  const [light,dark,trim]=coats[mount]||coats[0];
  const unit=Math.min(w/172,h/310)*(1-.15*arc);
  c.save();c.scale(unit,unit);
  c.translate(0,-17-arc*37);
  const grad=(x,y,colors)=>{
    const g=c.createLinearGradient(x,0,y,0);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  };
  const gold=["#984812","#ffda5a","#fffbd6","#ffbc24","#93470c"];
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    // Foreleg folds beneath the raised knee. Hoof, cuff and fetlock
    // share the same transform so the joints stay together on landing.
    c.translate(0,(1-arc)*36);
    const stride=calm?0:side*.13*Math.sin(t*13)*(1-arc);
    c.translate(35,14);
    c.rotate(-2.22-arc*.25+stride);
    c.fillStyle=grad(-14,14,[dark,light,dark]);
    c.beginPath();c.ellipse(0,12,13,23,0,0,Math.PI*2);c.fill();
    c.translate(0,28);
    c.rotate(2.12+arc*(.2+side*.1));
    c.fillStyle=grad(-11,11,[dark,light,light,dark]);
    c.beginPath();c.moveTo(-12,0);c.bezierCurveTo(-13,18,-5,24,-7,41);
    c.lineTo(7,41);c.bezierCurveTo(6,25,14,12,12,0);c.bezierCurveTo(12,-14,-12,-14,-12,0);c.closePath();c.fill();
    c.fillStyle=grad(-9,9,["#491b4c",trim,"#ffe1a5","#562448"]);
    c.beginPath();c.moveTo(-7,38);c.lineTo(-10,50);c.lineTo(10,50);c.lineTo(7,38);c.closePath();c.fill();
    c.fillStyle="#452348";c.fillRect(-10,48,20,3);
    c.fillStyle=grad(-9,9,gold);c.fillRect(-9,33,18,6);
    c.fillStyle=trim;c.fillRect(-9,35,18,2);
    c.restore();
  }
  c.fillStyle=grad(-54,54,[dark,light,dark,light,dark]);
  c.beginPath();c.moveTo(-45,160);c.bezierCurveTo(-42,51,-69,-18,0,-27);
  c.bezierCurveTo(69,-18,42,51,45,160);c.closePath();c.fill();
  if(isDeer(mount))for(const side of [-1,1])for(let j=0;j<6;j++){
    c.fillStyle="#ffecd1";c.beginPath();c.ellipse(side*(35+8*(j%2)),6*j,2,3,.2,0,Math.PI*2);c.fill();
  }
  c.save();
  c.beginPath();c.moveTo(-55,-110);c.lineTo(55,-110);c.lineTo(49,-7);
  c.quadraticCurveTo(0,18,-49,-7);c.closePath();c.clip();
  if(!mount||!sprite(c,mount>12?"friends":mount>8?"seasons":mount>4?"friends":"stable",mount>12?2:(mount-1)%4,0,6,100))
    sprite(c,"pov",5,0,6,207);
  c.restore();
  for(const [width,paint] of [[10,grad(-52,52,gold)],[6,trim]]){
    c.lineWidth=width;c.strokeStyle=paint;c.beginPath();c.moveTo(-49,-7);c.quadraticCurveTo(0,18,49,-7);c.stroke();
  }
  // The saddle stays behind the withers as the camera pulls back.
  c.beginPath();c.moveTo(-49,58);c.quadraticCurveTo(0,10,49,58);c.lineTo(44,148);c.lineTo(-44,148);c.closePath();
  c.fillStyle=grad(-49,49,["#491949",trim,"#431841"]);c.fill();
  c.strokeStyle=grad(-49,49,gold);c.lineWidth=3;c.stroke();
  c.beginPath();c.ellipse(0,39,8,10,0,0,Math.PI*2);c.fillStyle=trim;c.fill();c.stroke();
  if(isDeer(mount)){
    for(const side of [-1,1]){
      const x=side*(mount===7?28:22);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        c.fillStyle=mount===13?"#ff8cbd":mount===14?"#fffce0":bells[i];
        c.beginPath();c.arc(x+5*Math.cos(a),-19+5*Math.sin(a),3.4,0,Math.PI*2);c.fill();
      }
      c.fillStyle="#ffcf38";c.beginPath();c.arc(x,-19,3,0,Math.PI*2);c.fill();
      for(let j=0;j<4;j++){
        c.save();c.translate(side*(9+(j%2)*5),-37+j*6);c.fillStyle=mount===13?"#ffd7e9":"#fffbdc";
        c.beginPath();
        if(mount===13){c.moveTo(0,3);c.bezierCurveTo(-8,-3,-2,-5,0,-2);c.bezierCurveTo(2,-5,8,-3,0,3);}
        else if(mount===14){for(let k=0;k<3;k++){const a=k*Math.PI*2/3;c.moveTo(2*Math.cos(a),2*Math.sin(a));c.arc(2*Math.cos(a),2*Math.sin(a),1.9,0,Math.PI*2);}}
        else {c.moveTo(0,-4);c.lineTo(2.5,0);c.lineTo(0,4);c.lineTo(-2.5,0);}
        c.fill();c.restore();
      }
    }
    const colors=mount===7?bells:[trim,trim];
    colors.forEach((color,i)=>{
      const x=(i/(colors.length-1)-.5)*74;
      tack(c,x,6-x*x*.005,t,color,mount===7?4.8:8);
    });
  }
  c.restore();
}
