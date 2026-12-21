// Keep the visual obstacle alive after the pose scorer has consumed the cue.
export function beginEncounter(p,world){
  p.encounters=(p.encounters||[]).filter(e=>e.world===world).slice(-1);
  p.encounters.push({...p.poseGoal,world,hit:null});
}
export function landMove(p,goal,now){
  const event=p.encounters?.find(e=>e.beat===goal.beat);
  if(event){if(goal.assist)event.chorus=false;event.hit=now;event.name=goal.name;}
}
export function shiftEncounters(p,seconds){
  for(const e of p.encounters||[]){
    e.due+=seconds;
    if(e.hit!=null)e.hit+=seconds;
  }
}
export function obstacleType(name){
  if(name==="leap"||name==="boost")return "jump";
  if(name==="tunnel"||name==="squat")return "duck";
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
  // Keep approach velocity continuous at takeoff. Early responses
  // accelerate the obstacle smoothly instead of teleporting it forward.
  const speed=.67/1.98,accel=(mark-.29-speed*.52)/(.52*.52);
  const x=dt<0?Math.min(1.12,mark-speed*dt):
    dt<.52?mark-speed*dt-accel*dt*dt:.29-(dt-.52)*(speed+1.04*accel);
  const arc=hit?4*u*(1-u)*(event.chorus&&event.name==="leap"?1.12:1):0;
  const type=obstacleType(event.name);
  const lift=type==="jump"?.335:type==="duck"?-.11:type==="dodge"?
    (event.name.endsWith("left")?.175:-.117):event.name==="dig"?-.066:.09;
  return {x,dt,u,hit,arc,type,lift:lift*arc,visible:dt<1.11 && now>=event.due-1.55};
}

// In a mirrored camera the rider leans toward the desired screen edge.
export function steering(p,w){
  const nose=p.smoothedLandmarks?.nose,b=p.body;
  if(!b)return 0;
  const {l_shoulder:a,r_shoulder:d}=p.smoothedLandmarks||{};
  const torso=a?.visible&&d?.visible;
  const shift=torso?(a.x+d.x)/(2*w)-b.x:0;
  const head=nose?.visible?nose.x/w-(b.noseX??b.x):shift;
  // Small head movements are noisy. Preserve a deliberate lean or side step.
  const blend=torso&&Math.abs(head)<b.span*.20;
  const offset=Math.abs(shift)>Math.abs(head)?shift:blend ? .6*head+.4*shift : head;
  const dead=.045*b.span;
  const travel=Math.max(0,Math.abs(offset)-dead);
  return Math.sign(offset)*Math.min(1,travel/(.33*b.span));
}

// Dance poses use the beat clock. Adventure gestures use camera samples.
export function holdMove(goal,match,dt,sample){
  if(Number.isFinite(sample)){
    if(goal.sample===sample)return false;
    const elapsed=sample-goal.sample;
    goal.sample=sample;
    if(!(elapsed>0&&elapsed<=210))goal.held=0;
    dt=elapsed>0&&elapsed<=210?elapsed/1000:0;
  }
  goal.held=match?goal.held+dt:0;
  return goal.held>=.16;
}
