// Same deterministic stationary and fast-reaching traces for both filters.
import {trackFrame} from "../src/engine/tracking.js";
import {pose} from "./testPose.js";
const p95=a=>a.sort((a,b)=>a-b)[Math.floor(.95*(a.length-1))];
function trial(fps,euro){
  const jitter=[],delay=[];
  let seed=42;
  const noise=()=>((seed=seed*16807%2147483647)/2147483647-.5)*.012;
  for(let i=0;i<100;i++){
    const p={smoothedLandmarks:{},body:{span:.18}},lm=pose();
    const start=1200+i%10*7;
    let crossed=false;
    for(let ms=0;ms<2100;ms+=1000/fps){
      const x=.3+.4*Math.min(1,Math.max(0,(ms-start)/280));
      lm[15].x=1-x+noise();
      trackFrame(p,lm,[{id:"hand",index:15}],1280,720,ms,euro);
      const hand=p.smoothedLandmarks.hand;
      if(ms>300&&ms<1100)jitter.push(Math.abs(hand.x-.3*1280));
      if(!crossed&&hand.x>=640){delay.push(ms-start-140);crossed=true;}
    }
  }
  return {fps,filter:euro?"One Euro":"Adaptive",p95Pixels:+p95(jitter).toFixed(2),
    medianCrossingMs:Math.round(delay.sort((a,b)=>a-b)[Math.floor(delay.length/2)]),missed:100-delay.length};
}
console.table([10,15,30,60].flatMap(fps=>[trial(fps,false),trial(fps,true)]));
