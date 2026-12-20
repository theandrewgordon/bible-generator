export const mounts=[
  {name:"Rainbow",stars:0,color:"#ffbdff"},
  {name:"Lollipop",stars:10,color:"#ff85cd"},
  {name:"Snowflake",stars:20,color:"#78e8ff"},
  {name:"Midnight",stars:30,color:"#c397ff"},
  {name:"Flame",stars:40,color:"#ff785e"}
];
export function stable(family){
  const stars=family.rideStars||0;
  const selected=mounts.findIndex(m=>m.name===family.mount&&m.stars<=stars);
  return {stars,chosen:Math.max(0,selected),next:mounts.find(m=>m.stars>stars)};
}
export function rideTotal(results){
  return results.reduce((sum,p)=>sum+(p.rideStars||0),0);
}
