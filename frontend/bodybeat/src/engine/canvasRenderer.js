import { reachTiming } from "./movement.js";

export function drawMirroredVideo(ctx, video, w, h, beatPulse, theme, isFrozen = false) {
  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, w, h);
  ctx.restore();

  if (isFrozen) {
    ctx.fillStyle = "rgba(14, 116, 144, 0.36)";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#67e8f9";
    ctx.lineWidth = 18;
    ctx.strokeRect(0, 0, w, h);
  } else {
    ctx.fillStyle = `rgba(${theme.tintRgba}, ${0.3 - beatPulse * 0.08})`;
    ctx.fillRect(0, 0, w, h);
  }
}

export function drawLaneDivider(ctx, w, h) {
  ctx.save();
  ctx.setLineDash([14, 12]);
  ctx.beginPath();
  ctx.moveTo(w * 0.5, 0);
  ctx.lineTo(w * 0.5, h);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
  ctx.stroke();

  ctx.font = "900 14px sans-serif";
  ctx.fillStyle = "rgba(0, 240, 255, 0.65)";
  ctx.textAlign = "right";
  ctx.fillText("◀ P1 ZONE", w * 0.5 - 14, h - 18);
  ctx.fillStyle = "rgba(255, 42, 133, 0.65)";
  ctx.textAlign = "left";
  ctx.fillText("P2 ZONE ▶", w * 0.5 + 14, h - 18);
  ctx.restore();
}

export function drawLavaWave(ctx, w, h, lavaLevel, gameMode, theme) {
  const lavaHeight = h * 0.24 * lavaLevel;
  const lavaTopY = h - lavaHeight;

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

export function drawLaserLine(ctx, w, laserY, anyHit, theme) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, laserY);
  ctx.lineTo(w, laserY);
  ctx.lineWidth = anyHit ? 18 : 10;
  ctx.strokeStyle = anyHit ? "#ffffff" : theme.overheadColor;
  ctx.shadowColor = theme.overheadColor;
  ctx.shadowBlur = 20;
  ctx.stroke();

  ctx.fillStyle = "#fde047";
  ctx.font = "900 18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(theme.overheadText, w * 0.5, laserY - 14);
  ctx.restore();
}

export function drawPowerGate(ctx, w, h, progress, numPlayers, gateY = h * .24) {
  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(0, gateY);
  ctx.lineTo(w, gateY);
  ctx.lineWidth = 4;
  ctx.strokeStyle = progress >= 1 ? "#4ade80" : "#fde047";
  ctx.stroke();
  ctx.setLineDash([]);

  // Draw glowing hand-hold zones
  const zones =
    numPlayers === 1
      ? [0.32, 0.68]
      : [0.15, 0.35, 0.65, 0.85];

  for (const zx of zones) {
    ctx.beginPath();
    ctx.arc(w * zx, gateY - 18, 34, 0, Math.PI * 2);
    ctx.fillStyle = progress >= 1 ? "rgba(74, 222, 128, 0.35)" : "rgba(250, 204, 21, 0.25)";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = progress >= 1 ? "#4ade80" : "#fde047";
    ctx.stroke();
  }

  // Charge bar above gate line
  const barW = 220;
  const barH = 14;
  const bx = (w - barW) * 0.5;
  const by = gateY + 12;
  ctx.fillStyle = "rgba(15, 10, 8, 0.85)";
  ctx.fillRect(bx, by, barW, barH);
  ctx.fillStyle = "#4ade80";
  ctx.fillRect(bx, by, barW * Math.min(1, progress), barH);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, barW, barH);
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

