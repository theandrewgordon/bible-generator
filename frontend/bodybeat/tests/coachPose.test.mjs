import test from "node:test";
import assert from "node:assert/strict";
import {coachPose} from "../src/engine/canvasRenderer.js";

const targets=[{playerIdx:0,limbId:"left_foot",y:.8},{playerIdx:0,limbId:"right_hand",y:.3},
  {playerIdx:1,limbId:"left_hand",y:.35}];
const pose=(type,mode="full",beat=1,calm=false)=>coachPose(targets,{type},beat,mode,calm);
test("coach distinguishes feet-up and hands-up challenges",()=>{
  for(const p of [pose("GATE"),pose("LAVA","hands")]){
    assert.equal(p.cue,"HANDS UP");
    assert.ok(p.sides.every(s=>s.reach && !s.lift && s.footY===134));
  }
  for(const p of [pose("JUMP"),pose("LAVA")]){
    assert.ok(p.sides.every(s=>s.lift && s.footY<120));
  }
  assert.ok(pose("DUCK").head>pose("GATE").head);
  assert.ok(pose("DUCK").sides.every(s=>!s.reach && !s.lift));
});
test("coach follows player one and suppresses bounce in freeze and calm mode",()=>{
  const [left,right]=pose("").sides;
  assert.ok(left.lift && !left.reach && right.reach && !right.lift);
  assert.deepEqual(pose("FREEZE"),pose("FREEZE","full",0));
  assert.deepEqual(pose("JUMP","full",1,true),pose("JUMP","full",0,true));
});
