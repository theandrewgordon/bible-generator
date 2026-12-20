export const patrolIndex=10;
export const patrol={name:"Space Patrol",trackId:"orbit",color:"#76eeff",loot:"meteors",
  intro:"Stand tall and charge your blasters!",hint:"Hands in, then spread both arms to fire",
  twist:"Meteor shower!",finish:"Clear the last wave!"};
export function patrolChart(route=0){
  const waves=["BLSBRB","BSBRLB","BRBLSB"];
  const sequence="BLBSR"+waves[route%3]+waves[(route+1)%3]+"BB";
  const moves={B:"blast",S:"squat",L:"slide_left",R:"slide_right"};
  return Object.fromEntries([...sequence].map((m,i)=>[4*(i+1),moves[m]]));
}
export function fitHint(players,count,ambiguous){
  if(ambiguous)return "Stand on opposite sides";
  for(let i=0;i<count;i++){
    const l=players[i].smoothedLandmarks;
    const who=count===2?(i?"Right player · ":"Left player · "):"";
    if(!l.nose?.visible)return who+"Face the camera in good light";
    if(!l.l_shoulder?.visible||!l.r_shoulder?.visible)return who+"Step back until both shoulders show";
    if(!l.left_hand?.visible||!l.right_hand?.visible)return who+"Show both hands inside the picture";
    if(!l.left_foot?.visible||!l.right_foot?.visible)return who+"Step back to show feet for jumps";
  }
  return "In view · keep the space around you clear";
}
export function weapon(){
  return {armed:false,since:null,shot:-Infinity,count:0};
}
// A charge and a shot each require consecutive camera samples. Keeping arms
// open never repeats a shot. Measure from the current shoulders while moving.
export function fire(p,w,h,ms){
  const gun=p.gun;
  const {l_shoulder:a,r_shoulder:b,left_hand:l,right_hand:r}=p.smoothedLandmarks;
  if(![a,b,l,r].every(v=>v?.visible)){
    gun.since=null;return false;
  }
  const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
  const span=Math.max(p.body.span*w*.7,Math.abs(a.x-b.x));
  const high=Math.max(l.y,r.y)<y+p.body.ry*h*.66;
  const ready=high&&Math.abs(l.x-x)<span*.62&&Math.abs(r.x-x)<span*.62&&Math.abs(l.x-r.x)<span*.93;
  const wide=high&&l.x<x-span*.87&&r.x>x+span*.87;
  if(ms-gun.last>180)gun.since=null;
  gun.last=ms;
  if(!(gun.armed?wide:ready)){gun.since=null;return false;}
  gun.since??=ms;
  if(ms-gun.since<55)return false;
  gun.since=null;
  gun.armed=!gun.armed;
  if(gun.armed)return false;
  gun.shot=ms;gun.count++;
  return true;
}
export function patrolMove(name,p,w,h){
  if(name==="blast")return p.lastSample-p.gun.shot<225;
  const {l_shoulder:a,r_shoulder:b,nose}=p.smoothedLandmarks;
  if(!a?.visible||!b?.visible)return false;
  if(name==="squat")return nose?.visible&&nose.y/h>p.body.nose+.15*p.body.ry&&
    (a.y+b.y)/(2*h)>p.body.y+.19*p.body.ry;
  return ((a.x+b.x)/(2*w)-p.body.x)*(name==="slide_left"?-1:1)>p.body.span*.25;
}