export function drawTarget(ctx,t,x,y,time,style="crystal",calm=false){
  const progress=Math.min(1,Math.max(0,(time-t.spawnTime)/Math.max(.001,t.hitTime-t.spawnTime)));
  const r=t.radius,color=t.color,timing=reachTiming(t,time);
  const ready=!!timing, accent=timing==="PERFECT!"?"#ffdf58":"#ffffff";
  const size=calm?1:Math.min(1,.5+progress*3);
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);
  ctx.globalAlpha=ready||progress>.52?1:.85;
  const radius=r*1.14+(calm?0:(1-progress)*Math.min(80,r*1.2));
  ctx.lineJoin="round";
  ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);
  ctx.lineWidth=r*.18;ctx.strokeStyle="#110935";ctx.stroke();
  ctx.lineWidth=r*(ready?.105:.065);ctx.strokeStyle=ready?accent:color;ctx.stroke();
  // Four inward pointers mark a live target even without color or animation.
  if(ready){
    ctx.save();
    for(let i=0;i<4;i++){
      ctx.rotate(Math.PI/2);
      ctx.beginPath();ctx.moveTo(0,-radius+r*.12);
      ctx.lineTo(-r*.18,-radius-r*.2);ctx.lineTo(r*.18,-radius-r*.2);ctx.closePath();
      ctx.strokeStyle="#110935";ctx.lineWidth=r*.09;ctx.stroke();
      ctx.fillStyle=accent;ctx.fill();
    }
    ctx.restore();
  }
  const metal=ctx.createLinearGradient(0,-r,0,r);
  for(const [u,shade] of [[0,"#ffffff"],[.29,color],[.66,color],[1,"#231048"]])metal.addColorStop(u,shade);
  if(style==="star")drawStar(ctx,0,0,5,r*.96,r*.69);
  else if(style==="crystal")drawPolygon(ctx,0,0,6,r*.91,-Math.PI/2);
  else{ctx.beginPath();ctx.arc(0,0,r*.85,0,Math.PI*2);}
  ctx.strokeStyle="#160e3b";ctx.lineWidth=r*.11;ctx.stroke();
  ctx.fillStyle=metal;ctx.fill();
  ctx.lineWidth=r*.032;ctx.strokeStyle="#ffffffdc";ctx.stroke();
  const core=ctx.createLinearGradient(0,-r*.66,0,r*.66);
  core.addColorStop(0,"#433578");core.addColorStop(.56,"#151039");core.addColorStop(1,"#252052");
  disk(ctx,0,0,r*.626,core);
  limbSymbol(ctx,t.limbId,0,-r*.125,r*.425,"#fff");
  const side=t.limbId.startsWith("left")?"L":"R";
  disk(ctx,0,r*.64,r*.334,"#151334");
  disk(ctx,0,r*.64,r*.283,ready?accent:color);
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle="#130e36";ctx.font="bold "+Math.round(r*.42)+"px sans-serif";
  ctx.fillText(side,0,r*.66);
  ctx.restore();
}

export function drawFeedback(ctx,ft,w,h,split,placed=[]){
  const lane=split?w/2:w, left=split?ft.playerIdx*lane:0;
  const font=Math.max(13,Math.min(36,Math.round(Math.min(h*.045,lane*.076))));
  const gap=Math.min(lane*.025,font*.45);
  ctx.save();
  ctx.font="900 "+font+"px sans-serif";
  ctx.textAlign="center";ctx.textBaseline="middle";
  const width=Math.min(lane-2*gap,ctx.measureText(ft.text).width+font*1.3);
  const edge=width/2+gap;
  const x=Math.max(left+edge,Math.min(left+lane-edge,ft.x));
  // Hits from a two-hand reach can arrive on adjacent camera frames.
  const base=Math.max(font,Math.min(h-font,ft.y-font*1.5));
  let y=base;
  for(let row=0;row<=placed.length;row++){
    const options=row?[base-row*font*1.85,base+row*font*1.85]:[base];
    const open=options.find(cy=>cy>=font && cy<=h-font &&
      !placed.some(p=>Math.abs(x-p.x)<(width+p.width)/2+gap && Math.abs(cy-p.y)<font*1.75));
    if(open!==undefined){y=open;break;}
  }
  placed.push({x,y,width});
  ctx.globalAlpha=ft.alpha;
  ctx.beginPath();ctx.roundRect(x-width/2,y-font*.79,width,font*1.58,font*.79);
  ctx.fillStyle="#110c31ed";ctx.fill();
  ctx.strokeStyle=ft.color;ctx.lineWidth=Math.max(1,font*.07);ctx.stroke();
  ctx.fillStyle=ft.color;ctx.fillText(ft.text,x,y+font*.035,Math.max(1,width-font));
  ctx.restore();
}

