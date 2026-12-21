import { drawFrost } from "./frostArt.js";
import { moltenFloor } from "./lavaArt.js";

export function drawMirroredVideo(ctx, video, w, h, beatPulse, theme, isFrozen = false, time = 0, calm = false) {
  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, w, h);
  ctx.restore();

  if (isFrozen) {
    ctx.save();
    ctx.fillStyle = "rgba(14, 100, 155, 0.26)";
    ctx.fillRect(0, 0, w, h);
    drawFrost(ctx,w,h,time,calm);
    ctx.restore();
  } else {
    ctx.fillStyle = `rgba(${theme.tintRgba}, ${0.3 - beatPulse * 0.08})`;
    ctx.fillRect(0, 0, w, h);
  }
}

export function drawLaneDivider(ctx,w,h,beatPulse=0,still=false){
  if(w<=0 || h<=0)return;
  const unit=Math.min(h/650,w/590,1.65);
  const pulse=still?0:Math.max(0,Math.min(1,beatPulse));
  const ink="#100c30",cyan="#00f0ff",pink="#ff2a85";
  ctx.save();
  ctx.translate(w/2,h-44*unit);ctx.scale(unit,unit);
  ctx.lineJoin="round";
  function paint(fill,border,width=2){
    ctx.fillStyle=fill;ctx.fill();
    if(border){ctx.strokeStyle=border;ctx.lineWidth=width;ctx.stroke();}
  }
  function shape(fill,border,...xy){
    ctx.beginPath();ctx.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1]);
    ctx.closePath();paint(fill,border);
  }
  function gradient(x,y,x2,y2,...stops){
    const g=ctx.createLinearGradient(x,y,x2,y2);
    stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color));
    return g;
  }
  // Leave the actual split fixed. Only the halo and equalizer react to music.
  const top=44-h/unit;
  const glow=14+7*pulse;
  ctx.fillStyle=gradient(-glow,0,glow,0,"#00f0ff00","#00f0ff35","#eeefff80","#ff2a8535","#ff2a8500");
  ctx.fillRect(-glow,top,2*glow,-top);
  ctx.fillStyle="#130e3e99";ctx.fillRect(-4,top,8,-top);
  ctx.fillStyle=cyan;ctx.fillRect(-2.6,top,2.6,-top);
  ctx.fillStyle=pink;ctx.fillRect(0,top,2.6,-top);
  ctx.fillStyle="white";ctx.fillRect(-.8,top,1.6,-top);
  for(let y=-95;y>top+15;y-=114){
    const r=6+2*pulse;
    shape(ink,ink,0,y-13,r,y,0,y+13,-r,y);
    shape(cyan,null,0,y-11,0,y+11,-r+1,y);
    shape(pink,null,0,y-11,r-1,y,0,y+11);
    drawStar(ctx,0,y,4,5,1.7);paint("white");
  }
  for(const side of [-1,1]){
    const color=side<0?cyan:pink;
    const gleam=side<0?"#bfffff":"#ffd4fa";
    const shadow=side<0?"#1356b6":"#a21270";
    ctx.save();ctx.scale(side,1);
    const enamel=gradient(0,-17,0,20,gleam,color,shadow);
    shape(ink,ink,10,-18,112,-18,140,2,112,24,10,24);
    shape(enamel,ink,10,-21,112,-21,140,-1,112,20,10,20);
    shape(gradient(0,-16,0,16,shadow,ink,"#27204c"),gleam,12,-16,108,-16,128,-1,108,15,12,15);
    for(const offset of [0,13]){
      const x=94+offset;
      shape(offset?gleam:color,null,x,-11,x+13,-1,x,10,x-7,10,x+5,-1,x-7,-11);
    }
    shape(gleam,null,30,-19,110,-19,80,-17,32,-17);
    for(let i=0;i<8;i++){
      const bar=(1+Math.sin(2.4*i+.6))*(3+5*pulse);
      ctx.fillStyle=i%3===0?gleam:color;
      ctx.fillRect(34+i*9,-23-bar,5,bar+1);
    }
    ctx.restore();
    ctx.font="900 26px sans-serif";ctx.fillStyle="white";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(side<0?"P1":"P2",side*60,0);
  }
  // Split enamel headphone cups surround a shared golden music note.
  disk(ctx,0,0,34,ink);
  disk(ctx,0,0,31,gradient(-29,0,29,0,cyan,"white",pink));
  disk(ctx,0,0,28,ink);
  disk(ctx,0,0,24,gradient(0,-24,0,24,"#6447ae","#211548","#392975"));
  for(const side of [-1,1]){
    const x=30*side;
    ctx.beginPath();ctx.roundRect(x-5,-8,10,22,5);
    paint(gradient(0,-8,0,14,"white",side<0?cyan:pink,side<0?"#1868d5":"#a21270"),ink);
  }
  const gold=gradient(0,-17,0,17,"#fffcdc","#ffe665","#ff9a19");
  shape(gold,ink,-4,8,-4,-13,14,-18,14,5,9,5,9,-9,1,-6,1,8);
  for(const [x,y] of [[-6,10],[7,6]]){
    ctx.beginPath();ctx.ellipse(x,y,7,5,-.3,0,Math.PI*2);paint(gold);
    disk(ctx,x-2,y-1,1.5,"#fff9cb");
  }
  drawStar(ctx,-13,-10,4,5+2*pulse,1.5);paint("white");
  ctx.restore();
}

