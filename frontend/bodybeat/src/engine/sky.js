import {drawSet,trail,star,unicorn} from "./stageArt.js";
import {scenery,token} from "./scenery.js";
// The course uses the same beat clock and calibration as dance rounds.
export const obstacles={
  reins:{icon:"♢",text:"Hold the reins",demo:"heart"},
  leap:{icon:"↑",text:"Hands up to jump",demo:"reach_up"},
  pumpA:{icon:"↖",text:"Pump left",demo:"bolt_left"},
  pumpB:{icon:"↗",text:"Pump right",demo:"bolt_right"},
  climbA:{icon:"↖",text:"Climb left",demo:"bolt_left"},
  climbB:{icon:"↗",text:"Climb right",demo:"bolt_right"},
  row:{icon:"↔",text:"Row wide",demo:"star"},
  pull:{icon:"→←",text:"Pull in",demo:"heart"},
  dig:{icon:"↓",text:"Dig low",demo:"dig"},
  steer_left:{icon:"←",text:"Reach left",demo:"reach_left"},
  steer_right:{icon:"→",text:"Reach right",demo:"reach_right"},
  bank_left:{icon:"←",text:"Lean left",demo:"reach_left"},
  bank_right:{icon:"→",text:"Lean right",demo:"reach_right"},
  tunnel:{icon:"↓",text:"Duck",demo:"duck"},
  boost:{icon:"↑",text:"Hands high",demo:"reach_up"},
  wings:{icon:"✦",text:"Arms wide",demo:"star"}
};
export const routes=["Sunrise","Aurora","Sunset"];
export function flightChart(predictable=false,route=0){
  const middle=["RLDURWLDLU","LWRUDRLWDU","URDLWRULDR"];
  const path="LRDUW"+(predictable?"LRDUWLRDUW":middle[route])+"RDUW";
  const keys={L:"bank_left",R:"bank_right",D:"tunnel",U:"boost",W:"wings"};
  return Object.fromEntries([...path].map((c,i)=>[4*(i+1),keys[c]]));
}
export function flightMove(move,restricted){
  if(!restricted)return move;
  return ({tunnel:"boost",bank_left:"steer_left",bank_right:"steer_right"})[move]||move;
}
export function cleared(move,p,w,h){
  const b=p.body;
  if(!b)return false;
  const {nose,left_hand:l,right_hand:r}=p.smoothedLandmarks;
  if(move==="reins")return l?.visible && r?.visible && Math.abs(l.x-r.x)<b.span*w*1.2 &&
    Math.abs(l.y-r.y)<b.ry*h*.4 && Math.abs((l.y+r.y)/2/h-b.y-.32*b.ry)<b.ry*.54;
  if(move==="leap")return l?.visible && r?.visible && Math.max(l.y,r.y)<h*(b.y-.28*b.ry);
  if(["pumpA","pumpB","climbA","climbB","row","pull","dig"].includes(move)){
    if(!l?.visible||!r?.visible)return false;
    const dy=point=>(point.y/h-b.y)/b.ry;
    if(move==="dig")return Math.min(dy(l),dy(r))>.42 && Math.abs(l.x-r.x)<b.span*w*1.3;
    if(move==="pull")return Math.abs(l.x-r.x)<b.span*w*.75 && Math.abs(dy(l))<.52 && Math.abs(dy(r))<.52;
    if(move==="row")return l.x<w*(b.x-.78*b.span) && r.x>w*(b.x+.78*b.span);
    const [high,low]=move.endsWith("A")?[l,r]:[r,l];
    return dy(high)<(move.startsWith("climb")?-.43:-.08) && dy(low)>.08;
  }
  if(move==="steer_left")return l?.visible && l.x<w*(b.x-.7*b.span);
  if(move==="steer_right")return r?.visible && r.x>w*(b.x+.7*b.span);
  if(move==="boost")return l?.visible && r?.visible && Math.max(l.y,r.y)<h*(b.y-.24*b.ry);
  if(move==="wings")return l?.visible && r?.visible && l.x<w*(b.x-.63*b.span) && r.x>w*(b.x+.63*b.span);
  if(!nose?.visible)return false;
  if(move==="tunnel")return nose.y/h>Math.min(.86,b.nose+.24*b.ry);
  return (nose.x/w-b.x)*(move==="bank_left"?-1:1)>.32*b.span;
}

