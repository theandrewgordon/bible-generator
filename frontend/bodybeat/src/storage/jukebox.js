import {parseYouTubeInput} from "../utils/youtubeUrl.js";
import {mounts,stable,selectMount,riderAt} from "./stable.js";
import {beatAt,timeFor} from "../audio/songMap.js";

export const validId=id=>typeof id==="string"&&/^[\w-]{11}$/.test(id);
export function linkSong(link,title=""){
  const source=parseYouTubeInput(link),id=source?.videoId||source?.requestedVideoId;
  return validId(id)?{id,title:title.trim().slice(0,64)||""}:null;
}
export function shelf(family){
  return (family.songs||[]).filter(s=>validId(s?.id));
}
export function chooseSong(f,id){
  const song=shelf(f).some(s=>s.id===id)?id:null;
  return {...f,players:f.players.map((p,i)=>i===f.turn?{...p,song}:p)};
}
export function addSong(f,s){
  if(!validId(s?.id))return f;
  const songs=shelf(f),old=songs.find(x=>x.id===s.id);
  const title=s.title||old?.title||"Song "+(songs.length+1);
  return chooseSong({...f,songs:[{id:s.id,title,auto:!s.title&&(!old||old.auto)},...songs.filter(x=>x.id!==s.id)]},s.id);
}
export function removeSong(f,id){
  return {...f,songs:shelf(f).filter(s=>s.id!==id),players:f.players.map(p=>({...p,
    song:p.song===id?null:p.song,favorites:(p.favorites||[]).filter(x=>x!==id)}))};
}
export function favorite(f,id){
  const list=riderAt(f).favorites||[];
  return {...f,players:f.players.map((p,i)=>i===f.turn?{...p,favorites:list.includes(id)?list.filter(x=>x!==id):[...list,id]}:p)};
}
export function songsFor(f){
  const fav=riderAt(f).favorites||[];
  return shelf(f).sort((a,b)=>Number(fav.includes(b.id))-Number(fav.includes(a.id)));
}
export function selectedSong(f){
  return shelf(f).find(s=>s.id===riderAt(f).song);
}
export function soundtrack(song){
  return song?{audioSource:"youtube",youtubeSource:{type:"video",videoId:song.id},
    youtubeUrl:"https://youtu.be/"+song.id,familySong:true,shuffle:false,hasPhaseLock:false,
    hasTempoEstimate:false,syncConfidence:0,firstBeatSeconds:0}: {familySong:false};
}
export function surprise(f,random=Math.random){
  const pick=a=>a[Math.floor(random()*a.length)];
  const p=riderAt(f),songs=songsFor(f),fav=songs.filter(s=>p.favorites?.includes(s.id));
  const pool=fav.length?fav:songs;
  const other=pool.filter(s=>s.id!==p.song);
  const mount=pick(mounts.filter(stable(p).available));
  const course=pick([3,4,5,6,7,8,10].filter(id=>id!==f.lastSurprise));
  const next=chooseSong(selectMount(f,0,mount.name),pick(other.length?other:pool)?.id);
  return {...next,lastSurprise:course};
}
// The race always lasts 80 half-second ticks. Snap individual obstacles to
// nearby mapped beats without changing checkpoints, travel or difficulty.
export function courseCue(map,start,beat){
  const ideal=start+beat*.5;
  if(!map?.beats?.length||map.confidence<80)return {due:ideal,chorus:false};
  const a=Math.max(0,beatAt(map,ideal));
  const k=Math.abs(timeFor(map,a)-ideal)<=Math.abs(timeFor(map,a+1)-ideal)?a:a+1;
  const at=timeFor(map,k);
  return {due:Math.abs(at-ideal)<=.24?at:ideal,chorus:map.sections?.[Math.floor(k/8)]==="chorus"};
}
