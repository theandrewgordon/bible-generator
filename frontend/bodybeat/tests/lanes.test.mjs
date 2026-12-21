import test from "node:test";
import assert from "node:assert/strict";
import { drawLaneDivider } from "../src/engine/canvasRenderer.js";

function draw(w,h,pulse,still){
  const commands=[];
  const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{
    get:(obj,key)=>obj[key]??((...args)=>{
      for(const v of args)if(typeof v==="number")assert.ok(Number.isFinite(v));
      commands.push([key,...args]);
    })
  });
  drawLaneDivider(ctx,w,h,pulse,still);
  return commands;
}

test("two-player boundary and directional labels stay centered and in bounds",()=>{
  for(const [w,h] of [[360,640],[640,480],[1280,720],[1920,1080]]){
    const calls=draw(w,h,1,false);
    const [,x,y]=calls.find(([k])=>k==="translate");
    const [,scale]=calls.find(([k])=>k==="scale");
    assert.equal(x,w/2);
    assert.ok(x-141*scale>=0 && x+141*scale<=w);
    assert.ok(y+34*scale<h);
    assert.deepEqual(calls.filter(([k])=>k==="fillText"),[["fillText","P1",-60,0],["fillText","P2",60,0]]);
    assert.equal(calls.filter(([k])=>k==="save").length,calls.filter(([k])=>k==="restore").length);
  }
});
test("still divider ignores beats, live divider pulses",()=>{
  assert.deepEqual(draw(1280,720,1,true),draw(1280,720,0,true));
  assert.notDeepEqual(draw(1280,720,1,false),draw(1280,720,0,false));
});
