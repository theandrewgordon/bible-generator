import {test} from "node:test";
import assert from "node:assert/strict";
import {drawFeedback,drawTarget} from "../src/engine/canvasRenderer.js";
import {judge,reachTiming} from "../src/engine/movement.js";

const target=()=>({x:.5,y:.5,spawnTime:0,hitTime:2,window:.6,radius:35,color:"#ff2a85",limbId:"right_hand"});
test("dance rings mark the real hit window, including late hits and calm mode",()=>{
  for(const style of ["star","crystal","orb"])for(const calm of [true,false]){
    for(const [now,label] of [[1.3,null],[1.45,"GREAT!"],[2,"PERFECT!"],[2.5,"GREAT!"],[2.7,null]]){
      const t=target();
      assert.equal(reachTiming(t,now),label);
      const lines=[];
      const ctx=new Proxy({stroke(){lines.push(this.strokeStyle)}},{get:(obj,k)=>obj[k]??(()=>ctx)});
      drawTarget(ctx,t,200,200,now,style,calm);
      assert.equal(lines[1],label==="PERFECT!"?"#ffdf58":label?"#ffffff":t.color);
    }
  }
});

test("dance score badges stay on screen and inside the correct lane",()=>{
  for(const w of [320,640,1280,1920])for(const split of [true,false])for(const playerIdx of [0,1]){
    const h=w*9/16,lane=split?w/2:w,left=split?playerIdx*lane:0;
    for(const x of [0,w/2,w]){
      const ctx=new Proxy({measureText:()=>({width:500}),roundRect(a,b,width,height){
        assert.ok(a>left && a+width<left+lane && b>0 && b+height<h);
      }},{get:(obj,k)=>obj[k]??(()=>{})});
      drawFeedback(ctx,{playerIdx,x,y:-10,text:"P2 ★ ×2 PERFECT! +200",alpha:1,color:"#fff"},w,h,split);
    }
  }
});

test("repeated camera frames and long tracking gaps cannot score an early reach",()=>{
  const t=target(),inside={visible:true,x:250,y:250},outside={...inside,x:100};
  const hit=(limb,time,sample)=>judge(t,limb,time,500,500,sample);
  assert.equal(hit(outside,1.25,100),null);
  assert.equal(hit(inside,1.35,200),null);
  assert.equal(hit(inside,1.45,200),null);
  assert.equal(hit({...inside,x:NaN},1.5,350),null);
  assert.equal(hit(inside,1.6,450),null);
  assert.equal(hit(outside,1.7,550),null);
  assert.equal(hit(null,1.75,600),null);
  assert.equal(hit(inside,1.8,650),"PERFECT!");
});

test("both hands can score together in each lane without overlapping badges",()=>{
  const ctx=new Proxy({measureText:()=>({width:292})},{get:(obj,k)=>obj[k]??(()=>{})});
  for(const y of [0,240,720]){
    const placed=[];
    for(const playerIdx of [0,1])for(const offset of [-80,80]){
      const x=320+playerIdx*640+offset;
      drawFeedback(ctx,{playerIdx,x,y,alpha:1,text:"PERFECT! +25",color:"#fff"},1280,720,true,placed);
    }
    assert.equal(placed.length,4);
    for(const [i,a] of placed.entries())for(const b of placed.slice(i+1))
      assert.ok(Math.abs(a.x-b.x)>=a.width || Math.abs(a.y-b.y)>52);
  }
});
