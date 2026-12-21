import test from "node:test";
import assert from "node:assert/strict";
import {drawLaserLine} from "../src/engine/canvasRenderer.js";
import {THEMES} from "../src/constants/themes.js";

function render(theme,width,time,calm,hit=false) {
  const calls=[];
  let depth=0;
  const gradient=(...args)=>({args,stops:[],addColorStop(...s){this.stops.push(s)}});
  const ctx=new Proxy({
    createLinearGradient:gradient,createRadialGradient:gradient,
    measureText:text=>({width:text.length*14}),
    save(){depth++;calls.push(["save"])},
    restore(){assert.ok(depth>0);depth--;calls.push(["restore"])},
  },{
    get:(obj,key)=>obj[key]??((...args)=>calls.push([key,...args])),
    set:(obj,key,value)=>{calls.push([key,value]);obj[key]=value;return true}
  });
  drawLaserLine(ctx,width,110,hit,theme,time,calm);
  assert.equal(depth,0);
  return JSON.parse(JSON.stringify(calls));
}

for(const theme of Object.values(THEMES)) {
  test(theme.id+" beam stays on the duck threshold in each lane",()=>{
    for(const width of [160,375,640,1920]){
      const still=render(theme,width,0,true);
      assert.deepEqual(still,render(theme,width,1,true));
      assert.notDeepEqual(still,render(theme,width,1,false));
      for(const hit of [true,false]){
        const calls=render(theme,width,1,false,hit);
        assert.deepEqual(calls[1],["translate",0,110]);
        const scale=calls[2][1];
        const rect=calls.find(([op])=>op==="rect");
        assert.ok(Math.abs(rect[3]*scale-width)<.001);
        assert.ok(calls.some(([op])=>op==="clip"));
        const core=calls.filter(([op])=>op==="fillRect")[4];
        assert.equal(core[2]+core[4]/2,0);
        assert.ok(calls.find(([op])=>op==="fillText")[4]>0);
      }
    }
  });
}
