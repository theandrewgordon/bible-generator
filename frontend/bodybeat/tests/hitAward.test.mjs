import test from "node:test";
import assert from "node:assert/strict";
import {drawHitAward} from "../src/engine/canvasRenderer.js";

function render(hit,w,h,calm=false){
  const calls=[];
  const ctx=new Proxy({},{get:(o,k)=>o[k]??((...args)=>{
    for(const n of args)if(typeof n==="number")assert.ok(Number.isFinite(n));
    calls.push([k,...args]);
    return {addColorStop(){}};
  })});
  drawHitAward(ctx,hit,w,h,calm);
  assert.equal(calls.filter(([k])=>k==="save").length,calls.filter(([k])=>k==="restore").length);
  return calls;
}

test("hit awards keep the player's number and actual bonus total inside their lane",()=>{
  for(const [w,h] of [[360,640],[1280,720],[640,480]]){
    for(const player of [0,1])for(const x of [0,w/2,w])for(const alpha of [1,.9,.5,.1]){
      const award={player,split:true,perfect:true,points:200,double:true};
      const calls=render({x,y:0,alpha,award},w,h);
      const [,cx,cy]=calls.find(([k])=>k==="translate");
      const [,size]=calls.find(([k])=>k==="scale");
      assert.ok(cx-101*size>=player*w/2 && cx+101*size<=(player+1)*w/2);
      assert.ok(cy>=55*size);
      assert.deepEqual(calls.filter(([k])=>k==="fillText").map(c=>c[1]),["P"+(player+1)+" PERFECT!","×2 +200"]);
    }
  }
});
test("calm Great award holds position and shape while fading",()=>{
  const hit={x:500,y:340,alpha:1,award:{perfect:false,points:15}};
  const early=render(hit,1280,720,true);
  const late=render({...hit,alpha:.1},1280,720,true);
  assert.deepEqual(early,late);
  assert.deepEqual(early.filter(([k])=>k==="fillText").map(c=>c[1]),["GREAT!","+15"]);
});
