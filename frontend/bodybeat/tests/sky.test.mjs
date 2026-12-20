import {test} from "node:test";
import assert from "node:assert/strict";
import {flightChart,flightMove,cleared,obstacles,routes,drawFlight} from "../src/engine/sky.js";

test("three courses keep four rescues and the same opening",()=>{
  const charts=routes.map((_,i)=>flightChart(false,i));
  assert.equal(new Set(charts.map(c=>JSON.stringify(c))).size,3);
  for(const chart of charts){
    assert.equal(Object.keys(chart).length,19);
    assert.equal(chart[4],"bank_left");
    assert.equal(Object.keys(chart).filter(b=>b>=64).length,4);
    for(const m of Object.values(chart)){
      assert.ok(obstacles[m]);
      assert.ok(["steer_left","steer_right","boost","wings"].includes(flightMove(m,true)));
    }
  }
  assert.deepEqual(flightChart(true,0),flightChart(true,2));
});
test("calibration and visibility constrain steering, ducking and flying",()=>{
  const nose={x:500,y:140,visible:true},left_hand={x:300,y:160,visible:true},right_hand={x:700,y:160,visible:true};
  const p={body:{x:.5,y:.5,span:.2,ry:.4,nose:.28},smoothedLandmarks:{nose,left_hand,right_hand}};
  const hit=m=>cleared(m,p,1000,500);
  assert.ok(!hit("bank_left")&&!hit("tunnel"));
  nose.x=415;assert.ok(hit("bank_left")&&!hit("bank_right"));
  nose.x=590;assert.ok(hit("bank_right"));
  nose.y=200;assert.ok(hit("tunnel"));
  nose.visible=false;assert.ok(!hit("tunnel")&&!hit("bank_right"));
  for(const m of ["boost","wings","steer_left","steer_right"])assert.ok(hit(m));
  right_hand.visible=false;assert.ok(!hit("boost")&&!hit("wings"));
});
test("every obstacle renders in both lanes including calm mode and finale",()=>{
  let depth=0;
  const ctx=new Proxy({save(){depth++},restore(){depth--},createLinearGradient(){return {addColorStop(){}}}},
    {get:(obj,k)=>obj[k]??((...args)=>assert.ok(args.every(Number.isFinite)))});
  for(const name of Object.keys(obstacles))for(const calm of [true,false]){
    const player={encounters:[{name,due:32,beat:64,world:5}]};
    for(const side of [true,false])drawFlight(ctx,1280,720,31.7,{world:5,flightRoute:0,currentBeatNum:63,effectivePlayers:2,activePlayerIndices:[0,1],players:[player,player]},calm,null,side);
    assert.equal(depth,0);
  }
});

import {beginEncounter,landMove,shiftEncounters,encounterAt} from "../src/engine/encounter.js";
import {obstacleArt,herdLanes} from "../src/engine/scenery.js";
import {mounts,stable} from "../src/storage/stable.js";
import {award,loadFamily,saveFamily} from "../src/storage/family.js";

test("a scored rainbow survives the next prompt through landing and pause",()=>{
  for(const time of [1.85,2,2.42]){
    const p={poseGoal:{name:"leap",beat:8,due:2}};
    beginEncounter(p,5);
    const rainbow=p.encounters[0];
    assert.equal(obstacleArt(5,rainbow,"jump"),9);
    assert.equal(encounterAt(rainbow,2.52).lift,0);
    landMove(p,p.poseGoal,time);
    p.poseGoal={name:"bank_left",beat:12,due:4};
    beginEncounter(p,5);
    shiftEncounters(p,3);
    const apex=encounterAt(p.encounters[0],time+3.52);
    assert.ok(apex.visible&&apex.lift>.3&&Math.abs(apex.x-.29)<.001);
    assert.ok(encounterAt(rainbow,time+4.04).lift<.001);
    assert.equal(encounterAt(rainbow,time+4.2).visible,false);
  }
});
test("herd leaves exactly the signaled lane open including seated play",()=>{
  for(const move of ["bank_left","steer_left"])assert.deepEqual(herdLanes(move),[0,1]);
  for(const move of ["bank_right","steer_right"])assert.deepEqual(herdLanes(move),[-1,0]);
});
test("two riders bank stars together, retain unlocks and save their mount",()=>{
  const previous=globalThis.localStorage;
  let saved;
  globalThis.localStorage={setItem:(_,v)=>saved=v,getItem:()=>saved};
  try{
    let f=loadFamily();
    const results=[4,6].map(rideStars=>({score:100,rideStars}));
    for(const [i,name] of ["Lollipop","Snowflake","Midnight","Flame"].entries()){
      assert.equal(stable(f).next.name,name);
      assert.equal(stable({...f,mount:name}).chosen,0);
      f=award(f,results,{remix:{index:8}});
      saveFamily({...f,mount:name});
      f=loadFamily();
      assert.equal(stable(f).stars,10*(i+1));
      assert.equal(mounts[stable(f).chosen].name,name);
    }
    assert.equal(stable(f).next,undefined);
    assert.equal(stable({...f,mount:"Snowflake"}).chosen,2);
  }finally{globalThis.localStorage=previous;}
});
