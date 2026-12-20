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

// At results, each person can reach from their own position. A victory pose,
// crossing arms or conflicting votes don't choose a game.
export function replaySignal(players,w,h){
  const votes=[];
  let lowered=false;
  for(const {smoothedLandmarks:l} of players){
    const {l_shoulder:a,r_shoulder:b,left_hand:left,right_hand:right}=l;
    if(!a?.visible||!b?.visible)continue;
    const y=(a.y+b.y)/2,x=(a.x+b.x)/2;
    const offset=Math.max(.035*w,Math.abs(a.x-b.x)*.3);
    const hands=[left,right].filter(p=>p?.visible);
    if(hands.length===2&&hands.every(p=>p.y>y+.025*h))lowered=true;
    for(const hand of hands){
      if(hand.y>y-.045*h)continue;
      if(Math.abs(hand.x-x)<offset)return -1;
      votes.push(Number(hand.x>x));
    }
  }
  return votes.length===1?votes[0]:votes.length===0&&lowered?"ready":-1;
}

export function updateVote(state,signal,now){
  if(signal==="ready")state.armed=true;
  const side=state.armed&&(signal===0||signal===1)?signal:-1;
  if(side!==state.side||now-state.last>250)state.since=now;
  state.last=now;
  state.side=side;
  return {side,pct:side<0?0:Math.min(100,(now-state.since)/12),armed:!!state.armed};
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
    if(![a,b,left,right].every(p=>p?.visible))return reset();
    const y=(a.y+b.y)/2;
    low &&= Math.min(left.y,right.y)>y+h*.04;
    high &&= Math.max(left.y,right.y)<y-h*.08;
  }
  if(!state.armed){
    state.low=low?(state.low??ms):null;
    state.armed=low&&ms-state.low>=250;
    if(!state.armed)return -1;
  }
  state.high=high?(state.high??ms):null;
  return high?Math.min(100,Math.floor((ms-state.high)/10)):0;
}
