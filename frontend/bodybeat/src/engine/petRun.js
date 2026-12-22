export const petIndex=11;
export const petWorld=petIndex-3;
export const reefWorld=4;
export const petCourse={name:"Pet Run",color:"#aaf277",trackId:"jungle-sprint",loot:"paw prints",
  hint:"Run in place · Show head to feet",intro:"Run in place with your pet!",twist:"Keep running!",finish:"Home stretch!"};
export const pets=["Love","Bernard","Joy","Winterfred","Flowers"];
export const swimmers=["Dolphin","Sea turtle","Manta ray","Clownfish"];
export const companions=world=>world===petWorld?pets:world===reefWorld?swimmers:null;

export function fullBody(lm){
  const visible=i=>{
    const p=lm?.[i];
    return p?.visibility>=.5&&p.x>.01&&p.x<.99&&p.y>.01&&p.y<.99;
  };
  if(![0,11,12,13,14,15,16,23,24,25,26,27,28,31,32].every(visible))return false;
  const shoulders=(lm[11].y+lm[12].y)/2,hips=(lm[23].y+lm[24].y)/2;
  const height=Math.max(lm[31].y,lm[32].y)-lm[0].y;
  return height>.29&&lm[0].y>height*.105&&shoulders>lm[0].y&&hips>shoulders+.14*height
    &&Math.max(lm[27].y,lm[28].y)>hips+.32*height;
}

// Only fresh camera samples count. Opposite leg lifts at a running cadence
// must agree for three steps before a run starts. Never extrapolate lost feet.
export function runSample(state,lm,ms){
  const visible=fullBody(lm);
  if(!visible||ms-state.last>260){
    state.steps=0;state.side=0;
  }
  if(!visible){state.last=null;return "Show head to feet";}
  if(state.last!=null&&ms<=state.last)return "Run in place";
  state.last=ms;
  const height=Math.max(lm[31].y,lm[32].y)-lm[0].y;
  const ankle=(lm[27].y-lm[28].y)/height;
  const knee=(lm[25].y-lm[26].y)/height;
  const side=Math.sign(ankle);
  if(ms-state.step>540){state.steps=0;state.side=0;}
  if(Math.abs(ankle)>.055&&knee*side>.018&&side!==state.side ){
    if(state.side&&ms-state.step<135)state.steps=0;
    state.steps=(state.steps||0)+1;
    state.step=ms;state.side=side;
  }
  return state.steps>=3&&ms-state.step<420?"":"Run in place";
}

export function runFrame(run,poses,indices,ms){
  const hints=indices.map(i=>runSample(run.lanes[i]??={},poses[i],ms));
  const elapsed=ms-run.last;
  run.last=ms;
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
  const hands=[0,1].some(i=>lm[15+i].y<lm[11+i].y-.105*span);
  const kick=[0,1].some(i=>lm[25+i].y<lm[23+i].y+.055*span);
  if(!hands&&!kick){lane.ready=true;return false;}
  const launch=lane.ready&&phase>=1&&phase<4.45&&lane.wave!==wave;
  lane.ready=false;
  if(!launch)return false;
  lane.wave=wave;lane.shot=time;
  return true;
}

// Both feet and the torso rise together. A knee lift or an arm swing alone
// cannot launch a jump. The arc has its own clock even when the trail stops.
export function sampleJump(lane,lm,ms,body){
  if(!fullBody(lm))return;
  const feet=Math.max(lm[27].y,lm[28].y);
  const shoulders=(lm[11].y+lm[12].y)/2;
  lane.floor??=body?.footY??feet;
  lane.restY??=body?.y??shoulders;
  const height=Math.max(.22,lane.floor-lane.restY);
  const lift=(lane.floor-feet)/height;
  if(lift<.055){
    lane.airborne=false;
    lane.floor+=(feet-lane.floor)*.12;
    lane.restY+=(shoulders-lane.restY)*.09;
  }else if(!lane.airborne&&lift>.11&&lane.restY-shoulders>.075*height&&ms-(lane.takeoff??-1000)>410){
    lane.takeoff=ms;
    lane.airborne=true;
  }
}
export function jumpArc(lane,ms){
  if(lane?.takeoff==null)return 0;
  const phase=Math.max(0,Math.min(1,(ms-lane.takeoff)/520));
  return 4*phase*(1-phase);
}
