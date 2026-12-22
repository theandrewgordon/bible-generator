import {petIndex,petCourse,companions} from "../engine/petRun.js";
import {CourseTrack} from "./CourseTrack";
import {RidePower} from "./RidePower";
import {Preview} from "./Preview";
import {patrol,patrolIndex} from "../engine/patrol.js";
import {kingdoms} from "../engine/race.js";
import {stable} from "../storage/stable.js";
import {routes} from "../engine/sky";
import {worlds,marathonIndex,adventureChart,stage} from "../engine/adventure";
import {useEffect,useState} from "react";
import {askCoach} from "./ParentTools";
import {builtIn,mixes,poses,remixChart} from "../engine/remix";
import {MOVE_CUES} from "../engine/guidedRoutine";

const cacheKey="bodybeat.remix.1";
const date=()=>new Date().toISOString().slice(0,10);
function saved(){
  try {
    const data=JSON.parse(localStorage.getItem(cacheKey));
    if(data?.date===date() && data.moves?.length===12 && data.moves.every(m=>Object.hasOwn(MOVE_CUES,m))) return data.moves;
  } catch {}
  return null;
}
export function RemixPicker({play,ready,player}){
  const [pack,setPack]=useState(saved);
  const [loading,setLoading]=useState(!pack);
  useEffect(()=>{
    if(pack) return;
    let active=true;
    askCoach({action:"partyPack"}).then(data=>{
      if(!active || data?.moves?.length!==12) return;
      setPack(data.moves);
      try {localStorage.setItem(cacheKey,JSON.stringify(data));} catch {}
    }).catch(()=>{}).finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[pack]);
  return <>
    <h2>Remix Rush</h2>
    <p>40 seconds. Copy four moves. Steal them back in the double-points finale.</p>
    <div className="mix-list">{mixes.map((item,i)=><button key={item.name} style={{"--mix":item.color}}
      disabled={!ready} onClick={()=>play(i,pack||builtIn)}>
      <b>{item.icon}</b><span>{item.name}<small>{(pack||builtIn).slice(i*4,i*4+4).map(m=>MOVE_CUES[m].icon).join("　")}</small></span>
      <small>{player.remixBest?.[i] ? "Best "+player.remixBest[i] : "▶"}</small>
    </button>)}</div>
    <small>{pack?"Today's AI choreography":loading?"Instant play available while today's mix loads":"Built-in choreography"} · Raise hands together to team up.</small>
  </>;
}

export function createRemix(index,pack,settings,previous=0,route=0) {
  const flight=index>=3,marathon=index===marathonIndex;
  const mix=index===petIndex?petCourse:index===patrolIndex?patrol:marathon?{name:"Adventure Marathon",trackId:worlds[0].trackId}:flight?worlds[index-3]:mixes[index];
  const remix={bestKey:marathon?"tour6":index===8?"unicorn":index,flight,marathon,route,index,pack,previous,name:mix.name};
  return {remix,...(flight?{gameMode:"full"}:{}),style:"dance",team:"team",daily:false,
    duration:marathon?900:40,bpm:120,trackId:mix.trackId,audioSource:"synth",firstBeatSeconds:0,
    isRecording:false,youtubeSource:null,activeRoutineId:"remix-"+index,
    activeRoutine:{guidedMoves:flight?adventureChart(remix,settings.predictable):remixChart(pack,index,settings.predictable)}};
}

export function RemixMeter({drill="leap",mix,riders,finale,timer,points,cue}){
  const seconds=Number(timer.split(":").at(-1));
  const final=seconds<=9;
  if(mix.flight){
    if(mix.playground)return <div className="mix-meter adventure-meter" style={{"--mix":"#ffccf2"}}>
      <strong>Riding school</strong><small>Try any move</small>
      <small>{drill==="reins"?"Bring hands together":drill==="leap"?"Hop or raise hands, then lower":"Lean left or right"}</small>
    </div>;
    const elapsed=(mix.marathon?900:40)-timer.split(":").reduce((a,b)=>60*a+Number(b),0);
    const {world,index,local,rest,final:bonus}=stage(mix,Math.min(mix.marathon?1799:79,elapsed*2));
    return <div className={"mix-meter adventure-meter "+(bonus?"gold":"")} style={{"--mix":world.color}}>
      {index!==5&&!companions(index)&&<div className="crew-icons">{riders.map((r,i)=><span key={i}><Preview icon mount={stable(r).chosen.art}/>{stable(r).chosen.name}</span>)}</div>}
      <strong>{mix.marathon?(index+1)+"/6 · ":""}{kingdoms[mix.level]?.name||world.name}</strong>
      {companions(index)&&<b className="companion-names">{riders.map((_,i)=>mix.friends?.[i]||companions(index)[0]).join(" · ")}</b>}
      <small>{rest?(local<20?world.intro:"Catch your breath")+" · "+Math.ceil((20-local%100)/2)+"s":
        bonus?world.finish:!mix.marathon && index===0?routes[mix.route]+" · "+world.hint:world.hint}</small>
      <CourseTrack world={index} color={world.color} max={mix.marathon?300:80} value={local}/>
      {index===5?<small>{riders.map(p=>{
        const {stars,next}=stable(p);
        if(mix.level!=null&&p.race){
          const {leg,legs}=p.race;
          return p.name+" ⚑ "+(leg+1)+" · "+legs[leg]+"/"+kingdoms[mix.level].goal;
        }
        return p.name+" ★ "+stars+(next?" / "+next.stars+(riders.length===1?" · "+next.name:""):" ✓");
      }).join("　")}</small>:
        <small>★ {finale}/{mix.marathon?24:4} · {bonus?"Double points":mix.marathon?"Adventure Marathon":world.loot}</small>}
      {index===5&&<div className="ride-power">{riders.map((p,i)=>
        <RidePower key={i} player={riders.length===2?"P"+(i+1):""}
          meter={p.race?.meter} power={p.race?.power} message={p.race?.message} secret={p.race?.secret}/>
      )}</div>}
    </div>;
  }
  const pose=poses[cue?.move];
  return <div className={"mix-meter "+(final?"gold":"")} style={{"--mix":mixes[mix.index].color}}>
    <strong>{final?"×2　Steal the beat":mix.name}</strong>
    {final?<span aria-label={finale+" of 4"}>{"★".repeat(finale)}{"☆".repeat(4-finale)}</span>:
      <small>{mix.previous ? (points>mix.previous?"New high score!":(mix.previous+1-points)+" to beat your score") :
        seconds>25?"Copy the coach":seconds>17?"Surprise combo":"Now in reverse"}</small>}
    {pose&&<span className="mix-pose">{pose.icon}</span>}
  </div>;
}
