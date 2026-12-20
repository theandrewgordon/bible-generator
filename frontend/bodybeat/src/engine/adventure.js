import {flightChart} from "./sky.js";

export const worlds=[
  {name:"Sky Rescue",icon:"✈",color:"#79ecff",trackId:"volcano-dash",loot:"bots",
   intro:"Pilots, rescue the lost bots!",hint:"Lean past towers",twist:"Storm ahead! Hold tight!",finish:"Rescue the bots!"},
  {name:"Lava Escape",icon:"🌋",color:"#ff9466",trackId:"jungle-sprint",loot:"crystals",
   intro:"The volcano is waking up!",hint:"Pump your arms and dodge rocks",twist:"Hot potato! Keep moving!",finish:"Grab the crystals!"},
  {name:"Dinosaur Dash",icon:"🦖",color:"#bafb73",trackId:"kingdom-groove",loot:"eggs",
   intro:"Dino chase! Watch the branches!",hint:"Run in place and duck",twist:"Did that dinosaur just sneeze?",finish:"Save the eggs!"},
  {name:"Treasure Island",icon:"🏝️",color:"#ffda64",trackId:"joyful-praise",loot:"coins",
   intro:"Ahoy! Row to the island!",hint:"Row, climb and dig",twist:"The map is upside down!",finish:"Dig for gold!"},
  {name:"Coral Reef",icon:"🪸",color:"#fa9cff",trackId:"kingdom-groove",loot:"pearls",
   intro:"Dive in! Follow the bubbles!",hint:"Swim past jellyfish",twist:"Jellyfish dance party!",finish:"Collect the pearls!"}
];
export const marathonIndex=3+worlds.length;
export const prompts=["March in place","Take a breather","Nice work! Keep going!","Last stretch!"];
const paths=[
  null,
  ["ABLRU","ABDLR","UABRW","LRDU"],
  ["ABDLR","LDABR","WDRLA","DRLU"],
  ["OPOPU","CEMLR","CEMUP","CMEM"],
  ["WPRLU","WPDRL","UWPLR","WPUW"]
];
const moves={L:"bank_left",R:"bank_right",D:"tunnel",U:"boost",W:"wings",A:"pumpA",B:"pumpB",O:"row",P:"pull",C:"climbA",E:"climbB",M:"dig"};
export function course(world,route,predictable){
  if(world===0)return flightChart(predictable,route);
  const [start,a,b,end]=paths[world];
  const middle=predictable?start+start:[a+b,b+a,a+start][route];
  return Object.fromEntries([...(start+middle+end)].map((key,i)=>[4*(i+1),moves[key]]));
}
// 120 BPM. Each leg has a ten-second lead-in, two runs, a break, two runs.
export function adventureChart(mix,predictable){
  if(!mix.marathon)return course(mix.index-3,mix.route,predictable);
  const chart={};
  worlds.forEach((_,world)=>{
    [20,100,200,280].forEach((offset,i)=>{
      const run=course(world,(mix.route+i)%3,predictable);
      for(const [beat,move] of Object.entries(run))chart[360*world+offset+Number(beat)]=move;
    });
  });
  return chart;
}
export function stage(mix,beat){
  const local=mix.marathon?Math.max(0,beat)%360:beat;
  const index=mix.marathon?Math.min(4,Math.floor(Math.max(0,beat)/360)):mix.index-3;
  const rest=mix.marathon && local%180<20;
  const final=local>=(mix.marathon?344:64);
  return {index,world:worlds[index],local,rest,final};
}
export function hostLine(mix,beat){
  const {world,local}=stage(mix,beat);
  if(!mix.marathon)return local===29?world.twist:local===61?world.finish:null;
  if(local===0)return world.intro;
  if(local===8)return prompts[0];
  if(local===180)return prompts[1];
  if(local===190)return beat>=1620?prompts[3]:prompts[2];
  if(local===101)return world.twist;
  if(local===341)return world.finish;
  return null;
}
