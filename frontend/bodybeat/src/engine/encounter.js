// Keep the visual obstacle alive after the pose scorer has consumed the cue.
export function beginEncounter(p,world){
  p.encounters=(p.encounters||[]).filter(e=>e.world===world).slice(-1);
  p.encounters.push({...p.poseGoal,world,hit:null});
}
export function landMove(p,goal,now){
  const event=p.encounters?.find(e=>e.beat===goal.beat);
  if(event)event.hit=now;
}
export function shiftEncounters(p,seconds){
  for(const e of p.encounters||[]){
    e.due+=seconds;
    if(e.hit!=null)e.hit+=seconds;
  }
}
export function obstacleType(name){
  if(name==="leap"||name==="boost")return "jump";
  if(name==="tunnel")return "duck";
  if(name.endsWith("_left")||name.endsWith("_right"))return "dodge";
  return "collect";
}
// Before the hit the hazard advances to the takeoff mark. Once a pose locks,
// carry it past the rider at the apex, even for a slightly late input.
export function encounterAt(event,now){
  const hit=event.hit!=null;
  const start=hit?event.hit:event.due+.48;
  const dt=now-start;
  const u=Math.max(0,Math.min(1,dt/1.04));
  const approach=Math.max(0,Math.min(1,(start-event.due+1.5)/1.98));
  const mark=1.12-.67*approach;
  const x=dt<0?1.12-(1.12-mark)*Math.max(0,(now-event.due+1.5)/(start-event.due+1.5)):
    dt<.52?mark+(.29-mark)*dt/.52:.29-(dt-.52)*.79;
  const arc=hit?4*u*(1-u):0;
  const type=obstacleType(event.name);
  const lift=type==="jump"?.335:type==="duck"?-.11:type==="dodge"?
    (event.name.endsWith("left")?.175:-.117):event.name==="dig"?-.066:.09;
  return {x,dt,u,hit,arc,type,lift:lift*arc,visible:dt<1.11 && now>=event.due-1.55};
}

// In a mirrored camera the rider leans toward the desired screen edge.
export function steering(p,w){
  const nose=p.smoothedLandmarks?.nose,b=p.body;
  if(!b||!nose?.visible)return 0;
  const offset=nose.x/w-(b.noseX??b.x);
  return Math.max(-1,Math.min(1,offset/(.46*b.span)));
}

// Allow a quick gesture made on seeing the cue, even if it ends before the beat.
export function holdMove(goal,match,dt,flight){
  if(match){
    goal.gap=0;
    goal.held+=dt;
  }else{
    goal.gap=(goal.gap||0)+dt;
    if(!flight||goal.gap>.075)goal.held=0;
  }
  return match&&goal.held>=(flight?.095:.16);
}
