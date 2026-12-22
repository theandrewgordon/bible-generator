import {useEffect,useRef,useState} from "react";
import {newCheck,checkFrame} from "../engine/practiceRound.js";
import {pads,fitGuide} from "../engine/motionFeedback.js";
import "./motionLab.css";

function paint(c,s,video,now,calm){
  const {width:w,height:h}=c.canvas;
  c.fillStyle="#101833";c.fillRect(0,0,w,h);
  if(video?.readyState>=2){
    c.save();c.globalAlpha=.38;c.translate(w,0);c.scale(-1,1);c.drawImage(video,0,0,w,h);c.restore();
  }
  if(s.phase==="fit")fitGuide(c,w,h,.5,!!s.samples.length,now,calm);
  if(s.target){
    const {x,y,radius}=s.target;
    c.beginPath();c.arc(x*w,y*h,radius,0,Math.PI*2);
    c.strokeStyle="#fff57b";c.lineWidth=h*.011;c.stroke();
    c.fillStyle="#ffd73555";c.fill();
  }
  const lm=now-s.last<220?s.lm:null;
  const visible=i=>lm?.[i]?.visibility>.5;
  c.lineWidth=h*.009;c.strokeStyle="#a5edff99";c.lineCap="round";
  for(const [a,b] of [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[24,26],[25,27],[26,28]]){
    if(!visible(a)||!visible(b))continue;
    c.beginPath();c.moveTo((1-lm[a].x)*w,lm[a].y*h);c.lineTo((1-lm[b].x)*w,lm[b].y*h);c.stroke();
  }
  for(const i of [15,16,27,28]){
    const k=i>=27&&!visible(i)?i+2:i;
    if(!visible(k))continue;
    c.beginPath();c.arc((1-lm[k].x)*w,lm[k].y*h,h*.026,0,Math.PI*2);
    c.fillStyle=i%2?"#81ffda":"#ffa8da";c.fill();c.strokeStyle="white";c.lineWidth=h*.005;c.stroke();
  }
  if(s.phase==="run")pads(c,w*.5,h*.93,h*.045,s.run.lanes[0],now,calm);
}

export function MotionLab({read,exit,chime,calm,video}){
  const canvas=useRef(),live=useRef(),session=useRef();
  session.current??=newCheck();
  live.current={read,chime};
  const [ui,show]=useState({hint:"Starting camera…"});
  useEffect(()=>{
    let id,last=-Infinity;
    function draw(now){
      const frame=live.current.read(),s=session.current;
      if(s.phase!=="done"){
        if(frame){
          const el=canvas.current;
          if(el.width!==frame.w||el.height!==frame.h){el.width=frame.w;el.height=frame.h;}
          if(checkFrame(s,frame))live.current.chime("pick");
        }
        const ctx=canvas.current.getContext("2d");
        if(ctx?.canvas?.width)paint(ctx,s,video.current,now,calm);
        if(now-last>=250||s.phase==="done"){
          last=now;
          show({hint:!frame?"Waiting for camera":s.hint,notice:s.notice,hits:s.hits,phase:s.phase,
            steps:s.steps,earned:s.run.seconds.toFixed(1),reason:s.reason,fps:s.fps,gaps:s.gaps||0,
            left:Math.max(0,Math.ceil((10000-s.last+s.started)/1000))});
        }
      }
      id=requestAnimationFrame(draw);
    }
    id=requestAnimationFrame(draw);
    return ()=>cancelAnimationFrame(id);
  },[video,calm]);
  return <main className="motion-lab">
    <header><b>Tracking check</b><button onClick={exit}>Camera off</button></header>
    <strong role="status">{ui.hint}</strong>
    {ui.notice&&ui.phase!=="done"&&<span>{ui.notice}</span>}
    <canvas className="game-preview" ref={canvas} width="960" height="540" aria-label="Mirrored movement preview"/>
    {ui.phase==="done"&&<small>{ui.fps} tracking fps · {ui.gaps} camera gaps{ui.reason&&" · Most frequent issue — "+ui.reason}</small>}
    <footer>{ui.phase==="done"?<><b>{ui.earned} of 10 seconds counted · {ui.steps} steps</b>
      <button onClick={()=>{session.current=newCheck();show({hint:"Step into view"});}}>Try again</button></>:
      ui.phase==="run"?<b>{ui.left}s left · {ui.steps} steps · {ui.earned}s counted</b>:<b>{ui.hits||0} / 4 rings · 10 second jog</b>}</footer>
  </main>;
}
