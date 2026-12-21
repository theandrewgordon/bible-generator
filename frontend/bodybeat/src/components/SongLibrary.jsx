import {useEffect,useRef,useState} from "react";
import {askCoach} from "./ParentTools";
import {measureRecording} from "../audio/songMap";
import {loadSavedYouTubeBeatmap,saveYouTubeBeatmap} from "../audio/BeatSyncEngine";

const historyKey="bodybeat.songs.v1";
function history(){
  try {return JSON.parse(localStorage.getItem(historyKey)||"[]");} catch {return [];}
}
function remember(videoId,map){
  const existing=history().find(s=>s.videoId===videoId);
  try {
    localStorage.setItem(historyKey,JSON.stringify([{...existing,videoId,created:existing?.created||Date.now(),plays:map.plays,
      verified:map.verified},...history().filter(s=>s.videoId!==videoId)].slice(0,40)));
  } catch { /* optional storage */ }
}

export function useSongLibrary({videoId, player, active, apply, screen, buildDance=true}) {
  const [map,setMap]=useState(null);
  const [note,status]=useState("");
  const [count,setCount]=useState(0);
  const taps=useRef([]);
  const epoch=useRef(0);
  const generation=useRef(0);
  const shared=useRef(null);
  const plays=useRef(new Set());
  const id=active && /^[A-Za-z0-9_-]{11}$/.test(videoId||"") ? videoId : null;

  function accept(value) {
    shared.current=value;
    setMap(value);
    saveYouTubeBeatmap(id,value);
    remember(id,value);
    apply(id,value);
  }
  async function hydrate(action,payload={}) {
    const token=++epoch.current;
    const valid=()=>token===epoch.current;
    status(action==="mapLookup"?"Checking saved timing…":"Saving timing…");
    try {
      const data=await askCoach({action,videoId:id,...payload});
      if(!valid()) return;
      if(!data.map) {
        status(shared.current?"Using saved device timing.":"New song · play freely or tap along to teach the beat.");
        return;
      }
      accept(data.map);
      if(data.pending) {status("Correction saved for a second dancer to confirm.");return;}
      if(data.map.confidence<80){status("Timing needs a correction. Tap along to help.");return;}
      if(!buildDance || data.map.moves || action==="mapRate") {status(action==="mapRate"?"Thanks for the timing check!":"");return;}
      status("Building a dance… You can play now.");
      const result=await askCoach({action:"mapDance",videoId:id});
      if(!valid()) return;
      if(result.map) accept(result.map);
      status(result.map?.moves?"":"Timing saved · using built-in moves.");
    } catch(err) {
      if(valid()) status(shared.current?"Using saved timing · "+err.message:err.message);
    }
  }
  useEffect(()=>{
    generation.current++;
    epoch.current++;
    taps.current=[];
    setCount(0);
    setMap(null);
    status("");
    shared.current=null;
    if(!id) return;
    const saved=loadSavedYouTubeBeatmap(id)?.shared;
    if(saved?.version===1) accept(saved);
    const timer=setTimeout(()=>hydrate("mapLookup"),250);
    return ()=>{clearTimeout(timer);epoch.current++;generation.current++;};
  },[id]);
  useEffect(()=>{
    if(screen==="lobby") plays.current.clear();
    if(screen!=="playing" || !id || !map || plays.current.has(id)) return;
    const timer=setTimeout(()=>{
      if(player.current?.getPlayerState?.()!==1) return;
      plays.current.add(id);
      askCoach({action:"mapPlay",videoId:id,revision:map.revision}).catch(()=>{});
    },15000);
    return ()=>clearTimeout(timer);
  },[screen,id,map?.revision]);

  function tap(){
    const p=player.current;
    if(!id || p?.getPlayerState?.()!==1 || p.getVideoData?.()?.video_id!==id){
      status("Play the YouTube video, then tap once on each beat.");return;
    }
    if(p.getPlaybackRate?.() && p.getPlaybackRate()!==1){status("Use normal playback speed to teach a beat.");return;}
    const now=performance.now(), at=Math.round(p.getCurrentTime()*1000);
    const arr=taps.current;
    if(arr.length && (now-arr.at(-1).now>1200 || now-arr.at(-1).now<265 ||
       Math.abs((now-arr[0].now)-(at-arr[0].at))>350)) arr.length=0;
    arr.push({now,at});
    setCount(arr.length);
    status("Keep tapping to the beat.");
    if(arr.length===8){
      const beats=arr.map(t=>Math.round(arr[0].at+t.now-arr[0].now));
      taps.current=[];
      setCount(0);
      hydrate("mapShare",{source:"tap",beats});
    }
  }
  async function analyze(file){
    if(!file) return;
    if(file.size>32000000){status("Choose a recording smaller than 32 MB.");return;}
    const token=generation.current;
    epoch.current++;
    let context;
    try {
      status("Finding beats on this device…");
      context=new (window.AudioContext||window.webkitAudioContext)();
      const buffer=await context.decodeAudioData(await file.arrayBuffer());
      if(token===generation.current) await hydrate("mapShare",measureRecording(buffer));
    } catch(err){if(token===generation.current)status(err.message);}
    finally {context?.close();}
  }
  return {id,map,note,tap,count,analyze,rate:accurate=>hydrate("mapRate",{accurate,revision:map?.revision})};
}

