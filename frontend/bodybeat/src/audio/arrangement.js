const scale=[0,2,4,5,7,9,11];
const frequency=(key,degree)=>440*2**((key+scale[(degree%7+7)%7]+12*Math.floor(degree/7)-69)/12);
const rhythms=[
  [0,3,6,10,12],[0,4,6,8,14],[2,5,8,11],[0,2,7,10,14],
  [0,3,4,7,10,14],[0,6,10],[0,2,4,8,11,12],[2,6,7,10,13]
];
// Return just one beat of events to keep pause, freeze and camera timing in sync.
export function arrange(track,beat,total,rest=false){
  const bar=Math.floor(beat/4),phrase=Math.floor(bar/4),slot=beat%4;
  const seed=track.bpm%7;
  const last=beat>=total-16;
  const breakdown=rest||(!last && phrase%6===3);
  const big=!rest && (last || phrase%6===2 || phrase%6===5);
  const chord=Number(track.chords[(bar+(phrase%6===4?2:0))%8])-1;
  const events=[];
  const add=(kind,at,degree=0,len=1,level=1)=>events.push({kind,at,hz:frequency(track.key,degree),len,level});
  const rhythm=rhythms[(seed+phrase+bar%2)%rhythms.length];
  for(let step=slot*4;step<slot*4+4;step++){
    const at=(step%4)/4;
    if(!rest && (breakdown?step===0:track.kick.includes(step)))add("kick",at);
    if(!breakdown && (step===4||step===12))add("snare",at);
    if(!breakdown && (step%4===2||(big&&step%4===0)||bar%4===3&&step>=13))add("hat",at);
    if(!rest && bar%8===7 && step===15)add("snare",at);
    if(breakdown?step===0:track.bass.includes(step)){
      add("bass",at,chord-7+(step>=12?4:step===2||step===10?7:0),breakdown?2:.75);
    }
    if(step===0||(!breakdown&&step===(seed%2?10:6))){
      for(const d of [0,2,4])add("chord",at,chord+d+(chord<3?7:0),breakdown?2.7:big?.84:1.45,.038);
    }
    if(rest || (bar%4===3&&step>=11) || (breakdown&&step!==0&&step!==10))continue;
    const note=rhythm.indexOf(step);
    if(note<0)continue;
    const index=(note+(bar%4)*2+Math.floor(phrase/2))%8;
    const motif=Number(track.hook[phrase%3===1?7-index:index]);
    const degree=7+(note===0?chord+(bar%2?2:0):motif);
    add("lead",at,degree,note===rhythm.length-1?1.1:.62,big?.098:.078);
    if(big && step%4===0)add("echo",at+.375,degree,.55,.029);
  }
  return events;
}
