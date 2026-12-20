import {flightChart,routes} from "../engine/sky";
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
  const flight=index===3;
  const mix=flight?{name:"Sky Rescue",trackId:"volcano-dash"}:mixes[index];
  return {remix:{flight,route,index,pack,previous,name:mix.name},style:"dance",team:"team",daily:false,
    duration:40,bpm:120,trackId:mix.trackId,audioSource:"synth",firstBeatSeconds:0,
    isRecording:false,youtubeSource:null,activeRoutineId:"remix-"+index,
    activeRoutine:{guidedMoves:flight?flightChart(settings.predictable,route):remixChart(pack,index,settings.predictable)}};
}

export function RemixMeter({mix,finale,timer,points,cue}){
  const seconds=Number(timer.split(":").at(-1));
  const final=seconds<=9;
  if(mix.flight)return <div className={"mix-meter "+(final?"gold":"")} style={{"--mix":"#6efbff"}}>
    <strong>{final?"Power the rescue!":"Sky Rescue"}</strong>
    {final?<span>{"★".repeat(finale)}{"☆".repeat(4-finale)}</span>:
      <small>{seconds>26?routes[mix.route]+" · Dodge the towers":seconds>13?"Through the storm":"Find the lost bots"}</small>}
    <progress aria-label="Flight progress" max="40" value={40-seconds}/>
  </div>;
  const pose=poses[cue?.move];
  return <div className={"mix-meter "+(final?"gold":"")} style={{"--mix":mixes[mix.index].color}}>
    <strong>{final?"×2　Steal the beat":mix.name}</strong>
    {final?<span aria-label={finale+" of 4"}>{"★".repeat(finale)}{"☆".repeat(4-finale)}</span>:
      <small>{mix.previous ? (points>mix.previous?"New high score!":(mix.previous+1-points)+" to beat your score") :
        seconds>25?"Copy the coach":seconds>17?"Surprise combo":"Now in reverse"}</small>}
    {pose&&<span className="mix-pose">{pose.icon}</span>}
  </div>;
}
