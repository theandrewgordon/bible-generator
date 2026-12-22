// Use the same handedness as the mirrored preview. MediaPipe 27 is the
// player's anatomical left ankle. A filled pad means seen, a tick means step.
export function pads(c,x,y,size,lane,now,calm=false){
  c.save();
  for(let i=0;i<2;i++){
    const seen=now-lane?.last<260&&lane?.feet?.[i];
    const active=seen&&lane.accepted===i&&now-lane.acceptedAt<190;
    const r=size*(active&&!calm?1.13:1);
    c.save();c.translate(x+(i?1:-1)*size*1.26,y);
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);
    c.fillStyle=active?"#dbff70":"#122140e0";c.fill();
    c.lineWidth=Math.max(2,r*.12);c.strokeStyle=seen?"#74ffda":"#ffce91";
    if(!seen)c.setLineDash([r*.25,r*.2]);
    c.stroke();
    c.fillStyle=active?"#102346":"white";
    c.textAlign="center";c.textBaseline="middle";c.font="bold "+r+"px sans-serif";
    c.fillText(active?"✓":seen?(i?"R":"L"):"?",0,1);
    c.restore();
  }
  c.restore();
}

export function fitGuide(c,w,h,x,ready,now,calm){
  const size=Math.min(h*.79,w*.88);
  c.save();c.translate(w*x,h*.51);c.scale(size,size);
  c.strokeStyle=ready?"#a8ff96":"#c0f9ff";
  c.globalAlpha=ready||calm?.68:.52+.2*Math.sin(now*.005);
  c.lineWidth=.009;c.lineCap="round";c.lineJoin="round";
  c.beginPath();c.arc(0,-.37,.07,0,2*Math.PI);c.stroke();
  for(const side of [-1,1]){
    c.beginPath();c.moveTo(0,-.29);c.lineTo(side*.105,-.26);
    c.lineTo(side*.19,-.22);c.lineTo(side*.24,-.39);
    c.moveTo(side*.105,-.26);c.lineTo(side*.075,.045);
    c.lineTo(side*.12,.45);c.lineTo(side*.16,.45);
    c.moveTo(0,.06);c.lineTo(side*.07,.44);c.stroke();
  }
  c.restore();
}
