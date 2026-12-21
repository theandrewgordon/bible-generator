import test from "node:test";
import assert from "node:assert/strict";
import {limbCursor} from "../src/engine/canvasRenderer.js";

test("comet trails respond to motion and stop at tracking gaps",()=>{
  function render(xs,calm=false){
    const lines=[];
    const ctx=new Proxy({},{get:(obj,k)=>obj[k]??((...args)=>{
      if(k==="quadraticCurveTo")lines.push(args);
      return {addColorStop(){}};
    })});
    const trail=xs.map(x=>({x,y:20}));
    limbCursor(ctx,{...trail.at(-1),color:"#00f0ff"},"left_hand",trail,20,false,calm);
    return lines;
  }
  assert.ok(render([1,30,60]).length);
  assert.deepEqual(render([1,30,60],true),[]);
  assert.deepEqual(render([1,2,1]),[]);
  assert.deepEqual(render([1,30,300]),[]);
  assert.deepEqual(render([1,30,300,325]),render([300,325]));
});
