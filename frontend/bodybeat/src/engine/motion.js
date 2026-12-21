// Match the calibrated player using geometry only. Keep the lock through
// gaps, and require consistent evidence before moving it to a new position.
export function lockPlayer(p,items,ms){
  const b=p.body;
  if(!b)return items;
  const old=p.lock??{x:b.x,y:b.y,span:b.span,ms};
  const dt=Math.max(0,ms-old.ms);
  const rank=[];
  for(const item of items){
    const {cx,cy,lm}=item;
    const a=lm[11],d=lm[12];
    if(!(a?.visibility>.3&&d?.visibility>.3))continue;
    const span=Math.abs(a.x-d.x);
    const scale=span/b.span;
    if(!(scale>.33&&scale<1.92)||Math.abs(cy-b.y)>Math.max(.32,b.ry*1.6))continue;
    const score=Math.hypot((cx-old.x)/b.span,(cy-old.y)/Math.max(.16,b.ry))+
      .72*Math.abs(Math.log(span/old.span))+.25*Math.abs(Math.log(scale));
    if(Number.isFinite(score))rank.push({item,span,score});
  }
  rank.sort((a,d)=>a.score-d.score);
  const best=rank[0];
  p.uncertain=false;
  if(!best||rank[1]?.score-best.score<.18){
    p.pending=null;p.uncertain=items.length>0;return [];
  }
  const {item,span,score}=best;
  if(score>.66+Math.min(.28,dt/650)){
    p.uncertain=true;
    if(Math.abs(span/b.span-1)>.36||Math.abs(item.cy-b.y)>.19||rank.length>1){
      p.pending=null;return [];
    }
    const prior=p.pending;
    if(!prior||ms-prior.last>210||Math.abs(prior.x-item.cx)>.055){
      p.pending={start:ms,last:ms,x:item.cx};return [];
    }
    prior.last=ms;
    if(ms-prior.start<420)return [];
    p.uncertain=false;
  }
  p.pending=null;
  p.lock={x:item.cx,y:item.cy,span:old.span*.8+span*.2,ms};
  return [item];
}

// Maintain the initial proportions. Learn scale only from stable, facing
// shoulders. This avoids shrinking the player's reach during a turn.
export function adaptBody(p,w,h,ms){
  const b=p.body;
  if(!b)return;
  const {l_shoulder:a,r_shoulder:d,nose}=p.smoothedLandmarks;
  const base=p.reference??={...b};
  const dt=ms-(p.adaptedAt??ms);
  p.adaptedAt=ms;
  if(!a?.visible||!d?.visible||dt<=0||dt>210)return;
  const span=Math.abs(a.x-d.x)/w;
  const y=(a.y+d.y)/(2*h);
  if(span<.62*base.span||span>1.56*base.span||Math.abs(a.y-d.y)>h*.1||
    !nose?.visible||Math.abs(nose.x-(a.x+d.x)/2)>span*w*.32)return;
  const gain=1-Math.exp(-dt/900);
  b.span+=(span-b.span)*gain;
  b.rx=base.rx*b.span/base.span;
  b.ry=base.ry*b.span/base.span;
  if(!p.poseGoal&&!p.hopping&&Math.abs(y-b.y)<b.ry*.23){
    const drift=(y-b.y)*gain*.4;
    b.y+=drift;b.nose+=drift;
  }
}

// Visual extrapolation only. A predicted or fading hand never enters scoring.
export function displayPoint(pt,ms,span){
  if(!pt)return null;
  const age=ms-pt.ms;
  if(!pt.visible&&!(age>=0&&age<105))return null;
  if(!Number.isFinite(age)||age<0)return pt.visible?pt:null;
  const lead=Math.min(age+8,42);
  const dx=(pt.vx||0)*lead,dy=(pt.vy||0)*lead;
  const scale=Math.min(1,.21*span/Math.max(1,Math.hypot(dx,dy)));
  return {...pt,x:pt.x+dx*scale,y:pt.y+dy*scale,fade:pt.visible?1:1-age/105};
}

export function reins(p,b,w,h){
  if(p.reinsHeld)return false;
  const {left_hand:l,right_hand:r}=p.smoothedLandmarks;
  if(!l||!r||(!l.visible&&!r.visible))return false;
  const occluded=!l.visible||!r.visible;
  // Only bridge an occlusion if the hands were already converging towards
  // the chest and the other wrist is still observed inside that zone.
  if(occluded){
    const hidden=l.visible?r:l;
    if(!(p.lastSample-hidden.ms<=115&&p.lastSample-p.gatheredAt<=140))return false;
    if(Math.max(Math.abs(l.x/w-b.x),Math.abs(r.x/w-b.x))>.55*b.span)return false;
  }
  return Math.abs(l.x-r.x)<b.span*w*.92&&Math.abs(l.y-r.y)<b.ry*h*.64&&
    (l.y+r.y)/2/h>b.y-.23*b.ry&&(l.y+r.y)/2/h<b.y+1.34*b.ry;
}
