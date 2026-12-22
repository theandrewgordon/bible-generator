import {baseline} from "./motionOptions.js";
import {pointFor} from "./tracking.js";
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
export function measure(lm, width, height, relaxed = false) {
  const [nose, a, b, left, right] = [0,11,12,15,16].map(i=>pointFor(lm,i,.55));
  if (![nose,a,b,left,right].every(p=>p?.visibility > .55 && p.y > .01 && p.y < .97 && p.x > .01 && p.x < .99)) return null;
  const y = (a.y+b.y)/2, x = 1-(a.x+b.x)/2;
  const span = Math.abs(a.x-b.x);
  if (span < .042 || (!relaxed && Math.max(left.y,right.y) > y-.025)) return null;
  const arm = Math.min(...[left,right].map((p,i)=>Math.hypot((p.x-[a,b][i].x)*width,(p.y-y)*height)));
  const reach = clamp(arm,span*width*.68,span*width*1.85);
  const seated = [23,24].every(i=>lm[i]?.visibility>.65 && lm[i+2]?.visibility>.65 &&
    Math.abs(lm[i].y-lm[i+2].y)*height < span*width*.4);
  const footY = [27,28].every(i=>lm[i]?.visibility>.55) ? (lm[27].y+lm[28].y)/2 : null;
  const torso=[23,24].every(i=>lm[i]?.visibility>.55)?(lm[23].y+lm[24].y)/2-y:null;
  return {x,y,span,footY,torso,rx:reach/width,ry:reach/height,nose:nose.y,noseX:1-nose.x,seated};
}

export function tune(player, settings) {
  const scores = player.recent || [];
  let level = {easy:-1, normal:0, challenge:1}[settings.difficulty] || 0;
  if (settings.adapt && scores.length >= 6) {
    const rate = scores.reduce((a,b)=>a+b,0)/scores.length;
    level = rate < .5 ? -2 : rate < .7 ? -1 : rate < .85 ? 0 : rate <= .95 ? 1 : 2;
  }
  return settings.gentle ? Math.min(-1,level) : level;
}
export function recordAttempt(player, hit) {
  player.recent = [...(player.recent || []),Number(hit)].slice(-12);
  player.attempts = (player.attempts||0)+1;
  if (hit) player.successes = (player.successes||0)+1;
}

export function targetFor(body, limb, x, y, lane, split, level, w, h) {
  const foot = limb.includes("foot");
  const scale = clamp(Math.min(w/1280,h/720),.3,2.5);
  const size = (split ? 43 : 50) * scale * (1-level*.12);
  if (body) {
    const sign = limb.startsWith("left") ? -1 : 1;
    const local = split ? (x-(lane ? .54 : .06))/.4 : x;
    const extension = .68 + level*.11;
    const up = y <= .32;
    const side = foot ? .78 : up ? .12 : clamp(Math.abs(local-.5)*3.8,.26,.9);
    x = body.x + sign*(body.span*.43+body.rx*side*extension);
    y = foot ? (body.footY||.88)-body.ry*.12 : body.y+body.ry*extension*(up ? -.87 : clamp((y-.43)*3,-.38,.72));
  }
  const pad = size/w+.015;
  return {x:clamp(x,split ? lane*.5+pad : pad,split ? (lane+1)*.5-pad : 1-pad),
    y:clamp(y,Math.max(.13,size/h),.93), radius:size, scale};
}

// A reach must travel into the circle. Holding after arrival is fine.
export function judge(t, limb, now, w, h, span=0) {
  if (!limb?.visible){t.previous=null;return null;}
  const enhanced=!baseline&&span>0;
  if(enhanced&&Number.isFinite(limb.ms)&&limb.ms<=t.lastSeen)return null;
  if(enhanced)t.lastSeen=limb.ms;
  const x=(enhanced?limb.rawX??limb.x:limb.x)-t.x*w,y=(enhanced?limb.rawY??limb.y:limb.y)-t.y*h;
  let distance=Math.hypot(x,y);
  const prior=t.previous;
  if(Number.isFinite(limb.ms)&&limb.ms!==prior?.ms){
    t.previous={x,y,ms:limb.ms,time:now};
    // Only interpolate between real observations in the timing window.
    if(prior&&limb.ms>prior.ms&&limb.ms-prior.ms<=(enhanced?100:135)&&now-prior.time<=.15&&
       Math.abs(prior.time-t.hitTime)<=t.window){
      const dx=x-prior.x,dy=y-prior.y,d2=dx*dx+dy*dy;
      if(d2>0&&d2<(.36*w)**2){
        const u=clamp(-(prior.x*dx+prior.y*dy)/d2,0,1);
        distance=Math.hypot(prior.x+u*dx,prior.y+u*dy);
      }
    }
  }
  if(distance<t.radius*2&&Math.abs(now-t.hitTime)<=t.window)t.near=true;
  const range = enhanced?clamp(t.radius+.15*span,1.52*t.radius,1.85*t.radius):t.radius*1.52;
  if(enhanced){
    if(t.consumed)return null;
    if(distance>1.25*range)t.inside=false;
    if(distance<=range)t.inside=true;
    // Let a slightly early arrival stay in contact until the beat opens.
    if(t.inside&&Math.hypot(x,y)<=1.25*range)distance=Math.min(distance,range);
  }
  if (distance > range) t.outside = true;
  if (distance > range || !t.outside) return null;
  const delta = Math.abs(now-t.hitTime);
  if (delta > t.window) return null;
  if(enhanced)t.consumed=true;
  return delta < t.window*.42 ? "PERFECT!" : "GREAT!";
}
export function gateCharge(value, seconds, raised) {
  return clamp(value+Math.min(.1,seconds)*(raised ? 1 : -1.5),0,1);
}
export function duckLine(body) {
  return body ? Math.min(.85, body.nose+body.ry*.29) : .46;
}
export function mirrorPose(p, h) {
  const {left_hand:l,right_hand:r} = p.smoothedLandmarks;
  if (!l?.visible || !r?.visible) return null;
  const high = (p.body?.y ?? .42)*h;
  if (l.y < high && r.y < high) return "reach_up";
  if (l.y < high) return "reach_right";
  if (r.y < high) return "reach_left";
  return null;
}
export function challengeSeen(p, challenge, dt, landmarks) {
  const observed = landmarks.every(id=>p.smoothedLandmarks[id]?.visible);
  if (observed) p.seen += Math.min(.1,dt);
  p.required += Math.min(.1,dt);
  return observed;
}
export function survived(p) {
  return p.survivedChallenge && p.seen >= .35 && p.seen >= .72*p.required;
}

// Keep a passing adult or spectator from taking over a calibrated solo rider.
export function riderCandidates(items,body){
  if(!body)return items;
  return items.filter(({lm,cx,cy})=>{
    const [a,b]=[lm[11],lm[12]];
    if(!a||!b||Math.min(a.visibility,b.visibility)<.3)return false;
    const span=Math.abs(a.x-b.x);
    return span<body.span*1.95 && span>body.span*.32 &&
      Math.abs(cx-body.x)<Math.max(.24,body.span*1.75) &&
      Math.abs(cy-body.y)<Math.max(.24,body.ry*1.4);
  });
}
