import {test} from "node:test";
import assert from "node:assert/strict";

async function mockCoach(t,status=200){
  const calls=[],spoken=[];
  const globals={
    Audio:class{async play(){} pause(){}},
    window:{speechSynthesis:{cancel(){},speak(u){spoken.push(u.text)}}},
    SpeechSynthesisUtterance:class{constructor(text){this.text=text}},
    fetch:async(url,options)=>{
      calls.push({url,...options});
      if(url==="/labs/voice/session")return Response.json({csrf:"test"});
      return new Response("mock",{status,headers:{"Content-Type":"audio/mpeg"}});
    }
  };
  for(const [key,value] of Object.entries(globals)){
    const original=Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>original?Object.defineProperty(globalThis,key,original):delete globalThis[key]);
    Object.defineProperty(globalThis,key,{value,configurable:true});
  }
  const coach=await import("../src/audio/guidedVoice.js?case="+encodeURIComponent(t.name));
  return {coach,calls,spoken};
}

test("dance and adventure share requests and send only built-in cue text",async t=>{
  const {coach,calls}=await mockCoach(t);
  const chart={1:"reach_left",2:"reach_left",3:"step_right",4:"private data"};
  const settings={voiceCoach:true,gameMode:"hands",practice:true,style:"dance"};
  await Promise.all([coach.preloadCoachCues(chart,settings),coach.loadHost(["Reach left","Reach right"])]);
  await coach.preloadCoachCues(chart,settings);
  assert.equal(calls.length,4);
  assert.equal(calls[0].url,"/labs/voice/session");
  assert.deepEqual(calls.slice(1).map(c=>JSON.parse(c.body)),
    ["Reach left","Reach right","You've got it!"].map(text=>({game:"bodybeat",text})));
});

test("disabled, recording, adventure and offline rounds skip dance synthesis",async t=>{
  const {coach,calls,spoken}=await mockCoach(t);
  for(const override of [{voiceCoach:false},{isRecording:true},{remix:{flight:true}}])
    await coach.preloadCoachCues({1:"duck"},{voiceCoach:true,...override});
  Object.defineProperty(navigator,"onLine",{value:false,configurable:true});
  t.after(()=>delete navigator.onLine);
  await coach.loadHost(["Duck"]);
  coach.playCoachCue("Duck");
  assert.deepEqual(spoken,["Duck"]);
  assert.equal(calls.length,0);
});

for(const status of [403,429])test("voice batch stops on "+status+" and uses browser speech",async t=>{
  const {coach,calls,spoken}=await mockCoach(t,status);
  await coach.loadHost(["Duck","Freeze"]);
  await coach.loadHost(["Duck"]);
  coach.playCoachCue("Freeze");
  assert.equal(calls.length,2);
  assert.deepEqual(spoken,["Freeze"]);
});

test("leaving a round discards remaining requests",async t=>{
  const {coach,calls}=await mockCoach(t);
  const loading=coach.loadHost(["Reach left","Reach right"]);
  coach.endCoachRound();
  await loading;
  assert.equal(calls.length,1);
});
