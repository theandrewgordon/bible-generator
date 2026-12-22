import {petIndex,petCourse} from "./petRun.js";
import {patrol,patrolIndex,patrolChart} from "./patrol.js";
import {flightChart} from "./sky.js";

export const worlds=[
  {name:"Sky Rescue",icon:"✈",color:"#79ecff",trackId:"volcano-dash",loot:"bots",
   intro:"Pilots, rescue the lost bots!",hint:"Lean past storm clouds",twist:"Storm ahead! Hold tight!",finish:"Rescue the bots!"},
  {name:"Lava Escape",icon:"🌋",color:"#ff9466",trackId:"jungle-sprint",loot:"crystals",
   intro:"The volcano is waking up!",hint:"Pump your arms and dodge rocks",twist:"Hot potato! Keep moving!",finish:"Grab the crystals!"},
  {name:"Dinosaur Dash",icon:"🦖",color:"#bafb73",trackId:"kingdom-groove",loot:"eggs",
   intro:"Dino chase! Watch the branches!",hint:"Run in place and duck",twist:"Did that dinosaur just sneeze?",finish:"Save the eggs!"},
  {name:"Treasure Island",icon:"🏝️",color:"#ffda64",trackId:"joyful-praise",loot:"coins",
   intro:"Ahoy! Row to the island!",hint:"Row, climb and dig",twist:"The map is upside down!",finish:"Dig for gold!"},
  {name:"Coral Reef",icon:"🪸",color:"#fa9cff",trackId:"disco-medusae",loot:"pearls",
   intro:"Dive in! Follow the bubbles!",hint:"Swim past jellyfish",twist:"Jellyfish dance party!",finish:"Collect the pearls!"},
  {name:"Unicorn Ride",icon:"🦄",color:"#ffbaff",trackId:"pinball-spring",loot:"stars",
   intro:"Saddle up! Ride the rainbow!",hint:"Dodge unicorns and jump rainbows",twist:"Stardust shortcut!",finish:"Catch the shooting stars!"}
];
export const marathonIndex=3+worlds.length;
export const prompts=["March in place","Take a breather","Nice work! Keep going!","Last stretch!"];
const paths=[
  null,
  ["ABLRU","ABDLU","UABRW","LRDU"],
  ["ABDLU","LDABR","WDRLU","DRLU"],
  ["OPOPU","CEMLR","CEMUP","CMEM"],
  ["WPRLU","WPDRL","UWPLR","WPUW"],
  ["HJLRJ","JLHJR","LJRJL","JRJH"]
];
const moves={H:"reins",J:"leap",L:"bank_left",R:"bank_right",D:"tunnel",U:"boost",W:"wings",A:"pumpA",B:"pumpB",O:"row",P:"pull",C:"climbA",E:"climbB",M:"dig"};
export function course(world,route,predictable){
  if(world===0)return flightChart(predictable,route);
  const [start,a,b,end]=paths[world];
  const middle=predictable?start+start:[a+b,b+a,a+start][route];
  return Object.fromEntries([...(start+middle+end)].map((key,i)=>[4*(i+1),moves[key]]));
}
// 120 BPM. Each leg has three 40-second runs, each with a 10-second warmup or rest.
export function adventureChart(mix,predictable){
  if(mix.index===petIndex)return {};
  if(mix.index===patrolIndex)return patrolChart(predictable?0:mix.route);
  if(!mix.marathon)return course(mix.index-3,mix.route,predictable);
  const chart={};
  worlds.forEach((_,world)=>{
    [20,120,220].forEach((offset,i)=>{
      const run=course(world,(mix.route+i)%3,predictable);
      for(const [beat,move] of Object.entries(run))chart[300*world+offset+Number(beat)]=move;
    });
  });
  return chart;
}
export function stage(mix,beat){
  const local=mix.marathon?Math.max(0,beat)%300:beat;
  const index=mix.marathon?Math.min(worlds.length-1,Math.floor(Math.max(0,beat)/300)):mix.index-3;
  const rest=mix.marathon && local%100<20;
  const final=local>=(mix.marathon?284:64);
  return {index,world:mix.index===petIndex?petCourse:mix.index===patrolIndex?patrol:worlds[index],local,rest,final};
}
export function hostLine(mix,beat){
  const {world,local}=stage(mix,beat);
  if(!mix.marathon)return local===29?world.twist:local===61?world.finish:null;
  if(local===0)return world.intro;
  if(local===8)return prompts[0];
  if(local===100 || local===200)return prompts[1];
  if(local===110 || local===210)return beat>=1700?prompts[3]:prompts[2];
  if(local===121)return world.twist;
  if(local===281)return world.finish;
  return null;
}

// Continue through every short course. The 15-minute tour is opt-in.
const rotation=[...worlds.map((_,i)=>i+3),patrolIndex];
export function nextCourse(index){
  const id=rotation[(rotation.indexOf(index)+1)%rotation.length];
  return {id,name:id===patrolIndex?patrol.name:worlds[id-3].name};
}

// Give help for the current obstacle only, while there is still time to act.
export function moveHelp(p){
  const goal=p.poseGoal;
  if(!goal)return "";
  switch(goal.name){
    case "leap":return p.jumpHeld?"Lower hands, then lift":p.feet?"":"Lift both hands";
    case "reins":return p.reinsHeld?"Open, then squeeze":"Hands together at chest";
    case "tunnel":return "Bend your knees";
    case "bank_left":case "bank_right":return "Move your shoulders too";
    case "pull":return "Hands together";
    case "row":return "Stretch both arms out";
    case "dig":return "Both hands down";
    default:return "";
  }
}