export function SongLibrary({library:l,select,live=false}){
  const [picks,setPicks]=useState([]);
  const [order,sort]=useState("created");
  const [queue,choose]=useState([]);
  const [open,show]=useState(false);
  const [,refresh]=useState(0);
  function edit(id,fields) {
    try {
      localStorage.setItem(historyKey,JSON.stringify(history().map(s=>s.videoId===id?{...s,...fields}:s)));
      refresh(n=>n+1);
    } catch { /* local storage is optional */ }
  }
  useEffect(()=>{
    if(!live) askCoach({action:"mapLibrary"}).then(data=>setPicks(data.songs||[])).catch(()=>{});
  },[live]);
  if(live && !l.id) return null;
  const songs=history();
  const entries=Array.from(new Map([...songs,...picks.map(p=>({...songs.find(s=>s.videoId===p.videoId),...p,created:p.created*1000}))].map(s=>[s.videoId,s])).values());
  const list=entries.filter(s=>!["verified","worship","favorite"].includes(order)||s[order]).sort((a,b)=>b[order]-a[order]);
  const m=l.map;
  return <div className={live?"song-tools live-tools":"song-tools"}>
    {live && <button onClick={()=>show(!open)}>{open?"Close":m?Math.round(m.bpm)+" BPM · Sync":"♫ Teach beat"}</button>}
    {(!live||open)&&<>
      {l.id && <>
        {m && <strong>{Math.round(m.bpm)} BPM · {m.confidence<80?"Needs review":m.verified?"Confirmed":"Early timing"} · {m.moves?"AI dance":"Built-in moves"}</strong>}
        <small role="status">{l.note}</small>
        <button onClick={l.tap}>♫ Tap beat · {l.count}/8</button>
        <small>Taps share timing with other players. Your screen delay stays local.</small>
        {m && <div className="bb-row"><button onClick={()=>l.rate(true)}>On beat</button><button onClick={()=>l.rate(false)}>Off beat</button></div>}
        {!live&&<details><summary>Learn from a matching audio file</summary>
          <small>Use an identical recording you have rights to analyze, including the same intro. Only timing and energy are shared.</small>
          <input aria-label="Matching recording" type="file" accept="audio/*" onChange={e=>{l.analyze(e.target.files[0]);e.target.value="";}}/>
        </details>}
      </>}
      {!live && <details><summary>Dance library · {entries.length}</summary>
        <small>Your saved songs and approved family picks. Song links stay out of public listings unless curated.</small>
        <select aria-label="Library order" value={order} onChange={e=>sort(e.target.value)}>
          <option value="favorite">My favorites</option><option value="worship">Worship favorites</option><option value="created">Recently added</option><option value="plays">Most played</option><option value="verified">Confirmed timing</option>
        </select>
        {!list.length && <small>Teach a song to see it here.</small>}
        {list.map(s=><div className="bb-row" key={s.videoId}>
          <button onClick={()=>select(s.videoId)}>{s.nickname||s.title||s.videoId} · {s.plays} plays {s.verified?"✓":""}</button>
          {songs.some(v=>v.videoId===s.videoId) && <>
            <input aria-label={"Nickname for "+s.videoId} placeholder="Name on this device" maxLength={48} value={s.nickname||""} onChange={e=>edit(s.videoId,{nickname:e.target.value})}/>
            <button aria-pressed={!!s.favorite} onClick={()=>edit(s.videoId,{favorite:!s.favorite})}>★ Favorite</button>
            <button aria-pressed={!!s.worship} onClick={()=>edit(s.videoId,{worship:!s.worship})}>Worship</button>
          </>}
          <button aria-pressed={queue.includes(s.videoId)} onClick={()=>choose(queue.includes(s.videoId)?queue.filter(v=>v!==s.videoId):[...queue,s.videoId])}>{queue.includes(s.videoId)?"Remove":"+ Queue"}</button>
        </div>)}
        {queue.length>1 && <button onClick={()=>select(queue[0],queue)}>Use playlist · {queue.length} songs</button>}
      </details>}
    </>}
  </div>;
}
