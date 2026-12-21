import {test} from "node:test";
import assert from "node:assert/strict";
import {pose} from "./testPose.js";
import {menuPrompt,holdMenu,readMenu} from "../src/engine/motionMenu.js";
import {dailyDance} from "../src/engine/dailyDance.js";
import {draftToRoutine,moveForMode} from "../src/engine/guidedRoutine.js";

test("one hand explains join, a pair gets release guidance instead of another join",()=>{
  const people=[{cx:.25,lm:pose(.25,.08)}];
  const read=()=>readMenu({people,w:1280,h:720},[],0);
  people[0].lm[16].y=.65;
  assert.deepEqual(menuPrompt(read(),true),["pick","Raise your other hand too"]);
  people[0].lm=pose(.25,.08);
  people.push({cx:.75,lm:pose(.75,.08)});
  const state={};
  for(let t=0;t<1100;t+=100)
    assert.deepEqual(menuPrompt(holdMenu(state,read(),t,true),true),["pick","Two players! Hold still"]);
  assert.deepEqual(menuPrompt(holdMenu(state,read(),1100,true),false),["down","Lower both hands"]);
});

test("clipped wrist after join gives a framing cue, never a selection",()=>{
  const lm=pose(),frame={people:[{cx:.5,lm}],w:1280,h:720};
  const anchors=readMenu(frame,[],0).bodies;
  lm[15].y=-.05;
  const input=readMenu(frame,anchors,0);
  assert.equal(input.move,"missing");
  assert.deepEqual(menuPrompt(input,false),[null,"Step back a little"]);
  for(const move of ["left","right","back","pick"])
    assert.equal(menuPrompt({move},false)[0],move);
});

test("one theme-only request produces 13 balanced cues and a complete finale",async()=>{
  const calls=[];
  const {routine}=await dailyDance(async data=>{
    calls.push(data);
    return {routine:{name:"Moonwalk",gameMode:"seated",numPlayers:2,relay:true,
      moves:["reach_right","bolt_right","duck","duck","heart","star"]}};
  });
  assert.equal(calls.length,1);
  assert.deepEqual(Object.keys(calls[0]),["action","description"]);
  assert.equal(calls[0].action,"routine");
  assert.match(calls[0].description,/standing/);
  assert.ok(calls[0].description.length<=280);
  assert.equal(routine.gameMode,"auto");
  assert.equal(routine.numPlayers,1);
  assert.equal(routine.relay,undefined);
  const {guidedMoves}=draftToRoutine(routine,"daily");
  const moves=Object.values(guidedMoves);
  assert.equal(moves.length,13);
  assert.deepEqual(moves.slice(0,4),["reach_right","reach_left","bolt_right","bolt_left"]);
  assert.deepEqual(moves.slice(2,6),moves.slice(8,12));
  assert.equal(moves.filter(m=>m==="duck").length,1);
  assert.ok(!moves.map(m=>moveForMode(m,"hands")).includes("duck"));
  assert.equal(guidedMoves[104],"star");
});

test("no calls beyond the first on budget denial or malformed output",async()=>{
  for(const data of [null,{}, {routine:{name:"Bad",moves:["reach_left","jump","duck","star"]}}]){
    let calls=0;
    await assert.rejects(dailyDance(async()=>{calls++;if(!data)throw Error("restricted");return data;}));
    assert.equal(calls,1);
  }
});
