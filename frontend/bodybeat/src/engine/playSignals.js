import {measure} from "./movement.js";

// During setup, prefer the person actually opting in over someone nearer the
// middle of the room. Only invite a pair when they have separate play spaces.
export function readyPlayers(items,w,h,relaxed){
  const ready=items.filter(({lm})=>measure(lm,w,h,relaxed));
  const pair=ready.length===2 && Math.abs(ready[0].cx-ready[1].cx)>.22 &&
    Math.min(...ready.map(p=>p.cx))<.5 && Math.max(...ready.map(p=>p.cx))>.5;
  return {pair,candidates:ready.length?ready:items};
}

export function framingCue(poses,bodies,ambiguous,relaxed){
  if(ambiguous)return "Take one side each";
  for(let i=0;i<poses.length;i++){
    if(bodies[i])continue;
    const who=poses.length===1?"":i?"Right player · ":"Left player · ";
    const lm=poses[i];
    const seen=k=>lm?.[k]?.visibility>.55;
    if(!seen(0))return who+"Face the camera";
    if(!seen(11)||!seen(12))return who+"Show both shoulders";
    if(Math.abs(lm[11].x-lm[12].x)<.042)return who+"Step a little closer";
    if([0,11,12,15,16].some(k=>seen(k)&&(lm[k].x<=.01||lm[k].x>=.99||lm[k].y<=.01||lm[k].y>=.97)))
      return who+"Step back a little";
    if(!seen(15)||!seen(16))return who+"Show both hands";
    return who+(relaxed?"Step into the picture":"Hands above shoulders");
  }
  return "Hold it!";
}

export function inFrame(poses,count,ambiguous){
  return !ambiguous && poses.length>=count && poses.slice(0,count).every(lm=>
    [11,12].every(k=>lm?.[k]?.visibility>.3 && lm[k].x>0 && lm[k].x<1 && lm[k].y>0 && lm[k].y<1));
}

// Elbows below the shoulders can confirm rest when hands leave the frame.
function resting(hand,elbow,y,h,margin){
  return hand?.visible?hand.y>y+margin*h:!!elbow?.visible&&elbow.y>y+.065*h&&elbow.y<h;
}

// At results, each person can reach from their own position. A victory pose,
// crossing arms or conflicting votes don't choose a game.
export function replaySignal(players,w,h,menu=false){
  const votes=[];
  let lowered=false;
  for(const {smoothedLandmarks:l} of players){
    const {l_shoulder:a,r_shoulder:b,left_hand:left,right_hand:right}=l;
    if(!a?.visible||!b?.visible)continue;
    const y=(a.y+b.y)/2,x=(a.x+b.x)/2;
    const offset=Math.max(.035*w,Math.abs(a.x-b.x)*.3);
    const hands=[left,right].filter(p=>p?.visible);
    const down=(hand,elbow)=>resting(hand,elbow,y,h,.025);
    if(down(left,l.left_elbow)&&down(right,l.right_elbow))lowered=true;
    const high=hands.filter(hand=>hand.y<=y-.045*h);
    if(high.length===2){
      if(!menu)return -1;
      votes.push(2);
      continue;
    }
    if(high.length){
      if(!down(left,l.left_elbow)&&!down(right,l.right_elbow))return -1;
      const dx=high[0].x-x;
      if(Math.abs(dx)<offset)return -1;
      votes.push(Number(dx>0));
    }
  }
  if(!votes.length)return lowered?"ready":-1;
  return votes.every(side=>side===votes[0])?votes[0]:"split";
}

export function updateVote(state,signal,now){
  if(signal==="ready")state.armed=true;
  const side=state.armed&&(signal===0||signal===1||signal===2)?signal:-1;
  if(side!==state.side||now-state.last>250)state.since=now;
  state.last=now;
  state.side=side;
  return {side,split:signal==="split",pct:side<0?0:Math.min(100,(now-state.since)/(side===2?16:12)),armed:!!state.armed};
}

// Only a deliberate down-then-up sequence can release a manual pause.
// Require every lane to be ready and discard progress across camera gaps.
export function resumeProgress(state,players,h,ms){
  const reset=()=>{
    state.low=null;
    state.high=null;
    state.armed=false;
    return -1;
  };
  if(ms-state.last>220)reset();
  state.last=ms;
  if(!players.length)return reset();
  let low=true,high=true;
  for(const {smoothedLandmarks:l} of players){
    const {l_shoulder:a,r_shoulder:b,left_hand:left,right_hand:right}=l;
    if(!a?.visible||!b?.visible)return reset();
    const y=(a.y+b.y)/2;
    low &&= resting(left,l.left_elbow,y,h,.04)&&resting(right,l.right_elbow,y,h,.04);
    high &&= !!left?.visible&&!!right?.visible&&Math.min(left.y,right.y)>0&&Math.max(left.y,right.y)<y-h*.08;
  }
  if(!state.armed){
    state.low=low?(state.low??ms):null;
    state.armed=low&&ms-state.low>=250;
    if(!state.armed)return -1;
  }
  state.high=high?(state.high??ms):null;
  return high?Math.min(100,Math.floor((ms-state.high)/10)):0;
}

// A returning player keeps their calibrated reach. Require the same scale
// and position before bypassing setup. A new pair still gets normal setup.
export function returningLanes(players,poses,ambiguous){
  if(ambiguous)return [];
  const lanes=[];
  for(const [i,lm] of poses.entries()){
    if(!lm)continue;
    const b=players[i]?.body;
    if(!b||!inFrame([lm],1,false)||!(lm[0]?.visibility>.45))return [];
    const span=Math.abs(lm[11].x-lm[12].x);
    const x=1-(lm[11].x+lm[12].x)/2,y=(lm[11].y+lm[12].y)/2;
    if(Math.abs(x-b.x)>.13||Math.abs(y-b.y)>.09||span<b.span*.73||span>b.span*1.35)return [];
    lanes.push(i);
  }
  return lanes;
}

// Keep the original lane's score while a partner takes a break. Never
// collapse a pair into one player when both are present but overlapping.
export function teamBreak(state,poses,players,ambiguous,h,ms,paused){
  const pair=inFrame(poses,2,ambiguous);
  const lane=poses.findIndex(Boolean);
  const alone=lane>=0&&!poses[1-lane]&&inFrame([poses[lane]],1,ambiguous);
  if(pair){
    state.pairSince??=ms;
    if(ms-state.pairSince>=450)state.solo=null;
  }else state.pairSince=null;
  if(!alone||!paused||lane!==state.lane||ms-state.last>240){
    state.since=ms;
    state.gesture={};
  }
  state.last=ms;
  state.lane=lane;
  let progress=null;
  if(alone&&paused&&state.solo==null&&ms-state.since>=3000){
    progress=resumeProgress(state.gesture,[players[lane]],h,ms);
    if(progress===100){state.solo=lane;progress=null;}
  }
  if(state.solo!=null){
    return {indices:[state.solo],present:pair||(alone&&lane===state.solo),progress};
  }
  return {indices:[0,1],present:pair,progress};
}
