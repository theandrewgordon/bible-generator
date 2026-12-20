import {rideTotal} from "./stable.js";
const key="bodybeat.family.v1";
export function day(now=new Date()) {
  return Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
}
export const week=()=>Math.floor((day()+3)/7);
export const dailyTheme=()=>["Ocean waves","Space parade","Animal dance","Joyful praise","Rainbow steps","Robot party","Mountain adventure"][day()%7];
export function loadFamily(){
  try {
    const stored=JSON.parse(localStorage.getItem(key));
    if(stored?.players?.length>=2) return stored;
  } catch {}
  return {players:["Sky","Sunny","River"].map(name=>({name,stars:0,best:0,rounds:0})),turn:0,week:week(),weekly:0};
}
export function saveFamily(family){
  try {localStorage.setItem(key,JSON.stringify(family));} catch {}
}
export function award(family,results,opts) {
  const players=family.players.map(p=>({...p}));
  results.forEach((r,i)=>{
    const p=players[(family.turn+i)%players.length];
    p.rounds++;
    if(opts.remix){
      const i=opts.remix.bestKey??opts.remix.index;
      p.remixBest={...p.remixBest,[i]:Math.max(r.score,p.remixBest?.[i]||0)};
      if(r.gold===(opts.remix.marathon?24:4)) p.remixCrown=true;
    }
    p.best=Math.max(p.best,r.score);
    p.stars+=1+Number(r.maxCombo>=5)+Number(r.perfect>=4);
    if(r.maxCombo>=5) p.combo=true;
    if(results.length===2) p.partner=true;
    if(opts.daily) p.daily=day();
  });
  const weekly=(family.week===week()?family.weekly:0)+1;
  const rideStars=(family.rideStars||0)+rideTotal(results);
  return {...family,players,rideStars,week:week(),weekly};
}