export function drawLavaWave(ctx, w, h, lavaLevel, gameMode, theme, time = performance.now()/1000, calm = false) {
  const lavaHeight = h * 0.24 * lavaLevel;
  const lavaTopY = h - lavaHeight;

  if (theme.id === "volcano") {
    moltenFloor(ctx, w, h, lavaTopY, gameMode, theme, time, calm);
    return lavaTopY;
  }

  const grad = ctx.createLinearGradient(0, lavaTopY, 0, h);
  grad.addColorStop(0, theme.floorColors[0]);
  grad.addColorStop(0.25, theme.floorColors[1]);
  grad.addColorStop(1, theme.floorColors[2]);

  ctx.save();
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, lavaTopY);
  for (let x = 0; x <= w; x += 25) {
    const wave = Math.sin(x * 0.03 + performance.now() * 0.008) * 8;
    ctx.lineTo(x, lavaTopY + wave);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    gameMode === "hands" ? theme.floorTextHands : theme.floorTextFull,
    w * 0.5,
    lavaTopY + 34
  );
  ctx.restore();

  return lavaTopY;
}

export { drawLaserLine } from "./laserArt.js";

// Coordinates are local to one camera lane. The bright edge stays on the
// tracking threshold, even as the player's shoulder height changes.
export function drawPowerGate(ctx, w, h, progress, numPlayers, gateY = h * .24,
  raised = [], time = 0, calm = false) {
  if (numPlayers === 2) {
    for (let i = 0; i < 2; i++) {
      ctx.save();
      ctx.translate(i * w / 2, 0);
      drawPowerGate(ctx, w / 2, h, progress, 1, gateY, raised.slice(i*2,i*2+2), time, calm);
      ctx.restore();
    }
    return;
  }
  const charge = Math.min(1, Math.max(0, progress));
  const open = charge === 1;
  const scale = Math.min(w / 520, h / 570, gateY / 79);
  if (scale <= 0) return;
  const edge = w / (2 * scale);
  const span = edge * .42;
  const navy = "#171437";
  const gold = "#ffd875";
  const mint = "#54ffcd";
  const light = open ? mint : gold;
  const phase = calm ? 0 : time * 4;

  ctx.save();
  ctx.translate(w / 2, gateY);
  ctx.scale(scale, scale);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  function path(x, y, ...points) {
    ctx.beginPath();
    ctx.moveTo(x,y);
    for (let i=0; i<points.length; i+=2) ctx.lineTo(points[i],points[i+1]);
  }
  function stroke(color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function fill(color) {
    ctx.fillStyle = color;
    ctx.fill();
  }
  function enamel(...colors) {
    const g = ctx.createLinearGradient(0,-30,0,30);
    colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function halo(radius, color) {
    const g = ctx.createRadialGradient(0,0,0,0,0,radius);
    g.addColorStop(0,color);
    g.addColorStop(1,color+"00");
    disk(ctx,0,0,radius,g);
  }
  function glint(x,y,r) {
    drawStar(ctx,x,y,4,r,r*.28);
    fill("#fffde1");
  }

  path(-edge,0,edge,0);
  stroke("#161333aa",8);
  stroke(light,4);
  stroke("#fffde6",1.5);

  for (const side of [-1,1]) {
    const ready = open || raised[side === -1 ? 0 : 1];
    const color = ready ? mint : gold;
    ctx.save();
    ctx.scale(side,1);
    // Twin channels carry the shared charge inward to the jewel.
    path(0,0,span,0);
    stroke(navy,19);
    stroke("#9275d3",14);
    stroke("#30215b",11);
    if (charge > 0) {
      path(span,0,span*(1-charge),0);
      stroke(mint,10);
      stroke("#efffff",4);
      glint(span*(1-charge),0,8);
    }
    for (let i=0; i<3; i++) {
      const x = span+26+i*15;
      path(x,-9,x+32-i*4,-23+i*4,x+20-i*4,-5,x,3);
      ctx.closePath();
      stroke(navy,5);
      fill(color);
      path(x,-9,x+32-i*4,-23+i*4);
      stroke("#fffde3",2);
    }

    ctx.translate(span,-17);
    halo(56,color);
    disk(ctx,0,0,35,navy);
    disk(ctx,0,0,32,enamel("#fffef4",color,ready?"#129891":"#bc601e",color));
    disk(ctx,0,0,27,enamel(ready?"#21cbab":"#7357b7",navy));
    ctx.beginPath();
    ctx.arc(0,0,24,Math.PI*1.1,Math.PI*1.9);
    stroke("#ffffff70",1.5);
    limbSymbol(ctx,"right_hand",0,0,17,ready?"#adffeb":"#fff9dc");
    if (ready) {
      disk(ctx,19,21,13,navy);
      disk(ctx,19,21,11,mint);
      path(13,21,18,26,25,16);
      stroke(navy,3.5);
      glint(-22,-22,6+2*Math.sin(phase));
    } else {
      ctx.translate(0,-43+3*Math.sin(phase));
      path(-11,4,0,-4,11,4);
      stroke(navy,10);
      stroke(gold,6);
    }
    ctx.restore();
  }

  halo(55+charge*12,open?mint:"#ab76ff");
  path(0,-36,27,-11,27,7,0,36,-27,7,-27,-11);
  ctx.closePath();
  stroke(navy,9);
  stroke(enamel("#fffccd",gold,"#ac5626",gold),5);
  fill(open?"#037674":"#5532a2");
  for (const side of [-1,1]) {
    ctx.save();
    ctx.scale(side,1);
    path(0,-32,24,-10,13,-6);
    fill(side===1?"#ffffff":open?"#affff7":"#e6d6ff");
    path(0,-32,13,-6,0,24);
    fill(open?mint:side===1?"#8e69ff":"#ccaaff");
    path(13,-6,24,-10,24,6,0,32);
    fill(open?"#08bca0":side===1?"#4c23a4":"#774be6");
    path(0,32,13,-6,0,19);
    fill(open?"#bcfff4":"#ac80ff");
    ctx.restore();
  }
  if (open) {
    path(-12,0,-3,9,13,-10);
    stroke("#143354",9);
    stroke("#fff",5);
  } else {
    glint(-6,-10,6+charge*5);
  }
  if (!calm && charge > 0) {
    for (let i=0; i<12; i++) {
      const t = (time*1.4+i*.37)%1;
      const x = (i%2 ? -1 : 1)*(31+(span-43)*((i*.618)%1));
      glint(x,-9-t*42,(open?6:4)*Math.sin(t*Math.PI)*charge);
    }
  }
  ctx.restore();
}

function drawPolygon(ctx, cx, cy, sides, radius, rotation = 0) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const angle = rotation + (i * Math.PI * 2) / sides;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawStar(ctx, cx, cy, spikes, outerR, innerR, rotation = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = rotation + (i * Math.PI) / spikes;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function disk(ctx,x,y,r,fill){
  ctx.fillStyle=fill;
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}

// The same hand and shoe shapes are used on the targets and the player's
// markers. Draw in local coordinates so their silhouettes survive TV scaling.
function limbSymbol(c,limb,x,y,size,ink){
  c.save();c.translate(x,y);c.scale((limb.startsWith("left")?1:-1)*size,size);
  c.fillStyle=c.strokeStyle=ink;
  c.lineJoin="round";c.lineCap="round";
  if(limb.includes("hand")){
    c.lineWidth=.32;
    for(let i=0;i<4;i++){
      const u=i*.345-.53;
      c.beginPath();c.moveTo(u*.9,.23);c.lineTo(u,[-.42,-.74,-.87,-.68][i]);c.stroke();
    }
    c.beginPath();c.moveTo(.19,.62);c.lineTo(.89,-.04);c.stroke();
    c.beginPath();c.ellipse(0,.29,.64,.62,0,0,Math.PI*2);c.fill();
  }else{
    c.rotate(-.33);c.beginPath();
    c.moveTo(-.93,.2);c.quadraticCurveTo(-.94,0,-.6,-.08);
    c.lineTo(-.05,-.56);c.lineTo(.32,-.34);c.lineTo(.74,-.52);
    c.lineTo(.89,.23);c.closePath();c.fill();
    c.lineWidth=.19;c.beginPath();c.moveTo(-.83,.47);c.lineTo(.82,.47);c.stroke();
  }
  c.restore();
}

// Draw the themed rim inside the timing circle. The centre stays clear
// for the same limb symbol in every theme.
function targetFrame(c,r,color,style,shine){
  c.save();c.scale(r,r);
  const ink="#110d34";
  function finish(fill,stroke,width){
    c.fillStyle=fill;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function facet(a,b,d,fill){
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.closePath();
    finish(fill);
  }
  function metal(...colors){
    const g=c.createLinearGradient(-.27,-.83,.27,.83);
    colors.forEach((t,i)=>g.addColorStop(i/(colors.length-1),t));
    return g;
  }
  const enamel=metal("#ffffff",color,color,"#261847",color);
  if(style==="orb"){
    disk(c,0,0,.84,ink);
    disk(c,0,0,.80,enamel);
    // A tilted orbit, with twin moons against the dark outer edge.
    c.save();c.rotate(-.39);
    c.beginPath();c.ellipse(0,0,.913,.33,0,0,2*Math.PI);
    for(const [width,paint] of [[.15,ink],[.103,color],[.035,"#fff"]]){
      c.lineWidth=width;c.strokeStyle=paint;c.stroke();
    }
    disk(c,.854,-.126,.104,ink);disk(c,.854,-.126,.079,"#fff5b9");
    disk(c,-.873,.085,.065,"white");
    c.restore();
    for(const a of [-2.16,-1.94,-1.72,.24,.46,.68]){
      disk(c,.727*Math.cos(a),.727*Math.sin(a),.033,"white");
    }
  }else{
    const star=style==="star",count=star?10:6;
    const point=i=>{
      const a=-Math.PI/2+i*Math.PI*2/count;
      const length=star?(i%2 ? .656 : .936):.927;
      return [Math.cos(a)*length,Math.sin(a)*length];
    };
    if(star)drawStar(c,0,0,5,.936,.656);
    else drawPolygon(c,0,0,6,.927,-Math.PI/2);
    finish(enamel,ink,.068);
    for(let i=0;i<count;i++){
      const a=point(i),b=point(i+1);
      const mid=[(a[0]+b[0])*.427,(a[1]+b[1])*.427];
      facet(a,b,mid,i%2?"#ffffff6b":"#13064a60");
      facet(a,mid,[0,0],i%2?"#14044965":"#ffffffa8");
      if(star && !(i%2)){
        const prev=point(i-1);
        const tip=p=>[a[0]*.56+p[0]*.44,a[1]*.56+p[1]*.44];
        facet(a,tip(prev),[a[0]*.83,a[1]*.83],"#fff4b5");
        facet(a,tip(b),[a[0]*.83,a[1]*.83],"#ffae29");
      }
    }
    if(star)drawStar(c,0,0,5,.936,.656);
    else drawPolygon(c,0,0,6,.927,-Math.PI/2);
    c.strokeStyle=star?"#ffe678":"#efffff";c.lineWidth=.024;c.stroke();
  }
  disk(c,0,0,.65,ink);
  disk(c,0,0,.615,metal("white",color,"#7167bd",color));
  disk(c,0,0,.575,metal("#6355a1","#32275c","#100c30","#262052"));
  const x=style==="star"?-.72:-.51;
  const y=style==="star"?-.24:-.56;
  drawStar(c,x,y,4,.095+.066*shine,.034);
  finish("white");
  c.restore();
}

export function drawTarget(ctx,t,x,y,time,style="crystal",calm=false){
  const progress=Math.min(1,Math.max(0,(time-t.spawnTime)/Math.max(.001,t.hitTime-t.spawnTime)));
  const r=t.radius,color=t.color,ready=progress>=.78;
  const size=calm?1:Math.min(1,.5+progress*3);
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);
  ctx.globalAlpha=progress>.52?1:.73;
  const radius=r+(1-progress)*Math.min(80,r*1.34);
  ctx.lineJoin="round";
  ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);
  ctx.lineWidth=r*.112;ctx.strokeStyle="#110935ae";ctx.stroke();
  ctx.lineWidth=r*.065;ctx.strokeStyle=ready?"#ffffff":color;ctx.stroke();
  targetFrame(ctx,r,color,style,calm?0:Math.sin(progress*Math.PI*.5)**6);
  limbSymbol(ctx,t.limbId,0,-r*.1,r*.38,"#fff");
  const side=t.limbId.startsWith("left")?"L":"R";
  disk(ctx,0,r*.57,r*.26,"#151334");
  disk(ctx,0,r*.57,r*.224,color);
  if(ready)disk(ctx,0,r*.57,r*.19,"#fff");
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="#130e36";ctx.font="bold "+Math.round(r*.32)+"px sans-serif";
  ctx.fillText(side,0,r*.58);
  ctx.restore();
}

// Use only recent, continuous motion. A tracking jump must never paint a
// stripe across the camera or connect two different players.
function cometTail(c,points,r,paint){
  const last=points.length-1;
  let start=last, distance=0;
  while(start>0){
    const a=points[start-1],b=points[start];
    const length=Math.hypot(b.x-a.x,b.y-a.y);
    if(length>5*r)break;
    distance+=length;
    start--;
  }
  if(distance<r*.65)return;
  const energy=Math.min(1,(distance/r-.65)/4);
  c.save();
  c.lineCap="round";
  // Midpoint splines share tangents, even when the hand reverses direction.
  for(const [width,opacity,color] of [[1.7,.18,paint],[.98,.87,paint],[.25,.95,"white"]]){
    let {x,y}=points[start];
    c.strokeStyle=color;
    for(let i=start+1;i<=last;i++){
      const p=points[i],q=points[i+1]||p;
      const u=(i-start)/(last-start);
      const endX=(p.x+q.x)/2,endY=(p.y+q.y)/2;
      c.globalAlpha=energy*opacity*Math.sqrt(u);
      c.lineWidth=r*width*u;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(p.x,p.y,endX,endY);c.stroke();
      x=endX;y=endY;
    }
  }
  if(distance>r*2){
    for(let i=start+1;i<last;i++){
      const p=points[i],a=points[i-1];
      const dx=p.x-a.x,dy=p.y-a.y,len=Math.hypot(dx,dy);
      if(len<r*.2)continue;
      const offset=(i%2?1:-1)*r*(.55+i*.1)/len;
      c.globalAlpha=energy;
      const x=p.x-dy*offset,y=p.y+dx*offset;
      drawStar(c,x,y,4,r*(i%2?.19:.32),r*.061);
      c.lineWidth=r*.09;c.strokeStyle=paint;c.stroke();
      c.fillStyle="white";c.fill();
    }
  }
  c.restore();
}

export function limbCursor(ctx,l,limb,trail,r,frozen,calm){
  ctx.save();
  const paint=frozen?"#67e8f9":l.color;
  ctx.globalAlpha=1;
  if(!calm)cometTail(ctx,trail,r,paint);
  ctx.translate(l.x,l.y);ctx.scale(r,r);
  const glow=ctx.createRadialGradient(0,0,.93,0,0,1.64);
  glow.addColorStop(0,paint);glow.addColorStop(1,"transparent");
  ctx.globalAlpha=.48;disk(ctx,0,0,1.64,glow);ctx.globalAlpha=1;
  disk(ctx,0,.04,1.12,"#100d32");
  const rim=ctx.createLinearGradient(-.5,-1,.5,1);
  for(const [u,tint] of [[0,"white"],[.31,paint],[.47,"white"],[.73,paint],[1,"white"]])rim.addColorStop(u,tint);
  disk(ctx,0,0,1.04,rim);
  disk(ctx,0,0,.927,"#211548");
  const glass=ctx.createRadialGradient(-.18,-.34,0,0,0,.89);
  glass.addColorStop(0,"#fff");glass.addColorStop(.69,paint);glass.addColorStop(1,"#211548");
  disk(ctx,0,0,.875,glass);
  ctx.beginPath();ctx.ellipse(-.24,-.57,.41,.105,-.39,0,Math.PI*2);
  ctx.fillStyle="#ffffffbc";ctx.fill();
  limbSymbol(ctx,limb,0,.025,.635,"#110e33");
  drawStar(ctx,.68,-.72,4,.254,.074);
  ctx.fillStyle="white";ctx.fill();
  ctx.restore();
}

// Local coordinates are relative to the centre of the 128 x 154 preview.
export function coachPose(targets, challenge, beat, mode, calm) {
  const type=challenge?.type;
  const duck=type==="DUCK", freeze=type==="FREEZE";
  const jump=type==="JUMP" || (type==="LAVA" && mode==="full");
  const up=jump || type==="GATE" || type==="LAVA";
  const bounce=freeze || calm ? 0 : Math.min(1,Math.max(0,beat))*3;
  const head=(duck?79:jump?43:56)-bounce;
  const hip=head+(duck?35:42);
  const sides=[-1,1].map(sign=>{
    const side=sign<0?"left":"right";
    const target=part=>targets.find(t=>t.playerIdx===0 && t.limbId===side+"_"+part);
    const hand=target("hand"), foot=target("foot");
    const reach=!duck && !freeze && (up || !!hand);
    const lift=jump || (!duck && !freeze && !up && !!foot);
    return {
      sign,reach,lift,
      handY:up?32:reach?Math.max(31,Math.min(111,22+hand.y*100)):hip-3,
      handX:sign*(reach?44:duck?42:31),
      footX:sign*(jump?26:lift?36:duck?23:17),
      footY:jump?104-bounce:lift?115:134,
      glove:sign<0?"#00f0ff":"#ff2a85",
      shoe:sign<0?"#fde047":"#4ade80"
    };
  });
  return {head,hip,sides,duck,jump,freeze,
    cue:freeze?"FREEZE":duck?"DUCK":jump?"JUMP":up?"HANDS UP":"COACH"};
}

export function drawCoachSilhouette(ctx,w,h,targets,challenge,beat,mode="full",calm=false){
  const {head,hip,sides,duck,jump,freeze,cue}=coachPose(targets,challenge,beat,mode,calm);
  const scale=Math.min(1,w/420,h/395);
  const ink="#100e34", snow="#fffaff", light=freeze?"#84faff":"#ffdb60";
  ctx.save();
  ctx.translate(82*scale,h-172*scale);ctx.scale(scale,scale);
  ctx.lineCap=ctx.lineJoin="round";
  function gradient(top,bottom,...colors){
    const g=ctx.createLinearGradient(0,top,0,bottom);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  function paint(fill,border,width=2){
    ctx.fillStyle=fill;ctx.fill();
    if(border){ctx.lineWidth=width;ctx.strokeStyle=border;ctx.stroke();}
  }
  function box(x,y,width,height,r,fill,border,stroke){
    ctx.beginPath();ctx.roundRect(x,y,width,height,r);paint(fill,border,stroke);
  }
  function oval(x,y,rx,ry,fill,border){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);paint(fill,border);
  }
  function line(color,width,x,y,...points){
    ctx.beginPath();ctx.moveTo(x,y);
    for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function limb(color,...points){
    line(ink,12,...points);line(color,8,...points);line("#ffffff91",2,...points);
  }
  const pearl=y=>gradient(y,y+27,"#ffffff","#f2f6ff","#9799e1");
  const gold=y=>gradient(y,y+17,"#fffac1",light,freeze?"#0f9ad5":"#f58c22");
  box(-64,0,128,154,20,gradient(0,154,"#171333f5","#443289ed","#151133f5"),ink,4);
  box(-63,1,126,152,19,"transparent",light,1.6);
  oval(0,141,jump?20:39,6,"#0e0a35","#8261ce");
  for(const sign of [-1,1]){
    for(const [x,y,r] of [[49,65,4],[38,50,2],[52,103,2],[34,16,3]]){
      drawStar(ctx,x*sign,y,4,r,r*.24);paint(y===16?light:"#b9a8fd");
    }
  }
  ctx.fillStyle=light;ctx.font="900 11px sans-serif";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText(cue,0,15);
  for(const {sign:s,reach,lift,handX:x,handY:y,footX:fx,footY:fy,glove,shoe} of sides){
    const knee=s*(duck?32:lift?20:14);
    limb(lift?shoe:"#a199df",s*7,hip,knee,(hip+fy)/2-(lift?6:0),fx,fy);
    limb(reach?glove:"#a199df",s*13,head+23,s*(reach?32:26),reach?(head+27+y)/2:hip-9,x,y);
    if(lift)oval(fx,fy,15,11,shoe,snow);
    box(fx-11,fy-7,22,14,7,gradient(fy-7,fy+8,snow,shoe,shoe),ink);
    line(ink,2,fx-8,fy+3,fx+8,fy+3);
    if(reach)oval(x,y,13,13,glove,snow);
    oval(x,y,9,9,gradient(y-9,y+9,snow,glove,glove),ink);
    oval(x-s*6,y+3,3.5,4,glove);
    oval(x-3,y-4,3,1.6,snow);
  }
  box(-16,head+15,32,hip-head-11,12,pearl(head+16),ink);
  oval(0,hip-9,10,10,ink);
  drawStar(ctx,0,hip-9,5,8,4);paint(gold(hip-17));
  // Headphone band, pearl helmet and a smoked visor.
  box(-25,head-19,50,32,15,gold(head-19),ink);
  box(-22,head-16,44,35,15,pearl(head-16),ink);
  box(-19,head-10,38,24,12,gradient(head-10,head+14,"#403378",ink,"#24235a"),ink);
  for(const s of [-1,1]){
    box(s*24-4,head-7,8,17,4,gold(head-7),ink);
    if(jump)line("#91ffff",2.8,8*s-3,head+1,8*s,head-2,8*s+3,head+1);
    else oval(s*8,head,2.5,duck?1.4:4,"#85ffff");
    oval(s*12,head+5,2.6,1.3,"#ff83b2");
  }
  if(freeze)oval(0,head+6,2,2,"#94faff");
  else line(snow,1.9,-3,head+5,0,head+7,3,head+5);
  ctx.restore();
}

// Keep the timing guide on the exact same curves as the painted path.
// The halo repeats its first checkpoint. Wrap tangents across that seam.
function traceSegments(points) {
  const last=points.length-1;
  const closed=points[0].x===points[last].x && points[0].y===points[last].y;
  const bend=closed ? .276 : last===4 ? 1/6 : 0; // four-point lightning stays sharp
  return points.slice(0,last).map((a,i)=>{
    const b=points[i+1],prev=points[i-1]??(closed?points[last-1]:a);
    const next=points[i+2]??(closed?points[1]:b);
    if(!bend)return [a,{x:(2*a.x+b.x)/3,y:(2*a.y+b.y)/3},
      {x:(a.x+2*b.x)/3,y:(a.y+2*b.y)/3},b];
    return [a,{x:a.x+(b.x-prev.x)*bend,y:a.y+(b.y-prev.y)*bend},
      {x:b.x-(next.x-a.x)*bend,y:b.y-(next.y-a.y)*bend},b];
  });
}

export function drawTracePath(ctx, trace, w, h, visualNow, calm=false) {
  const pts=trace.points.map(p=>({x:p.x*w,y:p.y*h}));
  if(pts.length<2)return;
  const curves=traceSegments(pts);
  const color=trace.color,ink="#171137",gold="#ffb528";
  const scale=Math.max(.52,Math.min(1.55,h/650,w/820));
  const done=trace.completedIdx;
  const elapsed=visualNow-trace.spawnTime;
  const progress=Math.min(1,Math.max(0,elapsed/Math.max(.001,trace.endTime-trace.spawnTime)));
  const pulse=calm?0:(1-Math.cos(elapsed*7))*.5;
  ctx.save();
  ctx.lineJoin=ctx.lineCap="round";
  function stroke(paint,width){
    ctx.strokeStyle=paint;ctx.lineWidth=width;ctx.stroke();
  }
  function path(count){
    ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
    for(const [,u,v,b] of curves.slice(0,count))ctx.bezierCurveTo(u.x,u.y,v.x,v.y,b.x,b.y);
  }
  path(curves.length);
  stroke("#110932a8",11*scale);
  stroke(color,5*scale);
  ctx.setLineDash([2*scale,10*scale]);
  stroke("#ffffffdf",3*scale);
  ctx.setLineDash([]);
  if(done>0){
    path(done);
    stroke("#ffbd3438",24*scale);
    stroke(ink,15*scale);
    stroke("#e37919",11*scale);
    stroke("#ffd443",8*scale);
    stroke("#fffddb",3*scale);
    for(const [a,u,v,b] of curves.slice(0,done)){
      const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
      if(length<65*scale)continue;
      const mx=(a.x+3*u.x+3*v.x+b.x)/8,my=(a.y+3*u.y+3*v.y+b.y)/8;
      for(const side of [-1,1]){
        const x=mx+side*(dy*15+dx*9)*scale/length;
        const y=my+side*(dy*9-dx*15)*scale/length;
        drawStar(ctx,x,y,4,(side>0?6+pulse*2:4)*scale,1.5*scale);
        stroke("#813902",1.5*scale);ctx.fillStyle="#fff9c7";ctx.fill();
      }
    }
  }
  // The moving spark marks tempo. The large hand always marks the next hit.
  const segment=progress*curves.length;
  const idx=Math.min(curves.length-1,Math.floor(segment));
  const [a,u,v,b]=curves[idx],t=segment-idx,s=1-t;
  const at=k=>s**3*a[k]+3*s*s*t*u[k]+3*s*t*t*v[k]+t**3*b[k];
  ctx.save();ctx.translate(at("x"),at("y"));ctx.scale(scale,scale);
  disk(ctx,0,0,14,"#ffffff48");
  drawStar(ctx,0,0,4,13,4);stroke(ink,3);ctx.fillStyle="white";ctx.fill();
  ctx.restore();

  function checkpoint(i){
    const p=pts[i];
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(scale,scale);
    if(i===done+1){
      const glow=ctx.createRadialGradient(0,0,22,0,0,48);
      glow.addColorStop(0,color);glow.addColorStop(1,"transparent");
      disk(ctx,0,0,48,glow);
      ctx.beginPath();ctx.arc(0,0,30+4*pulse,0,Math.PI*2);stroke("white",2);
      disk(ctx,0,0,26,ink);disk(ctx,0,0,23,"white");disk(ctx,0,0,21,color);
      disk(ctx,0,0,17,ink);
      limbSymbol(ctx,trace.limbId,0,0,12,"white");
      drawStar(ctx,16,-16,4,8,2);ctx.fillStyle="white";ctx.fill();
    }else if(i<=done){
      const enamel=ctx.createLinearGradient(0,-18,0,17);
      for(const [pos,tint] of [[0,"white"],[.44,"#fff573"],[.5,gold],[1,"#ef6d09"]])enamel.addColorStop(pos,tint);
      drawStar(ctx,0,0,5,18,9);
      stroke(ink,6);stroke("#fff5bd",2);ctx.fillStyle=enamel;ctx.fill();
      drawStar(ctx,-3,-4,4,6,1.5);ctx.fillStyle="white";ctx.fill();
    }else{
      drawPolygon(ctx,0,0,6,12,Math.PI/2);
      ctx.fillStyle=ink;ctx.fill();stroke(color,2);
      drawStar(ctx,0,0,4,8,2.6);ctx.fillStyle="#f4f1ff";ctx.fill();
    }
    ctx.restore();
  }
  // Paint the active checkpoint last, especially where the halo closes.
  for(let i=pts.length-1;i>=0;i--)if(i!==done+1)checkpoint(i);
  if(pts[done+1])checkpoint(done+1);
  ctx.font="900 "+Math.max(11,Math.round(14*scale))+"px sans-serif";
  ctx.textAlign="center";ctx.textBaseline="middle";
  const label="TRACE "+trace.label;
  const left=Math.min(...pts.map(p=>p.x)),right=Math.max(...pts.map(p=>p.x));
  const y=Math.max(14,Math.min(...pts.map(p=>p.y))-50*scale);
  const width=Math.min(w*.46,ctx.measureText(label).width);
  const x=Math.max(width/2+4,Math.min(w-width/2-4,(left+right)/2));
  ctx.lineWidth=4;ctx.strokeStyle=ink;ctx.strokeText(label,x,y,width);
  ctx.fillStyle="white";ctx.fillText(label,x,y,width);
  ctx.restore();
}

// A hit award lives in the player's lane, just above the tracked hand or foot.
export function drawHitAward(ctx,hit,w,h,calm){
  const {perfect,points,player,split,double}=hit.award;
  const lane=split?w/2:w, edge=split?lane*player:0;
  const age=1-hit.alpha;
  const unit=Math.min(h/700,lane/330,1.6);
  const size=unit*(calm?1:1-.32*Math.exp(-age*15)*Math.cos(age*25));
  const pad=103*size;
  const x=Math.max(edge+pad,Math.min(edge+lane-pad,hit.x));
  const y=Math.max(60*size,Math.min(h-49*size,hit.y-unit*(calm?70:56+age*58)));
  const ink="#160d39",rim=perfect?"#ffdb55":"#76faff";
  const deep=perfect?"#b7390c":"#3042be";
  ctx.save();
  ctx.translate(x,y);ctx.scale(size,size);
  ctx.globalAlpha=Math.min(1,hit.alpha*3);
  ctx.lineJoin="round";
  function shade(a,b,...colors){
    const g=ctx.createLinearGradient(0,a,0,b);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function paint(fill,border,width=2){
    ctx.fillStyle=fill;ctx.fill();
    if(border){ctx.strokeStyle=border;ctx.lineWidth=width;ctx.stroke();}
  }
  function shape(fill,border,...coords){
    ctx.beginPath();ctx.moveTo(coords[0],coords[1]);
    for(let i=2;i<coords.length;i+=2)ctx.lineTo(coords[i],coords[i+1]);
    ctx.closePath();paint(fill,border);
  }
  const metal=shade(-53,-9,"#ffffff",rim,perfect?"#ff9e0c":"#00b8ff",deep);
  for(const s of [-1,1]){
    ctx.save();ctx.scale(s,1);
    if(perfect){
      shape(shade(-48,-11,"#fffdee","#ffd960","#ee8021"),ink,
        10,-32,58,-47,52,-34,43,-31,48,-31,39,-21,30,-19,34,-18,20,-8,9,-10);
      shape("#fffbed",null,16,-31,54,-44,49,-37,20,-26);
      shape("#fffbed",null,18,-23,43,-30,37,-25,19,-20);
    }
    shape(shade(-12,29,rim,deep,deep),ink,49,-10,88,-14,78,5,89,20,51,25);
    shape(ink,null,49,15,67,15,51,25);
    if(!calm){
      for(let j=0;j<(perfect?4:2);j++){
        const spread=1-(1-age)**3;
        const px=30+j*17+spread*14,py=(j%2?24:-31)-spread*(j+1)*4+age*age*18;
        drawStar(ctx,px,py,4,(j%2?6:9)*(1-age*.72),1.8);
        paint("#fffef1",rim,1.4);
      }
    }
    ctx.restore();
  }
  // Faceted crest catches the light on its upper left.
  if(perfect){
    drawStar(ctx,0,-30,5,25,13);paint(metal,ink,3);
    drawStar(ctx,0,-30,5,22,11);paint(metal,"#fff9bd",1.6);
    shape("#fffba7",null,0,-51,0,-30,-10,-33,-6,-38);
    shape("#fffde2",null,-20,-36,0,-30,-8,-29);
    shape("#eb700b",null,0,-30,12,-13,0,-19);
  }else{
    shape(metal,ink,-25,-33,-14,-45,14,-45,25,-33,0,-10);
    shape("#d9ffff",null,-22,-33,-13,-43,0,-43,-9,-33);
    shape("#fff",null,-9,-33,0,-43,9,-33);
    shape("#54eeff",null,-9,-33,9,-33,0,-13);
    shape("#718aff",null,9,-33,22,-33,0,-13);
  }
  drawStar(ctx,-10,-36,4,7,1.8);paint("#fff");
  const half=split?77:66;
  ctx.beginPath();ctx.roundRect(-half,-15,half*2,35,10);paint(ink,ink,5);
  ctx.beginPath();ctx.roundRect(-half,-16,half*2,34,10);
  paint(shade(-16,18,perfect?"#8e350e":"#3248aa",ink,"#302055"),rim,2.5);
  const base=double?53:33;
  ctx.beginPath();ctx.roundRect(-base,14,base*2,29,12);
  paint(shade(14,43,"#fffeec",rim,rim),ink,3);
  ctx.textBaseline="middle";ctx.textAlign="center";
  ctx.font="900 21px sans-serif";ctx.fillStyle="#ffffff";
  ctx.fillText((split?"P"+(player+1)+" ":"")+(perfect?"PERFECT!":"GREAT!"),0,1,2*half-10);
  ctx.fillStyle=ink;ctx.font="900 19px sans-serif";
  ctx.fillText((double?"×2 ":"")+"+"+points,0,29,2*base-8);
  ctx.restore();
}
