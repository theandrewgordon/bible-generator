import {beginReplay} from "./replay.js";
let latest;
export function startReport(count){
  const replay=beginReplay();
  const lanes=Array.from({length:count},()=>({missing:0,hands:0,feet:0}));
  let last,frames=0,intervals=0,elapsed=0,gaps=0,overlap=0,extra=0,stalls=0,losses=0;
  let renderTime,renderMs=0,draws=0,previous,camera=0,skips=0,blocked=0;
  let mode="",lastBlocked=false,cuffs=0;
  const delivery=[],decisions=[],renders=[],pixels=[];
  let pending,capture="";
  const delay=[],compute=[],moves=new Map();
  function percentile(list,q){
    const sorted=list.sort((a,b)=>a-b);
    return Math.round(sorted[Math.floor((sorted.length-1)*q)]);
  }
  return {
    camera({width,height,frameRate}){
      capture="Camera "+width+"×"+height+(frameRate?" at "+Math.round(frameRate)+" fps":"");
    },
    corrections(n){cuffs+=n;},
    decision(ms,now){
      decisions.push(now-ms);
      pending=ms;
    },
    rendered(now){
      if(pending!=null){renders.push(now-pending);pending=null;}
    },
    draw(ms){
      if(renderTime!=null){renderMs+=ms-renderTime;draws++;}
      renderTime=ms;
    },
    outcome(move,reason){
      const key=move.replaceAll("_"," ")+" · "+reason;
      moves.set(key,(moves.get(key)||0)+1);
    },
    sample(ms,players,assigned,ambiguous,detected,packet,w,h){
      if(last!=null){
        intervals++;
        elapsed+=ms-last;
        if(ms-last>210)gaps++;
        if(previous&&packet){
          camera+=Math.max(0,packet.captures-previous.captures);
          skips+=Math.max(0,packet.dropped-previous.dropped);
        }
      }
      if(packet){
        mode=packet.mode+" "+packet.width+"×"+packet.height;
        previous={captures:packet.captures,dropped:packet.dropped};
        compute.push(packet.cost);
        if(Number.isFinite(packet.arrival))delivery.push(packet.arrival-ms);
        if(Number.isFinite(packet.pixelsMs))pixels.push(packet.pixelsMs);
        cuffs+=packet.cuffFixes||0;
      }
      if(w&&h){
        delay.push(performance.now()-ms);
        replay?.push(ms,players,assigned.slice(0,count),w,h,ambiguous);
      }
      const uncertain=ambiguous||players[0]?.uncertain;
      if(uncertain&&!lastBlocked)blocked++;
      lastBlocked=uncertain;
      last=ms;
      frames++;
      if(ambiguous)overlap++;
      if(detected>count)extra++;
      lanes.forEach((lane,i)=>{
        if(!assigned[i]){lane.missing++;return;}
        const lm=players[i].smoothedLandmarks;
        if(!lm.left_hand?.visible||!lm.right_hand?.visible)lane.hands++;
        if(!lm.left_foot?.visible||!lm.right_foot?.visible)lane.feet++;
      });
    },
    pause(reason){
      last=renderTime=previous=null;
      if(reason==="camera")stalls++;
      if(reason==="tracking")losses++;
    },
    finish(){
      replay?.finish();
      if(!frames)return;
      const percent=n=>Math.round(100*n/frames)+"%";
      latest=[
        elapsed?Math.round(1000*intervals/elapsed)+" tracking fps":"Too few samples for fps",
        capture, gaps+" gaps over 210 ms",stalls+" camera pauses",losses+" player pauses",
        "Extra person detected "+percent(extra),"Unclear lanes "+percent(overlap),
        ...lanes.map((l,i)=>"P"+(i+1)+" missing "+percent(l.missing)+", hands partly or fully hidden "+percent(l.hands)+", feet partly or fully hidden "+percent(l.feet)),
        blocked+" uncertain player matches",cuffs&&cuffs+" wrist label corrections",mode||"Main thread fallback",
        renderMs&&Math.round(1000*draws/renderMs)+" render fps",
        camera&&elapsed&&Math.round(1000*camera/elapsed)+" camera fps ("+skips+" skipped)",
        compute.length&&"Median model + processing "+percentile(compute,.5)+" ms",
        delay.length&&"Frame to game median "+percentile(delay,.5)+" ms, p95 "+percentile(delay,.95)+" ms",
        ...[["Worker delivery",delivery],["Decision",decisions],["Canvas submission",renders],["Pixel readback + analysis",pixels]].map(([label,times])=>
          times.length&&label+" median "+percentile(times,.5)+" ms, p95 "+percentile(times,.95)+" ms"),
        ...Array.from(moves,([key,n])=>key+" ×"+n)
      ].filter(Boolean).join(" · ");
    }
  };
}
export function lastReport(){return latest;}
