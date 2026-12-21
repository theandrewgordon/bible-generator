import {reins} from "./motion.js";
import {currentBody} from "./tracking.js";
import {steering} from "./encounter.js";
// The course uses the same beat clock and calibration as dance rounds.
export const obstacles={
  blast:{icon:"✴",text:"Spread arms to blast",demo:"star"},
  slide_left:{icon:"←",text:"Step left",demo:"step_left"},
  slide_right:{icon:"→",text:"Step right",demo:"step_right"},
  squat:{icon:"↓",text:"Squat",demo:"duck"},
  reins:{icon:"♢",text:"Hold the reins",demo:"heart"},
  leap:{icon:"↑",text:"Hands up to jump",demo:"reach_up"},
  pumpA:{icon:"↖",text:"Pump left",demo:"bolt_left"},
  pumpB:{icon:"↗",text:"Pump right",demo:"bolt_right"},
  climbA:{icon:"↖",text:"Climb left",demo:"bolt_left"},
  climbB:{icon:"↗",text:"Climb right",demo:"bolt_right"},
  row:{icon:"↔",text:"Row wide",demo:"star"},
  pull:{icon:"→←",text:"Pull in",demo:"heart"},
  dig:{icon:"↓",text:"Dig low",demo:"dig"},
  steer_left:{icon:"←",text:"Reach left",demo:"reach_left"},
  steer_right:{icon:"→",text:"Reach right",demo:"reach_right"},
  bank_left:{icon:"←",text:"Lean left",demo:"reach_left"},
  bank_right:{icon:"→",text:"Lean right",demo:"reach_right"},
  tunnel:{icon:"↓",text:"Duck",demo:"duck"},
  boost:{icon:"↑",text:"Hands high",demo:"reach_up"},
  wings:{icon:"✦",text:"Arms wide",demo:"star"}
};
export const routes=["Sunrise","Aurora","Sunset"];
export function flightChart(predictable=false,route=0){
  const middle=["RLDURWLDLU","LWRUDRLWDU","URDLWRULDR"];
  const path="LRDUW"+(predictable?"LRDUWLRDUW":middle[route])+"RDUW";
  const keys={L:"bank_left",R:"bank_right",D:"tunnel",U:"boost",W:"wings"};
  return Object.fromEntries([...path].map((c,i)=>[4*(i+1),keys[c]]));
}
export function flightMove(move,restricted){
  if(!restricted)return move;
  return ({tunnel:"boost",bank_left:"steer_left",bank_right:"steer_right"})[move]||move;
}
export function cleared(move,p,w,h){
  const b=currentBody(p,w,h);
  if(!b)return false;
  const {nose,left_hand:l,right_hand:r}=p.smoothedLandmarks;
  if(move==="reins")return reins(p,b,w,h);
  if(move==="leap")return p.hopping||(!p.jumpHeld&&l?.visible&&r?.visible&&Math.max(l.y,r.y)<h*(b.y-.18*b.ry));
  if(["pumpA","pumpB","climbA","climbB","row","pull","dig"].includes(move)){
    if(!l?.visible||!r?.visible)return false;
    const dy=point=>(point.y/h-b.y)/b.ry;
    if(move==="dig")return Math.min(dy(l),dy(r))>.42 && Math.abs(l.x-r.x)<b.span*w*1.3;
    if(move==="pull")return Math.abs(l.x-r.x)<b.span*w*.75 && Math.abs(dy(l))<.52 && Math.abs(dy(r))<.52;
    if(move==="row")return l.x<w*(b.x-.78*b.span) && r.x>w*(b.x+.78*b.span);
    const [high,low]=move.endsWith("A")?[l,r]:[r,l];
    return dy(high)<(move.startsWith("climb")?-.43:-.08) && dy(low)>.08;
  }
  if(move==="steer_left")return l?.visible && l.x<w*(b.x-.7*b.span);
  if(move==="steer_right")return r?.visible && r.x>w*(b.x+.7*b.span);
  if(move==="boost")return l?.visible && r?.visible && Math.max(l.y,r.y)<h*(b.y-.24*b.ry);
  if(move==="wings")return l?.visible && r?.visible && l.x<w*(b.x-.63*b.span) && r.x>w*(b.x+.63*b.span);
  if(move==="tunnel"){
    const {l_shoulder:a,r_shoulder:d}=p.smoothedLandmarks;
    const down=a?.visible&&d?.visible&&b.y>p.body.y+.28*b.ry;
    return nose?.visible?nose.y/h>Math.min(.86,b.nose+.24*b.ry):!!down;
  }
  return steering(p,w)*(move==="bank_left"?-1:1)>.48;
}

export { drawFlight } from "./scenery.js";

// Read the current pose, independent of the lane spring or a previous turn.
export function sideMove(goal,p,w,h){
  if(!goal.open||!/^(bank|steer)_/.test(goal.name))return goal.name;
  const left=goal.name.replace("right","left"),right=left.replace("left","right");
  const l=cleared(left,p,w,h),r=cleared(right,p,w,h);
  if(Boolean(l)===Boolean(r))return null;
  return l?left:right;
}