export function limbCursor(ctx,l,limb,trail,r,frozen,calm){
  ctx.save();
  const paint=frozen?"#67e8f9":l.color;
  ctx.lineCap="round";
  if(!calm)for(let i=1;i<trail.length;i++){
    const f=i/trail.length;
    ctx.beginPath();ctx.moveTo(trail[i-1].x,trail[i-1].y);ctx.lineTo(trail[i].x,trail[i].y);
    ctx.lineWidth=r*f*1.2;ctx.strokeStyle=paint;ctx.globalAlpha=f*.65;ctx.stroke();
  }
  ctx.globalAlpha=1;
  disk(ctx,l.x,l.y,r*1.1,"#151433b3");
  disk(ctx,l.x,l.y,r,"#fff");
  disk(ctx,l.x,l.y,r*.9,paint);
  limbSymbol(ctx,limb,l.x,l.y,r*.64,"#151336");
  ctx.restore();
}

export function drawCoachSilhouette(ctx, w, h, targets, activeChallenge, beatPulse) {
  const boxW = 128;
  const boxH = 154;
  const bx = 18;
  const by = h - boxH - 18;

  ctx.save();
  ctx.fillStyle = "rgba(18, 12, 28, 0.78)";
  ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fde047";
  ctx.font = "900 10px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("COACH PREVIEW", bx + boxW * 0.5, by + 16);

  const cx = bx + boxW * 0.5;
  const bounce = activeChallenge?.type === "FREEZE" ? 0 : beatPulse * 4;
  const isDuck = activeChallenge?.type === "DUCK";
  const isJump =
    activeChallenge?.type === "LAVA" ||
    activeChallenge?.type === "JUMP" ||
    activeChallenge?.type === "GATE";

  const headY = by + (isDuck ? 66 : isJump ? 36 : 44) - bounce;
  const shoulderY = headY + 18;
  const hipY = shoulderY + 34;

  const p1Targets = targets.filter((t) => t.playerIdx === 0);
  const lhTarget = p1Targets.find((t) => t.limbId === "left_hand");
  const rhTarget = p1Targets.find((t) => t.limbId === "right_hand");
  const lfTarget = p1Targets.find((t) => t.limbId === "left_foot");
  const rfTarget = p1Targets.find((t) => t.limbId === "right_foot");

  const lHandPos = isJump
    ? { x: cx - 32, y: headY - 14 }
    : lhTarget
      ? { x: cx - 36, y: by + 26 + lhTarget.y * 85 }
      : { x: cx - 22, y: hipY - 4 };

  const rHandPos = isJump
    ? { x: cx + 32, y: headY - 14 }
    : rhTarget
      ? { x: cx + 36, y: by + 26 + rhTarget.y * 85 }
      : { x: cx + 22, y: hipY - 4 };

  const lFootPos = isJump
    ? { x: cx - 20, y: hipY + 24 }
    : lfTarget
      ? { x: cx - 30, y: hipY + 22 }
      : { x: cx - 14, y: hipY + 36 };

  const rFootPos = isJump
    ? { x: cx + 20, y: hipY + 24 }
    : rfTarget
      ? { x: cx + 30, y: hipY + 22 }
      : { x: cx + 14, y: hipY + 36 };

  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(cx, shoulderY);
  ctx.lineTo(cx, hipY);
  ctx.stroke();

  ctx.strokeStyle = lhTarget || isJump ? "#00f0ff" : "rgba(255,255,255,0.7)";
  ctx.beginPath();
  ctx.moveTo(cx, shoulderY);
  ctx.lineTo(lHandPos.x, lHandPos.y);
  ctx.stroke();

  ctx.strokeStyle = rhTarget || isJump ? "#ff2a85" : "rgba(255,255,255,0.7)";
  ctx.beginPath();
  ctx.moveTo(cx, shoulderY);
  ctx.lineTo(rHandPos.x, rHandPos.y);
  ctx.stroke();

  ctx.strokeStyle = lfTarget || isJump ? "#fde047" : "rgba(255,255,255,0.7)";
  ctx.beginPath();
  ctx.moveTo(cx, hipY);
  ctx.lineTo(lFootPos.x, lFootPos.y);
  ctx.stroke();

  ctx.strokeStyle = rfTarget || isJump ? "#4ade80" : "rgba(255,255,255,0.7)";
  ctx.beginPath();
  ctx.moveTo(cx, hipY);
  ctx.lineTo(rFootPos.x, rFootPos.y);
  ctx.stroke();

  ctx.fillStyle = activeChallenge?.type === "FREEZE" ? "#67e8f9" : "#fde047";
  ctx.beginPath();
  ctx.arc(cx, headY, 10, 0, Math.PI * 2);
  ctx.fill();

  const nodes = [
    { pos: lHandPos, color: "#00f0ff", active: Boolean(lhTarget || isJump) },
    { pos: rHandPos, color: "#ff2a85", active: Boolean(rhTarget || isJump) },
    { pos: lFootPos, color: "#fde047", active: Boolean(lfTarget || isJump) },
    { pos: rFootPos, color: "#4ade80", active: Boolean(rfTarget || isJump) }
  ];
  for (const n of nodes) {
    ctx.fillStyle = n.color;
    ctx.beginPath();
    ctx.arc(n.pos.x, n.pos.y, n.active ? 6.5 : 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Renders a multi-point sweeping hand-trace ribbon (Rainbow Arc, Halo Circle, Cross-Wave, or Zig-Zag)
 */
export function drawTracePath(ctx, trace, w, h, visualNow) {
  const pts = trace.points.map((p) => ({ x: p.x * w, y: p.y * h }));
  if (pts.length < 2) return;

  const progress = Math.min(
    1,
    Math.max(0, (visualNow - trace.spawnTime) / (trace.endTime - trace.spawnTime))
  );

  ctx.save();

  // 1. Background dashed guide track
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.setLineDash([14, 14]);
  ctx.strokeStyle = trace.color + "55";
  ctx.stroke();
  ctx.setLineDash([]);

  // 2. Completed glowing ribbon up to trace.completedIdx
  if (trace.completedIdx > 0) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i <= trace.completedIdx && i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.lineWidth = 16;
    ctx.strokeStyle = "#fde047";
    ctx.shadowColor = "#fde047";
    ctx.shadowBlur = 16;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // 3. Checkpoint nodes along the path
  pts.forEach((pt, idx) => {
    const done = idx <= trace.completedIdx;
    const isNext = idx === trace.completedIdx + 1;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, isNext ? 20 : 12, 0, Math.PI * 2);
    ctx.fillStyle = done ? "#fde047" : isNext ? trace.color : "rgba(255,255,255,0.25)";
    ctx.fill();
    if (isNext) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
    }
  });

  // 4. Moving Pacer Orb showing ideal hand speed along the ribbon
  const exactSeg = progress * (pts.length - 1);
  const segIdx = Math.min(pts.length - 2, Math.floor(exactSeg));
  const segT = exactSeg - segIdx;
  const pacerX = pts[segIdx].x + (pts[segIdx + 1].x - pts[segIdx].x) * segT;
  const pacerY = pts[segIdx].y + (pts[segIdx + 1].y - pts[segIdx].y) * segT;

  ctx.beginPath();
  ctx.arc(pacerX, pacerY, 24, 0, Math.PI * 2);
  ctx.fillStyle = trace.color + "66";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`TRACE ${trace.label}`, pts[0].x, pts[0].y - 26);

  ctx.restore();
}
