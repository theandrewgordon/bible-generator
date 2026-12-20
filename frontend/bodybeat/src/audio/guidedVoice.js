import { MOVE_CUES } from "../engine/guidedRoutine";
import { speakCoach } from "./voiceCoach";

const clips = new Map();
let loading;

export async function bodyBeatCsrf() {
  const response = await fetch("/labs/voice/session");
  if (!response.ok || !response.headers.get("Content-Type")?.includes("application/json")) {
    throw new Error("Sign in to Faith Sparks Labs and try again.");
  }
  const { csrf } = await response.json();
  return csrf;
}

export function preloadCoachCues() {
  if (loading) return loading;
  loading = bodyBeatCsrf().then(async (csrf) => {
    await Promise.allSettled([...Object.values(MOVE_CUES), ...["You've got it!", "One more time together!", "Here comes the chorus!"].map(text=>({text}))].map(async ({ text }) => {
      if (clips.has(text)) return;
      const response = await fetch("/labs/voice/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
        body: JSON.stringify({ game: "bodybeat", text })
      });
      if (response.ok && response.headers.get("Content-Type")?.includes("audio/mpeg")) {
        clips.set(text, new Audio(URL.createObjectURL(await response.blob())));
      }
    }));
  }).catch(() => {}).finally(() => { loading = null; });
  return loading;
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

const pending=new Set();
export async function loadHost(lines){
  const wanted=[...new Set(lines)].filter(line=>!clips.has(line)&&!pending.has(line));
  if(!wanted.length)return;
  wanted.forEach(line=>pending.add(line));
  try{
    const csrf=await bodyBeatCsrf();
    const queue=[...wanted];
    const fetchNext=async()=>{
      while(queue.length){
        const text=queue.shift();
        const response=await fetch("/labs/voice/tts",{
          method:"POST",headers:{"Content-Type":"application/json","X-CSRF-Token":csrf},
          body:JSON.stringify({game:"bodybeat",text})
        });
        if(!response.ok)return;
        if(response.headers.get("Content-Type")?.includes("audio/mpeg"))
          clips.set(text,new Audio(URL.createObjectURL(await response.blob())));
      }
    };
    await Promise.allSettled([fetchNext(),fetchNext()]);
  }catch{/* Browser speech stays available. */}
  finally{wanted.forEach(line=>pending.delete(line));}
}
let current=null;
export function stopCoachCue(){
  current?.pause();
  current=null;
  globalThis.speechSynthesis?.cancel();
}
