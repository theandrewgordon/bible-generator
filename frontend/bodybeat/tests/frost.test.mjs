import test from "node:test";
import assert from "node:assert/strict";
import {drawMirroredVideo} from "../src/engine/canvasRenderer.js";

test("Freeze caches ice by camera size and respects calm mode",t=>{
  let created=0;
  const calls=[];
  const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{
    get:(o,k)=>o[k]??((...args)=>{
      for(const v of args)if(typeof v==="number")assert.ok(Number.isFinite(v));
      calls.push([k,...args]);
    })
  });
  globalThis.document={createElement:()=>{created++;return {getContext:()=>ctx}}};
  t.after(()=>delete globalThis.document);
  function render(time,calm,frozen=true,w=1280,h=720){
    calls.length=0;
    drawMirroredVideo(ctx,"video",w,h,0,{tintRgba:"10,10,10"},frozen,time,calm);
    assert.equal(calls.filter(([k])=>k==="save").length,calls.filter(([k])=>k==="restore").length);
    assert.equal(calls.filter(([k])=>k==="drawImage").length,frozen?2:1);
    return calls.slice();
  }
  render(0,false,false);
  assert.equal(created,0);
  render(0,true);
  assert.deepEqual(render(1,true),render(2,true));
  assert.notDeepEqual(render(1,false),render(2,false));
  assert.equal(created,1);
  render(3,true,true,360,640);
  assert.equal(created,2);
});
