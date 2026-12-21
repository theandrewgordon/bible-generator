import {day,dailyTheme} from "../storage/family.js";

const allowed=new Set(["reach_left","reach_right","reach_up","star","heart","bolt_left","bolt_right","duck","freeze"]);

// A minute at 118 BPM fits thirteen complete eight-beat cues after the count-in.
// Keep the model's choice of side and poses, with a predictable second chorus.
export async function dailyDance(askCoach){
  const dailyDay=day();
  const {routine}=await askCoach({
    action:"routine",
    description:dailyTheme()+". Day "+dailyDay+". Easy 60 seconds, one standing player, auto. Short cheerful title. Start with left and right reaches. Give a repeatable four-move chorus with mirrored diagonals and a fun pose. One gentle knee bend at most. End in a star or heart."
  });
  const moves=routine?.moves;
  if(!Array.isArray(moves)||moves.length<4||moves.length>12||moves.some(m=>!allowed.has(m))||
     !moves.some(m=>m.startsWith("reach_"))||typeof routine.name!=="string"||!routine.name.trim())
    throw new Error("Invalid daily dance");
  const right=moves.find(m=>m.endsWith("_right")||m.endsWith("_left"))?.endsWith("_right");
  const sides=right?["right","left"]:["left","right"];
  const warmup=sides.map(side=>"reach_"+side);
  const finish=moves.findLast(m=>m==="heart"||m==="star")||"star";
  const pose=moves.find(m=>m==="heart"||m==="star"||m==="reach_up")||"reach_up";
  const diagonal=moves.some(m=>m.startsWith("bolt_"));
  const chorus=[...sides.map(side=>(diagonal?"bolt_":"reach_")+side),pose,
    pose==="reach_up"?(finish==="star"?"heart":"star"):"reach_up"];
  const bridge=[moves.includes("duck")?"duck":"freeze",pose==="heart"?"star":"heart"];
  return {dailyDay,routine:{name:routine.name.trim().slice(0,55),duration:60,difficulty:"easy",
    gameMode:"auto",numPlayers:1,moves:[...warmup,...chorus,...bridge,...chorus,finish]}};
}
