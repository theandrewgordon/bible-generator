import {useState,useEffect,useMemo} from "react";
import {armReplay,replayArmed,lastReplay,unpack,replayMoves} from "../engine/replay.js";
import {lastReport} from "../engine/trackingReport.js";

const bones=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];
function Skeleton({points,color}){
  const lm=unpack(points);
  if(!lm)return null;
  return <g stroke={color} strokeWidth="6" strokeLinecap="round">
    {bones.map(([i,j])=>lm[i].visibility>.4&&lm[j].visibility>.4&&
      <line key={i+"-"+j} x1={1000-1000*lm[i].x} y1={560*lm[i].y} x2={1000-1000*lm[j].x} y2={560*lm[j].y}/>)}
    {[0,15,16,27,28].map(i=>lm[i].visibility>.4&&<circle key={i} cx={1000-1000*lm[i].x} cy={560*lm[i].y} r={i?12:26} fill={color}/>)}
  </g>;
}
function Playback({frames}){
  const [index,seek]=useState(0),[playing,play]=useState(false);
  const hits=useMemo(()=>replayMoves(frames),[frames]);
  const frame=frames[index];
  useEffect(()=>{
    if(!playing)return;
    if(index===frames.length-1){play(false);return;}
    const timer=setTimeout(()=>seek(index+1),Math.min(250,frames[index+1].t-frame.t));
    return ()=>clearTimeout(timer);
  },[playing,index,frames,frame]);
  return <div>
    <svg aria-label="Motion replay" viewBox="0 0 1000 560" style={{display:"block",width:"min(100%,400px)",background:"#121031",margin:"auto"}}>
      {frame.lanes.map((lane,i)=><Skeleton key={i} {...lane} color={i?"#ff96ba":"#51ffdc"}/>)}
    </svg>
    <div>{(frame.t/1000).toFixed(2)} s · {frame.ambiguous?"Overlap":frame.lanes.map(l=>l.goal||"Free move").join(" / ")}</div>
    <input type="range" aria-label="Replay position" min="0" max={frames.length-1} value={index} onChange={e=>{play(false);seek(+e.target.value);}}/>
    <button onClick={()=>{if(index===frames.length-1)seek(0);play(!playing);}}>{playing?"Pause":"Play"}</button>
    <small>Rechecked adventure gestures · {hits.length} matches before timing and scoring rules</small>
  </div>;
}
export function MotionReview(){
  const [armed,set]=useState(replayArmed);
  const [frames,show]=useState(lastReplay);
  return <details style={{maxWidth:"100%"}}>
    <summary>Motion tracking · 3.0</summary>
    <small>Optional wristbands can help with crossed hands. Wear two different bright colors and wave both hands apart first.</small>
    <p>{lastReport()||"Finish a round to see tracking results."}</p>
    <small>Frame percentages include play time only. Processing times exclude camera capture and TV delay.</small>
    <button aria-pressed={armed} onClick={()=>{armReplay(!armed);set(!armed);if(armed)show(null);}}>
      {armed?"Cancel skeleton replay":"Save next round’s skeleton replay"}</button>
    <small>Up to 60 seconds of joint positions in this tab. No video or audio. Clears on reload.</small>
    {frames&&<><Playback frames={frames}/><button onClick={()=>{armReplay(false);set(false);show(null);}}>Delete replay</button></>}
  </details>;
}
