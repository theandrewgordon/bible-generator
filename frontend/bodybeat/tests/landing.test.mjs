import test from "node:test";
import assert from "node:assert/strict";
import {landingArt} from "../src/engine/landingArt.js";

function render(age,calm=false,airUntil=1){
  let depth=0;
  const points=[];
  const gradient=()=>({addColorStop(){}});
  const ctx=new Proxy({
    save(){depth++},restore(){depth--;assert.ok(depth>=0)},
    createLinearGradient:gradient,createRadialGradient:gradient
  },{get:(obj,k)=>obj[k]??((...args)=>points.push(...args))});
  landingArt(ctx,{landing:1,clock:1+age,airUntil},100,200,85,["#000000","#aaaaaa","#ffffff"],calm);
  assert.equal(depth,0);
  assert.ok(points.every(Number.isFinite));
  return points;
}
test("landing particles use race time, including when paused",()=>{
  assert.ok(render(0).length);
  assert.deepEqual(render(.21),render(.21));
  assert.notDeepEqual(render(.21),render(.4));
});
test("no splash before contact, after fade, during another leap or in calm mode",()=>{
  for(const points of [render(-.1),render(.57),render(.12,false,2),render(.18,true)])assert.equal(points.length,0);
});