export function drawFlight(ctx,w,h,time,g,calm){
  ctx.save();
  ctx.scale(w,h);
  const world=g.world||0;
  const sky=ctx.createLinearGradient(0,0,0,1);
  sky.addColorStop(0,["","#8a1535bf","#104d38a8","#2690c8ad","#1642a2c9"][world]||["#281567a6","#016063ad","#972653a6"][g.flightRoute]);
  sky.addColorStop(.53,world===4?"#24ddff44":"#ff976a33");
  sky.addColorStop(1,"#141544ce");
  ctx.fillStyle=sky;
  ctx.fillRect(0,0,1,1);
  drawSet(ctx,1,1,world);
  if(world && world<5)scenery(ctx,world,time,calm,g.stageProgress);
  function line(x,y,a,b,color,width=.004){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  for(const side of [-1,1]){
    for(let i=0;i<12;i++){
      const z=((i+(calm?0:(time*1.6)%1))/12)**2;
      const x=.5+side*(.16+.38*z),y=.53+.49*z;
      line(x,y,x+side*(.01+.048*z),y,"#ffdb7a",.004+.01*z);
    }
    line(.5+side*.16,.53,.5+side*.54,1.02,"#81ffff");
    line(.5+side*.19,.53,.5+side*.61,1.02,"#8e83ff");
  }
  const split=g.effectivePlayers===2;
  for(const i of g.activePlayerIndices){
    const p=g.players[i], goal=p.poseGoal;
    ctx.save();
    if(split){ctx.translate(i*.5,0);ctx.scale(.5,1);}
    ctx.beginPath();ctx.rect(0,0,1,1);ctx.clip();
    if(world===5)trail(ctx,calm?0:time);
    const n=p.smoothedLandmarks.nose,b=p.body;
    const x=n?.visible && b?Math.max(.19,Math.min(.81,.5+(n.x/w-b.x)/b.span*.46)):.5;
    const y=n?.visible && b?.ry ? .79+Math.max(-.07,Math.min(.1,(n.y/h-b.nose)/b.ry*.22)):.79;
    if(goal && Object.hasOwn(obstacles,goal.name)){
      const z=calm?1:Math.max(0,Math.min(1,1-(goal.due-time)/1.5))**2;
      const size=.26+.74*z;
      ctx.save();
      ctx.translate(.5,.5+.12*z);ctx.scale(size,size);
      if(goal.name.includes("_")||goal.name==="tunnel"){
        const low=goal.name==="tunnel";
        const left=goal.name.endsWith("_left");
        const start=low?-.49:left?-.03:-.5,width=low?.98:.53,height=low?.105:.52;
        ctx.translate(start,low?-.19:-.28);
        ctx.fillStyle=["#4f104caa","#752729d4","#633a1dcd","#543c1dc9","#651478ba","#8f359abb"][world];ctx.fillRect(0,0,width,height);
        if(world===2 && low){
          for(let i=0;i<11;i++){
            ctx.fillStyle=i%2?"#aadb46":"#479352";ctx.beginPath();
            ctx.ellipse(.04+i*.09,-.023,.061,.033,i%2?.45:-.45,0,Math.PI*2);ctx.fill();
          }
        }
        if(world===1){
          for(let i=0;i<8;i++){
            ctx.fillStyle=i%2?"#fc6e28":"#ad3526";ctx.beginPath();
            ctx.arc((i+.5)*width/8,i%2?height:0,.042,0,Math.PI*2);ctx.fill();
          }
        }
        ctx.strokeStyle=world===2?"#ae7238":"#ff587b";ctx.lineWidth=.012;ctx.strokeRect(0,0,width,height);
        for(let k=0;k<5;k++){
          const a=(k+.5)*width/5;
          if(low){
            line(a-.03,.03,a,.075,"#ffe281",.015);line(a,.075,a+.03,.03,"#ffe281",.015);
          }else{
            const d=left?1:-1,t=(k+.5)*height/5;
            line(width/2+d*.025,t-.035,width/2-d*.025,t,"#ffc266",.018);
            line(width/2-d*.025,t,width/2+d*.025,t+.035,"#ffc266",.018);
          }
        }
      }else{
        const wide=goal.name==="wings"||goal.name==="row";
        const down=goal.name==="dig";
        if(["pull","reins"].includes(goal.name))ctx.translate(0,.21);
        if(down)ctx.scale(1,-1);
        if(/[AB]$/.test(goal.name))ctx.translate(goal.name.endsWith("A")?-.23:.23,0);
        ctx.strokeStyle="#61ffda";ctx.lineWidth=.016;
        ctx.beginPath();ctx.ellipse(0,wide?0:-.21,wide?.37:.14,wide?.14:.18,0,0,Math.PI*2);ctx.stroke();
        for(const d of [-1,1]){
          if(["pull","reins"].includes(goal.name)){
            line(d*.12,-.21,d*.03,-.21,"#fff89c",.016);
            for(const k of [-1,1])line(d*.03,-.21,d*.067,-.21+k*.034,"#fff89c",.014);
          }else if(wide)line(d*.13,0,d*.3,0,"#fff89c",.02);
          else line(0,-.29,d*.065,-.17,"#fff89c",.02);
        }
      }
      ctx.restore();
    }
    if(goal?.gold && world===5)star(ctx,.5,.4,.053);
    else if(goal?.gold && world)token(ctx,world,.5,.38);
    if(goal?.gold && !world){
      const bob=calm?0:.012*Math.sin(time*5);
      ctx.save();
      ctx.translate(.5,.32+bob);
      const paint=["#ffda55","#69f6fc","#ff8fbb","#98ff84"][((goal.beat-64)/4)%4];
      line(0,0,0,-.065,paint,.009);
      line(-.01,-.065,.01,-.065,paint,.016);
      ctx.fillStyle=paint;ctx.fillRect(-.048,-.04,.096,.08);
      ctx.fillStyle="#201846";ctx.fillRect(-.04,-.028,.08,.05);
      for(const d of [-1,1]){
        line(d*.019,-.015,d*.019,.006,"white",.009);
        line(d*.047,.01,d*.064,-.012,paint,.011);
      }
      ctx.restore();
    }
    // The pilot follows the player's lean even between gates.
    if(world===5){
      const steer=goal?.name?.startsWith("steer_")?(goal.name==="steer_left"?-.16:.16):0;
      const riderX=steer && cleared(goal.name,p,w,h) ? .5+steer : x;
      unicorn(ctx,riderX,calm?0:time,time-p.leapAt,calm);
      ctx.restore();continue;
    }
    ctx.translate(x,y);
    if(world){
      const success=g.currentBeatNum-p.flightHit<2;
      ctx.fillStyle=success?"#fff873":"#61fbfd";
      ctx.beginPath();ctx.arc(0,0,.048,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#151539";ctx.beginPath();ctx.arc(0,0,.035,0,Math.PI*2);ctx.fill();
      line(-.014,-.012,-.014,.01,"white",.008);line(.014,-.012,.014,.01,"white",.008);
      ctx.restore();continue;
    }
    const won=g.currentBeatNum-p.flightHit<2;
    ctx.fillStyle=won?"#ffe364":"#6efbff";ctx.strokeStyle="#231647";ctx.lineWidth=.006;
    ctx.beginPath();ctx.moveTo(0,-.066);ctx.lineTo(.068,.04);ctx.lineTo(0,.014);ctx.lineTo(-.068,.04);ctx.closePath();ctx.fill();ctx.stroke();
    line(0,.012,0,won?.11:.056,won?"#ffbd35":"#58ecff",.013);
    ctx.restore();
  }
  ctx.restore();
}
