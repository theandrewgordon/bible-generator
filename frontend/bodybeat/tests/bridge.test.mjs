import test from "node:test";
import assert from "node:assert/strict";
import {bridge,safeLane,rainbowJump} from "../src/engine/kingdomArt.js";
import {roadPoint} from "../src/engine/scenery.js";

test("glass reflections extend below the horizon and calm mode freezes the facets",()=>{
  function render(travel,calm){
    const race={level:0,lane:0,travel},points=[],stack=[];
    const project=z=>roadPoint(800,450,race,z,0,0,calm);
    let y=0,scale=1,clipped=false,reflected=false;
    const c={
      save(){stack.push([y,scale,clipped])},
      restore(){[y,scale,clipped]=stack.pop()},
      translate(_,dy){y+=dy*scale},scale(_,sy){scale*=sy},
      clip(){clipped=true},
      drawImage(...args){
        assert.ok(clipped);
        assert.equal(scale,-1);
        assert.ok(y>project(0).y);
        assert.ok(Math.abs(y+scale*args.at(-1)-project(0).y)<1e-6);
        reflected=true;
      },
      createLinearGradient:()=>({addColorStop(){}}),
      createRadialGradient:()=>({addColorStop(){}}),
      beginPath(){},moveTo(){},closePath(){},fill(){},fillRect(){},
      lineTo(x,y){if(clipped)points.push(x,y)}
    };
    bridge(c,800,450,race,project,calm,false,{naturalWidth:1600,naturalHeight:900});
    assert.ok(reflected && points.length && points.every(Number.isFinite));
    assert.equal(stack.length,0);
    return points;
  }
  assert.deepEqual(render(0,true),render(7,true));
  assert.notDeepEqual(render(0,false),render(7,false));
});

test("safe arrows stay in the open lane and clear as the herd passes",()=>{
  for(const [w,h] of [[195,422],[800,450],[1920,540]])for(const lane of [-1,1]){
    const race={lane:0,travel:2,camera:0};
    const project=(z,k)=>roadPoint(w,h,race,z,k,0,false);
    let depth=0;
    const grad=()=>({addColorStop(){}});
    const tips=[];
    const c={save(){depth++},restore(){depth--},createLinearGradient:grad,createRadialGradient:grad,
      beginPath(){},closePath(){},fillRect(){},moveTo(x,y){this.start=[x,y]},
      lineTo(x,y){assert.ok(Number.isFinite(x+y))},
      fill(){if(this.fillStyle==="#151347")tips.push(this.start)}};
    let previous=3;
    for(const z of [.15,.5,.85,.98,1,1.2]){
      tips.length=0;
      safeLane(c,project,z,lane,0);
      assert.equal(depth,0);
      assert.equal(tips.length>0,z<1);
      assert.ok(tips.length/2<=previous);
      previous=tips.length/2;
      for(const [x,y] of tips){
        assert.ok(y>=project(z,lane).y&&y<=project(1,lane).y);
        assert.ok((x-w/2)*lane>0);
      }
    }
  }
});

test("rainbow renders seven bands and releases sparkles only during a successful jump",()=>{
  function render(progress){
    const fills=[],gradient=()=>({addColorStop(){}});
    let depth=0;
    const c=new Proxy({
      createLinearGradient:gradient,createRadialGradient:gradient,
      save(){depth++},restore(){depth--},fill(){fills.push(this.fillStyle)}
    },{get:(obj,k)=>obj[k]??((...args)=>assert.ok(args.every(Number.isFinite)))});
    rainbowJump(c,90,205,74,0,progress);
    assert.equal(depth,0);
    for(const color of ["#ff265f","#ff8128","#ffe82d","#39ed98","#1cceff","#4254ff","#ae3cff"])
      assert.ok(fills.includes(color));
    return fills.length;
  }
  assert.ok(render(.48)>render(0));
  assert.equal(render(1),render(0));
});
