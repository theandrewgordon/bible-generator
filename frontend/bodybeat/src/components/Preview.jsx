import {petSheets,petPortrait,drawFriend} from "../engine/friendArt.js";
import {petWorld} from "../engine/petRun.js";
import {useEffect,useRef} from "react";
import {drawFlight,loadCourseArt,portrait} from "../engine/scenery.js";
import {newRace} from "../engine/race.js";

const moves=["bank_left","boost","tunnel","row","wings","leap","","blast"];

// Short, silent excerpts. The preview owns its clock, with no scoring,
// camera access, profile writes or dependency on an audio loop.
export function Preview({friend,world,mount=0,level,calm=false,icon=false,large=false}){
  const ref=useRef(null);
  useEffect(()=>{
    const el=ref.current,ctx=el.getContext("2d");
    if(!ctx)return;
    if(icon&&friend){
      const [sheet]=petSheets(friend,true);
      const render=()=>{
        ctx.clearRect(0,0,el.width,el.height);
        if(!petPortrait(ctx,friend,el.width))drawFriend(ctx,friend,el.width/2,el.height*.88,el.width);
      };
      sheet?.addEventListener("load",render);
      render();
      return ()=>sheet?.removeEventListener("load",render);
    }
    const sheets=world===petWorld?petSheets(friend||"Love"):loadCourseArt(world,icon||world===5?[mount]:[],true,level);
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    const race=newRace({level},mount);
    let timer,visible=false,elapsed=0;
    function paint(){
      clearTimeout(timer);
      if(!visible||document.hidden)return;
      if(icon){
        portrait(ctx,el.width,mount);
        return;
      }
      const still=calm||reduce.matches;
      const time=still?(world===5?4.48:3.72):3.25+elapsed*.001;
      const phase=time%2.6-1.5;
      const hit=time-phase;
      race.clock=race.travel=time;
      race.lane=Math.sin(time*1.8)*.45;
      race.camera=.75*race.lane;race.stride=time*2.25;
      const p={race,gun:{armed:phase<0,visual:phase>=0?hit:-1},
        encounters:world===petWorld?[]:[{name:moves[world],beat:8,world,due:hit,hit:phase>=0?hit:null,hazard:"rainbow"}]};
      drawFlight(ctx,el.width,el.height,time,{world,players:[p],friends:[friend]},still,null,false,mount);
      elapsed+=large?42:83;
      if(!still)timer=setTimeout(paint,large?42:83);
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;paint();});
    // Repaint on decode even on a slow connection or in reduced-motion mode.
    for(const image of sheets)image.addEventListener("load",paint);
    observer.observe(el);
    document.addEventListener("visibilitychange",paint);
    reduce.addEventListener("change",paint);
    return ()=>{visible=false;observer.disconnect();clearTimeout(timer);
      for(const image of sheets)image.removeEventListener("load",paint);
      document.removeEventListener("visibilitychange",paint);reduce.removeEventListener("change",paint);};
  },[friend,world,mount,level,calm,icon,large]);
  return <canvas aria-hidden="true" ref={ref} className={icon?"rider-icon":"game-preview"} width={icon?144:large?800:336} height={icon?144:large?456:192}/>;
}
