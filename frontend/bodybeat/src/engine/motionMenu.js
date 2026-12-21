import {framingCue} from "./playSignals.js";
import {measure} from "./movement.js";
import {pointFor} from "./tracking.js";

// Base the arrows on screen position, even if the camera swaps wrist labels.
export function menuPose(lm){
  const [a,b,l,r]=[11,12,15,16].map(k=>pointFor(lm,k,.45));
  const visible=p=>p&&p.x>0&&p.x<1&&p.y>0&&p.y<1;
  if(!visible(a)||!visible(b))return "missing";
  const span=Math.abs(a.x-b.x),cx=(a.x+b.x)/2,y=(a.y+b.y)/2;
  if(span<.042)return "missing";
  // A low elbow can release the latch if a resting hand drops below
  // the frame. It must never stand in for a selecting hand.
  const down=(hand,k)=>visible(hand)?hand.y>y+.025:pointFor(lm,k,.6)?.y>y+.065;
  const high=Math.max(.032,span*.28);
  if(visible(l)&&visible(r)&&Math.max(l.y,r.y)<y-high)return "pick";
  if(visible(l)&&visible(r)&&Math.abs(l.y-y)<.09&&Math.abs(r.y-y)<.09&&
    Math.min(l.x,r.x)<cx-.93*span&&Math.max(l.x,r.x)>cx+.93*span)return "back";
  if(down(l,13)&&down(r,14))return "down";
  for(const [hand,other,k] of [[l,r,14],[r,l,13]]){
    if(visible(hand)&&hand.y<y-high&&down(other,k)){
      const dx=hand.x-cx;
      if(Math.abs(dx)>span*.16)return dx>0?"left":"right";
    }
  }
  if(!visible(l)||!visible(r))return "missing";
  return "wait";
}

export function readMenu(frame,anchors,lane){
  if(!frame)return {move:"missing"};
  const {people,w,h}=frame;
  if(!anchors.length){
    const ready=people.filter(p=>menuPose(p.lm)==="pick"&&measure(p.lm,w,h));
    if(ready.length===2&&(ready[0].cx>.46||ready[1].cx<.54||ready[1].cx-ready[0].cx<.22))
      return {move:"apart"};
    if(ready.length)return {move:ready.length===2?"pair":"pick",owner:ready[0].cx,bodies:ready.map(p=>measure(p.lm,w,h))};
    if(people.length&&people.every(p=>menuPose(p.lm)==="down"))return {move:"down"};
    if(people.some(p=>menuPose(p.lm)==="back"))return {move:"back"};
    if(people.length===1&&["left","right"].includes(menuPose(people[0].lm)))
      return {move:"wait",hint:"Raise your other hand too"};
    if(people.length===1&&!measure(people[0].lm,w,h,true))
      return {move:"wait",hint:framingCue([people[0].lm],[null],false,false)};
    return {move:people.length?"wait":"missing"};
  }
  const anchor=anchors[lane];
  const candidates=people.filter(p=>Math.abs(p.cx-anchor.x)<(anchors.length===2?.22:.28)&&
    (anchors.length===1||(lane===0?p.cx<.49:p.cx>.51)));
  if(candidates.length>1)return {move:"apart"};
  if(!candidates.length)return {move:"missing"};
  if(anchors.length===2&&people.length<2)return {move:"missing"};
  const {lm,cx}=candidates[0];
  const move=menuPose(lm);
  if(move==="missing")return {move,owner:cx,hint:framingCue([lm],[null],false,true)};
  return {move,owner:cx};
}

// Use camera time, never display frames. One movement advances one card.
// Re-arm only on a deliberate return to neutral, not a hidden wrist.
export function holdMenu(state,input,ms,joining=false){
  const {move,owner}=input;
  if(ms===state.last)return state.view;
  // A dropped frame may pause a hold briefly. It cannot complete one.
  const uncertain=move==="missing"||move==="wait";
  state.last=ms;
  if(uncertain&&ms-state.validAt<145&&state.view?.pct>0&&!state.locked)return state.view;
  const gap=ms-state.validAt>230||Math.abs(owner-state.owner)>.14;
  if(!uncertain)state.validAt=ms;
  if(gap||move!==state.move)state.since=ms;
  state.move=move;
  state.owner=owner;
  if(move==="down"&&ms-state.since>=90)state.locked=false;
  const active=["pick","pair","left","right","back"].includes(move);
  const duration=move==="back"?1050:joining?1100:move==="pick"?720:420;
  const pct=state.locked||!active?0:Math.min(100,Math.floor((ms-state.since)*100/duration));
  if(pct===100)state.locked=true;
  state.view={move,pct,hint:input.hint,locked:!!state.locked};
  return state.view;
}

// Keep the silhouette and words in sync, including during the release latch.
export function menuPrompt({move,hint,locked},joining){
  if(move==="apart")return ["down","Stand farther apart"];
  if(move==="missing")return [null,hint||"Step into view"];
  if(locked)return ["down","Lower both hands"];
  if(hint)return [hint==="Raise your other hand too"?"pick":null,hint];
  if(move==="back")return ["back",joining?"Hold to turn camera off":"Hold to go back"];
  if(move==="pair")return ["pick","Two players! Hold still"];
  if(move==="pick")return ["pick",joining?"Hold to join":"Hold to choose"];
  if(move==="left"||move==="right")return [move,"Hold to move "+move];
  if(joining)return ["pick","Playing together? Stand side by side"];
  return [null,"One hand to browse · Both to choose"];
}
