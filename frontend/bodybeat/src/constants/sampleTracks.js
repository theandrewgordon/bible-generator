// Each song has its own key, chord changes, hook, bass rhythm and drum pattern.
// Chords are scale degrees, rhythm positions are sixteenths within a bar.
export const SAMPLE_TRACKS = [
  ["volcano-dash","Volcano Dash",128,48,"sawtooth","triangle","64536415","03654632",[0,4,8,12],[0,3,6,10,14]],
  ["joyful-praise","Joyful Praise Bounce",118,48,"triangle","sine","15644125","24574532",[0,6,8,11],[0,6,8,14]],
  ["jungle-sprint","Jungle Sprint",136,43,"square","triangle","62456245","64202352",[0,3,8,10],[0,3,7,10,12]],
  ["kingdom-groove","Kingdom Celebration",104,43,"triangle","sine","41564125","02475642",[0,7,10],[0,4,7,11,14]],
  ["roller","Roller Disco",116,46,"sawtooth","triangle","25162536","46245210",[0,4,8,12],[0,2,6,8,10,14]],
  ["coral","Tidal Glow",110,50,"sine","sine","16453245","75420245",[0,6,10],[0,6,11]],
  ["pixel","Pixel Parade",132,45,"square","triangle","14651435","20257452",[0,4,8,11,14],[0,4,6,8,12]],
  ["orbit","Moonwalk",122,41,"triangle","sine","63456145","52024576",[0,5,8,14],[0,5,8,10,15]]
].map(([id,title,bpm,key,rootType,leadType,chords,hook,kick,bass])=>
  ({id,title,bpm,key,rootType,leadType,chords,hook,kick,bass}));

// Each recording also has a compatible built-in backing if the asset is unavailable.
SAMPLE_TRACKS.push(
  {...SAMPLE_TRACKS[5],id:"disco-medusae",title:"Disco Medusae",file:"Disco",bpm:120},
  {...SAMPLE_TRACKS[7],id:"pinball-spring",title:"Pinball Spring",file:"Pinball",bpm:120}
);
export function drawTrack(previous,remaining=[],random=Math.random){
  const ids=SAMPLE_TRACKS.map(t=>t.id);
  const available=ids.filter(id=>id!==previous && remaining.includes(id));
  const bag=available.length?available:ids;
  const choices=bag.filter(id=>id!==previous);
  const id=choices[Math.floor(random()*choices.length)];
  return {id,remaining:bag.filter(item=>item!==id)};
}
