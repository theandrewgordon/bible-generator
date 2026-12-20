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
    const player={smoothedLandmarks:{},poseGoal:{name,due:32,beat:64}};
    drawFlight(ctx,1280,720,31.7,{flightRoute:0,currentBeatNum:63,effectivePlayers:2,activePlayerIndices:[0,1],players:[player,player]},calm);
    assert.equal(depth,0);
  }
});
