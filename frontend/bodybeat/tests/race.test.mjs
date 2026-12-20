import test from "node:test";
import assert from "node:assert/strict";
import {saveFlags,unlocked,newRace,raceHit,advanceRace} from "../src/engine/race.js";
import {fire,weapon,fitHint} from "../src/engine/patrol.js";

test("flags persist across retries but cannot skip kingdoms",()=>{
  const rider={};
  saveFlags(rider,2,[10,10]);
  assert.equal(rider.flags,undefined);
  saveFlags(rider,0,[3,2]);
  assert.equal(unlocked(rider),0);
  saveFlags(rider,0,[0,3]);
  assert.equal(unlocked(rider),1);
  saveFlags(rider,1,[4,4]);
  assert.equal(unlocked(rider),1);
});
test("two purple gates open a temporary skyway",()=>{
  const r=newRace({});
  for(let i=0;i<450;i++)advanceRace(r,1/30,i<240?-1:1);
  assert.ok(r.secret>0);
  for(let i=0;i<250;i++)advanceRace(r,1/30,0);
  assert.equal(r.secret,0);
});
test("Lollipop attracts off-lane stars and Flame gains speed",()=>{
  const rides=[0,1,4].map(id=>newRace({},id));
  for(const r of rides){
    for(let i=0;i<4;i++)raceHit(r);
    for(let i=0;i<90;i++)advanceRace(r,1/30,1);
  }
  assert.deepEqual(rides.map(r=>r.loot),[0,1,0]);
  assert.ok(rides[2].travel>rides[0].travel);
});
test("held arms and gaps in camera input cannot repeat a blast",()=>{
  const point=x=>({visible:true,x,y:40});
  const l={l_shoulder:point(40),r_shoulder:point(60),nose:point(50)};
  const p={body:{span:.2,ry:.3},smoothedLandmarks:l,gun:weapon()};
  function frame(ms,d){
    l.left_hand=point(50-d);l.right_hand=point(50+d);
    return fire(p,100,100,ms);
  }
  for(const t of [0,60,120])assert.equal(frame(t,25),false);
  frame(180,3);frame(240,3);frame(300,25);
  assert.equal(frame(600,25),false);
  assert.equal(frame(660,25),true);
  assert.equal(frame(730,25),false);
  assert.equal(frame(800,25),false);
  assert.equal(p.gun.count,1);
  assert.match(fitHint([p],1,false),/feet/);
});
