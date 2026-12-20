export const poses = {
  star:{icon:"★",text:"Arms wide"},
  heart:{icon:"♥",text:"Hands together"},
  bolt_left:{icon:"↖",text:"Left high, right low"},
  bolt_right:{icon:"↗",text:"Right high, left low"}
};
export const builtIn=[
  "reach_left","star","heart","reach_right",
  "bolt_left","reach_right","star","heart",
  "bolt_right","bolt_left","reach_up","star"
];
export const mixes=[
  {name:"Neon Pop",icon:"♥",trackId:"joyful-praise",color:"#ff80c4"},
  {name:"Orbit",icon:"✦",trackId:"kingdom-groove",color:"#6bf7eb"},
  {name:"Lightning",icon:"ϟ",trackId:"volcano-dash",color:"#ffe15a"}
];
export function remixChart(pack,index,predictable=false) {
  const hook=pack.slice(index*4,index*4+4);
  const twist=pack.slice(((index+1)%3)*4,((index+1)%3)*4+4);
  const chart={4:"reach_left",8:"reach_right",12:"star"};
  hook.forEach((move,i)=>{
    chart[16+i*4]=move;
    chart[32+i*4]=predictable?move:twist[i];
    chart[48+i*4]=hook[3-i];
    chart[64+i*4]=move;
  });
  return chart;
}
export function matchesPose(name,p,w,h) {
  const {left_hand:l,right_hand:r}=p.smoothedLandmarks;
  if(!l?.visible || !r?.visible || !p.body) return false;
  const body=p.body;
  const center=body.x*w, y=body.y*h, reach=body.ry*h;
  const above=point=>point.y<y-.23*reach;
  const below=point=>point.y>y+.12*reach;
  if(name==="bolt_left") return above(l)&&below(r);
  if(name==="bolt_right") return above(r)&&below(l);
  if(name==="star") return l.x<center-body.span*w*.65 && r.x>center+body.span*w*.65 &&
    Math.max(Math.abs(l.y-y),Math.abs(r.y-y))<reach*.45;
  if(name==="heart") return Math.hypot(l.x-r.x,l.y-r.y)<reach*.55 &&
    Math.abs((l.x+r.x)/2-center)<reach*.5 && Math.abs((l.y+r.y)/2-y-.22*reach)<reach*.57;
  return false;
}
export function act(beat) {
  return beat>=64?"Double points":beat>=48?"Reverse it":beat>=32?"Switch it up":beat>=16?"Learn the hook":"Warm-up";
}
