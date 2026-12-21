import test from "node:test";
import assert from "node:assert/strict";
import {drawLavaWave} from "../src/engine/canvasRenderer.js";
import {THEMES} from "../src/constants/themes.js";

test("lava stays aligned with scoring and respects calm mode",t=>{
  const commands=[];
  const ctx=new Proxy({
    measureText:()=>({width:600}),
    createLinearGradient:()=>({addColorStop(){}})
  },{get:(obj,key)=>obj[key]??((...args)=>{
    for(const n of args)if(typeof n==="number")assert.ok(Number.isFinite(n));
    commands.push([key,...args]);
  })});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  t.after(()=>delete globalThis.document);
  for(const [w,h] of [[375,667],[960,540],[1920,1080]]){
    function frame(time,calm,level=1){
      commands.length=0;
      const y=drawLavaWave(ctx,w,h,level,"hands",THEMES.volcano,time,calm);
      assert.equal(y,h-h*.24*level);
      return commands.slice();
    }
    frame(0,false,.1);
    assert.deepEqual(frame(1,true),frame(2,true));
    assert.notDeepEqual(frame(1,false),frame(2,false));
  }
});
