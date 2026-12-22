import {baseline,euroTest} from "./motionOptions.js";
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
const reliable=(pt,min)=>pt?.visibility>min && (baseline||((pt.presence==null||pt.presence>min)&&pt.x>=0&&pt.x<=1&&pt.y>=0&&pt.y<=1)) && Number.isFinite(pt.x) && Number.isFinite(pt.y);
const median=values=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)];

// A single noisy frame at the end of the countdown shouldn't set the lean center.
export function neutralBody(samples){
  const last=samples.at(-1);
  const body={...last};
  for(const key of ["x","y","span","rx","ry","nose","noseX","footY","torso"]){
    const values=samples.map(s=>s[key]).filter(Number.isFinite);
    if(values.length>samples.length/2)body[key]=median(values);
  }
  body.seated=samples.filter(s=>s.seated).length>samples.length/2;
  return body;
}

// A palm needs two agreeing landmarks. Never substitute an elbow for a hand.
export function pointFor(lm,index,threshold){
  if(!lm)return null;
  const pt=lm[index];
  if(reliable(pt,threshold))return pt;
  if(index!==15&&index!==16)return null;
  const fingers=[2,4,6].map(i=>lm[index+i]).filter(p=>reliable(p,.55));
  if(fingers.length<2)return null;
  const span=Math.abs(lm[11]?.x-lm[12]?.x);
  const close=fingers.filter(p=>fingers.some(q=>p!==q&&Math.hypot(q.x-p.x,q.y-p.y)<clamp(span*.52,.035,.115)));
  if(close.length<2)return null;
  const mean=k=>close.reduce((n,p)=>n+p[k],0)/close.length;
  return {x:mean("x"),y:mean("y"),visibility:Math.min(...close.map(p=>p.visibility))};
}

export function euroGain(point,x,y,span,dt){
  const alpha=f=>1-1/(1+2*Math.PI*f*dt/1000);
  const speed=Math.hypot(x-(point.rawX??point.x),y-(point.rawY??point.y))*1000/(span*dt);
  point.speed=(point.speed||0)+alpha(1)*(speed-(point.speed||0));
  return alpha(1.5+.3*point.speed);
}

export function trackFrame(p,lm,items,w,h,ms,euro=euroTest){
  const points=p.smoothedLandmarks;
  const elapsed=ms-(p.lastSample??-Infinity);
  if(elapsed<=0)return;
  p.lastSample=ms;
  if(!lm){
    for(const pt of Object.values(points))pt.visible=false;
    return;
  }
  for(const {id,index,color} of items){
    const prev=points[id];
    const active=prev?.visible&&elapsed<175;
    const raw=pointFor(lm,index,baseline?(active?.36:.45):(active?.40:.55));
    if(!raw){
      if(prev)prev.visible=false;
      continue;
    }
    const x=(1-raw.x)*w,y=raw.y*h;
    if(!active){
      points[id]={x,y,color,visible:true,ms};
      continue;
    }
    // Smooth still hands more than fast gestures. Use elapsed camera time,
    // so a 12 fps tablet doesn't inherit the delay of a 60 fps display.
    const distance=Math.hypot(x-prev.x,y-prev.y);
    const span=Math.max(30,(p.body?.span||.14)*w);
    const speed=clamp(distance/span*33/Math.max(8,elapsed)*5,0,1);
    const gain=euro?euroGain(prev,x,y,span,elapsed):1-Math.exp(-Math.max(5,elapsed)/(64-49*speed));
    const dt=Math.max(8,elapsed);
    prev.vx=.65*gain*(x-prev.x)/dt+.35*(prev.vx||0);
    prev.vy=.65*gain*(y-prev.y)/dt+.35*(prev.vy||0);
    prev.rawX=x;prev.rawY=y;prev.ms=ms;
    prev.x+=gain*(x-prev.x);
    prev.y+=gain*(y-prev.y);
  }
}

// Update reach with distance while preserving the original neutral lean/duck.
export function currentBody(p,w,h){
  const b=p.body;
  const {l_shoulder:a,r_shoulder:d}=p.smoothedLandmarks;
  if(!b||!a?.visible||!d?.visible)return b;
  const scale=clamp(Math.abs(a.x-d.x)/w/b.span,.72,1.45);
  return {...b,x:(a.x+d.x)/(2*w),y:(a.y+d.y)/(2*h),span:b.span*scale,rx:b.rx*scale,ry:b.ry*scale};
}

