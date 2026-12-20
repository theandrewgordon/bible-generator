export const modes = {
  dance:["Dance Along","Follow the coach"],
  match:["Beat Match","Tap the colored circles"],
  freeze:["Freeze Party","Dance until the music stops"],
  lava:["Lava Rush","Dodge and lift your hands"],
  praise:["Praise Party","Raise your hands together"]
};
export const teams = {
  team:"Teamwork", versus:"Versus", mirror:"Mirror Me", together:"Together", relay:"Family Relay"
};
export function section(beat,total) {
  if (beat < 16) return "Warm-up";
  if (beat >= Math.floor((total-16)/8)*8) return "Finale";
  const part = (beat-16)%96;
  return part < 24 ? "Verse" : part < 32 ? "Build" : part < 64 ? "Chorus" : part < 80 ? "Bridge" : "Chorus";
}
const L="reach_left", R="reach_right", U="reach_up";
export function phraseChart(settings) {
  const total = Math.floor(settings.duration*settings.bpm/60);
  const chart = {};
  const chorus = settings.style==="praise" ? [U,L,R,U,L,R,U,"gate"] : [L,R,U,R,L,U,R,"freeze"];
  let freeUntil=0;
  for (let b=8;b+5<total;b+=4) {
    if (b<freeUntil) continue;
    const part=section(b,total), i=b/4;
    let move;
    if (settings.style==="freeze") {
      if (b%24===16) move="freeze";
    } else if (settings.style==="lava") {
      move = [L,R,"lava",null,R,L,"duck",null][i%8];
    } else if (settings.style==="match") {
      move = [L,R,"step_left",R,U,L,"step_right",R][i%8];
    } else if (settings.team==="together" && settings.numPlayers===2 && b%32===16) {
      move="gate";
    } else if (part==="Warm-up") move = i%2 ? R : L;
    else if (part==="Chorus") move=chorus[(i-4)%8];
    else if (part==="Bridge") move=i%4===0 ? "freeze" : U;
    else if (part==="Build") move=i%2 ? U : R;
    else if (part==="Verse") move=[L,R,"step_left","step_right",L,R][(i-4)%6];
    else move=[L,R,U,"gate"][i%4];
    if (!move) continue;
    if (["gate","freeze","duck","lava"].includes(move)) {
      if (b+7>=total) continue;
      freeUntil=b+8;
    }
    chart[b]=move;
  }
  return chart;
}
export function transposeFor(beat,total) {
  const part = section(beat,total);
  const root = { "Warm-up":0, Verse:0, Build:7, Chorus:5, Bridge:-3, Finale:7 }[part];
  return 2**((root+[0,0,-2,0][Math.floor(beat/8)%4])/12);
}
