import {measure,judge} from "./movement.js";
import {neutralBody,trackFrame} from "./tracking.js";
import {fullBody,runFrame} from "./petRun.js";
const wrists=[{id:"left",index:15},{id:"right",index:16}];
const clamp=v=>Math.min(.91,Math.max(.09,v));

export function newCheck(){
  return {phase:"fit",samples:[],player:{smoothedLandmarks:{}},hits:0,steps:0,
    run:{lanes:[],seconds:0},hint:"Step back to show your feet",frames:0};
}

export function checkFrame(s,frame){
  if(!frame||frame.ms<=s.last||s.phase==="done")return;
  const {ms,w,h,people}=frame;
  const gap=ms-s.last;
  s.last=ms;
  const lm=people.length===1?people[0].lm:null;
  trackFrame(s.player,lm,wrists,w,h,ms);
  s.frames++;
  s.first??=ms;
  if(gap>210)s.gaps=(s.gaps||0)+1;
  s.lm=lm;
  s.notice=frame.backlit?"Face a light or close the blinds":frame.light<43?"Turn on a light in front of you":"";
  if(s.phase==="fit"){
    const b=fullBody(lm)&&measure(lm,w,h,true);
    if(!b||gap>230||Math.abs(b.x-s.samples.at(-1)?.x)>.12)s.samples=[];
    if(!b){s.hint=people.length>1?"One player at a time":"Show your hands and feet";return;}
    if(!s.samples.length)s.since=ms;
    s.samples.push(b);
    s.hint="Hold still for a moment";
    if(ms-s.since<900||s.samples.length<5)return;
    s.player.body=neutralBody(s.samples);
    s.phase="reach";
  }
  if(s.phase==="reach"){
    const b=s.player.body,side=s.hits%2?"right":"left";
    const sign=side==="left"?-1:1;
    const target=s.target??={
      x:clamp(b.x+sign*Math.max(.86*b.span,.74*b.rx)),
      y:clamp(b.y+(s.hits<2?-.65:.58)*b.ry),
      radius:Math.max(.035*h,Math.min(.08*h,b.span*w*.24)),hitTime:0,window:Infinity
    };
    const limb=s.player.smoothedLandmarks[side];
    s.hint=!lm?"One player in view":!limb?.visible?"Show your "+side+" hand":
      !target.outside?"Bring your "+side+" hand toward your chest":"Touch the ring with your "+side+" hand";
    if(judge(target,limb,ms/1000,w,h,b.span*w)){
      s.hits++;s.target=null;s.hitAt=ms;
      if(s.hits===4){s.phase="run";s.hint="Jog in place";s.started=ms;}
      return true;
    }
  }else{
    runFrame(s.run,[lm],[0],ms);
    const lane=s.run.lanes[0];
    if(lane.acceptedAt===ms)s.steps++;
    s.reasons??={};
    if(lane.reason&&lane.reason!=="building cadence")
      s.reasons[lane.reason]=(s.reasons[lane.reason]||0)+1;
    s.hint=s.run.hint||"Keep running!";
    if(ms-s.started>=10000){
      const problem=Object.entries(s.reasons).sort((a,b)=>b[1]-a[1])[0];
      s.reason=problem&&problem[1]>=3?problem[0]:"";
      s.fps=Math.round(1000*(s.frames-1)/(ms-s.first));
      s.phase="done";s.hint="Tracking check complete";
      return true;
    }
  }
}
