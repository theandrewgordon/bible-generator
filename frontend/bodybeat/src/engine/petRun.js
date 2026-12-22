import {baseline} from "./motionOptions.js";
export const petIndex=11;
export const petWorld=petIndex-3;
export const reefWorld=4;
export const petCourse={name:"Pet Run",color:"#aaf277",trackId:"jungle-sprint",loot:"paw prints",
  hint:"Run in place · Show head to feet",intro:"Run in place with your pet!",twist:"Keep running!",finish:"Home stretch!"};
export const pets=["Love","Bernard","Joy","Snowdrop","Buttercup"];
export const swimmers=["Dolphin","Sea turtle","Manta ray","Clownfish"];
export const companions=world=>world===petWorld?pets:world===reefWorld?swimmers:null;

const arms=[13,14,15,16];
const visible=(lm,i)=>{
  const p=lm?.[i];
  return p?.visibility>=.5&&(baseline||p.presence==null||p.presence>=.5)&&p.x>.01&&p.x<.99&&p.y>.01&&p.y<.99;
};

// At setup require the complete silhouette. Once framed, a hidden arm is
// independent of a running stride. A visibly cropped arm still needs space.
function foot(lm,i){
  if(!lm)return null;
  if(visible(lm,27+i))return lm[27+i];
  const heel=lm[29+i];
  return visible(lm,29+i)&&heel.y>lm[25+i]?.y?heel:null;
}
function bodyHeight(lm){
  return Math.max(...[0,1].map(i=>visible(lm,31+i)?lm[31+i].y:foot(lm,i).y)) - lm[0].y;
}
function framing(lm){
  if(!lm)return "player missing";
  if(!visible(lm,0))return "head hidden";
  if(![11,12,23,24].every(i=>visible(lm,i)))return "torso hidden";
  if(![25,26].every(i=>visible(lm,i)))return "knees hidden";
  if(![0,1].every(i=>foot(lm,i)))return "feet hidden";
  if([27,28,31,32].some(i=>lm[i]?.visibility>=.5&&!visible(lm,i)))return "feet cropped";
  if([0,1].some(i=>!visible(lm,31+i)&&foot(lm,i).y>.955))return "feet cropped";
  if(arms.some(i=>lm[i]?.visibility>=.5&&!visible(lm,i)))return "arm cropped";
  const shoulders=(lm[11].y+lm[12].y)/2,hips=(lm[23].y+lm[24].y)/2;
  const height=bodyHeight(lm);
  if(height<=.29)return "too far away";
  if(lm[0].y<=height*.105)return "head cropped";
  if(shoulders<=lm[0].y||hips<=shoulders+.14*height||
      Math.max(foot(lm,0).y,foot(lm,1).y)<=hips+.32*height)return "stand tall";
  return "";
}
export function fullBody(lm){
  return !framing(lm)&&arms.every(i=>visible(lm,i));
}

const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const learn=(old,value)=>old==null?value:old+.2*(value-old);
function resetStride(state){
  state.recentLeg=null;state.bounce=null;state.accepted=null;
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
  state.feet=[0,1].map(i=>!!foot(lm,i)&&!(lm[31+i]?.visibility>=.5&&!visible(lm,31+i)));
  const reason=framing(lm);
  if(reason){
    if(ms-state.seen>grace)resetStride(state);
    return stop(reason,reason==="too far away"?"Step closer":reason.startsWith("feet")?"Step back to show your feet":"Show head to feet");
  }
  if(ms-state.seen>grace)resetStride(state);
  state.seen=ms;
  const height=bodyHeight(lm);
  state.height=learn(state.height,height);
  const ankle=(foot(lm,0).y-foot(lm,1).y)/state.height;
  const knee=(lm[25].y-lm[26].y)/state.height;
  const interval=ms-state.step;
  // A different gait can start immediately after a rest. Forget previous
  // lift thresholds if they prevented a new step for an entire stride.
  if(state.side&&interval>540)resetStride(state);
  // Learn only from alternating, independently confirmed knee and ankle
  // lifts. The lower bounds keep a standing player's jitter out of training.
  const minFoot=clamp((state.lift??.066)*.42,.026,.044);
  const minKnee=clamp((state.knee??.034)*.4,.012,.018);
  // A jogging heel can rise before the knee swings forward (or vice versa).
  // Join only matching sides within a short part of one stride.
  const leg=state.recentLeg??={};
  // A corroborating hip cycle can rescue a shallow lift. Measure against
  // the planted foot so camera motion cannot manufacture a bounce.
  const rise=(Math.max(foot(lm,0).y,foot(lm,1).y)-(lm[23].y+lm[24].y)/2)/state.height;
  const bounce=state.bounce??={low:rise,start:ms};
  if(ms-bounce.start>430||rise<bounce.low){bounce.low=rise;bounce.start=ms;}
  if(rise-bounce.low>.018&&ms-bounce.start>=30){
    bounce.at=ms;bounce.low=rise;bounce.start=ms;
  }
  const assisted=!baseline&&ms-bounce.at<150&&Math.abs(knee)>.017&&ankle*knee>0&&Math.abs(ankle)>.019;
  if(Math.abs(ankle)>minFoot||assisted){leg.foot=ankle;leg.footAt=ms;}
  if(Math.abs(knee)>minKnee){leg.knee=knee;leg.kneeAt=ms;}
  const side=Math.sign(leg.foot);
  if(ms-leg.footAt<=145&&ms-leg.kneeAt<=145&&leg.knee*side>0&&side!==state.side){
    const tooFast=state.side&&interval<135;
    if(tooFast)resetStride(state);
    if(state.side){
      state.interval=learn(state.interval,interval);
      state.lift=learn(state.lift,Math.abs(leg.foot));
      state.knee=learn(state.knee,Math.abs(leg.knee));
    }
    state.steps=(state.steps||0)+1;
    state.step=ms;state.side=side;
    if(tooFast)return stop("steps too fast");
    state.accepted=side<0?0:1;
    state.acceptedAt=ms;
    state.assisted=assisted&&Math.abs(ankle)<=minFoot;
  }
  if(!state.side)return stop("no alternating lifts","Lift your knees a little higher");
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
    if(lane.acceptedAt===ms&&lane.assisted)report?.outcome("P"+(i+1)+" step","hip assisted");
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
  const span=bodyHeight(lm);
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
  const feet=Math.max(foot(lm,0).y,foot(lm,1).y);
  const shoulders=(lm[11].y+lm[12].y)/2;
  const hips=(lm[23].y+lm[24].y)/2;
  const head=lm[0].y;
  if(lane.jumpMs==null||ms-lane.jumpMs>800){
    lane.floor=lane.jumpMs==null?(body?.footY??feet):feet;
    lane.restY=lane.jumpMs==null?(body?.y??shoulders):shoulders;
    lane.restHip=lane.jumpMs==null&&body?.torso>0?lane.restY+body.torso:hips;
    lane.restHead=lane.jumpMs==null?(body?.nose??head):head;lane.airborne=false;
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
