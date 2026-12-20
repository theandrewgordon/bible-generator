import {test} from "node:test";
import assert from "node:assert/strict";
import {remixChart,matchesPose,builtIn,mixes} from "../src/engine/remix.js";
import {award,loadFamily} from "../src/storage/family.js";

test("each mix returns to its signature four moves, with optional predictable middle",()=>{
  mixes.forEach((_,i)=>{
    const chart=remixChart(builtIn,i);
    for(let j=0;j<4;j++){
      assert.equal(chart[16+j*4],chart[64+j*4]);
      assert.equal(chart[16+j*4],chart[60-j*4]);
      assert.equal(chart[16+j*4],remixChart(builtIn,i,true)[32+j*4]);
    }
    assert.equal(Object.keys(chart).length,19);
  });
});
test("poses require both hands visible and respect direction",()=>{
  const left_hand={visible:true,x:300,y:100};
  const right_hand={visible:true,x:700,y:390};
  const p={body:{x:.5,y:.5,ry:.35,span:.2},smoothedLandmarks:{left_hand,right_hand}};
  assert.ok(matchesPose("bolt_left",p,1000,500));
  assert.ok(!matchesPose("bolt_right",p,1000,500));
  left_hand.y=right_hand.y=250;
  assert.ok(matchesPose("star",p,1000,500));
  left_hand.x=right_hand.x=500;
  assert.ok(matchesPose("heart",p,1000,500));
  right_hand.visible=false;
  assert.ok(!matchesPose("heart",p,1000,500));
});
test("crowns and remix high scores stay with that dancer",()=>{
  const won=award(loadFamily(),[{score:500,gold:4}],{remix:{index:2}});
  const replay=award(won,[{score:350,gold:0}],{remix:{index:2}});
  assert.equal(replay.players[0].remixBest[2],500);
  assert.equal(replay.players[0].remixCrown,true);
  assert.equal(replay.players[1].remixBest,undefined);
});
