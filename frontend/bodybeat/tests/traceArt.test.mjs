import test from "node:test";
import assert from "node:assert/strict";
import {drawTracePath} from "../src/engine/canvasRenderer.js";

test("trace spark and hand stay on timed checkpoints, including the halo seam",()=>{
  for(const points of [
    [[.2,.6],[.3,.3],[.5,.2],[.7,.3],[.8,.6]],
    [[.5,.2],[.8,.35],[.5,.5],[.2,.35],[.5,.2]],
    [[.2,.2],[.7,.35],[.2,.45],[.7,.6]]
  ]){
    const tr={points:points.map(([x,y])=>({x,y})),limbId:"left_hand",label:"L HAND",
      spawnTime:0,endTime:points.length-1,color:"#00f0ff"};
    for(let i=0;i<points.length;i++){
      tr.completedIdx=Math.max(0,i-1);
      const calls=[];
      const ctx=new Proxy({measureText:()=>({width:150})},{get:(obj,key)=>obj[key]??((...args)=>{
        for(const n of args)if(typeof n==="number")assert.ok(Number.isFinite(n));
        calls.push([key,...args]);
        return {addColorStop(){}};
      })});
      drawTracePath(ctx,tr,1000,600,i,true);
      const moves=calls.filter(([k])=>k==="translate");
      const xy=([x,y])=>["translate",x*1000,y*600];
      assert.deepEqual(moves[0],xy(points[i]));
      assert.deepEqual(moves.at(-2),xy(points[tr.completedIdx+1]));
      assert.equal(calls.filter(([k])=>k==="save").length,calls.filter(([k])=>k==="restore").length);
    }
  }
});
