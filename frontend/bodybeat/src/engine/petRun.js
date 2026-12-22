export const petIndex=11;
export const petWorld=petIndex-3;
export const reefWorld=4;
export const petCourse={name:"Pet Run",color:"#aaf277",trackId:"jungle-sprint",loot:"paw prints",
  hint:"Run in place · Show head to feet",intro:"Run in place with your pet!",twist:"Keep running!",finish:"Home stretch!"};
export const pets=["Love","Bernard","Joy","Winterfred","Flowers"];
export const swimmers=["Dolphin","Sea turtle","Manta ray","Clownfish"];
export const companions=world=>world===petWorld?pets:world===reefWorld?swimmers:null;

const arms=[13,14,15,16];
const visible=(lm,i)=>{
  const p=lm?.[i];
  return p?.visibility>=.5&&p.x>.01&&p.x<.99&&p.y>.01&&p.y<.99;
};

// At setup require the complete silhouette. Once framed, a hidden arm is
// independent of a running stride. A visibly cropped arm still needs space.
function framing(lm){
  if(!lm)return "player missing";
  if(!visible(lm,0))return "head hidden";
  if(![11,12,23,24].every(i=>visible(lm,i)))return "torso hidden";
  if(![25,26].every(i=>visible(lm,i)))return "knees hidden";
  if(![27,28,31,32].every(i=>visible(lm,i)))return "feet hidden";
  if(arms.some(i=>lm[i]?.visibility>=.5&&!visible(lm,i)))return "arm cropped";
  const shoulders=(lm[11].y+lm[12].y)/2,hips=(lm[23].y+lm[24].y)/2;
  const height=Math.max(lm[31].y,lm[32].y)-lm[0].y;
  if(height<=.29)return "too far away";
  if(lm[0].y<=height*.105)return "head cropped";
  if(shoulders<=lm[0].y||hips<=shoulders+.14*height||
      Math.max(lm[27].y,lm[28].y)<=hips+.32*height)return "stand tall";
  return "";
}
export function fullBody(lm){
  return !framing(lm)&&arms.every(i=>visible(lm,i));
}

const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const learn=(old,value)=>old==null?value:old+.2*(value-old);
function resetStride(state){
  state.interval=state.lift=state.knee=null;
  state.steps=0;state.side=0;state.step=null;state.ready=[false,false];state.kneeReady=false;
}

// Remember the cadence, never extrapolate a limb or award a missing sample.
// All intervals use capture time, independent of rendering and audio.
export function runSample(state,lm,ms){
  const stop=(reason,hint="Run in place")=>{state.reason=reason;return hint;};
  if(ms<=state.last)return stop("stale frame");
  const dt=ms-state.last;
  if(dt>0&&dt<200)state.frameMs=learn(state.frameMs,dt);
  const grace=clamp(2.15*state.frameMs||260,260,360);
  state.last=ms;
  const reason=framing(lm);
  if(reason){
    if(ms-state.seen>grace)resetStride(state);
    return stop(reason,reason==="too far away"?"Step closer":"Show head to feet");
  }
  if(ms-state.seen>grace)resetStride(state);
  state.seen=ms;
  const height=Math.max(lm[31].y,lm[32].y)-lm[0].y;
  state.height=learn(state.height,height);
  const ankle=(lm[27].y-lm[28].y)/state.height;
  const knee=(lm[25].y-lm[26].y)/state.height;
  const side=Math.sign(ankle);
  const interval=ms-state.step;
  // A different gait can start immediately after a rest. Forget previous
  // lift thresholds if they prevented a new step for an entire stride.
  if(state.side&&interval>540)resetStride(state);
  // Learn only from alternating, independently confirmed knee and ankle
  // lifts. The lower bounds keep a standing player's jitter out of training.
  const minFoot=clamp((state.lift??.088)*.45,.032,.055);
  const minKnee=clamp((state.knee??.034)*.4,.012,.018);
  if(Math.abs(ankle)>minFoot&&knee*side>minKnee&&side!==state.side){
    const tooFast=state.side&&interval<135;
    if(tooFast)resetStride(state);
    if(state.side){
      state.interval=learn(state.interval,interval);
      state.lift=learn(state.lift,Math.abs(ankle));
      state.knee=learn(state.knee,Math.abs(knee));
    }
    state.steps=(state.steps||0)+1;
    state.step=ms;state.side=side;
    if(tooFast)return stop("steps too fast");
  }
  if(!state.side)return stop("no alternating lifts");
  if(state.steps<3)return stop("building cadence");
  if(ms-state.step>=clamp(state.interval*1.3,300,495))return stop("stride stopped");
  state.reason="";
  return "";
}

