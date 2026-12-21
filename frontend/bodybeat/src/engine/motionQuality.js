// Adapt image transfer cost with a dead band. Never change camera coordinates.
export function tuneResolution(q,cost){
  q.average=q.average==null?cost:q.average*.9+cost*.1;
  q.samples=(q.samples||0)+1;
  if(q.samples<45)return;
  const sizes=[640,960,1280],i=sizes.indexOf(q.limit);
  const next=q.average>43?Math.max(0,i-1):q.average<19?Math.min(2,i+1):i;
  q.limit=sizes[next];q.samples=0;
}

// Give one actionable setup hint. Low light or cropped feet never block
// hands-only play or prevent an otherwise good calibration.
export function framingAdvice(light,lm,valid,needsFeet){
  if(!valid&&Number.isFinite(light)&&light<43)return "Turn on a light in front of you";
  if(valid&&needsFeet&&[27,28].some(i=>!(lm?.[i]?.visibility>.5)||lm[i].y>.99))
    return "Step back to show your feet, or lift hands to jump";
  return null;
}