// Count camera samples instead of repeatedly counting the same frame.
export function confirmGesture(goal,match,ms,direction){
  if(!Number.isFinite(ms)||ms===goal.sample)return false;
  const previous=goal.sample;
  goal.sample=ms;
  // At 5–6 camera fps, two consecutive observations can be 200 ms apart.
  // Never combine opposite turns or bridge a dropout at that rate.
  const consecutive=goal.lastMatch===previous;
  if(goal.lastMatch!=null&&ms-goal.lastMatch>(consecutive?210:150))goal.firstMatch=null;
  if(!match)return false;
  if(direction!==goal.lastDirection)goal.firstMatch=null;
  goal.lastDirection=direction;
  goal.firstMatch??=ms;
  goal.lastMatch=ms;
  return ms-goal.firstMatch>=60;
}

// Track motion since the last planted stance. Shoes alone can lift during a
// knee bend, so a hop also needs the shoulders to rise together.
export function followRider(p,w,h,ms){
  const b=p.body;
  if(!b)return;
  const lm=p.smoothedLandmarks;
  const {l_shoulder:a,r_shoulder:d,left_foot:l,right_foot:r}=lm;
  const elapsed=Math.min(.1,(ms-(p.riderFrame??ms))/1000);
  p.riderFrame=ms;
  p.hopping=false;
  if(!a?.visible||!d?.visible){p.stance=null;return;}
  const cx=(a.x+d.x)/(2*w),cy=(a.y+d.y)/(2*h);
  const goal=p.poseGoal?.name;
  // Follow a change of standing position between dodges. Freeze the center
  // during a dodge so holding a lean doesn't cancel the gesture.
  if(goal&&!/^(bank|steer)_/.test(goal)&&Math.abs(a.x-d.x)>w*b.span*.65){
    const drift=(cx-b.x)*(1-Math.exp(-elapsed/.42));
    b.x+=drift;
    b.noseX+=drift;
  }
  // One clearly lowered wrist proves the two-hand pose ended, even if
  // the other wrist disappeared behind the rider. Absence alone never does.
  const lowered=hand=>hand?.visible && hand.y/h>cy-.045*b.ry;
  if(lowered(lm.left_hand)||lowered(lm.right_hand))p.jumpHeld=false;
  if(lm.left_hand?.visible&&lm.right_hand?.visible&&
     (Math.abs(lm.left_hand.x-lm.right_hand.x)>Math.abs(a.x-d.x)*.97||
     Math.min(lm.left_hand.y,lm.right_hand.y)/h<cy-.2*b.ry))p.reinsHeld=false;
  const {left_hand:lh,right_hand:rh,l_hip:hip1,r_hip:hip2,l_knee:k1,r_knee:k2}=lm;
  if(lh?.visible&&rh?.visible){
    const gap=Math.abs(lh.x-rh.x);
    if(gap<b.span*w*.98&&gap<p.previousGap&&Math.abs((lh.y+rh.y)/(2*h)-cy)<.7*b.ry)p.gatheredAt=ms;
    p.previousGap=gap;
  }
  // A cropped hop needs independent torso and knee evidence. Reject a
  // crouch returning to neutral, a single lifted knee and a changing zoom.
  const hips=hip1?.visible&&hip2?.visible?(hip1.y+hip2.y)/(2*h):null;
  const knees=k1?.visible&&k2?.visible?Math.max(k1.y,k2.y)/h:null;
  const anchor=p.grounded;
  if(hips==null||knees==null)p.grounded=null;
  else if(!anchor||ms-anchor.last>200||ms-anchor.ms>470||cy>=anchor.y){
    p.grounded={y:cy,hips,knees,ms,last:ms,span:Math.abs(a.x-d.x)};
  }else{
    anchor.last=ms;
    if((!l?.visible||!r?.visible||Math.max(l.y,r.y)>h)&&
       Math.abs(Math.abs(a.x-d.x)-anchor.span)<anchor.span*.13&&
       cy<b.y-.09*b.ry&&anchor.y-cy>.14*b.ry&&anchor.hips-hips>.12*b.ry&&
       anchor.knees-knees>.1*b.ry)p.hopping=true;
  }
  // Feet can enter the picture after setup. Rebuild the standing reference
  // from live frames, never from the first frame after a tracking gap.
  if(!l?.visible||!r?.visible||Math.max(l.y,r.y)>h){p.stance=null;return;}
  const floor=Math.max(l.y,r.y)/h;
  const old=p.stance;
  const sample={y:cy,floor,ms,last:ms};
  if(!old||ms-old.last>190||ms-old.ms>480){
    p.stance=sample;
    return;
  }
  old.last=ms;
  const up=old.y-cy,feet=old.floor-floor;
  p.hopping=up>Math.max(.023,b.ry*.12)&&feet>Math.max(.02,b.ry*.11);
  // Keep a short takeoff history. Replacing the floor on every small
  // upward step erased gradual hops on high-frame-rate cameras.
  if(feet<.006&&up<.01 || ms-old.ms>=240&&feet<.015&&!p.hopping){
    p.stance=sample;
  }
}
