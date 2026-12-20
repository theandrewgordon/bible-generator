import {analyzeLocalAudioBuffer} from "./BeatSyncEngine.js";

export function timeFor(map, index) {
  const beats=map.beats;
  if(index<0) return map.firstBeatSeconds+index*60/map.bpm;
  if(index<beats.length) return beats[index]/1000;
  return beats.at(-1)/1000+(index-beats.length+1)*60/map.bpm;
}
export function beatAt(map, seconds) {
  const values=map.beats;
  const ms=seconds*1000;
  if(ms>=values.at(-1)) return values.length-1+Math.floor((ms-values.at(-1))*map.bpm/60000);
  let lo=0, hi=values.length;
  while(lo<hi) {
    const mid=(lo+hi)>>1;
    if(values[mid]<=ms) lo=mid+1;
    else hi=mid;
  }
  return lo-1;
}

export function choreography(map, opts) {
  if(!map || map.confidence<80 || opts.activeRoutine || opts.isRecording) return null;
  const chart={};
  const pattern=map.moves?.length ? map.moves : ["reach_left","reach_right","reach_up","freeze"];
  const stride=opts.difficulty==="easy" || opts.gentle ? 8 : 4;
  let next=8;
  for(let beat=8;beat<3200;beat+=stride) {
    if(beat<next) continue;
    const phrase=Math.floor(beat/8);
    const part=map.sections?.[phrase];
    const index=Math.floor((beat-8)/stride);
    let move=pattern[(part==="chorus"?Math.floor((beat%32)/stride):index)%pattern.length];
    if(part==="bridge" && beat%16===0) move="freeze";
    if(part==="finale") move="reach_up";
    if(opts.style==="praise" && (beat%16===0 || move==="duck")) move="reach_up";
    if(opts.style==="lava" && beat%24===0) move="lava";
    if(opts.style==="match" && beat%16===0) move=beat%32?"step_left":"step_right";
    if(opts.style==="freeze") {
      if(beat%24!==16) continue;
      move="freeze";
    }
    if(opts.team==="together" && opts.numPlayers===2 && beat%32===0) move="gate";
    if(opts.gameMode==="seated" && ["duck","lava"].includes(move)) move="reach_up";
    chart[beat]=move;
    next=beat+(["duck","freeze","gate","lava"].includes(move)||map.energy?.[phrase]<35?8:stride);
  }
  return chart;
}

// Analyze a separately provided matching recording. No bytes leave the browser.
export function measureRecording(buffer) {
  if(buffer.duration<10 || buffer.duration>900) throw Error("Choose a matching recording between 10 seconds and 15 minutes.");
  const {bpm,firstBeatSeconds,phraseIntensity}=analyzeLocalAudioBuffer(buffer);
  const channel=buffer.getChannelData(0), rate=buffer.sampleRate;
  const hop=Math.round(rate*.01);
  const flux=[];
  let last=0;
  for(let i=0;i+hop<=channel.length;i+=hop) {
    let sum=0;
    for(let j=i;j<i+hop;j+=4) sum+=Math.abs(channel[j]);
    flux.push(Math.max(0,sum-last));
    last=sum;
  }
  let interval=60/bpm, predicted=firstBeatSeconds, evidence=0;
  const beats=[];
  while(predicted<buffer.duration && beats.length<2000) {
    let peak=0,shift=0;
    for(let i=-7;i<=7;i++) {
      const score=(flux[Math.round(predicted*100)+i]||0)*(1-Math.abs(i)*.08);
      if(score>peak){peak=score;shift=i*.01;}
    }
    if(peak>hop*.001) evidence++;
    else shift=0;
    const aligned=Math.max(0,predicted+shift*.55);
    beats.push(Math.round(aligned*1000));
    interval=Math.max(.302,Math.min(1.08,interval+shift*.09));
    predicted=aligned+interval;
  }
  if(evidence<beats.length*.4) throw Error("I couldn't find a steady beat. Try tapping along.");
  const energy=Array.from({length:Math.ceil(beats.length/8)},(_,i)=>
    Math.round(100*phraseIntensity[Math.floor(i*phraseIntensity.length/Math.ceil(beats.length/8))]));
  return {source:"file",beats,energy};
}
