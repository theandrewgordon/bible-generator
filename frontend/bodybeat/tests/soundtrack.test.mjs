import {test} from "node:test";
import assert from "node:assert/strict";
import {drawTrack,SAMPLE_TRACKS} from "../src/constants/sampleTracks.js";
import {arrange} from "../src/audio/arrangement.js";
import {worlds} from "../src/engine/adventure.js";
test("shuffle exhausts every song and avoids repeats between cycles",()=>{
  let state={id:"joyful-praise"};
  for(let cycle=0;cycle<4;cycle++){
    const played=new Set();
    for(let i=0;i<SAMPLE_TRACKS.length;i++){
      const next=drawTrack(state.id,state.remaining,()=>.52);
      assert.notEqual(next.id,state.id);
      played.add(next.id);
      state=next;
    }
    assert.equal(played.size,10);
  }
});
test("all tracks have changing phrases, timed notes and a quieter recovery",()=>{
  assert.equal(new Set(worlds.map(w=>w.trackId)).size,6);
  for(const song of SAMPLE_TRACKS){
    const beats=Array.from({length:180},(_,i)=>arrange(song,i,180));
    const phrases=Array.from({length:10},(_,i)=>JSON.stringify(beats.slice(i*16,i*16+16)));
    assert.ok(new Set(phrases).size>=8);
    for(const n of beats.flat())assert.ok(n.at>=0 && n.at<1 && n.hz>0 && n.len>0);
    assert.ok(arrange(song,0,300,true).every(n=>["bass","chord"].includes(n.kind)));
  }
});

import {Recordings} from "../src/audio/recordings.js";
test("the recording starts on the gameplay clock, resumes and switches worlds without silence",()=>{
  const songs=new Recordings(),starts=[];
  const noop=()=>{};
  const ctx={
    createBufferSource:()=>({connect:noop,disconnect:noop,stop:noop,start:(...args)=>starts.push(args)}),
    createGain:()=>({connect:noop,gain:{setValueAtTime:noop,linearRampToValueAtTime:noop,setTargetAtTime:noop}})
  };
  const play=(id,beat,first=0,offset=0)=>songs.schedule(ctx,{},id,2,beat,300,first,offset,[]);
  songs.ready="Disco";
  assert.ok(play("Disco",0));
  assert.ok(play("Disco",1));
  assert.equal(play("Pinball",0),false);
  assert.equal(play("Pinball",1),false);
  songs.ready="Pinball";
  assert.ok(play("Pinball",4));
  songs.stop();
  assert.ok(play("Pinball",7,7,48));
  assert.deepEqual(starts,[[2,0],[2,2],[2,51.5]]);
});
