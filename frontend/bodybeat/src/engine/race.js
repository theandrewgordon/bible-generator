// Two short legs per kingdom. Each flag is saved separately so a rider can
// improve just the half they missed, without losing the other checkpoint.
export const kingdoms=[
  {name:"Candy Hills",goal:3,color:"#ff97bc",track:"pinball-spring"},
  {name:"Falls Run",goal:5,color:"#67f7c5",track:"disco-medusae"},
  {name:"Ice Peaks",goal:7,color:"#87e6ff",track:"kingdom-groove"},
  {name:"Moon Palace",goal:9,color:"#d7adff",track:"joyful-praise"}
];
export const powers=["Prism trail","Candy magnet","Frost","Moon flight","Fire dash","Heart glow","Cherry pair","Forest stride","Northern lights","Petal path","Sun dash","Leaf swirl","Snow trail","Rose glow","Lucky leaves"];
export const powerInfo=["Wider stars","Draws in stars","Freezes hazards","Fly past hazards","Extra race speed","Wider reach","Double road stars","Faster gallop","Draws in stars","Wider reach","Extra race speed","Draws in stars","Wider reach","Wider reach","Double road stars"];
export function unlocked(p){
  const index=kingdoms.findIndex((_,i)=>!p.flags?.[i]?.every(Boolean));
  return index<0?kingdoms.length-1:index;
}
export function saveFlags(p,level,legs){
  if(!kingdoms[level]||!legs||level>unlocked(p))return;
  const old=p.flags?.[level];
  p.flags={...p.flags,[level]:[0,1].map(i=>!!old?.[i]||legs[i]>=kingdoms[level].goal)};
}
export function newRace(mix,mount=0){
  return {level:mix?.level,route:mix?.route||0,practice:!!mix?.playground,mount,
    lane:0,velocity:0,camera:0,stride:0,landing:-10,airUntil:-1,turnUntil:-1,clock:0,travel:0,legs:[0,0],meter:0,power:0,loot:0,secret:0,
    next:0,stars:[],flash:0,secretCount:0,leg:0,marks:0};
}
export function raceStatus(r){
  if(!r)return null;
  return {meter:r.meter,power:r.power>0?powers[r.mount]:"",legs:[...r.legs],leg:r.leg,
    message:r.flash>0?r.message:"",secret:r.secret>0,loot:r.loot};
}
export function rideEvent(beat,level,route){
  const n=beat/4;
  const open=n>3 && (n%3!==0||level>=2);
  const hazard=level==null?["rainbow","candy","rainbow","cloud","star"][(n+route)%5]:
    [["rainbow","candy"],["cloud","rainbow"],["cloud","star","candy"],["star","cloud","rainbow","candy"]][level][n%[2,2,3,4][level]];
  return {open,hazard};
}
function cheer(r,message){
  r.message=message;r.flash=.95;
}
export function raceHit(r){
  r.marks++;
  r.legs[r.leg]+=r.power>0&&(r.mount===4||r.mount===10)?2:1;
  if(!r.power && ++r.meter>=4){
    r.power=5.6;r.meter=0;cheer(r,powers[r.mount]+"!");
  }
}
export function laneInput(p,w,steer,hands){
  if(!hands)return steer;
  const b=p.body,l=p.smoothedLandmarks.left_hand,r=p.smoothedLandmarks.right_hand;
  if(!b)return steer;
  const reach=pt=>pt?.visible?(pt.x/w-b.x)/b.span:0;
  return Math.max(-1,Math.min(1,(Math.max(0,reach(r)-.46)+Math.min(0,reach(l)+.46))*2.2));
}
// The player commits at gesture recognition. Keep the chosen line until the
// herd passes, even if they immediately start returning to neutral.
export function rideMotion(r,move){
  if(move==="leap")r.airUntil=r.clock+1.04;
  if(/^(bank|steer)_/.test(move)){
    r.turnUntil=r.clock+.61;
    r.turn=move.endsWith("left")?-1:1;
  }
}
export function advanceRace(r,delta,steer,tracked=true){
  const previous=r.lane;
  const dt=Math.max(0,delta);
  // Closed-form critically damped spring. Different camera frame rates
  // produce the same response without bouncing past the rail.
  const target=r.clock<r.turnUntil?r.turn:Math.min(1,Math.max(-1,steer));
  const k=24,decay=Math.exp(-k*dt),offset=r.lane-target;
  const impulse=r.velocity+k*offset;
  r.lane=Math.max(-1,Math.min(1,target+(offset+impulse*dt)*decay));
  r.velocity=(r.velocity-k*impulse*dt)*decay;
  r.camera+=(r.lane-r.camera)*(1-Math.exp(-6*dt));
  r.justLanded=r.clock<r.airUntil&&r.clock+dt>=r.airUntil;
  if(r.justLanded)r.landing=r.airUntil;
  const oldTravel=r.travel;
  r.clock+=dt;
  r.leg=r.clock>=20?1:0;
  r.power=Math.max(0,r.power-dt);
  r.secret=Math.max(0,r.secret-dt);
  r.flash=Math.max(0,r.flash-dt);
  r.travel+=dt*(1+(r.level||0)*.1+(r.power&&(r.mount===4||r.mount===7||r.mount===10)?.65:0)+(r.secret?.23:0));
  const previousStride=Math.floor(r.stride);
  if(r.clock>=r.airUntil)r.stride+=(r.travel-oldTravel)*2.25;
  r.hoof=!r.justLanded&&Math.floor(r.stride)>previousStride;
  // Stagger pickups between cues. A pair lets the player choose either line.
  const interval=r.practice?3:4;
  if(r.clock>=r.next*interval+1){
    const n=r.next++,sign=(n+r.route)%2?1:-1;
    const candidates=n%3===1?[-.74,.74]:[.74*sign];
    r.stars.push({lanes:candidates,age:0,key:n%4===1||n%4===3});
  }
  let coins=0;
  for(const star of r.stars){
    const before=star.age;
    star.age+=dt;
    const sweep=dt>0&&dt<=.18&&r.lastTracked&&before<=2.05;
    if(!tracked||star.age<1.72||(!sweep&&star.age>2.05)||star.done)continue;
    const position=t=>previous+(r.lane-previous)*Math.max(0,Math.min(1,(t-before)/dt));
    const a=sweep?position(1.72):r.lane,b=sweep?position(2.05):r.lane;
    const radius=r.power&&(r.mount===1||r.mount===8||r.mount===11)?2:r.power&&([0,5,9,12,13].includes(r.mount))?.74:.46;
    if(star.lanes.some(x=>x>=Math.min(a,b)-radius&&x<=Math.max(a,b)+radius)){
      star.done=true;
      r.pickup={time:r.clock,key:star.key,side:r.lane>0?-1:1};
      const points=r.power&&(r.mount===6||r.mount===14)?2:1;
      coins+=points;r.loot+=points;r.legs[r.leg]+=points;
      if(star.key&&++r.secretCount===2){
        r.secretCount=0;r.secret=8;cheer(r,"Hidden skyway!");
      }else cheer(r,star.key?"Sky key 1 / 2":"★ +"+points);
    }
  }
  r.lastTracked=tracked;
  r.stars=r.stars.filter(s=>!s.done&&s.age<2.05);
  return coins;
}
