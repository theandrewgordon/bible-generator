import test from "node:test";
import assert from "node:assert/strict";
import {drawTarget} from "../src/engine/canvasRenderer.js";
import {ALL_LIMBS} from "../src/constants/gameConfig.js";

test("theme frames keep each limb color, side and approach radius",()=>{
  for(const style of ["star","orb","crystal"])for(const limb of ALL_LIMBS){
    for(const calm of [true,false])for(const progress of [0,.77,.78,1]){
      const calls=[];
      const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{
        get:(obj,key)=>obj[key]??((...args)=>{
          for(const n of args)if(typeof n==="number")assert.ok(Number.isFinite(n));
          calls.push([key,...args]);
        }),
        set:(obj,key,value)=>{calls.push([key,value]);obj[key]=value;return true}
      });
      const radius=42;
      const target=Object.freeze({radius,limbId:limb.id,color:limb.color,spawnTime:0,hitTime:1});
      drawTarget(ctx,target,320,200,progress,style,calm);
      const ring=calls.find(([k])=>k==="arc");
      assert.equal(ring[3],radius+(1-progress)*radius*1.34);
      assert.equal(calls.filter(([k])=>k==="strokeStyle")[1][1],progress>=.78?"#ffffff":limb.color);
      assert.ok(calls.some(([k,v])=>k==="fillStyle" && v===limb.color));
      assert.equal(calls.find(([k])=>k==="fillText")[1],limb.id.startsWith("left")?"L":"R");
      assert.equal(calls.filter(([k])=>k==="save").length,calls.filter(([k])=>k==="restore").length);
    }
  }
});