export function runFrame(run,poses,indices,ms,report,ambiguous=false){
  if(!indices.length||ms<=run.last)return;
  const elapsed=ms-run.last;
  run.last=ms;
  const hints=indices.map(i=>{
    const lane=run.lanes[i]??={};
    if(ambiguous)resetStride(lane);
    const hint=runSample(lane,ambiguous?null:poses[i],ms);
    const reason=ambiguous?"unclear lanes":lane.reason;
    if(reason&&reason!==lane.reported)report?.outcome("P"+(i+1)+" run",reason);
    lane.reported=reason;
    return hint;
  });
  const missing=hints.findIndex(Boolean);
  for(const i of indices)run.lanes[i].stopped=missing>=0;
  if(missing<0)run.missingSince=null;
  else run.missingSince??=ms;
  run.hint=missing<0?"":(indices.length>1?"P"+(indices[missing]+1)+" · ":"")+hints[missing];
  if(!run.hint&&elapsed>0&&elapsed<=260)run.seconds+=elapsed/1000;
}

// One playful encounter every five running seconds. Return to neutral to rearm.
export function appleMove(lane,lm,time){
  const wave=Math.floor(time/5),phase=time%5;
  const span=Math.max(lm[31].y,lm[32].y)-lm[0].y;
  lane.ready??=[false,false];
  let throwApple=false;
  for(const i of [0,1]){
    const seen=visible(lm,15+i);
    const raised=seen&&lm[15+i].y<lm[11+i].y-.105*span;
    if(raised&&lane.ready[i])throwApple=true;
    lane.ready[i]=seen&&!raised;
  }
  const kick=[0,1].some(i=>visible(lm,25+i)&&lm[25+i].y<lm[23+i].y+.055*span);
  const attempt=throwApple||(kick&&lane.kneeReady);
  lane.kneeReady=!kick;
  if(!attempt||phase<1||phase>=4.45||lane.wave===wave)return false;
  lane.wave=wave;lane.shot=time;
  return true;
}

// Both feet and the torso rise together. A knee lift or an arm swing alone
// cannot launch a jump. The arc has its own clock even when the trail stops.
export function sampleJump(lane,lm,ms,body){
  if(framing(lm)||ms<=lane.jumpMs)return;
  const feet=Math.max(lm[27].y,lm[28].y);
  const shoulders=(lm[11].y+lm[12].y)/2;
  const hips=(lm[23].y+lm[24].y)/2;
  const head=lm[0].y;
  if(lane.jumpMs==null||ms-lane.jumpMs>800){
    lane.floor=lane.jumpMs==null?(body?.footY??feet):feet;
    lane.restY=lane.jumpMs==null?(body?.y??shoulders):shoulders;
    lane.restHip=hips;lane.restHead=head;lane.airborne=false;
  }
  lane.jumpMs=ms;
  const height=Math.max(.18,lane.floor-lane.restY);
  const lift=(lane.floor-feet)/height;
  if(lift<.045){
    lane.rejectedLift=false;
    lane.airborne=false;
    lane.floor+=(feet-lane.floor)*.12;
    // Do not learn a deep crouch as the new upright position.
    if(Math.abs(lane.restY-shoulders)<height*.09){
      lane.restY+=(shoulders-lane.restY)*.09;
      lane.restHip+=(hips-lane.restHip)*.09;
      lane.restHead+=(head-lane.restHead)*.09;
    }
  }else if(!lane.airborne&&lift>.083&&lane.restY-shoulders>.058*height&&
    lane.restHip-hips>.05*height&&lane.restHead-head>.035*height&&ms-(lane.takeoff??-1000)>410){
    lane.takeoff=ms;
    lane.airborne=true;
    return true;
  }else if(lift>.083&&!lane.airborne&&!lane.rejectedLift){
    lane.rejectedLift=true;
    lane.rejectedAt=ms;
  }
  return false;
}
export function jumpArc(lane,ms){
  if(lane?.takeoff==null)return 0;
  const phase=Math.max(0,Math.min(1,(ms-lane.takeoff)/520));
  return 4*phase*(1-phase);
}
