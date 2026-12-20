import {test} from "node:test";
import assert from "node:assert/strict";
import {worlds,adventureChart,stage,hostLine,marathonIndex} from "../src/engine/adventure.js";
import {obstacles,flightMove} from "../src/engine/sky.js";

test("every route has accessible alternatives and four prizes",()=>{
  for(const [i] of worlds.entries()){
    for(const route of [0,1,2]){
      const mix={route,index:i+3};
      const chart=adventureChart(mix,false);
      assert.equal(Object.keys(chart).length,19);
      assert.equal(Object.keys(chart).filter(t=>stage(mix,+t).final).length,4);
      for(const m of Object.values(chart)){
        assert.ok(obstacles[m]);
        assert.ok(obstacles[flightMove(m,true)]);
      }
      assert.deepEqual(adventureChart(mix,true),adventureChart({...mix,route:0},true));
    }
  }
});
test("a full marathon gives 180 seconds of breaks and 24 chances to score gold",()=>{
  const mix={route:0,index:marathonIndex,marathon:true};
  const chart=adventureChart(mix,false);
  let rest=0,gold=0;
  for(let b=0;b<1800;b++){
    const s=stage(mix,b);
    if(s.rest){rest++;assert.equal(chart[b],undefined);}
    if(s.final && chart[b])gold++;
    if(b%300===0)assert.equal(hostLine(mix,b),worlds[b/300].intro);
  }
  assert.equal(rest,360);
  assert.equal(gold,24);
});

import {nextCourse,moveHelp} from "../src/engine/adventure.js";
test("next visits all seven short adventures and never starts a marathon",()=>{
  let id=3;
  const seen=[];
  for(let i=0;i<7;i++){
    const next=nextCourse(id);
    seen.push(next.name);
    id=next.id;
  }
  assert.deepEqual(seen,[...worlds.slice(1).map(w=>w.name),"Space Patrol","Sky Rescue"]);
  assert.equal(id,3);
  assert.equal(nextCourse(marathonIndex).id,3);
});
test("jump help reflects what the camera sees",()=>{
  const p={poseGoal:{name:"leap"},feet:true};
  assert.equal(moveHelp(p),"");
  p.feet=false;
  assert.match(moveHelp(p),/Lift/);
  p.jumpHeld=true;
  assert.match(moveHelp(p),/Lower/);
  p.poseGoal=null;
  assert.equal(moveHelp(p),"");
});
