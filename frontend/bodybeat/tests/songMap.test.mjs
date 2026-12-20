import {test} from "node:test";
import assert from "node:assert/strict";
import {beatAt,timeFor,measureRecording,choreography} from "../src/audio/songMap.js";
import {saveYouTubeBeatmap,loadSavedYouTubeBeatmap} from "../src/audio/BeatSyncEngine.js";
import {resolveTrackRhythm} from "../src/audio/syncState.js";
const map={beats:[120,620,1100,1610,2140],bpm:120,firstBeatSeconds:.12,
  revision:1,confidence:92,version:1,moves:["reach_up","reach_left","duck","freeze"]};

test("variable timestamps survive seeking and extrapolate after the last anchor",()=>{
  for(const i of [0,1,2,3,4,7,200]){
    assert.equal(beatAt(map,timeFor(map,i)+.0001),i);
    assert.equal(beatAt(map,timeFor(map,i)-.001),i-1);
  }
  assert.equal(timeFor(map,3),1.61);
});
test("saved rhythm is read without an explicit storage argument",()=>{
  const data=new Map();
  globalThis.localStorage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)};
  saveYouTubeBeatmap("a1234567890",map);
  assert.equal(resolveTrackRhythm("a1234567890").rhythmTier,"matched");
  assert.equal(resolveTrackRhythm("b1234567890").rhythmTier,"free");
  assert.deepEqual(loadSavedYouTubeBeatmap("a1234567890").shared,map);
  delete globalThis.localStorage;
});
test("the same map supplies accessible variants and preserves manual routines",()=>{
  assert.equal(choreography(map,{isRecording:true}),null);
  assert.equal(choreography({...map,confidence:55},{}),null);
  assert.equal(choreography(map,{})[8],"reach_up");
  assert.equal(choreography(map,{difficulty:"easy"})[12],undefined);
  assert.ok(!Object.values(choreography(map,{gameMode:"seated"})).includes("duck"));
  assert.equal(choreography(map,{style:"praise"})[16],"reach_up");
  assert.equal(choreography(map,{team:"together",numPlayers:2})[32],"gate");
  assert.deepEqual([...new Set(Object.values(choreography(map,{style:"freeze"})))],["freeze"]);
});
test("a generated click track yields beat anchors while silence is rejected",()=>{
  const samples=new Float32Array(240000);
  const audio={sampleRate:8000,duration:30,getChannelData:()=>samples};
  assert.throws(()=>measureRecording(audio));
  for(let i=800;i<samples.length;i+=4000) samples.fill(.7,i,i+120);
  const result=measureRecording(audio);
  assert.ok(Math.abs(result.beats.length-60)<=1);
  assert.ok(Math.abs(result.beats.at(-1)-29600)<70);
  assert.equal(result.energy.length,Math.ceil(result.beats.length/8));
});
