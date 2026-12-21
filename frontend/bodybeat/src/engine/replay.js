// One opt-in, memory-only recording. No RGB, audio, names, or face mesh.
// Quantize coordinates to 1/1000 of the frame and visibility to 1%.
import {EXTRA_LANDMARKS,ALL_LIMBS} from "../constants/gameConfig.js";
import {trackFrame,followRider,confirmGesture} from "./tracking.js";
import {adaptBody} from "./motion.js";
import {cleared,sideMove,obstacles} from "./sky.js";
const items=[...EXTRA_LANDMARKS,...ALL_LIMBS];
const indices=[0,...Array.from({length:18},(_,i)=>11+i)];
let armed=false,recording;
export function armReplay(on){armed=on;if(!on)recording=null;}
export function replayArmed(){return armed;}
export function lastReplay(){return recording;}
export function beginReplay(){
  if(!armed)return null;
  armed=false;
  recording=null;
  const frames=[];
  let start;
  return {
    push(ms,players,assigned,w,h,ambiguous){
      start??=ms;
      if(ms-start>60000||frames.length>=3600)return;
      frames.push({t:Math.round(ms-start),w,h,ambiguous,lanes:assigned.map((lm,i)=>{
        const p=players[i],g=p.poseGoal;
        return {goal:g?.name,beat:g?.beat,open:g?.open,body:frames.length?undefined:{...p.body},
          points:lm?indices.map(k=>[Math.round(lm[k].x*1000),Math.round(lm[k].y*1000),Math.round((lm[k].visibility||0)*100)]):[]};
      })});
    },
    finish(){if(frames.length)recording=frames;}
  };
}
export function unpack(points){
  if(!points.length)return null;
  const lm=[];
  points.forEach(([x,y,v],i)=>{lm[indices[i]]={x:x/1000,y:y/1000,visibility:v/100};});
  return lm;
}
// Re-run motion recognition, independent of scoring, assisted pickups or music.
export function replayMoves(frames,recognize=cleared){
  const players=[],hits=[];
  for(const {t,w,h,lanes,ambiguous} of frames)lanes.forEach(({points,body,goal,beat,open},i)=>{
    const p=players[i]??={body:{...body},smoothedLandmarks:{}};
    if(p.poseGoal?.beat!==beat||p.poseGoal?.name!==goal)p.poseGoal=goal?{name:goal,beat,open}:null;
    trackFrame(p,ambiguous?null:unpack(points),items,w,h,t);
    adaptBody(p,w,h,t);
    followRider(p,w,h,t);
    const g=p.poseGoal;
    if(!g||g.hit||!Object.hasOwn(obstacles,goal)||/^(blast|slide_|squat)/.test(goal)||ambiguous)return;
    const move=sideMove(g,p,w,h);
    if(confirmGesture(g,move&&recognize(move,p,w,h),t,move)){
      g.hit=true;
      if(move==="leap")p.jumpHeld=true;
      if(move==="reins")p.reinsHeld=true;
      hits.push({t,lane:i,move});
    }
  });
  return hits;
}
