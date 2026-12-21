import { MOVE_CUES, moveForMode } from "../engine/guidedRoutine.js";
import { speakCoach } from "./voiceCoach.js";

const clips = new Map();
let loading;

export async function bodyBeatCsrf(signal) {
  const response = await fetch("/labs/voice/session",{signal});
  if (!response.ok || !response.headers.get("Content-Type")?.includes("application/json")) {
    throw new Error("Sign in to Faith Sparks Labs and try again.");
  }
  const { csrf } = await response.json();
  return csrf;
}

// Only send built-in phrases for the current round. Never send chart data.
export function preloadCoachCues(chart,settings,mapped=false) {
  const {voiceCoach,isRecording,remix,gameMode,practice,style,activeRoutine,duration,bpm}=settings;
  if(!voiceCoach || isRecording || remix?.flight || !chart)return;
  const lines=Object.values(chart).map(move=>MOVE_CUES[moveForMode(move,gameMode)]?.text);
  lines.push("You've got it!");
  if(!mapped && !practice && !activeRoutine && style==="dance"){
    const beats=duration*bpm/60;
    if(beats>44)lines.push("Here comes the chorus!");
    if(beats>140)lines.push("One more time together!");
  }
  return loadHost(lines);
}

export function playCoachCue(text) {
  stopCoachCue();
  const clip = clips.get(text);
  if (!clip) {
    speakCoach(text);
    return;
  }
  current=clip;
  clip.currentTime = 0;
  clip.play().catch(() => {if(current===clip)speakCoach(text);});
}

// Dance and adventure share a single queue, including in-flight phrases.
const pending=new Set();
let retryAfter=0;
export function loadHost(lines){
  if(globalThis.navigator?.onLine===false || Date.now()<retryAfter)return Promise.resolve();
  for(const text of lines){
    if(typeof text==="string" && text && !clips.has(text))pending.add(text);
  }
  if(!pending.size)return Promise.resolve();
  if(!loading)loading=drainCues();
  return loading;
}

async function drainCues(){
  try{
    const csrf=await bodyBeatCsrf(AbortSignal.timeout(5000));
    if(!csrf)throw new Error("Missing voice session");
    while(pending.size){
      const text=pending.values().next().value;
      const response=await fetch("/labs/voice/tts",{
        method:"POST",headers:{"Content-Type":"application/json","X-CSRF-Token":csrf},
        body:JSON.stringify({game:"bodybeat",text}),signal:AbortSignal.timeout(8000)
      });
      if(!response.ok || !response.headers.get("Content-Type")?.includes("audio/mpeg")){
        // Stop the entire batch on a parental restriction or exhausted budget.
        const seconds=Number(response.headers.get("Retry-After"));
        retryAfter=Date.now()+1000*Math.max(seconds||0,[401,403,429].includes(response.status)?300:30);
        break;
      }
      const blob=await response.blob();
      if(!blob.size)throw new Error("Empty voice clip");
      clips.set(text,new Audio(URL.createObjectURL(blob)));
      pending.delete(text);
    }
  }catch{
    // Browser speech stays available while the service recovers.
    retryAfter=Date.now()+30000;
  }finally{
    pending.clear();
    loading=null;
  }
}
// Let the active request finish and cache its result, but skip unused lines.
export function endCoachRound(){
  pending.clear();
  stopCoachCue();
}

let current=null;
export function stopCoachCue(){
  current?.pause();
  current=null;
  globalThis.speechSynthesis?.cancel();
}
